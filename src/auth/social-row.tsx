/**
 * Presentational social-login row. Buttons are disabled — no OAuth provider is
 * configured yet, so we don't fake a working flow. Wire to
 * supabase.auth.signInWithOAuth once providers are enabled in Supabase.
 */
export function SocialRow(): React.ReactElement {
  return (
    <>
      <div className="my-5 flex items-center gap-3 text-xs text-emerald-900/40">
        <span className="h-px flex-1 bg-emerald-900/10" />
        or continue with
        <span className="h-px flex-1 bg-emerald-900/10" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <SocialBtn label="Google" icon="🟢" />
        <SocialBtn label="Facebook" icon="🔵" />
      </div>
    </>
  );
}

function SocialBtn({ label, icon }: { label: string; icon: string }): React.ReactElement {
  return (
    <button
      type="button"
      disabled
      title="Social login coming soon"
      className="flex cursor-not-allowed items-center justify-center gap-2 rounded-xl border border-white/60 bg-white/70 py-2.5 text-sm font-medium text-emerald-900/60"
    >
      <span>{icon}</span>
      {label}
    </button>
  );
}
