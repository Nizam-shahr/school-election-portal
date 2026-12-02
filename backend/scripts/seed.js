/**
 * Seeds a FAKE demo election. Every member and candidate below is invented.
 *   npm run seed            -> reset and seed the demo database
 *   npm run seed -- --votes -> also cast some random demo votes
 */
require('dotenv').config();
const crypto = require('crypto');
const { loadConfig } = require('../src/config');
const { openDb } = require('../src/db');

const MEMBER_COUNT = 20;

const POSITIONS = [
  { id: 'president', title: 'President' },
  { id: 'vice-president', title: 'Vice President' },
  { id: 'general-secretary', title: 'General Secretary' },
  { id: 'treasurer', title: 'Treasurer' },
];

const CANDIDATES = {
  president: ['Demo Candidate A', 'Demo Candidate B', 'Demo Candidate C'],
  'vice-president': ['Demo Candidate D', 'Demo Candidate E'],
  'general-secretary': ['Demo Candidate F', 'Demo Candidate G'],
  treasurer: ['Demo Candidate H', 'Demo Candidate I'],
};

function demoMembers(count = MEMBER_COUNT) {
  return Array.from({ length: count }, (_, i) => {
    const n = String(i + 1).padStart(2, '0');
    return {
      matric: `DEMO/${String(i + 1).padStart(3, '0')}`,
      email: `student${n}@demo.school.example`,
      name: `Demo Student ${n}`,
    };
  });
}

function seed(db, { withVotes = false } = {}) {
  db.exec('DELETE FROM ballots; DELETE FROM participation; DELETE FROM candidates; DELETE FROM positions; DELETE FROM members;');
  const insertMember = db.prepare('INSERT INTO members (matric, email, name) VALUES (?, ?, ?)');
  const insertPosition = db.prepare('INSERT INTO positions (id, title, sort) VALUES (?, ?, ?)');
  const insertCandidate = db.prepare('INSERT INTO candidates (id, position_id, name, sort) VALUES (?, ?, ?, ?)');

  db.transaction(() => {
    demoMembers().forEach((m) => insertMember.run(m.matric, m.email, m.name));
    POSITIONS.forEach((p, i) => {
      insertPosition.run(p.id, p.title, i);
      CANDIDATES[p.id].forEach((name, j) => insertCandidate.run(`${p.id}-${j + 1}`, p.id, name, j));
    });
  })();

  if (withVotes) {
    // Members 13-20 are left unvoted so the demo can sign in and vote.
    const members = db.prepare('SELECT id FROM members ORDER BY id LIMIT 12').all();
    const insertParticipation = db.prepare('INSERT INTO participation (member_id, position_id) VALUES (?, ?)');
    const insertBallot = db.prepare('INSERT INTO ballots (id, position_id, candidate_id) VALUES (?, ?, ?)');
    db.transaction(() => {
      members.forEach(({ id }) => {
        POSITIONS.forEach((p) => {
          const options = CANDIDATES[p.id];
          const pick = crypto.randomInt(options.length);
          insertParticipation.run(id, p.id);
          insertBallot.run(crypto.randomUUID(), p.id, `${p.id}-${pick + 1}`);
        });
      });
    })();
  }
}

if (require.main === module) {
  const config = loadConfig();
  const db = openDb(config.databasePath);
  const withVotes = process.argv.includes('--votes');
  seed(db, { withVotes });
  console.log(`Seeded ${MEMBER_COUNT} demo members and ${POSITIONS.length} positions${withVotes ? ' with sample votes' : ''}.`);
  console.log('Try signing in with matric DEMO/020 and email student20@demo.school.example');
  db.close();
}

module.exports = { seed, demoMembers, POSITIONS, CANDIDATES };
