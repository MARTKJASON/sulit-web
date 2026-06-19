/**
 * Low-balance warning logic. (FR-009)
 * Spec §5 / FR-9.4: warn when funds are projected to run out at least
 * 2 days BEFORE the period's target end date (i.e. before next payday).
 */
import type { BudgetPeriod, BudgetSummary } from './types';
import { addDays, diffDays } from './date-utils';

export type LowBalanceWarning = {
  atRisk: boolean;
  /** Projected run-out date (ISO), or null if not projectable. */
  runOutDate: string | null;
  /** Days the run-out lands before the period end (0 if not at risk). */
  daysShort: number;
};

export function evaluateLowBalance(
  summary: BudgetSummary,
  period: BudgetPeriod,
): LowBalanceWarning {
  const runOutDate = summary.projectedRunOutDate;
  if (!runOutDate) {
    return { atRisk: false, runOutDate: null, daysShort: 0 };
  }

  // Threshold = 2 days before the target end date.
  const threshold = addDays(period.endDate, -2);
  const atRisk = diffDays(runOutDate, threshold) >= 0; // runOut <= end - 2 days
  const daysShort = atRisk ? diffDays(runOutDate, period.endDate) : 0;

  return { atRisk, runOutDate, daysShort };
}
