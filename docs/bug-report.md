# Bug Report — Low-balance warning never fires for early-period overspending

- **Feature:** Budget engine — safe-to-spend + low-balance warning (FR-002, FR-009)
- **Spec:** `docs/spec.md` §5 (Domain Logic); requirement FR-9.4
- **Severity:** High — the warning is the feature's whole point; a silent miss defeats it.
- **Date:** 2026-06-17

## Reproduce
**Steps:** Compute the budget for a user 5 days into a 30-day period who is clearly overspending.

```ts
const period = { income: 15000, startDate: '2026-06-01', endDate: '2026-06-30' };
const records = { extraIncome: 0, unpaidBills: 0, savingsAllocated: 0, debtRepayments: 0, spent: 8000 };
const summary = computeBudget(period, records, '2026-06-05');
const warning = evaluateLowBalance(summary, period);
```

Day 5, ₱8,000 of ₱15,000 already spent → real pace ₱1,600/day, ~₱7,000 left → funds truly run out ~Jun 9, **19 days before payday**.

- **Expected:** `summary.avgDailySpend === 1600`, `warning.atRisk === true`.
- **Observed:** `summary.avgDailySpend === 266.67`, `warning.atRisk === false` (no warning).

```
× evaluateLowBalance > warns when overspending early in the period (FR-009 repro)
  → expected 266.6666666666667 to be close to 1600
```

## Diagnose
- **Hypothesis:** the spending pace (`avgDailySpend`) is being computed against the wrong denominator.
- **Confirmed root cause:** in `src/budget/compute.ts`, `avgDailySpend = spent / daysTotal` used the **whole period length (30)** instead of **days elapsed (5)**. This under-states the pace ~6×, so `projectedRunOutDate` lands *after* the period end, and `evaluateLowBalance` (correctly comparing run-out ≤ end − 2 days) concludes "not at risk." The warning logic was fine; the input pace was wrong.

## Fix
Minimal, root-cause change — divide by days elapsed (already clamped to ≥ 1), not the full period:

```diff
- // Average daily spend so far — the spending pace used to project run-out.
- const avgDailySpend = spent / daysTotal;
+ // Average daily spend so far — the spending pace used to project run-out.
+ // Must divide by days ELAPSED (not the whole period), else early-period
+ // overspending looks slow and the low-balance warning never fires (FR-009).
+ const avgDailySpend = spent / daysElapsed;
```

No change to the warning logic, types, or call sites.

## Verify
- Re-ran the repro test: `avgDailySpend === 1600`, `atRisk === true` ✅
- Full suite: **7/7 passing**; `tsc --noEmit` clean; `next build` succeeds.
- Regression test `warns when overspending early in the period (FR-009 repro)` is kept to lock the behavior.

## Notes
- The original "even spend lasts to payday → no warning" case still passes — the fix doesn't over-trigger.
- Follow-up: add a property test sweeping `today` across the period to guard the pace denominator over the whole cycle.
