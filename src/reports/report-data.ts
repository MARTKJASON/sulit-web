/**
 * Server-side report aggregation. Pulls the raw records for a date window and
 * derives totals, breakdowns (for pie charts), and period-over-period trends.
 *
 * Honesty notes on the data model:
 *  - Expenses & extra-income are date-stamped → real range filtering + trends.
 *  - savings.allocated_amount & debts.total_owed are CURRENT snapshots with no
 *    history, so they have no truthful "previous period" → trend is null and we
 *    show the current value as-is.
 */
import { createClient } from '@/lib/supabase/server';
import { getActivePeriod } from '@/budget/queries';
import { getVisibleCategories } from '@/categories/queries';
import { byDay, groupByName, pctChange, type DayTotal, type Slice, type ReportExpense } from './aggregate';
import { previousBounds, type Bounds } from './periods';

export type ReportData = {
  totals: {
    income: number;
    expenses: number;
    savings: number;
    debt: number;
    goalsProgressPct: number;
  };
  trends: {
    income: number | null; // % vs previous window (null = no baseline)
    expenses: number | null;
  };
  breakdowns: {
    expenses: Slice[];
    income: Slice[];
    savings: Slice[];
    debt: Slice[];
  };
  bills: { paid: number; total: number; dueSoon: number; dueSoonTotal: number };
  days: DayTotal[];
};

/** Sum a date-stamped numeric column within [from, to]. */
async function sumExpensesIn(userId: string, { from, to }: Bounds): Promise<number> {
  const supabase = createClient();
  const { data } = await supabase
    .from('expenses')
    .select('amount')
    .eq('user_id', userId)
    .eq('is_deleted', false)
    .gte('spent_on', from)
    .lte('spent_on', to);
  return ((data ?? []) as Array<{ amount: number }>).reduce((s, r) => s + Number(r.amount), 0);
}

async function sumExtraIncomeIn(userId: string, { from, to }: Bounds): Promise<number> {
  const supabase = createClient();
  const { data } = await supabase
    .from('extra_income')
    .select('amount')
    .eq('user_id', userId)
    .eq('is_deleted', false)
    .gte('received_on', from)
    .lte('received_on', to);
  return ((data ?? []) as Array<{ amount: number }>).reduce((s, r) => s + Number(r.amount), 0);
}

export async function getReportData(userId: string, bounds: Bounds): Promise<ReportData> {
  const supabase = createClient();
  const prev = previousBounds(bounds);
  const { from, to } = bounds;

  const period = await getActivePeriod(userId);
  const baseIncome = period ? Number(period.income) : 0;
  const categories = await getVisibleCategories(userId);
  const catName = new Map(categories.map((c) => [c.id, c.name]));

  const [
    expenseRows,
    extraRows,
    savingsRows,
    debtRows,
    repayRows,
    goalRows,
    contribRows,
    billRows,
    prevExpenses,
    prevExtra,
  ] = await Promise.all([
    supabase.from('expenses').select('amount, category_id, spent_on').eq('user_id', userId).eq('is_deleted', false).gte('spent_on', from).lte('spent_on', to),
    supabase.from('extra_income').select('amount, source').eq('user_id', userId).eq('is_deleted', false).gte('received_on', from).lte('received_on', to),
    supabase.from('savings').select('name, allocated_amount').eq('user_id', userId).eq('is_deleted', false),
    supabase.from('debts').select('id, name, total_owed').eq('user_id', userId).eq('is_deleted', false),
    supabase.from('debt_repayments').select('debt_id, amount').eq('user_id', userId).eq('is_deleted', false),
    supabase.from('goals').select('id, target_amount').eq('user_id', userId).eq('is_deleted', false),
    supabase.from('goal_contributions').select('goal_id, amount').eq('user_id', userId).eq('is_deleted', false),
    supabase.from('bills').select('amount, due_date, is_paid').eq('user_id', userId).eq('is_deleted', false),
    sumExpensesIn(userId, prev),
    sumExtraIncomeIn(userId, prev),
  ]);

  // Expenses → category breakdown + daily series.
  const expenses: ReportExpense[] = ((expenseRows.data ?? []) as Array<{ amount: number; category_id: string | null; spent_on: string }>).map((r) => ({
    amount: Number(r.amount),
    categoryName: (r.category_id && catName.get(r.category_id)) || 'Uncategorized',
    spentOn: r.spent_on,
  }));
  const expenseTotal = expenses.reduce((s, x) => s + x.amount, 0);
  const expenseBreakdown = groupByName(expenses.map((x) => ({ name: x.categoryName, amount: x.amount })));

  // Income → base salary slice + extra grouped by source.
  const extra = (extraRows.data ?? []) as Array<{ amount: number; source: string | null }>;
  const extraTotal = extra.reduce((s, r) => s + Number(r.amount), 0);
  const incomeBreakdown = groupByName([
    ...(baseIncome > 0 ? [{ name: 'Salary / allowance', amount: baseIncome }] : []),
    ...extra.map((r) => ({ name: r.source?.trim() || 'Other income', amount: Number(r.amount) })),
  ]);
  const incomeTotal = baseIncome + extraTotal;

  // Savings snapshot grouped by name.
  const savings = (savingsRows.data ?? []) as Array<{ name: string; allocated_amount: number }>;
  const savingsBreakdown = groupByName(savings.map((r) => ({ name: r.name || 'Savings', amount: Number(r.allocated_amount) })));
  const savingsTotal = savings.reduce((s, r) => s + Number(r.allocated_amount), 0);

  // Debt remaining per debt = owed − repayments.
  const repaidByDebt = new Map<string, number>();
  for (const r of (repayRows.data ?? []) as Array<{ debt_id: string; amount: number }>) {
    repaidByDebt.set(r.debt_id, (repaidByDebt.get(r.debt_id) ?? 0) + Number(r.amount));
  }
  const debts = (debtRows.data ?? []) as Array<{ id: string; name: string; total_owed: number }>;
  const debtBreakdown = groupByName(
    debts.map((d) => ({ name: d.name || 'Debt', amount: Math.max(0, Number(d.total_owed) - (repaidByDebt.get(d.id) ?? 0)) })),
  );
  const debtTotal = debtBreakdown.reduce((s, x) => s + x.total, 0);

  // Goals: average progress across goals.
  const savedByGoal = new Map<string, number>();
  for (const c of (contribRows.data ?? []) as Array<{ goal_id: string; amount: number }>) {
    savedByGoal.set(c.goal_id, (savedByGoal.get(c.goal_id) ?? 0) + Number(c.amount));
  }
  const goals = (goalRows.data ?? []) as Array<{ id: string; target_amount: number }>;
  const goalsProgressPct =
    goals.length > 0
      ? goals.reduce((s, g) => {
          const target = Number(g.target_amount);
          const saved = savedByGoal.get(g.id) ?? 0;
          return s + (target > 0 ? Math.min(100, (saved / target) * 100) : 0);
        }, 0) / goals.length
      : 0;

  // Bills: payment consistency + due within 7 days of the window end.
  const bills = (billRows.data ?? []) as Array<{ amount: number; due_date: string | null; is_paid: boolean }>;
  const dueLimit = addDaysIso(to, 7);
  const dueSoonRows = bills.filter((b) => !b.is_paid && b.due_date && b.due_date >= to && b.due_date <= dueLimit);

  return {
    totals: {
      income: incomeTotal,
      expenses: expenseTotal,
      savings: savingsTotal,
      debt: debtTotal,
      goalsProgressPct: Math.round(goalsProgressPct),
    },
    trends: {
      income: pctChange(incomeTotal, baseIncome + (prevExtra as number)),
      expenses: pctChange(expenseTotal, prevExpenses as number),
    },
    breakdowns: {
      expenses: expenseBreakdown,
      income: incomeBreakdown,
      savings: savingsBreakdown,
      debt: debtBreakdown,
    },
    bills: {
      paid: bills.filter((b) => b.is_paid).length,
      total: bills.length,
      dueSoon: dueSoonRows.length,
      dueSoonTotal: dueSoonRows.reduce((s, b) => s + Number(b.amount), 0),
    },
    days: byDay(expenses),
  };
}

/** Local ISO add-days (avoids importing budget date-utils circular-ish). */
function addDaysIso(iso: string, days: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const ts = Date.UTC(y, m - 1, d) + days * 86_400_000;
  return new Date(ts).toISOString().slice(0, 10);
}
