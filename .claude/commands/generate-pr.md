---
description: Generate a PR title and description from the branch diff (Sulit Web conventions)
argument-hint: "[base branch] (default: main) — or paste extra context"
---

# /generate-pr — PR Title & Description

Produce a clean, conventional **PR title and description** for the current branch by inspecting the actual diff. Do **not** push, open, or commit anything — output the title + description for the user to review and copy.

## Input
$ARGUMENTS

> Treat any argument as the **base branch** (default `main`) and/or extra context to weave in. If none, use `main`.

## Step 1 — Gather the facts (don't guess)
Run these and read the output before writing anything:
```
git branch --show-current
git log --oneline <base>..HEAD
git diff --stat <base>...HEAD
git diff <base>...HEAD        # skim for the substance, not every line
```
Identify: what changed, why, which domain area(s) (income, budget, expenses, bills, savings, debts, extra income, warnings, auth, reports, goals, rollover), and whether tests/migrations/docs are touched. If the diff is huge because of a new workspace folder or generated files, **say so** and separate *authored* changes from copied/generated noise.

## Step 2 — Title
One line, **conventional-commit** style: `type(scope): summary`.
- `type` ∈ feat · fix · refactor · test · docs · chore · perf.
- `scope` = the domain area or module (e.g. `budget`, `auth`, `reports`, `day4`).
- Imperative, ≤ ~72 chars, no trailing period, **no AI references**.

## Step 3 — Description
Use this template; omit any section that doesn't apply rather than padding:

```markdown
## Summary
<2–4 sentences: what this PR does and why. Tie to the FR/spec or issue.>

## Changes
- <key change — one line each, grouped by area; lead with the authored work>

## Verification
- <gate: npm run typecheck / build / test — state pass/fail>
- <coverage or manual checks if relevant>

## Notes for reviewer
- <anything non-obvious: large diff reason, trade-offs, what to focus review on>

## Out of scope / follow-ups
- <deferred work, tracked separately>
```

## Step 4 — Conventions & guardrails
- Match repo norms: link issues (`Closes #NN`) only if a real issue exists — don't invent numbers.
- Sulit checklist worth surfacing when touched: RLS/auth, EN+Cebuano localization, migrations, derived-figures-not-stored.
- Honest verification — never claim green you didn't run; if you couldn't run the gate, say so.
- **No secrets** in the description. No AI/tool references.

## Step 5 — Output
Present, ready to copy:
1. **Title:** in a fenced block.
2. **Description:** in a fenced markdown block.
3. Offer the exact command (do not run it):
   `gh pr create --base <base> --title "<title>" --body-file <path>` — or push + open on confirmation.

> Stop here. Creating/pushing the PR is an outward-facing action — wait for the user to confirm.
