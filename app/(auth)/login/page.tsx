import { AuthShell } from '@/auth/auth-shell';
import { LoginForm } from '@/auth/login-form';

export default function LoginPage() {
  return (
    <AuthShell>
      <LoginForm />
    </AuthShell>
  );
}
