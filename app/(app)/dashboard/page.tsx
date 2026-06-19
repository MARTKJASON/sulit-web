/**
 * Dashboard (protected) — the daily workspace. Hero safe-to-spend, quick-action
 * modals (income/expense/bill/savings), live area summaries, and recent
 * transactions. Goals/Debts/Reports get dedicated pages. FR-002 / FR-009.
 */
import { requireUser } from '@/auth/guards';
import { getBudgetSnapshot } from '@/budget/queries';
import { getDashboardExtras } from '@/budget/dashboard-data';
import { ensureCurrentPeriod } from '@/budget/rollover';
import { getVisibleCategories } from '@/categories/queries';
import { createClient } from '@/lib/supabase/server';
import type { ExpenseRow } from '@/db/types';
import { QuickActions } from '@/dashboard/quick-actions';
import { BillsKpiCard, type Bill } from '@/dashboard/bills-kpi';
import { InsightsCard } from '@/dashboard/insights-card';
import { KpiCard, type Status } from '@/ui/kpi-card';
import { getDict } from '@/i18n';
import { todayIso } from '@/lib/date';
import { peso } from '@/lib/format';
import { h1 } from '@/ui/styles';

export default async function DashboardPage(): Promise<React.ReactElement> {
  const user = await requireUser();
  await ensureCurrentPeriod(user.id); // recurring rollover (FR-013)
  const snapshot = await getBudgetSnapshot(user.id);
  const t = getDict().dashboard;
  const categories = (await getVisibleCategories(user.id)).map((c) => ({ id: c.id, name: c.name }));

  if (!snapshot) {
    return (
      <div className="reveal space-y-4">
        <h1 className={h1}>{t.welcome}</h1>
        <div className="glass rounded-3xl p-6">
          <p className="text-sm text-emerald-900/70">{t.setupHint}</p>
        </div>
        <QuickActions categories={categories} today={todayIso()} />
      </div>
    );
  }

  const { period, summary, warning } = snapshot;
  const extras = await getDashboardExtras(user.id);

  const supabase = createClient();
  const today = todayIso();
  const [{ data: recent }, { data: billRows }] = await Promise.all([
    supabase
      .from('expenses')
      .select('amount, note, spent_on, category_id')
      .eq('user_id', user.id)
      .eq('is_deleted', false)
      .order('spent_on', { ascending: false })
      .limit(6),
    supabase
      .from('bills')
      .select('id, name, amount, due_date, is_paid')
      .eq('user_id', user.id)
      .eq('is_deleted', false)
      .order('due_date', { ascending: true }),
  ]);
  const txns = (recent ?? []) as Pick<ExpenseRow, 'amount' | 'note' | 'spent_on' | 'category_id'>[];
  const bills = (billRows ?? []) as Bill[];
  const catName = new Map(categories.map((c) => [c.id, c.name]));

  const usedPct = summary.discretionary > 0 ? Math.min(100, (summary.spent / summary.discretionary) * 100) : 0;
  const C = 2 * Math.PI * 42;
  const offset = C * (1 - usedPct / 100);

  // Real, derived status + trend (no fabricated month-over-month %).
  const balanceStatus: Status = warning.atRisk ? 'critical' : usedPct >= 80 ? 'attention' : 'healthy';
  const overspending = summary.avgDailySpend > summary.safeToSpendPerDay && summary.spent > 0;

  return (
    <div className="space-y-5">
      <div className="reveal">
        <h1 className={h1}>{t.title}</h1>
        <p className="mt-1 text-sm text-emerald-800/60">{period.start_date} → {period.end_date}</p>
      </div>

      {/* Hero */}
      <div className="glass-dark reveal relative overflow-hidden rounded-3xl p-6 text-white">
        <div className="orb float absolute -right-8 -top-10 h-36 w-36 opacity-40" />
        <div className="relative flex items-center justify-between">
          <div>
            <p className="text-sm text-emerald-100/80">{t.safeToSpend}</p>
            <p className="mt-1 text-4xl font-extrabold">{peso(summary.safeToSpendPerDay)}</p>
            <p className="mt-2 text-sm text-emerald-100/80">
              {peso(summary.remaining)} {t.remaining.toLowerCase()} · {summary.daysLeft} {t.daysLeft.toLowerCase()}
            </p>
          </div>
          <Ring pct={usedPct} c={C} offset={offset} />
        </div>
      </div>

      {warning.atRisk && (
        <div className="glass reveal rounded-2xl border-l-4 border-amber-400 p-4 text-sm text-amber-900">
          ⚠️ {t.warning} <strong>{warning.runOutDate}</strong>, {warning.daysShort} {t.beforePayday}{' '}
          {peso(summary.safeToSpendPerDay)}{t.perDay}
        </div>
      )}

      {/* Quick actions (modals — no redirect) */}
      <QuickActions categories={categories} today={todayIso()} />

      {/* AI insights (on-demand, Groq) */}
      <div className="reveal">
        <InsightsCard />
      </div>

      {/* Color-coded KPI grid */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
        <KpiCard
          accent="balance"
          title="Balance left"
          value={peso(summary.remaining)}
          status={balanceStatus}
          desc={`${peso(summary.safeToSpendPerDay)}/day safe`}
        />
        <KpiCard accent="income" title={t.income} value={peso(summary.income)} desc="this period" />
        <KpiCard
          accent="expenses"
          title={t.spent}
          value={peso(summary.spent)}
          trend={{
            dir: overspending ? 'up' : 'down',
            label: overspending ? 'above safe pace' : 'within budget',
            good: !overspending,
          }}
        />
        <BillsKpiCard bills={bills} today={today} total={extras.upcomingBills.total} count={extras.upcomingBills.count} />
        <KpiCard
          accent="savings"
          title="Savings"
          value={`${extras.savings.pct}%`}
          progress={extras.savings.pct}
          desc={`${peso(extras.savings.allocated)} set aside`}
        />
        <KpiCard
          accent="debts"
          title="Debts"
          value={peso(extras.debtRemaining)}
          href="/debts"
          status={extras.debtRemaining > 0 ? 'attention' : 'healthy'}
          desc="remaining"
        />
        <KpiCard accent="goals" title="Goals" value={String(extras.goalCount)} href="/goals" desc="active" />
        <KpiCard accent="reports" title="Reports" value="View" href="/reports" desc="analytics & trends" />
      </div>

      {/* Recent transactions */}
      <div>
        <h2 className="mb-2 font-semibold text-emerald-900">Recent transactions</h2>
        <div className="glass rounded-2xl p-2">
          {txns.length === 0 && <p className="p-3 text-sm text-emerald-800/50">No expenses yet — add one above.</p>}
          {txns.map((x, i) => (
            <div key={i} className="flex items-center justify-between border-b border-emerald-900/5 px-3 py-2 text-sm last:border-0">
              <span className="text-emerald-900">
                {x.note || (x.category_id ? catName.get(x.category_id) : 'Expense') || 'Expense'}
                <span className="text-emerald-800/40"> · {x.spent_on}</span>
              </span>
              <span className="font-semibold text-rose-600">−{peso(Number(x.amount))}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function Ring({ pct, c, offset }: { pct: number; c: number; offset: number }) {
  return (
    <div className="relative h-28 w-28">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r="42" fill="none" stroke="rgba(255,255,255,0.18)" strokeWidth="9" />
        <circle cx="50" cy="50" r="42" fill="none" stroke="#a7f3d0" strokeWidth="9" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={offset} />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-bold">{Math.round(pct)}%</span>
        <span className="text-[10px] text-emerald-100/80">used</span>
      </div>
    </div>
  );
}

