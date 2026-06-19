/**
 * Mobile slide-in drawer (client) — below lg. Hamburger button opens a
 * left drawer with an overlay; shows icons + labels together (labels NOT
 * hidden on mobile). Closes on navigation, overlay tap, or Escape.
 */
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { NavItem, ProfileData } from './app-sidebar';

export function MobileNav({
  items,
  tagline,
  profile,
  settingsLabel,
  signOutLabel,
  settingsHref,
  signOutAction,
}: {
  items: ReadonlyArray<NavItem>;
  tagline: string;
  profile: ProfileData;
  settingsLabel: string;
  signOutLabel: string;
  settingsHref: string;
  signOutAction: () => Promise<void>;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close on route change.
  useEffect(() => setOpen(false), [pathname]);
  // Close on Escape.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  return (
    <div className="lg:hidden">
      {/* Top bar with menu button */}
      <div className="glass sticky top-0 z-30 mb-2 flex items-center gap-3 rounded-2xl px-3 py-2.5">
        <button
          onClick={() => setOpen(true)}
          aria-label="Open menu"
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600/10 text-emerald-800 transition active:scale-90"
        >
          <Bars />
        </button>
        <span className="text-lg font-bold text-emerald-700">Sulit</span>
        <span className="ml-auto text-xs text-emerald-800/60">{profile.balance} left</span>
      </div>

      {/* Overlay */}
      <div
        onClick={() => setOpen(false)}
        className={`fixed inset-0 z-40 bg-emerald-950/40 backdrop-blur-sm transition-opacity duration-300 ${
          open ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      />

      {/* Drawer */}
      <aside
        className={`glass-dark fixed inset-y-0 left-0 z-50 flex w-72 max-w-[82%] flex-col p-4 text-white transition-transform duration-300 ease-out ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="orb flex h-9 w-9 items-center justify-center rounded-2xl text-lg">₱</span>
            <span>
              <span className="block text-lg font-bold leading-none">Sulit</span>
              <span className="text-[11px] text-emerald-100/70">{tagline}</span>
            </span>
          </div>
          <button onClick={() => setOpen(false)} aria-label="Close menu" className="rounded-lg px-2 py-1 text-emerald-100/80 hover:text-white">
            ✕
          </button>
        </div>

        <nav className="mt-4 flex flex-1 flex-col gap-1 overflow-y-auto">
          {items.map((it) => {
            const active = pathname === it.href;
            return (
              <Link
                key={it.href}
                href={it.href}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition active:scale-[0.98] ${
                  active ? 'bg-white/15 font-semibold' : 'text-emerald-50/85 hover:bg-white/10'
                }`}
              >
                <span className="text-lg">{it.icon}</span>
                <span>
                  <span className="block leading-tight">{it.label}</span>
                  {it.desc && <span className="block text-[10px] text-emerald-100/50">{it.desc}</span>}
                </span>
              </Link>
            );
          })}
        </nav>

        <div className="mt-3 flex items-center gap-2 border-t border-white/10 pt-3">
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-emerald-300 to-emerald-600 text-sm font-bold text-emerald-950">
            {profile.name.slice(0, 1).toUpperCase()}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{profile.name}</p>
            <p className="truncate text-[11px] text-emerald-100/70">Savings {profile.savingsPct}%</p>
          </div>
        </div>
        <div className="mt-2 flex gap-2">
          <Link href={settingsHref} className="flex-1 rounded-lg bg-white/10 py-2 text-center text-xs hover:bg-white/20">
            ⚙ {settingsLabel}
          </Link>
          <form action={signOutAction} className="flex-1">
            <button type="submit" className="w-full rounded-lg bg-white/10 py-2 text-xs hover:bg-white/20">
              🚪 {signOutLabel}
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
}

function Bars() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
      <path d="M3 6h18M3 12h18M3 18h18" />
    </svg>
  );
}
