const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const tokens = require('../src/tokens');
const { startTestServer, TEST_ADMIN_PASSWORD } = require('./helpers');

let srv;
before(async () => { srv = await startTestServer(); });
after(async () => { await srv.close(); });

test('admin login with no password returns 401', async () => {
  const res = await srv.call('POST', '/api/admin/login', { body: {} });
  assert.equal(res.status, 401);
  assert.equal(res.body.token, undefined);
});

test('admin login with an empty password returns 401', async () => {
  const res = await srv.call('POST', '/api/admin/login', { body: { password: '' } });
  assert.equal(res.status, 401);
});

test('admin login with a wrong password returns 401', async () => {
  const res = await srv.call('POST', '/api/admin/login', { body: { password: 'definitely-wrong-password' } }); // secret-scan: allow (intentionally wrong)
  assert.equal(res.status, 401);
  assert.equal(res.body.token, undefined);
});

test('admin overview without a token returns 401', async () => {
  const res = await srv.call('GET', '/api/admin/overview');
  assert.equal(res.status, 401);
});

test('admin overview with a forged or voter token returns 401', async () => {
  const forged = tokens.sign({ role: 'admin' }, 'not-the-server-secret-not-the-server-secret', 60);
  assert.equal((await srv.call('GET', '/api/admin/overview', { token: forged })).status, 401);

  const voter = await srv.call('POST', '/api/sign-in', {
    body: { matric: 'DEMO/001', email: 'student01@demo.school.example' },
  });
  assert.equal((await srv.call('GET', '/api/admin/overview', { token: voter.body.token })).status, 401);
});

test('admin login fails when no hash is configured, even with the right password', async () => {
  const original = srv.config.adminPasswordHash;
  srv.config.adminPasswordHash = '';
  try {
    const res = await srv.call('POST', '/api/admin/login', { body: { password: TEST_ADMIN_PASSWORD } });
    assert.equal(res.status, 401);
  } finally {
    srv.config.adminPasswordHash = original;
  }
});

test('admin login with the right password returns a token that opens the overview', async () => {
  const login = await srv.call('POST', '/api/admin/login', { body: { password: TEST_ADMIN_PASSWORD } });
  assert.equal(login.status, 200);
  const overview = await srv.call('GET', '/api/admin/overview', { token: login.body.token });
  assert.equal(overview.status, 200);
  assert.equal(overview.body.registerSize, 20);
});

test('old debug and dump routes do not exist', async () => {
  for (const path of ['/api/dev/votes-table', '/api/backup/users', '/api/backup/download', '/api/emergency-backup']) {
    assert.equal((await srv.call('GET', path)).status, 404, path);
  }
});
