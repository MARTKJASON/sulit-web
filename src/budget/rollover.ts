/**
 * Recurring period rollover (FR-013). Lazy + idempotent: when the active
 * recurring period has lapsed, advance to the current window (same income +
 * duration), deactivate the old period, and carry over unpaid bills + unmet
 * savings. Invoked on dashboard load (spec §6) — no cron needed.
 */
import { createClient } from '@/lib/supabase/server';
import { getActivePeriod } from './queries';
import { addDays, diffDays } from './date-utils';
import { todayIso } from '@/lib/date';

export async function ensureCurrentPeriod(userId: string): Promise<void> {
  const period = await getActivePeriod(userId);
  if (!period || !period.is_recurring) return;

  const today = todayIso();
  if (today <= period.end_date) return; // still the current period

  const duration = diffDays(period.start_date, period.end_date);
  let start = period.start_date;
  let end = period.end_date;
  let guard = 0;
  while (today > end && guard++ < 120) {
    start = addDays(end, 1);
    end = addDays(start, duration);
  }
  if (start === period.start_date) return;

  const supabase = createClient();
  await supabase
    .from('budget_periods')
    .update({ is_active: false })
    .eq('id', period.id)
    .eq('user_id', userId);

  const { data: created, error } = await supabase
    .from('budget_periods')
    .insert({
      user_id: userId,
      income: period.income,
      start_date: start,
      end_date: end,
      is_recurring: true,
      is_active: true,
    })
    .select('id')
    .single();
  if (error) throw new Error(error.message);
  const newId = (created as { id: string }).id;

  // Carry over: unpaid bills and (unmet) savings re-link to the new period.
  await supabase
    .from('bills')
    .update({ period_id: newId })
    .eq('user_id', userId)
    .eq('is_paid', false)
    .eq('is_deleted', false);
  await supabase
    .from('savings')
    .update({ period_id: newId })
    .eq('user_id', userId)
    .eq('is_deleted', false);
}
