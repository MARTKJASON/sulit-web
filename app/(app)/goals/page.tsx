/** Goals (FR-012): target amount + date → required savings rate + progress. */
import { requireUser } from '@/auth/guards';
import { addGoal, addGoalContribution, deleteGoal } from '@/goals/actions';
import { analyzeGoal } from '@/goals/compute';
import { ContributionList, type Contribution } from '@/goals/contribution-list';
import { listRows } from '@/db/crud';
import { createClient } from '@/lib/supabase/server';
import type { GoalRow, GoalContributionRow } from '@/db/types';
import { todayIso } from '@/lib/date';
import { peso } from '@/lib/format';
import { btn, btnGhost, card, h1, input, label, row } from '@/ui/styles';

const STATUS_COPY: Record<string, string> = {
  reached: '🎉 reached',
  on_track: 'on track',
  behind: 'behind',
};

export default async function GoalsPage(): Promise<React.ReactElement> {
  const user = await requireUser();
  const goals = await listRows<GoalRow>('goals', user.id);
  const today = todayIso();

  const supabase = createClient();
  const { data } = await supabase
    .from('goal_contributions')
    .select('id, goal_id, amount, contributed_on')
    .eq('user_id', user.id)
    .eq('is_deleted', false)
    .order('contributed_on', { ascending: false });
  const savedByGoal = new Map<string, number>();
  const historyByGoal = new Map<string, Contribution[]>();
  for (const c of (data ?? []) as Pick<GoalContributionRow, 'id' | 'goal_id' | 'amount' | 'contributed_on'>[]) {
    savedByGoal.set(c.goal_id, (savedByGoal.get(c.goal_id) ?? 0) + Number(c.amount));
    const list = historyByGoal.get(c.goal_id) ?? [];
    list.push({ id: c.id, amount: Number(c.amount), date: c.contributed_on });
    historyByGoal.set(c.goal_id, list);
  }

  return (
    <div>
      <h1 className={h1}>Goals</h1>

      <form action={addGoal} className={`${card} mt-4 space-y-3`}>
        <label className={label}>
          Goal
          <input name="name" type="text" required placeholder="Laptop, trip…" className={input} />
        </label>
        <div className="flex gap-3">
          <label className={`${label} flex-1`}>
            Target (₱)
            <input name="targetAmount" type="number" step="0.01" min="0.01" required placeholder="45000" className={input} />
          </label>
          <label className={`${label} flex-1`}>
            Target date
            <input name="targetDate" type="date" required className={input} />
          </label>
        </div>
        <button type="submit" className={btn}>Add goal</button>
      </form>

      <div className="mt-3 space-y-2">
        {goals.length === 0 && <p className="text-sm text-slate-400">No goals yet.</p>}
        {goals.map((g) => {
          const saved = savedByGoal.get(g.id) ?? 0;
          const a = analyzeGoal({ targetAmount: Number(g.target_amount), targetDate: g.target_date, saved }, today);
          return (
            <div key={g.id} className={card}>
              <div className={row}>
                <span>
                  <strong>{g.name}</strong> · {peso(a.saved)} / {peso(Number(g.target_amount))}{' '}
                  <span className="text-slate-400">({a.progressPct.toFixed(0)}% · {STATUS_COPY[a.status]})</span>
                </span>
                <form action={deleteGoal.bind(null, g.id)}>
                  <button type="submit" className={btnGhost}>Delete</button>
                </form>
              </div>
              <div className="mt-2 h-2 w-full rounded bg-slate-100">
                <div className="h-2 rounded bg-emerald-500" style={{ width: `${a.progressPct}%` }} />
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Saved {peso(a.saved)} · Remaining {peso(a.remaining)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                By {g.target_date} ({a.daysToTarget} days): save {peso(a.requiredPerDay)}/day ·{' '}
                {peso(a.requiredPerWeek)}/week · {peso(a.requiredPerMonth)}/month
              </p>
              <form action={addGoalContribution.bind(null, g.id)} className="mt-2 flex gap-2">
                <input name="amount" type="number" step="0.01" min="0.01" placeholder="Add ₱" required className={input} />
                <input name="contributedOn" type="date" defaultValue={today} className={input} />
                <button type="submit" className="rounded-lg border border-emerald-600 px-3 py-2 text-sm text-emerald-700">
                  Save
                </button>
              </form>
              <ContributionList items={historyByGoal.get(g.id) ?? []} />
            </div>
          );
        })}
      </div>
    </div>
  );
}
