#!/usr/bin/env bash
set -euo pipefail

REPORT_FILE="reports/FINAL_RELEASE_REPORT.md"
LATEST_FILE="reports/latest.md"
mkdir -p reports
# A failed write must not leave the last run's green summary as this run's result.
: > "$LATEST_FILE"
started=$(date -u '+%Y-%m-%d %H:%M:%S UTC')
printf 'Commerce Starter verification — %s\n' "$started"

printf '%s\n' \
  '# Milestone Release & Verification Report' '' \
  "Started: $started" '' \
  'Results reflect command exits. See the run log for skipped tests and service coverage.' '' \
  '| Gate | Verification Level | Command | Result |' \
  '|---|---|---|---|' > "$REPORT_FILE"

# Append literal Markdown to the current gate's command list. Only the original
# argv is executed, never the text of a report row.
check() {
  printf -v commands '%s`%s`' "${commands:+$commands + }" "$*"
  "$@"
}

design_system_checks() {
  check npm run audit:design-system -- --error && check npm run theme:check
}

run_gate() {
  local number=$1 title=$2 level=$3 commands='' status=0 report_status=0 result=PASS
  shift 3
  printf -- '--> Running Gate %s: %s...\n' "$number" "$title"
  "$@" || status=$?
  if (( status != 0 )); then
    result="FAIL (exit $status)"
  fi

  printf '| %s. %s | %s | %s | %s |\n' \
    "$number" "$title" "$level" "$commands" "$result" >> "$REPORT_FILE" || report_status=$?
  if (( status != 0 )); then
    printf 'Gate %s: %s — %s\n' "$number" "$title" "$result" >&2
    # Never publish an incomplete report as the result, or let a secondary
    # reporting error mask the first failing command.
    if (( report_status == 0 )); then
      cp "$REPORT_FILE" "$LATEST_FILE" || report_status=$?
    fi
  fi
  if (( report_status != 0 )); then
    printf 'Gate %s: report failed (exit %s)\n' "$number" "$report_status" >&2
  fi
  if (( status != 0 )); then exit "$status"; fi
  if (( report_status != 0 )); then exit "$report_status"; fi
  printf '    %s passed\n' "$title"
}

run_gate 1 'Static Typing' Static check npm run typecheck
run_gate 2 'Code Quality' Static check npm run lint
# Gate 2b: Component catalog freshness (ISS-207)
run_gate 2b 'Component Catalog' Static check npm run catalog:check
run_gate 2c 'Design System' Static design_system_checks
run_gate 3 'Unit Tests' Unit check npm run test:unit
run_gate 4 'Integration Tests' Integration check npm run test:integration
run_gate 5 'Next.js App Router Build' Operational check npm run build
run_gate 6 'End-to-End Browser Journeys' E2E check npx playwright test
# One invocation starts both the slot and screens packs, each in its own server.
run_gate 6b 'Themed Override E2E' E2E check npm run test:e2e:theme:screens

cp "$REPORT_FILE" "$LATEST_FILE"
printf 'ALL 9 VERIFICATION STAGES PASSED! Verification written to %s (copied to %s)\n' \
  "$REPORT_FILE" "$LATEST_FILE"
