// Very small login for officials (municipality workers).
// Citizens do not log in at all. Officials type one shared password (OFFICIAL_PASSWORD in server/.env)
// and get a random token. The token must be sent with every "official only" request.

import { randomUUID, timingSafeEqual, createHash } from 'node:crypto';

/** Tokens of logged-in officials. Kept in memory, so a server restart logs everyone out. */
const officialTokens = new Set();

// compares two strings without leaking how many characters matched
function samePassword(a, b) {
  const hash = (value) => createHash('sha256').update(value).digest();
  return timingSafeEqual(hash(a), hash(b));
}

/** Returns a new token if the password is right, otherwise null. */
export function loginOfficial(password) {
  const expected = process.env.OFFICIAL_PASSWORD;
  if (!expected || typeof password !== 'string' || !samePassword(password, expected)) return null;

  const token = randomUUID();
  officialTokens.add(token);
  return token;
}

export function logoutOfficial(token) {
  officialTokens.delete(token);
}

/** Reads "Authorization: Bearer <token>" from the request. */
export function tokenFrom(req) {
  const header = req.get('Authorization') ?? '';
  return header.startsWith('Bearer ') ? header.slice(7) : '';
}

/** Express middleware: lets the request through only for logged-in officials. */
export function requireOfficial(req, res, next) {
  if (!officialTokens.has(tokenFrom(req))) {
    return res.status(401).json({ message: 'Only officials can do this. Please log in again.' });
  }
  next();
}
