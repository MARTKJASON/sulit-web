/**
 * Extra dashboard aggregates (bills, savings, debts, goals) for the area cards.
 * All derived from records; small per-user volumes so summed in JS.
 */
import { createClient } from '@/lib/supabase/server';

export type DashboardExtras = {
  upcomingBills: { total: number; count: number };
  savings: { allocated: number; target: number; pct: number };
  debtRemaining: number;
  goalCount: number;
};

export async function getDashboardExtras(userId: string): Promise<DashboardExtras> {
  const supabase = createClient();
  const [bills, savings, debts, repayments, goals] = await Promise.all([
    supabase.from('bills').select('amount').eq('user_id', userId).eq('is_deleted', false).eq('is_paid', false),
    supabase.from('savings').select('allocated_amount, target_amount').eq('user_id', userId).eq('is_deleted', false),
    supabase.from('debts').select('total_owed').eq('user_id', userId).eq('is_deleted', false),
    supabase.from('debt_repayments').select('amount').eq('user_id', userId).eq('is_deleted', false),
    supabase.from('goals').select('id').eq('user_id', userId).eq('is_deleted', false),
  ]);

  const sum = (rows: unknown, key: string): number =>
    ((rows as Array<Record<string, number>>) ?? []).reduce((s, r) => s + Number(r[key] ?? 0), 0);

  const billRows = (bills.data ?? []) as Array<{ amount: number }>;
  const allocated = sum(savings.data, 'allocated_amount');
  const target = sum(savings.data, 'target_amount');
  const debtRemaining = Math.max(sum(debts.data, 'total_owed') - sum(repayments.data, 'amount'), 0);

  return {
    upcomingBills: { total: sum(billRows, 'amount'), count: billRows.length },
    savings: { allocated, target, pct: target > 0 ? Math.min(100, Math.round((allocated / target) * 100)) : 0 },
    debtRemaining,
    goalCount: (goals.data ?? []).length,
  };
}
