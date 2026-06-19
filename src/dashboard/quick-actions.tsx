/**
 * Dashboard quick actions (client) — Add Income / Expense / Bill / Savings.
 * Each opens a modal (no redirect); on save it calls the server action, closes,
 * and refreshes the dashboard so figures update instantly.
 */
'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Modal } from '@/ui/modal';
import { AmountField, ChipSelect, Field } from '@/ui/field';
import { addExtraIncome } from '@/income/actions';
import { addExpense } from '@/expenses/actions';
import { addBill } from '@/bills/actions';
import { addSaving } from '@/savings/actions';

type Action = 'income' | 'expense' | 'bill' | 'savings';
type ServerAction = (fd: FormData) => Promise<void>;

const TRIGGERS: ReadonlyArray<{ key: Action; icon: string; label: string }> = [
  { key: 'income', icon: '💵', label: 'Add Income' },
  { key: 'expense', icon: '🧾', label: 'Add Expense' },
  { key: 'bill', icon: '📅', label: 'Add Bill' },
  { key: 'savings', icon: '🐷', label: 'Add Savings' },
];

export function QuickActions({
  categories,
  today,
}: {
  categories: ReadonlyArray<{ id: string; name: string }>;
  today: string;
}) {
  const [active, setActive] = useState<Action | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();

  const close = () => {
    setActive(null);
    setError(null);
  };

  const submit = (action: ServerAction) => (fd: FormData) =>
    start(async () => {
      setError(null);
      try {
        await action(fd);
        close();
        router.refresh();
      } catch (e) {
        setError(e instanceof Error ? e.message : 'Something went wrong.');
      }
    });

  const catOptions = categories.map((c) => ({ value: c.id, label: c.name }));

  return (
    <div>
      <h2 className="mb-2 font-semibold text-emerald-900">Quick actions</h2>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {TRIGGERS.map((tr) => (
          <button
            key={tr.key}
            onClick={() => setActive(tr.key)}
            className="glass card-3d flex flex-col items-center gap-1 rounded-2xl p-4 text-sm font-medium text-emerald-900"
          >
            <span className="text-2xl">{tr.icon}</span>
            {tr.label}
          </button>
        ))}
      </div>

      <Modal open={active === 'income'} onClose={close} title="Add Income" icon="💵">
        <Form onSubmit={submit(addExtraIncome)} pending={pending} error={error} cta="Save income">
          <AmountField />
          <ChipSelect
            label="Source"
            name="source"
            options={[
              { value: 'Salary', label: 'Salary' },
              { value: 'Business', label: 'Business' },
              { value: 'Freelance', label: 'Freelance' },
              { value: 'Other', label: 'Other' },
            ]}
          />
          <Field label="Date" name="receivedOn" type="date" icon="📆" required defaultValue={today} />
        </Form>
      </Modal>

      <Modal open={active === 'expense'} onClose={close} title="Add Expense" icon="🧾">
        <Form onSubmit={submit(addExpense)} pending={pending} error={error} cta="Save expense">
          <AmountField />
          <Field label="What for?" name="note" icon="✏️" placeholder="e.g. Lunch" />
          {catOptions.length > 0 && <ChipSelect label="Category" name="categoryId" options={catOptions} />}
          <ChipSelect
            label="Payment method"
            name="paymentMethod"
            options={[
              { value: 'Cash', label: 'Cash' },
              { value: 'Card', label: 'Card' },
              { value: 'E-wallet', label: 'E-wallet' },
              { value: 'Bank', label: 'Bank' },
            ]}
          />
          <Field label="Date" name="spentOn" type="date" icon="📆" required defaultValue={today} />
        </Form>
      </Modal>

      <Modal open={active === 'bill'} onClose={close} title="Add Bill" icon="📅">
        <Form onSubmit={submit(addBill)} pending={pending} error={error} cta="Save bill">
          <Field label="Bill name" name="name" icon="🏷️" required placeholder="Rent, electricity…" />
          <AmountField />
          <Field label="Due date" name="dueDate" type="date" icon="📆" />
          <ChipSelect
            label="Recurrence"
            name="recurrence"
            defaultValue="monthly"
            options={[
              { value: 'once', label: 'One-off' },
              { value: 'weekly', label: 'Weekly' },
              { value: 'monthly', label: 'Monthly' },
            ]}
          />
        </Form>
      </Modal>

      <Modal open={active === 'savings'} onClose={close} title="Add Savings" icon="🐷">
        <Form onSubmit={submit(addSaving)} pending={pending} error={error} cta="Save">
          <AmountField name="allocated" />
          <Field label="Category / name" name="name" icon="🏷️" required placeholder="Emergency fund" />
        </Form>
      </Modal>
    </div>
  );
}

function Form({
  onSubmit,
  pending,
  error,
  cta,
  children,
}: {
  onSubmit: (fd: FormData) => void;
  pending: boolean;
  error: string | null;
  cta: string;
  children: React.ReactNode;
}) {
  return (
    <form action={onSubmit} className="space-y-4">
      {children}
      {error && <p className="rounded-lg bg-rose-100 p-2 text-sm text-rose-800">{error}</p>}
      <button type="submit" disabled={pending} className="btn-glossy w-full rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60">
        {pending ? 'Saving…' : cta}
      </button>
    </form>
  );
}
