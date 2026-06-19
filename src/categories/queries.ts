/** Category reads (FR-004): predefined + own custom, minus per-user hidden. */
import { createClient } from '@/lib/supabase/server';
import type { CategoryRow } from '@/db/types';

export async function getVisibleCategories(userId: string): Promise<CategoryRow[]> {
  const supabase = createClient();
  const { data: cats, error } = await supabase
    .from('categories')
    .select('*')
    .or(`user_id.eq.${userId},is_predefined.eq.true`)
    .eq('is_deleted', false)
    .order('name');
  if (error) throw new Error(error.message);

  const { data: hides, error: hErr } = await supabase
    .from('category_hides')
    .select('category_id')
    .eq('user_id', userId);
  if (hErr) throw new Error(hErr.message);

  const hidden = new Set((hides ?? []).map((h) => (h as { category_id: string }).category_id));
  return (cats as CategoryRow[]).filter((c) => !hidden.has(c.id));
}
