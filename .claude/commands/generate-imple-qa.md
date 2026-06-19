---
description: Generate an implementation QA / test plan for a Sulit Web feature
argument-hint: <feature description + acceptance criteria / files>
---

# Generate Implementation QA / Test Plan — Sulit Web

You are writing a **QA test plan** for a feature in **Sulit Web** (Next.js App Router + Supabase + TypeScript, tested with **Vitest**). Before planning anything, **read `CLAUDE.md`** and follow its standards. Think step by step and **show your reasoning at each step before producing the plan** — do not jump straight to a list of tests.

## Input
$ARGUMENTS

> Parse the input above for: **feature under test**, **acceptance criteria**, **relevant files / area**, and **test type** (unit / integration / e2e — default to unit + integration for budget math and Server Actions). If any are missing, infer from the codebase or ask in Step 4.

---

## Chain of thought — reason through each step, then write the plan

### Step 1 — Understand the feature
Restate the feature in your own words. Which part of the domain does it touch (income, budget period, expenses, bills, savings, debts, extra income, low-balance warnings, auth)? List the concrete, observable behaviors that "working" means, derived from the acceptance criteria.
> Output: short restatement + a behavior checklist.

### Step 2 — Explore what exists
Search the codebase for the modules, Server Actions, components, and Supabase tables this feature relies on, plus any existing tests and test helpers. **Reuse existing fixtures/helpers before inventing new ones** (DRY). Note what's already covered vs. genuinely untested.
> Output: list of units to test, existing test utilities to reuse, and current coverage gaps.

### Step 3 — Identify the seams to test
Decide *where* each behavior is best verified, and justify briefly:
1. **Budget math** — pure, derived figures (safe-to-spend, projected run-out, savings/debt progress). These are the highest-value **unit tests** — fast, deterministic, no DB.
2. **Server Actions / Route Handlers** — mutations, validation, the `{ data, error }` Supabase shape. **Integration tests** around the action boundary.
3. **Auth / RLS** — a user only ever reads/writes their own rows (`auth.uid()`). Test that another user's rows are invisible.
4. **UI flows** — forms, navigation, warning banners. **E2E / Page Object** level only if requested or if logic can't be covered lower down.
> Output: a table mapping each behavior → test level → target file.

---

## The QA plan — produce these four sections

### 1. Feature overview
2–4 sentences: what the feature does, which domain area, and what the test suite must prove. State the **pre-push gate** as the baseline (`npm run typecheck`, `npm run lint`, `npm run build`, `npm run test`).

### 2. Test scenarios
Group explicitly into three buckets — be exhaustive, one row per scenario:

- **Happy path** — the intended flows with valid input and an authenticated user.
- **Edge cases** — empty/zero income, mid-period income change, period boundaries (off-by-one on days left), rounding on `numeric` PHP amounts, soft-deleted rows excluded, timezone on `timestamptz`, exactly-at-threshold warning.
- **Error handling** — invalid/negative input rejected by Zod, Supabase `error` returned, unauthenticated access blocked, RLS denies another user's rows, network/DB failure surfaced (not swallowed).

For each scenario give: **ID** · **Given/When/Then** · **expected result** · **test level** (unit/integration/e2e).

### 3. Reusable Page Objects & helpers
List the shared test utilities to build or reuse so specs stay DRY:
- **Fixtures / factories** — e.g. `makeUser()`, `makeBudgetPeriod()`, `makeExpense()` producing valid domain records with sensible defaults + overrides.
- **Supabase test helpers** — seeding/teardown, a per-test authenticated client, RLS-isolation helper (act as user A, assert user B's rows hidden).
- **Page Objects** (only if e2e is in scope) — one object per screen (e.g. `LoginPage`, `DashboardPage`, `ExpenseFormPage`) exposing intent-level methods (`addExpense(amount)`, `expectSafeToSpend(x)`), never raw selectors in specs.
Name each, state its purpose, and where it lives (`src/**/__tests__/helpers/` or co-located).

### 4. Test-data notes
Call out anything special about the data the suite needs:
- Money in **PHP `numeric`** — test rounding and avoid float drift.
- **Deterministic dates** — fix "now"/period boundaries; never rely on the real clock (off-by-one risk on days-left math).
- **Isolation** — each test seeds and tears down its own rows; no shared mutable state between tests; respect soft-delete (`is_deleted`).
- **Auth context** — which `auth.uid()` each scenario runs as; at least one cross-user case for RLS.
- **No secrets / no prod data** — use a test project or local Supabase; never the service-role key in client-side test code.

---

### Step 4 — Confirm if ambiguous
If acceptance criteria are unclear, a behavior is undefined (e.g. exact warning threshold), or the test type isn't obvious, **state the ambiguity and your assumption, or ask** before finalizing. Don't silently invent expected values for budget math.

### Step 5 — Summarize
Close with:
- **Coverage map** — each acceptance criterion → the scenario ID(s) that prove it. Flag any criterion not yet covered.
- **Suggested file layout** — where the spec files and helpers go.
- **Status:** DONE | DONE_WITH_CONCERNS | BLOCKED — plus open questions.

---

**Rules:** YAGNI · KISS · DRY — reuse helpers, don't duplicate fixtures. Test behavior, not implementation. Prefer fast unit tests for budget math; reserve e2e/Page Objects for genuine UI flows. Never use fake data or skipped tests just to go green. Confirm expected budget figures — don't guess.
