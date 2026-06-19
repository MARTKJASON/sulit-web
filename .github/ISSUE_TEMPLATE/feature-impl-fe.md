---
name: Feature Implementation (FE)
about: Frontend sub-issue (Next.js App Router UI)
title: "[FE] <task>"
labels: feature, frontend
assignees: ''
---

<!-- Add a difficulty label after creating: difficulty: S | M | L | XL -->

## Overview
- **Epic:** #
- **Requirements:** FR-0xx
<!-- One or two lines: what screen/component this builds and why. Must be self-contained. -->

## UI / Components
<!-- Routes (app/…), components, Server vs Client split. Default to Server Components; 'use client' only when needed. Files < ~200 lines. -->
- Route(s): `app/(app)/…`
- Components: `src/…`
- States: loading / empty / error

## Data / Server Actions consumed
<!-- Which Server Actions / queries this UI calls; the props/types it expects. No direct service-role usage. -->
-

## Localization
<!-- i18n keys to add in BOTH `en.json` and `ceb.json`. No hardcoded user-facing strings. -->
-

## Accessibility & Responsive
- [ ] Keyboard-navigable, labelled inputs, sufficient contrast
- [ ] Works on mobile + desktop

## Tests
- [ ] Component/behavior:
- [ ] Edge/empty/error states render correctly

## Notes
<!-- Dependencies (e.g. BFF sub-issue #), risks, follow-ups. -->
-
