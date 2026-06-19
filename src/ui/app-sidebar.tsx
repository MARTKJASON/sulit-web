/**
 * Fixed full-height left sidebar (client) — expandable/collapsible.
 * Attached to the left edge (100vh), glossy green gradient + soft inner shadow.
 * Expanded: logo + text + labels + descriptions. Collapsed: icon-only with
 * hover tooltips. Minimize/expand button animates (chevron rotation) + width.
 */
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export type NavItem = { href: string; label: string; icon: string; desc?: string };
export type ProfileData = { name: string; balance: string; savingsPct: number };

export function Sidebar({
  items,
  collapsed,
  onToggle,
  tagline,
  profile,
  settingsLabel,
  signOutLabel,
  settingsHref,
  signOutAction,
}: {
  items: ReadonlyArray<NavItem>;
  collapsed: boolean;
  onToggle: () => void;
  tagline: string;
  profile: ProfileData;
  settingsLabel: string;
  signOutLabel: string;
  settingsHref: string;
  signOutAction: () => Promise<void>;
}) {
  const pathname = usePathname();
  return (
    <aside
      className={`glass-dark fixed inset-y-0 left-0 z-30 hidden flex-col p-3 text-white transition-[width] duration-300 ease-out lg:flex ${
        collapsed ? 'w-20' : 'w-64'
      }`}
      style={{ boxShadow: 'inset -10px 0 28px rgba(2, 44, 34, 0.35)' }}
    >
      <Link href="/dashboard" className="group flex items-center gap-3 px-1 py-2">
        <span className="orb flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-lg transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
          ₱
        </span>
        {!collapsed && (
          <span className="overflow-hidden whitespace-nowrap">
            <span className="block text-lg font-bold leading-none">Sulit</span>
            <span className="mt-1 block text-[11px] text-emerald-100/70">{tagline}</span>
          </span>
        )}
      </Link>

      <div className="my-3 h-px bg-white/10" />

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
        {items.map((it) => {
          const active = pathname === it.href;
          return (
            <Link
              key={it.href}
              href={it.href}
              title={collapsed ? it.label : undefined}
              className={`group relative flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-all duration-200 ${
                collapsed ? 'justify-center' : ''
              } ${active ? 'bg-white/15 font-semibold shadow-inner' : 'text-emerald-50/80 hover:bg-white/10'}`}
            >
              {active && <span className="absolute left-0 top-1/2 h-7 w-1 -translate-y-1/2 rounded-r bg-emerald-300" />}
              <span className="text-lg transition-transform duration-200 group-hover:scale-125">{it.icon}</span>
              {!collapsed && (
                <span className="min-w-0 whitespace-nowrap">
                  <span className="block leading-tight">{it.label}</span>
                  {it.desc && <span className="block text-[10px] font-normal text-emerald-100/50">{it.desc}</span>}
                </span>
              )}
              {collapsed && (
                <span className="pointer-events-none absolute left-full z-40 ml-3 hidden whitespace-nowrap rounded-lg bg-emerald-900 px-2 py-1 text-xs shadow-lg group-hover:block">
                  {it.label}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      <button
        onClick={onToggle}
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        className="my-2 flex items-center justify-center gap-2 rounded-lg bg-white/10 py-2 text-xs text-emerald-50/80 transition hover:bg-white/20"
      >
        <span className={`inline-block transition-transform duration-300 ${collapsed ? 'rotate-180' : ''}`}>«</span>
        {!collapsed && <span>Collapse</span>}
      </button>

      <div className="border-t border-white/10 pt-3">
        <div className={`flex items-center gap-2 ${collapsed ? 'justify-center' : ''}`}>
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-emerald-300 to-emerald-600 text-sm font-bold text-emerald-950">
            {profile.name.slice(0, 1).toUpperCase()}
          </span>
          {!collapsed && (
            <div className="min-w-0">
              <p className="truncate text-sm font-medium">{profile.name}</p>
              <p className="truncate text-[11px] text-emerald-100/70">{profile.balance} left</p>
            </div>
          )}
        </div>
        {!collapsed && (
          <>
            <div className="mt-2 h-1.5 w-full rounded bg-white/15">
              <div className="h-1.5 rounded bg-emerald-300 transition-all duration-700" style={{ width: `${profile.savingsPct}%` }} />
            </div>
            <p className="mt-1 text-[10px] text-emerald-100/60">Savings {profile.savingsPct}%</p>
          </>
        )}
        <div className={`mt-2 flex gap-1 ${collapsed ? 'flex-col' : ''}`}>
          <Link href={settingsHref} title={settingsLabel} className="flex-1 rounded-lg bg-white/10 py-1 text-center text-[11px] transition hover:bg-white/20">
            {collapsed ? '⚙️' : settingsLabel}
          </Link>
          <form action={signOutAction} className="flex-1">
            <button type="submit" title={signOutLabel} className="w-full rounded-lg bg-white/10 py-1 text-[11px] transition hover:bg-white/20">
              {collapsed ? '🚪' : signOutLabel}
            </button>
          </form>
        </div>
      </div>
    </aside>
  );
}
