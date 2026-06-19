# Sulit Web — Code Standards

Web version of the Sulit expense-tracking app. Conventions for keeping code consistent across the project. Principles: **YAGNI · KISS · DRY**.

Stack: **Next.js (App Router)** for both FE and BE · **TypeScript** · **Supabase** (Postgres DB + Auth + Row Level Security) · `@supabase/ssr` for auth · Tailwind CSS · i18next (EN + Cebuano).

This is the web port of the Sulit React Native / Expo mobile app. Feature parity with the mobile app (expense capture, budgets, recap, tips) is the goal, plus **signup/login authentication** (the mobile app was offline-only with no auth).

---

## Domain & Features

Sulit helps a user stretch a fixed income across a chosen period ("make it sulit"). Core model:

- **Income & budget period.** User manually enters their **salary / allowance** and picks **how long it must last** (the budget period — e.g. until next payday, X days/weeks). The system spreads the income across that period and derives a **daily/period safe-to-spend** figure.
- **Records.** User logs:
  - **Expenses** — day-to-day spending against the budget.
  - **Bills** — recurring/scheduled obligations (rent, utilities, subscriptions).
  - **Savings** — money set aside (reduces spendable, tracked as a goal).
  - **Debts** — amounts owed and repayments.
- **Extra income.** Side hustles and external allowances are **manually recorded** as additional income, which increases the available budget for the period.
- **Low-balance warnings.** The system monitors remaining funds vs. days left in the period and **notifies/warns** when the pace of spending means the user likely **won't reach the next salary** (e.g. projected run-out before period end). Warnings are gentle and actionable (matches the app's supportive tone).

Derived figures (safe-to-spend, projected run-out date, savings progress, debt remaining) are **computed on the server from the records** — never stored as a duplicate source of truth. Keep the budget math as pure, unit-testable TypeScript.

> Notification channel (in-app banner vs. email vs. push) is **not yet decided** — confirm with the user before implementing. Start with in-app warnings; treat email/push as a later enhancement.

## Architecture
- **Next.js App Router** (`app/`). Server Components by default; add `'use client'` only when a component needs state, effects, or browser APIs.
- **Backend = Next.js.** Use Server Actions and Route Handlers (`app/api/.../route.ts`) for mutations and server logic. No separate backend service.
- **DB & Auth = Supabase.** All persistence in Supabase Postgres. Auth via Supabase Auth (email/password signup + login). Never bypass RLS — every table that holds user data has Row Level Security keyed to `auth.uid()`.
- Data fetching in Server Components / Server Actions via the server Supabase client. Client-side reads only when interactivity requires it.

## File & folder conventions
- **File names:** `kebab-case` for all `.ts` / `.tsx` (e.g. `expense-form.tsx`, `tip-engine.ts`). Exception: App Router special files follow framework conventions (`page.tsx`, `layout.tsx`, `route.ts`, `loading.tsx`, `error.tsx`).
- **Routes live in `app/`** (file-based routing). **Reusable logic lives in `src/`** (or `lib/`) — pages/components stay thin and import logic from there.
- **Folders:** feature/concern-based (`src/db/`, `src/auth/`, `src/i18n/`, `src/budget/`, `src/tips/`, `src/capture/`).
- **File size:** keep under ~200 lines. Split large files into focused modules/components.
- **Path alias:** import internal modules via `@/` (e.g. `import { createClient } from '@/lib/supabase/server'`). Relative imports are fine for siblings.

## TypeScript
- **`strict` mode is on** — no `any`. Use `unknown` + narrowing when a type is genuinely unknown.
- **DB types are generated** from Supabase (`supabase gen types typescript`). Import generated types; never hand-redefine table row shapes.
- Prefer `type` aliases for unions/shapes; `interface` only when extending.
- Exported functions get explicit return types. Local helpers can infer.
- Named exports for utilities/modules. App Router route files use default exports where the framework requires it (e.g. `page.tsx`, `layout.tsx`).

## React / components
- **Function components only**, hooks for client state/effects. No class components.
- Default to **Server Components**. Mark Client Components with `'use client'` only when needed (forms with local state, event handlers, browser APIs).
- One component per file for pages/screens; small presentational components may share a file.
- Keep render pure — side effects in `useEffect` (client) or Server Actions (server). Data writes go through Server Actions / Route Handlers, not inline in render.
- Co-locate Tailwind classes in JSX. Extract repeated class strings into small components or `cn()` helpers rather than duplicating.

## Database (Supabase / Postgres)
- **Supabase is the single source of truth.** Manage schema via SQL migrations in `supabase/migrations/`. Don't edit tables only through the dashboard — commit the migration.
- **Row Level Security is mandatory** on every user-data table. Policies key off `auth.uid()` so a user only ever reads/writes their own rows.
- Timestamps: use `timestamptz` columns, defaulting to `now()`.
- **Soft-delete** with an `is_deleted` boolean — never hard-delete user financial rows.
- All money amounts in PHP (₱). Store as `numeric`. No currency conversion in MVP.
- Migrations and seed operations must be **idempotent**.

## Authentication (Supabase Auth)
- **Email/password signup + login** is the primary flow. Add a confirmation step per Supabase defaults.
- Use **`@supabase/ssr`** with cookie-based sessions. Two clients: a **server client** (Server Components, Server Actions, Route Handlers) and a **browser client** (Client Components).
- **Protect routes via `middleware.ts`** — refresh the session and redirect unauthenticated users away from app routes to `/login`.
- Never expose the **service-role key** to the client. Only the anon key ships to the browser; service-role stays server-only in env.
- Use `getUser()` (not just `getSession()`) for any authorization decision on the server — it revalidates the token.

## State & data
- **Financial/user data → Supabase.** Don't keep a parallel source of truth.
- Server state comes from Supabase via Server Components / Server Actions. Re-validate with `revalidatePath` / `revalidateTag` after mutations.
- Client UI state: React state / Zustand only when genuinely cross-component. No Redux.

## Localization
- **No hardcoded user-facing strings.** Every label goes through i18next (`t('...')`).
- Add keys to **both** `en.json` and `ceb.json`. Mirror the key structure.
- Cebuano is first-draft until native review; natural Bisaya-English code-switching is acceptable.

## Errors & async
- `async/await` over `.then()` chains. Wrap DB/IO and Supabase calls in `try/catch`; surface failures, don't swallow them.
- Check the `{ data, error }` shape Supabase returns — handle `error` explicitly, never ignore it.
- User-facing errors are localized and gentle (matches the app's supportive tone).

## Environment & secrets
- Public (browser-safe) vars: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
- Server-only: `SUPABASE_SERVICE_ROLE_KEY` (never prefixed `NEXT_PUBLIC_`).
- **No secrets in commits.** Keep `.env.local` out of git; commit a `.env.example` with placeholder keys.

## Formatting & linting
- **Prettier** — single quotes, semicolons, trailing commas, width 100. Run `npm run format`.
- **ESLint** (`eslint-config-next`) — run `npm run lint`. Fix warnings; don't disable rules without a comment explaining why.
- Imports ordered: external packages → `@/` internal → relative.

## Comments
- Comment the **why**, not the what. Every non-trivial module gets a top-of-file docblock stating its purpose.
- Mark deferred/temporary code with `// TODO: ...`.

## Commits
- Conventional commits: `feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`.
- **No secrets in commits.** Keep commits scoped to one concern. No AI references in commit messages.

## Pre-push gate (must pass)
```
npm run typecheck   # tsc --noEmit — clean
npm run lint        # eslint . — clean
npm run build       # next build — succeeds
```
Don't push red. Don't disable a check to make the build green.

## Definition of done (per feature)
- Typecheck + lint + build clean; strings localized (EN + Cebuano); RLS policies in place for any new user-data table; auth-protected routes enforced; matches the feature's acceptance criteria.
