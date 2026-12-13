# command: git rev-parse HEAD HEAD^{tree} HEAD^ origin/main && git hash-object "$W"/{owned,remaining,totals,headless,races,drawer}.cjs && set -e; cat "$PRECHECK"; node_modules/.bin/tsx scripts/check-migration-safety.ts; node_modules/.bin/tsx scripts/deploy/verify-booking-0021.ts; npm run audit:settings && git diff HEAD^2 HEAD -- tests/unit/release-verification-bound.test.ts && node_modules/.bin/vitest run tests/unit/{release-verification-bound,db-url-usage,release-audit-checks,iss-156-access-inventory}.test.ts --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/unit/{payments-outbound,pricing,checkout-navigation,store-policy}.test.ts --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/integration/{checkout,checkout-identity,checkout-consent,payments-checkout,headless-api,webhooks}.test.ts --reporter=verbose 2>&1
# revision: 4fcffe0 (+1 dirty)
# runner: sandbox
# date: 2026-12-13T21:04:06.864Z
# exit: 0

# GH-275 — LOCAL-EVIDENCE

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD HEAD^{tree} HEAD^ origin/main && git hash-object "$W"/{owned,remaining,totals,headless,races,drawer}.cjs`
- **date**: 2026-12-13T21:04:06.864Z
- **exit**: 0

```text
4fcffe0299e9eb24883494016d5c77064e80b346
ed8452bbc6bc81679de23d78125d40359c3faa2b
c2650c295e6ec9ccc811281d2626b8673994c847
bf97400ae18b5b643d25401e21bbc66c3013cc39
d5093b8009cfa2cbc4b0061be04f462f915a1947
900aeda4a6c84a17de6e8eac66b7d11745eefb36
19473564fec1f8b619df7567dff2d8c209bfcb8f
519fea563b3eb05f0803d6b7788c46ff1fc535d4
1a8e708f470ceabf52bfddb7b21ce8ab3cc7d210
4ec0f7fc915ae46b278aa403784f68b2005b6125
```

### Command 2

- **command**: `set -e; cat "$PRECHECK"; node_modules/.bin/tsx scripts/check-migration-safety.ts; node_modules/.bin/tsx scripts/deploy/verify-booking-0021.ts; npm run audit:settings`
- **date**: 2026-12-13T21:04:08.101Z
- **exit**: 0

```text
Local owned PostgreSQL on 55483, version 16.16 migrations 30 disposable db count 0
Valid 0029: orders (assigned_to_user_id, created_at, id).
8026/api/v1/info 200
9002/minio/health/live 200
SMTP 1026: 220 greeting; capture only, no submission
Test port available: 3000
Test port available: 3100
Chromium 158.0.8127.0 video disabled for sandbox: true
[PASS] migration-journal (block): 30 journal entries match their SQL + snapshot files
[PASS] migration-phase (block): Every non-legacy migration declares expand or contract
[PASS] migration-destructive-ops (block): No unphased destructive/blocking statements
[PASS] migration-url (warn): Migration URL uses a direct endpoint (127.0.0.1/commerce)
[PASS] migration-applied (block): All 30 journaled migrations are applied
Migration safety: passed
[release:booking-0021] migration and both booking constraints verified

> commerce-starter@0.1.0 audit:settings
> tsx scripts/check-settings-audit.ts

[PASS] settings-documented (block): all 57 registry variables are declared in an env template
[WARN] settings-classified (warn): read but unclassified (classify in registry.ts or move to scripts/): ALLOW_DEMO_SEED, CONEKTA_SECRET_KEY, CSP_REPORT_ONLY, CSP_REPORT_URI, DATABASE_URL_UNPOOLED, DIRECT_DATABASE_URL, LOG_LEVEL, POSTGRES_URL, POSTGRES_URL_NON_POOLING, THEME_PACKS
[PASS] settings-no-dead-vars (block): 8 known-unread variables are recorded in SETTINGS-MATRIX §6; no new ones
[PASS] settings-no-ambient-admin-reads (block): no admin setting is read straight from process.env in src/
[PASS] settings-copy-translated (block): all 14 admin settings have labels and help text in messages/en.json + messages/es-MX.json
[PASS] settings-secrets-unrendered (block): 15 secrets carry no UI copy and cannot be rendered
[PASS] settings-module-default-off (block): generated deliverables default off and no source or migration seeds it on
[PASS] settings-classification (warn): 15 secret / 28 config var / 14 admin setting — record of truth: docs/operations/SETTINGS-MATRIX.md
Settings audit (category 13): passed
```

### Command 3

- **command**: `git diff HEAD^2 HEAD -- tests/unit/release-verification-bound.test.ts && node_modules/.bin/vitest run tests/unit/{release-verification-bound,db-url-usage,release-audit-checks,iss-156-access-inventory}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T21:04:11.581Z
- **exit**: 0

```text
diff --git a/tests/unit/release-verification-bound.test.ts b/tests/unit/release-verification-bound.test.ts
index 4257005..073347c 100644
--- a/tests/unit/release-verification-bound.test.ts
+++ b/tests/unit/release-verification-bound.test.ts
@@ -4,14 +4,14 @@ import { describe, expect, it } from "vitest";
 /**
  * The release workflow's verification bound (ISS-201).
  *
- * Gate 6 runs the production build and the full E2E suite. Before the bound,
+ * The verification step runs the build and browser suites. Before the bound,
  * a missing fixture or a wedged Playwright run left the release "in progress"
  * until an operator cancelled it. This file pins the two properties that make
  * the bound trustworthy instead of incidental:
  *
  *  - the verification step and the whole job each have a timeout;
- *  - the Mailpit/signing fixtures used by Gate 6 stay local to that step, while
- *    the production preflight still reads the real `PROD_*` secrets.
+ *  - the Mailpit override stays step-local and CI signing fixtures stay out of
+ *    the production preflight, which still reads the real `PROD_*` secrets.
  *
  * It reads the workflow as text rather than parsing YAML: the repository ships
  * no YAML parser, and the assertions are about indentation-scoped lines.
@@ -81,14 +81,14 @@ describe("Unit: release verification is bounded (ISS-201)", () => {
     expect(timeoutAtIndent(["    timeout-minutes: 60"], 4)).toBe(60);
   });

-  it("keeps the tighter step-level bound on the six verification gates", () => {
-    const step = stepNamed("Six Verification Gates");
+  it("keeps the tighter step-level bound on the verification gates", () => {
+    const step = stepNamed("Verification gates");
     expect(timeoutAtIndent(step, 8)).toBe(20);
     expect(step.some((line) => line.trim() === "run: bash scripts/verify.sh")).toBe(true);
   });

   it("selects Mailpit only for that verification step", () => {
-    const step = stepNamed("Six Verification Gates");
+    const step = stepNamed("Verification gates");
     expect(step.some((line) => line.trim() === "EMAIL_PROVIDER: mailpit")).toBe(true);
     expect(
       step.some((line) => line.trim() === 'EMAIL_ALLOW_MAILPIT_IN_PRODUCTION: "true"'),

 RUN  v3.2.7 /home/user/com

 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class 1468ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > counts protected tables from named and namespace imports 1ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > counts parenthesized table arguments and relational queries on member receivers 0ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > has no unclassified raw-SQL references to the protected tables 19ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > keeps every access class and protected-table name within the documented vocabulary 6ms
 ✓ tests/unit/release-audit-checks.test.ts > rejects invalid public URL profiles without changing the default contract 8ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: ISS-127 production email contract > blocks a missing or blank EMAIL_FROM 1ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: ISS-127 production email contract > blocks a missing CONTACT_EMAIL and a missing/short UNSUBSCRIBE_SECRET 1ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: ISS-127 production email contract > reports the mailpit escape hatch as a warning, not a clean pass 1ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: ISS-127 production email contract > blocks the mailpit override on a public launch 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: ISS-127 production email contract > keeps the staging mailpit exception nonblocking outside a public launch 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: ISS-127 production email contract > still blocks mailpit in production without the override 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit env-contract severity matrix (REL-AC-01/02) > passes a complete production env and reports no blocking failures 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit env-contract severity matrix (REL-AC-01/02) > blocks a missing or localhost database URL 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit env-contract severity matrix (REL-AC-01/02) > blocks http/localhost public URLs 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit env-contract severity matrix (REL-AC-01/02) > blocks dev-default/CI webhook secrets when the provider is enabled 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit env-contract severity matrix (REL-AC-01/02) > blocks dev-default S3 credentials and a missing cron secret 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit env-contract severity matrix (REL-AC-01/02) > blocks production email selections that cannot deliver (G-S04) 1ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit env-contract severity matrix (REL-AC-01/02) > passes when production names Resend with a key, even with a stale SMTP_HOST 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit env-contract severity matrix (REL-AC-01/02) > warns when the deliverables module is enabled without a daily LLM budget (ISS-157) 1ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit env-contract severity matrix (REL-AC-01/02) > distinguishes a local provider from a missing key 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit env-contract severity matrix (REL-AC-01/02) > does not certify a cleartext remote endpoint that carries a key 3ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit env-contract severity matrix (REL-AC-01/02) > does not call a public host with 'localhost' in it a local provider 1ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit env-contract severity matrix (REL-AC-01/02) > honours the legacy OPENAI_API_KEY alias instead of reporting a missing key 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit env-contract severity matrix (REL-AC-01/02) > describes keyless local generation as possible, not as unconditional 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit env-contract severity matrix (REL-AC-01/02) > warns without blocking when only optional integrations are absent 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit Neon URL diagnostics (DBM-AC-11) > blocks a runtime URL that is not postgres:// or postgresql:// 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit Neon URL diagnostics (DBM-AC-11) > warns when the runtime URL is pooled and the direct URL is missing 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit Neon URL diagnostics (DBM-AC-11) > accepts a direct endpoint configured only through a documented alias 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit Neon URL diagnostics (DBM-AC-11) > blocks reversed Neon endpoints and passes the correct pairing 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit Neon URL diagnostics (DBM-AC-11) > evaluates POSTGRES_URL as the runtime endpoint when DATABASE_URL is absent 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit Neon URL diagnostics (DBM-AC-11) > passes when the runtime URL is pooled and the direct URL is set 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit Neon URL diagnostics (DBM-AC-11) > blocks unverified TLS, identical roles and ambiguous URL options 3ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit security smoke (REL-AC-03) > fails a seeded secret console.log fixture and passes a clean file 1ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit security smoke (REL-AC-03) > enforces the OPENAI_* boundary outside llm-config.ts 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit security smoke (REL-AC-03) > rejects tracked credential files but allows .env.example 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit security smoke (REL-AC-03) > rejects hardcoded localhost URLs in production config 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit security smoke (REL-AC-03) > ignores trailing and block comments but still flags real config URLs (F13) 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit security smoke (REL-AC-03) > catches secret-ish values across multi-line console calls and DATABASE_URL (F13) 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit migration safety (REL-AC-04) > accepts a consistent journal, SQL files, and snapshots 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit migration safety (REL-AC-04) > fails a missing/orphaned migration file 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit migration safety (REL-AC-04) > fails a destructive op without an allowlist comment and accepts one with it 1ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: release audit migration safety (REL-AC-04) > fails when journaled migrations are not applied 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: verification-debt and report formatting > blocks an open debt row and passes an empty table 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: verification-debt and report formatting > still passes when the open-debt table is removed entirely (F9) 0ms
 ✓ tests/unit/release-audit-checks.test.ts > Unit: verification-debt and report formatting > renders a markdown section and detects block failures 0ms
 ✓ tests/unit/release-verification-bound.test.ts > Unit: release verification is bounded (ISS-201) > bounds the whole release job, not only the verify step 0ms
 ✓ tests/unit/release-verification-bound.test.ts > Unit: release verification is bounded (ISS-201) > only counts a timeout at the requested indentation 0ms
 ✓ tests/unit/release-verification-bound.test.ts > Unit: release verification is bounded (ISS-201) > keeps the tighter step-level bound on the verification gates 0ms
 ✓ tests/unit/release-verification-bound.test.ts > Unit: release verification is bounded (ISS-201) > selects Mailpit only for that verification step 0ms
 ✓ tests/unit/release-verification-bound.test.ts > Unit: release verification is bounded (ISS-201) > keeps the production preflight on the real PROD_* contract 0ms
 ✓ tests/unit/release-verification-bound.test.ts > Unit: release verification is bounded (ISS-201) > does not name Mailpit anywhere else in the workflow 0ms
 ✓ tests/unit/db-url-usage.test.ts > Unit: migration paths consume the direct URL helper (DBM-AC-05) > src/infrastructure/db/migrate.ts imports migrationDatabaseUrl 0ms
 ✓ tests/unit/db-url-usage.test.ts > Unit: migration paths consume the direct URL helper (DBM-AC-05) > drizzle.config.ts imports migrationDatabaseUrl 0ms
 ✓ tests/unit/db-url-usage.test.ts > Unit: migration paths consume the direct URL helper (DBM-AC-05) > scripts/check-migration-safety.ts imports migrationDatabaseUrl 0ms
 ✓ tests/unit/db-url-usage.test.ts > Unit: migration paths consume the direct URL helper (DBM-AC-05) > src/infrastructure/db/migrate.ts does not read the runtime URL directly 0ms
 ✓ tests/unit/db-url-usage.test.ts > Unit: migration paths consume the direct URL helper (DBM-AC-05) > drizzle.config.ts does not read the runtime URL directly 0ms
 ✓ tests/unit/db-url-usage.test.ts > Unit: migration paths consume the direct URL helper (DBM-AC-05) > scripts/check-migration-safety.ts does not read the runtime URL directly 0ms
 ✓ tests/unit/db-url-usage.test.ts > Unit: runtime client consumes the runtime URL helper (DBM-AC-03/04) > imports runtimeDatabaseUrl and resolveDatabaseClientOptions 0ms
 ✓ tests/unit/db-url-usage.test.ts > Unit: runtime client consumes the runtime URL helper (DBM-AC-03/04) > does not read DATABASE_URL directly 0ms
 ✓ tests/unit/db-url-usage.test.ts > Unit: readiness probe consumes the shared URL and option policy (ISS-300) > imports explicitRuntimeDatabaseUrl and resolveProbeClientOptions 0ms
 ✓ tests/unit/db-url-usage.test.ts > Unit: readiness probe consumes the shared URL and option policy (ISS-300) > does not read DATABASE_URL or POSTGRES_URL directly 0ms

 Test Files  4 passed (4)
      Tests  62 passed (62)
   Start at  21:04:08
   Duration  2.93s (transform 237ms, setup 47ms, collect 936ms, tests 1.53s, environment 0ms, prepare 154ms)
```

### Command 4

- **command**: `node_modules/.bin/vitest run tests/unit/{payments-outbound,pricing,checkout-navigation,store-policy}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T21:04:13.749Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > reports Stripe not_configured without calling fetch when the key is absent 4ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > creates a Stripe Checkout Session with auth, form body and idempotency headers 6ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > compacts oversized Stripe product carts and preserves shipping, tax, and the exact total 2ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > surfaces Stripe 4xx responses as non-retryable structured errors 2ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > surfaces Stripe 5xx responses as retryable structured errors 1ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > surfaces Stripe timeouts and transport failures as retryable errors 1ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > rejects an empty idempotency key before calling the provider 0ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > reports Conekta not_configured without calling fetch when the key is absent 1ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > creates a Conekta order with JSON body, vendor headers and idempotency key 2ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > treats an incomplete Conekta 2xx response missing 'currency' as ambiguous 1ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > treats an incomplete Conekta 2xx response missing 'hosted checkout URL' as ambiguous 1ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > surfaces Conekta 422 responses as non-retryable structured errors 1ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > delegates session creation through PaymentService 2ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > sends an explicit MXN denomination to Stripe regardless of the order locale 1ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > rejects Conekta USD before any outbound request 0ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > does not infer a missing Stripe response 'amount' from the requested order 1ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > does not infer a missing Stripe response 'currency' from the requested order 1ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > rejects a provider response that changes the order currency 0ms
 ✓ tests/unit/payments-outbound.test.ts > Payment currency and amount invariants > declares supported USD/MXN provider combinations 0ms
 ✓ tests/unit/payments-outbound.test.ts > Payment currency and amount invariants > requires all provider line items, shipping and tax to reconcile exactly 1ms
 ✓ tests/unit/payments-outbound.test.ts > Payment currency and amount invariants > rejects webhook amount or currency that differs from the immutable order snapshot 0ms
 ✓ tests/unit/payments-outbound.test.ts > Webhook payment status reconciliation > keeps 'succeeded' monotonic against 'pending' 0ms
 ✓ tests/unit/payments-outbound.test.ts > Webhook payment status reconciliation > keeps 'succeeded' monotonic against 'failed' 0ms
 ✓ tests/unit/payments-outbound.test.ts > Webhook payment status reconciliation > keeps 'refunded' monotonic against 'pending' 0ms
 ✓ tests/unit/payments-outbound.test.ts > Webhook payment status reconciliation > keeps 'refunded' monotonic against 'failed' 0ms
 ✓ tests/unit/payments-outbound.test.ts > Webhook payment status reconciliation > keeps 'failed' monotonic against 'pending' 0ms
 ✓ tests/unit/payments-outbound.test.ts > Webhook payment status reconciliation > keeps 'failed' monotonic against 'succeeded' 0ms
 ✓ tests/unit/payments-outbound.test.ts > Webhook payment status reconciliation > keeps 'succeeded' monotonic against 'refunded' 0ms
 ✓ tests/unit/payments-outbound.test.ts > Webhook payment status reconciliation > uses Stripe's attempted amount and marks a declined PaymentIntent retryable 1ms
 ✓ tests/unit/payments-outbound.test.ts > Checkout payment guards > maps the not-configured state to a catalog key without throwing 1ms
 ✓ tests/unit/payments-outbound.test.ts > Checkout payment guards > treats a cancelled replay as a failed attempt, not a settled checkout 0ms
 ✓ tests/unit/payments-outbound.test.ts > Checkout payment guards > derives a fresh, bounded order key for a cancelled attempt 1ms
 ✓ tests/unit/payments-outbound.test.ts > Checkout payment guards > scopes provider idempotency per order 0ms
 ✓ tests/unit/payments-outbound.test.ts > Checkout payment guards > keeps ambiguous failures pending and cancels definitive failures 0ms
 ✓ tests/unit/payments-outbound.test.ts > Checkout payment guards > derives a stable idempotency key from cart state 0ms
 ✓ tests/unit/payments-outbound.test.ts > Payment row update-or-insert > updates the existing row instead of inserting a duplicate external_id 1ms
 ✓ tests/unit/payments-outbound.test.ts > Payment row update-or-insert > inserts when no row exists for the external_id 0ms
 ✓ tests/unit/payments-outbound.test.ts > Payment row update-or-insert > does not downgrade a terminal webhook status when checkout persists late 2ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > calculates line item total accurately without float drift 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > applies fixed minor unit discounts up to the subtotal cap 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > applies basis points percentage discounts accurately 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > calculates comprehensive order totals with discount, tax, and shipping 1ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > formats currency minor units into formatted localized strings 20ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > tolerates an invalid locale without changing currency and rejects missing currency 4ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > flags a sale only when the compare-at price is strictly higher (ISS-113) 0ms
 ✓ tests/unit/checkout-navigation.test.ts > planCheckoutNavigation (ISS-105 client half) > sends the buyer to the provider redirectUrl when a session was created 0ms
 ✓ tests/unit/checkout-navigation.test.ts > planCheckoutNavigation (ISS-105 client half) > never presents a session_created order without a checkout URL as placed 0ms
 ✓ tests/unit/checkout-navigation.test.ts > planCheckoutNavigation (ISS-105 client half) > treats already_settled as a plain placed confirmation 0ms
 ✓ tests/unit/checkout-navigation.test.ts > planCheckoutNavigation (ISS-105 client half) > maps every CheckoutPaymentError code to a payment_error plan 0ms
 ✓ tests/unit/checkout-navigation.test.ts > planCheckoutNavigation (ISS-105 client half) > rethrows non-payment errors unchanged (by reference) 0ms
 ✓ tests/unit/checkout-navigation.test.ts > CHECKOUT_FAILURE_TRANSLATION_KEYS > covers every checkout payment error code exactly once 0ms
 ✓ tests/unit/checkout-navigation.test.ts > CHECKOUT_FAILURE_TRANSLATION_KEYS > resolves to an existing key in both message catalogs 0ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > charges the configured USD policy without converting its amounts 0ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > charges the configured MXN policy without converting its amounts 0ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > does not let negative or non-finite input produce a negative charge 0ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > uses the supplied currency policy for progress and shows nothing when policy is unset 0ms

 Test Files  4 passed (4)
      Tests  56 passed (56)
   Start at  21:04:12
   Duration  1.50s (transform 374ms, setup 33ms, collect 990ms, tests 64ms, environment 0ms, prepare 141ms)
```

### Command 5

- **command**: `node_modules/.bin/vitest run tests/integration/{checkout,checkout-identity,checkout-consent,payments-checkout,headless-api,webhooks}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T21:04:20.595Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > treats an empty guest-session cookie as absent on an anonymous first add 31ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > registers/logs in and browses the catalog with no cookie 71ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > completes browse → cart → reserve slot → checkout → order with Bearer + X-Cart-Id only 309ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > validates the checkout locale against the routing config (F3) 1ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > reassign validates assignee eligibility: active collaborator only (F2) 264ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > enforces the booking state machine on session status PATCHes (F7) 128ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > enforces collaborator revenue opacity and capability denial 72ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > shows full monetary fields to an admin token 51ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > generates admin prompt drafts and enforces catalog:manage 115ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > rejects unauthenticated account access 1ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > subscribes to the newsletter with consent and case-insensitive dedupe 102ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > never mutates on GET of an unsubscribe link, and unsubscribes idempotently on POST 51ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > keeps the customer's order scoped to their own account 117ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > requires consent first and rejects ambiguous web values before creating a cart 3ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > validates supplied addresses at the session boundary even without a cart 3ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > web: no cart, stock, order or payment changes before one corrected checkout 142ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > shippingAddress: no cart, stock, order or payment changes before one corrected checkout 133ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > billingAddress: no cart, stock, order or payment changes before one corrected checkout 198ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > web action rejects absent/partial consent before cart mutation 39ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {} 1ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":true} 1ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":true,"acceptPrivacy":false} 1ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":"true","acceptPrivacy":"true"} 0ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > web acceptance writes current locale versions and server time, ignoring forged versions 58ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API persists the same consent for a product cart 82ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > rejects a guest cart addition for a booking variant without an owned slot hold 15ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > live drafts fail closed in both transports without creating an order 68ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > handles paid replay after legal becomes live-unready without rewriting consent 130ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > handles cancelled replay after legal becomes live-unready without rewriting consent 81ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > idempotent order replays never rewrite acceptance; legacy/internal rows remain nullable 37ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects admin on owner pages and actions, including forged actor fields 288ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects customer on owner pages and actions, including forged actor fields 8ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects collaborator on owner pages and actions, including forged actor fields 7ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects anonymous on owner pages and actions, including forged actor fields 4ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > owner identity action reads its real session, persists and invalidates legal cache; stale edits are rejected 10ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > rejects an unsupported provider against the locked store currency before side effects 29ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > leaves order, payment, replay ledger and inventory unchanged for a signed wrong_currency success event 40ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > leaves order, payment, replay ledger and inventory unchanged for a signed wrong_amount success event 33ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > keeps a fresh MXN product, cart, checkout, order, and Conekta session in MXN 55ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > binds a pending legacy order exactly once before provider session creation 52ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > updates the checkout payment row on webhook instead of inserting a duplicate external_id 41ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > reconciles a webhook that wins the race with session persistence and serializes concurrent replays 65ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > reconciles historical session and intent rows using only explicit provider aliases 43ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > rejects payment-session and webhook identifiers already owned by another order 63ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > keeps a partial refund settled so a later success event can settle the order 49ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > does not let delayed failure or pending events downgrade success or refund 62ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > creates a fresh order after a definitive failure cancels the attempt 53ms
 ✓ tests/integration/checkout.test.ts > Integration: Idempotent Checkout and Point-in-Time Order Preservation > executes atomic checkout, creates immutable order snapshots, and clears cart 43ms
 ✓ tests/integration/checkout.test.ts > Integration: Idempotent Checkout and Point-in-Time Order Preservation > rejects a changed checkout cart snapshot before reserving stock or creating an order 50ms
 ✓ tests/integration/checkout.test.ts > Integration: Idempotent Checkout and Point-in-Time Order Preservation > rejects an unsafe stored shipping policy before reserving inventory 33ms
 ✓ tests/integration/webhooks.test.ts > Integration: Live Webhook HTTP Route Handlers > handles Stripe webhook POST request via live Next.js route handler 36ms
 ✓ tests/integration/webhooks.test.ts > Integration: Live Webhook HTTP Route Handlers > handles Conekta webhook POST request via live Next.js route handler 17ms
 ✓ tests/integration/checkout-identity.test.ts > Integration: order identity persistence (ISS-180) > stores user_id for a signed-in buyer while keeping the receipt address 5ms
 ✓ tests/integration/checkout-identity.test.ts > Integration: order identity persistence (ISS-180) > still stores a guest order with no user_id 4ms
 ✓ tests/integration/checkout-identity.test.ts > Integration: order identity persistence (ISS-180) > refuses an order with neither an owner nor a contact address 1ms

 Test Files  6 passed (6)
      Tests  55 passed (55)
   Start at  21:04:14
   Duration  6.24s (transform 1.10s, setup 32ms, collect 1.88s, tests 3.87s, environment 1ms, prepare 83ms)
```
