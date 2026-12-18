#!/usr/bin/env bash
# Evidence-collection pipeline for the #286-#290 acceptance stack.
#
# Run from the repository root:
#   bash scripts/evidence/run-gates.sh            # all stages
#   bash scripts/evidence/run-gates.sh code       # one stage
#   bash scripts/evidence/run-gates.sh sandbox ci # several stages
#
# Stages:
#   env         load DATABASE_URL from .env, show store currency
#   code        tsc, eslint, unit, build
#   integration full integration suite
#   suites      per-issue verify sets (#289 #290 #288 #287 #286)
#   browser     Playwright evidence specs, theme screens, design audit
#   ci          GitHub checks on PRs 359-363
#   sandbox     write the #352 provider-sandbox evidence template
#   bundle      index file for the #275 combined-acceptance comment
#
# Logs land in reports/evidence/. Stages continue on failure and record
# every exit code. No live payments anywhere.

cd "$(dirname "$0")/../.." || exit 1
mkdir -p reports/evidence

HEAD=$(git rev-parse HEAD)
STAGE_LOG=""

start_stage() {
  STAGE_LOG="reports/evidence/$1.log"
  echo "=== stage $2 | HEAD=$HEAD | $(date -u '+%Y-%m-%dT%H:%M:%SZ') ==="
  echo "=== stage $2 | HEAD=$HEAD | $(date -u '+%Y-%m-%dT%H:%M:%SZ') ===" >> "$STAGE_LOG"
}

say() {
  echo "$*" | tee -a "$STAGE_LOG"
}

run() {
  say "+ $*"
  "$@" >> "$STAGE_LOG" 2>&1
  say "exit=$? ($*)"
}

runv() {
  say "+ $*"
  "$@" 2>&1 | tee -a "$STAGE_LOG"
  st=${PIPESTATUS[0]}
  say "exit=$st ($*)"
}

load_env() {
  if [ -f .env ]; then
    while IFS= read -r line; do
      case "$line" in
        DATABASE_URL=*|DATABASE_URL_UNPOOLED=*)
          key=$(printf '%s' "$line" | cut -d= -f1)
          val=$(printf '%s' "$line" | cut -d= -f2-)
          val=$(printf '%s' "$val" | sed -e 's/^"//' -e 's/"$//' -e "s/^'//" -e "s/'$//")
          export "$key=$val"
          ;;
      esac
    done < .env
  fi
  if [ -z "${DATABASE_URL:-}" ]; then
    echo "WARNING: DATABASE_URL is not set and no .env provides it."
  fi
  if [ -z "${DATABASE_URL_UNPOOLED:-}" ] && [ -n "${DATABASE_URL:-}" ]; then
    export DATABASE_URL_UNPOOLED="$DATABASE_URL"
  fi
}

stage_env() {
  start_stage "00-env" "env"
  load_env
  say "HEAD=$HEAD"
  say "branch=$(git rev-parse --abbrev-ref HEAD)"
  if command -v pg_isready >/dev/null 2>&1; then
    pg_isready -h localhost -p 5433 >> "$STAGE_LOG" 2>&1
    say "pg_isready exit=$? (localhost:5433)"
  fi
  if [ ! -f .env ]; then
    say "NOTE: no .env file found. Integration defaults to the dockerized"
    say "      commerce@localhost:5433/commerce stack; e2e and storage suites"
    say "      expect .env (cp .env.example .env and fill in the values)."
  fi
  runv node scripts/evidence/currency-tool.mjs
  say "note: currency must be configured (owner step) before the suites pass;"
  say "      set it with: node scripts/evidence/currency-tool.mjs --set USD (or MXN)"
}

stage_code() {
  start_stage "10-code" "code"
  load_env
  run npx tsc --noEmit
  run npx eslint .
  run npx vitest run tests/unit --silent
  run npm run build
}

stage_integration() {
  start_stage "11-integration" "integration"
  load_env
  run npx vitest run tests/integration --silent
}

stage_suites() {
  start_stage "20-issue-suites" "suites"
  load_env

  say "--- #289 R-02 claims machinery ---"
  run npx vitest run tests/integration/checkout-attempts.test.ts tests/integration/checkout-dispatch.test.ts \
    tests/integration/checkout-consumption.test.ts tests/integration/checkout-consent.test.ts \
    tests/integration/payment-recovery.test.ts --silent

  say "--- #290 R-03 completion/revisit ---"
  run npx vitest run tests/unit/checkout-navigation.test.ts tests/unit/order-authorization.test.ts \
    tests/unit/order-proof.test.ts --silent
  run npx vitest run tests/integration/cart.test.ts tests/integration/checkout.test.ts \
    tests/integration/payments-checkout.test.ts tests/integration/booking-engine.test.ts \
    tests/integration/headless-api.test.ts --silent

  say "--- #288 R-01 totals/ambiguity ---"
  run npx vitest run tests/unit/payments-outbound.test.ts tests/unit/pricing.test.ts \
    tests/unit/checkout-navigation.test.ts --silent
  run npx vitest run tests/integration/payments-ambiguity.test.ts tests/integration/payments-checkout.test.ts \
    tests/integration/checkout-consent.test.ts tests/integration/headless-api.test.ts \
    tests/integration/webhooks.test.ts --silent

  say "--- #287 HIGH-04 storefront promises ---"
  run npx vitest run tests/unit/store-policy.test.ts tests/unit/storefront-facts.test.tsx --silent
  run npx vitest run tests/integration/storefront-facts.test.tsx tests/integration/catalog-storefront.test.ts \
    tests/integration/catalog-titles.test.ts tests/integration/checkout-shipping.test.ts --silent

  say "--- #286 HIGH-06 retirement ---"
  run npx vitest run tests/unit/booking-state-machine.test.ts tests/unit/booking-errors.test.ts --silent
  run npx vitest run tests/integration/checkout-retirement.test.ts tests/integration/cart.test.ts \
    tests/integration/inventory.test.ts tests/integration/booking-engine.test.ts \
    tests/integration/booking-expiry.test.ts --silent
}

stage_browser() {
  start_stage "30-browser" "browser"
  load_env

  say "--- #288/#290 checkout e2e ---"
  run npx playwright test tests/e2e/checkout-payment-states.spec.ts tests/e2e/checkout-journey.spec.ts \
    tests/e2e/checkout-retry.spec.ts tests/e2e/checkout-confirmation.spec.ts --retries=0

  say "--- #287 storefront/promotions e2e ---"
  run npx playwright test tests/e2e/storefront-facts.spec.ts tests/e2e/catalog-promotions.spec.ts --retries=0

  say "--- #286 retirement e2e ---"
  run npx playwright test tests/e2e/checkout-retirement.spec.ts tests/e2e/catalog-promotions.spec.ts --retries=0

  say "--- theme screens + design system ---"
  run npm run test:e2e:theme:screens
  run npm run audit:design-system -- --error

  if [ -d playwright-report ]; then
    rm -rf reports/evidence/playwright-report
    cp -R playwright-report reports/evidence/playwright-report
    say "playwright HTML report copied to reports/evidence/playwright-report"
  fi
}

stage_ci() {
  start_stage "40-ci" "ci"
  for pr in 359 360 361 362 363; do
    say "=== PR #$pr ==="
    gh pr checks "$pr" --repo jtanori/com >> "$STAGE_LOG" 2>&1
    say "checks exit=$? (PR #$pr)"
    gh pr view "$pr" --repo jtanori/com --json statusCheckRollup --jq \
      '.statusCheckRollup[] | "\(.name // .context): \(.conclusion // .state)"' >> "$STAGE_LOG" 2>&1
  done
  say "for any red check, capture: gh run view <run-id> --repo jtanori/com --log-failed"
}

stage_sandbox() {
  start_stage "50-sandbox" "sandbox"
  out=reports/evidence/50-sandbox-352.md
  cat > "$out" <<'TEMPLATE'
# #352 R-01.4 provider-sandbox evidence

Tested SHA: __HEAD__
Provider(s): Stripe test mode / Conekta sandbox - key IDs redacted
Date / operator:

## 1. Totals matrix (12 cases)
Order total == provider dashboard amount incl. shipping/tax:
- attach the matrix (merchandise / tax / shipping / saved / provider)

## 2. Ambiguous reply drill
For each of: null body, malformed JSON, missing id, wrong amount, wrong
currency (each returned with 2xx):
- observed HTTP outcome (expect typed pending / 409 payment_pending, never 500)
- order + hold + cart + key retained: yes/no per case
- no mismatched payment recorded, no redirect: yes/no

## 3. Same-key recovery
- retry with the same idempotency key: one order / one payment / one reservation set: yes/no
- definitive failure (card_declined, test mode) takes the definitive path: yes/no

## 4. W5 signed webhook
- signed test-mode webhook for a settled session: settled payment not overwritten,
  stock delta applied once: yes/no

## Limitations
Record skipped steps or missing access as limitations, NOT as passes.
Redact secrets, personal data and session identifiers.
TEMPLATE
  sed "s/__HEAD__/$HEAD/" "$out" > "$out.tmp" && mv "$out.tmp" "$out"
  say "wrote $out (SHA filled in; complete it, then: gh issue comment 352 --repo jtanori/com --body-file $out)"
}

stage_bundle() {
  start_stage "60-bundle" "bundle"
  out=reports/evidence/61-index.txt
  {
    echo "Combined acceptance index for #275"
    echo "SHAs under test:"
    git log --oneline -6
    echo
    echo "Evidence logs:"
    ls reports/evidence/
    echo
    echo "Verifier run:"
    echo "  npm run verify   <- paste the actual result here"
    echo "  npm run verify >> reports/evidence/60-verify-275.log 2>&1"
    echo
    echo "Attach per-criterion evidence: tested SHAs, commands, exits, skips,"
    echo "service limitations, lock orders, before/after counts (cart, booking,"
    echo "stock, order, payment, provider calls). Redact secrets and personal data."
  } > "$out"
  say "wrote $out (post with: gh issue comment 275 --repo jtanori/com --body-file $out)"
}

STAGES="${*:-all}"
for s in $STAGES; do
  case "$s" in
    env) stage_env ;;
    code) stage_code ;;
    integration) stage_integration ;;
    suites) stage_suites ;;
    browser) stage_browser ;;
    ci) stage_ci ;;
    sandbox) stage_sandbox ;;
    bundle) stage_bundle ;;
    all)
      stage_env
      stage_code
      stage_integration
      stage_suites
      stage_browser
      stage_ci
      stage_sandbox
      stage_bundle
      ;;
    *)
      echo "unknown stage: $s"
      echo "stages: env code integration suites browser ci sandbox bundle all"
      exit 2
      ;;
  esac
done

echo
echo "Done. Logs: reports/evidence/ (HEAD=$HEAD)"
