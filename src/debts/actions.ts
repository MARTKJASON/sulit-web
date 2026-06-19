/** Debt + repayment Server Actions (FR-007). */
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireUser } from '@/auth/guards';
import { getActivePeriod } from '@/budget/queries';
import { insertRow, softDelete } from '@/db/crud';

function revalidate(): void {
  revalidatePath('/debts');
  revalidatePath('/dashboard');
}

const debtSchema = z.object({
  name: z.string().trim().min(1).max(120),
  totalOwed: z.coerce.number().positive(),
  dueDate: z.string().optional().or(z.literal('')),
});

export async function addDebt(formData: FormData): Promise<void> {
  const user = await requireUser();
  const parsed = debtSchema.safeParse({
    name: formData.get('name'),
    totalOwed: formData.get('totalOwed'),
    dueDate: formData.get('dueDate') ?? undefined,
  });
  if (!parsed.success) throw new Error('Invalid debt input.');
  await insertRow(
    'debts',
    {
      name: parsed.data.name,
      total_owed: parsed.data.totalOwed,
      due_date: parsed.data.dueDate ? parsed.data.dueDate : null,
    },
    user.id,
  );
  revalidate();
}

export async function addRepayment(debtId: string, formData: FormData): Promise<void> {
  const user = await requireUser();
  const parsed = z
    .object({ amount: z.coerce.number().positive(), paidOn: z.string().min(1) })
    .safeParse({ amount: formData.get('amount'), paidOn: formData.get('paidOn') });
  if (!parsed.success) throw new Error('Invalid repayment input.');
  const period = await getActivePeriod(user.id);
  await insertRow(
    'debt_repayments',
    {
      debt_id: debtId,
      period_id: period?.id ?? null,
      amount: parsed.data.amount,
      paid_on: parsed.data.paidOn,
    },
    user.id,
  );
  revalidate();
}

export async function deleteDebt(id: string): Promise<void> {
  const user = await requireUser();
  await softDelete('debts', id, user.id);
  revalidate();
}
