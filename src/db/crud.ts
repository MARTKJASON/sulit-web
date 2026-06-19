/** Shared data helpers used by feature Server Actions. */
import { createClient } from '@/lib/supabase/server';

/** Soft-delete a row the current user owns (never hard-delete financial rows). */
export async function softDelete(
  table: string,
  id: string,
  userId: string,
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase
    .from(table)
    .update({ is_deleted: true })
    .eq('id', id)
    .eq('user_id', userId);
  if (error) throw new Error(error.message);
}

/** Insert one owned row. */
export async function insertRow(
  table: string,
  values: Record<string, unknown>,
  userId: string,
): Promise<void> {
  const supabase = createClient();
  const { error } = await supabase.from(table).insert({ ...values, user_id: userId });
  if (error) throw new Error(error.message);
}

/** List the current user's non-deleted rows, newest first. */
export async function listRows<T>(
  table: string,
  userId: string,
  orderCol = 'created_at',
): Promise<T[]> {
  const supabase = createClient();
  const { data, error } = await supabase
    .from(table)
    .select('*')
    .eq('user_id', userId)
    .eq('is_deleted', false)
    .order(orderCol, { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []) as T[];
}
