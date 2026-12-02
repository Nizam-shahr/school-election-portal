const path = require('path');

/**
 * Reads configuration from environment variables.
 * Secrets (ADMIN_PASSWORD_HASH, SESSION_SECRET) are never hard-coded.
 */
function loadConfig(env = process.env) {
  return {
    port: Number(env.PORT) || 5000,
    frontendUrl: env.FRONTEND_URL || 'http://localhost:3000',
    databasePath: env.DATABASE_PATH || path.join(__dirname, '..', 'data', 'demo.db'),
    adminPasswordHash: env.ADMIN_PASSWORD_HASH || '',
    sessionSecret: env.SESSION_SECRET || '',
    sessionTtlSeconds: Number(env.SESSION_TTL_SECONDS) || 60 * 60,
    rateLimit: {
      windowMs: 15 * 60 * 1000,
      max: Number(env.AUTH_RATE_LIMIT) || 20,
    },
  };
}

function assertConfig(config) {
  if (!config.sessionSecret || config.sessionSecret.length < 32) {
    throw new Error('SESSION_SECRET must be set to at least 32 characters. Run `npm run init-env` to create backend/.env.');
  }
  if (!config.adminPasswordHash) {
    console.warn('ADMIN_PASSWORD_HASH is not set: admin login is disabled.');
  }
}

module.exports = { loadConfig, assertConfig };
