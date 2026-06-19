import { describe, expect, it } from 'vitest';
import { byCategory, byDay, sumAmount, type ReportExpense } from '../aggregate';

const xs: ReportExpense[] = [
  { amount: 100, categoryName: 'Food', spentOn: '2026-06-02' },
  { amount: 300, categoryName: 'Food', spentOn: '2026-06-01' },
  { amount: 100, categoryName: 'Transport', spentOn: '2026-06-02' },
];

describe('report aggregations', () => {
  it('sums amounts', () => {
    expect(sumAmount(xs)).toBe(500);
  });

  it('ranks categories by total with share %', () => {
    const cats = byCategory(xs);
    expect(cats[0]).toEqual({ name: 'Food', total: 400, share: 80 });
    expect(cats[1]).toEqual({ name: 'Transport', total: 100, share: 20 });
  });

  it('groups by day ascending', () => {
    const days = byDay(xs);
    expect(days).toEqual([
      { date: '2026-06-01', total: 300 },
      { date: '2026-06-02', total: 200 },
    ]);
  });

  it('handles empty input without dividing by zero', () => {
    expect(byCategory([])).toEqual([]);
    expect(sumAmount([])).toBe(0);
  });
});
