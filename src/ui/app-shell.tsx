/**
 * App shell (client) — fixed left sidebar (desktop) + slide-in drawer (mobile).
 * Owns the collapse state (persisted), and animates the main content offset to
 * match the sidebar width (ml-64 expanded ↔ ml-20 collapsed).
 */
'use client';

import { useEffect, useState } from 'react';
import { Sidebar, type NavItem, type ProfileData } from './app-sidebar';
import { MobileNav } from './app-mobile-nav';
import { ToastProvider } from './toast';
import { ConfirmProvider } from './confirm';

export function AppShell({
  items,
  tagline,
  profile,
  settingsLabel,
  signOutLabel,
  settingsHref,
  signOutAction,
  children,
}: {
  items: ReadonlyArray<NavItem>;
  tagline: string;
  profile: ProfileData;
  settingsLabel: string;
  signOutLabel: string;
  settingsHref: string;
  signOutAction: () => Promise<void>;
  children: React.ReactNode;
}) {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    setCollapsed(localStorage.getItem('sulit:sidebar') === 'collapsed');
  }, []);

  const toggle = () =>
    setCollapsed((c) => {
      const next = !c;
      localStorage.setItem('sulit:sidebar', next ? 'collapsed' : 'open');
      return next;
    });

  const navProps = {
    items,
    tagline,
    profile,
    settingsLabel,
    signOutLabel,
    settingsHref,
    signOutAction,
  };

  return (
    <ToastProvider>
      <ConfirmProvider>
        <div className="bg-aurora min-h-screen">
          <Sidebar collapsed={collapsed} onToggle={toggle} {...navProps} />
          <main className={`pb-6 transition-[margin] duration-300 ease-out ${collapsed ? 'lg:ml-20' : 'lg:ml-64'}`}>
            <div className="mx-auto max-w-3xl p-4">
              <MobileNav {...navProps} />
              {children}
            </div>
          </main>
        </div>
      </ConfirmProvider>
    </ToastProvider>
  );
}
