/**
 * Split-screen auth layout: glossy branding + floating scene on the left
 * (desktop), glass card slot on the right. Responsive — left panel hides on
 * mobile and the card centers full-width.
 */
import Link from 'next/link';
import { FloatingScene } from '@/ui/marketing/floating-scene';

export function AuthShell({ children }: { children: React.ReactNode }): React.ReactElement {
  return (
    <div className="bg-aurora min-h-screen lg:grid lg:grid-cols-2">
      <aside className="relative hidden flex-col justify-center overflow-hidden p-12 lg:flex">
        <Link href="/" className="text-2xl font-bold tracking-tight text-emerald-700">
          Sulit
        </Link>
        <h2 className="mt-8 max-w-sm text-4xl font-extrabold leading-tight text-emerald-950">
          Spend smarter.{' '}
          <span className="bg-gradient-to-r from-emerald-500 to-emerald-700 bg-clip-text text-transparent">
            Save more.
          </span>{' '}
          Get the best value.
        </h2>
        <p className="mt-3 max-w-sm text-emerald-900/60">
          Track expenses, discover the best deals, and make your income last — all in one app.
        </p>
        <div className="mt-6">
          <FloatingScene />
        </div>
      </aside>

      <div className="flex min-h-screen items-center justify-center p-5 lg:min-h-0">
        <div className="reveal w-full max-w-md">{children}</div>
      </div>
    </div>
  );
}
