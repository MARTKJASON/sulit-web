/**
 * Financial health score (pure, deterministic). The NUMBER is computed here
 * from real factors — never invented by the LLM (CLAUDE.md: budget math stays
 * pure & computed). The AI layer only narrates this score and its factors.
 *
 * Five weighted factors → 0–100 overall:
 *   savings rate (25) · debt-to-income (25) · spending habits (20) ·
 *   bill consistency (15) · goal progress (15).
 */

export type HealthStatus = 'Excellent' | 'Good' | 'Fair' | 'Needs attention';

export type HealthFactor = { label: string; score: number; weight: number };

export type HealthScore = {
  score: number; // 0–100
  status: HealthStatus;
  factors: HealthFactor[];
};

export type ScoreFacts = {
  income: number; // period income + extra recorded in range
  expenses: number;
  savings: number; // currently allocated
  debt: number; // currently remaining
  billsPaid: number;
  billsTotal: number;
  goalsProgressPct: number; // average across goals, 0–100
};

const clamp = (n: number): number => Math.max(0, Math.min(100, n));

/** Linear sub-score: `best` value → 100, `worst` value → 0. */
function ramp(value: number, best: number, worst: number): number {
  if (best === worst) return 100;
  return clamp(((value - worst) / (best - worst)) * 100);
}

export function computeHealthScore(f: ScoreFacts): HealthScore {
  const savingsRate = f.income > 0 ? f.savings / f.income : 0;
  const dti = f.income > 0 ? f.debt / f.income : f.debt > 0 ? 1 : 0;
  const spendRatio = f.income > 0 ? f.expenses / f.income : f.expenses > 0 ? 1 : 0;
  const billRate = f.billsTotal > 0 ? f.billsPaid / f.billsTotal : 1; // no bills = nothing overdue

  const factors: HealthFactor[] = [
    { label: 'Savings rate', score: ramp(savingsRate, 0.2, 0), weight: 0.25 },
    { label: 'Debt-to-income', score: ramp(dti, 0, 1), weight: 0.25 },
    { label: 'Spending habits', score: ramp(spendRatio, 0.7, 1), weight: 0.2 },
    { label: 'Bill consistency', score: clamp(billRate * 100), weight: 0.15 },
    { label: 'Goal progress', score: clamp(f.goalsProgressPct), weight: 0.15 },
  ];

  const score = Math.round(factors.reduce((s, x) => s + x.score * x.weight, 0));
  return { score, status: statusFor(score), factors };
}

export function statusFor(score: number): HealthStatus {
  if (score >= 80) return 'Excellent';
  if (score >= 60) return 'Good';
  if (score >= 40) return 'Fair';
  return 'Needs attention';
}
