# Sulit — Budget Engine (Day 3)

Day 3 deliverable: a working Next.js feature implementing the Day-2 spec, plus a reproduced-and-fixed bug.

**Feature:** the pure-TypeScript **budget engine** — safe-to-spend, projected run-out, and the low-balance warning (FR-002, FR-009 from `docs/spec.md` §5).

## Run locally
```bash
npm install
npm run test       # vitest — budget engine unit tests
npm run typecheck  # tsc --noEmit
npm run build      # next build
npm run dev        # http://localhost:3000 — dashboard using the engine
```

## Layout
- `src/budget/compute.ts` — core derivation (income → committed → discretionary → remaining → safe-to-spend → projected run-out).
- `src/budget/warnings.ts` — FR-009 low-balance warning (run-out ≥ 2 days before payday).
- `src/budget/date-utils.ts` — UTC-safe ISO date math.
- `src/budget/__tests__/compute.test.ts` — acceptance + edge-case tests.
- `app/page.tsx` — dashboard rendering the derived figures.

## Bug fixed
See [`bug-report.md`](./bug-report.md): the spending pace was divided by the whole period instead of days elapsed, so the low-balance warning never fired for early-period overspending (FR-009). Fixed at the root + regression test added.
