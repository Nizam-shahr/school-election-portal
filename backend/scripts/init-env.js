/**
 * Creates backend/.env for local development with a random SESSION_SECRET and
 * a hashed admin password. The password is printed once and never written to disk.
 *   npm run init-env                      -> generates a random admin password
 *   npm run init-env -- "my admin pass"   -> uses the password you give
 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');

const envPath = path.join(__dirname, '..', '.env');
if (fs.existsSync(envPath)) {
  console.error('backend/.env already exists. Delete it first if you want to regenerate it.');
  process.exit(1);
}

const password = process.argv[2] || crypto.randomBytes(12).toString('base64url');
const hash = bcrypt.hashSync(password, 12);
const secret = crypto.randomBytes(48).toString('base64url');

fs.writeFileSync(
  envPath,
  [
    'PORT=5000',
    'FRONTEND_URL=http://localhost:3000',
    `SESSION_SECRET=${secret}`,
    // Single quotes stop dotenv from expanding the $ signs in the bcrypt hash.
    `ADMIN_PASSWORD_HASH='${hash}'`,
    '',
  ].join('\n'),
);

console.log('Wrote backend/.env');
if (!process.argv[2]) console.log(`Admin password for this machine: ${password}`);
