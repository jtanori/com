# command: git rev-parse HEAD HEAD^{tree} HEAD^ origin/main && git hash-object "$W"/{owned,remaining,totals,headless,races,drawer}.cjs && set -e; cat "$PRECHECK"; node_modules/.bin/tsx scripts/check-migration-safety.ts; node_modules/.bin/tsx scripts/deploy/verify-booking-0021.ts; npm run audit:settings; npm run catalog:check; npm run audit:design-system -- --error; npm run theme:check && cat "$E2E_CONFIG" && node_modules/.bin/tsc --noEmit -p "$E2E_CONFIG" 2>&1 && node_modules/.bin/vitest run tests/unit/{store-policy,store-currency,cart-drawer-logic,checkout-navigation,order-authorization,order-proof,iss-156-access-inventory,payments-outbound,pricing,openapi-spec}.test.ts tests/unit/{storefront-facts,pdp-split}.test.tsx --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/unit/store-policy.test.ts tests/integration/storefront-facts.test.tsx tests/integration/checkout-{attempts,consumption,shipping}.test.ts --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/integration/{cart,cart-transports,booking-engine,checkout,checkout-identity,checkout-consent,checkout-dispatch,checkout-retirement,headless-api,payments-checkout,catalog-storefront,webhooks}.test.ts --reporter=verbose 2>&1 && node_modules/.bin/playwright test tests/e2e/checkout-{confirmation,retry}.spec.ts tests/e2e/{storefront-facts,catalog-promotions}.spec.ts --retries=0 2>&1 && node_modules/.bin/playwright test tests/e2e/checkout-{journey,payment-states,retirement,country,consent}.spec.ts --retries=0 2>&1 && THEME_PACKS=atelier-sample node_modules/.bin/playwright test tests/e2e/{cart-sync-usd,cart-sync-mxn,checkout-retry}.spec.ts --grep "lost committed add|accepted sibling edits|unknown session result" --retries=0 2>&1 && THEME_PACKS=editorial-reference node_modules/.bin/playwright test tests/e2e/{cart-sync-usd,cart-sync-mxn,checkout-retry}.spec.ts --grep "lost committed add|accepted sibling edits|unknown session result" --retries=0 2>&1 && THEME_PACKS= node_modules/.bin/playwright test --config "$OBS/playwright.config.ts" --retries=0 2>&1 && npm run test:e2e:locales 2>&1 && set -e; git diff --name-only HEAD^ HEAD; echo "Corrected regression files, in capture order:"; while read -r f; do echo "$f"; git hash-object -- "$f"; done < "$TEST_PATHS"; echo "Additional copy monitor:"; git hash-object "$OBS"/{playwright.config,copy.spec}.ts && cat "$OBS/playwright.config.ts" "$OBS/copy.spec.ts" && set -e; echo "Historical excerpts: strict fixture problem, corrected Vitest assertions and strict browser copy (not another test run)"; grep "^ReferenceError: db is not defined" "$HISTORY_ROOT/controls/tests.private"; grep "^AssertionError: expected" "$HISTORY_ROOT/adjusted/tests.private"; grep -E "[+-] +\"(quantity|thresholdInCents|checkoutProvider)\":" "$HISTORY_ROOT/adjusted/tests.private"; grep -E "^ *(Checkout uses Stripe[.]|El pago se procesa a través de Stripe[.]|Proveedor de pago: Stripe|Checkout provider: Stripe)" "$HISTORY_ROOT/controls/browser.private" && cat "$HISTORY_ROOT/initial.patch"
# revision: c408cfc (+1 dirty)
# runner: sandbox
# date: 2026-12-13T22:07:30.866Z
# exit: 0

# GH-275 — LOCAL-EVIDENCE

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD HEAD^{tree} HEAD^ origin/main && git hash-object "$W"/{owned,remaining,totals,headless,races,drawer}.cjs`
- **date**: 2026-12-13T22:07:30.866Z
- **exit**: 0

```text
c408cfc206587edd8ed03036bba8720e818d1bf6
9235d5b2da80bbbd2d817697365160bb789c3612
97993f8b1c67d49b4fda8207cfe7686c06f98244
bf97400ae18b5b643d25401e21bbc66c3013cc39
d5093b8009cfa2cbc4b0061be04f462f915a1947
900aeda4a6c84a17de6e8eac66b7d11745eefb36
19473564fec1f8b619df7567dff2d8c209bfcb8f
519fea563b3eb05f0803d6b7788c46ff1fc535d4
1a8e708f470ceabf52bfddb7b21ce8ab3cc7d210
4ec0f7fc915ae46b278aa403784f68b2005b6125
```

### Command 2

- **command**: `set -e; cat "$PRECHECK"; node_modules/.bin/tsx scripts/check-migration-safety.ts; node_modules/.bin/tsx scripts/deploy/verify-booking-0021.ts; npm run audit:settings; npm run catalog:check; npm run audit:design-system -- --error; npm run theme:check`
- **date**: 2026-12-13T22:07:33.195Z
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

> commerce-starter@0.1.0 catalog:check
> tsx scripts/generate-component-catalog.ts --check

[catalog] OK

> commerce-starter@0.1.0 audit:design-system
> tsx scripts/audit/design-system.ts --error

[design-system] palette: 14 finding(s)
[design-system] inline-style: 3 finding(s)
[design-system] raw-element: 23 finding(s)
[design-system] surface-size: 3 finding(s)
[design-system] mode=error newErrors=0 warnings=2 report=reports/design-system-audit.md

> commerce-starter@0.1.0 theme:check
> tsx scripts/generate-theme-css.ts --check

Theme CSS is current (75439 bytes; 8106 bytes gzip).
```

### Command 3

- **command**: `cat "$E2E_CONFIG" && node_modules/.bin/tsc --noEmit -p "$E2E_CONFIG" 2>&1`
- **date**: 2026-12-13T22:07:42.755Z
- **exit**: 0

```text
{"extends":"/home/user/com/tsconfig.json","compilerOptions":{"incremental":false},"include":["/home/user/com/next-env.d.ts","/home/user/com/tests/e2e/**/*.ts"],"exclude":["node_modules"]}
```

### Command 4

- **command**: `node_modules/.bin/vitest run tests/unit/{store-policy,store-currency,cart-drawer-logic,checkout-navigation,order-authorization,order-proof,iss-156-access-inventory,payments-outbound,pricing,openapi-spec}.test.ts tests/unit/{storefront-facts,pdp-split}.test.tsx --reporter=verbose 2>&1`
- **date**: 2026-12-13T22:07:46.821Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class 1207ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > counts protected tables from named and namespace imports 1ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > counts parenthesized table arguments and relational queries on member receivers 0ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > has no unclassified raw-SQL references to the protected tables 19ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > keeps every access class and protected-table name within the documented vocabulary 6ms
 ✓ tests/unit/storefront-facts.test.tsx > applies the existing checkout rule inclusively to the explicit 10,000 fixture 0ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, en > requires an explicit policy and denomination, not the legacy default 15ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, en > renders the supplied USD threshold inclusively with Money and no fulfillment promise 18ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, en > renders the supplied MXN threshold inclusively with Money and no fulfillment promise 3ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, en > handles a zero fee or threshold without inventing a minimum and respects the switch 2ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, es-MX > requires an explicit policy and denomination, not the legacy default 7ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, es-MX > renders the supplied USD threshold inclusively with Money and no fulfillment promise 2ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, es-MX > renders the supplied MXN threshold inclusively with Money and no fulfillment promise 2ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, es-MX > handles a zero fee or threshold without inventing a minimum and respects the switch 1ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > keeps the client controller below the surface budget and delegates all four regions 9ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > #275: keeps the retired display price but no action, selected ID, booking or sale 3ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > renders localized gallery semantics and stock state 0ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > keeps sale, variant, customization, quantity, and stock behavior in the buy box 3ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > renders specifications and supplemental details without commerce mutations 1ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > #275: eligibility and reviewed policy links for physical products 5ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > #275: eligibility and reviewed policy links for digital products 4ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > #275: eligibility and reviewed policy links for service products 6ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > #275: eligibility and reviewed policy links for booking products 4ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > #275: eligibility and reviewed policy links for undefined products 4ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > omits the booking region when no server-rendered picker is applicable 0ms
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
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > delegates session creation through PaymentService 0ms
 ✓ tests/unit/payments-outbound.test.ts > Outbound payment session creation > sends an explicit MXN denomination to Stripe regardless of the order locale 0ms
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
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > documents every shipped /api/v1 route file 2ms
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
 ✓ tests/unit/store-currency.test.ts > store currency profile input > requires explicit price review and post-live authorization flags 2ms
 ✓ tests/unit/store-currency.test.ts > store currency shipping policies > normalizes only valid USD and MXN policies 1ms
 ✓ tests/unit/store-currency.test.ts > store currency shipping policies > rejects shipping policies whose largest charged subtotal overflows an order 0ms
 ✓ tests/unit/store-currency.test.ts > store currency shipping policies > never borrows another currency's shipping policy 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > calculates line item total accurately without float drift 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > applies fixed minor unit discounts up to the subtotal cap 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > applies basis points percentage discounts accurately 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > calculates comprehensive order totals with discount, tax, and shipping 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > formats currency minor units into formatted localized strings 0ms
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
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > does not advertise a minimum when the configured charge is always zero: {"standardInCents":0,"freeThresholdInCents":13457} 0ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > does not advertise a minimum when the configured charge is always zero: {"standardInCents":875,"freeThresholdInCents":0} 0ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > uses the supplied currency policy for progress and shows nothing when policy is unset 0ms
 ✓ tests/unit/cart-drawer-logic.test.ts > cart drawer checkout eligibility > keeps checkout enabled for a configured, non-empty cart 0ms
 ✓ tests/unit/cart-drawer-logic.test.ts > cart drawer checkout eligibility > disables checkout for an empty cart 0ms
 ✓ tests/unit/cart-drawer-logic.test.ts > cart drawer checkout eligibility > disables checkout for a missing currency 0ms
 ✓ tests/unit/cart-drawer-logic.test.ts > cart drawer checkout eligibility > disables checkout for a missing shipping policy 0ms
 ✓ tests/unit/cart-drawer-logic.test.ts > cart drawer checkout eligibility > disables checkout for mixed currencies 0ms
 ✓ tests/unit/cart-drawer-logic.test.ts > cart drawer checkout eligibility > disables checkout for a retired line 0ms
 ✓ tests/unit/cart-drawer-logic.test.ts > cart drawer checkout eligibility > allows a saved order after retirement or a policy change, never an invalid receipt 0ms
 ✓ tests/unit/cart-drawer-logic.test.ts > cart drawer error messages > maps configuration and checkout errors to actionable messages 0ms
 ✓ tests/unit/cart-drawer-logic.test.ts > cart drawer error messages > reports a server currency mismatch even without a local error code 0ms

 Test Files  12 passed (12)
      Tests  144 passed (144)
   Start at  22:07:43
   Duration  3.59s (transform 544ms, setup 43ms, collect 1.69s, tests 1.37s, environment 0ms, prepare 186ms)
```

### Command 5

- **command**: `node_modules/.bin/vitest run tests/unit/store-policy.test.ts tests/integration/storefront-facts.test.tsx tests/integration/checkout-{attempts,consumption,shipping}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T22:08:03.813Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/checkout-attempts.test.ts > stripe USD: serializes 9999 + 1600 tax + 500 shipping = 12099 on both attempts 163ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe USD: serializes 10000 + 1600 tax + 0 shipping = 11600 on both attempts 125ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe USD: serializes 10001 + 1600 tax + 0 shipping = 11601 on both attempts 108ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe USD: serializes 10004 + 1601 tax + 0 shipping = 11605 on both attempts 105ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN: serializes 9999 + 1600 tax + 500 shipping = 12099 on both attempts 96ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN: serializes 10000 + 1600 tax + 0 shipping = 11600 on both attempts 94ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN: serializes 10001 + 1600 tax + 0 shipping = 11601 on both attempts 90ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN: serializes 10004 + 1601 tax + 0 shipping = 11605 on both attempts 89ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN: serializes 9999 + 1600 tax + 500 shipping = 12099 on both attempts 88ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN: serializes 10000 + 1600 tax + 0 shipping = 11600 on both attempts 93ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN: serializes 10001 + 1600 tax + 0 shipping = 11601 on both attempts 88ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN: serializes 10004 + 1601 tax + 0 shipping = 11605 on both attempts 91ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > keeps JSON null pending and recovers on the original key 95ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > keeps invalid JSON pending and recovers on the original key 70ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > keeps missing ID pending and recovers on the original key 72ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > keeps wrong amount pending and recovers on the original key 68ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > keeps wrong currency pending and recovers on the original key 73ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > releases a definitive rejection, then validates a fresh attempt 84ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > rejects increase after the initial read without placing or reserving 101ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > rejects decrease after the initial read without placing or reserving 90ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > rejects remove after the initial read without placing or reserving 169ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > rejects empty after the initial read without placing or reserving 91ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > serializes simultaneous fresh submits after two lookup misses 155ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > keeps JSON null pending and recovers on the original key 73ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > keeps invalid JSON pending and recovers on the original key 67ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > keeps missing ID pending and recovers on the original key 74ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > keeps wrong amount pending and recovers on the original key 67ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > keeps wrong currency pending and recovers on the original key 69ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > releases a definitive rejection, then validates a fresh attempt 85ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > rejects increase after the initial read without placing or reserving 90ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > rejects decrease after the initial read without placing or reserving 93ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > rejects remove after the initial read without placing or reserving 163ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > rejects empty after the initial read without placing or reserving 91ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > serializes simultaneous fresh submits after two lookup misses 149ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > keeps JSON null pending and recovers on the original key 80ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > keeps invalid JSON pending and recovers on the original key 69ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > keeps missing ID pending and recovers on the original key 70ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > keeps wrong amount pending and recovers on the original key 72ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > keeps wrong currency pending and recovers on the original key 69ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > releases a definitive rejection, then validates a fresh attempt 81ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > rejects increase after the initial read without placing or reserving 92ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > rejects decrease after the initial read without placing or reserving 90ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > rejects remove after the initial read without placing or reserving 181ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > rejects empty after the initial read without placing or reserving 94ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > serializes simultaneous fresh submits after two lookup misses 152ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > keeps JSON null pending and recovers on the original key 70ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > keeps invalid JSON pending and recovers on the original key 73ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > keeps missing ID pending and recovers on the original key 80ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > keeps wrong amount pending and recovers on the original key 80ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > keeps wrong currency pending and recovers on the original key 71ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > releases a definitive rejection, then validates a fresh attempt 94ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > rejects increase after the initial read without placing or reserving 96ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > rejects decrease after the initial read without placing or reserving 92ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > rejects remove after the initial read without placing or reserving 170ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > rejects empty after the initial read without placing or reserving 106ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > serializes simultaneous fresh submits after two lookup misses 154ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe: the committed order has only one in-flight session request 117ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta: the committed order has only one in-flight session request 112ms
 ✓ tests/integration/checkout-attempts.test.ts > does not issue a receipt or proof for a different guest on the same cart 113ms
 ✓ tests/integration/checkout-attempts.test.ts > will not replay a signed-in order or issue its proof to another buyer on the same web cart 90ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe: signed checkout.session.completed and duplicate delivery win over a late session response 151ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta: signed order.paid and duplicate delivery win over a late session response 109ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe: signed checkout.session.expired and duplicate delivery win over a late session response 87ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta: signed order.expired and duplicate delivery win over a late session response 88ms
 ✓ tests/integration/checkout-attempts.test.ts > reconciles a persisted session after a cart cleanup rollback without a second provider request 81ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > consumes one unit once after increase, preserving new selections and SKUs 265ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > consumes one unit once after replace, preserving new selections and SKUs 231ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > consumes once on same-key recovery after an ambiguous first reply 133ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > leaves original and later units on ambiguous result 108ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > leaves original and later units on declined result 112ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > keeps later additions on a fresh submit without credentials 107ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > keeps later additions on a pending submit without credentials 124ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > retains a newly linked booking while paying for goods 119ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > consumes one unit once after increase, preserving new selections and SKUs 223ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > consumes one unit once after replace, preserving new selections and SKUs 224ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > consumes once on same-key recovery after an ambiguous first reply 126ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > leaves original and later units on ambiguous result 107ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > leaves original and later units on declined result 110ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > keeps later additions on a fresh submit without credentials 95ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > keeps later additions on a pending submit without credentials 117ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > retains a newly linked booking while paying for goods 111ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > consumes one unit once after increase, preserving new selections and SKUs 219ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > consumes one unit once after replace, preserving new selections and SKUs 218ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > consumes once on same-key recovery after an ambiguous first reply 157ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > leaves original and later units on ambiguous result 106ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > leaves original and later units on declined result 107ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > keeps later additions on a fresh submit without credentials 92ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > keeps later additions on a pending submit without credentials 122ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > retains a newly linked booking while paying for goods 111ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > consumes one unit once after increase, preserving new selections and SKUs 209ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > consumes one unit once after replace, preserving new selections and SKUs 210ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > consumes once on same-key recovery after an ambiguous first reply 126ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > leaves original and later units on ambiguous result 109ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > leaves original and later units on declined result 103ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > keeps later additions on a fresh submit without credentials 90ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > keeps later additions on a pending submit without credentials 123ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > retains a newly linked booking while paying for goods 135ms
 ✓ tests/integration/checkout-consumption.test.ts > consumes at most the remaining units when the buyer reduces a purchased line 94ms
 ✓ tests/integration/checkout-consumption.test.ts > scopes cleanup to the original cart, even when given another owner's line ID 40ms
 ✓ tests/integration/checkout-consumption.test.ts > A8: a deferred SQL failure after immediate cart deletion rolls back the entire purchase 39ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe= Conekta= → null 136ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=   Conekta=	 → null 43ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=local-only Conekta= → Stripe 92ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe= Conekta=local-only → Conekta 66ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=local-only Conekta=local-only → Stripe 72ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 en: show only configured, localized public hours 192ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 es-MX: show only configured, localized public hours 22ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13456 subtotal, 13457 threshold, 875 fee → 875 shipping, 16484 total 82ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13457 subtotal, 13457 threshold, 875 fee → 0 shipping, 15610 total 68ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13458 subtotal, 13457 threshold, 875 fee → 0 shipping, 15611 total 94ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13456 subtotal, 13457 threshold, 0 fee → 0 shipping, 15609 total 67ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13456 subtotal, 0 threshold, 875 fee → 0 shipping, 15609 total 67ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13456 subtotal, 13457 threshold, 875 fee → 875 shipping, 16484 total 67ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13457 subtotal, 13457 threshold, 875 fee → 0 shipping, 15610 total 70ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13458 subtotal, 13457 threshold, 875 fee → 0 shipping, 15611 total 65ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13456 subtotal, 13457 threshold, 0 fee → 0 shipping, 15609 total 69ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13456 subtotal, 0 threshold, 875 fee → 0 shipping, 15609 total 68ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > charges the configured USD policy without converting its amounts 0ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > charges the configured MXN policy without converting its amounts 0ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > does not let negative or non-finite input produce a negative charge 0ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > does not advertise a minimum when the configured charge is always zero: {"standardInCents":0,"freeThresholdInCents":13457} 0ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > does not advertise a minimum when the configured charge is always zero: {"standardInCents":875,"freeThresholdInCents":0} 0ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > uses the supplied currency policy for progress and shows nothing when policy is unset 0ms

 Test Files  5 passed (5)
      Tests  123 passed (123)
   Start at  22:07:47
   Duration  16.54s (transform 761ms, setup 31ms, collect 940ms, tests 15.14s, environment 0ms, prepare 171ms)
```

### Command 6

- **command**: `node_modules/.bin/vitest run tests/integration/{cart,cart-transports,booking-engine,checkout,checkout-identity,checkout-consent,checkout-dispatch,checkout-retirement,headless-api,payments-checkout,catalog-storefront,webhooks}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T22:08:18.453Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/checkout-retirement.test.ts > rejects an inactive selection before payment (mixed cart: false); removal works 630ms
 ✓ tests/integration/checkout-retirement.test.ts > rejects an inactive selection before payment (mixed cart: true); removal works 155ms
 ✓ tests/integration/checkout-retirement.test.ts > retire after reservation: allow a paid transition, recheck only a fresh attempt 85ms
 ✓ tests/integration/checkout-retirement.test.ts > retire after reservation: allow a cancelled transition, recheck only a fresh attempt 81ms
 ✓ tests/integration/checkout-retirement.test.ts > checks the complete set before reserving even part of it, including missing rows 52ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > retirement commits first; subsequent session event: null 148ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first; subsequent session event: completed 224ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first; subsequent session event: expired 184ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > retirement commits first; subsequent session event: null 211ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first; subsequent session event: completed 194ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first; subsequent session event: expired 187ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > commitStock waits on the lower UUID first even with descending input 94ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > releaseReservation waits on the lower UUID first even with descending input 94ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > import waits on the lower UUID first even with descending input 102ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > aggregates repeated and case-varied UUIDs, then honors settlement and release after retirement 40ms
 ✓ tests/integration/cart-transports.test.ts > USD: returns safe priced receipts, keeping signed-in web, API user and API header carts distinct 91ms
 ✓ tests/integration/cart-transports.test.ts > USD: serializes customized sibling adds and edits against four available, including uppercase aliases 90ms
 ✓ tests/integration/cart-transports.test.ts > USD: merges normalized aliases, rejects ambiguous keys and refuses deleted UUIDs even after replacement 78ms
 ✓ tests/integration/cart-transports.test.ts > USD: no partial totals, relabeling or changes on incompatible add, edit, read or merge 73ms
 ✓ tests/integration/cart-transports.test.ts > MXN: returns safe priced receipts, keeping signed-in web, API user and API header carts distinct 87ms
 ✓ tests/integration/cart-transports.test.ts > MXN: serializes customized sibling adds and edits against four available, including uppercase aliases 91ms
 ✓ tests/integration/cart-transports.test.ts > MXN: merges normalized aliases, rejects ambiguous keys and refuses deleted UUIDs even after replacement 119ms
 ✓ tests/integration/cart-transports.test.ts > MXN: no partial totals, relabeling or changes on incompatible add, edit, read or merge 62ms
 ✓ tests/integration/cart-transports.test.ts > blocks retired web/API adds and increases; refuses a merge on either side without losing either cart 104ms
 ✓ tests/integration/cart-transports.test.ts > does not offer or reserve a retired booking through web or API 25ms
 ✓ tests/integration/cart-transports.test.ts > web: retirement after the hold releases only that provisional reservation, not another or a replay 58ms
 ✓ tests/integration/cart-transports.test.ts > web: expiry is not authorization to release a slot; failed compensation preserves the known rollback 35ms
 ✓ tests/integration/cart-transports.test.ts > api: retirement after the hold releases only that provisional reservation, not another or a replay 52ms
 ✓ tests/integration/cart-transports.test.ts > api: expiry is not authorization to release a slot; failed compensation preserves the known rollback 35ms
 ✓ tests/integration/cart-transports.test.ts > a sign-in or booking number never authorizes someone else's provisional hold 25ms
 ✓ tests/integration/cart-transports.test.ts > two stale tabs racing to link the same hold create a single line and preserve that exact reference through checkout and replay 62ms
 ✓ tests/integration/cart-transports.test.ts > web: lost COMMIT acknowledgement never compensates an accepted booking 40ms
 ✓ tests/integration/cart-transports.test.ts > api: lost COMMIT acknowledgement never compensates an accepted booking 41ms
 ✓ tests/integration/cart-transports.test.ts > a reservation started during an uncommitted retirement waits and rejects after the editor wins 59ms
 ✓ tests/integration/cart-transports.test.ts > read and stale edit actions neither create a basket nor reuse a user-owned row by guest cookie 36ms
 ✓ tests/integration/cart-transports.test.ts > normalizes reservation owner UUIDs without normalizing opaque guest IDs 28ms
 ✓ tests/integration/cart-transports.test.ts > guest: two get-or-create callers block on one owner and return the same new cart 19ms
 ✓ tests/integration/cart-transports.test.ts > user: two get-or-create callers block on one owner and return the same new cart 74ms
 ✓ tests/integration/cart-transports.test.ts > a valid attachment between rollback and compensation cannot be cancelled by the losing request 33ms
 ✓ tests/integration/cart-transports.test.ts > a booking merge preserves the owned hold and line UUID, and refuses a different customer 63ms
 ✓ tests/integration/cart-transports.test.ts > POST waits for an in-flight stock reduction before accepting an increase 78ms
 ✓ tests/integration/cart-transports.test.ts > PATCH waits for an in-flight stock reduction before accepting an increase 77ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > calculates available slots and reserves a pending slot cleanly 22ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > revalidates slot availability on the reservation's single database connection 22ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > rejects an incompatible booking currency before creating a reservation 4ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > compensates only an owned, unlinked provisional booking hold 10ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > reserves a midnight slot advertised for an explicit collaborator 10ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > keeps slots inside the exact requested UTC window 3ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > allows adjacent active slots and ignores cancelled overlaps 5ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > rolls back a new guest cart when its first booking add fails stock validation 40ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > keeps booking cart lines linked to live holds and removes them after the order expires 85ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > clears only the checkout snapshot when another booking is added during the provider round trip 69ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > rolls back a guest-cart merge when a linked booking hold has expired 51ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > confirms the linked booking atomically when the payment webhook settles its order 61ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > rejects one of two concurrent reservations for the same slot 17ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > enforces active-slot overlap exclusion at the database under concurrent inserts 1020ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > does not offer inactive collaborators even if their profile accepts bookings 10ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > excludes archived products from every query 26ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > searches title and description case-insensitively 6ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > does not treat wildcard characters in the search as wildcards 9ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > survives injection-shaped search input 7ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters by category and product type 10ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters by attribute facets case-insensitively and ANDs them 8ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters on the display variant's stock 13ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: sorting (ISS-190 SR-AC-04) > orders featured and newest identically, newest-first, with an id tie-break 6ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: sorting (ISS-190 SR-AC-04) > orders by display-variant price with a deterministic tie-break 10ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > partitions the full result set across pages without duplicates 11ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > keeps the same partition under every sort 21ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > reports an honest total on an out-of-range page 4ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > reports zero for an empty filtered result without a row query 2ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: inactive-first 11ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: all-inactive 12ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: variant-tie 9ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: no-inventory 9ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275: never counts inactive stock or another variant's stock for inStock=1 8ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275: keeps active and retired choices in one PDP read and archived products hidden 15ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > prefers the active variant even when an inactive one was created first 3ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > falls back to the first variant when every variant is inactive 3ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > treats a missing inventory row as zero stock 3ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > uses the same display variant on the home strip as in the catalog 6ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > loads a catalog page in a constant number of statements 37ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > adds no statements for filters, sorts or the stock join 99ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > loads the home strip in one relational read 13ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > keeps the statement count flat as fixture rows grow 30ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > reports counts for a filtered page with the stock lateral 14ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > excludes newer legacy blanks before the featured limit, not from the catalog 25ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > does not advertise or match inactive categories, but keeps their products browsable 11ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > keeps a product discoverable across category removal before the contract and backfill 366ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > #275 MED-04: category counts and pages use the same title rule as the promotion 31ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > checks category eligibility before the landing limit, outside the featured window 21ms
 ✓ tests/integration/catalog-storefront.test.ts > cleanup guard > only ever wrote prefixed fixture rows 1ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > treats an empty guest-session cookie as absent on an anonymous first add 21ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > registers/logs in and browses the catalog with no cookie 63ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > completes browse → cart → reserve slot → checkout → order with Bearer + X-Cart-Id only 199ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > validates the checkout locale against the routing config (F3) 1ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > reassign validates assignee eligibility: active collaborator only (F2) 195ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > enforces the booking state machine on session status PATCHes (F7) 98ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > enforces collaborator revenue opacity and capability denial 51ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > shows full monetary fields to an admin token 42ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > generates admin prompt drafts and enforces catalog:manage 95ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > rejects unauthenticated account access 0ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > subscribes to the newsletter with consent and case-insensitive dedupe 52ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > never mutates on GET of an unsubscribe link, and unsubscribes idempotently on POST 28ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > keeps the customer's order scoped to their own account 85ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > requires consent first and rejects ambiguous web values before creating a cart 2ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > validates supplied addresses at the session boundary even without a cart 2ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > web: no cart, stock, order or payment changes before one corrected checkout 113ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > shippingAddress: no cart, stock, order or payment changes before one corrected checkout 112ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > billingAddress: no cart, stock, order or payment changes before one corrected checkout 106ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > web action rejects absent/partial consent before cart mutation 17ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {} 1ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":true} 0ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":true,"acceptPrivacy":false} 0ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":"true","acceptPrivacy":"true"} 0ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > web acceptance writes current locale versions and server time, ignoring forged versions 46ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API persists the same consent for a product cart 44ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > rejects a guest cart addition for a booking variant without an owned slot hold 10ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > live drafts fail closed in both transports without creating an order 45ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > handles paid replay after legal becomes live-unready without rewriting consent 87ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > handles cancelled replay after legal becomes live-unready without rewriting consent 54ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > idempotent order replays never rewrite acceptance; legacy/internal rows remain nullable 33ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects admin on owner pages and actions, including forged actor fields 244ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects customer on owner pages and actions, including forged actor fields 7ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects collaborator on owner pages and actions, including forged actor fields 6ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects anonymous on owner pages and actions, including forged actor fields 7ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > owner identity action reads its real session, persists and invalidates legal cache; stale edits are rejected 9ms
 ✓ tests/integration/checkout-dispatch.test.ts > does not open a session when cancellation wins just before dispatch 57ms
 ✓ tests/integration/checkout-dispatch.test.ts > fences a late success after dispatch ownership changes 117ms
{"level":"warn","time":"2026-12-13T22:08:16.578Z","scope":"checkout","msg":"Checkout dispatch release failed; waiting for expiry"}
 ✓ tests/integration/checkout-dispatch.test.ts > fences a late decline after dispatch ownership changes 116ms
 ✓ tests/integration/checkout-dispatch.test.ts > keeps a committed redirect even if releasing the dispatch lease fails 61ms
 ✓ tests/integration/checkout-dispatch.test.ts > rolls back line consumption if the increment cannot be saved after session persistence 74ms
 ✓ tests/integration/checkout-dispatch.test.ts > projects only a replay hint for a pending web basket after retirement and policy removal 84ms
 ✓ tests/integration/checkout-dispatch.test.ts > does not append an unrelated pending session to an already settled intent 64ms
 ✓ tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition throw error 1ms
 ✓ tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition begin error 0ms
 ✓ tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition query error 0ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > creates a guest cart and adds items with stock validation 13ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > keeps empty-cart persistence readable by N-1 without treating its fallback as store truth 25ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > consumes the checked-out quantity once and gives the increment its own identity 52ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > serializes a user-cart lookup with the first item add 140ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > serializes a guest-cart lookup with its first item add 98ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > uses one user key for mixed-case merge, creation and first add 192ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > resolves legacy composite IDs but rejects stale persisted cart UUIDs 58ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > merges guest cart into authenticated user cart upon login 73ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > rejects an unsupported provider against the locked store currency before side effects 24ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > leaves order, payment, replay ledger and inventory unchanged for a signed wrong_currency success event 32ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > leaves order, payment, replay ledger and inventory unchanged for a signed wrong_amount success event 31ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > keeps a fresh MXN product, cart, checkout, order, and Conekta session in MXN 44ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > binds a pending legacy order exactly once before provider session creation 31ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > updates the checkout payment row on webhook instead of inserting a duplicate external_id 35ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > reconciles a webhook that wins the race with session persistence and serializes concurrent replays 42ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > reconciles historical session and intent rows using only explicit provider aliases 40ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > rejects payment-session and webhook identifiers already owned by another order 54ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > keeps a partial refund settled so a later success event can settle the order 42ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > does not let delayed failure or pending events downgrade success or refund 52ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > creates a fresh order after a definitive failure cancels the attempt 48ms
 ✓ tests/integration/checkout.test.ts > Integration: Idempotent Checkout and Point-in-Time Order Preservation > executes atomic checkout, creates immutable order snapshots, and clears cart 30ms
 ✓ tests/integration/checkout.test.ts > Integration: Idempotent Checkout and Point-in-Time Order Preservation > rejects a changed checkout cart snapshot before reserving stock or creating an order 40ms
 ✓ tests/integration/checkout.test.ts > Integration: Idempotent Checkout and Point-in-Time Order Preservation > rejects an unsafe stored shipping policy before reserving inventory 23ms
 ✓ tests/integration/webhooks.test.ts > Integration: Live Webhook HTTP Route Handlers > handles Stripe webhook POST request via live Next.js route handler 30ms
 ✓ tests/integration/webhooks.test.ts > Integration: Live Webhook HTTP Route Handlers > handles Conekta webhook POST request via live Next.js route handler 12ms
 ✓ tests/integration/checkout-identity.test.ts > Integration: order identity persistence (ISS-180) > stores user_id for a signed-in buyer while keeping the receipt address 4ms
 ✓ tests/integration/checkout-identity.test.ts > Integration: order identity persistence (ISS-180) > still stores a guest order with no user_id 3ms
 ✓ tests/integration/checkout-identity.test.ts > Integration: order identity persistence (ISS-180) > refuses an order with neither an owner nor a contact address 1ms

 Test Files  12 passed (12)
      Tests  164 passed (164)
   Start at  22:08:04
   Duration  14.20s (transform 1.25s, setup 51ms, collect 1.49s, tests 12.19s, environment 1ms, prepare 104ms)
```

### Command 7

- **command**: `node_modules/.bin/playwright test tests/e2e/checkout-{confirmation,retry}.spec.ts tests/e2e/{storefront-facts,catalog-promotions}.spec.ts --retries=0 2>&1`
- **date**: 2026-12-13T22:10:34.037Z
- **exit**: 0

```text

Running 38 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/catalog-promotions.spec.ts:78:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.7s)
  ✓   2 [chromium] › tests/e2e/catalog-promotions.spec.ts:127:3 › en: follow books-only and matching category links through deactivation and deletion (6.5s)
  ✓   3 [chromium] › tests/e2e/catalog-promotions.spec.ts:201:3 › en: home and footer reach a named result past a page of legacy blanks (1.5s)
  ✓   4 [chromium] › tests/e2e/catalog-promotions.spec.ts:246:3 › en: #275 display variant, real stock and display-only fallback (4.6s)
  ✓   5 [chromium] › tests/e2e/catalog-promotions.spec.ts:78:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.5s)
  ✓   6 [chromium] › tests/e2e/catalog-promotions.spec.ts:127:3 › es-MX: follow books-only and matching category links through deactivation and deletion (5.3s)
  ✓   7 [chromium] › tests/e2e/catalog-promotions.spec.ts:201:3 › es-MX: home and footer reach a named result past a page of legacy blanks (1.4s)
  ✓   8 [chromium] › tests/e2e/catalog-promotions.spec.ts:246:3 › es-MX: #275 display variant, real stock and display-only fallback (4.0s)
  ✓   9 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › en: guest confirmation refreshes the later basket; a URL alone never grants access (4.6s)
  ✓  10 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › en: account confirmation refreshes the later basket; a URL alone never grants access (3.6s)
  ✓  11 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › es-MX: guest confirmation refreshes the later basket; a URL alone never grants access (3.9s)
  ✓  12 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › es-MX: account confirmation refreshes the later basket; a URL alone never grants access (3.5s)
  ✓  13 [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › en: announce an unknown session result, then recover the same order (3.5s)
  ✓  14 [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › es-MX: announce an unknown session result, then recover the same order (2.5s)
  ✓  15 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: disabled › en: shoppers and crawlers see the same facts (2.4s)
  ✓  16 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: disabled › es-MX: shoppers and crawlers see the same facts (1.9s)
  ✓  17 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: configured demo draft › en: shoppers and crawlers see the same facts (2.2s)
  ✓  18 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: configured demo draft › es-MX: shoppers and crawlers see the same facts (1.9s)
  ✓  19 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: reviewed › en: shoppers and crawlers see the same facts (3.3s)
  ✓  20 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: reviewed › en: USD shipping, drawer progress and checkout capability (2.8s)
  ✓  21 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: reviewed › en: USD free shipping needs no minimum; missing policy hides all quotes (1.2s)
  ✓  22 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: reviewed › es-MX: shoppers and crawlers see the same facts (2.7s)
  ✓  23 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: reviewed › es-MX: USD shipping, drawer progress and checkout capability (2.8s)
  ✓  24 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: reviewed › es-MX: USD free shipping needs no minimum; missing policy hides all quotes (1.2s)
  ✓  25 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: unknown › en: shoppers and crawlers see the same facts (2.3s)
  ✓  26 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: unknown › es-MX: shoppers and crawlers see the same facts (1.8s)
  ✓  27 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta MXN › en: shoppers and crawlers see the same facts (4.1s)
  ✓  28 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta MXN › en: MXN shipping, drawer progress and checkout capability (4.0s)
  ✓  29 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta MXN › en: MXN free shipping needs no minimum; missing policy hides all quotes (1.5s)
  ✓  30 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta MXN › es-MX: shoppers and crawlers see the same facts (3.0s)
  ✓  31 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta MXN › es-MX: MXN shipping, drawer progress and checkout capability (3.9s)
  ✓  32 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta MXN › es-MX: MXN free shipping needs no minimum; missing policy hides all quotes (1.3s)
  ✓  33 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta USD unsupported › en: shoppers and crawlers see the same facts (3.9s)
  ✓  34 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta USD unsupported › en: USD shipping, drawer progress and checkout capability (3.8s)
  ✓  35 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta USD unsupported › en: USD free shipping needs no minimum; missing policy hides all quotes (1.3s)
  ✓  36 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta USD unsupported › es-MX: shoppers and crawlers see the same facts (3.4s)
  ✓  37 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta USD unsupported › es-MX: USD shipping, drawer progress and checkout capability (4.2s)
  ✓  38 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta USD unsupported › es-MX: USD free shipping needs no minimum; missing policy hides all quotes (1.5s)

  38 passed (2.2m)
```

### Command 8

- **command**: `node_modules/.bin/playwright test tests/e2e/checkout-{journey,payment-states,retirement,country,consent}.spec.ts --retries=0 2>&1`
- **date**: 2026-12-13T22:11:00.452Z
- **exit**: 0

```text

Running 10 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/checkout-consent.spec.ts:4:1 › checkout exposes separate consent controls and the API rejects missing consent (2.7s)
  ✓   2 [chromium] › tests/e2e/checkout-journey.spec.ts:5:3 › Checkout journey without a configured payment provider › keeps the buyer's cart when checkout is unavailable (1.9s)
  ✓   3 [chromium] › tests/e2e/checkout-payment-states.spec.ts:5:3 › Checkout payment states (ISS-105 client half) › renders payment_failed while checkout remains blocked without a provider (1.6s)
  ✓   4 [chromium] › tests/e2e/checkout-payment-states.spec.ts:18:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner (1.1s)
  ✓   5 [chromium] › tests/e2e/checkout-payment-states.spec.ts:28:3 › Checkout payment states (ISS-105 client half) › ignores payment params outside the allowlist (1.2s)
  ✓   6 [chromium] › tests/e2e/checkout-payment-states.spec.ts:36:3 › Checkout payment states (ISS-105 client half) › unconfigured checkout shows the unavailable state and preserves the cart (1.6s)
  ✓   7 [chromium] › tests/e2e/checkout-country.spec.ts:25:3 › en: correct an invalid country inline and place exactly one order (3.8s)
  ✓   8 [chromium] › tests/e2e/checkout-country.spec.ts:25:3 › es-MX: correct an invalid country inline and place exactly one order (3.0s)
  ✓   9 [chromium] › tests/e2e/checkout-retirement.spec.ts:25:3 › en: retire a variant after opening checkout, remove it and order only the other line (2.3s)
  ✓  10 [chromium] › tests/e2e/checkout-retirement.spec.ts:25:3 › es-MX: retire a variant after opening checkout, remove it and order only the other line (2.2s)

  10 passed (25.8s)
```

### Command 9

- **command**: `THEME_PACKS=atelier-sample node_modules/.bin/playwright test tests/e2e/{cart-sync-usd,cart-sync-mxn,checkout-retry}.spec.ts --grep "lost committed add|accepted sibling edits|unknown session result" --retries=0 2>&1`
- **date**: 2026-12-13T22:12:32.558Z
- **exit**: 0

```text

Running 10 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart MXN › en: lost committed add, stale storage, reload, explicit repeat and server error (3.4s)
  ✓   2 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart MXN › en: accepted sibling edits cross both ways; stock refusal never promises shipping (16.6s)
  ✓   3 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart MXN › es-MX: lost committed add, stale storage, reload, explicit repeat and server error (3.1s)
  ✓   4 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart MXN › es-MX: accepted sibling edits cross both ways; stock refusal never promises shipping (15.4s)
  ✓   5 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart USD › en: lost committed add, stale storage, reload, explicit repeat and server error (3.8s)
  ✓   6 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart USD › en: accepted sibling edits cross both ways; stock refusal never promises shipping (15.0s)
  ✓   7 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart USD › es-MX: lost committed add, stale storage, reload, explicit repeat and server error (2.9s)
  ✓   8 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart USD › es-MX: accepted sibling edits cross both ways; stock refusal never promises shipping (15.9s)
  ✓   9 [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › en: announce an unknown session result, then recover the same order (3.5s)
  ✓  10 [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › es-MX: announce an unknown session result, then recover the same order (2.8s)

  10 passed (1.5m)
```

### Command 10

- **command**: `THEME_PACKS=editorial-reference node_modules/.bin/playwright test tests/e2e/{cart-sync-usd,cart-sync-mxn,checkout-retry}.spec.ts --grep "lost committed add|accepted sibling edits|unknown session result" --retries=0 2>&1`
- **date**: 2026-12-13T22:13:59.554Z
- **exit**: 0

```text

Running 10 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart MXN › en: lost committed add, stale storage, reload, explicit repeat and server error (3.4s)
  ✓   2 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart MXN › en: accepted sibling edits cross both ways; stock refusal never promises shipping (17.6s)
  ✓   3 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart MXN › es-MX: lost committed add, stale storage, reload, explicit repeat and server error (2.7s)
  ✓   4 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart MXN › es-MX: accepted sibling edits cross both ways; stock refusal never promises shipping (12.7s)
  ✓   5 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart USD › en: lost committed add, stale storage, reload, explicit repeat and server error (3.0s)
  ✓   6 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart USD › en: accepted sibling edits cross both ways; stock refusal never promises shipping (14.0s)
  ✓   7 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart USD › es-MX: lost committed add, stale storage, reload, explicit repeat and server error (2.6s)
  ✓   8 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart USD › es-MX: accepted sibling edits cross both ways; stock refusal never promises shipping (15.6s)
  ✓   9 [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › en: announce an unknown session result, then recover the same order (3.7s)
  ✓  10 [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › es-MX: announce an unknown session result, then recover the same order (2.6s)

  10 passed (1.4m)
```

### Command 11

- **command**: `THEME_PACKS= node_modules/.bin/playwright test --config "$OBS/playwright.config.ts" --retries=0 2>&1`
- **date**: 2026-12-13T22:14:27.761Z
- **exit**: 0

```text

Running 5 tests using 1 worker

OBSERVED {"state":"demo","locale":"en","currency":"USD","promo":"Free standard shipping on subtotals of $100.00 or more (USD).","footer":[],"claims":[],"entries":3,"payment":{"@type":"Question","name":"How can I find out which payment methods I can use?","acceptedAnswer":{"@type":"Answer","text":"Contact us about payment options before you place an order."}},"links":["/en/contact","/en/contact"],"hours":0,"allThreeEqual":true}
OBSERVED {"state":"demo","locale":"es-MX","currency":"USD","promo":"Envío estándar gratis en compras con un subtotal de USD 100.00 o más (USD).","footer":[],"claims":[],"entries":3,"payment":{"@type":"Question","name":"¿Cómo puedo saber qué métodos de pago puedo usar?","acceptedAnswer":{"@type":"Answer","text":"Contáctanos para consultar las opciones de pago antes de hacer tu pedido."}},"links":["/es-MX/contact","/es-MX/contact"],"hours":0,"allThreeEqual":true}
  ✓  1 ../../../tmp/gh275-remainder.QC0VAIBq/observe/copy.spec.ts:14:3 › observed storefront copy: demo (2.4s)
OBSERVED {"state":"unreadable","locale":"en","currency":"USD","promo":"Free standard shipping on subtotals of $100.00 or more (USD).","footer":[],"claims":[],"entries":3,"payment":{"@type":"Question","name":"How can I find out which payment methods I can use?","acceptedAnswer":{"@type":"Answer","text":"Contact us about payment options before you place an order."}},"links":["/en/contact","/en/contact"],"hours":0,"allThreeEqual":true}
OBSERVED {"state":"unreadable","locale":"es-MX","currency":"USD","promo":"Envío estándar gratis en compras con un subtotal de USD 100.00 o más (USD).","footer":[],"claims":[],"entries":3,"payment":{"@type":"Question","name":"¿Cómo puedo saber qué métodos de pago puedo usar?","acceptedAnswer":{"@type":"Answer","text":"Contáctanos para consultar las opciones de pago antes de hacer tu pedido."}},"links":["/es-MX/contact","/es-MX/contact"],"hours":0,"allThreeEqual":true}
  ✓  2 ../../../tmp/gh275-remainder.QC0VAIBq/observe/copy.spec.ts:14:3 › observed storefront copy: unreadable (2.5s)
OBSERVED {"state":"live","locale":"en","currency":"USD","promo":"Free standard shipping on subtotals of $100.00 or more (USD).","footer":["Checkout provider: Stripe"],"claims":["Checkout uses Stripe."],"entries":4,"payment":{"@type":"Question","name":"How can I find out which payment methods I can use?","acceptedAnswer":{"@type":"Answer","text":"Checkout uses Stripe. Ask us about a specific payment method before ordering."}},"links":["/en/shipping","/en/refunds"],"hours":0,"allThreeEqual":true}
OBSERVED {"state":"live","locale":"es-MX","currency":"USD","promo":"Envío estándar gratis en compras con un subtotal de USD 100.00 o más (USD).","footer":["Proveedor de pago: Stripe"],"claims":["El pago se procesa a través de Stripe."],"entries":4,"payment":{"@type":"Question","name":"¿Cómo puedo saber qué métodos de pago puedo usar?","acceptedAnswer":{"@type":"Answer","text":"El pago se procesa a través de Stripe. Pregúntanos por un método específico antes de hacer tu pedido."}},"links":["/es-MX/shipping","/es-MX/refunds"],"hours":0,"allThreeEqual":true}
  ✓  3 ../../../tmp/gh275-remainder.QC0VAIBq/observe/copy.spec.ts:14:3 › observed storefront copy: live (2.6s)
OBSERVED {"state":"mxn","locale":"en","currency":"MXN","promo":"Free standard shipping on subtotals of MX$134.57 or more (MXN).","footer":["Checkout provider: Conekta"],"claims":["Checkout uses Conekta."],"entries":4,"payment":{"@type":"Question","name":"How can I find out which payment methods I can use?","acceptedAnswer":{"@type":"Answer","text":"Checkout uses Conekta. Ask us about a specific payment method before ordering."}},"links":["/en/shipping","/en/refunds"],"hours":0,"allThreeEqual":true}
OBSERVED {"state":"mxn","locale":"es-MX","currency":"MXN","promo":"Envío estándar gratis en compras con un subtotal de $134.57 o más (MXN).","footer":["Proveedor de pago: Conekta"],"claims":["El pago se procesa a través de Conekta."],"entries":4,"payment":{"@type":"Question","name":"¿Cómo puedo saber qué métodos de pago puedo usar?","acceptedAnswer":{"@type":"Answer","text":"El pago se procesa a través de Conekta. Pregúntanos por un método específico antes de hacer tu pedido."}},"links":["/es-MX/shipping","/es-MX/refunds"],"hours":0,"allThreeEqual":true}
  ✓  4 ../../../tmp/gh275-remainder.QC0VAIBq/observe/copy.spec.ts:14:3 › observed storefront copy: mxn (2.5s)
OBSERVED {"state":"unsupported","locale":"en","currency":"USD","promo":"Free standard shipping on subtotals of $100.00 or more (USD).","footer":[],"claims":[],"entries":4,"payment":{"@type":"Question","name":"How can I find out which payment methods I can use?","acceptedAnswer":{"@type":"Answer","text":"Contact us about payment options before you place an order."}},"links":["/en/contact","/en/shipping","/en/refunds"],"hours":0,"allThreeEqual":true}
OBSERVED {"state":"unsupported","locale":"es-MX","currency":"USD","promo":"Envío estándar gratis en compras con un subtotal de USD 100.00 o más (USD).","footer":[],"claims":[],"entries":4,"payment":{"@type":"Question","name":"¿Cómo puedo saber qué métodos de pago puedo usar?","acceptedAnswer":{"@type":"Answer","text":"Contáctanos para consultar las opciones de pago antes de hacer tu pedido."}},"links":["/es-MX/contact","/es-MX/shipping","/es-MX/refunds"],"hours":0,"allThreeEqual":true}
  ✓  5 ../../../tmp/gh275-remainder.QC0VAIBq/observe/copy.spec.ts:14:3 › observed storefront copy: unsupported (2.5s)

  5 passed (27.6s)
```

### Command 12

- **command**: `npm run test:e2e:locales 2>&1`
- **date**: 2026-12-13T22:17:24.597Z
- **exit**: 0

```text

> commerce-starter@0.1.0 test:e2e:locales
> bash scripts/i18n/e2e-profiles.sh


--> Storefront locales: en, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 73ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1167ms
  Running TypeScript ...
  Finished TypeScript in 6.1s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 117ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /_not-found
├ ƒ /[locale]
├ ƒ /[locale]/about
├ ƒ /[locale]/accessibility
├ ƒ /[locale]/account
├ ƒ /[locale]/account/verify-email
├ ƒ /[locale]/admin
├ ƒ /[locale]/admin/arco
├ ƒ /[locale]/admin/arco/[id]/rectify
├ ƒ /[locale]/admin/arco/templates
├ ƒ /[locale]/admin/bookings
├ ƒ /[locale]/admin/categories
├ ƒ /[locale]/admin/categories/[id]/edit
├ ƒ /[locale]/admin/categories/new
├ ƒ /[locale]/admin/compliance
├ ƒ /[locale]/admin/contact
├ ƒ /[locale]/admin/contact/[id]
├ ƒ /[locale]/admin/contact/export
├ ƒ /[locale]/admin/customers
├ ƒ /[locale]/admin/customers/[id]
├ ƒ /[locale]/admin/deliverables
├ ƒ /[locale]/admin/inventory
├ ƒ /[locale]/admin/jobs
├ ƒ /[locale]/admin/llm-costs
├ ƒ /[locale]/admin/my-calendar
├ ƒ /[locale]/admin/my-orders
├ ƒ /[locale]/admin/my-profile
├ ƒ /[locale]/admin/my-sessions
├ ƒ /[locale]/admin/newsletter
├ ƒ /[locale]/admin/newsletter/export
├ ƒ /[locale]/admin/orders
├ ƒ /[locale]/admin/orders/[orderNumber]
├ ƒ /[locale]/admin/products
├ ƒ /[locale]/admin/products/[id]/edit
├ ƒ /[locale]/admin/products/import
├ ƒ /[locale]/admin/products/new
├ ƒ /[locale]/admin/sessions
├ ƒ /[locale]/admin/settings/configuration
├ ƒ /[locale]/admin/settings/currency
├ ƒ /[locale]/admin/settings/legal
├ ƒ /[locale]/admin/setup
├ ƒ /[locale]/admin/users
├ ƒ /[locale]/cart
├ ƒ /[locale]/catalog
├ ƒ /[locale]/checkout
├ ƒ /[locale]/contact
├ ƒ /[locale]/cookies
├ ƒ /[locale]/faq
├ ƒ /[locale]/login
├ ƒ /[locale]/orders/[orderNumber]
├ ƒ /[locale]/owner-setup
├ ƒ /[locale]/privacy
├ ƒ /[locale]/products/[slug]
├ ƒ /[locale]/refunds
├ ƒ /[locale]/register
├ ƒ /[locale]/shipping
├ ƒ /[locale]/status
├ ƒ /[locale]/terms
├ ƒ /[locale]/unsubscribe
├ ƒ /api/csp-report
├ ƒ /api/health
├ ƒ /api/jobs/process
├ ƒ /api/ready
├ ƒ /api/v1/account/bookings
├ ƒ /api/v1/account/bookings/[bookingNumber]/cancel
├ ƒ /api/v1/account/bookings/[bookingNumber]/reschedule
├ ƒ /api/v1/account/deletion
├ ƒ /api/v1/account/deliverables/[id]/download
├ ƒ /api/v1/account/email
├ ƒ /api/v1/account/email-verification
├ ƒ /api/v1/account/email-verification/confirm
├ ƒ /api/v1/account/export
├ ƒ /api/v1/account/orders
├ ƒ /api/v1/account/orders/[orderNumber]
├ ƒ /api/v1/account/privacy-requests
├ ƒ /api/v1/admin/categories
├ ƒ /api/v1/admin/categories/[id]
├ ƒ /api/v1/admin/inventory/[variantId]/adjust
├ ƒ /api/v1/admin/orders
├ ƒ /api/v1/admin/orders/[orderNumber]
├ ƒ /api/v1/admin/orders/[orderNumber]/cancel
├ ƒ /api/v1/admin/orders/[orderNumber]/fulfill
├ ƒ /api/v1/admin/products
├ ƒ /api/v1/admin/products/[id]
├ ƒ /api/v1/admin/products/[id]/images
├ ƒ /api/v1/admin/products/[id]/images/[imageId]
├ ƒ /api/v1/admin/products/[id]/prompts
├ ƒ /api/v1/admin/products/import
├ ƒ /api/v1/admin/products/import/upload
├ ƒ /api/v1/admin/sessions
├ ƒ /api/v1/admin/sessions/[bookingNumber]
├ ƒ /api/v1/admin/sessions/[bookingNumber]/reassign
├ ƒ /api/v1/auth/login
├ ƒ /api/v1/auth/logout
├ ƒ /api/v1/auth/me
├ ƒ /api/v1/auth/register
├ ƒ /api/v1/booking/reserve
├ ƒ /api/v1/booking/slots
├ ƒ /api/v1/cart
├ ƒ /api/v1/catalog/products
├ ƒ /api/v1/catalog/products/[slug]
├ ƒ /api/v1/checkout
├ ƒ /api/v1/contact
├ ƒ /api/v1/newsletter
├ ƒ /api/v1/newsletter/unsubscribe
├ ƒ /api/v1/products/[id]/images/[imageId]
├ ƒ /api/webhooks/conekta
├ ƒ /api/webhooks/stripe
├ ○ /robots.txt
├ ƒ /sitemap.xml
├ ƒ /spec
└ ƒ /spec/agent


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand


> commerce-starter@0.1.0 test:e2e
> playwright test tests/e2e/locale-profiles.spec.ts tests/e2e/storefront-smoke.spec.ts --retries=0


Running 7 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:82:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (5.2s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:236:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (757ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:352:5 › en prefixed › keeps admin and account authorization on canonical URLs (2.9s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:439:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.3s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (38ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (918ms)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (579ms)

  7 passed (22.6s)

--> Storefront locales: en, prefix: never

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 48ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1331ms
  Running TypeScript ...
  Finished TypeScript in 5.8s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 156ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /_not-found
├ ƒ /[locale]
├ ƒ /[locale]/about
├ ƒ /[locale]/accessibility
├ ƒ /[locale]/account
├ ƒ /[locale]/account/verify-email
├ ƒ /[locale]/admin
├ ƒ /[locale]/admin/arco
├ ƒ /[locale]/admin/arco/[id]/rectify
├ ƒ /[locale]/admin/arco/templates
├ ƒ /[locale]/admin/bookings
├ ƒ /[locale]/admin/categories
├ ƒ /[locale]/admin/categories/[id]/edit
├ ƒ /[locale]/admin/categories/new
├ ƒ /[locale]/admin/compliance
├ ƒ /[locale]/admin/contact
├ ƒ /[locale]/admin/contact/[id]
├ ƒ /[locale]/admin/contact/export
├ ƒ /[locale]/admin/customers
├ ƒ /[locale]/admin/customers/[id]
├ ƒ /[locale]/admin/deliverables
├ ƒ /[locale]/admin/inventory
├ ƒ /[locale]/admin/jobs
├ ƒ /[locale]/admin/llm-costs
├ ƒ /[locale]/admin/my-calendar
├ ƒ /[locale]/admin/my-orders
├ ƒ /[locale]/admin/my-profile
├ ƒ /[locale]/admin/my-sessions
├ ƒ /[locale]/admin/newsletter
├ ƒ /[locale]/admin/newsletter/export
├ ƒ /[locale]/admin/orders
├ ƒ /[locale]/admin/orders/[orderNumber]
├ ƒ /[locale]/admin/products
├ ƒ /[locale]/admin/products/[id]/edit
├ ƒ /[locale]/admin/products/import
├ ƒ /[locale]/admin/products/new
├ ƒ /[locale]/admin/sessions
├ ƒ /[locale]/admin/settings/configuration
├ ƒ /[locale]/admin/settings/currency
├ ƒ /[locale]/admin/settings/legal
├ ƒ /[locale]/admin/setup
├ ƒ /[locale]/admin/users
├ ƒ /[locale]/cart
├ ƒ /[locale]/catalog
├ ƒ /[locale]/checkout
├ ƒ /[locale]/contact
├ ƒ /[locale]/cookies
├ ƒ /[locale]/faq
├ ƒ /[locale]/login
├ ƒ /[locale]/orders/[orderNumber]
├ ƒ /[locale]/owner-setup
├ ƒ /[locale]/privacy
├ ƒ /[locale]/products/[slug]
├ ƒ /[locale]/refunds
├ ƒ /[locale]/register
├ ƒ /[locale]/shipping
├ ƒ /[locale]/status
├ ƒ /[locale]/terms
├ ƒ /[locale]/unsubscribe
├ ƒ /api/csp-report
├ ƒ /api/health
├ ƒ /api/jobs/process
├ ƒ /api/ready
├ ƒ /api/v1/account/bookings
├ ƒ /api/v1/account/bookings/[bookingNumber]/cancel
├ ƒ /api/v1/account/bookings/[bookingNumber]/reschedule
├ ƒ /api/v1/account/deletion
├ ƒ /api/v1/account/deliverables/[id]/download
├ ƒ /api/v1/account/email
├ ƒ /api/v1/account/email-verification
├ ƒ /api/v1/account/email-verification/confirm
├ ƒ /api/v1/account/export
├ ƒ /api/v1/account/orders
├ ƒ /api/v1/account/orders/[orderNumber]
├ ƒ /api/v1/account/privacy-requests
├ ƒ /api/v1/admin/categories
├ ƒ /api/v1/admin/categories/[id]
├ ƒ /api/v1/admin/inventory/[variantId]/adjust
├ ƒ /api/v1/admin/orders
├ ƒ /api/v1/admin/orders/[orderNumber]
├ ƒ /api/v1/admin/orders/[orderNumber]/cancel
├ ƒ /api/v1/admin/orders/[orderNumber]/fulfill
├ ƒ /api/v1/admin/products
├ ƒ /api/v1/admin/products/[id]
├ ƒ /api/v1/admin/products/[id]/images
├ ƒ /api/v1/admin/products/[id]/images/[imageId]
├ ƒ /api/v1/admin/products/[id]/prompts
├ ƒ /api/v1/admin/products/import
├ ƒ /api/v1/admin/products/import/upload
├ ƒ /api/v1/admin/sessions
├ ƒ /api/v1/admin/sessions/[bookingNumber]
├ ƒ /api/v1/admin/sessions/[bookingNumber]/reassign
├ ƒ /api/v1/auth/login
├ ƒ /api/v1/auth/logout
├ ƒ /api/v1/auth/me
├ ƒ /api/v1/auth/register
├ ƒ /api/v1/booking/reserve
├ ƒ /api/v1/booking/slots
├ ƒ /api/v1/cart
├ ƒ /api/v1/catalog/products
├ ƒ /api/v1/catalog/products/[slug]
├ ƒ /api/v1/checkout
├ ƒ /api/v1/contact
├ ƒ /api/v1/newsletter
├ ƒ /api/v1/newsletter/unsubscribe
├ ƒ /api/v1/products/[id]/images/[imageId]
├ ƒ /api/webhooks/conekta
├ ƒ /api/webhooks/stripe
├ ○ /robots.txt
├ ƒ /sitemap.xml
├ ƒ /spec
└ ƒ /spec/agent


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand


> commerce-starter@0.1.0 test:e2e
> playwright test tests/e2e/locale-profiles.spec.ts tests/e2e/storefront-smoke.spec.ts --retries=0


Running 7 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:82:5 › en omitted › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (5.5s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:236:5 › en omitted › serves canonical pages, preserves legacy queries and rejects disabled paths (914ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:352:5 › en omitted › keeps admin and account authorization on canonical URLs (3.1s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:439:5 › en omitted › sends the chosen language and a working canonical opt-out link via local Mailpit (1.3s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (59ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (995ms)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (612ms)

  7 passed (23.5s)

--> Storefront locales: es-MX, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 53ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1304ms
  Running TypeScript ...
  Finished TypeScript in 5.7s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 161ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /_not-found
├ ƒ /[locale]
├ ƒ /[locale]/about
├ ƒ /[locale]/accessibility
├ ƒ /[locale]/account
├ ƒ /[locale]/account/verify-email
├ ƒ /[locale]/admin
├ ƒ /[locale]/admin/arco
├ ƒ /[locale]/admin/arco/[id]/rectify
├ ƒ /[locale]/admin/arco/templates
├ ƒ /[locale]/admin/bookings
├ ƒ /[locale]/admin/categories
├ ƒ /[locale]/admin/categories/[id]/edit
├ ƒ /[locale]/admin/categories/new
├ ƒ /[locale]/admin/compliance
├ ƒ /[locale]/admin/contact
├ ƒ /[locale]/admin/contact/[id]
├ ƒ /[locale]/admin/contact/export
├ ƒ /[locale]/admin/customers
├ ƒ /[locale]/admin/customers/[id]
├ ƒ /[locale]/admin/deliverables
├ ƒ /[locale]/admin/inventory
├ ƒ /[locale]/admin/jobs
├ ƒ /[locale]/admin/llm-costs
├ ƒ /[locale]/admin/my-calendar
├ ƒ /[locale]/admin/my-orders
├ ƒ /[locale]/admin/my-profile
├ ƒ /[locale]/admin/my-sessions
├ ƒ /[locale]/admin/newsletter
├ ƒ /[locale]/admin/newsletter/export
├ ƒ /[locale]/admin/orders
├ ƒ /[locale]/admin/orders/[orderNumber]
├ ƒ /[locale]/admin/products
├ ƒ /[locale]/admin/products/[id]/edit
├ ƒ /[locale]/admin/products/import
├ ƒ /[locale]/admin/products/new
├ ƒ /[locale]/admin/sessions
├ ƒ /[locale]/admin/settings/configuration
├ ƒ /[locale]/admin/settings/currency
├ ƒ /[locale]/admin/settings/legal
├ ƒ /[locale]/admin/setup
├ ƒ /[locale]/admin/users
├ ƒ /[locale]/cart
├ ƒ /[locale]/catalog
├ ƒ /[locale]/checkout
├ ƒ /[locale]/contact
├ ƒ /[locale]/cookies
├ ƒ /[locale]/faq
├ ƒ /[locale]/login
├ ƒ /[locale]/orders/[orderNumber]
├ ƒ /[locale]/owner-setup
├ ƒ /[locale]/privacy
├ ƒ /[locale]/products/[slug]
├ ƒ /[locale]/refunds
├ ƒ /[locale]/register
├ ƒ /[locale]/shipping
├ ƒ /[locale]/status
├ ƒ /[locale]/terms
├ ƒ /[locale]/unsubscribe
├ ƒ /api/csp-report
├ ƒ /api/health
├ ƒ /api/jobs/process
├ ƒ /api/ready
├ ƒ /api/v1/account/bookings
├ ƒ /api/v1/account/bookings/[bookingNumber]/cancel
├ ƒ /api/v1/account/bookings/[bookingNumber]/reschedule
├ ƒ /api/v1/account/deletion
├ ƒ /api/v1/account/deliverables/[id]/download
├ ƒ /api/v1/account/email
├ ƒ /api/v1/account/email-verification
├ ƒ /api/v1/account/email-verification/confirm
├ ƒ /api/v1/account/export
├ ƒ /api/v1/account/orders
├ ƒ /api/v1/account/orders/[orderNumber]
├ ƒ /api/v1/account/privacy-requests
├ ƒ /api/v1/admin/categories
├ ƒ /api/v1/admin/categories/[id]
├ ƒ /api/v1/admin/inventory/[variantId]/adjust
├ ƒ /api/v1/admin/orders
├ ƒ /api/v1/admin/orders/[orderNumber]
├ ƒ /api/v1/admin/orders/[orderNumber]/cancel
├ ƒ /api/v1/admin/orders/[orderNumber]/fulfill
├ ƒ /api/v1/admin/products
├ ƒ /api/v1/admin/products/[id]
├ ƒ /api/v1/admin/products/[id]/images
├ ƒ /api/v1/admin/products/[id]/images/[imageId]
├ ƒ /api/v1/admin/products/[id]/prompts
├ ƒ /api/v1/admin/products/import
├ ƒ /api/v1/admin/products/import/upload
├ ƒ /api/v1/admin/sessions
├ ƒ /api/v1/admin/sessions/[bookingNumber]
├ ƒ /api/v1/admin/sessions/[bookingNumber]/reassign
├ ƒ /api/v1/auth/login
├ ƒ /api/v1/auth/logout
├ ƒ /api/v1/auth/me
├ ƒ /api/v1/auth/register
├ ƒ /api/v1/booking/reserve
├ ƒ /api/v1/booking/slots
├ ƒ /api/v1/cart
├ ƒ /api/v1/catalog/products
├ ƒ /api/v1/catalog/products/[slug]
├ ƒ /api/v1/checkout
├ ƒ /api/v1/contact
├ ƒ /api/v1/newsletter
├ ƒ /api/v1/newsletter/unsubscribe
├ ƒ /api/v1/products/[id]/images/[imageId]
├ ƒ /api/webhooks/conekta
├ ƒ /api/webhooks/stripe
├ ○ /robots.txt
├ ƒ /sitemap.xml
├ ƒ /spec
└ ƒ /spec/agent


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand


> commerce-starter@0.1.0 test:e2e
> playwright test tests/e2e/locale-profiles.spec.ts tests/e2e/storefront-smoke.spec.ts --retries=0


Running 7 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:82:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (5.7s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:236:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (750ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:352:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (3.2s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:439:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.4s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (43ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (898ms)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (659ms)

  7 passed (23.4s)

--> Storefront locales: es-MX, prefix: never

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 52ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1334ms
  Running TypeScript ...
  Finished TypeScript in 6.2s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 131ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /_not-found
├ ƒ /[locale]
├ ƒ /[locale]/about
├ ƒ /[locale]/accessibility
├ ƒ /[locale]/account
├ ƒ /[locale]/account/verify-email
├ ƒ /[locale]/admin
├ ƒ /[locale]/admin/arco
├ ƒ /[locale]/admin/arco/[id]/rectify
├ ƒ /[locale]/admin/arco/templates
├ ƒ /[locale]/admin/bookings
├ ƒ /[locale]/admin/categories
├ ƒ /[locale]/admin/categories/[id]/edit
├ ƒ /[locale]/admin/categories/new
├ ƒ /[locale]/admin/compliance
├ ƒ /[locale]/admin/contact
├ ƒ /[locale]/admin/contact/[id]
├ ƒ /[locale]/admin/contact/export
├ ƒ /[locale]/admin/customers
├ ƒ /[locale]/admin/customers/[id]
├ ƒ /[locale]/admin/deliverables
├ ƒ /[locale]/admin/inventory
├ ƒ /[locale]/admin/jobs
├ ƒ /[locale]/admin/llm-costs
├ ƒ /[locale]/admin/my-calendar
├ ƒ /[locale]/admin/my-orders
├ ƒ /[locale]/admin/my-profile
├ ƒ /[locale]/admin/my-sessions
├ ƒ /[locale]/admin/newsletter
├ ƒ /[locale]/admin/newsletter/export
├ ƒ /[locale]/admin/orders
├ ƒ /[locale]/admin/orders/[orderNumber]
├ ƒ /[locale]/admin/products
├ ƒ /[locale]/admin/products/[id]/edit
├ ƒ /[locale]/admin/products/import
├ ƒ /[locale]/admin/products/new
├ ƒ /[locale]/admin/sessions
├ ƒ /[locale]/admin/settings/configuration
├ ƒ /[locale]/admin/settings/currency
├ ƒ /[locale]/admin/settings/legal
├ ƒ /[locale]/admin/setup
├ ƒ /[locale]/admin/users
├ ƒ /[locale]/cart
├ ƒ /[locale]/catalog
├ ƒ /[locale]/checkout
├ ƒ /[locale]/contact
├ ƒ /[locale]/cookies
├ ƒ /[locale]/faq
├ ƒ /[locale]/login
├ ƒ /[locale]/orders/[orderNumber]
├ ƒ /[locale]/owner-setup
├ ƒ /[locale]/privacy
├ ƒ /[locale]/products/[slug]
├ ƒ /[locale]/refunds
├ ƒ /[locale]/register
├ ƒ /[locale]/shipping
├ ƒ /[locale]/status
├ ƒ /[locale]/terms
├ ƒ /[locale]/unsubscribe
├ ƒ /api/csp-report
├ ƒ /api/health
├ ƒ /api/jobs/process
├ ƒ /api/ready
├ ƒ /api/v1/account/bookings
├ ƒ /api/v1/account/bookings/[bookingNumber]/cancel
├ ƒ /api/v1/account/bookings/[bookingNumber]/reschedule
├ ƒ /api/v1/account/deletion
├ ƒ /api/v1/account/deliverables/[id]/download
├ ƒ /api/v1/account/email
├ ƒ /api/v1/account/email-verification
├ ƒ /api/v1/account/email-verification/confirm
├ ƒ /api/v1/account/export
├ ƒ /api/v1/account/orders
├ ƒ /api/v1/account/orders/[orderNumber]
├ ƒ /api/v1/account/privacy-requests
├ ƒ /api/v1/admin/categories
├ ƒ /api/v1/admin/categories/[id]
├ ƒ /api/v1/admin/inventory/[variantId]/adjust
├ ƒ /api/v1/admin/orders
├ ƒ /api/v1/admin/orders/[orderNumber]
├ ƒ /api/v1/admin/orders/[orderNumber]/cancel
├ ƒ /api/v1/admin/orders/[orderNumber]/fulfill
├ ƒ /api/v1/admin/products
├ ƒ /api/v1/admin/products/[id]
├ ƒ /api/v1/admin/products/[id]/images
├ ƒ /api/v1/admin/products/[id]/images/[imageId]
├ ƒ /api/v1/admin/products/[id]/prompts
├ ƒ /api/v1/admin/products/import
├ ƒ /api/v1/admin/products/import/upload
├ ƒ /api/v1/admin/sessions
├ ƒ /api/v1/admin/sessions/[bookingNumber]
├ ƒ /api/v1/admin/sessions/[bookingNumber]/reassign
├ ƒ /api/v1/auth/login
├ ƒ /api/v1/auth/logout
├ ƒ /api/v1/auth/me
├ ƒ /api/v1/auth/register
├ ƒ /api/v1/booking/reserve
├ ƒ /api/v1/booking/slots
├ ƒ /api/v1/cart
├ ƒ /api/v1/catalog/products
├ ƒ /api/v1/catalog/products/[slug]
├ ƒ /api/v1/checkout
├ ƒ /api/v1/contact
├ ƒ /api/v1/newsletter
├ ƒ /api/v1/newsletter/unsubscribe
├ ƒ /api/v1/products/[id]/images/[imageId]
├ ƒ /api/webhooks/conekta
├ ƒ /api/webhooks/stripe
├ ○ /robots.txt
├ ƒ /sitemap.xml
├ ƒ /spec
└ ƒ /spec/agent


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand


> commerce-starter@0.1.0 test:e2e
> playwright test tests/e2e/locale-profiles.spec.ts tests/e2e/storefront-smoke.spec.ts --retries=0


Running 7 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:82:5 › es-MX omitted › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (5.5s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:236:5 › es-MX omitted › serves canonical pages, preserves legacy queries and rejects disabled paths (792ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:352:5 › es-MX omitted › keeps admin and account authorization on canonical URLs (2.9s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:439:5 › es-MX omitted › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (96ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (1.1s)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (686ms)

  7 passed (23.0s)

--> Storefront locales: en,es-MX, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 65ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1104ms
  Running TypeScript ...
  Finished TypeScript in 6.2s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 179ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /_not-found
├ ƒ /[locale]
├ ƒ /[locale]/about
├ ƒ /[locale]/accessibility
├ ƒ /[locale]/account
├ ƒ /[locale]/account/verify-email
├ ƒ /[locale]/admin
├ ƒ /[locale]/admin/arco
├ ƒ /[locale]/admin/arco/[id]/rectify
├ ƒ /[locale]/admin/arco/templates
├ ƒ /[locale]/admin/bookings
├ ƒ /[locale]/admin/categories
├ ƒ /[locale]/admin/categories/[id]/edit
├ ƒ /[locale]/admin/categories/new
├ ƒ /[locale]/admin/compliance
├ ƒ /[locale]/admin/contact
├ ƒ /[locale]/admin/contact/[id]
├ ƒ /[locale]/admin/contact/export
├ ƒ /[locale]/admin/customers
├ ƒ /[locale]/admin/customers/[id]
├ ƒ /[locale]/admin/deliverables
├ ƒ /[locale]/admin/inventory
├ ƒ /[locale]/admin/jobs
├ ƒ /[locale]/admin/llm-costs
├ ƒ /[locale]/admin/my-calendar
├ ƒ /[locale]/admin/my-orders
├ ƒ /[locale]/admin/my-profile
├ ƒ /[locale]/admin/my-sessions
├ ƒ /[locale]/admin/newsletter
├ ƒ /[locale]/admin/newsletter/export
├ ƒ /[locale]/admin/orders
├ ƒ /[locale]/admin/orders/[orderNumber]
├ ƒ /[locale]/admin/products
├ ƒ /[locale]/admin/products/[id]/edit
├ ƒ /[locale]/admin/products/import
├ ƒ /[locale]/admin/products/new
├ ƒ /[locale]/admin/sessions
├ ƒ /[locale]/admin/settings/configuration
├ ƒ /[locale]/admin/settings/currency
├ ƒ /[locale]/admin/settings/legal
├ ƒ /[locale]/admin/setup
├ ƒ /[locale]/admin/users
├ ƒ /[locale]/cart
├ ƒ /[locale]/catalog
├ ƒ /[locale]/checkout
├ ƒ /[locale]/contact
├ ƒ /[locale]/cookies
├ ƒ /[locale]/faq
├ ƒ /[locale]/login
├ ƒ /[locale]/orders/[orderNumber]
├ ƒ /[locale]/owner-setup
├ ƒ /[locale]/privacy
├ ƒ /[locale]/products/[slug]
├ ƒ /[locale]/refunds
├ ƒ /[locale]/register
├ ƒ /[locale]/shipping
├ ƒ /[locale]/status
├ ƒ /[locale]/terms
├ ƒ /[locale]/unsubscribe
├ ƒ /api/csp-report
├ ƒ /api/health
├ ƒ /api/jobs/process
├ ƒ /api/ready
├ ƒ /api/v1/account/bookings
├ ƒ /api/v1/account/bookings/[bookingNumber]/cancel
├ ƒ /api/v1/account/bookings/[bookingNumber]/reschedule
├ ƒ /api/v1/account/deletion
├ ƒ /api/v1/account/deliverables/[id]/download
├ ƒ /api/v1/account/email
├ ƒ /api/v1/account/email-verification
├ ƒ /api/v1/account/email-verification/confirm
├ ƒ /api/v1/account/export
├ ƒ /api/v1/account/orders
├ ƒ /api/v1/account/orders/[orderNumber]
├ ƒ /api/v1/account/privacy-requests
├ ƒ /api/v1/admin/categories
├ ƒ /api/v1/admin/categories/[id]
├ ƒ /api/v1/admin/inventory/[variantId]/adjust
├ ƒ /api/v1/admin/orders
├ ƒ /api/v1/admin/orders/[orderNumber]
├ ƒ /api/v1/admin/orders/[orderNumber]/cancel
├ ƒ /api/v1/admin/orders/[orderNumber]/fulfill
├ ƒ /api/v1/admin/products
├ ƒ /api/v1/admin/products/[id]
├ ƒ /api/v1/admin/products/[id]/images
├ ƒ /api/v1/admin/products/[id]/images/[imageId]
├ ƒ /api/v1/admin/products/[id]/prompts
├ ƒ /api/v1/admin/products/import
├ ƒ /api/v1/admin/products/import/upload
├ ƒ /api/v1/admin/sessions
├ ƒ /api/v1/admin/sessions/[bookingNumber]
├ ƒ /api/v1/admin/sessions/[bookingNumber]/reassign
├ ƒ /api/v1/auth/login
├ ƒ /api/v1/auth/logout
├ ƒ /api/v1/auth/me
├ ƒ /api/v1/auth/register
├ ƒ /api/v1/booking/reserve
├ ƒ /api/v1/booking/slots
├ ƒ /api/v1/cart
├ ƒ /api/v1/catalog/products
├ ƒ /api/v1/catalog/products/[slug]
├ ƒ /api/v1/checkout
├ ƒ /api/v1/contact
├ ƒ /api/v1/newsletter
├ ƒ /api/v1/newsletter/unsubscribe
├ ƒ /api/v1/products/[id]/images/[imageId]
├ ƒ /api/webhooks/conekta
├ ƒ /api/webhooks/stripe
├ ○ /robots.txt
├ ƒ /sitemap.xml
├ ƒ /spec
└ ƒ /spec/agent


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand


> commerce-starter@0.1.0 test:e2e
> playwright test tests/e2e/locale-profiles.spec.ts tests/e2e/storefront-smoke.spec.ts --retries=0


Running 11 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/locale-profiles.spec.ts:82:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (5.5s)
  ✓   2 [chromium] › tests/e2e/locale-profiles.spec.ts:236:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (558ms)
  ✓   3 [chromium] › tests/e2e/locale-profiles.spec.ts:352:5 › en prefixed › keeps admin and account authorization on canonical URLs (3.9s)
  ✓   4 [chromium] › tests/e2e/locale-profiles.spec.ts:439:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.2s)
  ✓   5 [chromium] › tests/e2e/locale-profiles.spec.ts:82:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.5s)
  ✓   6 [chromium] › tests/e2e/locale-profiles.spec.ts:236:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (303ms)
  ✓   7 [chromium] › tests/e2e/locale-profiles.spec.ts:352:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (3.2s)
  ✓   8 [chromium] › tests/e2e/locale-profiles.spec.ts:439:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.3s)
  ✓   9 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (202ms)
  ✓  10 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (1.3s)
  ✓  11 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (527ms)

  11 passed (33.8s)
```

### Command 13

- **command**: `set -e; git diff --name-only HEAD^ HEAD; echo "Corrected regression files, in capture order:"; while read -r f; do echo "$f"; git hash-object -- "$f"; done < "$TEST_PATHS"; echo "Additional copy monitor:"; git hash-object "$OBS"/{playwright.config,copy.spec}.ts`
- **date**: 2026-12-13T22:17:24.631Z
- **exit**: 0

```text
.env.example
README.md
docs/adr/ADR-008-cart-guest-checkout.md
docs/adr/ADR-031-headless-api-and-spec-contract.md
docs/architecture/ARCHITECTURE.md
docs/architecture/INTEGRATIONS.md
docs/domains/booking.md
docs/domains/catalog-inventory.md
docs/domains/collaborators.md
docs/domains/payments.md
docs/guides/DESIGN-SYSTEM-CONTRIBUTING.md
docs/guides/HEADLESS-API.md
docs/guides/INTEGRATION_GUIDE.md
docs/planning/DESIGN-SYSTEM-AUDIT.md
docs/prompts/COMPONENT_BUILD_PROMPT.md
docs/prompts/DESIGN_SYSTEM_AUDIT_PROMPT.md
docs/prompts/STEP_1_GENERATE_COMMERCE_SCREENS_PROMPT.md
docs/prompts/STEP_2_INTEGRATE_WITH_COMMERCE_STARTER_PROMPT.md
docs/prompts/THEME_EXTRACTION_PROMPT.md
docs/prompts/THEME_IMPORT_PROMPT.md
docs/specs/COMPONENT-CATALOG.md
docs/specs/DESIGN-SYSTEM_SPEC.md
docs/specs/PAGES_SPEC.md
docs/specs/THEMING_SPEC.md
scripts/doctor.sh
src/app/[locale]/cart/page.tsx
src/app/[locale]/checkout/page.tsx
src/app/[locale]/shopping-info.ts
src/app/guest-cart.ts
src/components/cart/CartDrawer.tsx
src/components/cart/cart-drawer-items.tsx
src/components/cart/cart-drawer-logic.ts
src/components/layout/promo-bar.tsx
src/components/ui/manifest.ts
src/config/policy.ts
src/modules/api/agent-spec.ts
src/modules/api/openapi.ts
src/modules/cart/service.ts
src/providers/cart-provider.tsx
tests/e2e/catalog-promotions.spec.ts
tests/e2e/checkout-confirmation.spec.ts
tests/e2e/checkout-retry.spec.ts
tests/e2e/storefront-facts.spec.ts
tests/helpers/checkout-attempt.ts
tests/helpers/disposable-database.ts
tests/helpers/legal-app.ts
tests/integration/cart.test.ts
tests/integration/checkout-attempts.test.ts
tests/integration/checkout-consumption.test.ts
tests/integration/checkout-dispatch.test.ts
tests/integration/checkout-shipping.test.ts
tests/integration/storefront-facts.test.tsx
tests/unit/cart-drawer-logic.test.ts
tests/unit/openapi-spec.test.ts
tests/unit/store-policy.test.ts
Corrected regression files, in capture order:
tests/e2e/catalog-promotions.spec.ts
3442ec98b89b18c50323fb83a27863a3e34e1dc0
tests/e2e/checkout-confirmation.spec.ts
67f8edfed5204a63cf609eb11e56571d22c40447
tests/e2e/checkout-retry.spec.ts
544eaba60903e89467134bc7bc6418869d8db180
tests/e2e/storefront-facts.spec.ts
af22d346713610d7d9640a69d98748180cdc6767
tests/helpers/checkout-attempt.ts
0ef776d125aeae383ffb55875d4f6dc5f1c7bde2
tests/helpers/disposable-database.ts
32ca864b71812e55db323ab5b724031f580572e3
tests/helpers/legal-app.ts
847a00a70583418962c999875f6dc7d9ff4b6fd4
tests/integration/checkout-attempts.test.ts
16ab33a1ca87afece1900b014bcac8e5d32d65b8
tests/integration/checkout-consumption.test.ts
a7d55bc9acf3ca8a076c016835f73249b41015d4
tests/integration/checkout-shipping.test.ts
32955289109c1f6c3b2cb4876301070235926277
tests/integration/storefront-facts.test.tsx
338076230db7d065869ff87228ad5ec340195adc
tests/unit/store-policy.test.ts
1edcdb74b466bda4fe838b87b97f07a975e298ae
Additional copy monitor:
8aa5f2b052302db6c3e9f4e8e5db53aadaf7e741
70ead90bb29c7e05e706b0e9a103dd1aaddffff2
```

### Command 14

- **command**: `cat "$OBS/playwright.config.ts" "$OBS/copy.spec.ts"`
- **date**: 2026-12-13T22:17:24.637Z
- **exit**: 0

```text
import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: __dirname, testMatch: 'copy.spec.ts', workers: 1, retries: 0,
  timeout: 60000, reporter: 'list', outputDir: __dirname + '/results',
  use: {browserName: 'chromium', video: 'off'},
});
// Additional evidence only. Use the tested repository as cwd, no gateway traffic.
import path from 'node:path';
const src = (f: string) => require(path.resolve(f));
const { test: base, expect } = src('tests/helpers/legal-app.ts');
const { waitForStreamedContent } = src('tests/e2e/helpers/streaming.ts');
const { storeCurrencySettings } = src('src/infrastructure/db/schema.ts');
const { eq } = require('drizzle-orm');
for (const [state,appScenario,provider,legal] of [
  ['demo','draft-facts',null,false], ['unreadable','configured-facts',null,false],
  ['live','configured-facts','Stripe',true], ['mxn','mxn-facts','Conekta',true],
  ['unsupported','unsupported-facts',null,true],
] as const) {
  const test = base.extend({appScenario, legalSettingsUnavailable:state==='unreadable'});
  test('observed storefront copy: '+state, async ({page,legalApp})=>{
    const db=legalApp.database;
    // Keep a valid USD policy and configured adapter despite unavailable
    // legal settings. This update is scoped to the disposable legal app.
    if(state==='unreadable') await db.update(storeCurrencySettings).set({currency:'USD',
      shippingPolicies:{USD:{freeThresholdInCents:10000,standardInCents:500}}})
      .where(eq(storeCurrencySettings.id,1));
    const [row]=await db.select().from(storeCurrencySettings);
    const currency=state==='mxn'?'MXN':'USD';
    const minimum=state==='mxn'?13457:10000;
    expect(row.currency).toBe(currency);
    expect(row.shippingPolicies[currency].freeThresholdInCents).toBe(minimum);
    const visit=async(url:string)=>{
      expect((await page.goto(url)).status()).toBe(200);
      await waitForStreamedContent(page);
    };
    for(const locale of ['en','es-MX']) {
      const {Home,Navigation}=src(`messages/${locale}.json`);
      await visit('/'+locale);
      const text=await page.locator('body').innerText();
      const promo=text.split('\n').find((s:string)=>/^(Free standard shipping|Envío estándar gratis)/.test(s));
      const amount=new Intl.NumberFormat(locale,{style:'currency',currency}).format(minimum/100);
      expect(promo?.replace(/\s+/g,' ')).toBe(Navigation.promoBar.replace('{currency}',currency)
        .replace('<threshold></threshold>',amount).replace(/\s+/g,' '));
      const footer=await page.getByTestId('checkout-provider').allTextContents();
      const claims=(await page.getByTestId('trust-strip').locator('dd').allTextContents())
        .filter((s:string)=>/Stripe|Conekta/.test(s));
      expect(footer).toEqual(provider?[Navigation.checkoutProvider.replace('{provider}',provider)]:[]);
      expect(claims).toEqual(provider?[Home.trust3Desc.replace('{provider}',provider)]:[]);
      const preview=await page.getByTestId('faq-preview').locator('h3 + p').allTextContents();
      await visit('/'+locale+'/faq');
      const visible=page.getByTestId('faq-answers');
      const names=await visible.locator('h2').allTextContents();
      const answers=await visible.locator('h2 + p').allTextContents();
      const graph=JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
      expect(graph['@type']).toBe('FAQPage');
      expect(graph.mainEntity.map((q:any)=>q.name)).toEqual(names);
      expect(graph.mainEntity.map((q:any)=>q.acceptedAnswer.text)).toEqual(answers);
      expect(answers).toEqual(preview);
      expect(answers[1]).toBe(provider?Home.faq2Provider.replace('{provider}',provider):Home.faq2A);
      expect(answers).toHaveLength(legal?4:3);
      const links=await visible.locator('a').evaluateAll((as:HTMLAnchorElement[])=>as.map(a=>a.pathname));
      expect(links).toEqual((legal ? (provider?['shipping','refunds']:['contact','shipping','refunds']) : ['contact','contact'])
        .map(n=>'/'+locale+'/'+n));
      await visit('/'+locale+'/contact');
      const hours=await page.getByTestId('contact-hours').count();
      expect(hours).toBe(0);
      console.log('OBSERVED '+JSON.stringify({state,locale,currency,promo,footer,claims,
        entries:answers.length,payment:graph.mainEntity[1],links,hours,allThreeEqual:true}));
    }
  });
}
```

### Command 15

- **command**: `set -e; echo "Historical excerpts: strict fixture problem, corrected Vitest assertions and strict browser copy (not another test run)"; grep "^ReferenceError: db is not defined" "$HISTORY_ROOT/controls/tests.private"; grep "^AssertionError: expected" "$HISTORY_ROOT/adjusted/tests.private"; grep -E "[+-] +\"(quantity|thresholdInCents|checkoutProvider)\":" "$HISTORY_ROOT/adjusted/tests.private"; grep -E "^ *(Checkout uses Stripe[.]|El pago se procesa a través de Stripe[.]|Proveedor de pago: Stripe|Checkout provider: Stripe)" "$HISTORY_ROOT/controls/browser.private"`
- **date**: 2026-12-13T22:17:24.648Z
- **exit**: 0

```text
Historical excerpts: strict fixture problem, corrected Vitest assertions and strict browser copy (not another test run)
ReferenceError: db is not defined
AssertionError: expected [ 2, 1, 1 ] to deeply equal [ 1, 1, 1 ]
AssertionError: expected [ { …(7) } ] to match object [ { quantity: 2 } ]
AssertionError: expected [ 1, 2, 1 ] to deeply equal [ 1, 1, 1 ]
AssertionError: expected [ { …(7) } ] to deeply equal []
AssertionError: expected { checkoutProvider: 'Stripe', …(1) } to deeply equal { Object (checkoutProvider, policies) }
AssertionError: expected { checkoutProvider: 'Conekta', …(1) } to deeply equal { Object (checkoutProvider, policies) }
AssertionError: expected { thresholdInCents: 13457, …(2) } to deeply equal { thresholdInCents: +0, …(2) }
-     "quantity": 2,
+     "quantity": 3,
+     "quantity": 1,
-   "checkoutProvider": null,
+   "checkoutProvider": "Stripe",
-   "checkoutProvider": null,
+   "checkoutProvider": "Conekta",
-   "thresholdInCents": 0,
+   "thresholdInCents": 13457,
    Checkout uses Stripe.
    Checkout uses Stripe. Ask us about a specific payment method before ordering.
    Checkout provider: Stripe
    El pago se procesa a través de Stripe.
    El pago se procesa a través de Stripe. Pregúntanos por un método específico antes de hacer tu pedido.
    Proveedor de pago: Stripe
```

### Command 16

- **command**: `cat "$HISTORY_ROOT/initial.patch"`
- **date**: 2026-12-13T22:17:24.654Z
- **exit**: 0

```text
--- a/tests/e2e/storefront-facts.spec.ts
+++ b/tests/e2e/storefront-facts.spec.ts
@@ -35,7 +35,6 @@
 // the shared compliance tables or make a provider request from this suite.
 for (const [state, appScenario, currency, expected, reviewed] of [
   ["disabled", "facts", "MXN", null, false],
-  ["configured demo draft", "draft-facts", "USD", null, false],
   ["reviewed", "configured-facts", "USD", "Stripe", true],
   ["unknown", "configured-facts", "MXN", null, false],
   ["Conekta MXN", "mxn-facts", "MXN", "Conekta", true],
@@ -102,9 +101,8 @@
         const provider = footer.getByTestId("checkout-provider");
         if (expected) await expect(provider).toContainText(expected);
         else await expect(provider).toHaveCount(0);
-        // An explicit shipping policy does not imply legal readiness or a
-        // compatible checkout provider. Demo credentials do not prove either.
-        if (reviewed || appScenario === "draft-facts") {
+        // A reviewed shipping policy does not imply payment compatibility.
+        if (reviewed) {
           const threshold = new Intl.NumberFormat(locale, {
             style: "currency",
             currency,
@@ -141,11 +139,6 @@
           }
           if (expected) await expect(main.getByTestId("trust-strip")).toContainText(expected);
           else await expect(main).not.toContainText(excluded);
-        } else {
-          // The editorial landing replaces these sections; don't count them
-          // as verified by the default landing assertions above.
-          await expect(preview).toHaveCount(0);
-          await expect(main.getByTestId("trust-strip")).toHaveCount(0);
         }

         await visit(page, `${prefix}/faq`);
@@ -161,9 +154,6 @@
           expect(answers).toEqual(previewAnswers);
         }
         expect(answers).toHaveLength(questions.length);
-        if (expected)
-          expect(answers[1]).toBe(messages.Home.faq2Provider.replace("{provider}", expected));
-        else expect(answers[1]).toBe(messages.Home.faq2A);
         if (!reviewed) {
           await expect(faq.locator(`a[href="${prefix}/contact"]`)).toHaveText([
             messages.Home.faq2A,
@@ -242,9 +232,6 @@
         const check = async (subtotal: number, shipping: number) => {
           await visit(page, `/${locale}/cart`);
           const amount = page.getByTestId("cart-shipping");
-          const cartTotal = page.locator("main").getByTestId("cart-subtotal");
-          await expect(cartTotal).toHaveText(money(subtotal));
-          await expect(cartTotal).toHaveAttribute("data-currency", currency);
           await expect(amount).toHaveAttribute("data-currency", currency);
           await expect(amount).toHaveText(money(shipping));
           await page.getByTestId("cart-drawer-trigger").click();
@@ -262,8 +249,6 @@
             await expect(drawer).toContainText(messages.Cart.unlockedFreeShipping);
           }
           await visit(page, `/${locale}/checkout`);
-          await expect(cartTotal).toHaveText(money(subtotal));
-          await expect(cartTotal).toHaveAttribute("data-currency", currency);
           await expect(amount).toHaveText(money(shipping));
           await expect(amount).toHaveAttribute("data-currency", currency);
           const submit = page.getByRole("button", {
@@ -300,7 +285,7 @@
         await check(thresholdInCents + 1, 0);
       });

-      test(`${locale}: ${currency} free shipping needs no minimum; missing policy hides all quotes`, async ({
+      test(`${locale}: ${currency} a zero fee makes standard shipping free without a minimum`, async ({
         page,
         legalApp,
       }) => {
@@ -336,22 +321,6 @@
           await expect(drawer).toContainText(free);
           await expect(drawer).not.toContainText(messages.Cart.freeShipping);
           await expect(drawer).not.toContainText(messages.Cart.away);
-          // Even legal approval and usable credentials do not make a store
-          // payable when this currency no longer has a shipping policy.
-          await db
-            .update(storeCurrencySettings)
-            .set({ shippingPolicies: {} })
-            .where(eq(storeCurrencySettings.id, 1));
-          await checkPage(page, `/${locale}/checkout`, /Stripe|Conekta/i);
-          await expect(page.getByTestId("checkout-shipping-unavailable")).toBeVisible();
-          await expect(
-            page.getByRole("button", { name: messages.Checkout.placeOrder, exact: true }),
-          ).toBeDisabled();
-          await expect(page.getByTestId("cart-shipping")).toHaveCount(0);
-          await expect(page.locator("body")).not.toContainText(free);
-          await page.getByTestId("cart-drawer-trigger").click();
-          await expect(drawer).toContainText(messages.Cart.shippingPolicyUnavailable);
-          await expect(drawer).not.toContainText(messages.Cart.unlockedFreeShipping);
         } finally {
           await db
             .update(storeCurrencySettings)
--- a/tests/helpers/legal-app.ts
+++ b/tests/helpers/legal-app.ts
@@ -1,6 +1,7 @@
 import { expect, test as base, type Locator, type Page } from "@playwright/test";
 import { randomUUID } from "node:crypto";
-import { spawn, type ChildProcess } from "node:child_process";
+import { promisify } from "node:util";
+import { execFile, spawn, type ChildProcess } from "node:child_process";
 import { once } from "node:events";
 import fs from "node:fs";
 import net from "node:net";
@@ -61,7 +62,6 @@
       | "cart-mxn"
       | "facts"
       | "configured-facts"
-      | "draft-facts"
       | "mxn-facts"
       | "unsupported-facts"
       | "checkout"
@@ -111,18 +111,35 @@
         const conektaOnly = appScenario === "mxn-facts" || appScenario === "unsupported-facts";
         const reviewedStore =
           (appScenario === "configured-facts" || conektaOnly) && !legalSettingsUnavailable;
-        if (captureCheckout || reviewedStore || appScenario === "draft-facts") {
+        if (captureCheckout || reviewedStore) {
           const currency =
             appScenario === "cart-mxn" || appScenario === "mxn-facts" ? "MXN" : "USD";
-          await fixture.configureCheckout(
-            currency,
-            appScenario === "mxn-facts"
-              ? { standardInCents: 875, freeThresholdInCents: 13457 }
-              : undefined,
+          await fixture.configureCheckout(currency);
+          if (appScenario === "mxn-facts") {
+            await fixture.client`update store_currency_settings
+              set shipping_policies = '{"MXN":{"standardInCents":875,"freeThresholdInCents":13457}}'::jsonb
+              where id=1`;
+          }
+        }
+        await seedLegalDefaults(fixture.connection);
+        if (reviewedStore) {
+          await promisify(execFile)(
+            process.execPath,
+            [
+              "--conditions=react-server",
+              "--import",
+              "tsx",
+              "tests/helpers/seed-reviewed-storefront.ts",
+            ],
+            {
+              env: {
+                ...process.env,
+                DATABASE_URL: fixture.url,
+                DATABASE_URL_UNPOOLED: fixture.url,
+              },
+            },
           );
         }
-        await seedLegalDefaults(fixture.connection);
-        if (reviewedStore) await fixture.publishReviewedStorefront();
         if (legalSettingsUnavailable) {
           // Cold-start failure after MX was configured, only inside this test DB.
           await fixture.client`update legal_settings set jurisdiction_packs = '["mx"]'::jsonb`;
@@ -179,7 +196,7 @@
               TEST_PENDING_ONCE: appScenario === "checkout-retry" ? "true" : "false",
               STRIPE_SECRET_KEY: captureCheckout
                 ? "local-session-only"
-                : appScenario === "configured-facts" || appScenario === "draft-facts"
+                : appScenario === "configured-facts"
                   ? "render-fixture-only"
                   : "",
               CONEKTA_PRIVATE_KEY: conektaOnly ? "render-fixture-only" : "",
--- a/tests/integration/checkout-consumption.test.ts
+++ b/tests/integration/checkout-consumption.test.ts
@@ -140,40 +140,6 @@
         },
       );

-      it("consumes once on same-key recovery after an ambiguous first reply", async () => {
-        const shop = await fixture.basket(provider);
-        const { cartId, lineId: id } = shop;
-        await fixture.cart.updateItemQuantity(cartId, id, 1);
-        const first = intercept(provider, () => Response.json(null));
-        expect(await shop.submit(transport)).toEqual(pending);
-        expect(await shop.lines()).toMatchObject([{ id, quantity: 1 }]);
-        const retry = delayReply(provider);
-        const response = shop.submit(transport);
-        try {
-          await retry.reached();
-          expect(retry.requests[0]!.key === first[0]!.key).toBe(true);
-          await fixture.cart.updateItemQuantity(cartId, id, 3);
-          expect(await shop.lines()).toMatchObject([{ id, quantity: 3 }]);
-        } finally {
-          retry.finish(6242);
-          await response;
-        }
-        expect(await response).toEqual(created);
-        expect(await shop.saved()).toMatchObject([
-          {
-            order: { status: "pending_payment" },
-            item: { quantity: 1 },
-            payment: { amountInCents: 6242 },
-          },
-        ]);
-        expect(await shop.stock()).toMatchObject({ reservedStock: 1, availableStock: 3 });
-        const remainder = await shop.lines();
-        expect(remainder).toMatchObject([{ quantity: 2 }]);
-        expect(remainder[0]!.id === id).toBe(false);
-        await fixture.cart.clearCheckoutSnapshot(cartId, [{ id, quantity: 1 }]);
-        expect(await shop.lines()).toEqual(remainder);
-      });
-
       it.each(["ambiguous", "declined"])(
         "leaves original and later units on %s result",
         async (kind) => {
@@ -249,21 +215,25 @@
           transport === "api" ? { userId, token } : undefined,
         );
         if (transport === "web") fixture.cookies.set("commerce_session_user", { value: token });
-        await db.insert(products).values({
-          id: productId,
-          slug: productId,
-          title: "Visit",
-          categoryId: await fixtureCategoryId(db),
-          productType: "booking",
-        });
-        await db.insert(productVariants).values({
-          id: variantId,
-          productId,
-          sku: variantId,
-          name: "Visit",
-          priceInCents: 1000,
-          currency: "MXN",
-        });
+        await db
+          .insert(products)
+          .values({
+            id: productId,
+            slug: productId,
+            title: "Visit",
+            categoryId: await fixtureCategoryId(db),
+            productType: "booking",
+          });
+        await db
+          .insert(productVariants)
+          .values({
+            id: variantId,
+            productId,
+            sku: variantId,
+            name: "Visit",
+            priceInCents: 1000,
+            currency: "MXN",
+          });
         await db.insert(inventoryLevels).values({ variantId, availableStock: 4, totalStock: 4 });
         await db
           .insert(bookingConfigs)
@@ -271,14 +241,16 @@
         await db
           .insert(collaboratorProfiles)
           .values({ userId: collaboratorId, displayName: "Specialist", isAcceptingBookings: true });
-        await db.insert(collaboratorAvailability).values(
-          Array.from({ length: 7 }, (_, dayOfWeek) => ({
-            collaboratorId,
-            dayOfWeek,
-            startMinutes: 540,
-            endMinutes: 1020,
-          })),
-        );
+        await db
+          .insert(collaboratorAvailability)
+          .values(
+            Array.from({ length: 7 }, (_, dayOfWeek) => ({
+              collaboratorId,
+              dayOfWeek,
+              startMinutes: 540,
+              endMinutes: 1020,
+            })),
+          );
         const remote = delayReply(provider);
         const submit = shop.submit(transport);
         let holdId: string, lineId: string;
@@ -318,26 +290,6 @@
   }
 }

-it("consumes at most the remaining units when the buyer reduces a purchased line", async () => {
-  const shop = await fixture.basket("stripe");
-  const remote = delayReply("stripe");
-  const submitted = shop.submit("web");
-  try {
-    await remote.reached();
-    await fixture.cart.updateItemQuantity(shop.cartId, shop.lineId, 1);
-    expect(await shop.lines()).toMatchObject([{ quantity: 1 }]);
-  } finally {
-    remote.finish(11984);
-    await submitted;
-  }
-  expect(await submitted).toEqual(created);
-  expect(await shop.lines()).toEqual([]);
-  expect(await shop.saved()).toMatchObject([
-    { item: { quantity: 2 }, payment: { amountInCents: 11984 } },
-  ]);
-  expect(await shop.stock()).toMatchObject({ reservedStock: 2, availableStock: 2 });
-});
-
 it("scopes cleanup to the original cart, even when given another owner's line ID", async () => {
   const shop = await fixture.basket("stripe");
   const other = await fixture.basket("stripe");
```
