/**
 * Unit tests for the extracted day-window math (refactor of compute.ts:23-28).
 * Covers the clamps that guard against zero/negative denominators feeding
 * safe-to-spend and the FR-009 run-out projection. Maps to test-plan.md
 * H2/H4 (happy), E4-E7 (edges), X1 (degenerate).
 */
import { describe, expect, it } from 'vitest';
import { computeDayWindow } from '../day-window';
import { evaluateLowBalance } from '../warnings';
import type { BudgetPeriod, BudgetSummary } from '../types';

const period: BudgetPeriod = {
  income: 15000,
  startDate: '2026-06-01',
  endDate: '2026-06-30',
};

describe('computeDayWindow — happy path', () => {
  it('H2: counts the period length inclusively (Jun 1–30 = 30 days)', () => {
    expect(computeDayWindow(period, '2026-06-01').daysTotal).toBe(30);
  });

  it('H4: mid-period (day 5 of 30) → elapsed 5, left 25', () => {
    const w = computeDayWindow(period, '2026-06-05');
    expect(w.daysElapsed).toBe(5);
    expect(w.daysLeft).toBe(25);
  });

  it('day 1 counts as elapsed 1 (inclusive of today)', () => {
    expect(computeDayWindow(period, '2026-06-01').daysElapsed).toBe(1);
  });
});

describe('computeDayWindow — edge cases', () => {
  it('E4: today before period start → daysElapsed clamps to 1', () => {
    const w = computeDayWindow(period, '2026-05-20');
    expect(w.daysElapsed).toBe(1); // never 0 or negative (pace denominator)
  });

  it('E5: today after period end → elapsed clamps to daysTotal, left clamps to 1', () => {
    const w = computeDayWindow(period, '2026-07-10');
    expect(w.daysElapsed).toBe(w.daysTotal);
    expect(w.daysElapsed).toBe(30);
    expect(w.daysLeft).toBe(1);
  });

  it('E6: single-day period (start == end) → all counts = 1', () => {
    const oneDay: BudgetPeriod = { ...period, startDate: '2026-06-15', endDate: '2026-06-15' };
    const w = computeDayWindow(oneDay, '2026-06-15');
    expect(w).toEqual({ daysTotal: 1, daysElapsed: 1, daysLeft: 1 });
  });

  it('E7: today == end (last day) → daysLeft is 1, not 0', () => {
    const w = computeDayWindow(period, '2026-06-30');
    expect(w.daysLeft).toBe(1);
    expect(w.daysElapsed).toBe(30);
  });
});

describe('computeDayWindow — contract boundary', () => {
  // The clamps guarantee positive denominators ONLY for valid periods
  // (endDate >= startDate). Inverted periods are rejected upstream by the
  // zod refine in period-actions.ts (see review-notes.md), so this helper
  // documents the boundary rather than re-clamping a case it can't receive.
  it('X1: any valid period keeps both denominators ≥ 1 (here: 2-day period, today before start)', () => {
    const twoDay: BudgetPeriod = { ...period, startDate: '2026-06-10', endDate: '2026-06-11' };
    const w = computeDayWindow(twoDay, '2026-06-01');
    expect(w.daysTotal).toBe(2);
    expect(w.daysElapsed).toBeGreaterThanOrEqual(1);
    expect(w.daysLeft).toBeGreaterThanOrEqual(1);
  });

  it('X1b: inverted period (end < start) is out of contract — documents the limitation', () => {
    const inverted: BudgetPeriod = { ...period, startDate: '2026-06-30', endDate: '2026-06-01' };
    const w = computeDayWindow(inverted, '2026-06-15');
    // Negative daysTotal makes the elapsed clamp go non-positive: this is the
    // current (pre-existing) behavior the refactor preserved verbatim. Upstream
    // validation must prevent inverted periods from ever reaching here.
    expect(w.daysTotal).toBeLessThan(1);
  });
});

describe('evaluateLowBalance — error/null branch (closes coverage gap)', () => {
  it('X2: null projectedRunOutDate → not at risk, no crash', () => {
    const summary = { projectedRunOutDate: null } as BudgetSummary;
    expect(evaluateLowBalance(summary, period)).toEqual({
      atRisk: false,
      runOutDate: null,
      daysShort: 0,
    });
  });
});
