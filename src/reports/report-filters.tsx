/**
 * Report filter bar (client). Range tabs + custom date range. Selecting a
 * filter pushes to the URL searchParams; the server page re-renders with fresh
 * data automatically (no manual refresh).
 */
'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useTransition } from 'react';
import { RANGES, type Range } from './periods';

export function ReportFilters({ range }: { range: Range }) {
  const router = useRouter();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const [from, setFrom] = useState(params.get('from') ?? '');
  const [to, setTo] = useState(params.get('to') ?? '');

  const go = (next: string) => start(() => router.push(next));

  const pick = (r: Range) => {
    if (r === 'custom') {
      const qs = new URLSearchParams({ range: 'custom' });
      if (from) qs.set('from', from);
      if (to) qs.set('to', to);
      go(`/reports?${qs.toString()}`);
    } else {
      go(`/reports?range=${r}`);
    }
  };

  return (
    <div className="space-y-2">
      <div className={`flex flex-wrap gap-2 ${pending ? 'opacity-60' : ''}`}>
        {RANGES.map((r) => (
          <button
            key={r.key}
            onClick={() => pick(r.key)}
            className={`rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
              range === r.key ? 'bg-emerald-600 text-white shadow' : 'bg-white/70 text-slate-600 hover:bg-white'
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {range === 'custom' && (
        <div className="flex flex-wrap items-end gap-2">
          <label className="text-xs text-slate-500">
            From
            <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="mt-0.5 block rounded-lg border border-slate-300 px-2 py-1 text-sm" />
          </label>
          <label className="text-xs text-slate-500">
            To
            <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="mt-0.5 block rounded-lg border border-slate-300 px-2 py-1 text-sm" />
          </label>
          <button onClick={() => pick('custom')} className="rounded-lg bg-emerald-600 px-3 py-1.5 text-sm font-medium text-white hover:bg-emerald-700">
            Apply
          </button>
        </div>
      )}
    </div>
  );
}
