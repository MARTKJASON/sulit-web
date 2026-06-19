/** Bill Server Actions (FR-005). Paid status tracked on the bill (FR-5.3). */
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireUser } from '@/auth/guards';
import { createClient } from '@/lib/supabase/server';
import { insertRow, softDelete } from '@/db/crud';

const schema = z.object({
  name: z.string().trim().min(1).max(120),
  amount: z.coerce.number().positive(),
  dueDate: z.string().optional().or(z.literal('')),
  recurrence: z.enum(['once', 'weekly', 'monthly']),
});

function revalidate(): void {
  revalidatePath('/bills');
  revalidatePath('/dashboard');
}

export async function addBill(formData: FormData): Promise<void> {
  const user = await requireUser();
  const parsed = schema.safeParse({
    name: formData.get('name'),
    amount: formData.get('amount'),
    dueDate: formData.get('dueDate') ?? undefined,
    recurrence: formData.get('recurrence'),
  });
  if (!parsed.success) throw new Error('Invalid bill input.');
  await insertRow(
    'bills',
    {
      name: parsed.data.name,
      amount: parsed.data.amount,
      due_date: parsed.data.dueDate ? parsed.data.dueDate : null,
      recurrence: parsed.data.recurrence,
    },
    user.id,
  );
  revalidate();
}

export async function setBillPaid(id: string, paid: boolean): Promise<void> {
  const user = await requireUser();
  const supabase = createClient();
  const { error } = await supabase
    .from('bills')
    .update({ is_paid: paid, updated_at: new Date().toISOString() })
    .eq('id', id)
    .eq('user_id', user.id);
  if (error) throw new Error(error.message);
  revalidate();
}

export async function deleteBill(id: string): Promise<void> {
  const user = await requireUser();
  await softDelete('bills', id, user.id);
  revalidate();
}
