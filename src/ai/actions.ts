/**
 * Server Action for on-demand AI insights. Gathers already-computed aggregates
 * (budget snapshot, dashboard extras, top expense categories) and hands them to
 * the insight generator. Returns a discriminated result so the client renders
 * errors gently instead of throwing.
 */
'use server';

import { requireUser } from '@/auth/guards';
import { getBudgetSnapshot } from '@/budget/queries';
import { getDashboardExtras } from '@/budget/dashboard-data';
import { getVisibleCategories } from '@/categories/queries';
import { createClient } from '@/lib/supabase/server';
import { byCategory, type ReportExpense } from '@/reports/aggregate';
import { generateInsights } from './insights';
import { generateReportAnalysis } from './reports-insights';
import { computeHealthScore, type HealthScore } from '@/reports/health-score';
import { getReportData } from '@/reports/report-data';
import { parseRange, resolveBounds, boundsLabel } from '@/reports/periods';
import { todayIso } from '@/lib/date';
import { GroqNotConfiguredError } from './groq';

export type InsightsResult =
  | { ok: true; insights: string[] }
  | { ok: false; error: string };

export async function getSpendingInsights(): Promise<InsightsResult> {
  const user = await requireUser();

  const snapshot = await getBudgetSnapshot(user.id);
  if (!snapshot) {
    return { ok: false, error: 'Set up a budget period first to get insights.' };
  }

  const { summary, warning } = snapshot;
  const extras = await getDashboardExtras(user.id);

  // Top categories for the active period — for the narrative breakdown.
  const supabase = createClient();
  const categories = await getVisibleCategories(user.id);
  const catName = new Map(categories.map((c) => [c.id, c.name]));
  const { data: rows } = await supabase
    .from('expenses')
    .select('amount, category_id, spent_on')
    .eq('user_id', user.id)
    .eq('is_deleted', false)
    .gte('spent_on', snapshot.period.start_date)
    .lte('spent_on', snapshot.period.end_date);

  const expenses: ReportExpense[] = ((rows ?? []) as Array<{ amount: number; category_id: string | null; spent_on: string }>).map(
    (r) => ({
      amount: Number(r.amount),
      categoryName: (r.category_id && catName.get(r.category_id)) || 'Uncategorized',
      spentOn: r.spent_on,
    }),
  );
  const topCategories = byCategory(expenses).slice(0, 3);

  try {
    const insights = await generateInsights({
      income: summary.income,
      spent: summary.spent,
      remaining: summary.remaining,
      daysElapsed: summary.daysElapsed,
      daysLeft: summary.daysLeft,
      safeToSpendPerDay: summary.safeToSpendPerDay,
      avgDailySpend: summary.avgDailySpend,
      projectedRunOutDate: summary.projectedRunOutDate,
      periodEnd: snapshot.period.end_date,
      atRisk: warning.atRisk,
      upcomingBills: extras.upcomingBills,
      savingsPct: extras.savings.pct,
      topCategories,
    });
    if (insights.length === 0) return { ok: false, error: 'No insights returned. Try again.' };
    return { ok: true, insights };
  } catch (e) {
    if (e instanceof GroqNotConfiguredError) {
      return { ok: false, error: 'AI insights are not configured yet (missing GROQ_API_KEY).' };
    }
    return { ok: false, error: 'Could not generate insights right now. Please try again.' };
  }
}

export type ReportAnalysis = {
  health: HealthScore;
  insights: string[];
  recommendations: string[];
  /** Set when the score is computed but the AI narrative failed/unconfigured. */
  aiError?: string;
};

export type ReportAnalysisResult =
  | { ok: true; analysis: ReportAnalysis }
  | { ok: false; error: string };

/**
 * On-demand Reports analysis for the chosen range. Recomputes everything
 * server-side (never trusts client numbers): report aggregates → deterministic
 * health score → AI narrative. If the AI step fails, the score still returns.
 */
export async function getReportAnalysis(params: {
  range?: string;
  from?: string;
  to?: string;
}): Promise<ReportAnalysisResult> {
  const user = await requireUser();
  const range = parseRange(params.range);
  const bounds = resolveBounds(range, todayIso(), { from: params.from, to: params.to });
  const data = await getReportData(user.id, bounds);

  if (data.totals.income === 0 && data.totals.expenses === 0) {
    return { ok: false, error: 'Not enough data yet — add some income and expenses first.' };
  }

  const health = computeHealthScore({
    income: data.totals.income,
    expenses: data.totals.expenses,
    savings: data.totals.savings,
    debt: data.totals.debt,
    billsPaid: data.bills.paid,
    billsTotal: data.bills.total,
    goalsProgressPct: data.totals.goalsProgressPct,
  });

  try {
    const narrative = await generateReportAnalysis({
      rangeLabel: boundsLabel(bounds),
      health,
      totals: data.totals,
      trends: data.trends,
      topExpenseCategories: data.breakdowns.expenses.slice(0, 5),
      incomeSources: data.breakdowns.income,
      bills: data.bills,
    });
    return { ok: true, analysis: { health, ...narrative } };
  } catch (e) {
    const aiError =
      e instanceof GroqNotConfiguredError
        ? 'AI narrative not configured (missing GROQ_API_KEY) — score shown below.'
        : 'Could not generate AI narrative right now — score shown below.';
    return { ok: true, analysis: { health, insights: [], recommendations: [], aiError } };
  }
}
