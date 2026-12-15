# command: git rev-parse HEAD HEAD^{tree} HEAD^ origin/main && git hash-object "$W"/{owned,remaining,totals,headless,races,drawer}.cjs && set -e; cat "$PRECHECK"; node_modules/.bin/tsx scripts/check-migration-safety.ts; node_modules/.bin/tsx scripts/deploy/verify-booking-0021.ts; npm run audit:settings && cat "$E2E_CONFIG" && node_modules/.bin/tsc --noEmit -p "$E2E_CONFIG" 2>&1 && node_modules/.bin/vitest run tests/unit/{payments-outbound,pricing,checkout-navigation,store-policy,openapi-spec,iss-156-access-inventory,order-authorization,order-proof}.test.ts --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/integration/{checkout-attempts,checkout-dispatch}.test.ts --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/integration/{checkout,checkout-identity,checkout-consent,payments-checkout,headless-api,webhooks,booking-engine,checkout-retirement,locale-payment-urls}.test.ts --reporter=verbose 2>&1 && node_modules/.bin/playwright test tests/e2e/checkout-{consent,journey,payment-states,retirement,country,retry}.spec.ts --retries=0 2>&1 && git diff --name-only HEAD^ HEAD && git hash-object tests/e2e/checkout-retry.spec.ts tests/helpers/{capture-checkout.cjs,checkout-attempt.ts,legal-app.ts} tests/integration/{checkout-attempts,checkout-dispatch}.test.ts tests/unit/payments-outbound.test.ts && set -e; for step in fence-red late-id-red; do echo "Historical excerpt: $step"; grep -E "^( × | ✓ | FAIL |AssertionError:| *Test Files| *Tests  )" "$EARLIER/dev/$step/test.log"; done; cat "$EARLIER/dispatch-hash" "$EARLIER/dispatch-hash2" && cat "$EARLIER/rebuild-first.diff"
# revision: f85847a (+1 dirty)
# runner: sandbox
# date: 2026-12-13T21:30:27.016Z
# exit: 0

# GH-275 — LOCAL-EVIDENCE

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD HEAD^{tree} HEAD^ origin/main && git hash-object "$W"/{owned,remaining,totals,headless,races,drawer}.cjs`
- **date**: 2026-12-13T21:30:27.016Z
- **exit**: 0

```text
f85847ae58c71ad720f916fc21bfe87263713dd8
7b9b2f155b32c50b9c8a85d0e6fdb4d13ae502ff
4fcffe0299e9eb24883494016d5c77064e80b346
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
- **date**: 2026-12-13T21:30:28.259Z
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

- **command**: `cat "$E2E_CONFIG" && node_modules/.bin/tsc --noEmit -p "$E2E_CONFIG" 2>&1`
- **date**: 2026-12-13T21:30:37.263Z
- **exit**: 0

```text
{"extends":"/home/user/com/tsconfig.json","compilerOptions":{"incremental":false},"include":["/home/user/com/next-env.d.ts","/home/user/com/tests/e2e/**/*.ts"],"exclude":["node_modules"]}
```

### Command 4

- **command**: `node_modules/.bin/vitest run tests/unit/{payments-outbound,pricing,checkout-navigation,store-policy,openapi-spec,iss-156-access-inventory,order-authorization,order-proof}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T21:30:41.588Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class 1147ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > counts protected tables from named and namespace imports 1ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > counts parenthesized table arguments and relational queries on member receivers 0ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > has no unclassified raw-SQL references to the protected tables 19ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > keeps every access class and protected-table name within the documented vocabulary 6ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > classifies non-object JSON null in a 2xx response as ambiguous for both providers 6ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > classifies non-object JSON false in a 2xx response as ambiguous for both providers 1ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > classifies non-object JSON +0 in a 2xx response as ambiguous for both providers 1ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > classifies non-object JSON 'OK' in a 2xx response as ambiguous for both providers 1ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > classifies non-object JSON [] in a 2xx response as ambiguous for both providers 2ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > reports Stripe not_configured without calling fetch when the key is absent 0ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > creates a Stripe Checkout Session with auth, form body and idempotency headers 1ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > compacts oversized Stripe product carts and preserves shipping, tax, and the exact total 1ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > surfaces Stripe 4xx responses as non-retryable structured errors 1ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > surfaces Stripe 5xx responses as retryable structured errors 0ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > surfaces Stripe timeouts and transport failures as retryable errors 1ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > rejects an empty idempotency key before calling the provider 0ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > reports Conekta not_configured without calling fetch when the key is absent 0ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > creates a Conekta order with JSON body, vendor headers and idempotency key 1ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > treats an incomplete Conekta 2xx response missing 'currency' as ambiguous 0ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > treats an incomplete Conekta 2xx response missing 'hosted checkout URL' as ambiguous 0ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > surfaces Conekta 422 responses as non-retryable structured errors 0ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > delegates session creation through PaymentService 1ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > sends an explicit MXN denomination to Stripe regardless of the order locale 1ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > rejects Conekta USD before any outbound request 0ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > does not infer a missing Stripe response 'amount' from the requested order 0ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > does not infer a missing Stripe response 'currency' from the requested order 0ms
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
 ✓ tests/unit/payments-outbound.test.ts > Checkout payment guards > maps the not-configured state to a catalog key without throwing 0ms
 ✓ tests/unit/payments-outbound.test.ts > Checkout payment guards > treats a cancelled replay as a failed attempt, not a settled checkout 0ms
 ✓ tests/unit/payments-outbound.test.ts > Checkout payment guards > derives a fresh, bounded order key for a cancelled attempt 1ms
 ✓ tests/unit/payments-outbound.test.ts > Checkout payment guards > scopes provider idempotency per order 0ms
 ✓ tests/unit/payments-outbound.test.ts > Checkout payment guards > keeps ambiguous failures pending and cancels definitive failures 0ms
 ✓ tests/unit/payments-outbound.test.ts > Checkout payment guards > derives a stable idempotency key from cart state 0ms
 ✓ tests/unit/payments-outbound.test.ts > Payment row update-or-insert > updates the existing row instead of inserting a duplicate external_id 1ms
 ✓ tests/unit/payments-outbound.test.ts > Payment row update-or-insert > inserts when no row exists for the external_id 0ms
 ✓ tests/unit/payments-outbound.test.ts > Payment row update-or-insert > does not downgrade a terminal webhook status when checkout persists late 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > is a valid OpenAPI 3.1.0 document with a dynamic server URL 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > documents every shipped /api/v1 route file 3ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > declares Bearer and cookie security schemes 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > requires the shared nonblank title and category UUID on both admin product operations 1ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > documents gallery UUIDs, ownership failures, the cap and legacy redirects 1ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > models the ISS-115 customization contracts 1ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > documents country validation on shipping and optional billing 1ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > distinguishes retired variants, currency, cart and pending payment conflicts at checkout 1ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > tells both API audiences to reconcile an ambiguous 2xx rather than start over 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > allows an unconfigured empty cart to expose a null currency without a fallback 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > keeps shipping and tax out of the checkout request contract (F1) 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > documents booking cart links and provider-not-configured checkout errors 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > requires explicit consent and documents 422/503 without client version inputs (ISS-126) 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > documents booking-cart authentication errors and the stock-based quantity range 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > describes the safe cart receipt, retirement and ambiguous booking recovery 1ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > documents the complete surface with no deferred endpoints 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > builds an agent pack with the dynamic base URL and all three recipes 0ms
 ✓ tests/unit/checkout-navigation.test.ts > planCheckoutNavigation (ISS-105 client half) > sends the buyer to the provider redirectUrl when a session was created 0ms
 ✓ tests/unit/checkout-navigation.test.ts > planCheckoutNavigation (ISS-105 client half) > never presents a session_created order without a checkout URL as placed 0ms
 ✓ tests/unit/checkout-navigation.test.ts > planCheckoutNavigation (ISS-105 client half) > treats already_settled as a plain placed confirmation 0ms
 ✓ tests/unit/checkout-navigation.test.ts > planCheckoutNavigation (ISS-105 client half) > maps every CheckoutPaymentError code to a payment_error plan 0ms
 ✓ tests/unit/checkout-navigation.test.ts > planCheckoutNavigation (ISS-105 client half) > rethrows non-payment errors unchanged (by reference) 0ms
 ✓ tests/unit/checkout-navigation.test.ts > CHECKOUT_FAILURE_TRANSLATION_KEYS > covers every checkout payment error code exactly once 0ms
 ✓ tests/unit/checkout-navigation.test.ts > CHECKOUT_FAILURE_TRANSLATION_KEYS > resolves to an existing key in both message catalogs 0ms
 ✓ tests/unit/order-proof.test.ts > Unit: order proof signing (ISS-181) > accepts a proof it just issued 0ms
 ✓ tests/unit/order-proof.test.ts > Unit: order proof signing (ISS-181) > refuses a proof issued for a different order 0ms
 ✓ tests/unit/order-proof.test.ts > Unit: order proof signing (ISS-181) > refuses a tampered order id inside the payload 0ms
 ✓ tests/unit/order-proof.test.ts > Unit: order proof signing (ISS-181) > refuses a tampered timestamp 0ms
 ✓ tests/unit/order-proof.test.ts > Unit: order proof signing (ISS-181) > refuses malformed input without throwing 1ms
 ✓ tests/unit/order-proof.test.ts > Unit: order proof signing (ISS-181) > expires 0ms
 ✓ tests/unit/order-proof.test.ts > Unit: order proof signing (ISS-181) > rejects a token from far in the future 0ms
 ✓ tests/unit/order-proof.test.ts > Unit: order proof cookie (ISS-181) > round-trips a proof through the cookie 0ms
 ✓ tests/unit/order-proof.test.ts > Unit: order proof cookie (ISS-181) > accumulates several orders, since a browser can place more than one 0ms
 ✓ tests/unit/order-proof.test.ts > Unit: order proof cookie (ISS-181) > does not duplicate the same proof 0ms
 ✓ tests/unit/order-proof.test.ts > Unit: order proof cookie (ISS-181) > bounds the cookie so it cannot grow without limit 0ms
 ✓ tests/unit/order-proof.test.ts > Unit: order proof cookie (ISS-181) > treats an absent or empty cookie as no proof 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > calculates line item total accurately without float drift 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > applies fixed minor unit discounts up to the subtotal cap 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > applies basis points percentage discounts accurately 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > calculates comprehensive order totals with discount, tax, and shipping 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > formats currency minor units into formatted localized strings 7ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > tolerates an invalid locale without changing currency and rejects missing currency 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > flags a sale only when the compare-at price is strictly higher (ISS-113) 0ms
 ✓ tests/unit/order-authorization.test.ts > Unit: order access for account-owned orders (ISS-181) > allows the owner 0ms
 ✓ tests/unit/order-authorization.test.ts > Unit: order access for account-owned orders (ISS-181) > denies a different signed-in customer 0ms
 ✓ tests/unit/order-authorization.test.ts > Unit: order access for account-owned orders (ISS-181) > denies an anonymous caller 0ms
 ✓ tests/unit/order-authorization.test.ts > Unit: order access for account-owned orders (ISS-181) > denies a guest proof against an account-owned order 0ms
 ✓ tests/unit/order-authorization.test.ts > Unit: order access for account-owned orders (ISS-181) > allows admin and owner, and denies a collaborator 0ms
 ✓ tests/unit/order-authorization.test.ts > Unit: order access for guest orders (ISS-181) > allows a matching guest email proof 0ms
 ✓ tests/unit/order-authorization.test.ts > Unit: order access for guest orders (ISS-181) > matches the email case-insensitively and ignoring whitespace 0ms
 ✓ tests/unit/order-authorization.test.ts > Unit: order access for guest orders (ISS-181) > denies a non-matching email 0ms
 ✓ tests/unit/order-authorization.test.ts > Unit: order access for guest orders (ISS-181) > denies when no proof was supplied 0ms
 ✓ tests/unit/order-authorization.test.ts > Unit: order access for guest orders (ISS-181) > does not treat an empty guestEmail on the order as matching an empty proof 0ms
 ✓ tests/unit/order-authorization.test.ts > Unit: order access for guest orders (ISS-181) > allows staff 0ms
 ✓ tests/unit/order-authorization.test.ts > Unit: order access for guest orders (ISS-181) > denies a signed-in customer who is not the owner of a guest order 0ms
 ✓ tests/unit/order-authorization.test.ts > Unit: a missing order is always denied (ISS-181) > denies null and undefined before any other branch 0ms
 ✓ tests/unit/order-authorization.test.ts > Unit: guest-provenable hint (ISS-181) > is true only for an existing order with no account 0ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > charges the configured USD policy without converting its amounts 0ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > charges the configured MXN policy without converting its amounts 0ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > does not let negative or non-finite input produce a negative charge 0ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > uses the supplied currency policy for progress and shows nothing when policy is unset 0ms

 Test Files  8 passed (8)
      Tests  109 passed (109)
   Start at  21:30:37
   Duration  3.66s (transform 447ms, setup 33ms, collect 1.61s, tests 1.23s, environment 0ms, prepare 87ms)
```

### Command 5

- **command**: `node_modules/.bin/vitest run tests/integration/{checkout-attempts,checkout-dispatch}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T21:30:51.712Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/checkout-attempts.test.ts > stripe USD: serializes 9999 + 1600 tax + 500 shipping = 12099 on both attempts 170ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe USD: serializes 10000 + 1600 tax + 0 shipping = 11600 on both attempts 116ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe USD: serializes 10001 + 1600 tax + 0 shipping = 11601 on both attempts 110ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe USD: serializes 10004 + 1601 tax + 0 shipping = 11605 on both attempts 105ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN: serializes 9999 + 1600 tax + 500 shipping = 12099 on both attempts 104ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN: serializes 10000 + 1600 tax + 0 shipping = 11600 on both attempts 115ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN: serializes 10001 + 1600 tax + 0 shipping = 11601 on both attempts 100ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN: serializes 10004 + 1601 tax + 0 shipping = 11605 on both attempts 93ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN: serializes 9999 + 1600 tax + 500 shipping = 12099 on both attempts 106ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN: serializes 10000 + 1600 tax + 0 shipping = 11600 on both attempts 120ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN: serializes 10001 + 1600 tax + 0 shipping = 11601 on both attempts 95ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN: serializes 10004 + 1601 tax + 0 shipping = 11605 on both attempts 106ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > keeps JSON null pending and recovers on the original key 118ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > keeps invalid JSON pending and recovers on the original key 82ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > keeps missing ID pending and recovers on the original key 69ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > keeps wrong amount pending and recovers on the original key 71ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > keeps wrong currency pending and recovers on the original key 76ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > releases a definitive rejection, then validates a fresh attempt 85ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > rejects increase after the initial read without placing or reserving 99ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > rejects decrease after the initial read without placing or reserving 90ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > rejects remove after the initial read without placing or reserving 169ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > rejects empty after the initial read without placing or reserving 90ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > serializes simultaneous fresh submits after two lookup misses 161ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > keeps JSON null pending and recovers on the original key 99ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > keeps invalid JSON pending and recovers on the original key 70ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > keeps missing ID pending and recovers on the original key 69ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > keeps wrong amount pending and recovers on the original key 79ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > keeps wrong currency pending and recovers on the original key 81ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > releases a definitive rejection, then validates a fresh attempt 98ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > rejects increase after the initial read without placing or reserving 104ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > rejects decrease after the initial read without placing or reserving 110ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > rejects remove after the initial read without placing or reserving 176ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > rejects empty after the initial read without placing or reserving 90ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > serializes simultaneous fresh submits after two lookup misses 157ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > keeps JSON null pending and recovers on the original key 82ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > keeps invalid JSON pending and recovers on the original key 82ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > keeps missing ID pending and recovers on the original key 90ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > keeps wrong amount pending and recovers on the original key 76ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > keeps wrong currency pending and recovers on the original key 68ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > releases a definitive rejection, then validates a fresh attempt 81ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > rejects increase after the initial read without placing or reserving 89ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > rejects decrease after the initial read without placing or reserving 91ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > rejects remove after the initial read without placing or reserving 192ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > rejects empty after the initial read without placing or reserving 88ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > serializes simultaneous fresh submits after two lookup misses 150ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > keeps JSON null pending and recovers on the original key 66ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > keeps invalid JSON pending and recovers on the original key 68ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > keeps missing ID pending and recovers on the original key 65ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > keeps wrong amount pending and recovers on the original key 66ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > keeps wrong currency pending and recovers on the original key 67ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > releases a definitive rejection, then validates a fresh attempt 77ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > rejects increase after the initial read without placing or reserving 89ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > rejects decrease after the initial read without placing or reserving 90ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > rejects remove after the initial read without placing or reserving 168ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > rejects empty after the initial read without placing or reserving 106ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > serializes simultaneous fresh submits after two lookup misses 148ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe: the committed order has only one in-flight session request 110ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta: the committed order has only one in-flight session request 107ms
 ✓ tests/integration/checkout-attempts.test.ts > does not issue a receipt or proof for a different guest on the same cart 77ms
 ✓ tests/integration/checkout-attempts.test.ts > will not replay a signed-in order or issue its proof to another buyer on the same web cart 80ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe: signed checkout.session.completed and duplicate delivery win over a late session response 142ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta: signed order.paid and duplicate delivery win over a late session response 104ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe: signed checkout.session.expired and duplicate delivery win over a late session response 81ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta: signed order.expired and duplicate delivery win over a late session response 86ms
 ✓ tests/integration/checkout-attempts.test.ts > reconciles a persisted session after a cart cleanup rollback without a second provider request 78ms
 ✓ tests/integration/checkout-dispatch.test.ts > does not open a session when cancellation wins just before dispatch 70ms
 ✓ tests/integration/checkout-dispatch.test.ts > fences a late success after dispatch ownership changes 129ms
{"level":"warn","time":"2026-12-13T21:30:51.444Z","scope":"checkout","msg":"Checkout dispatch release failed; waiting for expiry"}
 ✓ tests/integration/checkout-dispatch.test.ts > fences a late decline after dispatch ownership changes 123ms
 ✓ tests/integration/checkout-dispatch.test.ts > keeps a committed redirect even if releasing the dispatch lease fails 63ms
 ✓ tests/integration/checkout-dispatch.test.ts > does not append an unrelated pending session to an already settled intent 86ms

 Test Files  2 passed (2)
      Tests  70 passed (70)
   Start at  21:30:41
   Duration  9.63s (transform 606ms, setup 24ms, collect 766ms, tests 8.44s, environment 0ms, prepare 139ms)
```

### Command 6

- **command**: `node_modules/.bin/vitest run tests/integration/{checkout,checkout-identity,checkout-consent,payments-checkout,headless-api,webhooks,booking-engine,checkout-retirement,locale-payment-urls}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T21:31:02.826Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/checkout-retirement.test.ts > rejects an inactive selection before payment (mixed cart: false); removal works 716ms
 ✓ tests/integration/checkout-retirement.test.ts > rejects an inactive selection before payment (mixed cart: true); removal works 150ms
 ✓ tests/integration/checkout-retirement.test.ts > retire after reservation: allow a paid transition, recheck only a fresh attempt 98ms
 ✓ tests/integration/checkout-retirement.test.ts > retire after reservation: allow a cancelled transition, recheck only a fresh attempt 79ms
 ✓ tests/integration/checkout-retirement.test.ts > checks the complete set before reserving even part of it, including missing rows 53ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > retirement commits first; subsequent session event: null 149ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first; subsequent session event: completed 229ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first; subsequent session event: expired 192ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > retirement commits first; subsequent session event: null 226ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first; subsequent session event: completed 193ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first; subsequent session event: expired 186ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > commitStock waits on the lower UUID first even with descending input 100ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > releaseReservation waits on the lower UUID first even with descending input 96ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > import waits on the lower UUID first even with descending input 162ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > aggregates repeated and case-varied UUIDs, then honors settlement and release after retirement 39ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > calculates available slots and reserves a pending slot cleanly 32ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > revalidates slot availability on the reservation's single database connection 22ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > rejects an incompatible booking currency before creating a reservation 5ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > compensates only an owned, unlinked provisional booking hold 12ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > reserves a midnight slot advertised for an explicit collaborator 11ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > keeps slots inside the exact requested UTC window 3ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > allows adjacent active slots and ignores cancelled overlaps 6ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > rolls back a new guest cart when its first booking add fails stock validation 30ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > keeps booking cart lines linked to live holds and removes them after the order expires 94ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > clears only the checkout snapshot when another booking is added during the provider round trip 72ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > rolls back a guest-cart merge when a linked booking hold has expired 59ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > confirms the linked booking atomically when the payment webhook settles its order 112ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > rejects one of two concurrent reservations for the same slot 19ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > enforces active-slot overlap exclusion at the database under concurrent inserts 22ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > does not offer inactive collaborators even if their profile accepts bookings 11ms
 ✓ tests/integration/locale-payment-urls.test.ts > en,es-MX/always, API en: checkout redirects, verification mail and both compliance checks 292ms
 ✓ tests/integration/locale-payment-urls.test.ts > en,es-MX/always, API es-MX: checkout redirects, verification mail and both compliance checks 256ms
 ✓ tests/integration/locale-payment-urls.test.ts > en/always, API es-MX: checkout redirects, verification mail and both compliance checks 198ms
 ✓ tests/integration/locale-payment-urls.test.ts > es-MX/always, API default: checkout redirects, verification mail and both compliance checks 153ms
 ✓ tests/integration/locale-payment-urls.test.ts > en/never, API en: checkout redirects, verification mail and both compliance checks 167ms
 ✓ tests/integration/locale-payment-urls.test.ts > es-MX/never, API es-MX: checkout redirects, verification mail and both compliance checks 182ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > treats an empty guest-session cookie as absent on an anonymous first add 23ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > registers/logs in and browses the catalog with no cookie 73ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > completes browse → cart → reserve slot → checkout → order with Bearer + X-Cart-Id only 224ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > validates the checkout locale against the routing config (F3) 1ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > reassign validates assignee eligibility: active collaborator only (F2) 239ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > enforces the booking state machine on session status PATCHes (F7) 117ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > enforces collaborator revenue opacity and capability denial 56ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > shows full monetary fields to an admin token 46ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > generates admin prompt drafts and enforces catalog:manage 105ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > rejects unauthenticated account access 0ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > subscribes to the newsletter with consent and case-insensitive dedupe 57ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > never mutates on GET of an unsubscribe link, and unsubscribes idempotently on POST 30ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > keeps the customer's order scoped to their own account 89ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > requires consent first and rejects ambiguous web values before creating a cart 2ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > validates supplied addresses at the session boundary even without a cart 2ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > web: no cart, stock, order or payment changes before one corrected checkout 111ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > shippingAddress: no cart, stock, order or payment changes before one corrected checkout 119ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > billingAddress: no cart, stock, order or payment changes before one corrected checkout 171ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > web action rejects absent/partial consent before cart mutation 19ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {} 1ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":true} 0ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":true,"acceptPrivacy":false} 0ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":"true","acceptPrivacy":"true"} 0ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > web acceptance writes current locale versions and server time, ignoring forged versions 73ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API persists the same consent for a product cart 67ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > rejects a guest cart addition for a booking variant without an owned slot hold 20ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > live drafts fail closed in both transports without creating an order 76ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > handles paid replay after legal becomes live-unready without rewriting consent 104ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > handles cancelled replay after legal becomes live-unready without rewriting consent 67ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > idempotent order replays never rewrite acceptance; legacy/internal rows remain nullable 40ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects admin on owner pages and actions, including forged actor fields 367ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects customer on owner pages and actions, including forged actor fields 7ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects collaborator on owner pages and actions, including forged actor fields 10ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects anonymous on owner pages and actions, including forged actor fields 4ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > owner identity action reads its real session, persists and invalidates legal cache; stale edits are rejected 8ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > rejects an unsupported provider against the locked store currency before side effects 25ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > leaves order, payment, replay ledger and inventory unchanged for a signed wrong_currency success event 30ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > leaves order, payment, replay ledger and inventory unchanged for a signed wrong_amount success event 32ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > keeps a fresh MXN product, cart, checkout, order, and Conekta session in MXN 56ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > binds a pending legacy order exactly once before provider session creation 36ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > updates the checkout payment row on webhook instead of inserting a duplicate external_id 47ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > reconciles a webhook that wins the race with session persistence and serializes concurrent replays 42ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > reconciles historical session and intent rows using only explicit provider aliases 45ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > rejects payment-session and webhook identifiers already owned by another order 61ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > keeps a partial refund settled so a later success event can settle the order 84ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > does not let delayed failure or pending events downgrade success or refund 79ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > creates a fresh order after a definitive failure cancels the attempt 65ms
 ✓ tests/integration/checkout.test.ts > Integration: Idempotent Checkout and Point-in-Time Order Preservation > executes atomic checkout, creates immutable order snapshots, and clears cart 38ms
 ✓ tests/integration/checkout.test.ts > Integration: Idempotent Checkout and Point-in-Time Order Preservation > rejects a changed checkout cart snapshot before reserving stock or creating an order 39ms
 ✓ tests/integration/checkout.test.ts > Integration: Idempotent Checkout and Point-in-Time Order Preservation > rejects an unsafe stored shipping policy before reserving inventory 25ms
 ✓ tests/integration/webhooks.test.ts > Integration: Live Webhook HTTP Route Handlers > handles Stripe webhook POST request via live Next.js route handler 35ms
 ✓ tests/integration/webhooks.test.ts > Integration: Live Webhook HTTP Route Handlers > handles Conekta webhook POST request via live Next.js route handler 12ms
 ✓ tests/integration/checkout-identity.test.ts > Integration: order identity persistence (ISS-180) > stores user_id for a signed-in buyer while keeping the receipt address 4ms
 ✓ tests/integration/checkout-identity.test.ts > Integration: order identity persistence (ISS-180) > still stores a guest order with no user_id 3ms
 ✓ tests/integration/checkout-identity.test.ts > Integration: order identity persistence (ISS-180) > refuses an order with neither an owner nor a contact address 2ms

 Test Files  9 passed (9)
      Tests  91 passed (91)
   Start at  21:30:52
   Duration  10.63s (transform 1.25s, setup 32ms, collect 1.41s, tests 8.73s, environment 0ms, prepare 173ms)
```

### Command 7

- **command**: `node_modules/.bin/playwright test tests/e2e/checkout-{consent,journey,payment-states,retirement,country,retry}.spec.ts --retries=0 2>&1`
- **date**: 2026-12-13T21:31:35.913Z
- **exit**: 0

```text

Running 12 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/checkout-consent.spec.ts:4:1 › checkout exposes separate consent controls and the API rejects missing consent (2.6s)
  ✓   2 [chromium] › tests/e2e/checkout-journey.spec.ts:5:3 › Checkout journey without a configured payment provider › keeps the buyer's cart when checkout is unavailable (2.1s)
  ✓   3 [chromium] › tests/e2e/checkout-payment-states.spec.ts:5:3 › Checkout payment states (ISS-105 client half) › renders payment_failed while checkout remains blocked without a provider (1.3s)
  ✓   4 [chromium] › tests/e2e/checkout-payment-states.spec.ts:18:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner (1.1s)
  ✓   5 [chromium] › tests/e2e/checkout-payment-states.spec.ts:28:3 › Checkout payment states (ISS-105 client half) › ignores payment params outside the allowlist (1.4s)
  ✓   6 [chromium] › tests/e2e/checkout-payment-states.spec.ts:36:3 › Checkout payment states (ISS-105 client half) › unconfigured checkout shows the unavailable state and preserves the cart (1.2s)
  ✓   7 [chromium] › tests/e2e/checkout-country.spec.ts:25:3 › en: correct an invalid country inline and place exactly one order (3.9s)
  ✓   8 [chromium] › tests/e2e/checkout-country.spec.ts:25:3 › es-MX: correct an invalid country inline and place exactly one order (2.8s)
  ✓   9 [chromium] › tests/e2e/checkout-retirement.spec.ts:25:3 › en: retire a variant after opening checkout, remove it and order only the other line (2.1s)
  ✓  10 [chromium] › tests/e2e/checkout-retirement.spec.ts:25:3 › es-MX: retire a variant after opening checkout, remove it and order only the other line (2.2s)
  ✓  11 [chromium] › tests/e2e/checkout-retry.spec.ts:25:3 › en: announce an unknown session result, then recover the same order (2.8s)
  ✓  12 [chromium] › tests/e2e/checkout-retry.spec.ts:25:3 › es-MX: announce an unknown session result, then recover the same order (1.8s)

  12 passed (32.5s)
```

### Command 8

- **command**: `git diff --name-only HEAD^ HEAD && git hash-object tests/e2e/checkout-retry.spec.ts tests/helpers/{capture-checkout.cjs,checkout-attempt.ts,legal-app.ts} tests/integration/{checkout-attempts,checkout-dispatch}.test.ts tests/unit/payments-outbound.test.ts`
- **date**: 2026-12-13T21:31:35.923Z
- **exit**: 0

```text
README.md
docs/adr/ADR-008-cart-guest-checkout.md
docs/architecture/DOMAIN-MAP.md
docs/architecture/INTEGRATIONS.md
docs/domains/identity-auth.md
docs/domains/payments.md
docs/guides/HEADLESS-API.md
docs/security/SECURITY.md
docs/specs/PAGES_SPEC.md
src/modules/api/agent-spec.ts
src/modules/api/openapi.ts
src/modules/checkout/service.ts
src/modules/orders/service.ts
src/modules/payments/checkout.ts
src/modules/payments/conekta.ts
src/modules/payments/service.ts
src/modules/payments/stripe.ts
src/modules/payments/types.ts
tests/e2e/checkout-retry.spec.ts
tests/fixtures/iss-156-access-inventory.ts
tests/helpers/capture-checkout.cjs
tests/helpers/checkout-attempt.ts
tests/helpers/legal-app.ts
tests/integration/checkout-attempts.test.ts
tests/integration/checkout-dispatch.test.ts
tests/unit/openapi-spec.test.ts
tests/unit/payments-outbound.test.ts
cd451242eee741a3635ed55d6eb4f1407633a72e
e9908e4c02ee805af027b4773d7c0367173ff667
a720063183a8d6710688668787f7f7faabbf71e4
400054819d3f6698209615c48928e6de505101b9
8992434319a3c8d7192489ab0d59c6f76996d00d
29c187ac86fcf3ee7407c47163824098a9ff0d7e
99e6b2fc8efb80354844293f45a875611672cd84
```

### Command 9

- **command**: `set -e; for step in fence-red late-id-red; do echo "Historical excerpt: $step"; grep -E "^( × | ✓ | FAIL |AssertionError:| *Test Files| *Tests  )" "$EARLIER/dev/$step/test.log"; done; cat "$EARLIER/dispatch-hash" "$EARLIER/dispatch-hash2"`
- **date**: 2026-12-13T21:31:35.931Z
- **exit**: 0

```text
Historical excerpt: fence-red
 × tests/integration/checkout-dispatch.test.ts > does not open a session when cancellation wins just before dispatch 114ms
 ✓ tests/integration/checkout-dispatch.test.ts > fences a late success after dispatch ownership changes 172ms
 ✓ tests/integration/checkout-dispatch.test.ts > fences a late decline after dispatch ownership changes 143ms
 × tests/integration/checkout-dispatch.test.ts > keeps a committed redirect even if releasing the dispatch lease fails 67ms
 FAIL  tests/integration/checkout-dispatch.test.ts > does not open a session when cancellation wins just before dispatch
AssertionError: expected [ { …(3) } ] to have a length of +0 but got 1
 FAIL  tests/integration/checkout-dispatch.test.ts > keeps a committed redirect even if releasing the dispatch lease fails
AssertionError: internal_error: expected 500 to be 409 // Object.is equality
 Test Files  1 failed (1)
      Tests  2 failed | 2 passed (4)
Historical excerpt: late-id-red
 × tests/integration/checkout-dispatch.test.ts > does not open a session when cancellation wins just before dispatch 113ms
 ✓ tests/integration/checkout-dispatch.test.ts > fences a late success after dispatch ownership changes 141ms
 ✓ tests/integration/checkout-dispatch.test.ts > fences a late decline after dispatch ownership changes 132ms
 × tests/integration/checkout-dispatch.test.ts > keeps a committed redirect even if releasing the dispatch lease fails 65ms
 × tests/integration/checkout-dispatch.test.ts > does not append an unrelated pending session to an already settled intent 124ms
 FAIL  tests/integration/checkout-dispatch.test.ts > does not open a session when cancellation wins just before dispatch
AssertionError: expected [ { …(3) } ] to have a length of +0 but got 1
 FAIL  tests/integration/checkout-dispatch.test.ts > keeps a committed redirect even if releasing the dispatch lease fails
AssertionError: internal_error: expected 500 to be 409 // Object.is equality
 FAIL  tests/integration/checkout-dispatch.test.ts > does not append an unrelated pending session to an already settled intent
AssertionError: expected [ { order: { …(19) }, …(2) }, …(1) ] to have a length of 1 but got 2
 Test Files  1 failed (1)
      Tests  3 failed | 2 passed (5)
81cbdcf1cf756ea9c3d0055adbc64497457018ec
29c187ac86fcf3ee7407c47163824098a9ff0d7e
```

### Command 10

- **command**: `cat "$EARLIER/rebuild-first.diff"`
- **date**: 2026-12-13T21:31:35.937Z
- **exit**: 0

```text
--- a/src/modules/checkout/service.ts
+++ b/src/modules/checkout/service.ts
@@ -1,5 +1,4 @@
 import { DomainError } from "@/infrastructure/errors/domain-error";
-import { createLogger } from "@/infrastructure/logging/logger";
 import { z } from "zod";
 import { cartService } from "@/modules/cart/service";
 import { assertCheckoutBuyer, orderService } from "@/modules/orders/service";
@@ -31,8 +30,6 @@
 import { readLegalBundle } from "@/modules/compliance/repository";
 import { StoreCurrencySchema, type StoreCurrency } from "@/modules/store-currency/types";

-const logger = createLogger("checkout");
-
 /** Fresh order attempts allowed for one submit after cancelled replays. */
 const MAX_CHECKOUT_ATTEMPTS = 3;

@@ -217,17 +214,6 @@
   provider = order.paymentProvider ?? provider;
   if (replayAction === "settled") return settled(order, provider);

-  // An unbound legacy order may already have a payment. Do not substitute a
-  // different provider when that original account is no longer configured.
-  if (!order.paymentProvider) {
-    const historical = (await orderService.getOrderById(order.id))?.payments[0]?.provider;
-    provider =
-      historical === "stripe" || historical === "conekta"
-        ? historical
-        : requireConfiguredProvider(input.paymentProvider, order.currency);
-  }
-  provider = await orderService.bindPaymentProvider(order.id, provider);
-
   // Cart serialization ends at order commit. A second submit can also arrive
   // *after* that commit but before the first session response. Use the order
   // itself to elect one caller, never a transaction spanning provider HTTP.
@@ -238,12 +224,10 @@
     assertCheckoutBuyer(current, checkoutInput);
     if (current.status === "cancelled") throw new CheckoutPaymentError("payment_failed", provider);
     if (planCheckoutReplay(current.status) === "settled") return settled(current, provider);
-    if (!dispatchId) throw new CheckoutPaymentError("payment_pending", provider);
-    if (!paymentService.isConfigured(provider)) {
-      throw new CheckoutPaymentError("payment_not_configured", provider);
-    }
-
-    const result = await dispatchPayment(input, current, provider, dispatchId);
+    if (!dispatchId)
+      throw new CheckoutPaymentError("payment_pending", current.paymentProvider ?? provider);
+
+    const result = await dispatchPayment(input, current, dispatchId);
     try {
       await cartService.clearCheckoutSnapshot(cart.id, checkoutCartSnapshot);
     } catch (error) {
@@ -253,15 +237,7 @@
     }
     return result;
   } finally {
-    if (dispatchId) {
-      try {
-        await orderService.releaseCheckoutDispatch(order.id, dispatchId);
-      } catch {
-        // The lease expires on its own. Do not turn a committed redirect (or
-        // the original provider outcome) into an apparent checkout failure.
-        logger.warn("Checkout dispatch release failed; waiting for expiry");
-      }
-    }
+    if (dispatchId) await orderService.releaseCheckoutDispatch(order.id, dispatchId);
   }
 }

@@ -283,9 +259,21 @@
 async function dispatchPayment(
   input: CheckoutSessionInput,
   order: PaymentOrder,
-  provider: PaymentProviderName,
   dispatchId: string,
 ): Promise<CheckoutSessionResult> {
+  const historicalProvider = order.payments[0]?.provider;
+  const providerPreference =
+    order.paymentProvider ??
+    (historicalProvider === "stripe" || historicalProvider === "conekta"
+      ? historicalProvider
+      : requireConfiguredProvider(input.paymentProvider, order.currency));
+  const provider = await orderService.bindPaymentProvider(order.id, providerPreference);
+  if (!paymentService.isConfigured(provider)) {
+    // Never create or rebind to an unconfigured provider. Keep the existing
+    // cart/order intact and let the owner restore the provider configuration.
+    throw new CheckoutPaymentError("payment_not_configured", provider);
+  }
+
   const shipping = order.addresses.find((address) => address.type === "shipping");
   const paymentItems: NonNullable<PaymentOrderInput["items"]> = order.items.map((item) => ({
     title: item.productTitle,
--- a/src/modules/orders/service.ts
+++ b/src/modules/orders/service.ts
@@ -20,11 +20,7 @@
 } from "@/modules/store-currency/service";
 import type { CurrencyCode } from "../pricing/types";
 import { BOOKING_PROVISIONAL_HOLD_TTL_MS } from "@/modules/booking/constants";
-import {
-  PROVIDER_TIMEOUT_MS,
-  providerSupportsCurrency,
-  type PaymentProviderName,
-} from "@/modules/payments/types";
+import { providerSupportsCurrency, type PaymentProviderName } from "@/modules/payments/types";
 import { canAccessOrder, type AuthorizableOrder } from "./authorization";
 import { CheckoutInput, CheckoutInputSchema, OrderStatus } from "./types";

@@ -147,9 +143,7 @@
       }
       if (
         expectedCartSnapshot &&
-        (!cart ||
-          (cart.userId && cart.userId !== input.userId?.toLowerCase()) ||
-          !matchesCheckoutCartSnapshot(cart.items, expectedCartSnapshot))
+        (!cart || !matchesCheckoutCartSnapshot(cart.items, expectedCartSnapshot))
       ) {
         throw new DomainError(
           "cart_changed",
@@ -371,7 +365,7 @@
       .update(orders)
       .set({
         metadata: sql`jsonb_set(${orders.metadata}, '{checkoutDispatch}', jsonb_build_object(
-          'id', ${id}::text, 'expiresAt', clock_timestamp() + ${2 * PROVIDER_TIMEOUT_MS}::int * interval '1 millisecond'
+          'id', ${id}::text, 'expiresAt', clock_timestamp() + interval '60 seconds'
         ))`,
       })
       .where(
--- a/src/modules/payments/checkout.ts
+++ b/src/modules/payments/checkout.ts
@@ -81,8 +81,7 @@
 /**
  * Derives the next order attempt key after a cancelled order. Keying off the
  * cancelled order id keeps concurrent retries idempotent: both derive the same
- * next key. Checkout checks that key again under the cart lock; the UNIQUE
- * `orders.idempotency_key` constraint is the final database backstop.
+ * next key and the UNIQUE `orders.idempotency_key` constraint picks a winner.
  */
 export function nextOrderAttemptKey(baseKey: string, cancelledOrderId: string): string {
   return `${baseKey}_r_${cancelledOrderId}`;
--- a/src/modules/payments/conekta.ts
+++ b/src/modules/payments/conekta.ts
@@ -6,8 +6,6 @@
   PaymentProviderError,
   WebhookValidationError,
   PaymentSessionResult,
-  PROVIDER_TIMEOUT_MS,
-  isSecureProviderUrl,
   readSessionResponse,
   requireIdempotencyKey,
   toHttpPaymentError,
@@ -16,6 +14,15 @@
 } from "./types";

 const CONEKTA_ORDERS_URL = "https://api.conekta.io/orders";
+const PROVIDER_TIMEOUT_MS = 30_000;
+
+function isSecureProviderUrl(value: string): boolean {
+  try {
+    return new URL(value).protocol === "https:";
+  } catch {
+    return false;
+  }
+}

 /**
  * Resolves the Conekta webhook verification secret (ISS-122).
@@ -244,6 +251,7 @@
       !checkout ||
       typeof checkout !== "object" ||
       !("url" in checkout) ||
+      typeof checkout.url !== "string" ||
       !isSecureProviderUrl(checkout.url)
     ) {
       throw new PaymentProviderError({
--- a/src/modules/payments/service.ts
+++ b/src/modules/payments/service.ts
@@ -20,7 +20,6 @@
   PaymentSessionCreated,
   PaymentSessionResult,
   ParsedWebhookEvent,
-  isSecureProviderUrl,
   providerSupportsCurrency,
   validatePaymentOrder,
 } from "./types";
@@ -66,6 +65,15 @@
     return existingStatus ?? incomingStatus;
   }
   return incomingStatus;
+}
+
+function isSecureProviderUrl(value: unknown): value is string {
+  if (typeof value !== "string") return false;
+  try {
+    return new URL(value).protocol === "https:";
+  } catch {
+    return false;
+  }
 }

 function addIdentifier(ids: Set<string>, value: unknown): void {
@@ -214,8 +222,9 @@
 }

 /**
- * Store-level upsert by external_id. Hosted checkout and webhooks use the
- * locked, alias-aware persistence paths in PaymentService below.
+ * Update-or-insert by external_id. This is the only write path for payment rows:
+ * checkout stores the created session, and webhooks update the same row rather
+ * than inserting a duplicate (external_id is UNIQUE).
  */
 export async function upsertPaymentRecord(
   input: PaymentRecordValues & { externalId: string },
@@ -449,10 +458,6 @@

       const matchingPayments = paymentRowsMatchingIdentifiers(sessionIdentifiers, orderPayments);
       if (matchingPayments.length === 0) {
-        // A signed settlement may concern a different provider identifier.
-        // Never append a new pending payment to a settled order, or infer an
-        // alias without evidence. Explicit matches below can still be enriched.
-        if (order.status !== "pending_payment") return order.status;
         await tx.insert(payments).values({
           orderId,
           provider,
--- a/src/modules/payments/stripe.ts
+++ b/src/modules/payments/stripe.ts
@@ -7,8 +7,6 @@
   PaymentProviderError,
   WebhookValidationError,
   PaymentSessionResult,
-  PROVIDER_TIMEOUT_MS,
-  isSecureProviderUrl,
   readSessionResponse,
   requireIdempotencyKey,
   toHttpPaymentError,
@@ -17,6 +15,15 @@
 } from "./types";

 const STRIPE_CHECKOUT_SESSIONS_URL = "https://api.stripe.com/v1/checkout/sessions";
+const PROVIDER_TIMEOUT_MS = 30_000;
+
+function isSecureProviderUrl(value: string): boolean {
+  try {
+    return new URL(value).protocol === "https:";
+  } catch {
+    return false;
+  }
+}

 const STRIPE_MAX_LINE_ITEMS = 100;

@@ -332,6 +339,7 @@
       !payload.currency.trim() ||
       (payload.status != null && typeof payload.status !== "string") ||
       (payload.payment_status != null && typeof payload.payment_status !== "string") ||
+      typeof payload.url !== "string" ||
       !isSecureProviderUrl(payload.url)
     ) {
       throw new PaymentProviderError({
--- a/src/modules/payments/types.ts
+++ b/src/modules/payments/types.ts
@@ -7,8 +7,6 @@
 }

 export type PaymentProviderName = "stripe" | "conekta";
-
-export const PROVIDER_TIMEOUT_MS = 30_000;

 /** Enabled provider/currency pairs for this product; unsupported requests fail before order side effects. */
 export const PROVIDER_SUPPORTED_CURRENCIES = {
@@ -191,15 +189,6 @@
   }
 }

-export function isSecureProviderUrl(value: unknown): value is string {
-  if (typeof value !== "string") return false;
-  try {
-    return new URL(value).protocol === "https:";
-  } catch {
-    return false;
-  }
-}
-
 /** A 2xx reply can still be empty, truncated or a JSON scalar. The provider
  * may already have opened a session. Never treat these as a decline. */
 export async function readSessionResponse(
```
