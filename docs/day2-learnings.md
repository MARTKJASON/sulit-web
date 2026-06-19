# Day 2 Learnings

- **Requirements → Spec → Issues Pipeline**

  Work flows in one direction: `requirements.md` (the *what*) feeds `spec.md` (the *how*), which feeds GitHub issues (the *do*). Each layer references the FR-IDs above it, so nothing is built without a traceable source.

- **Resolve Ambiguity Before Building**

  Lock open questions early (asked, answered, folded into the docs). A decided requirement is cheaper than a reworked feature.

- **Reusable Prompts & Slash Commands**

  Chain-of-thought prompts and `.claude/commands/` capture *how* to work, not just *what* to build — repeatable, project-specific, consistent across sessions.

- **Epic → Sub-Issue Decomposition**

  Split a feature by layer — BE (Supabase), BFF (Next.js server), FE (UI), QA. Each sub-issue is self-contained and independently testable; keep epics under 10 sub-issues.

- **Templates + Labels = Consistent Issues**

  Issue templates and a shared label scheme (`epic`, `backend`, `bff`, `frontend`, `qa`, `difficulty`) make every issue scannable and uniform.

- **Tooling Without Root**

  `gh` installed to `~/.local/bin` (no sudo); PRs and issues created and cross-linked (`Refs`, not `Closes`, when the PR only ships planning).
