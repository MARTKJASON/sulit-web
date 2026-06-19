/**
 * Dependency-free SVG donut chart + legend. Server-renderable (no client JS).
 * Slices are drawn as stacked stroked circle arcs via stroke-dasharray, which
 * is crisp at any size and needs no charting library. Matches the glossy theme.
 */
import { peso } from '@/lib/format';

export type PieSlice = { name: string; total: number; share: number };

// Distinct, theme-friendly palette; cycles if there are more slices than colors.
const PALETTE = ['#10b981', '#0ea5e9', '#f59e0b', '#ef4444', '#8b5cf6', '#14b8a6', '#ec4899', '#64748b'];

const R = 42;
const C = 2 * Math.PI * R;

export function PieChart({
  title,
  icon,
  slices,
}: {
  title: string;
  icon: string;
  slices: ReadonlyArray<PieSlice>;
}) {
  const total = slices.reduce((s, x) => s + x.total, 0);

  return (
    <div className="glass rounded-3xl p-5">
      <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-emerald-900">
        <span aria-hidden>{icon}</span> {title}
      </h3>

      {total <= 0 ? (
        <p className="py-6 text-center text-sm text-emerald-800/40">No data in this range.</p>
      ) : (
        <div className="flex items-center gap-4">
          <Donut slices={slices} total={total} />
          <ul className="min-w-0 flex-1 space-y-1.5">
            {slices.map((s, i) => (
              <li key={s.name} className="flex items-center gap-2 text-xs">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} />
                <span className="min-w-0 flex-1 truncate text-slate-700">{s.name}</span>
                <span className="shrink-0 font-medium text-slate-900">{s.share.toFixed(0)}%</span>
                <span className="shrink-0 text-slate-400">{peso(s.total)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

function Donut({ slices, total }: { slices: ReadonlyArray<PieSlice>; total: number }) {
  let acc = 0; // cumulative fraction consumed so far
  return (
    <div className="relative h-28 w-28 shrink-0">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle cx="50" cy="50" r={R} fill="none" stroke="rgba(16,185,129,0.10)" strokeWidth="14" />
        {slices.map((s, i) => {
          const frac = s.total / total;
          const dash = frac * C;
          const offset = -acc * C;
          acc += frac;
          return (
            <circle
              key={s.name}
              cx="50"
              cy="50"
              r={R}
              fill="none"
              stroke={PALETTE[i % PALETTE.length]}
              strokeWidth="14"
              strokeDasharray={`${dash} ${C - dash}`}
              strokeDashoffset={offset}
            />
          );
        })}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[11px] font-bold text-emerald-900">{peso(total)}</span>
        <span className="text-[9px] text-slate-400">total</span>
      </div>
    </div>
  );
}
