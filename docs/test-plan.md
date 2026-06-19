# Test Plan — Day 3 Budget Engine (FR-002 / FR-009)

Scope: the pure budget-math layer reviewed/refactored on Day 3 — `src/budget/compute.ts`, `warnings.ts`, `date-utils.ts`, and the extracted `day-window.ts`. Server Actions (`period-actions.ts`) and queries are covered at the contract level only (integration tests deferred — see Out of scope).

Stack: Vitest (node env). Run with `npm run test`. Pre-push gate: `npm run typecheck`, `npm run lint`, `npm run build`.

## Acceptance criteria under test (from docs/spec.md §Acceptance Criteria)
- **AC-1** Setting income + target end date produces correct dashboard figures (income, spent, remaining, safe-to-spend/day, days left, projected run-out).
- **AC-2** Expenses/bills/savings/debts/extra income affect safe-to-spend per the spec math (extra income = base income; goals do not).
- **AC-3** Warning banner appears **exactly** when projected run-out ≤ 2 days before period end.
- **AC-4** Edge cases clamp safely: zero income, zero days left, zero avg spend, overspend.
- **AC-5** Error/degenerate inputs don't crash or produce NaN/negative leaks.
- **Coverage target:** ≥ 90% statements/branches on the pure-math files (`compute.ts`, `warnings.ts`, `date-utils.ts`, `day-window.ts`). These are deterministic and have no I/O, so high coverage is achievable and expected.

## What to test

### 1. Happy path
| ID | Scenario | Tied to | Expected |
|----|----------|---------|----------|
| H1 | Derive income/committed/discretionary from records | AC-1, AC-2 | income = base + extra; committed = bills + savings + debt; discretionary = income − committed |
| H2 | Period length counted inclusively (Jun 1–30) | AC-1 | daysTotal = 30 |
| H3 | Safe-to-spend = remaining / days left | AC-1 | remaining 15000 / 9 days ≈ 1666.67 |
| H4 | Day window mid-period (day 5 of 30) | AC-1 | daysElapsed = 5, daysLeft = 25 |
| H5 | Even spend lasts to payday → no warning | AC-3 | atRisk = false |

### 2. Edge cases
| ID | Scenario | Tied to | Expected |
|----|----------|---------|----------|
| E1 | Overspend → remaining negative, safe-to-spend clamped | AC-4 | remaining < 0, safeToSpendPerDay = 0 |
| E2 | Nothing spent → no run-out projection | AC-4 | projectedRunOutDate = null, avgDailySpend = 0 |
| E3 | Early overspend (FR-009 repro: day 5, ₱8000/₱15000) | AC-3 | avgDailySpend = 1600, atRisk = true |
| E4 | `today` before period start | AC-4 | daysElapsed clamps to 1 (no zero/negative pace denominator) |
| E5 | `today` after period end | AC-4 | daysElapsed clamps to daysTotal; daysLeft clamps to 1 |
| E6 | Single-day period (start == end) | AC-4 | daysTotal = 1, daysElapsed = 1, daysLeft = 1 |
| E7 | `today` == end (last day) | AC-4 | daysLeft = 1 (not 0) |
| E8 | Run-out lands exactly on the end − 2 threshold | AC-3 | atRisk = true (boundary inclusive) |
| E9 | Run-out lands on end − 1 (inside threshold) | AC-3 | atRisk = false |

### 3. Error / degenerate states
| ID | Scenario | Tied to | Expected |
|----|----------|---------|----------|
| X1 | Zero income, zero records | AC-4, AC-5 | no NaN; remaining = 0; run-out = null |
| X2 | `evaluateLowBalance` with null projectedRunOutDate | AC-3, AC-5 | atRisk = false, daysShort = 0 (no crash) — **closes current coverage gap** |
| X3 | Huge spend (overspent) → run-out not before today | AC-4 | daysUntilEmpty clamped ≥ 0; run-out = today |

### 4. Security / spec compliance (asserted by review + integration, not unit)
| ID | Scenario | Tied to | Where |
|----|----------|---------|-------|
| S1 | User cannot read/write another user's rows (RLS `user_id = auth.uid()`) | spec AC | Integration (deferred) — review confirms `.eq('user_id', user.id)` double-guard in `period-actions.ts` |
| S2 | Server Action rejects invalid input (zod) and surfaces a localized, gentle error | spec AC | Review flags current `throw new Error('Invalid…')` is non-localized — see review-notes.md |
| S3 | Derived figures never stored (recomputed each read) | NFR-2 | Review confirms `BudgetSummary` is return-only |

## Out of scope (this pass)
- DB-backed integration tests for RLS (S1) and Server Action error surfacing (S2) — require a Supabase test project; tracked as follow-up.
- UI/e2e (warning banner render, localization strings) — covered by component/e2e layer later.

## Regression guard
Per the exercise: after writing the new `day-window` tests, temporarily break the clamp in `day-window.ts` and confirm at least one test fails (proves the tests have teeth), then restore.
