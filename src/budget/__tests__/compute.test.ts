/**
 * Unit tests for the budget engine — acceptance criteria for FR-002 / FR-009.
 */
import { describe, expect, it } from 'vitest';
import { computeBudget } from '../compute';
import { evaluateLowBalance } from '../warnings';
import type { BudgetPeriod, PeriodRecords } from '../types';

const period: BudgetPeriod = {
  income: 15000,
  startDate: '2026-06-01',
  endDate: '2026-06-30',
};
const zero: PeriodRecords = {
  extraIncome: 0,
  unpaidBills: 0,
  savingsAllocated: 0,
  debtRepayments: 0,
  spent: 0,
};

describe('computeBudget', () => {
  it('derives discretionary = income + extra − committed', () => {
    const s = computeBudget(
      period,
      { ...zero, extraIncome: 2000, unpaidBills: 3000, savingsAllocated: 1000 },
      '2026-06-01',
    );
    expect(s.income).toBe(17000);
    expect(s.committed).toBe(4000);
    expect(s.discretionary).toBe(13000);
  });

  it('counts the period length inclusively (30 days for Jun 1–30)', () => {
    const s = computeBudget(period, zero, '2026-06-01');
    expect(s.daysTotal).toBe(30);
  });

  it('spreads remaining across days left as safe-to-spend', () => {
    const s = computeBudget(period, { ...zero, spent: 0 }, '2026-06-21');
    // remaining 15000 over daysLeft = max(30-21,1)=9 → 1666.67
    expect(s.daysLeft).toBe(9);
    expect(s.safeToSpendPerDay).toBeCloseTo(15000 / 9, 2);
  });

  it('never returns a negative safe-to-spend when overspent', () => {
    const s = computeBudget(period, { ...zero, spent: 99999 }, '2026-06-15');
    expect(s.remaining).toBeLessThan(0);
    expect(s.safeToSpendPerDay).toBe(0);
  });

  it('does not project a run-out when nothing has been spent', () => {
    const s = computeBudget(period, zero, '2026-06-10');
    expect(s.projectedRunOutDate).toBeNull();
  });
});

describe('evaluateLowBalance', () => {
  it('does not warn when spending pace lasts to payday', () => {
    // Even spend: 15000 over 30 days = 500/day, lasts exactly to end.
    const s = computeBudget(period, { ...zero, spent: 2500 }, '2026-06-05');
    const w = evaluateLowBalance(s, period);
    expect(w.atRisk).toBe(false);
  });

  it('warns when overspending early in the period (FR-009 repro)', () => {
    // Day 5 of 30: spent ₱8000 of ₱15000 → pace ₱1600/day, ~₱7000 left.
    // True run-out ≈ Jun 9 — far before Jun 28 (end − 2), so MUST warn.
    const s = computeBudget(period, { ...zero, spent: 8000 }, '2026-06-05');
    const w = evaluateLowBalance(s, period);
    expect(s.avgDailySpend).toBeCloseTo(1600, 2); // pace = spent / days ELAPSED
    expect(w.atRisk).toBe(true);
  });
});
