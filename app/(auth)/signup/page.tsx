import { AuthShell } from '@/auth/auth-shell';
import { SignupForm } from '@/auth/signup-form';

export default function SignupPage() {
  return (
    <AuthShell>
      <SignupForm />
    </AuthShell>
  );
}
