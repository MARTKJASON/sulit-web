/**
 * Report period resolution (pure). Maps a filter choice to inclusive date
 * bounds, plus the immediately-preceding window of equal length for
 * period-over-period trend comparison. Calendar-aware for month/quarter/year.
 */
import { addDays, diffDays } from '@/budget/date-utils';

export type Range = 'weekly' | 'monthly' | 'quarterly' | 'yearly' | 'custom';

export type Bounds = { from: string; to: string };

export const RANGES: ReadonlyArray<{ key: Range; label: string }> = [
  { key: 'weekly', label: 'Weekly' },
  { key: 'monthly', label: 'Monthly' },
  { key: 'quarterly', label: 'Quarterly' },
  { key: 'yearly', label: 'Yearly' },
  { key: 'custom', label: 'Custom' },
];

/** Parse an unknown searchParam into a valid Range (defaults to monthly). */
export function parseRange(value: string | undefined): Range {
  return RANGES.some((r) => r.key === value) ? (value as Range) : 'monthly';
}

/** First day of the month containing `iso` (YYYY-MM-01). */
function monthStart(iso: string): string {
  return `${iso.slice(0, 7)}-01`;
}

/** First day of the month after the one containing `iso`. */
function nextMonthStart(iso: string): string {
  // 28th + 7 days always lands in the next month, then snap to its 1st.
  return monthStart(addDays(`${iso.slice(0, 7)}-28`, 7));
}

/** Resolve inclusive [from, to] for the chosen range, anchored on `today`. */
export function resolveBounds(range: Range, today: string, custom?: Partial<Bounds>): Bounds {
  if (range === 'custom') {
    const to = custom?.to || today;
    const from = custom?.from || addDays(to, -29);
    // Guard against inverted ranges.
    return from <= to ? { from, to } : { from: to, to: from };
  }
  if (range === 'weekly') return { from: addDays(today, -6), to: today };
  if (range === 'monthly') return { from: monthStart(today), to: addDays(nextMonthStart(today), -1) };
  if (range === 'yearly') return { from: `${today.slice(0, 4)}-01-01`, to: `${today.slice(0, 4)}-12-31` };
  // Quarterly: the calendar quarter containing today.
  const month = Number(today.slice(5, 7));
  const qStartMonth = Math.floor((month - 1) / 3) * 3 + 1;
  const from = `${today.slice(0, 4)}-${String(qStartMonth).padStart(2, '0')}-01`;
  // End = day before the start of the quarter after next-quarter's first month.
  let endFirst = monthStart(from);
  for (let i = 0; i < 3; i++) endFirst = nextMonthStart(endFirst);
  return { from, to: addDays(endFirst, -1) };
}

/** The window of equal length immediately before [from, to], for trend deltas. */
export function previousBounds({ from, to }: Bounds): Bounds {
  const span = diffDays(from, to); // inclusive length − 1
  const prevTo = addDays(from, -1);
  const prevFrom = addDays(prevTo, -span);
  return { from: prevFrom, to: prevTo };
}

/** Human label for the current bounds, e.g. "Jun 1 – Jun 30, 2026". */
export function boundsLabel({ from, to }: Bounds): string {
  return `${from} → ${to}`;
}
