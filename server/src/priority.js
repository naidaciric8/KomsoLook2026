// Priority score, the heart of the app.

import { SEVERITY_WEIGHTS } from './constants.js';

const DAY_MS = 1000 * 60 * 60 * 24;

/**
 * score = severity * 10 + supports * 3 + days open (max 30) + petition signatures / 10
 * Resolved issues always have a score of 0.
 */
export function priorityScore({ severity, status, createdAt, supports, signatures }) {
  if (status === 'resolved') return 0;

  const daysOpen = Math.max(0, Math.floor((Date.now() - new Date(createdAt).getTime()) / DAY_MS));
  return Math.round(SEVERITY_WEIGHTS[severity] * 10 + supports * 3 + Math.min(daysOpen, 30) + signatures / 10);
}