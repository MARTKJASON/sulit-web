/**
 * Reports — AI-powered financial insights center (FR-011). Filters (weekly →
 * yearly + custom) → KPI summary cards → breakdown pie charts → spending trend.
 * AI insights / health score / recommendations are on-demand (Groq).
 */
import { requireUser } from '@/auth/guards';
import { getReportData } from '@/reports/report-data';
import { parseRange, resolveBounds, boundsLabel } from '@/reports/periods';
import { ReportFilters } from '@/reports/report-filters';
import { ReportAiPanel } from '@/reports/report-ai-panel';
import { PieChart } from '@/ui/pie-chart';
import { KpiCard, type Trend } from '@/ui/kpi-card';
import { todayIso } from '@/lib/date';
import { peso } from '@/lib/format';
import { h1, h2 } from '@/ui/styles';

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: { range?: string; from?: string; to?: string };
}): Promise<React.ReactElement> {
  const user = await requireUser();
  const range = parseRange(searchParams.range);
  const bounds = resolveBounds(range, todayIso(), { from: searchParams.from, to: searchParams.to });
  const data = await getReportData(user.id, bounds);
  const { totals, trends, breakdowns, days } = data;

  // Build a trend chip only where we have a truthful baseline.
  const trendChip = (pct: number | null, lowerIsBetter = false): Trend | undefined => {
    if (pct === null || !Number.isFinite(pct)) return undefined;
    const up = pct >= 0;
    return {
      dir: up ? 'up' : 'down',
      label: `${up ? '+' : ''}${pct.toFixed(0)}% vs prev`,
      good: lowerIsBetter ? !up : up,
    };
  };

  const maxDay = Math.max(1, ...days.map((d) => d.total));

  return (
    <div className="space-y-5">
      <div className="reveal">
        <h1 className={h1}>Reports</h1>
        <p className="mt-1 text-xs text-emerald-800/50">{boundsLabel(bounds)}</p>
      </div>

      <ReportFilters range={range} />

      {/* AI insights center (on-demand) */}
      <div className="reveal">
        <ReportAiPanel range={range} from={searchParams.from} to={searchParams.to} />
      </div>

      {/* KPI summary cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <KpiCard accent="income" title="Total income" value={peso(totals.income)} trend={trendChip(trends.income)} desc="this period" />
        <KpiCard accent="expenses" title="Total expenses" value={peso(totals.expenses)} trend={trendChip(trends.expenses, true)} desc="this period" />
        <KpiCard accent="savings" title="Total savings" value={peso(totals.savings)} desc="allocated" />
        <KpiCard accent="debts" title="Total debt" value={peso(totals.debt)} status={totals.debt > 0 ? 'attention' : 'healthy'} desc="remaining" />
        <KpiCard accent="goals" title="Goals progress" value={`${totals.goalsProgressPct}%`} progress={totals.goalsProgressPct} />
      </div>

      {/* Breakdown pie charts */}
      <div className="grid gap-3 md:grid-cols-2">
        <PieChart title="Expense breakdown" icon="🧾" slices={breakdowns.expenses} />
        <PieChart title="Income breakdown" icon="📈" slices={breakdowns.income} />
        <PieChart title="Savings allocation" icon="🐷" slices={breakdowns.savings} />
        <PieChart title="Debt breakdown" icon="💳" slices={breakdowns.debt} />
      </div>

      {/* Spending over time */}
      {days.length > 0 && (
        <div>
          <h2 className={h2}>Spending over time</h2>
          <div className="glass space-y-1 rounded-2xl p-3">
            {days.map((d) => (
              <div key={d.date} className="flex items-center gap-2 text-xs">
                <span className="w-24 text-slate-400">{d.date}</span>
                <div className="h-3 rounded bg-sky-400" style={{ width: `${(d.total / maxDay) * 100}%` }} />
                <span className="text-slate-500">{peso(d.total)}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
