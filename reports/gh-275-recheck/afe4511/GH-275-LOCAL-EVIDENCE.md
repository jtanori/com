# command: git rev-parse HEAD HEAD^{tree} HEAD^ && git hash-object tests/integration/{cart,cart-transports}.test.ts && set -e; cat "$PRECHECK"; node_modules/.bin/tsx scripts/check-migration-safety.ts; node_modules/.bin/tsx scripts/deploy/verify-booking-0021.ts; npm run audit:settings && cat "$E2E_CONFIG" && node_modules/.bin/tsc --noEmit -p "$E2E_CONFIG" 2>&1 && node_modules/.bin/vitest run tests/unit/{cart-drawer-logic,cart-quantity-action,cart-storage,product-customizations,booking-state-machine,booking-errors,booking-action-error-security,iss-156-access-inventory}.test.ts --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/integration/{cart,cart-transports}.test.ts --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/integration/{checkout-retirement,inventory,inventory-stock-safety,booking-engine,booking-expiry}.test.ts --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/unit/{store-currency,store-policy,catalog-variant-currency,pricing,openapi-spec}.test.ts tests/unit/{storefront-facts,iss-202-form-rendering}.test.tsx --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/integration/{product-customizations,headless-api,checkout-consent,catalog-storefront}.test.ts tests/integration/storefront-facts.test.tsx --reporter=verbose 2>&1 && node_modules/.bin/playwright test tests/e2e/{cart-sync-mxn,cart-sync-usd,checkout-retirement,checkout-journey,checkout-consent,checkout-payment-states,catalog-promotions,storefront-facts,storefront}.spec.ts --retries=0 2>&1 && npm run test:e2e:locales 2>&1 && git hash-object "$W"/{owned,remaining,totals,headless,races,drawer}.cjs && git diff --name-only HEAD^ HEAD && git diff HEAD^ HEAD -- src/components/cart/CartDrawer.tsx tests/e2e/{helpers/cart-sync,storefront.spec}.ts
# revision: afe4511 (+1 dirty)
# runner: sandbox
# date: 2026-12-13T20:33:29.626Z
# exit: 0

# GH-275 — LOCAL-EVIDENCE

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD HEAD^{tree} HEAD^ && git hash-object tests/integration/{cart,cart-transports}.test.ts`
- **date**: 2026-12-13T20:33:29.626Z
- **exit**: 0

```text
afe4511aad57bf6e7d04ae17dc41c0eb3d916f58
9ff286416a6b66b59b6ca970853eaed62860ff8b
2e8dcee7af8bd899063ae098f42abdf6e51ca504
f4b09b0f5f89575f497cf143a8df3c1e5ad20390
3059a612880580cbb5779d61cf27ceaa8be9b8c9
```

### Command 2

- **command**: `set -e; cat "$PRECHECK"; node_modules/.bin/tsx scripts/check-migration-safety.ts; node_modules/.bin/tsx scripts/deploy/verify-booking-0021.ts; npm run audit:settings`
- **date**: 2026-12-13T20:33:30.918Z
- **exit**: 0

```text
Local owned PostgreSQL on 55483, version 16.16 migrations 29 disposable db count 0
8026/api/v1/info 200
9002/minio/health/live 200
SMTP 1026: 220 greeting; capture only, no submission
Test port available: 3000
Test port available: 3100
Chromium 158.0.8127.0 video disabled for sandbox: true
[PASS] migration-journal (block): 29 journal entries match their SQL + snapshot files
[PASS] migration-phase (block): Every non-legacy migration declares expand or contract
[PASS] migration-destructive-ops (block): No unphased destructive/blocking statements
[PASS] migration-url (warn): Migration URL uses a direct endpoint (127.0.0.1/commerce)
[PASS] migration-applied (block): All 29 journaled migrations are applied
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
- **date**: 2026-12-13T20:33:39.798Z
- **exit**: 0

```text
{"extends":"/home/user/com/tsconfig.json","compilerOptions":{"incremental":false},"include":["/home/user/com/next-env.d.ts","/home/user/com/tests/e2e/**/*.ts"],"exclude":["node_modules"]}
```

### Command 4

- **command**: `node_modules/.bin/vitest run tests/unit/{cart-drawer-logic,cart-quantity-action,cart-storage,product-customizations,booking-state-machine,booking-errors,booking-action-error-security,iss-156-access-inventory}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T20:33:42.963Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class 1255ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > counts protected tables from named and namespace imports 1ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > counts parenthesized table arguments and relational queries on member receivers 1ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > has no unclassified raw-SQL references to the protected tables 20ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > keeps every access class and protected-table name within the documented vocabulary 6ms
 ✓ tests/unit/booking-action-error-security.test.ts > booking action errors > never returns database errors from slot, reservation, cancellation or reschedule 20ms
 ✓ tests/unit/cart-quantity-action.test.ts > cart quantity action validation > lets the service enforce stock for quantities above 999 2ms
 ✓ tests/unit/cart-quantity-action.test.ts > cart quantity action validation > still rejects unsafe or negative quantity -1 before the service call 0ms
 ✓ tests/unit/cart-quantity-action.test.ts > cart quantity action validation > still rejects unsafe or negative quantity 9007199254740992 before the service call 0ms
 ✓ tests/unit/cart-quantity-action.test.ts > cart quantity action validation > still rejects unsafe or negative quantity  before the service call 0ms
 ✓ tests/unit/cart-quantity-action.test.ts > cart quantity action validation > still rejects unsafe or negative quantity 1.5 before the service call 0ms
 ✓ tests/unit/cart-quantity-action.test.ts > cart quantity action validation > still rejects unsafe or negative quantity 2x before the service call 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: selection validation > normalizes valid selections and trims free text 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: selection validation > rejects a missing required option 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: selection validation > rejects selections referencing unknown options 1ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: selection validation > rejects value ids that do not belong to their option 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: selection validation > rejects free text on non-text options and value ids on text options 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: selection validation > rejects empty and oversized custom text 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: server-side resolution > resolves labels and deltas from definitions only, in option order 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: server-side resolution > skips selections whose definition no longer exists (defensive read path) 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: server-side resolution > prices order totals with server-computed deltas baked into the unit price 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: cart line merging key > is insensitive to key order but sensitive to selection content 0ms
 ✓ tests/unit/cart-storage.test.ts > drawer storage and invalidations > deletes both retired cache versions without reading a line 1ms
 ✓ tests/unit/cart-storage.test.ts > drawer storage and invalidations > works with disabled storage or cross-tab messaging 0ms
 ✓ tests/unit/cart-storage.test.ts > drawer storage and invalidations > shares an invalidation, not a receipt or owner identity 0ms
 ✓ tests/unit/cart-storage.test.ts > drawer storage and invalidations > preserves signed server deltas and the exact hold number, without internal IDs 1ms
 ✓ tests/unit/cart-drawer-logic.test.ts > cart drawer checkout eligibility > keeps checkout enabled for a configured, non-empty cart 0ms
 ✓ tests/unit/cart-drawer-logic.test.ts > cart drawer checkout eligibility > disables checkout for an empty cart 0ms
 ✓ tests/unit/cart-drawer-logic.test.ts > cart drawer checkout eligibility > disables checkout for a missing currency 0ms
 ✓ tests/unit/cart-drawer-logic.test.ts > cart drawer checkout eligibility > disables checkout for a missing shipping policy 0ms
 ✓ tests/unit/cart-drawer-logic.test.ts > cart drawer checkout eligibility > disables checkout for mixed currencies 0ms
 ✓ tests/unit/cart-drawer-logic.test.ts > cart drawer error messages > maps configuration and checkout errors to actionable messages 0ms
 ✓ tests/unit/cart-drawer-logic.test.ts > cart drawer error messages > reports a server currency mismatch even without a local error code 0ms
 ✓ tests/unit/booking-errors.test.ts > booking exclusion conflict mapping > maps only the active booking overlap constraint to a domain conflict 0ms
 ✓ tests/unit/booking-errors.test.ts > booking exclusion conflict mapping > finds the PostgreSQL driver constraint name through the Drizzle cause 0ms
 ✓ tests/unit/booking-errors.test.ts > booking exclusion conflict mapping > preserves unrelated database errors unchanged 0ms
 ✓ tests/unit/booking-state-machine.test.ts > Booking State Machine > permits customer cancellation prior to 24h cutoff 0ms
 ✓ tests/unit/booking-state-machine.test.ts > Booking State Machine > denies customer cancellation within 24h of start 0ms
 ✓ tests/unit/booking-state-machine.test.ts > Booking State Machine > permits collaborator no-show only after 10-minute grace period 0ms

 Test Files  8 passed (8)
      Tests  39 passed (39)
   Start at  20:33:40
   Duration  2.66s (transform 246ms, setup 34ms, collect 855ms, tests 1.32s, environment 0ms, prepare 78ms)
```

### Command 5

- **command**: `node_modules/.bin/vitest run tests/integration/{cart,cart-transports}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T20:33:48.216Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/cart-transports.test.ts > USD: returns safe priced receipts, keeping signed-in web, API user and API header carts distinct 168ms
 ✓ tests/integration/cart-transports.test.ts > USD: serializes customized sibling adds and edits against four available, including uppercase aliases 146ms
 ✓ tests/integration/cart-transports.test.ts > USD: merges normalized aliases, rejects ambiguous keys and refuses deleted UUIDs even after replacement 94ms
 ✓ tests/integration/cart-transports.test.ts > USD: no partial totals, relabeling or changes on incompatible add, edit, read or merge 67ms
 ✓ tests/integration/cart-transports.test.ts > MXN: returns safe priced receipts, keeping signed-in web, API user and API header carts distinct 83ms
 ✓ tests/integration/cart-transports.test.ts > MXN: serializes customized sibling adds and edits against four available, including uppercase aliases 97ms
 ✓ tests/integration/cart-transports.test.ts > MXN: merges normalized aliases, rejects ambiguous keys and refuses deleted UUIDs even after replacement 87ms
 ✓ tests/integration/cart-transports.test.ts > MXN: no partial totals, relabeling or changes on incompatible add, edit, read or merge 62ms
 ✓ tests/integration/cart-transports.test.ts > blocks retired web/API adds and increases; refuses a merge on either side without losing either cart 98ms
 ✓ tests/integration/cart-transports.test.ts > does not offer or reserve a retired booking through web or API 26ms
 ✓ tests/integration/cart-transports.test.ts > web: retirement after the hold releases only that provisional reservation, not another or a replay 60ms
 ✓ tests/integration/cart-transports.test.ts > web: expiry is not authorization to release a slot; failed compensation preserves the known rollback 43ms
 ✓ tests/integration/cart-transports.test.ts > api: retirement after the hold releases only that provisional reservation, not another or a replay 59ms
 ✓ tests/integration/cart-transports.test.ts > api: expiry is not authorization to release a slot; failed compensation preserves the known rollback 41ms
 ✓ tests/integration/cart-transports.test.ts > a sign-in or booking number never authorizes someone else's provisional hold 35ms
 ✓ tests/integration/cart-transports.test.ts > two stale tabs racing to link the same hold create a single line and preserve that exact reference through checkout and replay 81ms
 ✓ tests/integration/cart-transports.test.ts > web: lost COMMIT acknowledgement never compensates an accepted booking 42ms
 ✓ tests/integration/cart-transports.test.ts > api: lost COMMIT acknowledgement never compensates an accepted booking 59ms
 ✓ tests/integration/cart-transports.test.ts > a reservation started during an uncommitted retirement waits and rejects after the editor wins 60ms
 ✓ tests/integration/cart-transports.test.ts > read and stale edit actions neither create a basket nor reuse a user-owned row by guest cookie 38ms
 ✓ tests/integration/cart-transports.test.ts > normalizes reservation owner UUIDs without normalizing opaque guest IDs 29ms
 ✓ tests/integration/cart-transports.test.ts > guest: two get-or-create callers block on one owner and return the same new cart 19ms
 ✓ tests/integration/cart-transports.test.ts > user: two get-or-create callers block on one owner and return the same new cart 64ms
 ✓ tests/integration/cart-transports.test.ts > a valid attachment between rollback and compensation cannot be cancelled by the losing request 43ms
 ✓ tests/integration/cart-transports.test.ts > a booking merge preserves the owned hold and line UUID, and refuses a different customer 67ms
 ✓ tests/integration/cart-transports.test.ts > POST waits for an in-flight stock reduction before accepting an increase 80ms
 ✓ tests/integration/cart-transports.test.ts > PATCH waits for an in-flight stock reduction before accepting an increase 83ms
 ✓ tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition throw error 1ms
 ✓ tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition begin error 0ms
 ✓ tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition query error 0ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > creates a guest cart and adds items with stock validation 22ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > keeps empty-cart persistence readable by N-1 without treating its fallback as store truth 28ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > leaves an edited cart line intact when clearing a completed checkout snapshot 34ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > serializes a user-cart lookup with the first item add 152ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > serializes a guest-cart lookup with its first item add 98ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > uses one user key for mixed-case merge, creation and first add 208ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > resolves legacy composite IDs but rejects stale persisted cart UUIDs 60ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > merges guest cart into authenticated user cart upon login 82ms

 Test Files  2 passed (2)
      Tests  38 passed (38)
   Start at  20:33:43
   Duration  4.75s (transform 638ms, setup 24ms, collect 725ms, tests 3.61s, environment 0ms, prepare 173ms)
```

### Command 6

- **command**: `node_modules/.bin/vitest run tests/integration/{checkout-retirement,inventory,inventory-stock-safety,booking-engine,booking-expiry}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T20:33:55.112Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/checkout-retirement.test.ts > rejects an inactive selection before payment (mixed cart: false); removal works 739ms
 ✓ tests/integration/checkout-retirement.test.ts > rejects an inactive selection before payment (mixed cart: true); removal works 158ms
 ✓ tests/integration/checkout-retirement.test.ts > retire after reservation: allow a paid transition, recheck only a fresh attempt 94ms
 ✓ tests/integration/checkout-retirement.test.ts > retire after reservation: allow a cancelled transition, recheck only a fresh attempt 113ms
 ✓ tests/integration/checkout-retirement.test.ts > checks the complete set before reserving even part of it, including missing rows 63ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > retirement commits first; subsequent session event: null 167ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first; subsequent session event: completed 253ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first; subsequent session event: expired 191ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > retirement commits first; subsequent session event: null 231ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first; subsequent session event: completed 196ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first; subsequent session event: expired 196ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > commitStock waits on the lower UUID first even with descending input 98ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > releaseReservation waits on the lower UUID first even with descending input 147ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > import waits on the lower UUID first even with descending input 166ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > aggregates repeated and case-varied UUIDs, then honors settlement and release after retirement 45ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > calculates available slots and reserves a pending slot cleanly 35ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > revalidates slot availability on the reservation's single database connection 22ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > rejects an incompatible booking currency before creating a reservation 9ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > compensates only an owned, unlinked provisional booking hold 12ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > reserves a midnight slot advertised for an explicit collaborator 15ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > keeps slots inside the exact requested UTC window 4ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > allows adjacent active slots and ignores cancelled overlaps 7ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > rolls back a new guest cart when its first booking add fails stock validation 37ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > keeps booking cart lines linked to live holds and removes them after the order expires 93ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > clears only the checkout snapshot when another booking is added during the provider round trip 74ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > rolls back a guest-cart merge when a linked booking hold has expired 54ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > confirms the linked booking atomically when the payment webhook settles its order 63ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > rejects one of two concurrent reservations for the same slot 16ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > enforces active-slot overlap exclusion at the database under concurrent inserts 1024ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > does not offer inactive collaborators even if their profile accepts bookings 13ms
stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:migrate] connecting to database...

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:migrate] advisory lock acquired

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:migrate] applying pending drizzle migrations...

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:migrate] migrations applied successfully

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:seed] connecting to database...

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:seed] seeding demo prices in USD...
[db:seed] seeding initial users...

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:seed] seeding categories...

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:seed] seeding products & variants...

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:seed] seeding inventory levels...

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:seed] database seeded successfully

 ✓ tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a) > locks set/adjust writes and refuses to drop below reserved stock 23ms
 ✓ tests/integration/inventory.test.ts > Integration: Concurrency-Safe Inventory Engine > atomically reserves stock, moving available to reserved 5ms
 ✓ tests/integration/inventory.test.ts > Integration: Concurrency-Safe Inventory Engine > rejects reservations exceeding available stock 3ms
 ✓ tests/integration/inventory.test.ts > Integration: Concurrency-Safe Inventory Engine > commits stock upon purchase, reducing total and reserved stock 4ms
 ✓ tests/integration/booking-expiry.test.ts > Integration: Expired pending booking release > cancels pending bookings older than 15 minutes 4ms

 Test Files  5 passed (5)
      Tests  35 passed (35)
   Start at  20:33:48
   Duration  6.43s (transform 754ms, setup 27ms, collect 927ms, tests 5.07s, environment 0ms, prepare 126ms)
```

### Command 7

- **command**: `node_modules/.bin/vitest run tests/unit/{store-currency,store-policy,catalog-variant-currency,pricing,openapi-spec}.test.ts tests/unit/{storefront-facts,iss-202-form-rendering}.test.tsx --reporter=verbose 2>&1`
- **date**: 2026-12-13T20:33:57.328Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/unit/storefront-facts.test.tsx > applies the existing checkout rule inclusively to the explicit 10,000 fixture 2ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, en > requires an explicit policy and denomination, not the legacy default 16ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, en > renders the supplied USD threshold inclusively with Money and no fulfillment promise 27ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, en > renders the supplied MXN threshold inclusively with Money and no fulfillment promise 3ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, en > handles a zero fee or threshold without inventing a minimum and respects the switch 3ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, es-MX > requires an explicit policy and denomination, not the legacy default 8ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, es-MX > renders the supplied USD threshold inclusively with Money and no fulfillment promise 3ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, es-MX > renders the supplied MXN threshold inclusively with Money and no fulfillment promise 2ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, es-MX > handles a zero fee or threshold without inventing a minimum and respects the switch 2ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx > ISS-202 route form markup > preserves login fields and labels 6ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx > ISS-202 route form markup > preserves register fields and labels 2ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx > ISS-202 route form markup > rejects unauthorized setup requests before reading wizard state 3ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx > ISS-202 route form markup > retains setup disclaimer, warnings and submit controls 4ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx > ISS-202 route form markup > requires configured currency before rendering a GO LIVE form 3ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx > ISS-202 route form markup > renders product fields, choices and dynamic row controls 9ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx > shared CheckoutForm > preserves consent and submit state when checkoutBlocked=false 10ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx > shared CheckoutForm > preserves consent and submit state when checkoutBlocked=true 5ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > is a valid OpenAPI 3.1.0 document with a dynamic server URL 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > documents every shipped /api/v1 route file 2ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > declares Bearer and cookie security schemes 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > requires the shared nonblank title and category UUID on both admin product operations 2ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > documents gallery UUIDs, ownership failures, the cap and legacy redirects 1ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > models the ISS-115 customization contracts 1ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > documents country validation on shipping and optional billing 1ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > distinguishes retired variants, currency, cart and pending payment conflicts at checkout 1ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > allows an unconfigured empty cart to expose a null currency without a fallback 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > keeps shipping and tax out of the checkout request contract (F1) 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > documents booking cart links and provider-not-configured checkout errors 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > requires explicit consent and documents 422/503 without client version inputs (ISS-126) 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > documents booking-cart authentication errors and the stock-based quantity range 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > describes the safe cart receipt, retirement and ambiguous booking recovery 1ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > documents the complete surface with no deferred endpoints 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > builds an agent pack with the dynamic base URL and all three recipes 0ms
 ✓ tests/unit/store-currency.test.ts > store currency profile input > requires explicit price review and post-live authorization flags 2ms
 ✓ tests/unit/store-currency.test.ts > store currency shipping policies > normalizes only valid USD and MXN policies 1ms
 ✓ tests/unit/store-currency.test.ts > store currency shipping policies > rejects shipping policies whose largest charged subtotal overflows an order 0ms
 ✓ tests/unit/store-currency.test.ts > store currency shipping policies > never borrows another currency's shipping policy 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > calculates line item total accurately without float drift 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > applies fixed minor unit discounts up to the subtotal cap 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > applies basis points percentage discounts accurately 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > calculates comprehensive order totals with discount, tax, and shipping 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > formats currency minor units into formatted localized strings 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > tolerates an invalid locale without changing currency and rejects missing currency 1ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > flags a sale only when the compare-at price is strictly higher (ISS-113) 0ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > charges the configured USD policy without converting its amounts 0ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > charges the configured MXN policy without converting its amounts 0ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > does not let negative or non-finite input produce a negative charge 0ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > uses the supplied currency policy for progress and shows nothing when policy is unset 0ms
 ✓ tests/unit/catalog-variant-currency.test.ts > catalog variant currency write policy > preserves an unchanged inactive historical denomination 0ms
 ✓ tests/unit/catalog-variant-currency.test.ts > catalog variant currency write policy > rejects relabeling to the store currency 0ms
 ✓ tests/unit/catalog-variant-currency.test.ts > catalog variant currency write policy > rejects repricing the historical variant 0ms
 ✓ tests/unit/catalog-variant-currency.test.ts > catalog variant currency write policy > rejects reactivating the historical variant 0ms
 ✓ tests/unit/catalog-variant-currency.test.ts > catalog variant currency write policy > rejects using an unknown currency 0ms
 ✓ tests/unit/catalog-variant-currency.test.ts > catalog variant currency write policy > requires the configured currency for new and current-currency variants 0ms

 Test Files  7 passed (7)
      Tests  54 passed (54)
   Start at  20:33:55
   Duration  1.75s (transform 490ms, setup 29ms, collect 1.16s, tests 128ms, environment 0ms, prepare 161ms)
```

### Command 8

- **command**: `node_modules/.bin/vitest run tests/integration/{product-customizations,headless-api,checkout-consent,catalog-storefront}.test.ts tests/integration/storefront-facts.test.tsx --reporter=verbose 2>&1`
- **date**: 2026-12-13T20:34:05.082Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > excludes archived products from every query 26ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > searches title and description case-insensitively 8ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > does not treat wildcard characters in the search as wildcards 11ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > survives injection-shaped search input 8ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters by category and product type 13ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters by attribute facets case-insensitively and ANDs them 7ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters on the display variant's stock 15ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: sorting (ISS-190 SR-AC-04) > orders featured and newest identically, newest-first, with an id tie-break 24ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: sorting (ISS-190 SR-AC-04) > orders by display-variant price with a deterministic tie-break 12ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > partitions the full result set across pages without duplicates 20ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > keeps the same partition under every sort 39ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > reports an honest total on an out-of-range page 13ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > reports zero for an empty filtered result without a row query 3ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: inactive-first 22ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: all-inactive 12ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: variant-tie 15ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: no-inventory 10ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275: never counts inactive stock or another variant's stock for inStock=1 11ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275: keeps active and retired choices in one PDP read and archived products hidden 21ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > prefers the active variant even when an inactive one was created first 5ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > falls back to the first variant when every variant is inactive 4ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > treats a missing inventory row as zero stock 3ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > uses the same display variant on the home strip as in the catalog 8ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > loads a catalog page in a constant number of statements 46ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > adds no statements for filters, sorts or the stock join 102ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > loads the home strip in one relational read 10ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > keeps the statement count flat as fixture rows grow 36ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > reports counts for a filtered page with the stock lateral 15ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > excludes newer legacy blanks before the featured limit, not from the catalog 27ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > does not advertise or match inactive categories, but keeps their products browsable 17ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > keeps a product discoverable across category removal before the contract and backfill 386ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > #275 MED-04: category counts and pages use the same title rule as the promotion 33ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > checks category eligibility before the landing limit, outside the featured window 23ms
 ✓ tests/integration/catalog-storefront.test.ts > cleanup guard > only ever wrote prefixed fixture rows 1ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > treats an empty guest-session cookie as absent on an anonymous first add 30ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > registers/logs in and browses the catalog with no cookie 74ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > completes browse → cart → reserve slot → checkout → order with Bearer + X-Cart-Id only 238ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > validates the checkout locale against the routing config (F3) 1ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > reassign validates assignee eligibility: active collaborator only (F2) 215ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > enforces the booking state machine on session status PATCHes (F7) 112ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > enforces collaborator revenue opacity and capability denial 73ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > shows full monetary fields to an admin token 52ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > generates admin prompt drafts and enforces catalog:manage 114ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > rejects unauthenticated account access 1ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > subscribes to the newsletter with consent and case-insensitive dedupe 73ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > never mutates on GET of an unsubscribe link, and unsubscribes idempotently on POST 51ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > keeps the customer's order scoped to their own account 92ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > requires consent first and rejects ambiguous web values before creating a cart 2ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > validates supplied addresses at the session boundary even without a cart 3ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > web: no cart, stock, order or payment changes before one corrected checkout 129ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > shippingAddress: no cart, stock, order or payment changes before one corrected checkout 133ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > billingAddress: no cart, stock, order or payment changes before one corrected checkout 130ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > web action rejects absent/partial consent before cart mutation 21ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {} 1ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":true} 0ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":true,"acceptPrivacy":false} 0ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":"true","acceptPrivacy":"true"} 1ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > web acceptance writes current locale versions and server time, ignoring forged versions 46ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API persists the same consent for a product cart 50ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > rejects a guest cart addition for a booking variant without an owned slot hold 10ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > live drafts fail closed in both transports without creating an order 48ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > handles paid replay after legal becomes live-unready without rewriting consent 99ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > handles cancelled replay after legal becomes live-unready without rewriting consent 56ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > idempotent order replays never rewrite acceptance; legacy/internal rows remain nullable 35ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects admin on owner pages and actions, including forged actor fields 251ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects customer on owner pages and actions, including forged actor fields 8ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects collaborator on owner pages and actions, including forged actor fields 10ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects anonymous on owner pages and actions, including forged actor fields 4ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > owner identity action reads its real session, persists and invalidates legal cache; stale edits are rejected 9ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe= Conekta= → null 142ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=   Conekta=	 → null 54ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=local-only Conekta= → Stripe 70ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe= Conekta=local-only → Conekta 55ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=local-only Conekta=local-only → Stripe 75ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 en: show only configured, localized public hours 125ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 es-MX: show only configured, localized public hours 19ms
 ✓ tests/integration/product-customizations.test.ts > Integration: Purchase-Time Customizations (ISS-115) > persists option definitions and price deltas through createProduct 0ms
 ✓ tests/integration/product-customizations.test.ts > Integration: Purchase-Time Customizations (ISS-115) > enforces per-type value rules at product creation 3ms
 ✓ tests/integration/product-customizations.test.ts > Integration: Purchase-Time Customizations (ISS-115) > rejects invalid selections at add-to-cart time 34ms
 ✓ tests/integration/product-customizations.test.ts > Integration: Purchase-Time Customizations (ISS-115) > merges identical selections and splits distinct ones into separate lines 46ms
 ✓ tests/integration/product-customizations.test.ts > Integration: Purchase-Time Customizations (ISS-115) > snapshots selections immutably at checkout and prices deltas server-side 31ms

 Test Files  5 passed (5)
      Tests  81 passed (81)
   Start at  20:33:57
   Duration  7.31s (transform 1.08s, setup 29ms, collect 1.72s, tests 5.09s, environment 0ms, prepare 205ms)
```

### Command 9

- **command**: `node_modules/.bin/playwright test tests/e2e/{cart-sync-mxn,cart-sync-usd,checkout-retirement,checkout-journey,checkout-consent,checkout-payment-states,catalog-promotions,storefront-facts,storefront}.spec.ts --retries=0 2>&1`
- **date**: 2026-12-13T20:37:36.935Z
- **exit**: 0

```text

Running 57 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart MXN › en: lost committed add, stale storage, reload, explicit repeat and server error (3.3s)
  ✓   2 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart MXN › en: accepted sibling edits cross both ways; stock refusal never promises shipping (13.9s)
  ✓   3 [chromium] › tests/e2e/helpers/cart-sync.ts:297:7 › server cart MXN › en: a late accepted increment cannot undo another tab's removal or target a replacement (4.9s)
  ✓   4 [chromium] › tests/e2e/helpers/cart-sync.ts:392:7 › server cart MXN › en: a failed recheck blocks edits, and stale retirement remains removable on both views (2.0s)
  ✓   5 [chromium] › tests/e2e/helpers/cart-sync.ts:444:7 › server cart MXN › en: cold tabs share one cookie and recheck shipping when a policy changes (2.4s)
  ✓   6 [chromium] › tests/e2e/helpers/cart-sync.ts:506:7 › server cart MXN › en: the drawer, page and checkout reject a mixed basket without totaling or relabeling it (1.5s)
  ✓   7 [chromium] › tests/e2e/helpers/cart-sync.ts:544:7 › server cart MXN › en: real picker releases a newly refused hold but not an accepted attachment with a lost reply (3.2s)
  ✓   8 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart MXN › es-MX: lost committed add, stale storage, reload, explicit repeat and server error (2.2s)
  ✓   9 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart MXN › es-MX: accepted sibling edits cross both ways; stock refusal never promises shipping (12.8s)
  ✓  10 [chromium] › tests/e2e/helpers/cart-sync.ts:297:7 › server cart MXN › es-MX: a late accepted increment cannot undo another tab's removal or target a replacement (4.1s)
  ✓  11 [chromium] › tests/e2e/helpers/cart-sync.ts:392:7 › server cart MXN › es-MX: a failed recheck blocks edits, and stale retirement remains removable on both views (2.0s)
  ✓  12 [chromium] › tests/e2e/helpers/cart-sync.ts:444:7 › server cart MXN › es-MX: cold tabs share one cookie and recheck shipping when a policy changes (2.5s)
  ✓  13 [chromium] › tests/e2e/helpers/cart-sync.ts:506:7 › server cart MXN › es-MX: the drawer, page and checkout reject a mixed basket without totaling or relabeling it (1.1s)
  ✓  14 [chromium] › tests/e2e/helpers/cart-sync.ts:544:7 › server cart MXN › es-MX: real picker releases a newly refused hold but not an accepted attachment with a lost reply (2.8s)
  ✓  15 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart USD › en: lost committed add, stale storage, reload, explicit repeat and server error (2.8s)
  ✓  16 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart USD › en: accepted sibling edits cross both ways; stock refusal never promises shipping (14.1s)
  ✓  17 [chromium] › tests/e2e/helpers/cart-sync.ts:297:7 › server cart USD › en: a late accepted increment cannot undo another tab's removal or target a replacement (4.6s)
  ✓  18 [chromium] › tests/e2e/helpers/cart-sync.ts:392:7 › server cart USD › en: a failed recheck blocks edits, and stale retirement remains removable on both views (2.3s)
  ✓  19 [chromium] › tests/e2e/helpers/cart-sync.ts:444:7 › server cart USD › en: cold tabs share one cookie and recheck shipping when a policy changes (2.4s)
  ✓  20 [chromium] › tests/e2e/helpers/cart-sync.ts:506:7 › server cart USD › en: the drawer, page and checkout reject a mixed basket without totaling or relabeling it (1.5s)
  ✓  21 [chromium] › tests/e2e/helpers/cart-sync.ts:544:7 › server cart USD › en: real picker releases a newly refused hold but not an accepted attachment with a lost reply (3.6s)
  ✓  22 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart USD › es-MX: lost committed add, stale storage, reload, explicit repeat and server error (2.6s)
  ✓  23 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart USD › es-MX: accepted sibling edits cross both ways; stock refusal never promises shipping (14.8s)
  ✓  24 [chromium] › tests/e2e/helpers/cart-sync.ts:297:7 › server cart USD › es-MX: a late accepted increment cannot undo another tab's removal or target a replacement (4.7s)
  ✓  25 [chromium] › tests/e2e/helpers/cart-sync.ts:392:7 › server cart USD › es-MX: a failed recheck blocks edits, and stale retirement remains removable on both views (2.2s)
  ✓  26 [chromium] › tests/e2e/helpers/cart-sync.ts:444:7 › server cart USD › es-MX: cold tabs share one cookie and recheck shipping when a policy changes (2.6s)
  ✓  27 [chromium] › tests/e2e/helpers/cart-sync.ts:506:7 › server cart USD › es-MX: the drawer, page and checkout reject a mixed basket without totaling or relabeling it (1.6s)
  ✓  28 [chromium] › tests/e2e/helpers/cart-sync.ts:544:7 › server cart USD › es-MX: real picker releases a newly refused hold but not an accepted attachment with a lost reply (3.8s)
  ✓  29 [chromium] › tests/e2e/catalog-promotions.spec.ts:78:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (2.0s)
  ✓  30 [chromium] › tests/e2e/catalog-promotions.spec.ts:127:3 › en: follow books-only and matching category links through deactivation and deletion (7.2s)
  ✓  31 [chromium] › tests/e2e/catalog-promotions.spec.ts:201:3 › en: home and footer reach a named result past a page of legacy blanks (1.6s)
  ✓  32 [chromium] › tests/e2e/catalog-promotions.spec.ts:246:3 › en: #275 display variant, real stock and display-only fallback (3.3s)
  ✓  33 [chromium] › tests/e2e/catalog-promotions.spec.ts:78:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.4s)
  ✓  34 [chromium] › tests/e2e/catalog-promotions.spec.ts:127:3 › es-MX: follow books-only and matching category links through deactivation and deletion (7.1s)
  ✓  35 [chromium] › tests/e2e/catalog-promotions.spec.ts:201:3 › es-MX: home and footer reach a named result past a page of legacy blanks (1.7s)
  ✓  36 [chromium] › tests/e2e/catalog-promotions.spec.ts:246:3 › es-MX: #275 display variant, real stock and display-only fallback (2.9s)
  ✓  37 [chromium] › tests/e2e/checkout-consent.spec.ts:4:1 › checkout exposes separate consent controls and the API rejects missing consent (2.8s)
  ✓  38 [chromium] › tests/e2e/checkout-journey.spec.ts:5:3 › Checkout journey without a configured payment provider › keeps the buyer's cart when checkout is unavailable (1.7s)
  ✓  39 [chromium] › tests/e2e/checkout-payment-states.spec.ts:5:3 › Checkout payment states (ISS-105 client half) › renders payment_failed while checkout remains blocked without a provider (1.2s)
  ✓  40 [chromium] › tests/e2e/checkout-payment-states.spec.ts:18:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner (1.1s)
  ✓  41 [chromium] › tests/e2e/checkout-payment-states.spec.ts:28:3 › Checkout payment states (ISS-105 client half) › ignores payment params outside the allowlist (1.5s)
  ✓  42 [chromium] › tests/e2e/checkout-payment-states.spec.ts:36:3 › Checkout payment states (ISS-105 client half) › unconfigured checkout shows the unavailable state and preserves the cart (1.4s)
  ✓  43 [chromium] › tests/e2e/storefront.spec.ts:15:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders the localized home title in Spanish (535ms)
  ✓  44 [chromium] › tests/e2e/storefront.spec.ts:20:3 › Storefront Purchasing Journey & Cart Drawer E2E › accepts a custom home title but rejects a layout fallback or missing title (425ms)
  ✓  45 [chromium] › tests/e2e/storefront.spec.ts:38:3 › Storefront Purchasing Journey & Cart Drawer E2E › navigates landing page, views rich PDP, adds to cart (opening drawer), and visits cart (1.4s)
  ✓  46 [chromium] › tests/e2e/storefront.spec.ts:81:5 › Storefront Purchasing Journey & Cart Drawer E2E › closing the drawer during a recheck returns focus to Add to Cart (993ms)
  ✓  47 [chromium] › tests/e2e/storefront.spec.ts:81:5 › Storefront Purchasing Journey & Cart Drawer E2E › closing the drawer during a recheck keeps the shopper's new focus (1.1s)
  ✓  48 [chromium] › tests/e2e/storefront.spec.ts:119:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders public institutional & legal pages and submits contact form (2.7s)
  ✓  49 [chromium] › tests/e2e/storefront.spec.ts:163:3 › Storefront Purchasing Journey & Cart Drawer E2E › shows the localized recovery link for an unknown storefront route (462ms)
  ✓  50 [chromium] › tests/e2e/checkout-retirement.spec.ts:25:3 › en: retire a variant after opening checkout, remove it and order only the other line (2.9s)
  ✓  51 [chromium] › tests/e2e/checkout-retirement.spec.ts:25:3 › es-MX: retire a variant after opening checkout, remove it and order only the other line (2.3s)
  ✓  52 [chromium] › tests/e2e/storefront-facts.spec.ts:76:7 › Storefront facts: disabled › en: shoppers and crawlers see the same facts (2.7s)
  ✓  53 [chromium] › tests/e2e/storefront-facts.spec.ts:76:7 › Storefront facts: disabled › es-MX: shoppers and crawlers see the same facts (2.1s)
  ✓  54 [chromium] › tests/e2e/storefront-facts.spec.ts:76:7 › Storefront facts: reviewed › en: shoppers and crawlers see the same facts (3.9s)
  ✓  55 [chromium] › tests/e2e/storefront-facts.spec.ts:76:7 › Storefront facts: reviewed › es-MX: shoppers and crawlers see the same facts (3.8s)
  ✓  56 [chromium] › tests/e2e/storefront-facts.spec.ts:76:7 › Storefront facts: unknown › en: shoppers and crawlers see the same facts (3.1s)
  ✓  57 [chromium] › tests/e2e/storefront-facts.spec.ts:76:7 › Storefront facts: unknown › es-MX: shoppers and crawlers see the same facts (2.2s)

  57 passed (3.5m)
```

### Command 10

- **command**: `npm run test:e2e:locales 2>&1`
- **date**: 2026-12-13T20:40:28.254Z
- **exit**: 0

```text

> commerce-starter@0.1.0 test:e2e:locales
> bash scripts/i18n/e2e-profiles.sh


--> Storefront locales: en, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 55ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1033ms
  Running TypeScript ...
  Finished TypeScript in 5.8s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 134ms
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

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:82:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.8s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:236:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (602ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:352:5 › en prefixed › keeps admin and account authorization on canonical URLs (2.9s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:439:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (44ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (993ms)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (647ms)

  7 passed (22.0s)

--> Storefront locales: en, prefix: never

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 49ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1454ms
  Running TypeScript ...
  Finished TypeScript in 5.8s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 118ms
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

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:82:5 › en omitted › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (5.6s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:236:5 › en omitted › serves canonical pages, preserves legacy queries and rejects disabled paths (942ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:352:5 › en omitted › keeps admin and account authorization on canonical URLs (3.9s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:439:5 › en omitted › sends the chosen language and a working canonical opt-out link via local Mailpit (1.3s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (82ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (989ms)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (700ms)

  7 passed (24.6s)

--> Storefront locales: es-MX, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 56ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1375ms
  Running TypeScript ...
  Finished TypeScript in 5.7s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 120ms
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

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:82:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (5.3s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:236:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (608ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:352:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (3.3s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:439:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (200ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (1.1s)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (612ms)

  7 passed (22.8s)

--> Storefront locales: es-MX, prefix: never

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 69ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 984ms
  Running TypeScript ...
  Finished TypeScript in 5.9s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 165ms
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

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:82:5 › es-MX omitted › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (5.2s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:236:5 › es-MX omitted › serves canonical pages, preserves legacy queries and rejects disabled paths (786ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:352:5 › es-MX omitted › keeps admin and account authorization on canonical URLs (3.0s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:439:5 › es-MX omitted › sends the chosen language and a working canonical opt-out link via local Mailpit (1.0s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (48ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (833ms)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (552ms)

  7 passed (21.9s)

--> Storefront locales: en,es-MX, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 56ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1035ms
  Running TypeScript ...
  Finished TypeScript in 4.8s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 118ms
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

  ✓   1 [chromium] › tests/e2e/locale-profiles.spec.ts:82:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.6s)
  ✓   2 [chromium] › tests/e2e/locale-profiles.spec.ts:236:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (391ms)
  ✓   3 [chromium] › tests/e2e/locale-profiles.spec.ts:352:5 › en prefixed › keeps admin and account authorization on canonical URLs (3.1s)
  ✓   4 [chromium] › tests/e2e/locale-profiles.spec.ts:439:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.3s)
  ✓   5 [chromium] › tests/e2e/locale-profiles.spec.ts:82:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.5s)
  ✓   6 [chromium] › tests/e2e/locale-profiles.spec.ts:236:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (442ms)
  ✓   7 [chromium] › tests/e2e/locale-profiles.spec.ts:352:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (3.2s)
  ✓   8 [chromium] › tests/e2e/locale-profiles.spec.ts:439:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.2s)
  ✓   9 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (178ms)
  ✓  10 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (993ms)
  ✓  11 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (539ms)

  11 passed (31.5s)
```

### Command 11

- **command**: `git hash-object "$W"/{owned,remaining,totals,headless,races,drawer}.cjs`
- **date**: 2026-12-13T20:40:28.260Z
- **exit**: 0

```text
d5093b8009cfa2cbc4b0061be04f462f915a1947
900aeda4a6c84a17de6e8eac66b7d11745eefb36
19473564fec1f8b619df7567dff2d8c209bfcb8f
519fea563b3eb05f0803d6b7788c46ff1fc535d4
1a8e708f470ceabf52bfddb7b21ce8ab3cc7d210
4ec0f7fc915ae46b278aa403784f68b2005b6125
```

### Command 12

- **command**: `git diff --name-only HEAD^ HEAD && git diff HEAD^ HEAD -- src/components/cart/CartDrawer.tsx tests/e2e/{helpers/cart-sync,storefront.spec}.ts`
- **date**: 2026-12-13T20:40:28.271Z
- **exit**: 0

```text
docs/guides/DESIGN-SYSTEM-CONTRIBUTING.md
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
src/components/cart/CartDrawer.tsx
src/components/ui/manifest.ts
tests/e2e/helpers/cart-sync.ts
tests/e2e/storefront.spec.ts
diff --git a/src/components/cart/CartDrawer.tsx b/src/components/cart/CartDrawer.tsx
index 8c1b03f..85894c9 100644
--- a/src/components/cart/CartDrawer.tsx
+++ b/src/components/cart/CartDrawer.tsx
@@ -29,6 +29,7 @@ export function CartDrawer() {
     drawerReturnFocusRef,
   } = useCart();
   const dialogRef = useRef<HTMLDialogElement>(null);
+  const opener = useRef<HTMLElement | null>(null);

   useEffect(() => {
     if (!isCartDrawerOpen) return;
@@ -36,18 +37,27 @@ export function CartDrawer() {
     if (!dialog || dialog.open) return;

     const activeElement = document.activeElement;
-    const previouslyFocused =
+    opener.current =
       drawerReturnFocusRef.current ?? (activeElement instanceof HTMLElement ? activeElement : null);
     dialog.showModal();
     dialog.querySelector<HTMLElement>("[data-cart-drawer-close]")?.focus();

     return () => {
       if (dialog.open) dialog.close();
-      if (previouslyFocused?.isConnected) previouslyFocused.focus();
       drawerReturnFocusRef.current = null;
     };
   }, [isCartDrawerOpen, drawerReturnFocusRef]);

+  useEffect(() => {
+    if (isCartDrawerOpen) return;
+    // Escape can beat the page refresh. A disabled Add button ignores focus(),
+    // so wait for it to be usable. Never override a later focus choice.
+    const target = opener.current;
+    if (isUpdating && target?.matches(":disabled")) return;
+    opener.current = null;
+    if (target?.isConnected && document.activeElement === document.body) target.focus();
+  }, [isCartDrawerOpen, isUpdating]);
+
   const progress = freeShippingProgress(subtotalInCents, shippingPolicy);
   const hasReceipt = items.length > 0 && !needsRefresh;
   const available = items.every((item) => item.isActive);
diff --git a/tests/e2e/helpers/cart-sync.ts b/tests/e2e/helpers/cart-sync.ts
index d126cb2..07804b0 100644
--- a/tests/e2e/helpers/cart-sync.ts
+++ b/tests/e2e/helpers/cart-sync.ts
@@ -30,6 +30,13 @@ const open = async (page: Page) => {
   await expect(drawer(page)).not.toHaveAttribute("aria-busy", "true");
 };

+// The server-rendered input can appear before the session read temporarily
+// disables it. Wait for the provider's saved count before entering a quantity.
+const expectCartCount = (page: Page, count: number) =>
+  expect(
+    page.getByTestId("cart-drawer-trigger").getByText(String(count), { exact: true }),
+  ).toBeVisible();
+
 // Hold only a mutation reply, not the action performing the reconciliation.
 // At this barrier we can assert on durable DB rows independently of React.
 async function intercept(
@@ -263,15 +270,27 @@ export function cartSyncChecks(currency: "USD" | "MXN") {
         await compare(0, 1);
         // Quantity validated by the server; lose the race after a full-page render.
         await visit(tab, "cart");
+        await expectCartCount(tab, 2);
         const base = tab.locator("main [data-cart-line]").filter({ hasText: "Basket base" });
-        await base.getByRole("spinbutton").fill("2");
+        const quantity = base.getByRole("spinbutton");
+        await quantity.fill("2");
+        await expect(quantity).toHaveValue("2");
         await db
           .update(inventoryLevels)
           .set({ availableStock: 1, totalStock: 1 })
           .where(eq(inventoryLevels.variantId, shop.base));
-        await control(base, t.update).click();
+        const pageRefusal = await intercept(tab, "itemId", "hold");
+        try {
+          await control(base, t.update).click();
+          expect(await pageRefusal.status).toBe(200);
+          await expect(quantity).toBeDisabled();
+          await expect(tab.getByTestId("cart-subtotal")).toHaveText(money(9999));
+          await expect(tab.getByTestId("cart-shipping")).toHaveText(money(500));
+        } finally {
+          pageRefusal.release();
+        }
         await expect(tab.locator("main").getByRole("alert")).toContainText(t.insufficientStock);
-        await expect(base.getByRole("spinbutton")).toHaveValue("1");
+        await expect(quantity).toHaveValue("1");
         await compare(0, 1);
       });

@@ -341,7 +360,9 @@ export function cartSyncChecks(currency: "USD" | "MXN") {
         await expect(checkout.getByTestId("cart-subtotal")).toHaveText(money(9998));
         const email = checkout.locator("main input[name=email]");
         await email.fill("buyer@merchant.test");
+        await expectCartCount(page, 1);
         await page.getByRole("spinbutton").fill("2");
+        await expect(page.getByRole("spinbutton")).toHaveValue("2");
         const lost = await intercept(page, "itemId", "drop");
         await control(page.locator("main"), t.update).click();
         expect(await lost.status).toBe(200);
diff --git a/tests/e2e/storefront.spec.ts b/tests/e2e/storefront.spec.ts
index 53e1bbb..9f099ad 100644
--- a/tests/e2e/storefront.spec.ts
+++ b/tests/e2e/storefront.spec.ts
@@ -3,6 +3,7 @@ import en from "../../messages/en.json";
 import esMX from "../../messages/es-MX.json";
 import { setContactVisitor } from "./helpers/contact-visitor";
 import { waitForStreamedContent } from "./helpers/streaming";
+import { addHoodieToCart } from "./helpers/checkout-cart";

 // Compare against the locale fixture, not the default layout title or DOM copy.
 async function expectHomeTitle(page: Page, title: string, timeout?: number) {
@@ -75,6 +76,46 @@ test.describe("Storefront Purchasing Journey & Cart Drawer E2E", () => {
     await expect(checkoutLink).toBeVisible();
   });

+  for (const moveFocus of [false, true]) {
+    const outcome = moveFocus ? "keeps the shopper's new focus" : "returns focus to Add to Cart";
+    test(`closing the drawer during a recheck ${outcome}`, async ({ page }) => {
+      await addHoodieToCart(page);
+      const drawer = page.getByTestId("cart-drawer");
+      const add = page.getByTestId("add-to-cart-button");
+      const quantity = page.locator("#pdp-quantity");
+      // Hold the real refresh triggered when connectivity returns. The opener
+      // is temporarily disabled, but Escape must still dismiss the drawer.
+      let release!: () => void;
+      const pending = new Promise<void>((resolve) => {
+        release = resolve;
+      });
+      let reading = false;
+      await page.route("**/*", async (route) => {
+        if (route.request().headers()["next-action"]) {
+          reading = true;
+          await pending;
+        }
+        await route.fallback();
+      });
+      try {
+        await page.evaluate(() => window.dispatchEvent(new Event("online")));
+        await expect.poll(() => reading).toBe(true);
+        await expect(drawer).toHaveAttribute("aria-busy", "true");
+        await expect(add).toBeDisabled();
+        await page.keyboard.press("Escape");
+        await expect(drawer).not.toBeAttached();
+        if (moveFocus) {
+          await quantity.focus();
+          await expect(quantity).toBeFocused();
+        }
+      } finally {
+        release();
+      }
+      await expect(add).toBeEnabled();
+      await expect(moveFocus ? quantity : add).toBeFocused();
+    });
+  }
+
   test("renders public institutional & legal pages and submits contact form", async ({ page }) => {
     for (const route of [
       "/en/catalog",
```
