import { requireUser } from '@/auth/guards';
import { signOut } from '@/auth/actions';
import { getBudgetSnapshot } from '@/budget/queries';
import { createClient } from '@/lib/supabase/server';
import { getDict } from '@/i18n';
import { peso } from '@/lib/format';
import { AppShell } from '@/ui/app-shell';
import type { NavItem, ProfileData } from '@/ui/app-sidebar';

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}): Promise<React.ReactElement> {
  const user = await requireUser();
  const t = getDict().nav;

  // Dashboard-first: daily actions happen on the dashboard via modals; only
  // long-term management + analytics get dedicated pages.
  const items: ReadonlyArray<NavItem> = [
    { href: '/dashboard', label: t.dashboard, icon: '🏠', desc: 'Overview & quick actions' },
    { href: '/goals', label: t.goals, icon: '🎯', desc: 'Financial goals' },
    { href: '/debts', label: t.debts, icon: '💳', desc: 'Debt management' },
    { href: '/reports', label: t.reports, icon: '📊', desc: 'Analytics' },
    { href: '/settings', label: 'Settings', icon: '⚙️', desc: 'Account & preferences' },
  ];

  // Profile-card data: name, current balance, savings progress.
  const supabase = createClient();
  const [{ data: prof }, snapshot, { data: savingsRows }] = await Promise.all([
    supabase.from('profiles').select('full_name').eq('id', user.id).maybeSingle(),
    getBudgetSnapshot(user.id),
    supabase.from('savings').select('allocated_amount, target_amount').eq('user_id', user.id).eq('is_deleted', false),
  ]);

  const rows = (savingsRows ?? []) as Array<{ allocated_amount: number; target_amount: number | null }>;
  const allocated = rows.reduce((s, r) => s + Number(r.allocated_amount ?? 0), 0);
  const target = rows.reduce((s, r) => s + Number(r.target_amount ?? 0), 0);
  const savingsPct = target > 0 ? Math.min(100, Math.round((allocated / target) * 100)) : 0;

  const profile: ProfileData = {
    name: (prof as { full_name: string | null } | null)?.full_name || (user.email?.split('@')[0] ?? 'You'),
    balance: peso(snapshot ? snapshot.summary.remaining : 0),
    savingsPct,
  };

  return (
    <AppShell
      items={items}
      tagline="Spend smarter. Save better."
      profile={profile}
      settingsLabel="Settings"
      signOutLabel={t.signOut}
      settingsHref="/settings"
      signOutAction={signOut}
    >
      {children}
    </AppShell>
  );
}
