# Bugfix Investigation — Sulit Web

You are investigating and fixing a bug in **Sulit Web** (Next.js App Router + Supabase + TypeScript). Before touching code, **read `CLAUDE.md`** and follow its standards. Think step by step and **show your reasoning at each step before acting**. Your job is to find the **root cause**, not patch the symptom.

## Inputs
- **Bug report / symptom:** {{symptom}}
- **Steps to reproduce:** {{repro_steps}}
- **Expected vs actual:** {{expected_vs_actual}}
- **Environment / where seen:** {{env}}  (local / prod, browser, server logs, CI)

---

## Chain of thought — reason through each step, then act

### Step 1 — Restate & reproduce
State the bug precisely: expected behavior vs actual behavior. Reproduce it first. If you cannot reproduce, say so and list what's needed (exact steps, data, account, env vars). **Do not fix what you cannot observe.**
> Output: confirmed repro (or a clear blocker on reproducing).

### Step 2 — Gather evidence
Collect facts before forming theories:
- Error messages, stack traces, console output, Supabase `{ data, error }` returns.
- Server logs vs client logs — is this a Server Component / Server Action / Route Handler issue or client-side?
- Which layer: UI render, data fetch, mutation, auth/session, RLS policy, DB constraint, or budget math?
> Output: the concrete evidence, quoted. No guessing yet.

### Step 3 — Locate
Trace from the symptom back through the code path. Read the actual files involved — follow the data from the user action to the DB and back. Identify the **narrowest** point where behavior diverges from expectation.
> Output: the suspect file(s) and line(s), with the code path described.

### Step 4 — Form & test hypotheses
List candidate root causes (≥1, ideally 2–3), ranked by likelihood. For each, state how the evidence supports or refutes it. Common Sulit suspects:
- **Auth/session** — stale cookie, `getSession()` used where `getUser()` was needed, middleware not refreshing.
- **RLS** — policy blocks or wrongly allows rows; `auth.uid()` mismatch.
- **Server/client boundary** — client code reading server-only env, missing `'use client'`, stale cache (`revalidatePath` not called after mutation).
- **Budget math** — off-by-one on period days, division by zero on zero income, rounding, mid-period income change.
- **Data** — null/empty states, soft-deleted rows leaking in, timestamp/timezone (`timestamptz`).
Confirm the actual cause with a targeted check (log, query, minimal test) — **don't fix on suspicion alone.**
> Output: the confirmed root cause, with the evidence that proves it.

### Step 5 — Assess blast radius
Before changing anything: where else does this code path run? Could the same root cause appear elsewhere (other entities, other screens)? Will the fix affect existing data or behavior?
> Output: impact list + whether other call sites need the same fix.

### Step 6 — Fix at the root
Apply the **minimal correct fix** at the root cause — not a symptom mask. Edit existing files directly (no `*-fixed` duplicates). Keep files under ~200 lines. Add a brief comment explaining the **why** if the fix is non-obvious. Localize any new user-facing string (EN + Cebuano).

### Step 7 — Verify the fix
- Reproduce the original steps — confirm the bug is gone.
- Check the edge cases from Step 4 didn't regress.
- Add/extend a **test that fails without the fix and passes with it** (especially for budget math or auth/RLS logic).
- Run the pre-push gate:
```
npm run typecheck
npm run lint
npm run build
```

### Step 8 — Summarize
Report concisely:
- **Root cause** (one or two sentences — the real why)
- **Fix** — files changed + what each change does
- **Verification** — how you confirmed it (repro + test)
- **Other affected sites** — fixed, or flagged as follow-up
- **Status:** DONE | DONE_WITH_CONCERNS | BLOCKED — plus concerns or unresolved questions.

---

**Rules:** Fix the root cause, never the symptom. No fix on suspicion — confirm with evidence. YAGNI · KISS · DRY. Don't disable a test/check to make the build green. Don't swallow errors.
