const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { loadConfig } = require('../src/config');
const { openDb } = require('../src/db');
const { createApp } = require('../src/app');
const { seed } = require('../scripts/seed');

const TEST_ADMIN_PASSWORD = crypto.randomBytes(16).toString('hex');

async function startTestServer() {
  const config = {
    ...loadConfig({}),
    sessionSecret: crypto.randomBytes(48).toString('hex'),
    adminPasswordHash: bcrypt.hashSync(TEST_ADMIN_PASSWORD, 4),
    rateLimit: { windowMs: 60_000, max: 1000 },
  };
  const db = openDb(':memory:');
  seed(db);
  const app = createApp({ db, config });
  const server = await new Promise((resolve) => {
    const s = app.listen(0, () => resolve(s));
  });
  const base = `http://127.0.0.1:${server.address().port}`;

  async function call(method, path, { body, token } = {}) {
    const headers = {};
    if (body !== undefined) headers['content-type'] = 'application/json';
    if (token) headers.authorization = `Bearer ${token}`;
    const res = await fetch(base + path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    const json = await res.json().catch(() => null);
    return { status: res.status, body: json };
  }

  return {
    call,
    db,
    config,
    close: () => new Promise((resolve) => server.close(() => { db.close(); resolve(); })),
  };
}

module.exports = { startTestServer, TEST_ADMIN_PASSWORD };
