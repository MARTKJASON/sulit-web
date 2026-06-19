# Implement Feature — Sulit Web

You are implementing a feature for **Sulit Web** (Next.js App Router + Supabase + TypeScript). Before writing any code, **read `CLAUDE.md`** and follow its standards exactly. Think step by step and **show your reasoning at each step before acting** — do not jump straight to code.

## Inputs
- **Feature:** {{feature_description}}
- **Acceptance criteria:** {{acceptance_criteria}}
- **Relevant files / area:** {{files_or_area}}

---

## Chain of thought — reason through each step, then act

### Step 1 — Understand
Restate the feature in your own words. What is the user trying to do? Which part of the domain does it touch (income, budget period, expenses, bills, savings, debts, extra income, warnings)? List what "done" means as concrete, checkable behaviors.
> Output: a short restatement + a checklist derived from the acceptance criteria.

### Step 2 — Explore before changing
Search the codebase for existing modules, types, components, and Supabase tables that already cover part of this. **Reuse before creating** (DRY). Note what exists and what is genuinely missing.
> Output: list of existing pieces to reuse + the gap to fill.

### Step 3 — Reason about the design
Think through, and justify briefly:
1. **Data** — which Supabase tables/columns are involved? New migration needed? What RLS policy (keyed to `auth.uid()`)?
2. **Server vs client** — what stays a Server Component / Server Action / Route Handler, and what genuinely needs `'use client'`?
3. **Budget math** — any derived figure (safe-to-spend, run-out date, savings/debt progress)? Keep it pure, computed from records, unit-testable — never a duplicated source of truth.
4. **Edge cases & errors** — empty/zero income, mid-period changes, negative balances, the `{ data, error }` from Supabase, unauthenticated access.
5. **Localization** — every user-facing string needs an i18next key in **both** `en.json` and `ceb.json`.
> Output: a numbered plan of the exact files to create/modify and why. Keep files under ~200 lines.

### Step 4 — Confirm if ambiguous
If acceptance criteria are unclear or a decision is missing (e.g. notification channel), **state the ambiguity and your assumption, or ask** before implementing. Don't silently guess on anything that changes behavior.

### Step 5 — Implement
Work through your Step 3 plan in order. For each file:
- Write clean, readable TypeScript (strict mode, no `any`).
- Add a top-of-file docblock stating the module's purpose (the **why**).
- Edit existing files directly — do **not** create `*-enhanced` / `*-v2` duplicates.
- Migrations go in `supabase/migrations/`, idempotent, with RLS.

### Step 6 — Verify
Run the pre-push gate and fix anything red:
```
npm run typecheck
npm run lint
npm run build
```
Re-read your Step 1 checklist and confirm each item is actually satisfied. If you wrote budget math, confirm there's a unit test covering it.

### Step 7 — Summarize
Report concisely:
- **Files created/modified** (with one-line purpose each)
- **Schema/RLS changes** (if any)
- **How each acceptance criterion is met**
- **Status:** DONE | DONE_WITH_CONCERNS | BLOCKED — plus any concerns or follow-ups.

---

**Rules:** YAGNI · KISS · DRY. No hardcoded strings. No secrets in code. RLS on every user-data table. Don't disable a check to make the build green.
