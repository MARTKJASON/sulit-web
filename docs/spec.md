# Sulit Web Specification

## Overview
**What:** A Next.js + Supabase web app that lets an authenticated user budget a fixed income across a self-chosen period, track expenses/bills/savings/debts/extra income, see spending reports, set savings goals, and get warned before running short.
**Why:** People on a fixed salary/allowance run out of money before payday; the offline mobile app has no accounts. The web version adds auth + cross-device access and turns records into a clear "safe-to-spend" number and early warnings. (Requirements: `docs/requirements.md`.)
**Who:** Filipino fixed-income earners/students (and the same users when they earn side-hustle income).

## User Stories
1. As a fixed-income earner, I want to set my salary and a target end date so that the app tells me how much I can safely spend per day. *(FR-002)*
2. As a user, I want to log expenses with categories so that my remaining balance and reports stay accurate. *(FR-003, FR-004)*
3. As a user, I want bills, savings, debts, and extra income tracked so that safe-to-spend reflects all my commitments and money. *(FR-005–FR-008)*
4. As a user, I want an in-app warning before I run out so that I can slow down and reach payday. *(FR-009)*
5. As a user, I want daily/weekly/monthly reports of where money goes so that I can adjust habits. *(FR-010)*
6. As a user, I want to set a goal (amount + target date) so that the app tells me how much to save and tracks progress. *(FR-011)*

## Functional Requirements

### Main Flow
1. **Auth** — user signs up (email/password), confirms email, logs in; `middleware.ts` gates all `(app)` routes, server uses `getUser()`. *(FR-001)*
2. **Set budget** — user enters income + target end date for a recurring period; `profiles` + `budget_periods` rows created. *(FR-002)*
3. **Record** — user adds expenses (with category), bills, savings allocations, debts/repayments, and extra income via Server Actions; pages `revalidatePath` after writes. *(FR-003–FR-008)*
4. **Compute** — on each read, pure TS in `src/budget/` derives income → committed → discretionary → spent → remaining → safe-to-spend/day → projected run-out date from records (never stored). *(FR-002)*
5. **Dashboard** — shows income, spent, remaining, safe-to-spend/day, days left, projected run-out, upcoming bills, and a warning banner when at risk. *(FR-002, FR-009)*
6. **Reports** — aggregate expenses by daily/weekly/monthly range; per-category share + over-time chart. *(FR-010)*
7. **Goals** — create goal (amount + date) → required per day/week/month, progress, projected completion; contributions tracked independently of safe-to-spend. *(FR-011)*
8. **Rollover** — when a recurring period lapses, an idempotent on-load action starts the next period and carries over unpaid bills + unmet savings. *(FR-013)*

### Edge Cases
- **Zero income / zero days left / zero avg spend:** clamp `days_left ≥ 1`, safe-to-spend `≥ 0`; if avg spend = 0, projected run-out = period end. Covered by unit tests.
- **Income or end date changed mid-cycle:** recompute all derived figures from records on next read; never store stale totals.
- **Period lapsed (today > end date):** idempotent rollover creates next period, carries unpaid bills + unmet savings.
- **Cross-user access:** RLS (`user_id = auth.uid()`) blocks at DB; unauthenticated → redirect `/login`.
- **Invalid input (negative/non-numeric amount, bad date):** zod validation in Server Actions; gentle localized error.
- **Supabase/system error:** handle `{ data, error }` explicitly, surface friendly localized message, log server-side — never swallow.

## Technical Approach
- **Components / structure:**
  - Routes in `app/`: `(auth)/{login,signup,reset-password}`, `auth/callback/route.ts`; protected `(app)/{dashboard,income,expenses,bills,savings,debts,goals,reports,settings}`. `middleware.ts` refreshes session + gates `(app)`.
  - Logic in `src/`: `lib/supabase/{server,client,middleware}.ts`, `auth/`, `budget/{compute,warnings}.ts`, `goals/compute.ts`, `reports/aggregate.ts`, `<feature>/actions.ts`, `i18n/{config,en.json,ceb.json}`. Files < ~200 lines.
- **API / interface:** Server Actions (`'use server'`) per feature for create/edit/soft-delete; Route Handler only for `auth/callback`. Server Components read via the server Supabase client.
- **Data (Supabase Postgres, RLS on all):** `profiles`, `budget_periods`, `categories`, `category_hides`, `expenses`, `bills`, `savings`, `debts`, `debt_repayments`, `extra_income`, `goals`, `goal_contributions`. Common cols: `id uuid`, `user_id`, `is_deleted`, `created_at`/`updated_at timestamptz`; money `numeric(12,2)` PHP; RLS policy `user_id = auth.uid()`. Derived figures **not stored**. Migrations idempotent in `supabase/migrations/`.
  - **Budget math:** `income = period.income + Σ extra_income`; `committed = Σ unpaid_bills + Σ savings.allocated + Σ planned debt_repayments`; `discretionary = income − committed`; `spent = Σ expenses`; `remaining = discretionary − spent`; `safe_to_spend/day = max(remaining / max(days_left,1), 0)`; `projected_run_out = today + floor(remaining / avg_daily_spend)`.
  - **Warning (FR-009):** trigger when `projected_run_out ≤ end_date − 2 days`.
  - **Goals (FR-011):** `required_per_day = max(target − saved,0) / max(target_date − today,1)`; status ahead/on-track/behind; independent of safe-to-spend.
  - **Reports (FR-010):** monthly = calendar month; daily/weekly anchored to active period; per-category totals + %, over-time series, excludes `is_deleted`.
- **Dependencies:** `@supabase/ssr` + `@supabase/supabase-js`; `zod` (input validation); `i18next`/`react-i18next`; Tailwind; chart lib (e.g. Recharts) for Reports only; host (e.g. Vercel).

## Acceptance Criteria
- [ ] Signup/login/logout, email confirm, password reset work; `(app)` routes redirect unauthenticated users to `/login`.
- [ ] A user can never read/write another user's rows (RLS verified by integration test).
- [ ] Setting income + target end date produces correct dashboard figures (income, spent, remaining, safe-to-spend/day, days left, projected run-out).
- [ ] Expenses, bills, savings, debts, extra income create/edit/soft-delete correctly and affect safe-to-spend per the math above (extra income = base income; goals do not).
- [ ] Warning banner appears exactly when projected run-out ≥ 2 days before period end; copy is localized (EN + Cebuano).
- [ ] Reports show correct per-category share and over-time series for daily/weekly/monthly; exclude soft-deleted rows.
- [ ] Goals compute correct required savings rate, progress, and projected completion.
- [ ] Recurring rollover starts the next period and carries over unpaid bills + unmet savings (idempotent).
- [ ] All user-facing strings localized (EN + Cebuano); no hardcoded strings.
- [ ] Error handling works correctly (zod validation, Supabase errors surfaced, none swallowed).
- [ ] Unit tests pass for `src/budget`, `src/goals`, `src/reports` edge cases; `typecheck` + `lint` + `build` clean.

## Out of Scope
- Email / push notifications (in-app warnings only).
- Multi-currency / currency conversion (PHP only).
- Scheduled (cron) period rollover — using lazy on-load rollover.
- Bank/SMS auto-import, receipt OCR, AI insights.
- Shared/household budgets; native mobile app (separate project).

---

**Status:** Draft (ready for review)
**Next:** Create phased implementation plan in `plans/` → implementation.
