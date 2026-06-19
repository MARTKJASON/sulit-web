/**
 * Public landing page — glossy green fintech + marketplace hero.
 * Authenticated users can jump to the app; everyone else gets the pitch.
 */
import Link from 'next/link';
import { FloatingScene } from '@/ui/marketing/floating-scene';
import { DealStrip, FeatureGrid, SiteFooter, StatStrip, TopBar } from '@/ui/marketing/sections';

export default function LandingPage(): React.ReactElement {
  return (
    <div className="bg-aurora min-h-screen overflow-hidden">
      <TopBar />

      <section className="mx-auto grid max-w-5xl items-center gap-8 px-4 pt-12 sm:pt-16 lg:grid-cols-2">
        <div className="reveal">
          <span className="glass inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium text-emerald-800">
            🇵🇭 Smart money + best value, in one app
          </span>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight text-emerald-950 sm:text-5xl">
            Spend smarter.{' '}
            <span className="bg-gradient-to-r from-emerald-500 to-emerald-700 bg-clip-text text-transparent">
              Save more.
            </span>{' '}
            Get the best value.
          </h1>
          <p className="mt-4 max-w-md text-lg text-emerald-900/70">
            Sulit helps you track every peso, discover the best deals, compare prices, and make your
            income last — while supporting local sellers.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/signup" className="btn-glossy rounded-xl px-6 py-3 text-sm font-semibold">
              Start saving free
            </Link>
            <Link
              href="/login"
              className="glass rounded-xl px-6 py-3 text-sm font-semibold text-emerald-800 transition hover:-translate-y-0.5"
            >
              I have an account
            </Link>
          </div>
          <div className="mt-6 flex items-center gap-4 text-xs text-emerald-800/70">
            <span>★★★★★ 4.9 rating</span>
            <span>·</span>
            <span>No card required</span>
          </div>
        </div>

        <div className="reveal-2">
          <FloatingScene />
        </div>
      </section>

      <StatStrip />
      <FeatureGrid />
      <DealStrip />

      <section className="mx-auto mt-24 max-w-5xl px-4">
        <div className="glass-dark relative overflow-hidden rounded-3xl p-10 text-center text-white">
          <div className="orb float absolute -right-10 -top-10 h-40 w-40 opacity-50" />
          <h2 className="relative text-2xl font-bold sm:text-3xl">Ready to make every peso sulit?</h2>
          <p className="relative mt-2 text-emerald-100/80">
            Join thousands spending smarter and saving more every month.
          </p>
          <Link
            href="/signup"
            className="btn-glossy relative mt-6 inline-block rounded-xl px-8 py-3 text-sm font-semibold"
          >
            Create your free account
          </Link>
        </div>
      </section>

      <SiteFooter />
    </div>
  );
}
