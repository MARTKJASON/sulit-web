/**
 * Pure report aggregations (FR-011). Computed from expense rows, never stored.
 * Unit-tested; no I/O.
 */

export type ReportExpense = {
  amount: number;
  categoryName: string;
  spentOn: string; // ISO 'YYYY-MM-DD'
};

export type CategoryTotal = { name: string; total: number; share: number };
export type DayTotal = { date: string; total: number };

/** Generic named amount — the input shape for any breakdown (income, savings…). */
export type NamedAmount = { name: string; amount: number };
/** A breakdown slice: a name, its total, and % share of the grand total. */
export type Slice = { name: string; total: number; share: number };

export function sumAmount(xs: ReportExpense[]): number {
  return xs.reduce((s, x) => s + x.amount, 0);
}

/** Group named amounts into slices with % share of the total, ranked desc.
 *  Powers every breakdown pie (expenses, income, savings, debt). */
export function groupByName(items: NamedAmount[]): Slice[] {
  const total = items.reduce((s, x) => s + x.amount, 0);
  const map = new Map<string, number>();
  for (const x of items) map.set(x.name, (map.get(x.name) ?? 0) + x.amount);
  return [...map.entries()]
    .map(([name, t]) => ({ name, total: t, share: total > 0 ? (t / total) * 100 : 0 }))
    .filter((s) => s.total > 0)
    .sort((a, b) => b.total - a.total);
}

/** Per-category expense totals with % share, ranked desc. */
export function byCategory(xs: ReportExpense[]): CategoryTotal[] {
  return groupByName(xs.map((x) => ({ name: x.categoryName, amount: x.amount })));
}

/** Percentage change from a previous total to a current one, or null when the
 *  previous total is 0 (no honest baseline to compare against). */
export function pctChange(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return ((current - previous) / previous) * 100;
}

/** Daily totals across the range, ascending by date. */
export function byDay(xs: ReportExpense[]): DayTotal[] {
  const map = new Map<string, number>();
  for (const x of xs) map.set(x.spentOn, (map.get(x.spentOn) ?? 0) + x.amount);
  return [...map.entries()]
    .map(([date, total]) => ({ date, total }))
    .sort((a, b) => a.date.localeCompare(b.date));
}
