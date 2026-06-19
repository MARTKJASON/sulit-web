/** Expense Server Actions (FR-003): add / delete against the active period. */
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireUser } from '@/auth/guards';
import { getActivePeriod } from '@/budget/queries';
import { insertRow, softDelete } from '@/db/crud';

const schema = z.object({
  amount: z.coerce.number().positive(),
  categoryId: z.string().uuid().optional().or(z.literal('')),
  note: z.string().trim().max(200).optional(),
  paymentMethod: z.string().trim().max(40).optional(),
  spentOn: z.string().min(1),
});

export async function addExpense(formData: FormData): Promise<void> {
  const user = await requireUser();
  const parsed = schema.safeParse({
    amount: formData.get('amount'),
    categoryId: formData.get('categoryId') ?? undefined,
    note: formData.get('note') ?? undefined,
    paymentMethod: formData.get('paymentMethod') ?? undefined,
    spentOn: formData.get('spentOn'),
  });
  if (!parsed.success) throw new Error('Invalid expense input.');

  const period = await getActivePeriod(user.id);
  await insertRow(
    'expenses',
    {
      period_id: period?.id ?? null,
      category_id: parsed.data.categoryId ? parsed.data.categoryId : null,
      amount: parsed.data.amount,
      note: parsed.data.note ?? null,
      payment_method: parsed.data.paymentMethod ?? null,
      spent_on: parsed.data.spentOn,
    },
    user.id,
  );
  revalidatePath('/expenses');
  revalidatePath('/dashboard');
  revalidatePath('/reports');
}

export async function deleteExpense(id: string): Promise<void> {
  const user = await requireUser();
  await softDelete('expenses', id, user.id);
  revalidatePath('/expenses');
  revalidatePath('/dashboard');
  revalidatePath('/reports');
}
