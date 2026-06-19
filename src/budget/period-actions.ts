/**
 * Server Actions for the active budget period. (FR-002)
 * Upserts the single active period so editing income/dates mid-cycle just
 * updates it (FR-2.6) rather than creating duplicates.
 */
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireUser } from '@/auth/guards';
import { createClient } from '@/lib/supabase/server';
import { getActivePeriod } from './queries';

const periodSchema = z
  .object({
    income: z.coerce.number().nonnegative(),
    startDate: z.string().min(1),
    endDate: z.string().min(1),
  })
  .refine((v) => v.endDate >= v.startDate, { message: 'End date before start' });

export async function setBudgetPeriod(formData: FormData): Promise<void> {
  const user = await requireUser();
  const parsed = periodSchema.safeParse({
    income: formData.get('income'),
    startDate: formData.get('startDate'),
    endDate: formData.get('endDate'),
  });
  if (!parsed.success) throw new Error('Invalid budget period input.');

  const supabase = createClient();
  const existing = await getActivePeriod(user.id);

  const payload = {
    income: parsed.data.income,
    start_date: parsed.data.startDate,
    end_date: parsed.data.endDate,
    updated_at: new Date().toISOString(),
  };

  const { error } = existing
    ? await supabase.from('budget_periods').update(payload).eq('id', existing.id).eq('user_id', user.id)
    : await supabase.from('budget_periods').insert({ ...payload, user_id: user.id });
  if (error) throw new Error(error.message);

  revalidatePath('/dashboard');
  revalidatePath('/income');
}
