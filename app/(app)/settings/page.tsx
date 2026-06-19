/** Settings — account info, language (FR-10.2), and sign out. */
import { requireUser } from '@/auth/guards';
import { signOut } from '@/auth/actions';
import { createClient } from '@/lib/supabase/server';
import { getLang } from '@/i18n';
import { setLang } from '@/i18n/actions';
import { USER_TYPE_LABELS, type UserType } from '@/auth/validation';
import { btn, card, h1, h2, row } from '@/ui/styles';

export default async function SettingsPage(): Promise<React.ReactElement> {
  const user = await requireUser();
  const lang = getLang();
  const supabase = createClient();
  const { data } = await supabase
    .from('profiles')
    .select('full_name, user_type')
    .eq('id', user.id)
    .maybeSingle();
  const profile = data as { full_name: string | null; user_type: string | null } | null;
  const typeLabel = profile?.user_type
    ? (USER_TYPE_LABELS[profile.user_type as UserType] ?? profile.user_type)
    : '—';

  return (
    <div>
      <h1 className={h1}>Settings</h1>

      <h2 className={h2}>Account</h2>
      <dl className={card}>
        <div className={row}><dt className="text-slate-600">Name</dt><dd className="font-medium">{profile?.full_name ?? '—'}</dd></div>
        <div className={row}><dt className="text-slate-600">Email</dt><dd className="font-medium">{user.email}</dd></div>
        <div className={row}><dt className="text-slate-600">User type</dt><dd className="font-medium">{typeLabel}</dd></div>
      </dl>

      <h2 className={h2}>Language</h2>
      <div className={`${card} flex items-center justify-between`}>
        <span className="text-sm text-slate-600">{lang === 'en' ? 'English' : 'Bisaya (Cebuano)'}</span>
        <form action={setLang.bind(null, lang === 'en' ? 'ceb' : 'en')}>
          <button type="submit" className="rounded-lg border border-emerald-600 px-3 py-1.5 text-sm text-emerald-700">
            Switch to {lang === 'en' ? 'Bisaya' : 'English'}
          </button>
        </form>
      </div>

      <h2 className={h2}>Session</h2>
      <form action={signOut}>
        <button type="submit" className={btn}>Sign out</button>
      </form>
    </div>
  );
}
