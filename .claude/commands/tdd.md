---
description: Run the TDD loop for a Sulit feature, delegating tests to sulit-tester and review to sulit-reviewer
argument-hint: <feature description + acceptance criteria>
---

# /tdd — Test-Driven Feature (orchestrated)

Drive a feature **test-first** for Sulit Web, using the discipline in `prompts/tdd-feature.md` and delegating to the project agents. Read `CLAUDE.md` and the relevant `docs/spec.md` section first.

## Input
$ARGUMENTS

> Parse for: feature, acceptance criteria, relevant files/area. If acceptance criteria are missing or ambiguous, ask before starting — don't guess budget behavior.

---

## Orchestration

You (main agent) own **production code** and the overall loop. Delegate as below. Never write production code except to pass a failing test.

### Step 0 — Plan the behaviors (you, inline)
Turn the acceptance criteria into a numbered, simplest-first list of small, isolated behaviors. Mark pure-logic (`src/budget`, `src/goals`, `src/reports` → unit tests first) vs I/O/auth/RLS (later). Identify the pure-function seam to keep the core unit-testable. Output the checklist — this is the backlog.

### The loop — per behavior, one at a time
1. **🔴 RED — delegate to `sulit-tester`.** Spawn `sulit-tester` (subagent) with: the one behavior, its FR/spec ref, the file paths, and the derived expected values. It writes the **smallest failing test**, runs `npm run test`, and confirms it fails *for the right reason*. It returns the test name + failure message. (It owns test files; it will not touch source.)
2. **🟢 GREEN — you.** Write the **least** production code to pass that test (YAGNI). Run `npm run test`; confirm the new test passes and nothing regressed.
3. **🔵 REFACTOR — you.** Clean up under green (DRY, names, files < ~200 lines, *why* comments). Re-run tests after each edit; behavior must not change.
4. **✅ Check off**, return to 🔴 for the next behavior.

> Efficiency: batch a behavior cluster into one `sulit-tester` call when they share a fixture, rather than one subagent per assertion. Pass the agent everything it needs — it has no view of this conversation.

### Step N — Edge + gate (you)
When the backlog is green, ensure edge cases exist (zero income, clamped days-left, overspend, single-day period, boundary days, soft-deleted, timezone). Any gap → another 🔴 via `sulit-tester`. Then localize new strings (EN + Cebuano) and confirm RLS/auth on any new user-data path.

### Step N+1 — Review — delegate to `sulit-reviewer`
Spawn `sulit-reviewer` (subagent) on the diff. It checks the gate (`typecheck`/`build`/`test`) and reviews correctness · readability · error handling · security · spec compliance, returning `file:line → issue → fix` + a verdict.
- **🔴 blockers** → fix, then re-run `sulit-tester` on the affected area.
- **🟡 should-fix** → fix now or record as a tracked follow-up.

### Step N+2 — Summarize (you)
- Behaviors implemented (each with its test name).
- Files created/modified (one-line purpose) + schema/RLS changes.
- Coverage for new logic; any branch still untested.
- Reviewer verdict + how blockers were resolved.
- **Status:** DONE | DONE_WITH_CONCERNS | BLOCKED — plus unresolved questions.

---

**Rules:** Test first — production code only to satisfy a failing test. Tester owns tests, you own source, reviewer is read-only. Never guess budget figures — derive them. A refactor never changes behavior. Don't fake green. YAGNI · KISS · DRY.
