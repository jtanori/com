# command: git rev-parse HEAD HEAD^{tree} HEAD^1 HEAD^2 origin/main && git hash-object "$W"/{owned,remaining,totals,headless,races,drawer}.cjs && set -e; cat "$PRECHECK"; node_modules/.bin/tsx scripts/check-migration-safety.ts; node_modules/.bin/tsx scripts/deploy/verify-booking-0021.ts; npm run audit:settings; npm run catalog:check; npm run audit:design-system -- --error; npm run theme:check && cat "$E2E_CONFIG" && node_modules/.bin/tsc --noEmit -p "$E2E_CONFIG" 2>&1 && node_modules/.bin/vitest run tests/unit/{cart-storage,cart-drawer-logic,cart-quantity-action,product-customizations,booking-state-machine,booking-errors,store-policy,store-currency,catalog-variant-currency,checkout-navigation,order-authorization,order-proof,payments-outbound,pricing,openapi-spec}.test.ts tests/unit/{pdp-split,storefront-facts}.test.tsx --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/integration/{cart,cart-transports,product-customizations,inventory,booking-engine,booking-expiry,checkout-retirement}.test.ts --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/integration/{checkout,checkout-consent,checkout-identity,payments-checkout,headless-api,webhooks,locale-payment-urls}.test.ts --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/integration/checkout-{attempts,consumption,dispatch,shipping}.test.ts tests/integration/storefront-facts.test.tsx --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/integration/{settings-configuration,catalog-titles,catalog-storefront,product-image-contract,product-image-cleanup}.test.ts --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/unit/{verify,release-verification-bound,checkout-country,design-tokens,theme-activation,theme-pack,settings-audit,settings-values,settings-registry}.test.ts tests/unit/settings-form-labels.test.tsx --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/unit/{locale-profiles,storefront-smoke,deploy-vercel}.test.ts --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/unit/{email,email-templates,email-sender,email-scope-guards,email-transport,email-provider}.test.ts tests/integration/{email,booking-email,email-verification,contact-inbox,contact-rate-limit,newsletter}.test.ts 2>&1 && npm run test:e2e -- tests/e2e/{checkout-journey,checkout-retirement,checkout-payment-states,checkout-confirmation,checkout-retry,checkout-country}.spec.ts tests/e2e/{privacy-consent,admin-settings-concurrency,product-image-identity,storefront,product-media,card-contrast}.spec.ts --retries=0 2>&1 && THEME_PACKS=atelier-sample node_modules/.bin/playwright test tests/e2e/{theme-override,cart-sync-usd,cart-sync-mxn,checkout-retry}.spec.ts --grep "HIGH-01|lost committed add|accepted sibling edits|unknown session result" --retries=0 2>&1 && THEME_PACKS=editorial-reference node_modules/.bin/playwright test tests/e2e/{theme-override,cart-sync-usd,cart-sync-mxn,checkout-retry}.spec.ts --grep "HIGH-01|lost committed add|accepted sibling edits|unknown session result" --retries=0 2>&1 && node "$SOURCE_RUN/health.cjs"
# revision: 2122aa3 (+1 dirty)
# runner: sandbox
# date: 2026-12-13T22:51:53.904Z
# exit: 1

# GH-275 — LOCAL-EVIDENCE

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD HEAD^{tree} HEAD^1 HEAD^2 origin/main && git hash-object "$W"/{owned,remaining,totals,headless,races,drawer}.cjs`
- **date**: 2026-12-13T22:51:53.904Z
- **exit**: 0

```text
2122aa381dbe6240a99bfcc58dec4e4745a31496
2e6e88ce5acc4d3ef32bc9e234ca8a3c65509bf1
b508372e3f4f6fd1bdca252fd09c6d7e844d96a3
fd4cc07180067f73b2da8fb977b2bc8f2c7009f3
fd4cc07180067f73b2da8fb977b2bc8f2c7009f3
d5093b8009cfa2cbc4b0061be04f462f915a1947
900aeda4a6c84a17de6e8eac66b7d11745eefb36
19473564fec1f8b619df7567dff2d8c209bfcb8f
519fea563b3eb05f0803d6b7788c46ff1fc535d4
1a8e708f470ceabf52bfddb7b21ce8ab3cc7d210
4ec0f7fc915ae46b278aa403784f68b2005b6125
```

### Command 2

- **command**: `set -e; cat "$PRECHECK"; node_modules/.bin/tsx scripts/check-migration-safety.ts; node_modules/.bin/tsx scripts/deploy/verify-booking-0021.ts; npm run audit:settings; npm run catalog:check; npm run audit:design-system -- --error; npm run theme:check`
- **date**: 2026-12-13T22:51:56.240Z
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
- **date**: 2026-12-13T22:52:05.120Z
- **exit**: 0

```text
{"extends":"/home/user/com/tsconfig.json","compilerOptions":{"incremental":false},"include":["/home/user/com/next-env.d.ts","/home/user/com/tests/e2e/**/*.ts"],"exclude":["node_modules"]}
```

### Command 4

- **command**: `node_modules/.bin/vitest run tests/unit/{cart-storage,cart-drawer-logic,cart-quantity-action,product-customizations,booking-state-machine,booking-errors,store-policy,store-currency,catalog-variant-currency,checkout-navigation,order-authorization,order-proof,payments-outbound,pricing,openapi-spec}.test.ts tests/unit/{pdp-split,storefront-facts}.test.tsx --reporter=verbose 2>&1`
- **date**: 2026-12-13T22:52:07.574Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/unit/storefront-facts.test.tsx > applies the existing checkout rule inclusively to the explicit 10,000 fixture 1ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, en > requires an explicit policy and denomination, not the legacy default 17ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, en > renders the supplied USD threshold inclusively with Money and no fulfillment promise 25ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, en > renders the supplied MXN threshold inclusively with Money and no fulfillment promise 3ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, en > handles a zero fee or threshold without inventing a minimum and respects the switch 2ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, es-MX > requires an explicit policy and denomination, not the legacy default 8ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, es-MX > renders the supplied USD threshold inclusively with Money and no fulfillment promise 2ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, es-MX > renders the supplied MXN threshold inclusively with Money and no fulfillment promise 2ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, es-MX > handles a zero fee or threshold without inventing a minimum and respects the switch 2ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > keeps the client controller below the surface budget and delegates all four regions 9ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > #275: keeps the retired display price but no action, selected ID, booking or sale 3ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > renders localized gallery semantics and stock state 0ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > keeps sale, variant, customization, quantity, and stock behavior in the buy box 3ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > renders specifications and supplemental details without commerce mutations 1ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > #275: eligibility and reviewed policy links for physical products 5ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > #275: eligibility and reviewed policy links for digital products 5ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > #275: eligibility and reviewed policy links for service products 4ms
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
 ✓ tests/unit/cart-quantity-action.test.ts > cart quantity action validation > lets the service enforce stock for quantities above 999 2ms
 ✓ tests/unit/cart-quantity-action.test.ts > cart quantity action validation > still rejects unsafe or negative quantity -1 before the service call 0ms
 ✓ tests/unit/cart-quantity-action.test.ts > cart quantity action validation > still rejects unsafe or negative quantity 9007199254740992 before the service call 0ms
 ✓ tests/unit/cart-quantity-action.test.ts > cart quantity action validation > still rejects unsafe or negative quantity  before the service call 0ms
 ✓ tests/unit/cart-quantity-action.test.ts > cart quantity action validation > still rejects unsafe or negative quantity 1.5 before the service call 0ms
 ✓ tests/unit/cart-quantity-action.test.ts > cart quantity action validation > still rejects unsafe or negative quantity 2x before the service call 0ms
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
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: selection validation > normalizes valid selections and trims free text 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: selection validation > rejects a missing required option 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: selection validation > rejects selections referencing unknown options 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: selection validation > rejects value ids that do not belong to their option 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: selection validation > rejects free text on non-text options and value ids on text options 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: selection validation > rejects empty and oversized custom text 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: server-side resolution > resolves labels and deltas from definitions only, in option order 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: server-side resolution > skips selections whose definition no longer exists (defensive read path) 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: server-side resolution > prices order totals with server-computed deltas baked into the unit price 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: cart line merging key > is insensitive to key order but sensitive to selection content 0ms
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
 ✓ tests/unit/cart-storage.test.ts > drawer storage and invalidations > deletes both retired cache versions without reading a line 0ms
 ✓ tests/unit/cart-storage.test.ts > drawer storage and invalidations > works with disabled storage or cross-tab messaging 0ms
 ✓ tests/unit/cart-storage.test.ts > drawer storage and invalidations > shares an invalidation, not a receipt or owner identity 0ms
 ✓ tests/unit/cart-storage.test.ts > drawer storage and invalidations > preserves signed server deltas and the exact hold number, without internal IDs 0ms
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
 ✓ tests/unit/catalog-variant-currency.test.ts > catalog variant currency write policy > preserves an unchanged inactive historical denomination 0ms
 ✓ tests/unit/catalog-variant-currency.test.ts > catalog variant currency write policy > rejects relabeling to the store currency 0ms
 ✓ tests/unit/catalog-variant-currency.test.ts > catalog variant currency write policy > rejects repricing the historical variant 0ms
 ✓ tests/unit/catalog-variant-currency.test.ts > catalog variant currency write policy > rejects reactivating the historical variant 0ms
 ✓ tests/unit/catalog-variant-currency.test.ts > catalog variant currency write policy > rejects using an unknown currency 0ms
 ✓ tests/unit/catalog-variant-currency.test.ts > catalog variant currency write policy > requires the configured currency for new and current-currency variants 0ms
 ✓ tests/unit/booking-errors.test.ts > booking exclusion conflict mapping > maps only the active booking overlap constraint to a domain conflict 0ms
 ✓ tests/unit/booking-errors.test.ts > booking exclusion conflict mapping > finds the PostgreSQL driver constraint name through the Drizzle cause 0ms
 ✓ tests/unit/booking-errors.test.ts > booking exclusion conflict mapping > preserves unrelated database errors unchanged 0ms
 ✓ tests/unit/booking-state-machine.test.ts > Booking State Machine > permits customer cancellation prior to 24h cutoff 0ms
 ✓ tests/unit/booking-state-machine.test.ts > Booking State Machine > denies customer cancellation within 24h of start 0ms
 ✓ tests/unit/booking-state-machine.test.ts > Booking State Machine > permits collaborator no-show only after 10-minute grace period 0ms

 Test Files  17 passed (17)
      Tests  171 passed (171)
   Start at  22:52:05
   Duration  1.99s (transform 616ms, setup 36ms, collect 1.33s, tests 162ms, environment 1ms, prepare 155ms)
```

### Command 5

- **command**: `node_modules/.bin/vitest run tests/integration/{cart,cart-transports,product-customizations,inventory,booking-engine,booking-expiry,checkout-retirement}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T22:52:16.734Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/checkout-retirement.test.ts > rejects an inactive selection before payment (mixed cart: false); removal works 717ms
 ✓ tests/integration/checkout-retirement.test.ts > rejects an inactive selection before payment (mixed cart: true); removal works 141ms
 ✓ tests/integration/checkout-retirement.test.ts > retire after reservation: allow a paid transition, recheck only a fresh attempt 86ms
 ✓ tests/integration/checkout-retirement.test.ts > retire after reservation: allow a cancelled transition, recheck only a fresh attempt 83ms
 ✓ tests/integration/checkout-retirement.test.ts > checks the complete set before reserving even part of it, including missing rows 60ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > retirement commits first; subsequent session event: null 144ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first; subsequent session event: completed 226ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first; subsequent session event: expired 187ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > retirement commits first; subsequent session event: null 215ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first; subsequent session event: completed 191ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first; subsequent session event: expired 190ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > commitStock waits on the lower UUID first even with descending input 95ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > releaseReservation waits on the lower UUID first even with descending input 94ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > import waits on the lower UUID first even with descending input 103ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > aggregates repeated and case-varied UUIDs, then honors settlement and release after retirement 39ms
 ✓ tests/integration/cart-transports.test.ts > USD: returns safe priced receipts, keeping signed-in web, API user and API header carts distinct 94ms
 ✓ tests/integration/cart-transports.test.ts > USD: serializes customized sibling adds and edits against four available, including uppercase aliases 94ms
 ✓ tests/integration/cart-transports.test.ts > USD: merges normalized aliases, rejects ambiguous keys and refuses deleted UUIDs even after replacement 82ms
 ✓ tests/integration/cart-transports.test.ts > USD: no partial totals, relabeling or changes on incompatible add, edit, read or merge 60ms
 ✓ tests/integration/cart-transports.test.ts > MXN: returns safe priced receipts, keeping signed-in web, API user and API header carts distinct 78ms
 ✓ tests/integration/cart-transports.test.ts > MXN: serializes customized sibling adds and edits against four available, including uppercase aliases 86ms
 ✓ tests/integration/cart-transports.test.ts > MXN: merges normalized aliases, rejects ambiguous keys and refuses deleted UUIDs even after replacement 109ms
 ✓ tests/integration/cart-transports.test.ts > MXN: no partial totals, relabeling or changes on incompatible add, edit, read or merge 62ms
 ✓ tests/integration/cart-transports.test.ts > blocks retired web/API adds and increases; refuses a merge on either side without losing either cart 107ms
 ✓ tests/integration/cart-transports.test.ts > does not offer or reserve a retired booking through web or API 28ms
 ✓ tests/integration/cart-transports.test.ts > web: retirement after the hold releases only that provisional reservation, not another or a replay 62ms
 ✓ tests/integration/cart-transports.test.ts > web: expiry is not authorization to release a slot; failed compensation preserves the known rollback 36ms
 ✓ tests/integration/cart-transports.test.ts > api: retirement after the hold releases only that provisional reservation, not another or a replay 55ms
 ✓ tests/integration/cart-transports.test.ts > api: expiry is not authorization to release a slot; failed compensation preserves the known rollback 41ms
 ✓ tests/integration/cart-transports.test.ts > a sign-in or booking number never authorizes someone else's provisional hold 29ms
 ✓ tests/integration/cart-transports.test.ts > two stale tabs racing to link the same hold create a single line and preserve that exact reference through checkout and replay 64ms
 ✓ tests/integration/cart-transports.test.ts > web: lost COMMIT acknowledgement never compensates an accepted booking 43ms
 ✓ tests/integration/cart-transports.test.ts > api: lost COMMIT acknowledgement never compensates an accepted booking 42ms
 ✓ tests/integration/cart-transports.test.ts > a reservation started during an uncommitted retirement waits and rejects after the editor wins 60ms
 ✓ tests/integration/cart-transports.test.ts > read and stale edit actions neither create a basket nor reuse a user-owned row by guest cookie 36ms
 ✓ tests/integration/cart-transports.test.ts > normalizes reservation owner UUIDs without normalizing opaque guest IDs 26ms
 ✓ tests/integration/cart-transports.test.ts > guest: two get-or-create callers block on one owner and return the same new cart 17ms
 ✓ tests/integration/cart-transports.test.ts > user: two get-or-create callers block on one owner and return the same new cart 75ms
 ✓ tests/integration/cart-transports.test.ts > a valid attachment between rollback and compensation cannot be cancelled by the losing request 37ms
 ✓ tests/integration/cart-transports.test.ts > a booking merge preserves the owned hold and line UUID, and refuses a different customer 68ms
 ✓ tests/integration/cart-transports.test.ts > POST waits for an in-flight stock reduction before accepting an increase 79ms
 ✓ tests/integration/cart-transports.test.ts > PATCH waits for an in-flight stock reduction before accepting an increase 76ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > calculates available slots and reserves a pending slot cleanly 23ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > revalidates slot availability on the reservation's single database connection 24ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > rejects an incompatible booking currency before creating a reservation 5ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > compensates only an owned, unlinked provisional booking hold 12ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > reserves a midnight slot advertised for an explicit collaborator 11ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > keeps slots inside the exact requested UTC window 3ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > allows adjacent active slots and ignores cancelled overlaps 5ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > rolls back a new guest cart when its first booking add fails stock validation 24ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > keeps booking cart lines linked to live holds and removes them after the order expires 92ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > clears only the checkout snapshot when another booking is added during the provider round trip 75ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > rolls back a guest-cart merge when a linked booking hold has expired 53ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > confirms the linked booking atomically when the payment webhook settles its order 57ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > rejects one of two concurrent reservations for the same slot 18ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > enforces active-slot overlap exclusion at the database under concurrent inserts 1022ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > does not offer inactive collaborators even if their profile accepts bookings 10ms
 ✓ tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition throw error 1ms
 ✓ tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition begin error 0ms
 ✓ tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition query error 0ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > creates a guest cart and adds items with stock validation 15ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > keeps empty-cart persistence readable by N-1 without treating its fallback as store truth 26ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > consumes the checked-out quantity once and gives the increment its own identity 55ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > serializes a user-cart lookup with the first item add 144ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > serializes a guest-cart lookup with its first item add 100ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > uses one user key for mixed-case merge, creation and first add 194ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > resolves legacy composite IDs but rejects stale persisted cart UUIDs 59ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > merges guest cart into authenticated user cart upon login 74ms
 ✓ tests/integration/product-customizations.test.ts > Integration: Purchase-Time Customizations (ISS-115) > persists option definitions and price deltas through createProduct 0ms
 ✓ tests/integration/product-customizations.test.ts > Integration: Purchase-Time Customizations (ISS-115) > enforces per-type value rules at product creation 3ms
 ✓ tests/integration/product-customizations.test.ts > Integration: Purchase-Time Customizations (ISS-115) > rejects invalid selections at add-to-cart time 27ms
 ✓ tests/integration/product-customizations.test.ts > Integration: Purchase-Time Customizations (ISS-115) > merges identical selections and splits distinct ones into separate lines 44ms
 ✓ tests/integration/product-customizations.test.ts > Integration: Purchase-Time Customizations (ISS-115) > snapshots selections immutably at checkout and prices deltas server-side 26ms
 ✓ tests/integration/inventory.test.ts > Integration: Concurrency-Safe Inventory Engine > atomically reserves stock, moving available to reserved 5ms
 ✓ tests/integration/inventory.test.ts > Integration: Concurrency-Safe Inventory Engine > rejects reservations exceeding available stock 2ms
 ✓ tests/integration/inventory.test.ts > Integration: Concurrency-Safe Inventory Engine > commits stock upon purchase, reducing total and reserved stock 4ms
 ✓ tests/integration/booking-expiry.test.ts > Integration: Expired pending booking release > cancels pending bookings older than 15 minutes 3ms

 Test Files  7 passed (7)
      Tests  77 passed (77)
   Start at  22:52:07
   Duration  8.72s (transform 791ms, setup 33ms, collect 947ms, tests 7.33s, environment 0ms, prepare 127ms)
```

### Command 6

- **command**: `node_modules/.bin/vitest run tests/integration/{checkout,checkout-consent,checkout-identity,payments-checkout,headless-api,webhooks,locale-payment-urls}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T22:52:23.958Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/locale-payment-urls.test.ts > en,es-MX/always, API en: checkout redirects, verification mail and both compliance checks 729ms
 ✓ tests/integration/locale-payment-urls.test.ts > en,es-MX/always, API es-MX: checkout redirects, verification mail and both compliance checks 190ms
 ✓ tests/integration/locale-payment-urls.test.ts > en/always, API es-MX: checkout redirects, verification mail and both compliance checks 205ms
 ✓ tests/integration/locale-payment-urls.test.ts > es-MX/always, API default: checkout redirects, verification mail and both compliance checks 169ms
 ✓ tests/integration/locale-payment-urls.test.ts > en/never, API en: checkout redirects, verification mail and both compliance checks 179ms
 ✓ tests/integration/locale-payment-urls.test.ts > es-MX/never, API es-MX: checkout redirects, verification mail and both compliance checks 169ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > treats an empty guest-session cookie as absent on an anonymous first add 18ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > registers/logs in and browses the catalog with no cookie 61ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > completes browse → cart → reserve slot → checkout → order with Bearer + X-Cart-Id only 182ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > validates the checkout locale against the routing config (F3) 1ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > reassign validates assignee eligibility: active collaborator only (F2) 200ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > enforces the booking state machine on session status PATCHes (F7) 101ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > enforces collaborator revenue opacity and capability denial 60ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > shows full monetary fields to an admin token 48ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > generates admin prompt drafts and enforces catalog:manage 103ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > rejects unauthenticated account access 0ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > subscribes to the newsletter with consent and case-insensitive dedupe 68ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > never mutates on GET of an unsubscribe link, and unsubscribes idempotently on POST 28ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > keeps the customer's order scoped to their own account 84ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > requires consent first and rejects ambiguous web values before creating a cart 3ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > validates supplied addresses at the session boundary even without a cart 2ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > web: no cart, stock, order or payment changes before one corrected checkout 148ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > shippingAddress: no cart, stock, order or payment changes before one corrected checkout 140ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > billingAddress: no cart, stock, order or payment changes before one corrected checkout 113ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > web action rejects absent/partial consent before cart mutation 19ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {} 1ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":true} 1ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":true,"acceptPrivacy":false} 1ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":"true","acceptPrivacy":"true"} 0ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > web acceptance writes current locale versions and server time, ignoring forged versions 48ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API persists the same consent for a product cart 46ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > rejects a guest cart addition for a booking variant without an owned slot hold 9ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > live drafts fail closed in both transports without creating an order 42ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > handles paid replay after legal becomes live-unready without rewriting consent 103ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > handles cancelled replay after legal becomes live-unready without rewriting consent 73ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > idempotent order replays never rewrite acceptance; legacy/internal rows remain nullable 37ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects admin on owner pages and actions, including forged actor fields 247ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects customer on owner pages and actions, including forged actor fields 7ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects collaborator on owner pages and actions, including forged actor fields 7ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects anonymous on owner pages and actions, including forged actor fields 4ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > owner identity action reads its real session, persists and invalidates legal cache; stale edits are rejected 9ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > rejects an unsupported provider against the locked store currency before side effects 25ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > leaves order, payment, replay ledger and inventory unchanged for a signed wrong_currency success event 34ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > leaves order, payment, replay ledger and inventory unchanged for a signed wrong_amount success event 27ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > keeps a fresh MXN product, cart, checkout, order, and Conekta session in MXN 73ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > binds a pending legacy order exactly once before provider session creation 29ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > updates the checkout payment row on webhook instead of inserting a duplicate external_id 58ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > reconciles a webhook that wins the race with session persistence and serializes concurrent replays 48ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > reconciles historical session and intent rows using only explicit provider aliases 41ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > rejects payment-session and webhook identifiers already owned by another order 65ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > keeps a partial refund settled so a later success event can settle the order 42ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > does not let delayed failure or pending events downgrade success or refund 61ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > creates a fresh order after a definitive failure cancels the attempt 48ms
 ✓ tests/integration/checkout.test.ts > Integration: Idempotent Checkout and Point-in-Time Order Preservation > executes atomic checkout, creates immutable order snapshots, and clears cart 31ms
 ✓ tests/integration/checkout.test.ts > Integration: Idempotent Checkout and Point-in-Time Order Preservation > rejects a changed checkout cart snapshot before reserving stock or creating an order 39ms
 ✓ tests/integration/checkout.test.ts > Integration: Idempotent Checkout and Point-in-Time Order Preservation > rejects an unsafe stored shipping policy before reserving inventory 29ms
 ✓ tests/integration/webhooks.test.ts > Integration: Live Webhook HTTP Route Handlers > handles Stripe webhook POST request via live Next.js route handler 31ms
 ✓ tests/integration/webhooks.test.ts > Integration: Live Webhook HTTP Route Handlers > handles Conekta webhook POST request via live Next.js route handler 12ms
 ✓ tests/integration/checkout-identity.test.ts > Integration: order identity persistence (ISS-180) > stores user_id for a signed-in buyer while keeping the receipt address 3ms
 ✓ tests/integration/checkout-identity.test.ts > Integration: order identity persistence (ISS-180) > still stores a guest order with no user_id 5ms
 ✓ tests/integration/checkout-identity.test.ts > Integration: order identity persistence (ISS-180) > refuses an order with neither an owner nor a contact address 8ms

 Test Files  7 passed (7)
      Tests  61 passed (61)
   Start at  22:52:17
   Duration  6.79s (transform 1.02s, setup 28ms, collect 1.21s, tests 5.14s, environment 0ms, prepare 75ms)
```

### Command 7

- **command**: `node_modules/.bin/vitest run tests/integration/checkout-{attempts,consumption,dispatch,shipping}.test.ts tests/integration/storefront-facts.test.tsx --reporter=verbose 2>&1`
- **date**: 2026-12-13T22:52:41.554Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/checkout-attempts.test.ts > stripe USD: serializes 9999 + 1600 tax + 500 shipping = 12099 on both attempts 175ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe USD: serializes 10000 + 1600 tax + 0 shipping = 11600 on both attempts 107ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe USD: serializes 10001 + 1600 tax + 0 shipping = 11601 on both attempts 111ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe USD: serializes 10004 + 1601 tax + 0 shipping = 11605 on both attempts 113ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN: serializes 9999 + 1600 tax + 500 shipping = 12099 on both attempts 110ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN: serializes 10000 + 1600 tax + 0 shipping = 11600 on both attempts 97ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN: serializes 10001 + 1600 tax + 0 shipping = 11601 on both attempts 96ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN: serializes 10004 + 1601 tax + 0 shipping = 11605 on both attempts 93ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN: serializes 9999 + 1600 tax + 500 shipping = 12099 on both attempts 91ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN: serializes 10000 + 1600 tax + 0 shipping = 11600 on both attempts 98ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN: serializes 10001 + 1600 tax + 0 shipping = 11601 on both attempts 92ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN: serializes 10004 + 1601 tax + 0 shipping = 11605 on both attempts 110ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > keeps JSON null pending and recovers on the original key 83ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > keeps invalid JSON pending and recovers on the original key 74ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > keeps missing ID pending and recovers on the original key 75ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > keeps wrong amount pending and recovers on the original key 81ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > keeps wrong currency pending and recovers on the original key 70ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > releases a definitive rejection, then validates a fresh attempt 84ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > rejects increase after the initial read without placing or reserving 99ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > rejects decrease after the initial read without placing or reserving 90ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > rejects remove after the initial read without placing or reserving 186ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > rejects empty after the initial read without placing or reserving 90ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN web > serializes simultaneous fresh submits after two lookup misses 154ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > keeps JSON null pending and recovers on the original key 70ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > keeps invalid JSON pending and recovers on the original key 66ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > keeps missing ID pending and recovers on the original key 68ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > keeps wrong amount pending and recovers on the original key 71ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > keeps wrong currency pending and recovers on the original key 71ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > releases a definitive rejection, then validates a fresh attempt 88ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > rejects increase after the initial read without placing or reserving 90ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > rejects decrease after the initial read without placing or reserving 91ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > rejects remove after the initial read without placing or reserving 174ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > rejects empty after the initial read without placing or reserving 94ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe MXN api > serializes simultaneous fresh submits after two lookup misses 152ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > keeps JSON null pending and recovers on the original key 83ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > keeps invalid JSON pending and recovers on the original key 69ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > keeps missing ID pending and recovers on the original key 69ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > keeps wrong amount pending and recovers on the original key 74ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > keeps wrong currency pending and recovers on the original key 68ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > releases a definitive rejection, then validates a fresh attempt 81ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > rejects increase after the initial read without placing or reserving 87ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > rejects decrease after the initial read without placing or reserving 88ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > rejects remove after the initial read without placing or reserving 166ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > rejects empty after the initial read without placing or reserving 85ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN web > serializes simultaneous fresh submits after two lookup misses 146ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > keeps JSON null pending and recovers on the original key 66ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > keeps invalid JSON pending and recovers on the original key 69ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > keeps missing ID pending and recovers on the original key 67ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > keeps wrong amount pending and recovers on the original key 67ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > keeps wrong currency pending and recovers on the original key 66ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > releases a definitive rejection, then validates a fresh attempt 77ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > rejects increase after the initial read without placing or reserving 89ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > rejects decrease after the initial read without placing or reserving 110ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > rejects remove after the initial read without placing or reserving 160ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > rejects empty after the initial read without placing or reserving 89ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta MXN api > serializes simultaneous fresh submits after two lookup misses 146ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe: the committed order has only one in-flight session request 109ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta: the committed order has only one in-flight session request 108ms
 ✓ tests/integration/checkout-attempts.test.ts > does not issue a receipt or proof for a different guest on the same cart 79ms
 ✓ tests/integration/checkout-attempts.test.ts > will not replay a signed-in order or issue its proof to another buyer on the same web cart 85ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe: signed checkout.session.completed and duplicate delivery win over a late session response 149ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta: signed order.paid and duplicate delivery win over a late session response 105ms
 ✓ tests/integration/checkout-attempts.test.ts > stripe: signed checkout.session.expired and duplicate delivery win over a late session response 84ms
 ✓ tests/integration/checkout-attempts.test.ts > conekta: signed order.expired and duplicate delivery win over a late session response 83ms
 ✓ tests/integration/checkout-attempts.test.ts > reconciles a persisted session after a cart cleanup rollback without a second provider request 73ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > consumes one unit once after increase, preserving new selections and SKUs 241ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > consumes one unit once after replace, preserving new selections and SKUs 220ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > consumes once on same-key recovery after an ambiguous first reply 127ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > leaves original and later units on ambiguous result 109ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > leaves original and later units on declined result 106ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > keeps later additions on a fresh submit without credentials 98ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > keeps later additions on a pending submit without credentials 130ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > retains a newly linked booking while paying for goods 116ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > consumes one unit once after increase, preserving new selections and SKUs 212ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > consumes one unit once after replace, preserving new selections and SKUs 219ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > consumes once on same-key recovery after an ambiguous first reply 125ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > leaves original and later units on ambiguous result 103ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > leaves original and later units on declined result 106ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > keeps later additions on a fresh submit without credentials 91ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > keeps later additions on a pending submit without credentials 117ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > retains a newly linked booking while paying for goods 110ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > consumes one unit once after increase, preserving new selections and SKUs 211ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > consumes one unit once after replace, preserving new selections and SKUs 221ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > consumes once on same-key recovery after an ambiguous first reply 127ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > leaves original and later units on ambiguous result 104ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > leaves original and later units on declined result 108ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > keeps later additions on a fresh submit without credentials 88ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > keeps later additions on a pending submit without credentials 121ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > retains a newly linked booking while paying for goods 110ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > consumes one unit once after increase, preserving new selections and SKUs 208ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > consumes one unit once after replace, preserving new selections and SKUs 213ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > consumes once on same-key recovery after an ambiguous first reply 124ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > leaves original and later units on ambiguous result 104ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > leaves original and later units on declined result 105ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > keeps later additions on a fresh submit without credentials 86ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > keeps later additions on a pending submit without credentials 115ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > retains a newly linked booking while paying for goods 111ms
 ✓ tests/integration/checkout-consumption.test.ts > consumes at most the remaining units when the buyer reduces a purchased line 87ms
 ✓ tests/integration/checkout-consumption.test.ts > scopes cleanup to the original cart, even when given another owner's line ID 37ms
 ✓ tests/integration/checkout-consumption.test.ts > A8: a deferred SQL failure after immediate cart deletion rolls back the entire purchase 35ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe= Conekta= → null 135ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=   Conekta=	 → null 50ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=local-only Conekta= → Stripe 51ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe= Conekta=local-only → Conekta 49ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=local-only Conekta=local-only → Stripe 51ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 en: show only configured, localized public hours 188ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 es-MX: show only configured, localized public hours 18ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13456 subtotal, 13457 threshold, 875 fee → 875 shipping, 16484 total 88ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13457 subtotal, 13457 threshold, 875 fee → 0 shipping, 15610 total 65ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13458 subtotal, 13457 threshold, 875 fee → 0 shipping, 15611 total 69ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13456 subtotal, 13457 threshold, 0 fee → 0 shipping, 15609 total 64ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13456 subtotal, 0 threshold, 875 fee → 0 shipping, 15609 total 64ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13456 subtotal, 13457 threshold, 875 fee → 875 shipping, 16484 total 66ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13457 subtotal, 13457 threshold, 875 fee → 0 shipping, 15610 total 67ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13458 subtotal, 13457 threshold, 875 fee → 0 shipping, 15611 total 61ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13456 subtotal, 13457 threshold, 0 fee → 0 shipping, 15609 total 64ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13456 subtotal, 0 threshold, 875 fee → 0 shipping, 15609 total 76ms
 ✓ tests/integration/checkout-dispatch.test.ts > does not open a session when cancellation wins just before dispatch 60ms
 ✓ tests/integration/checkout-dispatch.test.ts > fences a late success after dispatch ownership changes 112ms
{"level":"warn","time":"2026-12-13T22:52:41.155Z","scope":"checkout","msg":"Checkout dispatch release failed; waiting for expiry"}
 ✓ tests/integration/checkout-dispatch.test.ts > fences a late decline after dispatch ownership changes 114ms
 ✓ tests/integration/checkout-dispatch.test.ts > keeps a committed redirect even if releasing the dispatch lease fails 56ms
 ✓ tests/integration/checkout-dispatch.test.ts > rolls back line consumption if the increment cannot be saved after session persistence 75ms
 ✓ tests/integration/checkout-dispatch.test.ts > projects only a replay hint for a pending web basket after retirement and policy removal 86ms
 ✓ tests/integration/checkout-dispatch.test.ts > does not append an unrelated pending session to an already settled intent 69ms

 Test Files  5 passed (5)
      Tests  124 passed (124)
   Start at  22:52:24
   Duration  17.13s (transform 782ms, setup 32ms, collect 946ms, tests 15.69s, environment 0ms, prepare 191ms)
```

### Command 8

- **command**: `node_modules/.bin/vitest run tests/integration/{settings-configuration,catalog-titles,catalog-storefront,product-image-contract,product-image-cleanup}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T22:52:49.370Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > lower UUIDs: upload, gallery, API, PDP metadata and private bytes agree 136ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > upper UUIDs: upload, gallery, API, PDP metadata and private bytes agree 64ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > mixed UUIDs: upload, gallery, API, PDP metadata and private bytes agree 50ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > compares UUIDs, not object keys: reads and detaches the exact legacy object and compacts 37ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > rejects a wrong pair and a matching row with another product's key without object access or writes 25ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > a private object is not read for an archived product, but an admin can still detach it 30ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > preserves external redirects and detach, while denying archived public reads 14ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > checks authorization before validating UUIDs; malformed paths never reach storage 23ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > admin create compacts omitted ranks in input order 19ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > import create compacts omitted ranks in input order 36ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > orders legacy ties by UUID for gallery, PDP and metadata before an append compacts them 37ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > patch persists dense stable positions without a later append 40ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > import persists dense stable positions without a later append 58ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > a replacement queued behind an upload is compact even when it commits last 86ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > checks the cap when import commits before an upload 133ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes same-case uploads at nine: one 201, one 422, positions 0–9 121ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case uploads at nine: one 201, one 422, positions 0–9 120ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case removal then append, with no gap or duplicate 131ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an append follows the normalized positions of a tied and sparse replacement 132ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > checks the cap after a mixed-case PATCH replaces the gallery 121ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > never switches galleries if a slug is reassigned while import waits for its lock 67ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an earlier mixed-case upload makes the import preview stale under the shared lock 125ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > excludes archived products from every query 30ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > searches title and description case-insensitively 11ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > does not treat wildcard characters in the search as wildcards 14ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > survives injection-shaped search input 8ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters by category and product type 12ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters by attribute facets case-insensitively and ANDs them 7ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters on the display variant's stock 15ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: sorting (ISS-190 SR-AC-04) > orders featured and newest identically, newest-first, with an id tie-break 7ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: sorting (ISS-190 SR-AC-04) > orders by display-variant price with a deterministic tie-break 12ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > partitions the full result set across pages without duplicates 13ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > keeps the same partition under every sort 24ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > reports an honest total on an out-of-range page 5ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > reports zero for an empty filtered result without a row query 2ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: inactive-first 11ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: all-inactive 10ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: variant-tie 11ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: no-inventory 10ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275: never counts inactive stock or another variant's stock for inStock=1 12ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275: keeps active and retired choices in one PDP read and archived products hidden 18ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > prefers the active variant even when an inactive one was created first 3ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > falls back to the first variant when every variant is inactive 3ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > treats a missing inventory row as zero stock 3ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > uses the same display variant on the home strip as in the catalog 6ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > loads a catalog page in a constant number of statements 37ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > adds no statements for filters, sorts or the stock join 96ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > loads the home strip in one relational read 10ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > keeps the statement count flat as fixture rows grow 29ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > reports counts for a filtered page with the stock lateral 17ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > excludes newer legacy blanks before the featured limit, not from the catalog 25ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > does not advertise or match inactive categories, but keeps their products browsable 13ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > keeps a product discoverable across category removal before the contract and backfill 411ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > #275 MED-04: category counts and pages use the same title rule as the promotion 55ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > checks category eligibility before the landing limit, outside the featured window 25ms
 ✓ tests/integration/catalog-storefront.test.ts > cleanup guard > only ever wrote prefixed fixture rows 1ms
 ✓ tests/integration/product-image-cleanup.test.ts > #275 A10: a deferred SQL failure preserves both the gallery and the exact private object 50ms
 ✓ tests/integration/product-image-cleanup.test.ts > an unavailable store before detach leaves the row and bytes in place 15ms
 ✓ tests/integration/product-image-cleanup.test.ts > a failed post-commit deletion is explicit and the normal worker can finish it 165ms
 ✓ tests/integration/product-image-cleanup.test.ts > never deletes an exact legacy key still used by another gallery row 33ms
 ✓ tests/integration/product-image-cleanup.test.ts > a worker cannot claim an overdue task in the middle of the request's deletion 31ms
 ✓ tests/integration/product-image-cleanup.test.ts > a worker replay rechecks references after reattachment 33ms
 ✓ tests/integration/product-image-cleanup.test.ts > terminally rejects mismatched owners, buckets, external URLs and tasks before deleting 36ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > reads environment values as defaults when nothing is stored 5ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > persists an admin change and makes it win over a contradictory env value 10ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > writes one audit row per changed key with before and after 8ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > does not write an audit row when a value is unchanged 7ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > requires a matching version for every edit, including absence, without materializing no-ops 5ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > distinguishes absence, invalid stored null and an explicit override matching the env 10ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > rejects a stale reset atomically and audits a fresh reset only once 18ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > does not let an unreadable configuration object serve as an edit baseline 5ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > preserves unrelated keys when saving a subset 9ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > rejects an invalid value without writing anything 3ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > rejects an unknown setting key 2ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > refuses a non-admin actor 1ms
 ✓ tests/integration/settings-configuration.test.ts > LLM runtime bridge honours admin overrides (ISS-182) > applies a stored budget over the environment 6ms
 ✓ tests/integration/settings-configuration.test.ts > LLM runtime bridge honours admin overrides (ISS-182) > passes administrator-set model and base URL through to the provider config 7ms
 ✓ tests/integration/settings-configuration.test.ts > LLM runtime bridge honours admin overrides (ISS-182) > never leaks the API key into the synthesized env map from the database 2ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > is off by default with no stored configuration 2ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > is on once an admin enables it and a key is present 6ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > reports missing_provider_key instead of pretending the module works 6ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > allows a local base URL without a key 6ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for http://localhost:11434/v1 without a key 7ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for http://127.0.0.1:11434/v1 without a key 6ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for http://host.docker.internal:11434/v1 without a key 6ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for http://[::1]:11434/v1 without a key 6ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for https://api.openai.com/v1 without a key 5ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for https://localhost.evil.example.com/v1 without a key 6ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > accepts the legacy OPENAI_API_KEY alias for a remote provider 6ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > reports a switched-off module as disabled, never as missing a key 5ms
 ✓ tests/integration/settings-configuration.test.ts > settings concurrency (#275 HIGH-03) > 'missing' row, 'same' keys: serialize writes in independent sessions 76ms
 ✓ tests/integration/settings-configuration.test.ts > settings concurrency (#275 HIGH-03) > 'missing' row, 'disjoint' keys: serialize writes in independent sessions 14ms
 ✓ tests/integration/settings-configuration.test.ts > settings concurrency (#275 HIGH-03) > 'existing' row, 'same' keys: serialize writes in independent sessions 11ms
 ✓ tests/integration/settings-configuration.test.ts > settings concurrency (#275 HIGH-03) > 'existing' row, 'disjoint' keys: serialize writes in independent sessions 10ms
 ✓ tests/integration/catalog-titles.test.ts > #275 HIGH-08 shared title writes > trims both service inputs before measuring length and rejects blanks without touching stock 39ms
 ✓ tests/integration/catalog-titles.test.ts > #275 HIGH-08 shared title writes > admin POST rejects a blank title with 400 and stores trimmed Unicode 38ms
 ✓ tests/integration/catalog-titles.test.ts > #275 HIGH-08 shared title writes > admin PATCH rejects a blank title with 400 and stores trimmed Unicode 48ms
 ✓ tests/integration/catalog-titles.test.ts > #275 HIGH-08 shared title writes > json preview and commit reject the entire file, then trim both creates and updates 189ms
 ✓ tests/integration/catalog-titles.test.ts > #275 HIGH-08 shared title writes > csv preview and commit reject the entire file, then trim both creates and updates 174ms
 ✓ tests/integration/catalog-titles.test.ts > #275 MED-04 keeps a named product but not its inactive category on public API cards 28ms

 Test Files  5 passed (5)
      Tests  100 passed (100)
   Start at  22:52:41
   Duration  7.36s (transform 999ms, setup 27ms, collect 1.99s, tests 4.93s, environment 0ms, prepare 161ms)
```

### Command 9

- **command**: `node_modules/.bin/vitest run tests/unit/{verify,release-verification-bound,checkout-country,design-tokens,theme-activation,theme-pack,settings-audit,settings-values,settings-registry}.test.ts tests/unit/settings-form-labels.test.tsx --reporter=verbose 2>&1`
- **date**: 2026-12-13T22:52:51.941Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > runs nine gates once, including both 2c checks and the two-pack runner 42ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > stops at npm run typecheck and reports its real failure 13ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > stops at npm run lint and reports its real failure 16ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > stops at npm run catalog:check and reports its real failure 17ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > stops at npm run audit:design-system -- --error and reports its real failure 20ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > stops at npm run theme:check and reports its real failure 23ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > stops at npm run test:unit and reports its real failure 25ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > stops at npm run test:integration and reports its real failure 27ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > stops at npm run build and reports its real failure 33ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > stops at npx playwright test and reports its real failure 34ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > stops at npm run test:e2e:theme:screens and reports its real failure 39ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > cannot start with an unwritable report 8ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > stops when a row cannot be appended, even after a successful command 16ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > propagates a report publication failure instead of printing the banner 37ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > keeps the required color list exhaustive and presets aligned with the CSS cookie allowlist 5ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > validates every bundled preset's required tokens in light and dark 9ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > maps every required semantic color to an opacity-capable Tailwind color 6ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > covers every required §3.3 token family for each preset and density 2ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'default text on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'muted text on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'default text on card' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'muted text on card' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'text on brand' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'brand action label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'accent label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'secondary action label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'inverse text' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'link on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'hovered link on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'selected text' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'default control boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'interactive boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'focus ring on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'focus ring on offset' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'inverse boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'success status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'success text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'success status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'success solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'warning status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'warning text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'warning status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'warning solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'error status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'error text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'error status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'error solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'info status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'info text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'info status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / light contrast > 'info solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'default text on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'muted text on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'default text on card' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'muted text on card' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'text on brand' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'brand action label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'accent label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'secondary action label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'inverse text' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'link on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'hovered link on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'selected text' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'default control boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'interactive boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'focus ring on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'focus ring on offset' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'inverse boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'success status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'success text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'success status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'success solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'warning status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'warning text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'warning status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'warning solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'error status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'error text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'error status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'error solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'info status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'info text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'info status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > minimal-mono / dark contrast > 'info solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'default text on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'muted text on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'default text on card' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'muted text on card' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'text on brand' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'brand action label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'accent label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'secondary action label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'inverse text' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'link on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'hovered link on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'selected text' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'default control boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'interactive boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'focus ring on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'focus ring on offset' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'inverse boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'success status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'success text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'success status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'success solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'warning status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'warning text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'warning status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'warning solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'error status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'error text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'error status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'error solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'info status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'info text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'info status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / light contrast > 'info solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'default text on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'muted text on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'default text on card' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'muted text on card' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'text on brand' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'brand action label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'accent label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'secondary action label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'inverse text' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'link on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'hovered link on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'selected text' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'default control boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'interactive boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'focus ring on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'focus ring on offset' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'inverse boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'success status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'success text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'success status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'success solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'warning status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'warning text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'warning status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'warning solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'error status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'error text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'error status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'error solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'info status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'info text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'info status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > warm-editorial / dark contrast > 'info solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'default text on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'muted text on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'default text on card' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'muted text on card' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'text on brand' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'brand action label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'accent label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'secondary action label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'inverse text' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'link on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'hovered link on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'selected text' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'default control boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'interactive boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'focus ring on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'focus ring on offset' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'inverse boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'success status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'success text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'success status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'success solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'warning status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'warning text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'warning status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'warning solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'error status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'error text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'error status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'error solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'info status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'info text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'info status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / light contrast > 'info solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'default text on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'muted text on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'default text on card' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'muted text on card' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'text on brand' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'brand action label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'accent label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'secondary action label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'inverse text' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'link on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'hovered link on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'selected text' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'default control boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'interactive boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'focus ring on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'focus ring on offset' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'inverse boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'success status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'success text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'success status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'success solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'warning status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'warning text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'warning status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'warning solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'error status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'error text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'error status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'error solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'info status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'info text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'info status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > cyber-modern / dark contrast > 'info solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'default text on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'muted text on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'default text on card' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'muted text on card' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'text on brand' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'brand action label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'accent label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'secondary action label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'inverse text' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'link on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'hovered link on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'selected text' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'default control boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'interactive boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'focus ring on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'focus ring on offset' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'inverse boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'success status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'success text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'success status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'success solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'warning status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'warning text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'warning status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'warning solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'error status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'error text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'error status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'error solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'info status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'info text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'info status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / light contrast > 'info solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'default text on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'muted text on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'default text on card' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'muted text on card' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'text on brand' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'brand action label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'accent label' (4.5:1 minimum) 1ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'secondary action label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'inverse text' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'link on page' (4.5:1 minimum) 4ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'hovered link on page' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'selected text' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'default control boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'interactive boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'focus ring on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'focus ring on offset' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'inverse boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'success status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'success text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'success status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'success solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'warning status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'warning text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'warning status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'warning solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'error status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'error text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'error status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'error solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'info status indicator on page' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'info text on status background' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'info status boundary' (3:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > atelier-sample / dark contrast > 'info solid status label' (4.5:1 minimum) 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > rejects missing required tokens, legacy layout metadata, and unsafe theme values 2ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > emits a raw CSS variable and RGB channel companion for every color in every theme mode 20ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > emits every shared §3.3 token as CSS for each theme and both densities 13ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > generates deterministic CSS that matches the checked-in artifact 10ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > honors reduced-motion preferences through the duration token 0ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > compiles alpha utilities and every token family to generated CSS variables 153ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > contains no retired undefined semantic color utilities in application source 20ms
 ✓ tests/unit/design-tokens.test.ts > design token contract > resolves theme cookies against the closed preset, mode, and density allowlists 2ms
 ✓ tests/unit/settings-audit.test.ts > settings audit gate (category 13) > runs against the real repository with no blocking failure 69ms
 ✓ tests/unit/settings-audit.test.ts > settings audit gate (category 13) > fails when an admin setting is read straight from process.env 2ms
 ✓ tests/unit/settings-audit.test.ts > settings audit gate (category 13) > passes when the value is read through an injected env map instead 1ms
 ✓ tests/unit/settings-audit.test.ts > settings audit gate (category 13) > fails on a variable declared in a template and read nowhere 1ms
 ✓ tests/unit/settings-audit.test.ts > settings audit gate (category 13) > reports the classification totals so the matrix can be checked by eye 52ms
 ✓ tests/unit/settings-audit.test.ts > settings audit gate (category 13) > treats a commented-out variable as documented, not as missing 1ms
 ✓ tests/unit/settings-audit.test.ts > settings audit gate (category 13) > does not mistake a prose comment for a declaration 1ms
 ✓ tests/unit/settings-audit.test.ts > settings audit gate (category 13) > does not treat prose acronyms like CLI and JSON as env declarations 1ms
 ✓ tests/unit/settings-audit.test.ts > settings audit gate (category 13) > counts a keyed lookup such as envValue(env, "NAME") as a real read 1ms
 ✓ tests/unit/settings-registry.test.ts > settings registry (ISS-182) > assigns every setting exactly one home 3ms
 ✓ tests/unit/settings-registry.test.ts > settings registry (ISS-182) > gives every setting a unique key 0ms
 ✓ tests/unit/settings-registry.test.ts > settings registry (ISS-182) > gives every setting a unique environment variable 0ms
 ✓ tests/unit/settings-registry.test.ts > settings registry (ISS-182) > never marks an admin setting as sensitive without a schema 1ms
 ✓ tests/unit/settings-registry.test.ts > settings registry (ISS-182) > gives every renderable setting copy keys and no other setting any 3ms
 ✓ tests/unit/settings-registry.test.ts > settings registry (ISS-182) > keeps the generated-deliverables module default-off 0ms
 ✓ tests/unit/settings-registry.test.ts > settings registry (ISS-182) > only classifies credentials as secrets 1ms
 ✓ tests/unit/settings-registry.test.ts > settings registry (ISS-182) > declares every admin-setting env default in at least one template 1ms
 ✓ tests/unit/settings-registry.test.ts > settings registry (ISS-182) > routes LLM configuration through the settings layer, not direct env reads 0ms
 ✓ tests/unit/settings-registry.test.ts > settings registry (ISS-182) > keeps local-provider detection in one module 1ms
 ✓ tests/unit/settings-registry.test.ts > settings registry (ISS-182) > does not read the generated-deliverables flag from the environment at runtime 13ms
 ✓ tests/unit/settings-registry.test.ts > settings registry (ISS-182) > resolves every copy key in both locales 6ms
 ✓ tests/unit/settings-registry.test.ts > settings registry (ISS-182) > does not promise cost-alert email delivery it cannot perform 3ms
 ✓ tests/unit/settings-registry.test.ts > settings registry (ISS-182) > keeps the exhaustive copy map in step with the registry 1ms
 ✓ tests/unit/settings-registry.test.ts > settings registry (ISS-182) > provides a translation for every key the copy map asks for 2ms
 ✓ tests/unit/settings-registry.test.ts > settings registry (ISS-182) > refuses to resolve copy for a definition with no copy keys 1ms
 ✓ tests/unit/theme-activation.test.ts > Unit: theme pack activation > registers the bundled pack selected by THEME_PACKS 2ms
 ✓ tests/unit/theme-activation.test.ts > Unit: theme pack activation > keeps the preset and installed slots on the same process activation 1ms
 ✓ tests/unit/theme-activation.test.ts > Unit: theme pack activation > atelier-sample only locks a globally installed preset 1ms
 ✓ tests/unit/theme-activation.test.ts > Unit: theme pack activation > editorial-reference, atelier-sample only locks a globally installed preset 1ms
 ✓ tests/unit/theme-activation.test.ts > Unit: theme pack activation > editorial-reference only locks a globally installed preset 0ms
 ✓ tests/unit/theme-activation.test.ts > Unit: theme pack activation > unknown-pack only locks a globally installed preset 0ms
 ✓ tests/unit/theme-activation.test.ts > Unit: theme pack activation >  only locks a globally installed preset 0ms
 ✓ tests/unit/theme-activation.test.ts > Unit: theme pack activation > leaves registries empty when no pack is selected 0ms
 ✓ tests/unit/theme-activation.test.ts > Unit: theme pack activation > rejects slot keys that are not StorefrontSlotName values 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > normalizes "mx" to MX 1ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > normalizes "\t mx  " to MX 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > normalizes "US" to US 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > normalizes "Us" to US 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > normalizes "me" to ME 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > normalizes "gb" to GB 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > normalizes "ss" to SS 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > normalizes "ax" to AX 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects undefined without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects null without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects 12 without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "   " without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "\t \n" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "M" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "MEX" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "12" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "ZZ" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "AA" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "UK" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "EU" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "XK" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "XX" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "AN" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "M X" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "ß" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "ıd" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "uſ" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "ＭＸ" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > accepts exactly the assigned ISO 3166-1 set, in either case 6ms
 ✓ tests/unit/settings-values.test.ts > settings resolution precedence (ISS-182) > prefers the stored admin value over the environment 1ms
 ✓ tests/unit/settings-values.test.ts > settings resolution precedence (ISS-182) > falls back to the environment when nothing is stored 0ms
 ✓ tests/unit/settings-values.test.ts > settings resolution precedence (ISS-182) > is off when neither the database nor the environment says otherwise 0ms
 ✓ tests/unit/settings-values.test.ts > settings resolution precedence (ISS-182) > ignores an invalid stored value and reports it 1ms
 ✓ tests/unit/settings-values.test.ts > settings resolution precedence (ISS-182) > falls all the way back when both stored and env are invalid 0ms
 ✓ tests/unit/settings-values.test.ts > settings resolution precedence (ISS-182) > resolves every admin setting exactly once 0ms
 ✓ tests/unit/settings-values.test.ts > settings resolution precedence (ISS-182) > drops provenance in the value-only view 0ms
 ✓ tests/unit/settings-values.test.ts > setting coercion (ISS-182) > accepts the string forms an env var or form field produces 0ms
 ✓ tests/unit/settings-values.test.ts > setting coercion (ISS-182) > rejects empty and missing values instead of coercing them 0ms
 ✓ tests/unit/settings-values.test.ts > setting coercion (ISS-182) > enforces numeric bounds 0ms
 ✓ tests/unit/settings-values.test.ts > setting coercion (ISS-182) > validates enumerations 0ms
 ✓ tests/unit/settings-values.test.ts > setting coercion (ISS-182) > validates URLs 0ms
 ✓ tests/unit/settings-values.test.ts > setting coercion (ISS-182) > reports the environment default, falling back to the registry 0ms
 ✓ tests/unit/theme-pack.test.ts > Theme Pack Loader & Validator > validates a well-formed ThemePack 1ms
 ✓ tests/unit/theme-pack.test.ts > Theme Pack Loader & Validator > fails validation when name or version is missing 0ms
 ✓ tests/unit/theme-pack.test.ts > Theme Pack Loader & Validator > registers theme pack slot overrides successfully 1ms
 ✓ tests/unit/release-verification-bound.test.ts > Unit: release verification is bounded (ISS-201) > bounds the whole release job, not only the verify step 0ms
 ✓ tests/unit/release-verification-bound.test.ts > Unit: release verification is bounded (ISS-201) > only counts a timeout at the requested indentation 0ms
 ✓ tests/unit/release-verification-bound.test.ts > Unit: release verification is bounded (ISS-201) > keeps the tighter step-level bound on the verification gates 0ms
 ✓ tests/unit/release-verification-bound.test.ts > Unit: release verification is bounded (ISS-201) > selects Mailpit only for that verification step 0ms
 ✓ tests/unit/release-verification-bound.test.ts > Unit: release verification is bounded (ISS-201) > keeps the production preflight on the real PROD_* contract 0ms
 ✓ tests/unit/release-verification-bound.test.ts > Unit: release verification is bounded (ISS-201) > does not name Mailpit anywhere else in the workflow 0ms
 ✓ tests/unit/settings-form-labels.test.tsx > SettingsForm accessible names > labels the feature.enabled control with its own text 0ms
 ✓ tests/unit/settings-form-labels.test.tsx > SettingsForm accessible names > labels the mode control with its own text 0ms
 ✓ tests/unit/settings-form-labels.test.tsx > SettingsForm accessible names > labels the threshold control with its own text 0ms
 ✓ tests/unit/settings-form-labels.test.tsx > SettingsForm accessible names > gives an explicit reset a distinct label and only offers it for an override 0ms
 ✓ tests/unit/settings-form-labels.test.tsx > SettingsForm accessible names > gives every control a matching id so the label points at something 0ms

 Test Files  10 passed (10)
      Tests  381 passed (381)
   Start at  22:52:49
   Duration  2.11s (transform 396ms, setup 38ms, collect 788ms, tests 807ms, environment 0ms, prepare 80ms)
```

### Command 10

- **command**: `node_modules/.bin/vitest run tests/unit/{locale-profiles,storefront-smoke,deploy-vercel}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T22:52:53.863Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

stderr | tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > checks the returned marker es-MX:never before promotion and persists the verified candidate
[release:vercel] autoAssignCustomDomains is enabled; verify Vercel production-branch auto-deploy behavior before the next production push. This workflow does not change the project setting.

 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > records only validated, public deployment metadata for en,es-MX/always 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > records only validated, public deployment metadata for en/always 0ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > records only validated, public deployment metadata for en/never 0ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > records only validated, public deployment metadata for es-MX/always 0ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > records only validated, public deployment metadata for es-MX/never 0ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > treats missing optional production secrets as absent but rejects ambiguous metadata 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > wires preflight, deployment and both maintenance checks, not the current pair into rollback 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > checks the returned marker es-MX:never before promotion and persists the verified candidate 42ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > checks the returned marker en:always before promotion and persists the verified candidate 4ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > checks the returned marker undefined before promotion and persists the verified candidate 3ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"substate":"ROLLING"} 3ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"substate":"PROMOTED"} 3ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"substate":""} 3ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"disableAssignment":true} 4ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"enableGitDeployments":true} 4ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not accept matching headers on a sign-in page pretending to be health 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"compiled":"en:always"} 4ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"offline":true} 3ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"compiled":null} 4ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildStatus":307} 3ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildStatus":401} 3ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildUrl":"changed.vercel.app"} 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildUrl":"fixture.vercel.app.example.com"} 3ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildUrl":"https://ignored@fixture.vercel.app"} 4ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not roll back to an inconsistent build (en:never) 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not roll back to an inconsistent build (null) 1ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > verifies every bilingual document on an unmarked rollback destination before moving the pointer 14ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > supports a real pre-header bilingual rollback target after checking all 12 documents 11ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects changed project settings after proving a rollback build ({"enableGitDeployments":true}) 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects changed project settings after proving a rollback build ({"disableAssignment":true}) 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not accept drift between the verified target marker and the serving origin 12ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > refuses to move the pointer if the previous deployment has malformed metadata 1ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects non-HTTPS and non-origin base URLs before any request 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > uses the verified previous deployment even for a same-SHA rollback to bare Spanish 10ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > observes the contract window before migration and fails on a false admin redirect 21ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > requires both homes and all twelve pages for a pre-profile rollback 9ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not let same-language login HTML pass any legal probe 6ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (0) 10ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (1) 6ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (2) 6ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (3) 7ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (4) 7ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (5) 9ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (6) 10ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (7) 9ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (8) 8ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (9) 10ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (10) 9ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (11) 7ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (0) 7ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (1) 7ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (2) 9ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (3) 13ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (4) 7ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (5) 6ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (6) 6ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for malformed deployment metadata and records the failed target 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for mismatch deployment metadata and records the failed target 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for missing deployment metadata and records the failed target 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for wrong ID deployment metadata and records the failed target 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for wrong SHA deployment metadata and records the failed target 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for alias drift deployment metadata and records the failed target 8ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for profile drift deployment metadata and records the failed target 8ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > keeps automatic rollback ineligible if proof is interrupted after a build mismatch 3ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > reports every bad route, guard and header without following or logging the location 11ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "" / "always" 13ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings " " / "never" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en," / "always" 4ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en,en" / "never" 3ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en,es-MX" / "never" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "es-MX,en" / "never" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "es-MX,en" / "always" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "es" / "always" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en,fr" / "always" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en" / "" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en" / "as-needed" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "es-MX" / "false" 2ms
 ✓ tests/unit/locale-profiles.test.ts > defaults to both prefixed locales, English by default, with negotiation 108ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (always) > uses one canonical public path for metadata, pagination, email and API documentation 33ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (always) > rejects disabled paths; ignores conflicting headers and cookies, preserving the exact query 21ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (always) > keeps API, spec, CSP, status, headless and maintenance contracts separate from page prefixes 16ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (never) > uses one canonical public path for metadata, pagination, email and API documentation 7ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (never) > rejects disabled paths; ignores conflicting headers and cookies, preserving the exact query 16ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (never) > keeps API, spec, CSP, status, headless and maintenance contracts separate from page prefixes 27ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (always) > uses one canonical public path for metadata, pagination, email and API documentation 7ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (always) > rejects disabled paths; ignores conflicting headers and cookies, preserving the exact query 15ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (always) > keeps API, spec, CSP, status, headless and maintenance contracts separate from page prefixes 12ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (never) > uses one canonical public path for metadata, pagination, email and API documentation 7ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (never) > rejects disabled paths; ignores conflicting headers and cookies, preserving the exact query 18ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (never) > keeps API, spec, CSP, status, headless and maintenance contracts separate from page prefixes 14ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > creates a production deployment for the exact SHA, not a branch 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > requires every configured production URL to be a valid HTTPS origin 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > rejects custom ports, IP literals, single-label names, and special-use/reserved DNS names 1ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > does not make Vercel API requests when configured production host validation fails 1ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > fails when the project has no Git link 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > classifies READY, failed, and pending states 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > rejects deployments with the wrong project or exact commit SHA 1ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > builds the rollback request with the team scope 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel production promotion verification (ISS-269) > does not promote again when candidate and all aliases are already verified 1ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel production promotion verification (ISS-269) > promotes once when the candidate pointer is active but required aliases are missing 1ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel production promotion verification (ISS-269) > reconciles a lost promotion response without retrying the mutating request 1ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel production promotion verification (ISS-269) > stops immediately on a definite promotion rejection 1ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel production promotion verification (ISS-269) > refuses to overwrite a target changed since the pre-deploy snapshot 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel production promotion verification (ISS-269) > rejects a matching read that completes after the verification deadline 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel production promotion verification (ISS-269) > stops polling if another actor replaces the target during alias propagation 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel production promotion verification (ISS-269) > fails closed when the active candidate never receives every configured alias 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel smoke target verification (ISS-269) > requires exact deployment identity, active production pointer, and every alias 1ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel rollback target and alias verification (ISS-269) > preflights the expected current target and exact identity for interrupted promotion recovery 1ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel rollback target and alias verification (ISS-269) > rejects the expected active target before any Vercel API read or mutation 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel rollback target and alias verification (ISS-269) > rejects an already-active destination when it differs from the expected current snapshot 1ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel rollback target and alias verification (ISS-269) > verifies the rollback deployment SHA, active pointer, and aliases 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel rollback target and alias verification (ISS-269) > reconciles a lost rollback response without repeating the POST 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel rollback target and alias verification (ISS-269) > restores the no-mutation path when the requested rollback target is already active but aliases are missing 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel rollback target and alias verification (ISS-269) > classifies a definite rollback rejection as not applied 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel rollback target and alias verification (ISS-269) > fails closed when rollback target aliases do not propagate before timeout 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel rollback target and alias verification (ISS-269) > refuses a stale rollback before mutating Vercel 1ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: known-good rollback target selection > uses the active target when it owns every production host 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: known-good rollback target selection > skips an unaliased active target and finds the last alias-owning deployment 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: known-good rollback target selection > refuses to release when no alias-owning production deployment exists 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: known-good rollback target selection > returns null for a first release with no production target 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: rollback alias precondition > refuses an unaliased rollback target before mutation when autoAssign is false 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: promotion alias precondition > refuses to promote an unaliased candidate when autoAssign is false 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: promotion alias precondition > allows a candidate that already owns the hosts when autoAssign is false 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: promotion alias precondition > allows promotion when autoAssign can assign the hosts 0ms

 Test Files  3 passed (3)
      Tests  124 passed (124)
   Start at  22:52:52
   Duration  1.49s (transform 316ms, setup 25ms, collect 312ms, tests 748ms, environment 0ms, prepare 197ms)
```

### Command 11

- **command**: `node_modules/.bin/vitest run tests/unit/{email,email-templates,email-sender,email-scope-guards,email-transport,email-provider}.test.ts tests/integration/{email,booking-email,email-verification,contact-inbox,contact-rate-limit,newsletter}.test.ts 2>&1`
- **date**: 2026-12-13T22:52:57.167Z
- **exit**: 1

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/unit/email.test.ts (9 tests) 641ms
   ✓ Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport  520ms
stdout | tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > returns uncertain when retry finalization fails after the provider accepts
{
  severity_local: 'NOTICE',
  severity: 'NOTICE',
  code: '00000',
  message: 'trigger "test_fail_retry_audit" for relation "admin_audit_log" does not exist, skipping',
  file: 'dropcmds.c',
  line: '528',
  routine: 'does_not_exist_skipping'
}

stdout | tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > returns uncertain when retry finalization fails after the provider accepts
{
  severity_local: 'NOTICE',
  severity: 'NOTICE',
  code: '00000',
  message: 'function test_fail_retry_audit() does not exist, skipping',
  file: 'dropcmds.c',
  line: '528',
  routine: 'does_not_exist_skipping'
}

 ✓ tests/integration/contact-inbox.test.ts (19 tests) 582ms
stdout | tests/integration/booking-email.test.ts
[db:migrate] connecting to database...

stdout | tests/integration/booking-email.test.ts
[db:migrate] advisory lock acquired

stdout | tests/integration/booking-email.test.ts
[db:migrate] applying pending drizzle migrations...

stdout | tests/integration/booking-email.test.ts
[db:migrate] migrations applied successfully

stdout | tests/integration/booking-email.test.ts
[db:seed] connecting to database...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding demo prices in USD...
[db:seed] seeding initial users...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding categories...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding products & variants...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding inventory levels...

stdout | tests/integration/booking-email.test.ts
[db:seed] database seeded successfully

 ❯ tests/integration/booking-email.test.ts (6 tests | 2 failed) 267ms
   × Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 46ms
     → expected null not to be null
   × Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 26ms
     → expected null not to be null
   ✓ Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 2ms
   ✓ Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 1ms
   ✓ Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 4ms
   ✓ Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 6ms
 ✓ tests/unit/email-scope-guards.test.ts (6 tests) 82ms
 ✓ tests/integration/newsletter.test.ts (8 tests) 113ms
 ✓ tests/integration/email-verification.test.ts (7 tests) 45ms
 ✓ tests/integration/contact-rate-limit.test.ts (9 tests) 40ms
 ✓ tests/unit/email-sender.test.ts (29 tests) 5ms
 ❯ tests/integration/email.test.ts (1 test | 1 failed) 1ms
   × Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 1ms
     → expected undefined to be defined
 ✓ tests/unit/email-transport.test.ts (10 tests) 4ms
 ✓ tests/unit/email-provider.test.ts (22 tests) 8ms
 ✓ tests/unit/email-templates.test.ts (12 tests) 4ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback
AssertionError: expected null not to be null
 ❯ tests/integration/booking-email.test.ts:147:31
    145|
    146|     const confirmedMail = await findDelivered(`Booking confirmed (${bo…
    147|     expect(confirmedMail).not.toBeNull();
       |                               ^
    148|     const confirmedBody = bodyOf(confirmedMail);
    149|     expect(confirmedBody).toContain(bookingNumber);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯

 FAIL  tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups
AssertionError: expected null not to be null
 ❯ tests/integration/booking-email.test.ts:200:22
    198|
    199|     const mail = await findDelivered(`Booking cancelled (${directBooki…
    200|     expect(mail).not.toBeNull();
       |                      ^
    201|     expect(bodyOf(mail)).toContain("Direct Contact");
    202|   }, 30000);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯

 FAIL  tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt
AssertionError: expected undefined to be defined
 ❯ tests/integration/email.test.ts:19:27
     17|
     18|     expect(sendResult.success).toBe(true);
     19|     expect(sendResult.id).toBeDefined();
       |                           ^
     20|
     21|     // Verify receipt in local Mailpit

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯


 Test Files  2 failed | 10 passed (12)
      Tests  3 failed | 135 passed (138)
   Start at  22:52:54
   Duration  2.84s (transform 591ms, setup 39ms, collect 542ms, tests 1.79s, environment 2ms, prepare 128ms)
```

### Command 12

- **command**: `npm run test:e2e -- tests/e2e/{checkout-journey,checkout-retirement,checkout-payment-states,checkout-confirmation,checkout-retry,checkout-country}.spec.ts tests/e2e/{privacy-consent,admin-settings-concurrency,product-image-identity,storefront,product-media,card-contrast}.spec.ts --retries=0 2>&1`
- **date**: 2026-12-13T22:54:41.895Z
- **exit**: 0

```text

> commerce-starter@0.1.0 test:e2e
> playwright test tests/e2e/checkout-journey.spec.ts tests/e2e/checkout-retirement.spec.ts tests/e2e/checkout-payment-states.spec.ts tests/e2e/checkout-confirmation.spec.ts tests/e2e/checkout-retry.spec.ts tests/e2e/checkout-country.spec.ts tests/e2e/privacy-consent.spec.ts tests/e2e/admin-settings-concurrency.spec.ts tests/e2e/product-image-identity.spec.ts tests/e2e/storefront.spec.ts tests/e2e/product-media.spec.ts tests/e2e/card-contrast.spec.ts --retries=0


Running 47 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:51:1 › two tabs submit only intentional edits and keep both changes on the same tier (2.8s)
  ✓   2 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:83:1 › a stale edit cannot overwrite another tab; reload before explicitly restoring defaults (2.7s)
  ✓   3 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:122:1 › a failed editor read never turns defaults into an editable baseline (1.2s)
  ✓   4 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:143:1 › an audit failure rolls back the value, preserves the draft and permits one retry (972ms)
  ✓   5 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:167:1 › a session lost after load cannot save the draft (655ms)
  ✓   6 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:224:1 › a lost write acknowledgement asks the operator to reload instead of claiming success or rollback (1.0s)
  ✓   7 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:182:1 › a deferred cache failure after commit allows only an authorized refresh (1.5s)
  ✓   8 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › minimal-mono light: interactive Card text and focus contrast on default and inverse surfaces (1.8s)
  ✓   9 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › minimal-mono dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓  10 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › warm-editorial light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓  11 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › warm-editorial dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓  12 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › cyber-modern light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓  13 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › cyber-modern dark: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓  14 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › atelier-sample light: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓  15 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › atelier-sample dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓  16 [chromium] › tests/e2e/checkout-journey.spec.ts:5:3 › Checkout journey without a configured payment provider › keeps the buyer's cart when checkout is unavailable (1.5s)
  ✓  17 [chromium] › tests/e2e/checkout-payment-states.spec.ts:5:3 › Checkout payment states (ISS-105 client half) › renders payment_failed while checkout remains blocked without a provider (979ms)
  ✓  18 [chromium] › tests/e2e/checkout-payment-states.spec.ts:18:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner (918ms)
  ✓  19 [chromium] › tests/e2e/checkout-payment-states.spec.ts:28:3 › Checkout payment states (ISS-105 client half) › ignores payment params outside the allowlist (984ms)
  ✓  20 [chromium] › tests/e2e/checkout-payment-states.spec.ts:36:3 › Checkout payment states (ISS-105 client half) › unconfigured checkout shows the unavailable state and preserves the cart (1.1s)
  ✓  21 [chromium] › tests/e2e/storefront.spec.ts:15:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders the localized home title in Spanish (441ms)
  ✓  22 [chromium] › tests/e2e/storefront.spec.ts:20:3 › Storefront Purchasing Journey & Cart Drawer E2E › accepts a custom home title but rejects a layout fallback or missing title (417ms)
  ✓  23 [chromium] › tests/e2e/storefront.spec.ts:38:3 › Storefront Purchasing Journey & Cart Drawer E2E › navigates landing page, views rich PDP, adds to cart (opening drawer), and visits cart (1.3s)
  ✓  24 [chromium] › tests/e2e/storefront.spec.ts:81:5 › Storefront Purchasing Journey & Cart Drawer E2E › closing the drawer during a recheck returns focus to Add to Cart (997ms)
  ✓  25 [chromium] › tests/e2e/storefront.spec.ts:81:5 › Storefront Purchasing Journey & Cart Drawer E2E › closing the drawer during a recheck keeps the shopper's new focus (1.2s)
  ✓  26 [chromium] › tests/e2e/storefront.spec.ts:119:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders public institutional & legal pages and submits contact form (2.4s)
  ✓  27 [chromium] › tests/e2e/storefront.spec.ts:163:3 › Storefront Purchasing Journey & Cart Drawer E2E › shows the localized recovery link for an unknown storefront route (492ms)
  ✓  28 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › en: guest confirmation refreshes the later basket; a URL alone never grants access (4.7s)
  ✓  29 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › en: account confirmation refreshes the later basket; a URL alone never grants access (3.5s)
  ✓  30 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › es-MX: guest confirmation refreshes the later basket; a URL alone never grants access (4.0s)
  ✓  31 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › es-MX: account confirmation refreshes the later basket; a URL alone never grants access (3.4s)
  ✓  32 [chromium] › tests/e2e/checkout-country.spec.ts:25:3 › en: correct an invalid country inline and place exactly one order (2.5s)
  ✓  33 [chromium] › tests/e2e/checkout-country.spec.ts:25:3 › es-MX: correct an invalid country inline and place exactly one order (2.5s)
  ✓  34 [chromium] › tests/e2e/checkout-retirement.spec.ts:25:3 › en: retire a variant after opening checkout, remove it and order only the other line (2.0s)
  ✓  35 [chromium] › tests/e2e/checkout-retirement.spec.ts:25:3 › es-MX: retire a variant after opening checkout, remove it and order only the other line (2.0s)
  ✓  36 [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › en: announce an unknown session result, then recover the same order (3.8s)
  ✓  37 [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › es-MX: announce an unknown session result, then recover the same order (2.6s)
  ✓  38 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › en contact: reading privacy is not consent; server rejects a missing checkbox (2.9s)
  ✓  39 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › en newsletter: reading privacy is not consent; server rejects a missing checkbox (2.2s)
  ✓  40 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › es-MX contact: reading privacy is not consent; server rejects a missing checkbox (2.0s)
  ✓  41 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › es-MX newsletter: reading privacy is not consent; server rejects a missing checkbox (2.1s)
  ✓  42 [chromium] › tests/e2e/product-image-identity.spec.ts:68:1 › a mixed-case upload has one stable URL in the editor, product metadata and JSON-LD (1.8s)
  ✓  43 [chromium] › tests/e2e/product-image-identity.spec.ts:122:3 › en editor distinguishes rollback from committed detach needing cleanup (1.2s)
  ✓  44 [chromium] › tests/e2e/product-image-identity.spec.ts:122:3 › es-MX editor distinguishes rollback from committed detach needing cleanup (1.1s)
  ✓  45 [chromium] › tests/e2e/product-image-identity.spec.ts:186:1 › await a detach receipt once; do not infer success from an unrelated 200 page (784ms)
  ✓  46 [chromium] › tests/e2e/product-media.spec.ts:68:3 › 375px: 4:3 product media and unclipped badges with initials and images (2.2s)
  ✓  47 [chromium] › tests/e2e/product-media.spec.ts:68:3 › 1440px: 4:3 product media and unclipped badges with initials and images (2.1s)

  47 passed (1.7m)
```

### Command 13

- **command**: `THEME_PACKS=atelier-sample node_modules/.bin/playwright test tests/e2e/{theme-override,cart-sync-usd,cart-sync-mxn,checkout-retry}.spec.ts --grep "HIGH-01|lost committed add|accepted sibling edits|unknown session result" --retries=0 2>&1`
- **date**: 2026-12-13T22:56:07.316Z
- **exit**: 0

```text

Running 11 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart MXN › en: lost committed add, stale storage, reload, explicit repeat and server error (3.2s)
  ✓   2 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart MXN › en: accepted sibling edits cross both ways; stock refusal never promises shipping (13.9s)
  ✓   3 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart MXN › es-MX: lost committed add, stale storage, reload, explicit repeat and server error (2.3s)
  ✓   4 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart MXN › es-MX: accepted sibling edits cross both ways; stock refusal never promises shipping (12.7s)
  ✓   5 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart USD › en: lost committed add, stale storage, reload, explicit repeat and server error (3.8s)
  ✓   6 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart USD › en: accepted sibling edits cross both ways; stock refusal never promises shipping (15.9s)
  ✓   7 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart USD › es-MX: lost committed add, stale storage, reload, explicit repeat and server error (2.3s)
  ✓   8 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart USD › es-MX: accepted sibling edits cross both ways; stock refusal never promises shipping (14.2s)
  ✓   9 [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › en: announce an unknown session result, then recover the same order (3.0s)
  ✓  10 [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › es-MX: announce an unknown session result, then recover the same order (2.3s)
[WebServer] {"level":"warn","time":"2026-12-13T22:56:06.810Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓  11 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (1.7s)

  11 passed (1.4m)
```

### Command 14

- **command**: `THEME_PACKS=editorial-reference node_modules/.bin/playwright test tests/e2e/{theme-override,cart-sync-usd,cart-sync-mxn,checkout-retry}.spec.ts --grep "HIGH-01|lost committed add|accepted sibling edits|unknown session result" --retries=0 2>&1`
- **date**: 2026-12-13T22:57:34.754Z
- **exit**: 0

```text

Running 11 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart MXN › en: lost committed add, stale storage, reload, explicit repeat and server error (3.1s)
  ✓   2 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart MXN › en: accepted sibling edits cross both ways; stock refusal never promises shipping (13.5s)
  ✓   3 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart MXN › es-MX: lost committed add, stale storage, reload, explicit repeat and server error (2.3s)
  ✓   4 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart MXN › es-MX: accepted sibling edits cross both ways; stock refusal never promises shipping (13.6s)
  ✓   5 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart USD › en: lost committed add, stale storage, reload, explicit repeat and server error (3.3s)
  ✓   6 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart USD › en: accepted sibling edits cross both ways; stock refusal never promises shipping (14.9s)
  ✓   7 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart USD › es-MX: lost committed add, stale storage, reload, explicit repeat and server error (2.3s)
  ✓   8 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart USD › es-MX: accepted sibling edits cross both ways; stock refusal never promises shipping (15.7s)
  ✓   9 [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › en: announce an unknown session result, then recover the same order (4.0s)
  ✓  10 [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › es-MX: announce an unknown session result, then recover the same order (2.9s)
[WebServer] {"level":"warn","time":"2026-12-13T22:57:34.012Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓  11 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (1.9s)

  11 passed (1.4m)
```

### Command 15

- **command**: `node "$SOURCE_RUN/health.cjs"`
- **date**: 2026-12-13T22:57:35.324Z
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
```
