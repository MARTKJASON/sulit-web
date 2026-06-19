/**
 * AI spending insights (FR-011 enhancement). Turns already-computed budget
 * facts into 2–3 short, supportive, actionable notes. The budget MATH stays in
 * the pure engine (src/budget) — the model only narrates the numbers we give
 * it. We never send raw rows, only aggregates, for quality and privacy.
 */
import 'server-only';

import { chatComplete } from './groq';

export type InsightFacts = {
  income: number;
  spent: number;
  remaining: number;
  daysElapsed: number;
  daysLeft: number;
  safeToSpendPerDay: number;
  avgDailySpend: number;
  projectedRunOutDate: string | null;
  periodEnd: string;
  atRisk: boolean;
  upcomingBills: { total: number; count: number };
  savingsPct: number;
  topCategories: Array<{ name: string; total: number; share: number }>;
};

const SYSTEM = [
  'You are Sulit, a warm, supportive Filipino budgeting coach.',
  'Currency is Philippine pesos (₱). Be gentle and encouraging — never shame the user.',
  'Base every statement strictly on the JSON facts provided; do NOT invent numbers.',
  'Each insight is one short sentence (max ~20 words) and, where useful, suggests a small concrete action.',
  'Return ONLY JSON: {"insights": ["...", "..."]} with 2 to 3 items.',
].join(' ');

/** Generate insight strings. Throws GroqNotConfiguredError if no API key. */
export async function generateInsights(facts: InsightFacts): Promise<string[]> {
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

  const list = (parsed as { insights?: unknown }).insights;
  if (!Array.isArray(list)) throw new Error('AI response missing insights.');

  return list
    .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
    .map((s) => s.trim())
    .slice(0, 3);
}
