/**
 * AI analysis panel (client). On-demand: the user taps "Analyze my finances"
 * and we call the server action for the current range. Renders a financial
 * health score gauge, AI insights, and smart recommendations. Tokens are only
 * spent when requested.
 */
'use client';

import { useState, useTransition } from 'react';
import { getReportAnalysis, type ReportAnalysis } from '@/ai/actions';
import type { Range } from './periods';

const STATUS_STYLE: Record<string, { ring: string; text: string; dot: string }> = {
  Excellent: { ring: 'text-emerald-500', text: 'text-emerald-700', dot: '🟢' },
  Good: { ring: 'text-lime-500', text: 'text-lime-700', dot: '🟢' },
  Fair: { ring: 'text-amber-500', text: 'text-amber-700', dot: '🟡' },
  'Needs attention': { ring: 'text-rose-500', text: 'text-rose-700', dot: '🔴' },
};

export function ReportAiPanel({ range, from, to }: { range: Range; from?: string; to?: string }) {
  const [analysis, setAnalysis] = useState<ReportAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const run = () =>
    start(async () => {
      setError(null);
      const res = await getReportAnalysis({ range, from, to });
      if (res.ok) setAnalysis(res.analysis);
      else {
        setAnalysis(null);
        setError(res.error);
      }
    });

  return (
    <div className="glass-dark relative overflow-hidden rounded-3xl p-6 text-white">
      <div className="orb float absolute -right-10 -top-12 h-40 w-40 opacity-30" />
      <div className="relative flex items-center justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold">✨ AI Financial Insights</h2>
          <p className="text-sm text-emerald-100/70">Your personal advisor reviews this period.</p>
        </div>
        <button
          onClick={run}
          disabled={pending}
          className="shrink-0 rounded-full bg-white px-4 py-2 text-sm font-semibold text-emerald-700 shadow transition hover:bg-emerald-50 disabled:opacity-60"
        >
          {pending ? 'Analyzing…' : analysis ? 'Refresh' : 'Analyze my finances'}
        </button>
      </div>

      {error && !pending && <p className="relative mt-4 text-sm text-amber-200">{error}</p>}

      {pending && (
        <div className="relative mt-4 space-y-2">
          <div className="h-3 w-2/3 animate-pulse rounded bg-white/20" />
          <div className="h-3 w-1/2 animate-pulse rounded bg-white/20" />
        </div>
      )}

      {analysis && !pending && (
        <div className="relative mt-5 grid gap-5 lg:grid-cols-[auto,1fr]">
          <ScoreGauge analysis={analysis} />
          <div className="space-y-4">
            <Section title="💡 Insights" items={analysis.insights} empty="No insights returned." />
            <Section title="🎯 Smart recommendations" items={analysis.recommendations} empty="No recommendations returned." />
            {analysis.aiError && <p className="text-xs text-amber-200">{analysis.aiError}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

function ScoreGauge({ analysis }: { analysis: ReportAnalysis }) {
  const { score, status, factors } = analysis.health;
  const style = STATUS_STYLE[status] ?? STATUS_STYLE.Fair;
  const R = 42;
  const C = 2 * Math.PI * R;
  const offset = C * (1 - score / 100);

  return (
    <div className="flex flex-col items-center rounded-2xl bg-white/10 p-4">
      <div className="relative h-32 w-32">
        <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
          <circle cx="50" cy="50" r={R} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="9" />
          <circle cx="50" cy="50" r={R} fill="none" className={style.ring} stroke="currentColor" strokeWidth="9" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={offset} />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-extrabold">{score}</span>
          <span className="text-[10px] text-emerald-100/70">/ 100</span>
        </div>
      </div>
      <p className="mt-2 text-sm font-semibold">{style.dot} {status}</p>
      <ul className="mt-3 w-40 space-y-1.5">
        {factors.map((f) => (
          <li key={f.label} className="text-[11px]">
            <div className="flex justify-between text-emerald-100/80">
              <span>{f.label}</span>
              <span>{Math.round(f.score)}</span>
            </div>
            <div className="mt-0.5 h-1 w-full rounded bg-white/15">
              <div className="h-1 rounded bg-emerald-300" style={{ width: `${f.score}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Section({ title, items, empty }: { title: string; items: string[]; empty: string }) {
  return (
    <div>
      <h3 className="text-sm font-semibold text-emerald-50">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-1 text-xs text-emerald-100/50">{empty}</p>
      ) : (
        <ul className="mt-1.5 space-y-1.5">
          {items.map((text, i) => (
            <li key={i} className="flex gap-2 text-sm text-emerald-50/90">
              <span aria-hidden className="text-emerald-300">•</span>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
