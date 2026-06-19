/**
 * Date helpers for budget math. Parses ISO 'YYYY-MM-DD' as UTC midnight so
 * day arithmetic is timezone-independent (avoids Asia/Manila off-by-one bugs).
 */

const MS_PER_DAY = 86_400_000;

/** Parse 'YYYY-MM-DD' to a UTC-midnight timestamp (ms). */
export function parseIsoDate(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

/** Whole days from `a` to `b` (b − a). Negative if b is before a. */
export function diffDays(aIso: string, bIso: string): number {
  return Math.round((parseIsoDate(bIso) - parseIsoDate(aIso)) / MS_PER_DAY);
}

/** Add `days` to an ISO date, returning a new ISO 'YYYY-MM-DD' string. */
export function addDays(iso: string, days: number): string {
  const ts = parseIsoDate(iso) + days * MS_PER_DAY;
  return new Date(ts).toISOString().slice(0, 10);
}
