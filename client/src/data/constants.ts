import type { Category, IssueStatus, PriorityLevel, Severity } from '../types';
// Texts (labels, authority names) live in i18n/translations.ts – here are only the non-text values.

export const CATEGORIES: Record<Category, { icon: string; color: string }> = {
  roads: { icon: '🚧', color: '#ffb347' },
  lighting: { icon: '💡', color: '#ffe066' },
  waste: { icon: '🗑️', color: '#9ee493' },
  water: { icon: '💧', color: '#8ecae6' },
  parks: { icon: '🌳', color: '#b5e48c' },
  safety: { icon: '🚸', color: '#ff8fa3' },
  other: { icon: '📌', color: '#cdb4db' },
};

export const CATEGORY_KEYS = Object.keys(CATEGORIES) as Category[];

/** Weight used in the priority score. */
export const SEVERITY_WEIGHTS: Record<Severity, number> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4,
};

export const SEVERITY_KEYS = Object.keys(SEVERITY_WEIGHTS) as Severity[];

export const STATUS_KEYS: IssueStatus[] = ['open', 'sent', 'in_progress', 'resolved'];

/** Colour of a dot on the map for each status (red = needs help, green = fixed). */
export const STATUS_COLORS: Record<IssueStatus, string> = {
  open: '#d8261d',
  sent: '#2f6fdf',
  in_progress: '#f2a900',
  resolved: '#2f9e6a',
};

/** Colour of a dot on the /issues map for each priority level. */
export const PRIORITY_COLORS: Record<PriorityLevel, string> = {
  Critical: '#d8261d',
  High: '#ef7d1a',
  Medium: '#f2c200',
  Low: '#2f9e6a',
};

/** Number of neighbour supports needed before a report is sent to the authorities. */
export const SUPPORT_THRESHOLD = 15;
