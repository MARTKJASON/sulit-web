# Sulit Web Requirements Analysis

## Project Overview

**Project:** Sulit Web
**Feature/Module:** Web version of the Sulit budgeting app (full MVP — income/budget, expenses, bills, savings, debts, extra income, reports, goals, warnings, auth)
**Date:** 2026-06-16
**Priority:** High
**Stakeholder:** Product owner (Mark)

## Business Context

### Problem Statement
People on a fixed salary or allowance often run out of money before the next payday. The existing Sulit mobile app is offline-only with no accounts. This project ports Sulit to the web with Next.js + Supabase and adds authentication, so users can sign in anywhere, budget a fixed income across a self-chosen period ("make it *sulit*"), track where money goes, and get warned before they run short.

### Business Goals
1. Help users make a fixed income last until the next salary (reduce mid-cycle shortfalls).
2. Give users clear visibility into where most money is spent (reports) and progress toward savings goals.
3. Establish an authenticated web platform for Sulit that can grow beyond the offline mobile app.

### Success Metrics
- [ ] Users who set a budget period return to log expenses (weekly active retention > 40%).
- [ ] Low-balance warning is seen before run-out in the majority of at-risk cycles.
- [ ] Reports + Goals feature adoption among active users > 50%.
- [ ] Zero cross-user data leaks (RLS verified); zero critical bugs in production.

## Users & Stakeholders

### Primary Users
- **Fixed-income earner/student:** Filipino worker or student on a salary/allowance who needs the money to last to the next payday; wants simple expense logging and a clear "safe-to-spend" number.
- **Side-hustler:** Same user when they earn extra (side hustle, external allowance) and want it folded into the budget.

### Secondary Stakeholders
- **Product owner:** wants feature parity with mobile + auth, shipped maintainably.
- **Future native-app users:** web schema/auth should not block later mobile sync.

## Functional Requirements

### Core Features (Phase 1)
| ID | Feature | Description | Priority |
|----|---------|-------------|----------|
| FR-001 | Authentication | Email/password signup, login, logout, email confirm, password reset; protected routes; per-user data isolation (RLS) | Must Have |
| FR-002 | Income & budget period | Enter salary/allowance, set target end date; recurring cycle; compute safe-to-spend + dashboard | Must Have |
| FR-003 | Expenses | Add/edit/soft-delete expenses (amount, category, note, date); reduce remaining balance; list/filter | Must Have |
| FR-004 | Categories | Predefined categories + user custom; hide predefined (not delete) | Must Have |
| FR-005 | Bills | Add recurring/one-off bills (name, amount, due date); mark paid (tracked separately); deducted from budget | Must Have |
| FR-006 | Savings | Set-aside allocations / goals; reduce safe-to-spend; track progress | Must Have |
| FR-007 | Debts | Record debts + repayments; planned repayments reduce safe-to-spend | Must Have |
| FR-008 | Extra income | Manually record side-hustle/external income; treated identically to base income | Must Have |
| FR-009 | Low-balance warnings | In-app banner when projected run-out ≥ 2 days before period end; gentle + actionable | Must Have |
| FR-010 | Reports & analytics | Daily/weekly/monthly spending; where most money is spent (per-category share); over-time chart | Should Have |
| FR-011 | Goals | Target amount + date → required savings rate, feasibility, progress, projected completion | Should Have |
| FR-012 | Localization | All strings via i18next (EN + Cebuano); language switch in settings | Should Have |
| FR-013 | Recurring rollover | Auto-start next period; carry over unpaid bills & unmet savings | Should Have |

### User Stories
1. **As a** fixed-income earner, **I want to** enter my salary and a target end date, **so that** the app tells me how much I can safely spend per day.
   - **Acceptance Criteria:**
     - [ ] I can set income amount + target end date; day count derived automatically.
     - [ ] Dashboard shows income, spent, remaining, safe-to-spend/day, days left, projected run-out date.
     - [ ] Editing income or end date mid-cycle recomputes all figures.

2. **As a** user, **I want to** log an expense quickly with a category, **so that** my remaining balance and reports stay accurate.
   - **Acceptance Criteria:**
     - [ ] Add expense (amount, category, optional note, date defaulting to today).
     - [ ] Expense reduces remaining balance / safe-to-spend for the active period.
     - [ ] Expense appears in the current-period list and in reports; soft-delete excludes it.

3. **As a** user, **I want to** be warned before I run out of money, **so that** I can slow my spending and reach payday.
   - **Acceptance Criteria:**
     - [ ] In-app banner shows when projected run-out is ≥ 2 days before the period's target end date.
     - [ ] Message is gentle and tells me a safe daily amount to reach payday (localized EN/Cebuano).

4. **As a** user, **I want to** see where most of my money goes over a day/week/month, **so that** I can adjust habits.
   - **Acceptance Criteria:**
     - [ ] Reports page toggles daily / weekly / monthly (monthly = calendar month; daily/weekly anchored to active period).
     - [ ] Per-category totals ranked with % share; spending-over-time chart; range total + avg/day.

5. **As a** user saving for something, **I want to** set a goal (e.g. Laptop ₱45,000) with a target date, **so that** the app tells me how much to save.
   - **Acceptance Criteria:**
     - [ ] Create goal (name, target amount, target date); see required per day/week/month.
     - [ ] Record contributions; progress (saved / target, %, remaining) and projected completion update.
     - [ ] Goal contributions are tracked independently and do not reduce safe-to-spend.

6. **As a** user with irregular income, **I want to** record side-hustle/extra income, **so that** my budget reflects all my money.
   - **Acceptance Criteria:**
     - [ ] Add extra income (amount, source, date); it increases the period's available budget.
     - [ ] Safe-to-spend treats extra income identically to base salary.

## Non-Functional Requirements

### Performance
- **Response Time:** Dashboard and list pages render < 2s on a typical connection; derived figures computed server-side in a single round-trip where feasible.
- **Throughput:** Personal-use scale; no high-concurrency requirement in MVP.
- **Concurrent Users:** Comfortably handle early-adopter volume (low hundreds) on Supabase free/standard tier.

### Security
- **Authentication:** Supabase Auth, email/password, cookie-based SSR sessions (`@supabase/ssr`); server authz via `getUser()`.
- **Authorization:** Row Level Security on every user-data table, keyed to `auth.uid()`.
- **Data Protection:** Supabase-managed encryption at rest + TLS in transit; service-role key server-only, anon key in browser; server-action inputs validated (zod).

### Reliability
- **Availability:** Rely on Supabase + host (e.g. Vercel) SLAs; no custom HA in MVP.
- **Recovery:** Supabase automated backups; soft-delete preserves financial rows.
- **Error Rate:** Surface and handle Supabase `{ data, error }` explicitly; no swallowed errors.

### Scalability
- **Growth:** Schema + auth designed so a future native app can sync against the same Supabase backend.
- **Data Volume:** Per-user record volumes are small; index by `user_id` + date.
- **Geographic:** Single region in MVP; multi-region not required.

## Constraints & Dependencies

### Technical Constraints
- [ ] Must use **Next.js (App Router)** for both FE and BE — no separate backend service.
- [ ] Must use **Supabase** for DB + Auth; all persistence behind RLS.
- [ ] **PHP (₱) only**, no currency conversion; money stored as `numeric`.
- [ ] Files < ~200 lines; strict TypeScript (no `any`); kebab-case; `@/` alias (per CLAUDE.md).

### Dependencies
- [ ] Supabase project provisioned (URL, anon key, service-role key) before build.
- [ ] Hosting target (e.g. Vercel) for deployment.
- [ ] Chart library selected for Reports (e.g. Recharts) — decide at Reports phase.
- [ ] Cebuano translations (first-draft acceptable until native review).

### Timeline
- **Start Date:** TBD
- **Phase 1 Deadline:** TBD
- **Full Launch:** TBD

## Edge Cases & Error Handling

### Critical Edge Cases
1. **Scenario:** Zero income, zero days remaining, or zero average spend in budget math.
   - **Handling:** Guard divisions (clamp `days_left ≥ 1`, safe-to-spend `≥ 0`); avg-spend = 0 → projected run-out = period end. Covered by unit tests.

2. **Scenario:** Income or target end date changed mid-cycle.
   - **Handling:** Recompute all derived figures from records on next read; never store stale totals.

3. **Scenario:** Period lapses (today > end date) for a recurring budget.
   - **Handling:** Idempotent rollover on dashboard load — new period created, unpaid bills + unmet savings carried over (FR-013).

4. **Scenario:** User attempts to access another user's data.
   - **Handling:** RLS blocks at DB; server uses `getUser()`; unauthenticated → redirect `/login`.

### Error States
- **Input Validation:** Validate amounts (positive, numeric), dates, required fields with zod before DB writes; show gentle localized messages.
- **System Errors:** Catch Supabase/IO errors, surface a friendly localized message, log server-side.
- **External Service Failures:** If Supabase auth/email is unavailable, fail gracefully with retry guidance; no silent data loss.

## Risks & Mitigation

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| Misconfigured RLS leaks cross-user data | High | Medium | RLS on every table; integration test that a user cannot read another's rows |
| Budget-math errors give wrong safe-to-spend | High | Medium | Pure TS modules, exhaustive unit tests on edge cases; computed-not-stored |
| Service-role key exposed to client | High | Low | Key kept server-only; never `NEXT_PUBLIC_`; review in PR gate |
| Cebuano translations inaccurate | Medium | Medium | Ship first-draft, flag for native review; code-switching acceptable |
| Rollover without login (periods don't advance) | Medium | Medium | Lazy on-load rollover for MVP; revisit scheduled job if needed |

## Clarifying Questions

### Must Answer Before Starting
1. [x] Notification channel → **in-app only** for MVP.
2. [x] Budget period length input → **target end date**.
3. [x] Recurring vs one-off → **recurring cycle**.
4. [x] Categories → **predefined + custom**, predefined can be hidden.
5. [x] Goals vs Savings data model → **separate `goals` table**; goal contributions independent of safe-to-spend.

### Should Answer During Development
1. [ ] Chart library for Reports (Recharts vs lighter alternative).
2. [ ] Bill "mark paid" UI — per-cycle reset behavior on rollover.
3. [ ] Exact gentle wording / thresholds tuning for warning banner.

### Nice to Know
1. [ ] Will a future native mobile app sync against this same Supabase backend?

## Out of Scope

**Not in Phase 1:**
- Email / push notifications (in-app warnings only).
- Multi-currency / currency conversion.
- Scheduled (cron) period rollover — using lazy on-load rollover.

**Not in this project:**
- Bank/SMS auto-import, receipt OCR, AI insights.
- Shared/household budgets, multiple users per budget.
- Native mobile app (exists separately; this is the web port).

## Assumptions

1. Users have a modern browser and (mostly) an internet connection — this is an online, authenticated app (unlike the offline mobile app).
2. A single active budget period per user at a time.
3. Income and amounts are entered in PHP; no conversion needed.
4. Cebuano strings can ship as first-draft pending native review.
5. Supabase + a host (e.g. Vercel) are available and provisioned.

---

**Status:** Approved (ready for technical spec → implementation planning)
**Next Steps:** Technical spec captured in `docs/spec.md` → create phased implementation plan in `plans/`.
