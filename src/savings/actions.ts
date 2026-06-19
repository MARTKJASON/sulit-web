/** Savings Server Actions (FR-006). Allocated amount reduces safe-to-spend. */
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireUser } from '@/auth/guards';
import { getActivePeriod } from '@/budget/queries';
import { createClient } from '@/lib/supabase/server';
import { insertRow, softDelete } from '@/db/crud';

const schema = z.object({
  name: z.string().trim().min(1).max(120),
  target: z.coerce.number().nonnegative().optional(),
  allocated: z.coerce.number().nonnegative(),
});

function revalidate(): void {
  revalidatePath('/savings');
  revalidatePath('/dashboard');
}

export async function addSaving(formData: FormData): Promise<void> {
  const user = await requireUser();
  const parsed = schema.safeParse({
    name: formData.get('name'),
    target: formData.get('target') ?? undefined,
    allocated: formData.get('allocated'),
  });
  if (!parsed.success) throw new Error('Invalid savings input.');
  const period = await getActivePeriod(user.id);
  await insertRow(
    'savings',
    {
      period_id: period?.id ?? null,
      name: parsed.data.name,
      target_amount: parsed.data.target ?? null,
      allocated_amount: parsed.data.allocated,
    },
    user.id,
  );
  revalidate();
}

/** Add to a savings goal's allocated amount (a contribution, FR-6.3). */
export async function addToSavings(
  id: string,
  current: number,
  formData: FormData,
): Promise<void> {
  const user = await requireUser();
  const amount = z.coerce.number().positive().safeParse(formData.get('amount'));
  if (!amount.success) throw new Error('Invalid amount.');
  const supabase = createClient();
  const { error } = await supabase
    .from('savings')
    .update({ allocated_amount: current + amount.data, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', user.id);
  if (error) throw new Error(error.message);
  revalidate();
}

export async function deleteSaving(id: string): Promise<void> {
  const user = await requireUser();
  await softDelete('savings', id, user.id);
  revalidate();
}
