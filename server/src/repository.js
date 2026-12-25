// All SQL queries live here. Routes call these functions and never write SQL themselves.
// Each function returns plain objects in the same shape the React app expects (see client/src/types.ts).

import { AUTHORITIES, STATUS_NOTES, SUPPORT_THRESHOLD } from './constants.js';
import { getLocalAuthority } from './authorities.js';
import { createId, db, transaction } from './db.js';
import { sendIssueToAuthority } from './mailer.js';
import { priorityScore } from './priority.js';

const now = () => new Date().toISOString();

/* --------------------------------- Issues --------------------------------- */

/**
 * Loads the related rows of many issues or petitions with ONE query and groups them by `ownerId`.
 * Without this, a list of 100 issues would need 4 extra queries for every issue (the "N+1 queries" problem).
 */
function loadGrouped(sql, ids) {
  const placeholders = ids.map(() => '?').join(', ');
  const rows = db.prepare(sql.replace('(?)', `(${placeholders})`)).all(...ids);
  return Object.groupBy(rows, (row) => row.ownerId);
}

/** Turns rows from the `issues` table + their related rows into Issue objects. */
function buildIssues(rows) {
  const ids = rows.map((row) => row.id);

  const supports = loadGrouped(
    'SELECT issue_id AS ownerId, neighbor_id AS neighborId FROM supports WHERE issue_id IN (?) ORDER BY created_at',
    ids,
  );
  const comments = loadGrouped(
    `SELECT issue_id AS ownerId, id, author, text, created_at AS createdAt
     FROM comments WHERE issue_id IN (?) ORDER BY created_at`,
    ids,
  );
  const history = loadGrouped(
    'SELECT issue_id AS ownerId, status, note, date FROM status_history WHERE issue_id IN (?) ORDER BY date, id',
    ids,
  );
  const signatures = loadGrouped(
    `SELECT petitions.issue_id AS ownerId, COUNT(*) AS total
     FROM signatures JOIN petitions ON petitions.id = signatures.petition_id
     WHERE petitions.issue_id IN (?) GROUP BY petitions.issue_id`,
    ids,
  );

  return rows.map((row) => {
    const supporters = (supports[row.id] ?? []).map((s) => s.neighborId);

    return {
      id: row.id,
      title: row.title,
      description: row.description,
      category: row.category,
      severity: row.severity,
      neighborhood: row.neighborhood,
      address: row.address,
      lat: row.lat ?? null,
      lng: row.lng ?? null,
      localAuthority: getLocalAuthority(row.neighborhood, row.category),
      photo: row.photo ?? undefined,
      author: row.author,
      createdAt: row.created_at,
      status: row.status,
      priorityScore: priorityScore({
        severity: row.severity,
        status: row.status,
        createdAt: row.created_at,
        supports: supporters.length,
        signatures: signatures[row.id]?.[0].total ?? 0,
      }),
      supporters,
      comments: (comments[row.id] ?? []).map(({ id, author, text, createdAt }) => ({ id, author, text, createdAt })),
      history: (history[row.id] ?? []).map(({ status, note, date }) => ({ status, note, date })),
    };
  });
}

export function findAllIssues() {
  return buildIssues(db.prepare('SELECT * FROM issues ORDER BY created_at DESC').all());
}

export function findIssueById(id) {
  const row = db.prepare('SELECT * FROM issues WHERE id = ?').get(id);
  return row ? buildIssues([row])[0] : null;
}

function addHistory(issueId, status, note, date = now()) {
  db.prepare('INSERT INTO status_history (issue_id, status, note, date) VALUES (?, ?, ?, ?)').run(
    issueId,
    status,
    note,
    date,
  );
}

export function insertIssue(input, neighborId) {
  const id = input.id ?? createId('issue');
  const createdAt = input.createdAt ?? now();

  transaction(() => {
    db.prepare(
      `INSERT INTO issues (id, title, description, category, severity, neighborhood, address, lat, lng, photo, author, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?)`,
    ).run(
      id,
      input.title,
      input.description,
      input.category,
      input.severity,
      input.neighborhood,
      input.address,
      input.lat,
      input.lng,
      input.photo ?? null,
      input.author,
      createdAt,
    );

    addHistory(id, 'open', 'Reported by a neighbour', createdAt);
    // the reporter automatically supports their own report
    db.prepare('INSERT INTO supports (issue_id, neighbor_id, created_at) VALUES (?, ?, ?)').run(id, neighborId, createdAt);
  });

  return findIssueById(id);
}

/**
 * Adds or removes a neighbour's support.
 * Business rule: when an OPEN issue reaches SUPPORT_THRESHOLD it is sent to the responsible authority.
 */
export function toggleSupport(issueId, neighborId, language = 'en') {
  const issue = db.prepare('SELECT id, status, category FROM issues WHERE id = ?').get(issueId);
  if (!issue) return null;

  let justSent = false;

  transaction(() => {
    const existing = db
      .prepare('SELECT 1 FROM supports WHERE issue_id = ? AND neighbor_id = ?')
      .get(issueId, neighborId);

    if (existing) {
      db.prepare('DELETE FROM supports WHERE issue_id = ? AND neighbor_id = ?').run(issueId, neighborId);
      return;
    }

    db.prepare('INSERT INTO supports (issue_id, neighbor_id, created_at) VALUES (?, ?, ?)').run(issueId, neighborId, now());

    const { total } = db.prepare('SELECT COUNT(*) AS total FROM supports WHERE issue_id = ?').get(issueId);
    if (issue.status === 'open' && total >= SUPPORT_THRESHOLD) {
      db.prepare("UPDATE issues SET status = 'sent' WHERE id = ?").run(issueId);
      addHistory(issueId, 'sent', `Reached ${SUPPORT_THRESHOLD} supports – sent to ${AUTHORITIES[issue.category]}`);
      justSent = true;
    }
  });

  const updated = findIssueById(issueId);
  // the e-mail is sent in the background, so the neighbour does not wait for Gmail
  if (justSent) sendIssueToAuthority(updated, language);
  return updated;
}

export function insertComment(issueId, author, text) {
  if (!db.prepare('SELECT 1 FROM issues WHERE id = ?').get(issueId)) return null;

  db.prepare('INSERT INTO comments (id, issue_id, author, text, created_at) VALUES (?, ?, ?, ?, ?)').run(
    createId('comment'),
    issueId,
    author,
    text,
    now(),
  );

  return findIssueById(issueId);
}

export function updateIssueStatus(issueId, status, language = 'en') {
  const issue = db.prepare('SELECT status FROM issues WHERE id = ?').get(issueId);
  if (!issue) return null;

  if (issue.status !== status) {
    transaction(() => {
      db.prepare('UPDATE issues SET status = ? WHERE id = ?').run(status, issueId);
      addHistory(issueId, status, STATUS_NOTES[status]);
    });
  }

  const updated = findIssueById(issueId);
  // an official can also send an issue manually from the official page
  if (status === 'sent' && issue.status !== 'sent') sendIssueToAuthority(updated, language);
  return updated;
}

/* -------------------------------- Petitions -------------------------------- */

/** Turns rows from the `petitions` table + their signatures into Petition objects. */
function buildPetitions(rows) {
  const signatures = loadGrouped(
    `SELECT petition_id AS ownerId, name, neighbor_id AS neighborId, date
     FROM signatures WHERE petition_id IN (?) ORDER BY date`,
    rows.map((row) => row.id),
  );

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description,
    goal: row.goal,
    author: row.author,
    createdAt: row.created_at,
    issueId: row.issue_id ?? undefined,
    status: row.status,
    signatures: (signatures[row.id] ?? []).map(({ name, neighborId, date }) => ({ name, neighborId, date })),
  }));
}

export function findAllPetitions() {
  return buildPetitions(db.prepare('SELECT * FROM petitions ORDER BY created_at DESC').all());
}

export function findPetitionById(id) {
  const row = db.prepare('SELECT * FROM petitions WHERE id = ?').get(id);
  return row ? buildPetitions([row])[0] : null;
}

export function insertPetition(input, neighborId) {
  const id = input.id ?? createId('petition');
  const createdAt = input.createdAt ?? now();

  transaction(() => {
    db.prepare(
      `INSERT INTO petitions (id, title, description, goal, author, issue_id, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run(id, input.title, input.description, input.goal, input.author, input.issueId ?? null, input.status ?? 'active', createdAt);

    // the author is the first one to sign
    if (neighborId) {
      db.prepare('INSERT INTO signatures (petition_id, neighbor_id, name, date) VALUES (?, ?, ?, ?)').run(
        id,
        neighborId,
        input.author,
        createdAt,
      );
    }
  });

  return findPetitionById(id);
}

/** Signs once per neighbour. Business rule: reaching the goal marks the petition as delivered. */
export function signPetition(petitionId, name, neighborId) {
  const petition = db.prepare('SELECT status, goal FROM petitions WHERE id = ?').get(petitionId);
  if (!petition) return null;

  if (petition.status === 'active') {
    transaction(() => {
      // INSERT OR IGNORE: if this neighbour already signed, the primary key stops a duplicate
      db.prepare('INSERT OR IGNORE INTO signatures (petition_id, neighbor_id, name, date) VALUES (?, ?, ?, ?)').run(
        petitionId,
        neighborId,
        name,
        now(),
      );

      const { total } = db.prepare('SELECT COUNT(*) AS total FROM signatures WHERE petition_id = ?').get(petitionId);
      if (total >= petition.goal) {
        db.prepare("UPDATE petitions SET status = 'delivered' WHERE id = ?").run(petitionId);
      }
    });
  }

  return findPetitionById(petitionId);
}

/* ---------------------------------- Stats ---------------------------------- */

export function getStats() {
  // one query with sub-selects instead of loading every row
  return db
    .prepare(
      `SELECT
        (SELECT COUNT(*) FROM issues) AS reported,
        (SELECT COUNT(*) FROM issues WHERE status = 'resolved') AS resolved,
        (SELECT COUNT(*) FROM issues WHERE status <> 'open') AS sent,
        (SELECT COUNT(*) FROM supports) AS supports,
        (SELECT COUNT(*) FROM signatures) AS signatures`,
    )
    .get();
}
