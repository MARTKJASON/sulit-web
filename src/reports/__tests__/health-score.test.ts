import { describe, expect, it } from 'vitest';
import { computeHealthScore, statusFor, type ScoreFacts } from '../health-score';

const base: ScoreFacts = {
  income: 20000,
  expenses: 12000,
  savings: 4000,
  debt: 0,
  billsPaid: 2,
  billsTotal: 2,
  goalsProgressPct: 60,
};

describe('financial health score', () => {
  it('maps score ranges to statuses', () => {
    expect(statusFor(85)).toBe('Excellent');
    expect(statusFor(70)).toBe('Good');
    expect(statusFor(45)).toBe('Fair');
    expect(statusFor(20)).toBe('Needs attention');
  });

  it('rewards healthy finances (saving 20%, no debt, bills paid)', () => {
    const r = computeHealthScore(base);
    expect(r.score).toBeGreaterThanOrEqual(80); // savings 20% + dti 0 + bills 100%
    expect(r.status).toBe('Excellent');
    expect(r.factors).toHaveLength(5);
  });

  it('penalizes high debt-to-income', () => {
    const r = computeHealthScore({ ...base, debt: 20000 }); // dti = 1.0 → 0 pts
    const dti = r.factors.find((f) => f.label === 'Debt-to-income');
    expect(dti?.score).toBe(0);
    expect(r.score).toBeLessThan(80);
  });

  it('treats zero income without NaN', () => {
    const r = computeHealthScore({ ...base, income: 0, savings: 0, expenses: 0, debt: 0 });
    expect(Number.isFinite(r.score)).toBe(true);
  });

  it('gives full bill-consistency credit when there are no bills', () => {
    const r = computeHealthScore({ ...base, billsPaid: 0, billsTotal: 0 });
    const bills = r.factors.find((f) => f.label === 'Bill consistency');
    expect(bills?.score).toBe(100);
  });
});
