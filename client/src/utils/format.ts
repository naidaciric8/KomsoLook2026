import type { Language } from '../i18n/translations';

// Our own small date helpers, so dates look the same in every browser.

const MONTHS: Record<Language, string[]> = {
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  bs: ['jan', 'feb', 'mar', 'apr', 'maj', 'jun', 'jul', 'aug', 'sep', 'okt', 'nov', 'dec'],
};

type Unit = 'year' | 'month' | 'week' | 'day' | 'hour' | 'minute';

const UNIT_SECONDS: [number, Unit][] = [
  [60 * 60 * 24 * 365, 'year'],
  [60 * 60 * 24 * 30, 'month'],
  [60 * 60 * 24 * 7, 'week'],
  [60 * 60 * 24, 'day'],
  [60 * 60, 'hour'],
  [60, 'minute'],
];

/** Bosnian has three plural forms: 1 dan, 2–4 dana, 5+ dana (and 11–14 always use the last form). */
const BS_UNITS: Record<Unit, [string, string, string]> = {
  year: ['godinu', 'godine', 'godina'],
  month: ['mjesec', 'mjeseca', 'mjeseci'],
  week: ['sedmicu', 'sedmice', 'sedmica'],
  day: ['dan', 'dana', 'dana'],
  hour: ['sat', 'sata', 'sati'],
  minute: ['minutu', 'minute', 'minuta'],
};

export function bosnianPlural(value: number, forms: [string, string, string]): string {
  const lastTwo = value % 100;
  const last = value % 10;
  if (last === 1 && lastTwo !== 11) return forms[0];
  if (last >= 2 && last <= 4 && (lastTwo < 12 || lastTwo > 14)) return forms[1];
  return forms[2];
}

/** "3 days ago" / "prije 3 dana" */
export function timeAgo(isoDate: string, language: Language, justNow: string): string {
  const seconds = Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000);

  for (const [unitSeconds, unit] of UNIT_SECONDS) {
    const value = Math.floor(seconds / unitSeconds);
    if (value < 1) continue;

    if (language === 'bs') return `prije ${value} ${bosnianPlural(value, BS_UNITS[unit])}`;
    return `${value} ${unit}${value > 1 ? 's' : ''} ago`;
  }
  return justNow;
}

/** "14 Dec 2026" / "14. dec 2026." */
export function formatDate(isoDate: string, language: Language): string {
  const date = new Date(isoDate);
  const day = date.getDate();
  const month = MONTHS[language][date.getMonth()];
  const year = date.getFullYear();
  return language === 'bs' ? `${day}. ${month} ${year}.` : `${day} ${month} ${year}`;
}

export function createId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}
