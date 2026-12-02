const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const { startTestServer } = require('./helpers');

let srv;
before(async () => { srv = await startTestServer(); });
after(async () => { await srv.close(); });

const signIn = (matric, email) => srv.call('POST', '/api/sign-in', { body: { matric, email } });

test('sign-in rejects people who are not on the register', async () => {
  assert.equal((await signIn('DEMO/999', 'nobody@demo.school.example')).status, 401);
});

test('sign-in rejects a valid matric paired with someone else\'s email', async () => {
  assert.equal((await signIn('DEMO/001', 'student02@demo.school.example')).status, 401);
});

test('sign-in requires both fields', async () => {
  assert.equal((await signIn('', '')).status, 400);
});

test('a registered member can vote once per position', async () => {
  const login = await signIn(' demo/003 ', 'Student03@demo.school.example');
  assert.equal(login.status, 200);
  const { token } = login.body;

  const ballot = await srv.call('GET', '/api/ballot', { token });
  assert.equal(ballot.status, 200);
  const president = ballot.body.positions.find((p) => p.id === 'president');
  const pick = president.candidates[0].id;

  assert.equal((await srv.call('POST', '/api/vote', { token, body: { positionId: 'president', candidateId: pick } })).status, 201);
  const again = await srv.call('POST', '/api/vote', { token, body: { positionId: 'president', candidateId: pick } });
  assert.equal(again.status, 409);

  const results = await srv.call('GET', '/api/results');
  const tally = results.body.positions.find((p) => p.id === 'president');
  assert.equal(tally.totalVotes, 1);
  assert.equal(results.body.voters, 1);
});

test('a vote for a candidate in a different position is rejected', async () => {
  const { body } = await signIn('DEMO/004', 'student04@demo.school.example');
  const res = await srv.call('POST', '/api/vote', {
    token: body.token,
    body: { positionId: 'treasurer', candidateId: 'president-1' },
  });
  assert.equal(res.status, 400);
});

test('voting requires a session', async () => {
  const res = await srv.call('POST', '/api/vote', { body: { positionId: 'president', candidateId: 'president-1' } });
  assert.equal(res.status, 401);
});

test('stored ballots cannot be linked back to a member', () => {
  const ballotColumns = srv.db.prepare('PRAGMA table_info(ballots)').all().map((c) => c.name);
  assert.deepEqual(ballotColumns.sort(), ['candidate_id', 'id', 'position_id']);
});

test('public results contain no voter-level fields', async () => {
  const text = JSON.stringify((await srv.call('GET', '/api/results')).body);
  assert.doesNotMatch(text, /@|DEMO\/\d+|"(email|matric|member_id|memberId)"/i);
});
