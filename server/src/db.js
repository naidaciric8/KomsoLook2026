// Database connection + schema.
// We use SQLite (built into Node.js as `node:sqlite`) so there is nothing extra to install.
// The whole database is one file: server/data/komsolook.db

import { mkdirSync } from 'node:fs';
import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'node:url';

const dataFolder = fileURLToPath(new URL('../data/', import.meta.url));
mkdirSync(dataFolder, { recursive: true });

// the tests set DB_PATH to ':memory:', so they never touch the real database
export const db = new DatabaseSync(process.env.DB_PATH ?? `${dataFolder}komsolook.db`);
db.exec(`
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS issues (
    id           TEXT PRIMARY KEY,
    title        TEXT NOT NULL,
    description  TEXT NOT NULL,
    category     TEXT NOT NULL,
    severity     TEXT NOT NULL CHECK (severity IN ('low', 'medium', 'high', 'critical')),
    neighborhood TEXT NOT NULL,
    address      TEXT NOT NULL,
    lat          REAL,            -- map location (latitude), chosen on the map when reporting
    lng          REAL,            -- map location (longitude)
    photo        TEXT,
    author       TEXT NOT NULL,
    status       TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'sent', 'in_progress', 'resolved')),
    created_at   TEXT NOT NULL
  );

  -- one row per neighbour who pressed "Me too" (composite key = a neighbour can support only once)
  CREATE TABLE IF NOT EXISTS supports (
    issue_id    TEXT NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
    neighbor_id TEXT NOT NULL,
    created_at  TEXT NOT NULL,
    PRIMARY KEY (issue_id, neighbor_id)
  );

  CREATE TABLE IF NOT EXISTS comments (
    id         TEXT PRIMARY KEY,
    issue_id   TEXT NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
    author     TEXT NOT NULL,
    text       TEXT NOT NULL,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS status_history (
    id       INTEGER PRIMARY KEY AUTOINCREMENT,
    issue_id TEXT NOT NULL REFERENCES issues(id) ON DELETE CASCADE,
    status   TEXT NOT NULL,
    note     TEXT NOT NULL,
    date     TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS petitions (
    id          TEXT PRIMARY KEY,
    title       TEXT NOT NULL,
    description TEXT NOT NULL,
    goal        INTEGER NOT NULL CHECK (goal > 0),
    author      TEXT NOT NULL,
    issue_id    TEXT REFERENCES issues(id) ON DELETE SET NULL,
    status      TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'delivered')),
    created_at  TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS signatures (
    petition_id TEXT NOT NULL REFERENCES petitions(id) ON DELETE CASCADE,
    neighbor_id TEXT NOT NULL,
    name        TEXT NOT NULL,
    date        TEXT NOT NULL,
    PRIMARY KEY (petition_id, neighbor_id)
  );
`);

// Databases created before the map existed do not have the lat/lng columns yet – add them once.
const issueColumns = db.prepare('PRAGMA table_info(issues)').all().map((column) => column.name);
if (!issueColumns.includes('lat')) db.exec('ALTER TABLE issues ADD COLUMN lat REAL');
if (!issueColumns.includes('lng')) db.exec('ALTER TABLE issues ADD COLUMN lng REAL');

export function createId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Runs several statements as one transaction – either all succeed or none do. */
export function transaction(work) {
  db.exec('BEGIN');
  try {
    const result = work();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
