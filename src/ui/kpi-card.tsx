/**
 * Color-coded KPI card. Each financial category has a consistent accent + a
 * soft gradient background (green stays primary). Glossy highlight, gradient
 * icon chip, accent value, optional colored progress bar, status dot, trend
 * arrow. Hover glow on desktop + tap feedback on mobile. Server component.
 */
import Link from 'next/link';

export type AccentKey =
  | 'balance' | 'income' | 'expenses' | 'bills' | 'savings' | 'debts' | 'goals' | 'reports';

type Accent = { icon: string; chip: string; bg: string; text: string; bar: string; glow: string };

// Literal class strings so Tailwind keeps them in the build.
const ACCENTS: Record<AccentKey, Accent> = {
  balance: { icon: '💰', chip: 'from-emerald-400 to-emerald-600', bg: 'from-emerald-200 to-emerald-300', text: 'text-emerald-900', bar: 'bg-emerald-600', glow: 'hover:shadow-emerald-500/50' },
  income: { icon: '📈', chip: 'from-green-400 to-green-600', bg: 'from-green-200 to-lime-300', text: 'text-green-900', bar: 'bg-green-600', glow: 'hover:shadow-green-500/50' },
  expenses: { icon: '🧾', chip: 'from-rose-400 to-rose-600', bg: 'from-rose-200 to-rose-300', text: 'text-rose-900', bar: 'bg-rose-600', glow: 'hover:shadow-rose-500/50' },
  bills: { icon: '📅', chip: 'from-amber-400 to-orange-500', bg: 'from-amber-200 to-orange-300', text: 'text-amber-900', bar: 'bg-amber-600', glow: 'hover:shadow-amber-500/50' },
  savings: { icon: '🐷', chip: 'from-teal-400 to-teal-600', bg: 'from-teal-200 to-teal-300', text: 'text-teal-900', bar: 'bg-teal-600', glow: 'hover:shadow-teal-500/50' },
  debts: { icon: '💳', chip: 'from-red-500 to-rose-700', bg: 'from-red-200 to-rose-300', text: 'text-red-900', bar: 'bg-red-600', glow: 'hover:shadow-red-500/50' },
  goals: { icon: '🎯', chip: 'from-indigo-400 to-purple-600', bg: 'from-indigo-200 to-purple-300', text: 'text-indigo-900', bar: 'bg-indigo-600', glow: 'hover:shadow-indigo-500/50' },
  reports: { icon: '📊', chip: 'from-sky-400 to-blue-600', bg: 'from-sky-200 to-blue-300', text: 'text-blue-900', bar: 'bg-blue-600', glow: 'hover:shadow-blue-500/50' },
};

export type Status = 'healthy' | 'attention' | 'critical';
const STATUS_DOT: Record<Status, string> = {
  healthy: 'bg-emerald-500',
  attention: 'bg-amber-500',
  critical: 'bg-red-500',
};

export type Trend = { dir: 'up' | 'down'; label: string; good: boolean };

export function KpiCard({
  accent,
  title,
  value,
  desc,
  href,
  status,
  trend,
  progress,
}: {
  accent: AccentKey;
  title: string;
  value: string;
  desc?: string;
  href?: string;
  status?: Status;
  trend?: Trend;
  progress?: number; // 0–100
}) {
  const a = ACCENTS[accent];
  const inner = (
    <>
      {/* glossy highlight */}
      <span className="pointer-events-none absolute -right-6 -top-8 h-20 w-24 rounded-full bg-white/40 blur-2xl" />
      <div className="relative flex items-start justify-between">
        <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${a.chip} text-lg shadow-md ring-1 ring-white/50`}>
          {a.icon}
        </span>
        {status && (
          <span className={`mt-1 h-2.5 w-2.5 rounded-full ${STATUS_DOT[status]} ${status === 'critical' ? 'animate-pulse' : ''} ring-2 ring-white/70`} />
        )}
      </div>
      <p className="relative mt-3 text-xs font-semibold text-slate-700">{title}</p>
      <p className={`relative text-xl font-extrabold ${a.text}`}>{value}</p>
      {trend && (
        <p className={`relative mt-0.5 text-[11px] font-semibold ${trend.good ? 'text-emerald-600' : 'text-rose-600'}`}>
          {trend.dir === 'up' ? '▲' : '▼'} {trend.label}
        </p>
      )}
      {typeof progress === 'number' && (
        <div className="relative mt-2 h-1.5 w-full rounded bg-black/10">
          <div className={`h-1.5 rounded ${a.bar} transition-all duration-700`} style={{ width: `${Math.min(100, Math.max(0, progress))}%` }} />
        </div>
      )}
      {desc && !trend && <p className="relative mt-0.5 text-[11px] text-slate-600">{desc}</p>}
    </>
  );

  const cls = `card-3d relative block overflow-hidden rounded-2xl border border-white/70 bg-gradient-to-br ${a.bg} p-4 shadow-sm transition-shadow duration-200 hover:shadow-xl ${a.glow} active:scale-[0.97]`;
  return href ? (
    <Link href={href} className={cls}>{inner}</Link>
  ) : (
    <div className={cls}>{inner}</div>
  );
}
