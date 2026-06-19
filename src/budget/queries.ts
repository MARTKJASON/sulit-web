/**
 * Server-side data access for the budget engine. Reads the active period and
 * aggregates record totals, then derives the summary + warning (computed,
 * never stored). FR-002, FR-009.
 */
import { createClient } from '@/lib/supabase/server';
import { computeBudget } from './compute';
import { evaluateLowBalance, type LowBalanceWarning } from './warnings';
import type { BudgetPeriod, PeriodRecords, BudgetSummary } from './types';
import type { BudgetPeriodRow } from '@/db/types';
import { todayIso } from '@/lib/date';

export async function getActivePeriod(
  userId: string,
): Promise<BudgetPeriodRow | null> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from('budget_periods')
    .select('*')
    .eq('user_id', userId)
    .eq('is_active', true)
    .eq('is_deleted', false)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(error.message);
  return data as BudgetPeriodRow | null;
}

/** Sum a numeric column over non-deleted rows matching the filter. */
async function sumColumn(
  table: string,
  column: string,
  filter: Record<string, string | boolean>,
): Promise<number> {
  const supabase = createClient();
  let q = supabase.from(table).select(column).eq('is_deleted', false);
  for (const [k, v] of Object.entries(filter)) q = q.eq(k, v);
  const { data, error } = await q;
  if (error) throw new Error(error.message);
  const rows = (data ?? []) as unknown as Array<Record<string, number>>;
  return rows.reduce((sum, r) => sum + Number(r[column] ?? 0), 0);
}

export type BudgetSnapshot = {
  period: BudgetPeriodRow;
  summary: BudgetSummary;
  warning: LowBalanceWarning;
};

/** Full snapshot for the dashboard, or null when no active period exists. */
export async function getBudgetSnapshot(
  userId: string,
): Promise<BudgetSnapshot | null> {
  const period = await getActivePeriod(userId);
  if (!period) return null;

  const pid = { user_id: userId, period_id: period.id };
  const [extraIncome, unpaidBills, savingsAllocated, debtRepayments, spent] =
    await Promise.all([
      sumColumn('extra_income', 'amount', pid),
      sumColumn('bills', 'amount', { user_id: userId, is_paid: false }),
      sumColumn('savings', 'allocated_amount', pid),
      sumColumn('debt_repayments', 'amount', pid),
      sumColumn('expenses', 'amount', pid),
    ]);

  const records: PeriodRecords = {
    extraIncome,
    unpaidBills,
    savingsAllocated,
    debtRepayments,
    spent,
  };
  const periodInput: BudgetPeriod = {
    income: Number(period.income),
    startDate: period.start_date,
    endDate: period.end_date,
  };
  const summary = computeBudget(periodInput, records, todayIso());
  const warning = evaluateLowBalance(summary, periodInput);
  return { period, summary, warning };
}
