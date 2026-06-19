/**
 * Goal analysis (FR-012): required savings rate from target amount + date,
 * progress, and projected status. Pure + unit-tested; independent of
 * safe-to-spend (FR-12.4).
 */
import { diffDays } from '@/budget/date-utils';

export type GoalInput = {
  targetAmount: number;
  targetDate: string; // ISO 'YYYY-MM-DD'
  saved: number;
};

export type GoalStatus = 'reached' | 'on_track' | 'behind';

export type GoalAnalysis = {
  saved: number;
  remaining: number;
  progressPct: number;
  daysToTarget: number;
  requiredPerDay: number;
  requiredPerWeek: number;
  requiredPerMonth: number;
  status: GoalStatus;
};

export function analyzeGoal(g: GoalInput, today: string): GoalAnalysis {
  const remaining = Math.max(g.targetAmount - g.saved, 0);
  const daysToTarget = Math.max(diffDays(today, g.targetDate), 1);
  const requiredPerDay = remaining / daysToTarget;
  const progressPct = g.targetAmount > 0 ? Math.min(100, (g.saved / g.targetAmount) * 100) : 0;

  const status: GoalStatus =
    remaining <= 0 ? 'reached' : today > g.targetDate ? 'behind' : 'on_track';

  return {
    saved: g.saved,
    remaining,
    progressPct,
    daysToTarget,
    requiredPerDay,
    requiredPerWeek: requiredPerDay * 7,
    requiredPerMonth: requiredPerDay * 30,
    status,
  };
}
