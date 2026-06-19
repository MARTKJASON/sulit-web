/** Reusable landing-page sections for the Sulit marketing homepage. */
import Link from 'next/link';
import { StatCounter } from './stat-counter';

export function TopBar() {
  return (
    <header className="sticky top-0 z-20">
      <div className="glass mx-auto mt-3 flex max-w-5xl items-center justify-between rounded-2xl px-4 py-2.5 sm:px-6">
        <span className="text-lg font-bold tracking-tight text-emerald-700">Sulit</span>
        <div className="flex items-center gap-2 text-sm">
          <Link href="/login" className="rounded-lg px-3 py-1.5 font-medium text-emerald-800 hover:bg-emerald-50">
            Log in
          </Link>
          <Link href="/signup" className="btn-glossy rounded-lg px-4 py-1.5 font-semibold">
            Get started
          </Link>
        </div>
      </div>
    </header>
  );
}

const FEATURES: ReadonlyArray<{ icon: string; title: string; desc: string }> = [
  { icon: '📊', title: 'Track expenses', desc: 'Log spending and see safe-to-spend per day, instantly.' },
  { icon: '🏷️', title: 'Discover deals', desc: 'Curated discounts so your money stretches further.' },
  { icon: '⚖️', title: 'Compare prices', desc: 'Find the best value before you buy — no overpaying.' },
  { icon: '🐷', title: 'Save more', desc: 'Goals and budgets that quietly grow your savings.' },
  { icon: '🛍️', title: 'Support local', desc: 'Buy from nearby sellers and local businesses.' },
  { icon: '💡', title: 'Smart insights', desc: 'Gentle nudges before you run short of cash.' },
];

export function FeatureGrid() {
  return (
    <section className="mx-auto mt-24 max-w-5xl px-4">
      <h2 className="text-center text-2xl font-bold text-emerald-900 sm:text-3xl">
        Everything you need to make it <span className="text-emerald-600">sulit</span>
      </h2>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
          <div key={f.title} className="glass card-3d rounded-3xl p-5">
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-300 to-emerald-600 text-2xl shadow-inner">
              {f.icon}
            </div>
            <h3 className="mt-4 font-semibold text-emerald-900">{f.title}</h3>
            <p className="mt-1 text-sm text-emerald-800/70">{f.desc}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function StatStrip() {
  return (
    <section className="mx-auto mt-20 max-w-5xl px-4">
      <div className="glass-dark grid grid-cols-2 gap-6 rounded-3xl p-8 text-white sm:grid-cols-4">
        <Stat value={2.4} suffix="M" prefix="₱" decimals={1} label="Saved by users" />
        <Stat value={120} suffix="K+" label="Smart shoppers" />
        <Stat value={38} suffix="%" label="Avg. monthly savings" />
        <Stat value={5} suffix="K+" label="Local sellers" />
      </div>
    </section>
  );
}

function Stat({ value, prefix, suffix, label, decimals }: {
  value: number; prefix?: string; suffix?: string; label: string; decimals?: number;
}) {
  return (
    <div className="text-center">
      <p className="text-3xl font-extrabold sm:text-4xl">
        <StatCounter value={value} prefix={prefix} suffix={suffix} decimals={decimals} />
      </p>
      <p className="mt-1 text-sm text-emerald-100/80">{label}</p>
    </div>
  );
}

const DEALS: ReadonlyArray<{ emoji: string; name: string; was: string; now: string; off: string }> = [
  { emoji: '🍚', name: 'Rice 25kg — Aling Nena', was: '₱1,450', now: '₱1,180', off: '-19%' },
  { emoji: '🔌', name: 'Power strip — TechBarya', was: '₱599', now: '₱329', off: '-45%' },
  { emoji: '☕', name: 'Local kapeng barako 1kg', was: '₱520', now: '₱399', off: '-23%' },
];

export function DealStrip() {
  return (
    <section className="mx-auto mt-24 max-w-5xl px-4">
      <h2 className="text-2xl font-bold text-emerald-900 sm:text-3xl">Today&apos;s best value</h2>
      <p className="mt-1 text-emerald-800/70">Hand-picked deals from local sellers near you.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {DEALS.map((d) => (
          <div key={d.name} className="glass card-3d rounded-3xl p-5">
            <div className="flex items-center justify-between">
              <span className="text-3xl">{d.emoji}</span>
              <span className="rounded-full bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white">{d.off}</span>
            </div>
            <h3 className="mt-3 text-sm font-semibold text-emerald-900">{d.name}</h3>
            <p className="mt-1 text-sm">
              <span className="text-slate-400 line-through">{d.was}</span>{' '}
              <span className="font-bold text-emerald-700">{d.now}</span>
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function SiteFooter() {
  return (
    <footer className="mx-auto mt-24 max-w-5xl px-4 pb-10 text-center text-sm text-emerald-800/60">
      <p className="font-semibold text-emerald-700">Sulit</p>
      <p className="mt-1">Spend smarter. Save more. Get the best value.</p>
      <p className="mt-3 text-xs">© 2026 Sulit · Made for the Filipino budget.</p>
    </footer>
  );
}
