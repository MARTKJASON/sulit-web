# TDD Feature — Sulit Web

You are building a feature for **Sulit Web** (Next.js App Router + Supabase + TypeScript, tested with **Vitest**) **test-first**. Before any code, **read `CLAUDE.md`** and the relevant part of `docs/spec.md`. Think step by step and **show your reasoning before each action**. The discipline is non-negotiable: **no production code is written except to make a failing test pass.**

## Inputs
- **Feature:** {{feature_description}}
- **Acceptance criteria:** {{acceptance_criteria}}
- **Relevant files / area:** {{files_or_area}}

---

## Step 0 — Plan the behaviors (do this once, up front)
Restate the feature and turn the acceptance criteria into a **numbered list of small, checkable behaviors** — each one testable in isolation. Order them simplest-first. Mark which are **pure logic** (budget/goals/reports math → fast unit tests, do these first) vs. which need **I/O / auth / RLS** (integration, later). Identify the seam: extract pure functions so the core is unit-testable without Supabase.
> Output: the ordered behavior checklist. This is your TDD backlog.

---

## The loop — repeat per behavior, one at a time

> Take the next unchecked behavior. Do **not** batch multiple behaviors into one test, and do not write code ahead of the test.

### 🔴 RED — write the smallest failing test
Write **one** test for the next behavior. Pick exact, computed expected values (never guess budget math — derive it). Run it and **confirm it fails for the right reason** (assertion failure / missing function — not a typo or import error).
```
npm run test
```
> Output: the failing test + the actual failure message, quoted. A test that passes immediately, or fails for the wrong reason, doesn't count — fix it first.

### 🟢 GREEN — minimal code to pass
Write the **least** code that makes that test pass — no extra cases, no speculative generality (YAGNI). Edit existing files directly (no `*-v2` duplicates). Run the suite; confirm the new test passes and **nothing else regressed**.
> Output: the diff + green run. If others broke, fix before moving on.

### 🔵 REFACTOR — clean up under green
With the test as a safety net, improve names, remove duplication (DRY), keep files < ~200 lines, add a *why* comment if non-obvious. **Behavior must not change** — re-run the suite after every edit; it stays green. If you change behavior, that's a new RED, not a refactor.
> Output: refactored code + still-green run.

### ✅ Check off & continue
Mark the behavior done. Return to 🔴 for the next one. Stop when the backlog is empty.

---

## Step N — Done criteria
When all behaviors are green:
1. **Edge cases covered** — zero income, zero days left, zero avg spend, overspend, empty/null, mid-period change, soft-deleted excluded, timezone boundaries. If a behavior lacks an edge test, that's another RED.
2. **Localization** — every user-facing string keyed in **both** `en.json` and `ceb.json`.
3. **Security** — RLS on any new user-data table (`auth.uid()`), `getUser()` for authz, `{ data, error }` handled.
4. **Gate** — run and pass:
```
npm run typecheck
npm run lint
npm run build
npm run test
```

## Step N+1 — Summarize
- **Behaviors implemented** — the checklist, each with its test name.
- **Files created/modified** (one-line purpose each) + any schema/RLS changes.
- **Coverage** — note it for the new logic; flag any branch still untested.
- **Status:** DONE | DONE_WITH_CONCERNS | BLOCKED — plus unresolved questions.

---

**Rules:** Test first, always — production code only to satisfy a failing test. One behavior per cycle. Never guess expected budget figures — derive them. A refactor never changes behavior. Don't disable a test to go green. YAGNI · KISS · DRY.
