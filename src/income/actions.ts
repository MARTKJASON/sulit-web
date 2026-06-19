/** Extra-income Server Actions (FR-008): manual side-hustle / external income. */
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireUser } from '@/auth/guards';
import { getActivePeriod } from '@/budget/queries';
import { insertRow, softDelete } from '@/db/crud';

const schema = z.object({
  amount: z.coerce.number().positive(),
  source: z.string().trim().max(120).optional(),
  receivedOn: z.string().min(1),
});

export async function addExtraIncome(formData: FormData): Promise<void> {
  const user = await requireUser();
  const parsed = schema.safeParse({
    amount: formData.get('amount'),
    source: formData.get('source') ?? undefined,
    receivedOn: formData.get('receivedOn'),
  });
  if (!parsed.success) throw new Error('Invalid extra income input.');

  const period = await getActivePeriod(user.id);
  await insertRow(
    'extra_income',
    {
      period_id: period?.id ?? null,
      amount: parsed.data.amount,
      source: parsed.data.source ?? null,
      received_on: parsed.data.receivedOn,
    },
    user.id,
  );
  revalidatePath('/income');
  revalidatePath('/dashboard');
}

export async function deleteExtraIncome(id: string): Promise<void> {
  const user = await requireUser();
  await softDelete('extra_income', id, user.id);
  revalidatePath('/income');
  revalidatePath('/dashboard');
}
