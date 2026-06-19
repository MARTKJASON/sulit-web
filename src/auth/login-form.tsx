/** Premium login card (client). Email/password + remember + forgot + social. */
'use client';

import Link from 'next/link';
import { useFormState, useFormStatus } from 'react-dom';
import { signIn, type AuthState } from './actions';
import { SocialRow } from './social-row';

const field =
  'mt-1 w-full rounded-xl border border-white/60 bg-white/80 px-3 py-2.5 text-sm shadow-inner outline-none transition focus:ring-2 focus:ring-emerald-400';

function SubmitBtn() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-glossy w-full rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60">
      {pending ? '…' : 'Log in'}
    </button>
  );
}

export function LoginForm(): React.ReactElement {
  const [state, action] = useFormState<AuthState, FormData>(signIn, { error: null });
  return (
    <div className="glass rounded-3xl p-6 sm:p-8">
      <div className="mb-4 text-2xl font-bold text-emerald-700 lg:hidden">Sulit</div>
      <h1 className="text-2xl font-bold text-emerald-950">Welcome back</h1>
      <p className="mt-1 text-sm text-emerald-900/60">Log in to keep your budget on track.</p>

      <form action={action} className="mt-6 space-y-4">
        <label className="block text-sm text-emerald-900/80">
          Email
          <input name="email" type="email" required autoComplete="email" className={field} />
        </label>
        <label className="block text-sm text-emerald-900/80">
          Password
          <input name="password" type="password" required minLength={8} autoComplete="current-password" className={field} />
        </label>
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-emerald-900/70">
            <input type="checkbox" name="remember" defaultChecked className="accent-emerald-600" />
            Remember me
          </label>
          <Link href="/reset-password" className="font-medium text-emerald-700 hover:underline">
            Forgot password?
          </Link>
        </div>
        {state.error && <p className="rounded-lg bg-rose-100 p-2 text-sm text-rose-800">{state.error}</p>}
        <SubmitBtn />
      </form>

      <SocialRow />

      <p className="mt-6 text-center text-sm text-emerald-900/70">
        Don&apos;t have an account?{' '}
        <Link href="/signup" className="font-semibold text-emerald-700 hover:underline">
          Create one
        </Link>
      </p>
    </div>
  );
}
