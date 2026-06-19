# Code Review — Day 3 Budget Engine PR

Reviewed: `src/budget/{compute,warnings,date-utils,period-actions}.ts` against `docs/spec.md` §5 and the Acceptance Criteria. Format: **file:line → issue → suggested fix**. Severity: 🔴 blocker · 🟡 should-fix · 🟢 nit/positive.

## Correctness

**🟡 compute.ts:23-28 — day-window math is dense and inline (the flagged section).**
Three derived day counts (`daysTotal`, `daysElapsed`, `daysLeft`) are computed with nested `Math.min`/`Math.max` clamps mixed into the main flow. This is the exact code that produced the FR-009 bug (wrong denominator) — it's the riskiest math in the file yet has no isolated test; a future edit can silently break the clamp again.
→ **Fix:** extract a pure `computeDayWindow(period, today)` helper returning `{ daysTotal, daysElapsed, daysLeft }`, unit-test its edges (today before start / after end / single-day / last day) directly. Behavior unchanged. *(Refactored in this PR — see `day-window.ts`.)*

**🟡 compute.ts:35-40 — projected run-out mixes pace and net-remaining bases.**
`avgDailySpend = spent / daysElapsed` counts **expenses only**, but `remaining` nets out committed bills/savings/debt. Projecting `remaining / expense-pace` can mis-time run-out when committed is large relative to spend. This matches the spec formula (`projected_run_out = today + floor(remaining / avg_daily_spend)`) so it is **not a bug**, but the semantic mismatch deserves a comment so it isn't "fixed" incorrectly later.
→ **Fix:** add a one-line comment clarifying the model (pace = discretionary spend rate; remaining = discretionary left). No code change.

**🟢 warnings.ts:28 — boundary is correct.** `diffDays(runOutDate, threshold) >= 0` with `threshold = end − 2` correctly makes "run-out on exactly end−2" at-risk (inclusive), matching AC-3 ("≤ 2 days before"). Good. Worth an explicit boundary test (added: E8/E9).

## Error handling

**🔴 warnings.ts:22-24 — null run-out branch is untested (coverage gap).**
Coverage shows lines 23-24 uncovered — the `!runOutDate → { atRisk:false }` early return. This is the "nothing spent / not projectable" path, a real user state (start of period). Untested early-returns are where regressions hide.
→ **Fix:** add a unit test passing a summary with `projectedRunOutDate: null` and assert `{ atRisk:false, daysShort:0 }`. *(Added: test X2.)*

**🟡 period-actions.ts:29 — validation error is generic and not localized.**
`throw new Error('Invalid budget period input.')` discards zod's field-level errors and is a raw English string. Spec §Edge Cases + AC require "gentle **localized** error" (EN + Cebuano) surfaced to the form, not a thrown 500.
→ **Fix:** return a typed result `{ ok:false, error: t('budget.period.invalid') }` (or field errors) instead of throwing; let the form render it. Localize via i18next.

**🟡 period-actions.ts:14-20 — zod accepts malformed dates.**
`startDate/endDate: z.string().min(1)` passes any non-empty string; the `endDate >= startDate` refine then does a **lexical** compare that only works because ISO sorts lexically — a garbage value like `"yesterday"` passes `.min(1)` and the refine silently misbehaves.
→ **Fix:** validate format, e.g. `z.string().regex(/^\d{4}-\d{2}-\d{2}$/)` (or `z.coerce.date()`), so the date contract is enforced before the comparison.

## Security / spec compliance

**🟢 period-actions.ts:42 — RLS double-guard is good.** The update chains `.eq('id', existing.id).eq('user_id', user.id)` — defense-in-depth on top of DB RLS. Keep this pattern.

**🟢 period-actions.ts:23,31 — auth + server client correct.** `requireUser()` before any write and server-side `createClient()`; no service-role leak. Matches CLAUDE.md auth rules.

**🟢 types.ts:31-45 — derived figures are return-only.** `BudgetSummary` is computed and returned, never persisted — satisfies NFR-2 ("never stored as a duplicate source of truth").

## Readability

**🟢 date-utils.ts — clean.** UTC-midnight parsing to dodge Asia/Manila off-by-one is the right call and well-commented. 100% covered.

**🟢 compute.ts:32-34 — excellent regression comment.** The FR-009 "divide by days ELAPSED" comment explains the *why* and pins the prior bug. Exactly the kind of comment to keep.

## Summary
- **1 blocker** (warnings null-branch untested) → closed by test X2 in this PR.
- **Flagged for refactor:** compute.ts:23-28 day-window → extracted to `day-window.ts` (behavior-preserving) + dedicated tests.
- **Deferred (separate PR):** period-actions zod date format + localized error surfacing (🟡) — logic correct enough to ship, but should land before the Server Action is wired to the real form.

**Status:** DONE_WITH_CONCERNS — budget math is correct and now better-tested; period-actions validation hardening tracked as follow-up.
