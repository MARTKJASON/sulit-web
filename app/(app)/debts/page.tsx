/** Debts (FR-007): amounts owed + repayments; remaining balance derived. */
import { requireUser } from '@/auth/guards';
import { addDebt, addRepayment, deleteDebt } from '@/debts/actions';
import { listRows } from '@/db/crud';
import { createClient } from '@/lib/supabase/server';
import type { DebtRow, DebtRepaymentRow } from '@/db/types';
import { todayIso } from '@/lib/date';
import { peso } from '@/lib/format';
import { btn, btnGhost, card, h1, input, label, row } from '@/ui/styles';

export default async function DebtsPage(): Promise<React.ReactElement> {
  const user = await requireUser();
  const debts = await listRows<DebtRow>('debts', user.id);

  const supabase = createClient();
  const { data } = await supabase
    .from('debt_repayments')
    .select('debt_id, amount')
    .eq('user_id', user.id)
    .eq('is_deleted', false);
  const paidByDebt = new Map<string, number>();
  for (const r of (data ?? []) as Pick<DebtRepaymentRow, 'debt_id' | 'amount'>[]) {
    paidByDebt.set(r.debt_id, (paidByDebt.get(r.debt_id) ?? 0) + Number(r.amount));
  }

  return (
    <div>
      <h1 className={h1}>Debts</h1>

      <form action={addDebt} className={`${card} mt-4 space-y-3`}>
        <label className={label}>
          Creditor / name
          <input name="name" type="text" required placeholder="Loan, credit card…" className={input} />
        </label>
        <div className="flex gap-3">
          <label className={`${label} flex-1`}>
            Total owed (₱)
            <input name="totalOwed" type="number" step="0.01" min="0.01" required className={input} />
          </label>
          <label className={`${label} flex-1`}>
            Due date
            <input name="dueDate" type="date" className={input} />
          </label>
        </div>
        <button type="submit" className={btn}>Add debt</button>
      </form>

      <div className="mt-3 space-y-2">
        {debts.length === 0 && <p className="text-sm text-slate-400">No debts yet.</p>}
        {debts.map((d) => {
          const owed = Number(d.total_owed);
          const paid = paidByDebt.get(d.id) ?? 0;
          const remaining = Math.max(owed - paid, 0);
          return (
            <div key={d.id} className={card}>
              <div className={row}>
                <span>
                  {d.name} · remaining <strong>{peso(remaining)}</strong>{' '}
                  <span className="text-slate-400">of {peso(owed)}{d.due_date ? ` · due ${d.due_date}` : ''}</span>
                </span>
                <form action={deleteDebt.bind(null, d.id)}>
                  <button type="submit" className={btnGhost}>Delete</button>
                </form>
              </div>
              <form action={addRepayment.bind(null, d.id)} className="mt-2 flex gap-2">
                <input name="amount" type="number" step="0.01" min="0.01" placeholder="Repay ₱" required className={input} />
                <input name="paidOn" type="date" defaultValue={todayIso()} className={input} />
                <button type="submit" className="rounded-lg border border-emerald-600 px-3 py-2 text-sm text-emerald-700">
                  Repay
                </button>
              </form>
            </div>
          );
        })}
      </div>
    </div>
  );
}
