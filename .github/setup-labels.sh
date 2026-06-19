#!/usr/bin/env bash
# Create / update the GitHub labels used by the Sulit Web issue workflow.
# Prereqs: `gh` CLI installed + authenticated, and a GitHub remote configured.
# Usage: bash .github/setup-labels.sh
set -euo pipefail

label() {
  # $1 name  $2 color (no #)  $3 description
  gh label create "$1" --color "$2" --description "$3" --force
}

label "epic"           "7057ff" "Mark Epic issues"
label "feature"        "0075ca" "New feature"
label "backend"        "2e7d32" "BE sub-issue (Supabase: schema, RLS, migrations)"
label "frontend"       "7b1fa2" "FE sub-issue (Next.js App Router UI)"
label "bff"            "ef6c00" "BFF sub-issue (Next.js server: actions, domain math)"
label "qa"             "c62828" "QA sub-issue"
label "difficulty: S"  "c5def5" "Scope estimate: S (< 1 day)"
label "difficulty: M"  "c5def5" "Scope estimate: M (1-3 days)"
label "difficulty: L"  "c5def5" "Scope estimate: L (3-5 days)"
label "difficulty: XL" "c5def5" "Scope estimate: XL (> 5 days)"

echo "Labels created/updated."
