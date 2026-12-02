// Server-only helper (used in getStaticProps). Reads aggregate results from data/elections/*.json.
import fs from 'fs';
import path from 'path';

const ELECTIONS_DIR = path.join(process.cwd(), '..', 'data', 'elections');

export function getAllElections() {
  return fs
    .readdirSync(ELECTIONS_DIR)
    .filter((file) => file.endsWith('.json'))
    .map((file) => JSON.parse(fs.readFileSync(path.join(ELECTIONS_DIR, file), 'utf8')))
    .sort((a, b) => b.date.localeCompare(a.date));
}

export function getElection(id) {
  return getAllElections().find((e) => e.id === id) || null;
}

export function summarise(election) {
  return {
    id: election.id,
    title: election.title,
    date: election.date,
    organisation: election.organisation,
    turnoutPercent: election.turnoutPercent,
    positions: election.positions.length,
    contestants: election.positions.reduce((n, p) => n + p.contestants.length, 0),
  };
}
