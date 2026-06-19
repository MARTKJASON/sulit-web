/**
 * Goal contribution history (client) — lists each contribution as a separate
 * entry with delete (confirm + toast). Deleting recalculates goal progress
 * automatically (progress is summed from contributions, never overwritten).
 */
'use client';

import { useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { useConfirm } from '@/ui/confirm';
import { useToast } from '@/ui/toast';
import { deleteGoalContribution } from './actions';
import { peso } from '@/lib/format';

export type Contribution = { id: string; amount: number; date: string };

export function ContributionList({ items }: { items: ReadonlyArray<Contribution> }) {
  const confirm = useConfirm();
  const toast = useToast();
  const router = useRouter();
  const [, start] = useTransition();

  if (items.length === 0) {
    return <p className="mt-2 text-xs text-emerald-800/40">No contributions yet.</p>;
  }

  const onDelete = async (id: string) => {
    const ok = await confirm({ message: 'Are you sure you want to delete this contribution?' });
    if (!ok) return;
    start(async () => {
      try {
        await deleteGoalContribution(id);
        toast('Contribution deleted');
        router.refresh();
      } catch {
        toast('Could not delete contribution', 'error');
      }
    });
  };

  return (
    <div className="mt-2 space-y-1">
      <p className="text-[11px] font-medium uppercase tracking-wide text-emerald-800/40">History</p>
      {items.map((c) => (
        <div key={c.id} className="flex items-center justify-between rounded-lg bg-white/50 px-2 py-1 text-xs">
          <span className="text-emerald-900">
            {peso(c.amount)} <span className="text-slate-400">· {c.date}</span>
          </span>
          <button onClick={() => onDelete(c.id)} className="text-rose-500 hover:underline">
            Delete
          </button>
        </div>
      ))}
    </div>
  );
}
