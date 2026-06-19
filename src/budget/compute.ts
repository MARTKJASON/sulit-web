/**
 * Core budget computation — pure, deterministic, unit-tested.
 * Implements docs/spec.md §5: income → committed → discretionary → spent →
 * remaining → safe-to-spend/day → projected run-out date. (FR-002)
 *
 * `today` is an ISO 'YYYY-MM-DD' string; all amounts are ₱ numbers.
 */
import type { BudgetPeriod, PeriodRecords, BudgetSummary } from './types';
import { addDays } from './date-utils';
import { computeDayWindow } from './day-window';

export function computeBudget(
  period: BudgetPeriod,
  records: PeriodRecords,
  today: string,
): BudgetSummary {
  const income = period.income + records.extraIncome;
  const committed =
    records.unpaidBills + records.savingsAllocated + records.debtRepayments;
  const discretionary = income - committed;
  const spent = records.spent;
  const remaining = discretionary - spent;

  const { daysTotal, daysElapsed, daysLeft } = computeDayWindow(period, today);

  const safeToSpendPerDay = Math.max(remaining / daysLeft, 0);

  // Average daily spend so far — the spending pace used to project run-out.
  // Must divide by days ELAPSED (not the whole period), else early-period
  // overspending looks slow and the low-balance warning never fires (FR-009).
  const avgDailySpend = spent / daysElapsed;

  let projectedRunOutDate: string | null = null;
  if (avgDailySpend > 0) {
    const daysUntilEmpty = Math.floor(remaining / avgDailySpend);
    projectedRunOutDate = addDays(today, Math.max(daysUntilEmpty, 0));
  }

  return {
    income,
    committed,
    discretionary,
    spent,
    remaining,
    daysTotal,
    daysElapsed,
    daysLeft,
    safeToSpendPerDay,
    avgDailySpend,
    projectedRunOutDate,
  };
}
