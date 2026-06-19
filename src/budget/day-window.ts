/**
 * Day-window math for the budget period — pure, clamped, unit-tested.
 * Extracted from compute.ts (was inline nested Math.min/max) so the three
 * day counts that drive safe-to-spend and the FR-009 run-out projection are
 * isolated and independently testable. Behavior is identical to the original.
 *
 * Clamps guarantee no zero/negative denominators downstream:
 *  - daysElapsed ≥ 1 and ≤ daysTotal (pace divides by this — never 0)
 *  - daysLeft ≥ 1 (safe-to-spend divides by this — never 0)
 */
import type { BudgetPeriod } from './types';
import { diffDays } from './date-utils';

export type DayWindow = {
  /** Inclusive period length in days (end − start + 1). */
  daysTotal: number;
  /** Days elapsed including today, clamped to [1, daysTotal]. */
  daysElapsed: number;
  /** Whole days remaining to the end date, clamped to ≥ 1. */
  daysLeft: number;
};

/** Derive the clamped day counts for `today` within `period`. */
export function computeDayWindow(period: BudgetPeriod, today: string): DayWindow {
  const daysTotal = diffDays(period.startDate, period.endDate) + 1;
  const daysElapsed = Math.min(
    Math.max(diffDays(period.startDate, today) + 1, 1),
    daysTotal,
  );
  const daysLeft = Math.max(diffDays(today, period.endDate), 1);

  return { daysTotal, daysElapsed, daysLeft };
}
