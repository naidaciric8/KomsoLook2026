// Demo data so the app does not look empty the first time it is opened.
// Run `npm run reset-db` to put the demo data back (handy before a presentation).

import { pathToFileURL } from 'node:url';
import { db, transaction } from './db.js';

// Dates are relative to "now" so the demo always looks fresh.

function daysAgo(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
}

function fakeSupporters(count) {
  return Array.from({ length: count }, (_, i) => `seed-neighbor-${i}`);
}

const FIRST_NAMES = ['Amra', 'Marko', 'Lejla', 'Ivana', 'Kenan', 'Jelena', 'Tarik', 'Ana', 'Dino', 'Milica'];

function fakeSignatures(count, daysBack) {
  return Array.from({ length: count }, (_, i) => ({
    name: `${FIRST_NAMES[i % FIRST_NAMES.length]} ${String.fromCharCode(65 + (i % 26))}.`,
    neighborId: `seed-neighbor-${i}`,
    date: daysAgo(Math.max(0, daysBack - (i % daysBack))),
  }));
}

// The cities, streets and companies are real places in Bosnia and Herzegovina.
// The reports themselves are made-up examples.
// lat / lng = the spot on the map, copied once from openstreetmap.org (right click → "Show address").
const seedIssues = [
  {
    id: 'issue-1',
    title: 'Deep pothole in front of the primary school',
    description:
      'A pothole about 40 cm wide has opened right at the pedestrian crossing in front of the school. Children walk around it into the road and cars swerve to avoid it.',
    category: 'roads',
    severity: 'critical',
    neighborhood: 'Sarajevo',
    address: 'Zmaja od Bosne 12, Novo Sarajevo',
    lat: 43.8556,
    lng: 18.3985,
    author: 'Amra H.',
    createdAt: daysAgo(9),
    status: 'sent',
    supporters: fakeSupporters(23),
    comments: [
      { id: 'c-1', author: 'Kenan M.', text: 'My son almost tripped there this morning. Please fix it!', createdAt: daysAgo(8) },
      { id: 'c-2', author: 'Selma K.', text: 'Same problem last winter, it only gets bigger.', createdAt: daysAgo(6) },
    ],
    history: [
      { status: 'open', date: daysAgo(9), note: 'Reported by a neighbour' },
      { status: 'sent', date: daysAgo(4), note: 'Reached 15 supports – sent to the responsible authority' },
    ],
  },
  {
    id: 'issue-2',
    title: 'Street lights out on the whole block',
    description:
      'Five street lights in a row have not worked for two weeks. The street is completely dark after 5 PM and people do not feel safe walking home.',
    category: 'lighting',
    severity: 'high',
    neighborhood: 'Banja Luka',
    address: 'Jovana Dučića, Borik',
    lat: 44.779,
    lng: 17.2075,
    author: 'Marko S.',
    createdAt: daysAgo(14),
    status: 'in_progress',
    supporters: fakeSupporters(31),
    comments: [
      { id: 'c-3', author: 'Jelena P.', text: 'A crew came yesterday and checked the cables 👍', createdAt: daysAgo(1) },
    ],
    history: [
      { status: 'open', date: daysAgo(14), note: 'Reported by a neighbour' },
      { status: 'sent', date: daysAgo(10), note: 'Reached 15 supports – sent to the responsible authority' },
      { status: 'in_progress', date: daysAgo(2), note: 'Authority started working on it' },
    ],
  },
  {
    id: 'issue-3',
    title: 'Overflowing containers behind the market',
    description:
      'The garbage containers have not been emptied for days. Waste is spread across the parking lot and it attracts stray animals.',
    category: 'waste',
    severity: 'medium',
    neighborhood: 'Zenica',
    address: 'Masarykova, parking behind the city market',
    lat: 44.2028,
    lng: 17.9065,
    author: 'Ema D.',
    createdAt: daysAgo(3),
    status: 'open',
    supporters: fakeSupporters(11),
    comments: [],
    history: [{ status: 'open', date: daysAgo(3), note: 'Reported by a neighbour' }],
  },
  {
    id: 'issue-4',
    title: 'Burst water pipe flooding the sidewalk',
    description:
      'Clean water is flowing out of the ground next to the bus stop. In the morning it freezes and the sidewalk becomes an ice rink.',
    category: 'water',
    severity: 'critical',
    neighborhood: 'Tuzla',
    address: 'Armije BiH, bus stop Slatina',
    lat: 44.5398,
    lng: 18.6505,
    author: 'Dino P.',
    createdAt: daysAgo(2),
    status: 'open',
    supporters: fakeSupporters(13),
    comments: [
      { id: 'c-4', author: 'Nejra A.', text: 'An elderly lady slipped here today. This is urgent.', createdAt: daysAgo(1) },
    ],
    history: [{ status: 'open', date: daysAgo(2), note: 'Reported by a neighbour' }],
  },
  {
    id: 'issue-5',
    title: 'Broken swings at the city park playground',
    description:
      'Two swings have broken chains and the slide has a sharp metal edge. Kids still play there every afternoon.',
    category: 'parks',
    severity: 'high',
    neighborhood: 'Bijeljina',
    address: 'City park, near Trg kralja Petra I Karađorđevića',
    lat: 44.7566,
    lng: 19.216,
    author: 'Milica R.',
    createdAt: daysAgo(20),
    status: 'open',
    supporters: fakeSupporters(9),
    comments: [],
    history: [{ status: 'open', date: daysAgo(20), note: 'Reported by a neighbour' }],
  },
  {
    id: 'issue-6',
    title: 'Cars speeding through residential street',
    description:
      'Drivers use our street as a shortcut and go way over 50 km/h. We need a speed bump or at least a speed limit sign.',
    category: 'safety',
    severity: 'high',
    neighborhood: 'Mostar',
    address: 'Maršala Tita, near the elementary school',
    lat: 43.346,
    lng: 17.8105,
    author: 'Haris T.',
    createdAt: daysAgo(6),
    status: 'open',
    supporters: fakeSupporters(14),
    comments: [],
    history: [{ status: 'open', date: daysAgo(6), note: 'Reported by a neighbour' }],
  },
  {
    id: 'issue-7',
    title: 'Illegal dump site near the river bank',
    description: 'Someone is dumping construction waste near the Miljacka river walkway.',
    category: 'waste',
    severity: 'medium',
    neighborhood: 'Sarajevo',
    address: 'Miljacka walkway near Šeher-Ćehaja bridge, Stari Grad',
    lat: 43.8586,
    lng: 18.4339,
    author: 'Adnan R.',
    createdAt: daysAgo(30),
    status: 'resolved',
    supporters: fakeSupporters(27),
    comments: [
      { id: 'c-5', author: 'Amra H.', text: 'Cleaned up today, thank you everyone!', createdAt: daysAgo(5) },
    ],
    history: [
      { status: 'open', date: daysAgo(30), note: 'Reported by a neighbour' },
      { status: 'sent', date: daysAgo(25), note: 'Reached 15 supports – sent to the responsible authority' },
      { status: 'in_progress', date: daysAgo(12), note: 'Authority started working on it' },
      { status: 'resolved', date: daysAgo(5), note: 'Problem fixed 🎉' },
    ],
  },
  {
    id: 'issue-8',
    title: 'Faded pedestrian crossing lines',
    description: 'The zebra crossing is almost invisible, especially at night and when it rains.',
    category: 'safety',
    severity: 'medium',
    neighborhood: 'Bihać',
    address: 'Bosanska street, crossing in the old town',
    lat: 44.814,
    lng: 15.8695,
    author: 'Lejla S.',
    createdAt: daysAgo(1),
    status: 'open',
    supporters: fakeSupporters(4),
    comments: [],
    history: [{ status: 'open', date: daysAgo(1), note: 'Reported by a neighbour' }],
  },
];

const seedPetitions = [
  {
    id: 'petition-1',
    title: 'Speed bumps for Maršala Tita street in Mostar',
    description:
      'We ask the City of Mostar to install two speed bumps and a 30 km/h sign near the school, where children cross the street every day.',
    goal: 100,
    author: 'Haris T.',
    createdAt: daysAgo(5),
    issueId: 'issue-6',
    status: 'active',
    signatures: fakeSignatures(64, 5),
  },
  {
    id: 'petition-2',
    title: 'A safe, renovated playground in the Bijeljina city park',
    description:
      'The playground in the city park is falling apart. We ask for new swings, a safe slide and soft flooring.',
    goal: 150,
    author: 'Milica R.',
    createdAt: daysAgo(18),
    issueId: 'issue-5',
    status: 'active',
    signatures: fakeSignatures(97, 18),
  },
  {
    id: 'petition-3',
    title: 'More recycling points in Banja Luka',
    description:
      'Large neighbourhoods like Borik and Starčevica have only a few recycling points. We ask for at least ten more.',
    goal: 80,
    author: 'Jelena P.',
    createdAt: daysAgo(40),
    status: 'delivered',
    signatures: fakeSignatures(80, 40),
  },
];

/** Deletes everything and inserts the demo data again. */
export function seedDatabase() {
  transaction(() => {
    db.exec('DELETE FROM signatures; DELETE FROM petitions; DELETE FROM comments; DELETE FROM supports; DELETE FROM status_history; DELETE FROM issues;');

    const insertIssue = db.prepare(
      `INSERT INTO issues (id, title, description, category, severity, neighborhood, address, lat, lng, photo, author, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?)`,
    );
    const insertSupport = db.prepare('INSERT INTO supports (issue_id, neighbor_id, created_at) VALUES (?, ?, ?)');
    const insertComment = db.prepare('INSERT INTO comments (id, issue_id, author, text, created_at) VALUES (?, ?, ?, ?, ?)');
    const insertHistory = db.prepare('INSERT INTO status_history (issue_id, status, note, date) VALUES (?, ?, ?, ?)');

    for (const issue of seedIssues) {
      insertIssue.run(
        issue.id, issue.title, issue.description, issue.category, issue.severity,
        issue.neighborhood, issue.address, issue.lat, issue.lng, issue.author, issue.status, issue.createdAt,
      );
      issue.supporters.forEach((neighborId) => insertSupport.run(issue.id, neighborId, issue.createdAt));
      issue.comments.forEach((c) => insertComment.run(c.id, issue.id, c.author, c.text, c.createdAt));
      issue.history.forEach((h) => insertHistory.run(issue.id, h.status, h.note, h.date));
    }

    const insertPetition = db.prepare(
      `INSERT INTO petitions (id, title, description, goal, author, issue_id, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    );
    const insertSignature = db.prepare('INSERT INTO signatures (petition_id, neighbor_id, name, date) VALUES (?, ?, ?, ?)');

    for (const p of seedPetitions) {
      insertPetition.run(p.id, p.title, p.description, p.goal, p.author, p.issueId ?? null, p.status, p.createdAt);
      p.signatures.forEach((s) => insertSignature.run(p.id, s.neighborId, s.name, s.date));
    }
  });
}

/** Seeds only if the database is empty (first start). */
export function seedIfEmpty() {
  const { total } = db.prepare('SELECT COUNT(*) AS total FROM issues').get();
  if (total === 0) seedDatabase();
  addMissingDemoLocations();
}

/** Demo reports saved before the map existed get their spot on the map (nothing else is changed). */
function addMissingDemoLocations() {
  const update = db.prepare('UPDATE issues SET lat = ?, lng = ? WHERE id = ? AND lat IS NULL');
  seedIssues.forEach((issue) => update.run(issue.lat, issue.lng, issue.id));
}

// Allows running this file directly: `node src/seed.js`
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  seedDatabase();
  console.log('✔ Database reset with demo data');
}
