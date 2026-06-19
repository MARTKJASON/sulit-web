import { AuthShell } from '@/auth/auth-shell';
import { ResetForm } from '@/auth/reset-form';

export default function ResetPasswordPage() {
  return (
    <AuthShell>
      <ResetForm />
    </AuthShell>
  );
}
