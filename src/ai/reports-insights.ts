/**
 * AI report analysis. Takes the deterministically-computed health score +
 * report aggregates and asks Groq for narrative insights and concrete
 * recommendations. The model does NOT produce the score (that's pure TS) — it
 * explains the numbers it's given, like a financial advisor.
 */
import 'server-only';

import { chatComplete } from './groq';
import type { HealthScore } from '@/reports/health-score';

export type ReportAnalysisFacts = {
  rangeLabel: string;
  health: HealthScore;
  totals: { income: number; expenses: number; savings: number; debt: number; goalsProgressPct: number };
  trends: { income: number | null; expenses: number | null };
  topExpenseCategories: Array<{ name: string; total: number; share: number }>;
  incomeSources: Array<{ name: string; total: number; share: number }>;
  bills: { paid: number; total: number; dueSoon: number; dueSoonTotal: number };
};

export type ReportNarrative = { insights: string[]; recommendations: string[] };

const SYSTEM = [
  'You are Sulit, a warm, supportive Filipino personal-finance advisor.',
  'Currency is Philippine pesos (₱). Be encouraging and specific — never shame the user.',
  'You are GIVEN a computed financial health score and aggregates. Do NOT change the score or invent numbers; only explain what the provided numbers mean.',
  'Write "insights": 3 to 5 short observations about income, expenses, savings, bills, debt, or goal progress, citing the given figures (e.g. percentages, ₱ amounts).',
  'Write "recommendations": 2 to 4 concrete, actionable suggestions (suggested savings targets, expense cuts, debt payoff, goal forecasts). Where sensible, quantify the impact.',
  'Each item is one sentence, max ~22 words. Return ONLY JSON: {"insights": [...], "recommendations": [...]}.',
].join(' ');

export async function generateReportAnalysis(facts: ReportAnalysisFacts): Promise<ReportNarrative> {
  const content = await chatComplete(
    [
      { role: 'system', content: SYSTEM },
      { role: 'user', content: JSON.stringify(facts) },
    ],
    { json: true },
  );

  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error('Could not parse AI response.');
  }

  const obj = parsed as { insights?: unknown; recommendations?: unknown };
  const clean = (v: unknown, max: number): string[] =>
    Array.isArray(v)
      ? v.filter((x): x is string => typeof x === 'string' && x.trim().length > 0).map((s) => s.trim()).slice(0, max)
      : [];

  return { insights: clean(obj.insights, 5), recommendations: clean(obj.recommendations, 4) };
}
