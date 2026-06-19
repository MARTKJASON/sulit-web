---
name: Feature Implementation (BE / BFF)
about: Backend (Supabase) or BFF (Next.js server) sub-issue
title: "[BE|BFF] <task>"
labels: feature
assignees: ''
---

<!--
Add the right layer label after creating:
  backend  → Supabase (schema, RLS, migrations, seeds, DB functions)
  bff      → Next.js server (Server Actions, Route Handlers, domain math, zod)
Also add a difficulty label: difficulty: S | M | L | XL
-->

## Overview
- **Epic:** #
- **Layer:** Backend (Supabase) | BFF (Next.js server)
- **Requirements:** FR-0xx
<!-- One or two lines: what this sub-issue implements and why. Must be self-contained. -->

## Implementation
<!-- Concrete steps + files to create/modify. Files < ~200 lines, kebab-case, strict TS (no `any`). -->
- Files: `src/…`, `supabase/migrations/…`
-

## Type Definitions
<!-- TS types involved. Import generated Supabase types from `src/db/types.ts`; never redefine row shapes. -->
```ts

```

## DB Schema
<!-- Tables/columns/RLS/migrations touched. RLS keyed to auth.uid(). Idempotent migrations. Money numeric(12,2), timestamptz. Soft-delete only. -->
```sql

```

## Tests
<!-- Unit (pure domain math), integration (RLS isolation), edge cases. -->
- [ ] Unit:
- [ ] RLS: a user cannot read/write another user's rows
- [ ] Edge cases:

## Notes
<!-- Dependencies, risks, follow-ups, open questions. -->
-
