import type { PriorityLevel } from '../types';

/** The score comes from the server (server/src/priority.js) – here it only gets its level. */
export function priorityLevel(score: number): PriorityLevel {
  if (score >= 100) return 'Critical';
  if (score >= 70) return 'High';
  if (score >= 40) return 'Medium';
  return 'Low';
}
