/** Forgot-password request card (client). Sends a Supabase reset email. */
'use client';

import Link from 'next/link';
import { useFormState, useFormStatus } from 'react-dom';
import { requestPasswordReset, type AuthState } from './actions';

const field =
  'mt-1 w-full rounded-xl border border-white/60 bg-white/80 px-3 py-2.5 text-sm shadow-inner outline-none transition focus:ring-2 focus:ring-emerald-400';

function SubmitBtn() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-glossy w-full rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60">
      {pending ? '…' : 'Send reset link'}
    </button>
  );
}

export function ResetForm(): React.ReactElement {
  const [state, action] = useFormState<AuthState, FormData>(requestPasswordReset, { error: null });
  return (
    <div className="glass rounded-3xl p-6 sm:p-8">
      <div className="mb-4 text-2xl font-bold text-emerald-700 lg:hidden">Sulit</div>
      <h1 className="text-2xl font-bold text-emerald-950">Reset your password</h1>
      <p className="mt-1 text-sm text-emerald-900/60">We&apos;ll email you a secure reset link.</p>

      <form action={action} className="mt-6 space-y-4">
        <label className="block text-sm text-emerald-900/80">
          Email
          <input name="email" type="email" required autoComplete="email" className={field} />
        </label>
        {state.error && <p className="rounded-lg bg-rose-100 p-2 text-sm text-rose-800">{state.error}</p>}
        {state.notice && <p className="rounded-lg bg-emerald-100 p-2 text-sm text-emerald-800">{state.notice}</p>}
        <SubmitBtn />
      </form>

      <p className="mt-6 text-center text-sm text-emerald-900/70">
        <Link href="/login" className="font-semibold text-emerald-700 hover:underline">
          Back to log in
        </Link>
      </p>
    </div>
  );
}
