// Fallback secret/PII scan for when gitleaks is not installed.
// Usage: node scripts/secret-scan.mjs [--staged]
// Prints file, line and rule only. Matched values are never printed.
import { execSync } from 'node:child_process';
import fs from 'node:fs';

const staged = process.argv.includes('--staged');
const files = execSync(staged ? 'git diff --cached --name-only --diff-filter=ACM' : 'git ls-files --cached --others --exclude-standard', { encoding: 'utf8' })
  .split('\n')
  .filter(Boolean)
  .filter((f) => !/\.(png|jpe?g|gif|ico|webp)$/i.test(f) && !f.endsWith('package-lock.json'));

const RULES = [
  { id: 'email', re: /[\w.+-]+@[\w-]+(\.[\w-]+)+/g, allow: (m) => /@demo\.school\.example$/.test(m) || /@anthropic\.com$/.test(m) },
  { id: 'password-literal', re: /password\s*(===|==|=|:)\s*['"`][^'"`\s]{4,}['"`]/gi, allow: (m, line) => /typeof\s+[\w.?]*password[\w.?]*\s*===\s*'string'/.test(line) },
  { id: 'api-key', re: /(api[_-]?key|apikey|secret|token)\s*[:=]\s*['"`][A-Za-z0-9_\-]{16,}['"`]/gi, allow: () => false },
  { id: 'google-api-key', re: /AIza[0-9A-Za-z_\-]{35}/g, allow: () => false },
  { id: 'private-key', re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/g, allow: () => false },
  { id: 'bcrypt-hash', re: /\$2[aby]\$\d{2}\$[./A-Za-z0-9]{53}/g, allow: () => false },
  { id: 'long-hex', re: /\b[0-9a-f]{32,}\b/gi, allow: () => false },
  { id: 'matric-email', re: /\b\d{4}[a-z]{2,4}\d{3}@/gi, allow: () => false },
];

let findings = 0;
for (const file of files) {
  if (!fs.existsSync(file)) continue;
  const lines = fs.readFileSync(file, 'utf8').split('\n');
  lines.forEach((line, i) => {
    // A line can opt out explicitly, e.g. a deliberately wrong password in a test.
    if (line.includes('secret-scan: allow')) return;
    for (const rule of RULES) {
      for (const m of line.matchAll(rule.re)) {
        if (!rule.allow(m[0], line)) {
          findings += 1;
          console.log(`${file}:${i + 1}  ${rule.id}`);
        }
      }
    }
  });
}
console.log(`Scanned ${files.length} files: ${findings} finding(s).`);
process.exit(findings ? 1 : 0);
