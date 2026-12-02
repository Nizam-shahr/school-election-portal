const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

/**
 * Schema notes
 * - members: the eligibility register. Only people on it can sign in.
 * - participation: records THAT a member voted for a position (enforces one
 *   vote per position). It never stores the choice.
 * - ballots: stores WHAT was chosen, with a random id and no member id or
 *   timestamp, so a ballot cannot be joined back to a voter.
 */
const SCHEMA = `
  CREATE TABLE IF NOT EXISTS members (
    id     INTEGER PRIMARY KEY,
    matric TEXT NOT NULL UNIQUE,
    email  TEXT NOT NULL UNIQUE,
    name   TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS positions (
    id    TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    sort  INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS candidates (
    id          TEXT PRIMARY KEY,
    position_id TEXT NOT NULL REFERENCES positions(id),
    name        TEXT NOT NULL,
    sort        INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS participation (
    member_id   INTEGER NOT NULL REFERENCES members(id),
    position_id TEXT NOT NULL REFERENCES positions(id),
    PRIMARY KEY (member_id, position_id)
  ) WITHOUT ROWID;
  CREATE TABLE IF NOT EXISTS ballots (
    id           TEXT PRIMARY KEY,
    position_id  TEXT NOT NULL REFERENCES positions(id),
    candidate_id TEXT NOT NULL REFERENCES candidates(id)
  ) WITHOUT ROWID;
`;

function openDb(databasePath) {
  if (databasePath !== ':memory:') {
    fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  }
  const db = new Database(databasePath);
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.exec(SCHEMA);
  return db;
}

module.exports = { openDb };
