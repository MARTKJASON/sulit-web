/**
 * Domain types for the Sulit budget engine.
 * Pure data shapes — no I/O. Money is PHP (₱) as plain numbers.
 * Spec: docs/spec.md §5 (Domain Logic), requirements FR-002 / FR-009.
 */

/** Active budget period the user is spending against. */
export type BudgetPeriod = {
  /** Base salary/allowance for the period (₱). */
  income: number;
  /** Inclusive start date, ISO 'YYYY-MM-DD'. */
  startDate: string;
  /** Inclusive target end date (next payday), ISO 'YYYY-MM-DD'. */
  endDate: string;
};

/** Aggregated record totals for the active period (computed upstream from rows). */
export type PeriodRecords = {
  /** Extra income (side hustle / external) — treated as base income (FR-008). */
  extraIncome: number;
  /** Unpaid bills committed within the period (FR-005). */
  unpaidBills: number;
  /** Planned savings allocations — reduce spendable (FR-006). */
  savingsAllocated: number;
  /** Planned debt repayments for the period (FR-007). */
  debtRepayments: number;
  /** Expenses logged so far in the period (FR-003). */
  spent: number;
};

/** Derived budget figures. Never stored — recomputed from records (NFR-2). */
export type BudgetSummary = {
  income: number;
  committed: number;
  discretionary: number;
  spent: number;
  remaining: number;
  daysTotal: number;
  daysElapsed: number;
  daysLeft: number;
  safeToSpendPerDay: number;
  avgDailySpend: number;
  /** ISO date funds are projected to run out, or null if not projectable. */
  projectedRunOutDate: string | null;
};
