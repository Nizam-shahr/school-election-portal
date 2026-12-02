const crypto = require('crypto');
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const { rateLimit } = require('express-rate-limit');
const tokens = require('./tokens');

function createApp({ db, config }) {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: config.frontendUrl }));
  app.use(express.json({ limit: '10kb' }));

  const authLimiter = rateLimit({
    windowMs: config.rateLimit.windowMs,
    limit: config.rateLimit.max,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { error: 'Too many attempts. Please wait and try again.' },
  });

  const q = {
    positions: db.prepare('SELECT id, title FROM positions ORDER BY sort'),
    candidates: db.prepare('SELECT id, position_id AS positionId, name FROM candidates ORDER BY sort'),
    member: db.prepare('SELECT id, name FROM members WHERE matric = ? AND email = ?'),
    memberById: db.prepare('SELECT id, name FROM members WHERE id = ?'),
    votedPositions: db.prepare('SELECT position_id AS positionId FROM participation WHERE member_id = ?'),
    candidate: db.prepare('SELECT id FROM candidates WHERE id = ? AND position_id = ?'),
    insertParticipation: db.prepare('INSERT INTO participation (member_id, position_id) VALUES (?, ?)'),
    insertBallot: db.prepare('INSERT INTO ballots (id, position_id, candidate_id) VALUES (?, ?, ?)'),
    tally: db.prepare('SELECT candidate_id AS candidateId, COUNT(*) AS votes FROM ballots GROUP BY candidate_id'),
    registerSize: db.prepare('SELECT COUNT(*) AS n FROM members'),
    voters: db.prepare('SELECT COUNT(DISTINCT member_id) AS n FROM participation'),
    participationByPosition: db.prepare('SELECT position_id AS positionId, COUNT(*) AS n FROM participation GROUP BY position_id'),
  };

  const castVote = db.transaction((memberId, positionId, candidateId) => {
    q.insertParticipation.run(memberId, positionId);
    q.insertBallot.run(crypto.randomUUID(), positionId, candidateId);
  });

  function bearer(req) {
    const header = req.get('authorization') || '';
    return header.startsWith('Bearer ') ? header.slice(7) : null;
  }

  function requireRole(role) {
    return (req, res, next) => {
      const payload = tokens.verify(bearer(req), config.sessionSecret);
      if (!payload || payload.role !== role) {
        return res.status(401).json({ error: 'Unauthorised' });
      }
      req.session = payload;
      next();
    };
  }

  function aggregateResults() {
    const counts = new Map(q.tally.all().map((r) => [r.candidateId, r.votes]));
    const candidates = q.candidates.all();
    const positions = q.positions.all().map((p) => {
      const list = candidates
        .filter((c) => c.positionId === p.id)
        .map((c) => ({ id: c.id, name: c.name, votes: counts.get(c.id) || 0 }));
      const total = list.reduce((sum, c) => sum + c.votes, 0);
      const top = Math.max(0, ...list.map((c) => c.votes));
      return {
        id: p.id,
        title: p.title,
        totalVotes: total,
        candidates: list.map((c) => ({
          ...c,
          percent: total ? Math.round((1000 * c.votes) / total) / 10 : 0,
          leading: top > 0 && c.votes === top,
        })),
      };
    });
    const registerSize = q.registerSize.get().n;
    const voters = q.voters.get().n;
    return {
      registerSize,
      voters,
      turnoutPercent: registerSize ? Math.round((1000 * voters) / registerSize) / 10 : 0,
      validVotes: positions.reduce((sum, p) => sum + p.totalVotes, 0),
      positions,
      updatedAt: new Date().toISOString(),
    };
  }

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok' });
  });

  // Voter sign-in: matric number AND school email must match one register entry.
  app.post('/api/sign-in', authLimiter, (req, res) => {
    const matric = String(req.body?.matric || '').trim().toUpperCase();
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!matric || !email) {
      return res.status(400).json({ error: 'Matric number and school email are required.' });
    }
    const member = q.member.get(matric, email);
    if (!member) {
      return res.status(401).json({ error: 'Those details are not on the member register.' });
    }
    const voted = new Set(q.votedPositions.all(member.id).map((r) => r.positionId));
    const remaining = q.positions.all().filter((p) => !voted.has(p.id)).map((p) => p.id);
    const token = tokens.sign({ role: 'voter', sub: member.id }, config.sessionSecret, config.sessionTtlSeconds);
    res.json({ token, name: member.name, remainingPositions: remaining, completed: remaining.length === 0 });
  });

  // Ballot for the signed-in voter: positions, candidates, and which positions are already done.
  app.get('/api/ballot', requireRole('voter'), (req, res) => {
    const member = q.memberById.get(req.session.sub);
    if (!member) return res.status(401).json({ error: 'Unauthorised' });
    const voted = new Set(q.votedPositions.all(member.id).map((r) => r.positionId));
    const candidates = q.candidates.all();
    res.json({
      name: member.name,
      positions: q.positions.all().map((p) => ({
        id: p.id,
        title: p.title,
        voted: voted.has(p.id),
        candidates: candidates.filter((c) => c.positionId === p.id).map(({ id, name }) => ({ id, name })),
      })),
    });
  });

  // One vote per position, enforced by the participation primary key.
  app.post('/api/vote', requireRole('voter'), (req, res) => {
    const positionId = String(req.body?.positionId || '');
    const candidateId = String(req.body?.candidateId || '');
    if (!q.candidate.get(candidateId, positionId)) {
      return res.status(400).json({ error: 'Invalid candidate or position.' });
    }
    try {
      castVote(req.session.sub, positionId, candidateId);
    } catch (err) {
      if (err.code === 'SQLITE_CONSTRAINT_PRIMARYKEY') {
        return res.status(409).json({ error: 'You have already voted for this position.' });
      }
      throw err;
    }
    res.status(201).json({ message: 'Vote recorded.' });
  });

  // Live aggregate results. Counts only, no voter-level data.
  app.get('/api/results', (req, res) => {
    res.json(aggregateResults());
  });

  // Admin login: password is checked on the server against a bcrypt hash from the environment.
  app.post('/api/admin/login', authLimiter, async (req, res) => {
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const ok = Boolean(password) && Boolean(config.adminPasswordHash)
      && (await bcrypt.compare(password, config.adminPasswordHash));
    if (!ok) {
      return res.status(401).json({ error: 'Invalid password.' });
    }
    const token = tokens.sign({ role: 'admin' }, config.sessionSecret, config.sessionTtlSeconds);
    res.json({ token });
  });

  // Admin overview: aggregate results plus participation per position. Still no voter-level data.
  app.get('/api/admin/overview', requireRole('admin'), (req, res) => {
    const participation = Object.fromEntries(
      q.participationByPosition.all().map((r) => [r.positionId, r.n]),
    );
    res.json({ ...aggregateResults(), participation });
  });

  app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Not found' });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, req, res, next) => {
    console.error(err.message);
    res.status(500).json({ error: 'Server error' });
  });

  return app;
}

module.exports = { createApp };
