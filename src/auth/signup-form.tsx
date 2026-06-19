/** Premium signup card (client). Name, email, password+confirm, type, terms. */
'use client';

import Link from 'next/link';
import { useFormState, useFormStatus } from 'react-dom';
import { signUp, type AuthState } from './actions';
import { SocialRow } from './social-row';
import { USER_TYPES, USER_TYPE_LABELS } from './validation';

const field =
  'mt-1 w-full rounded-xl border border-white/60 bg-white/80 px-3 py-2.5 text-sm shadow-inner outline-none transition focus:ring-2 focus:ring-emerald-400';

function SubmitBtn() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" disabled={pending} className="btn-glossy w-full rounded-xl py-2.5 text-sm font-semibold disabled:opacity-60">
      {pending ? '…' : 'Create account'}
    </button>
  );
}

export function SignupForm(): React.ReactElement {
  const [state, action] = useFormState<AuthState, FormData>(signUp, { error: null });
  return (
    <div className="glass rounded-3xl p-6 sm:p-8">
      <div className="mb-4 text-2xl font-bold text-emerald-700 lg:hidden">Sulit</div>
      <h1 className="text-2xl font-bold text-emerald-950">Create your account</h1>
      <p className="mt-1 text-sm text-emerald-900/60">Start spending smarter in minutes.</p>

      <form action={action} className="mt-6 space-y-4">
        <label className="block text-sm text-emerald-900/80">
          Full name
          <input name="fullName" type="text" required autoComplete="name" className={field} />
        </label>
        <label className="block text-sm text-emerald-900/80">
          Email
          <input name="email" type="email" required autoComplete="email" className={field} />
        </label>
        <div className="flex gap-3">
          <label className="block flex-1 text-sm text-emerald-900/80">
            Password
            <input name="password" type="password" required minLength={8} autoComplete="new-password" className={field} />
          </label>
          <label className="block flex-1 text-sm text-emerald-900/80">
            Confirm
            <input name="confirm" type="password" required minLength={8} autoComplete="new-password" className={field} />
          </label>
        </div>
        <label className="block text-sm text-emerald-900/80">
          I am a…
          <select name="userType" required defaultValue="" className={field}>
            <option value="" disabled>Select user type</option>
            {USER_TYPES.map((u) => (
              <option key={u} value={u}>{USER_TYPE_LABELS[u]}</option>
            ))}
          </select>
        </label>
        <label className="flex items-start gap-2 text-xs text-emerald-900/70">
          <input type="checkbox" name="terms" required className="mt-0.5 accent-emerald-600" />
          I agree to the Terms of Service and Privacy Policy.
        </label>

        {state.error && <p className="rounded-lg bg-rose-100 p-2 text-sm text-rose-800">{state.error}</p>}
        {state.notice && <p className="rounded-lg bg-emerald-100 p-2 text-sm text-emerald-800">{state.notice}</p>}
        <SubmitBtn />
      </form>

      <SocialRow />

      <p className="mt-6 text-center text-sm text-emerald-900/70">
        Already have an account?{' '}
        <Link href="/login" className="font-semibold text-emerald-700 hover:underline">
          Log in
        </Link>
      </p>
    </div>
  );
}
