/**
 * AI insights card (client). On-demand: the user taps "Get insights" and we call
 * the server action (Groq under the hood). Kept on-demand so we don't spend
 * tokens on every dashboard render. Shows loading, gentle errors, and results.
 */
'use client';

import { useState, useTransition } from 'react';
import { getSpendingInsights } from '@/ai/actions';

export function InsightsCard() {
  const [insights, setInsights] = useState<string[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();

  const run = () =>
    start(async () => {
      setError(null);
      const res = await getSpendingInsights();
      if (res.ok) {
        setInsights(res.insights);
      } else {
        setInsights(null);
        setError(res.error);
      }
    });

  return (
    <div className="glass rounded-3xl p-5">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-semibold text-emerald-900">
          <span aria-hidden>✨</span> AI insights
        </h2>
        <button
          onClick={run}
          disabled={pending}
          className="rounded-full bg-emerald-600 px-4 py-1.5 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:opacity-60"
        >
          {pending ? 'Thinking…' : insights ? 'Refresh' : 'Get insights'}
        </button>
      </div>

      {!insights && !error && !pending && (
        <p className="mt-3 text-sm text-emerald-800/60">
          Get gentle, personalized notes on your spending pace this period.
        </p>
      )}

      {pending && (
        <div className="mt-3 space-y-2">
          <div className="h-3 w-3/4 animate-pulse rounded bg-emerald-900/10" />
          <div className="h-3 w-2/3 animate-pulse rounded bg-emerald-900/10" />
        </div>
      )}

      {error && !pending && <p className="mt-3 text-sm text-amber-700">{error}</p>}

      {insights && !pending && (
        <ul className="mt-3 space-y-2">
          {insights.map((text, i) => (
            <li key={i} className="flex gap-2 text-sm text-emerald-900">
              <span aria-hidden className="text-emerald-500">•</span>
              <span>{text}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
