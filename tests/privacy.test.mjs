// Fails if published election data, or any frontend source, could identify a voter.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const electionsDir = path.join(root, 'data', 'elections');

// Matric formats: DEMO/001, 21/08/0123, CSC/2021/045, and matric-style school emails like 2203cmp001.
const MATRIC_PATTERNS = [
  /\b[A-Z]{2,5}\/\d{2,4}(?:\/\d{2,4})?\b/i,
  /\b\d{2}\/\d{2}[A-Z]{0,4}\/?\d{3,4}\b/i,
  /\b\d{4}[a-z]{2,4}\d{3}\b/i,
];
const FORBIDDEN_KEY = /^(email|e-?mail|matric\w*|voter|voters|voterId|voter_id|voterEmail|voterName|member\w*|userId|user_id|ballots?|deviceId|ip)$/i;

function collectKeys(value, keys = []) {
  if (Array.isArray(value)) value.forEach((v) => collectKeys(v, keys));
  else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      keys.push(k);
      collectKeys(v, keys);
    }
  }
  return keys;
}

const electionFiles = fs.readdirSync(electionsDir).filter((f) => !f.startsWith('.'));

test('there is at least one published election', () => {
  assert.ok(electionFiles.some((f) => f.endsWith('.json')));
});

for (const file of electionFiles) {
  const text = fs.readFileSync(path.join(electionsDir, file), 'utf8');

  test(`${file}: contains no "@" (no email addresses)`, () => {
    assert.ok(!text.includes('@'), 'found "@"');
  });

  test(`${file}: contains no matric-number patterns`, () => {
    for (const pattern of MATRIC_PATTERNS) assert.doesNotMatch(text, pattern);
  });

  test(`${file}: has no voter-level keys`, () => {
    const bad = collectKeys(JSON.parse(text)).filter((k) => FORBIDDEN_KEY.test(k));
    assert.deepEqual(bad, [], `forbidden keys: ${bad.join(', ')}`);
  });

  test(`${file}: totals are internally consistent`, () => {
    const e = JSON.parse(text);
    const sum = e.positions.reduce((n, p) => n + p.contestants.reduce((m, c) => m + c.votes, 0), 0);
    assert.equal(sum, e.validVotes);
    assert.ok(e.verifiedVoters <= e.registerSize);
    assert.equal(e.turnoutPercent, Math.round((1000 * e.verifiedVoters) / e.registerSize) / 10);
  });
}

test('frontend source contains no real email addresses or register data', () => {
  const offenders = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const p = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(p);
      else if (/\.(js|jsx|ts|tsx|json)$/.test(entry.name)) {
        const emails = fs.readFileSync(p, 'utf8').match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g) || [];
        // Only the fake demo domain may appear (as placeholder text).
        if (emails.some((e) => !e.endsWith('@demo.school.example'))) offenders.push(path.relative(root, p));
      }
    }
  };
  walk(path.join(root, 'frontend', 'src'));
  assert.deepEqual(offenders, []);
});
