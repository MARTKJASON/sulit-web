/** Category Server Actions (FR-004): add custom, hide predefined, delete custom. */
'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireUser } from '@/auth/guards';
import { createClient } from '@/lib/supabase/server';
import { insertRow, softDelete } from '@/db/crud';

const nameSchema = z.object({ name: z.string().trim().min(1).max(60) });

export async function addCategory(formData: FormData): Promise<void> {
  const user = await requireUser();
  const parsed = nameSchema.safeParse({ name: formData.get('name') });
  if (!parsed.success) throw new Error('Invalid category name.');
  await insertRow('categories', { name: parsed.data.name, is_predefined: false }, user.id);
  revalidatePath('/expenses');
}

/** Delete a custom category (soft). Predefined categories are hidden instead. */
export async function deleteCategory(id: string): Promise<void> {
  const user = await requireUser();
  await softDelete('categories', id, user.id);
  revalidatePath('/expenses');
}

/** Hide a predefined category for this user (FR-4.3). */
export async function hideCategory(categoryId: string): Promise<void> {
  const user = await requireUser();
  const supabase = createClient();
  const { error } = await supabase
    .from('category_hides')
    .upsert(
      { user_id: user.id, category_id: categoryId },
      { onConflict: 'user_id,category_id', ignoreDuplicates: true },
    );
  if (error) throw new Error(error.message);
  revalidatePath('/expenses');
}
