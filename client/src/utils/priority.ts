import { SEVERITY_WEIGHTS } from '../data/constants';
import type { Issue, Petition, PriorityLevel } from '../types';

const DAY_MS = 1000 * 60 * 60 * 24;

export function daysSince(isoDate: string, now: Date = new Date()): number {
  return Math.max(0, Math.floor((now.getTime() - new Date(isoDate).getTime()) / DAY_MS));
}

/**
 * Priority score – the heart of the app.
 *
 *   score = severity * 10          (how dangerous it is)
 *         + supporters * 3          (how many neighbours are affected)
 *         + days open (max 30)      (problems should not be forgotten)
 *         + petition signatures / 10 (extra community pressure)
 *
 * Resolved issues always have a score of 0.
 */
export function priorityScore(issue: Issue, petitions: Petition[] = []): number {
  if (issue.status === 'resolved') return 0;

  const severity = SEVERITY_WEIGHTS[issue.severity] * 10;
  const support = issue.supporters.length * 3;
  const age = Math.min(daysSince(issue.createdAt), 30);
  const signatures = petitions
    .filter((p) => p.issueId === issue.id)
    .reduce((sum, p) => sum + p.signatures.length, 0);

  return Math.round(severity + support + age + signatures / 10);
}

export function priorityLevel(score: number): PriorityLevel {
  if (score >= 100) return 'Critical';
  if (score >= 70) return 'High';
  if (score >= 40) return 'Medium';
  return 'Low';
}
