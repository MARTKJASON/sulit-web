/**
 * Bills KPI (client) — the bills card opens a detail modal listing every bill
 * with status (Paid=green, Upcoming=amber, Overdue=red), Mark Paid/Undo, and
 * Delete (confirm + toast). All updates refresh the dashboard instantly.
 */
'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { KpiCard } from '@/ui/kpi-card';
import { Modal } from '@/ui/modal';
import { useConfirm } from '@/ui/confirm';
import { useToast } from '@/ui/toast';
import { setBillPaid, deleteBill } from '@/bills/actions';
import { peso } from '@/lib/format';

export type Bill = { id: string; name: string; amount: number; due_date: string | null; is_paid: boolean };
type BillStatus = 'paid' | 'upcoming' | 'overdue';

const STYLES: Record<BillStatus, string> = {
  paid: 'bg-emerald-100 text-emerald-700',
  upcoming: 'bg-amber-100 text-amber-700',
  overdue: 'bg-red-100 text-red-700',
};

export function BillsKpiCard({
  bills,
  today,
  total,
  count,
}: {
  bills: ReadonlyArray<Bill>;
  today: string;
  total: number;
  count: number;
}) {
  const [open, setOpen] = useState(false);
  const confirm = useConfirm();
  const toast = useToast();
  const router = useRouter();
  const [, start] = useTransition();

  const run = (fn: () => Promise<void>, msg: string) =>
    start(async () => {
      try {
        await fn();
        toast(msg);
        router.refresh();
      } catch {
        toast('Action failed', 'error');
      }
    });

  const statusOf = (b: Bill): BillStatus =>
    b.is_paid ? 'paid' : b.due_date && b.due_date < today ? 'overdue' : 'upcoming';

  return (
    <>
      <button onClick={() => setOpen(true)} className="block w-full text-left">
        <KpiCard accent="bills" title="Bills due" value={peso(total)} status={count > 0 ? 'attention' : 'healthy'} desc={`${count} upcoming · tap to manage`} />
      </button>

      <Modal open={open} onClose={() => setOpen(false)} title="Bills" icon="📅">
        {bills.length === 0 && <p className="text-sm text-emerald-800/50">No bills yet — add one from Quick Actions.</p>}
        <div className="space-y-2">
          {bills.map((b) => {
            const s = statusOf(b);
            return (
              <div key={b.id} className="flex items-center justify-between rounded-xl border border-emerald-900/5 bg-white/60 p-3">
                <div className="min-w-0">
                  <p className={`truncate text-sm font-medium ${b.is_paid ? 'text-slate-400 line-through' : 'text-emerald-900'}`}>{b.name}</p>
                  <p className="text-xs text-slate-500">{peso(b.amount)}{b.due_date ? ` · due ${b.due_date}` : ''}</p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold capitalize ${STYLES[s]}`}>{s}</span>
                  {b.is_paid ? (
                    <button onClick={() => run(() => setBillPaid(b.id, false), 'Bill marked unpaid')} className="text-xs text-slate-500 hover:underline">Undo</button>
                  ) : (
                    <button onClick={() => run(() => setBillPaid(b.id, true), 'Bill marked paid')} className="text-xs font-medium text-emerald-700 hover:underline">Mark paid</button>
                  )}
                  <button
                    onClick={async () => {
                      if (await confirm({ message: `Are you sure you want to delete "${b.name}"?` })) run(() => deleteBill(b.id), 'Bill deleted');
                    }}
                    className="text-xs text-rose-500 hover:underline"
                  >
                    Delete
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </Modal>
    </>
  );
}
