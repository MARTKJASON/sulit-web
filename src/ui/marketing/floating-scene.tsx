/**
 * Hero "3D" scene built from CSS-animated glass cards, glossy orbs, and an
 * animated SVG growth chart — floating objects for money, savings, deals,
 * coins, and growth. No WebGL (keeps the bundle small + mobile-smooth).
 */
export function FloatingScene() {
  return (
    <div className="relative mx-auto h-[360px] w-full max-w-md select-none sm:h-[440px]">
      {/* glossy orb */}
      <div className="orb float absolute left-1/2 top-1/2 h-44 w-44 -translate-x-1/2 -translate-y-1/2 sm:h-56 sm:w-56" />

      {/* central growth-chart glass card */}
      <div className="glass card-3d float-slow absolute left-1/2 top-1/2 w-56 -translate-x-1/2 -translate-y-1/2 rounded-3xl p-4">
        <div className="flex items-center justify-between text-xs font-medium text-emerald-800">
          <span>Savings</span>
          <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-emerald-700">+38%</span>
        </div>
        <svg viewBox="0 0 200 90" className="mt-2 w-full">
          <defs>
            <linearGradient id="area" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d="M0 80 L30 66 L60 70 L90 48 L120 52 L150 28 L200 14 L200 90 L0 90 Z" fill="url(#area)" />
          <path
            d="M0 80 L30 66 L60 70 L90 48 L120 52 L150 28 L200 14"
            fill="none"
            stroke="#059669"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <p className="text-lg font-semibold text-emerald-900">₱12,480</p>
      </div>

      {/* floating chips */}
      <FloatChip className="left-0 top-6 float" emoji="💰" label="Saved ₱2,300" />
      <FloatChip className="right-0 top-16 float-delay" emoji="🏷️" label="-45% deal" />
      <FloatChip className="bottom-10 left-2 float-slow" emoji="🪙" label="Best value" />
      <FloatChip className="bottom-4 right-4 float" emoji="🛍️" label="Local seller" />
      <FloatChip className="right-8 top-1/2 float-delay" emoji="📈" label="On track" />
    </div>
  );
}

function FloatChip({ className, emoji, label }: { className: string; emoji: string; label: string }) {
  return (
    <div className={`glass absolute flex items-center gap-2 rounded-2xl px-3 py-2 text-xs font-medium text-emerald-900 ${className}`}>
      <span className="text-base">{emoji}</span>
      {label}
    </div>
  );
}
