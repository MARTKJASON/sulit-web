import { describe, expect, it } from 'vitest';
import { analyzeGoal } from '../compute';

describe('analyzeGoal', () => {
  it('computes required per-day rate from target amount and date', () => {
    // ₱45,000 laptop, ₱0 saved, 90 days out → 500/day.
    const a = analyzeGoal({ targetAmount: 45000, targetDate: '2026-09-29', saved: 0 }, '2026-07-01');
    expect(a.daysToTarget).toBe(90);
    expect(a.requiredPerDay).toBeCloseTo(500, 2);
    expect(a.requiredPerWeek).toBeCloseTo(3500, 2);
    expect(a.progressPct).toBe(0);
    expect(a.status).toBe('on_track');
  });

  it('marks reached when saved meets target', () => {
    const a = analyzeGoal({ targetAmount: 1000, targetDate: '2026-09-01', saved: 1000 }, '2026-07-01');
    expect(a.remaining).toBe(0);
    expect(a.progressPct).toBe(100);
    expect(a.status).toBe('reached');
  });

  it('marks behind past the target date', () => {
    const a = analyzeGoal({ targetAmount: 1000, targetDate: '2026-06-01', saved: 200 }, '2026-07-01');
    expect(a.status).toBe('behind');
  });

  it('never divides by zero when target date is today', () => {
    const a = analyzeGoal({ targetAmount: 1000, targetDate: '2026-07-01', saved: 0 }, '2026-07-01');
    expect(a.daysToTarget).toBe(1);
    expect(Number.isFinite(a.requiredPerDay)).toBe(true);
  });
});
