/** Goal Server Actions (FR-012): add goal, contribute, delete. */
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireUser } from '@/auth/guards';
import { insertRow, softDelete } from '@/db/crud';

function revalidate(): void {
  revalidatePath('/goals');
}

const goalSchema = z.object({
  name: z.string().trim().min(1).max(120),
  targetAmount: z.coerce.number().positive(),
  targetDate: z.string().min(1),
});

export async function addGoal(formData: FormData): Promise<void> {
  const user = await requireUser();
  const parsed = goalSchema.safeParse({
    name: formData.get('name'),
    targetAmount: formData.get('targetAmount'),
    targetDate: formData.get('targetDate'),
  });
  if (!parsed.success) throw new Error('Invalid goal input.');
  await insertRow(
    'goals',
    {
      name: parsed.data.name,
      target_amount: parsed.data.targetAmount,
      target_date: parsed.data.targetDate,
    },
    user.id,
  );
  revalidate();
}

export async function addGoalContribution(goalId: string, formData: FormData): Promise<void> {
  const user = await requireUser();
  const parsed = z
    .object({ amount: z.coerce.number().positive(), contributedOn: z.string().min(1) })
    .safeParse({ amount: formData.get('amount'), contributedOn: formData.get('contributedOn') });
  if (!parsed.success) throw new Error('Invalid contribution input.');
  await insertRow(
    'goal_contributions',
    { goal_id: goalId, amount: parsed.data.amount, contributed_on: parsed.data.contributedOn },
    user.id,
  );
  revalidate();
}

export async function deleteGoal(id: string): Promise<void> {
  const user = await requireUser();
  await softDelete('goals', id, user.id);
  revalidate();
}

/** Delete a single contribution (history preserved as soft-delete); progress
 * recalculates automatically since it's summed from remaining contributions. */
export async function deleteGoalContribution(id: string): Promise<void> {
  const user = await requireUser();
  await softDelete('goal_contributions', id, user.id);
  revalidate();
}
