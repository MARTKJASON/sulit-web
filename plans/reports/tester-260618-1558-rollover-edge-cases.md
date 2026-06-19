# Test Report: Recurring Period Rollover Edge Cases (FR-013)

**Date:** 2026-06-18 | **Status:** DONE

---

## Summary

Unit test suite for `Day4/Mark Jason/src/budget/rollover.ts::ensureCurrentPeriod(userId)` covering 10 specified edge cases + error handling + a defensive-guard finding. All tests pass; coverage 100% statements, 92.85% branches, 100% functions for rollover.ts.

After the initial pass, the suite was refactored (DRY): the Supabase client mock + period factory were extracted to a fixtures module so the test file dropped from 673 → 264 lines.

---

## Files

- **Tests:** `Day4/Mark Jason/src/budget/__tests__/rollover.test.ts` (264 lines, 15 tests)
- **Fixtures:** `Day4/Mark Jason/src/budget/__tests__/rollover.fixtures.ts` (107 lines) — `createMockSupabaseClient()`, `makePeriod()`, `allDatabaseCalls`, `NEW_PERIOD_ID`. Not collected by vitest (filename is not `*.test.ts`).

---

## Tests Added (15)

### Happy path / no-op (3)
- **H1:** No active period → returns early, zero DB writes
- **H2:** Non-recurring active period → returns early, zero DB writes
- **H3:** Today within period (today == start) → no rollover, zero writes

### Idempotency & boundary (2)
- **E1:** today == end_date (last day, inclusive) → no rollover (idempotent same-day)
- **E2:** today == end_date + 1 (smallest rollover) → advances ONE duration; new start/end derived by hand; old period deactivated

### Multi-period catch-up (3)
- **E3:** ~2 windows lapsed (30-day period) → loop advances to window containing today
- **E4:** 7-day period, 21 days lapsed → catch-up across 3 windows; final dates + income + is_recurring asserted
- **E5:** Extreme gap (3+ years) → `guard < 120` ceiling caps the loop; still deactivates + inserts exactly once

### Payload preservation (2)
- **E6:** Inserted period preserves income, is_recurring=true, is_active=true, user_id
- **E7:** Duration preserved across 30-day rollover

### Carry-over correctness (2)
- **E8:** Unpaid bills carried over (filters: is_paid=false ∧ is_deleted=false), re-linked to new period id
- **E9:** Savings carried over (filter: is_deleted=false only; no is_paid filter)

### Error handling (2)
- **E10:** Insert error → throws error.message; asserts carry-over `update` is **not** called after the throw
- **X1:** getActivePeriod throws → error propagates

### Defensive finding (1)
- **X2:** Documents the `start === period.start_date` early-out as unreachable (see findings)

---

## Results

```
Test Files: 7 passed (7)
Tests:      52 passed (52)   ← rollover 15, day-window 10, compute 7, goals 4, reports 16
```

Coverage (rollover.ts): Statements 100% · Branches 92.85% · Functions 100% · Lines 100%.
Uncovered branch = the line-27 guard (unreachable — see below).

---

## Gate status

| Check | Status | Notes |
|---|---|---|
| `npm run test` | ✓ PASS | 52/52 |
| `npm run typecheck` (`tsc --noEmit`) | ✓ PASS | Covers test + fixtures files |
| `npm run lint` | ⚠ SKIPPED | `next lint` prompts interactively — ESLint not yet configured in this workspace (pre-existing, unrelated to this change) |
| `npm run build` | n/a | Test-only change; no production code touched |

---

## Mocking pattern (now in `rollover.fixtures.ts`)

`createMockSupabaseClient()` records every write to a module-level `allDatabaseCalls` array (table, operation, payload, filters), supporting both call shapes the unit uses:
- `from(t).update(p).eq().eq()` — deactivate + carry-overs
- `from(t).insert(p).select('id').single()` → `{ data: { id }, error }`

Tests reset `allDatabaseCalls.length = 0` in a top-level `beforeEach`, then assert exact payloads/filters. Every expected date is derived in-test via `addDays`/`diffDays` (no magic dates) — an off-by-one in `duration` would fail E2/E3/E4 immediately.

---

## Findings & recommendations

1. **Unreachable defensive guard — `rollover.ts:27`** `if (start === period.start_date) return;`. The line-17 early return (`today <= end_date`) guarantees any code reaching the loop runs ≥1 iteration, so `start` always changes. Not a bug. Recommend either removing as dead code or adding a `// defensive:` comment. (Tester owns tests only — not edited.)
2. **Guard cap (`rollover.ts:23`)** `guard < 120` correctly bounds catch-up on absurd gaps. Tested by E5. No issue.
3. **No real bugs found.** Behavior correct across boundaries, multi-period catch-up, carry-over filtering, error propagation, and payload preservation.

---

## Unresolved questions

None for the rollover unit. Optional follow-ups: (a) integration test against real Supabase, (b) verify `getBudgetSnapshot()` triggers `ensureCurrentPeriod` on dashboard load.

**Status:** DONE — 15 rollover tests passing, comprehensive edge coverage, zero blockers.
