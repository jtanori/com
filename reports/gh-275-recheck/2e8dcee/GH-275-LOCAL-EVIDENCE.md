# command: git rev-parse HEAD HEAD^{tree} HEAD^ && git hash-object tests/integration/{cart,cart-transports}.test.ts && set -e; cat "$PRECHECK"; node_modules/.bin/tsx scripts/check-migration-safety.ts; node_modules/.bin/tsx scripts/deploy/verify-booking-0021.ts; npm run audit:settings && cat "$E2E_CONFIG" && node_modules/.bin/tsc --noEmit -p "$E2E_CONFIG" 2>&1 && node_modules/.bin/vitest run tests/unit/{cart-drawer-logic,cart-quantity-action,cart-storage,product-customizations,booking-state-machine,booking-errors,booking-action-error-security,iss-156-access-inventory}.test.ts --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/integration/{cart,cart-transports}.test.ts --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/integration/{checkout-retirement,inventory,inventory-stock-safety,booking-engine,booking-expiry}.test.ts --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/unit/{store-currency,store-policy,catalog-variant-currency,pricing,openapi-spec}.test.ts tests/unit/{storefront-facts,iss-202-form-rendering}.test.tsx --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/integration/{product-customizations,headless-api,checkout-consent,catalog-storefront}.test.ts tests/integration/storefront-facts.test.tsx --reporter=verbose 2>&1 && node_modules/.bin/playwright test tests/e2e/{cart-sync-mxn,cart-sync-usd,checkout-retirement,checkout-journey,checkout-consent,checkout-payment-states,catalog-promotions,storefront-facts}.spec.ts --retries=0 2>&1 && npm run test:e2e:locales 2>&1 && cat "$W/drawer.cjs" && git hash-object "$W"/{owned,remaining,totals,headless,races,drawer}.cjs && git diff --exit-code "$FIRST_TREE" HEAD -- . ":(exclude)tests/e2e" && git diff "$FIRST_TREE" HEAD -- tests/e2e
# revision: 2e8dcee (+1 dirty)
# runner: sandbox
# date: 2026-12-13T19:49:47.117Z
# exit: 1

# GH-275 — LOCAL-EVIDENCE

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD HEAD^{tree} HEAD^ && git hash-object tests/integration/{cart,cart-transports}.test.ts`
- **date**: 2026-12-13T19:49:47.117Z
- **exit**: 0

```text
2e8dcee7af8bd899063ae098f42abdf6e51ca504
0872384080b9031ea8e8a508297309e38a7cd3fd
4608a4fa020f24694a6cc34409b4a7034cab86b6
f4b09b0f5f89575f497cf143a8df3c1e5ad20390
3059a612880580cbb5779d61cf27ceaa8be9b8c9
```

### Command 2

- **command**: `set -e; cat "$PRECHECK"; node_modules/.bin/tsx scripts/check-migration-safety.ts; node_modules/.bin/tsx scripts/deploy/verify-booking-0021.ts; npm run audit:settings`
- **date**: 2026-12-13T19:49:48.268Z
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
- **date**: 2026-12-13T19:49:57.952Z
- **exit**: 0

```text
{"extends":"/home/user/com/tsconfig.json","compilerOptions":{"incremental":false},"include":["/home/user/com/next-env.d.ts","/home/user/com/tests/e2e/**/*.ts"],"exclude":["node_modules"]}
```

### Command 4

- **command**: `node_modules/.bin/vitest run tests/unit/{cart-drawer-logic,cart-quantity-action,cart-storage,product-customizations,booking-state-machine,booking-errors,booking-action-error-security,iss-156-access-inventory}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T19:50:01.059Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class 1261ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > counts protected tables from named and namespace imports 1ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > counts parenthesized table arguments and relational queries on member receivers 0ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > has no unclassified raw-SQL references to the protected tables 20ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > keeps every access class and protected-table name within the documented vocabulary 6ms
 ✓ tests/unit/booking-action-error-security.test.ts > booking action errors > never returns database errors from slot, reservation, cancellation or reschedule 23ms
 ✓ tests/unit/cart-storage.test.ts > drawer storage and invalidations > deletes both retired cache versions without reading a line 1ms
 ✓ tests/unit/cart-storage.test.ts > drawer storage and invalidations > works with disabled storage or cross-tab messaging 2ms
 ✓ tests/unit/cart-storage.test.ts > drawer storage and invalidations > shares an invalidation, not a receipt or owner identity 1ms
 ✓ tests/unit/cart-storage.test.ts > drawer storage and invalidations > preserves signed server deltas and the exact hold number, without internal IDs 1ms
 ✓ tests/unit/cart-quantity-action.test.ts > cart quantity action validation > lets the service enforce stock for quantities above 999 2ms
 ✓ tests/unit/cart-quantity-action.test.ts > cart quantity action validation > still rejects unsafe or negative quantity -1 before the service call 1ms
 ✓ tests/unit/cart-quantity-action.test.ts > cart quantity action validation > still rejects unsafe or negative quantity 9007199254740992 before the service call 1ms
 ✓ tests/unit/cart-quantity-action.test.ts > cart quantity action validation > still rejects unsafe or negative quantity  before the service call 0ms
 ✓ tests/unit/cart-quantity-action.test.ts > cart quantity action validation > still rejects unsafe or negative quantity 1.5 before the service call 0ms
 ✓ tests/unit/cart-quantity-action.test.ts > cart quantity action validation > still rejects unsafe or negative quantity 2x before the service call 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: selection validation > normalizes valid selections and trims free text 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: selection validation > rejects a missing required option 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: selection validation > rejects selections referencing unknown options 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: selection validation > rejects value ids that do not belong to their option 1ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: selection validation > rejects free text on non-text options and value ids on text options 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: selection validation > rejects empty and oversized custom text 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: server-side resolution > resolves labels and deltas from definitions only, in option order 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: server-side resolution > skips selections whose definition no longer exists (defensive read path) 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: server-side resolution > prices order totals with server-computed deltas baked into the unit price 0ms
 ✓ tests/unit/product-customizations.test.ts > ISS-115 purchase-time customizations: cart line merging key > is insensitive to key order but sensitive to selection content 1ms
 ✓ tests/unit/cart-drawer-logic.test.ts > cart drawer checkout eligibility > keeps checkout enabled for a configured, non-empty cart 0ms
 ✓ tests/unit/cart-drawer-logic.test.ts > cart drawer checkout eligibility > disables checkout for an empty cart 0ms
 ✓ tests/unit/cart-drawer-logic.test.ts > cart drawer checkout eligibility > disables checkout for a missing currency 0ms
 ✓ tests/unit/cart-drawer-logic.test.ts > cart drawer checkout eligibility > disables checkout for a missing shipping policy 0ms
 ✓ tests/unit/cart-drawer-logic.test.ts > cart drawer checkout eligibility > disables checkout for mixed currencies 0ms
 ✓ tests/unit/cart-drawer-logic.test.ts > cart drawer error messages > maps configuration and checkout errors to actionable messages 1ms
 ✓ tests/unit/cart-drawer-logic.test.ts > cart drawer error messages > reports a server currency mismatch even without a local error code 0ms
 ✓ tests/unit/booking-state-machine.test.ts > Booking State Machine > permits customer cancellation prior to 24h cutoff 0ms
 ✓ tests/unit/booking-state-machine.test.ts > Booking State Machine > denies customer cancellation within 24h of start 0ms
 ✓ tests/unit/booking-state-machine.test.ts > Booking State Machine > permits collaborator no-show only after 10-minute grace period 0ms
 ✓ tests/unit/booking-errors.test.ts > booking exclusion conflict mapping > maps only the active booking overlap constraint to a domain conflict 0ms
 ✓ tests/unit/booking-errors.test.ts > booking exclusion conflict mapping > finds the PostgreSQL driver constraint name through the Drizzle cause 0ms
 ✓ tests/unit/booking-errors.test.ts > booking exclusion conflict mapping > preserves unrelated database errors unchanged 0ms

 Test Files  8 passed (8)
      Tests  39 passed (39)
   Start at  19:49:58
   Duration  2.65s (transform 260ms, setup 32ms, collect 841ms, tests 1.33s, environment 0ms, prepare 135ms)
```

### Command 5

- **command**: `node_modules/.bin/vitest run tests/integration/{cart,cart-transports}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T19:50:06.460Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/cart-transports.test.ts > USD: returns safe priced receipts, keeping signed-in web, API user and API header carts distinct 156ms
 ✓ tests/integration/cart-transports.test.ts > USD: serializes customized sibling adds and edits against four available, including uppercase aliases 129ms
 ✓ tests/integration/cart-transports.test.ts > USD: merges normalized aliases, rejects ambiguous keys and refuses deleted UUIDs even after replacement 97ms
 ✓ tests/integration/cart-transports.test.ts > USD: no partial totals, relabeling or changes on incompatible add, edit, read or merge 91ms
 ✓ tests/integration/cart-transports.test.ts > MXN: returns safe priced receipts, keeping signed-in web, API user and API header carts distinct 99ms
 ✓ tests/integration/cart-transports.test.ts > MXN: serializes customized sibling adds and edits against four available, including uppercase aliases 105ms
 ✓ tests/integration/cart-transports.test.ts > MXN: merges normalized aliases, rejects ambiguous keys and refuses deleted UUIDs even after replacement 93ms
 ✓ tests/integration/cart-transports.test.ts > MXN: no partial totals, relabeling or changes on incompatible add, edit, read or merge 70ms
 ✓ tests/integration/cart-transports.test.ts > blocks retired web/API adds and increases; refuses a merge on either side without losing either cart 124ms
 ✓ tests/integration/cart-transports.test.ts > does not offer or reserve a retired booking through web or API 35ms
 ✓ tests/integration/cart-transports.test.ts > web: retirement after the hold releases only that provisional reservation, not another or a replay 70ms
 ✓ tests/integration/cart-transports.test.ts > web: expiry is not authorization to release a slot; failed compensation preserves the known rollback 44ms
 ✓ tests/integration/cart-transports.test.ts > api: retirement after the hold releases only that provisional reservation, not another or a replay 62ms
 ✓ tests/integration/cart-transports.test.ts > api: expiry is not authorization to release a slot; failed compensation preserves the known rollback 50ms
 ✓ tests/integration/cart-transports.test.ts > a sign-in or booking number never authorizes someone else's provisional hold 35ms
 ✓ tests/integration/cart-transports.test.ts > two stale tabs racing to link the same hold create a single line and preserve that exact reference through checkout and replay 79ms
 ✓ tests/integration/cart-transports.test.ts > web: lost COMMIT acknowledgement never compensates an accepted booking 43ms
 ✓ tests/integration/cart-transports.test.ts > api: lost COMMIT acknowledgement never compensates an accepted booking 66ms
 ✓ tests/integration/cart-transports.test.ts > a reservation started during an uncommitted retirement waits and rejects after the editor wins 61ms
 ✓ tests/integration/cart-transports.test.ts > read and stale edit actions neither create a basket nor reuse a user-owned row by guest cookie 37ms
 ✓ tests/integration/cart-transports.test.ts > normalizes reservation owner UUIDs without normalizing opaque guest IDs 26ms
 ✓ tests/integration/cart-transports.test.ts > guest: two get-or-create callers block on one owner and return the same new cart 20ms
 ✓ tests/integration/cart-transports.test.ts > user: two get-or-create callers block on one owner and return the same new cart 68ms
 ✓ tests/integration/cart-transports.test.ts > a valid attachment between rollback and compensation cannot be cancelled by the losing request 47ms
 ✓ tests/integration/cart-transports.test.ts > a booking merge preserves the owned hold and line UUID, and refuses a different customer 73ms
 ✓ tests/integration/cart-transports.test.ts > POST waits for an in-flight stock reduction before accepting an increase 80ms
 ✓ tests/integration/cart-transports.test.ts > PATCH waits for an in-flight stock reduction before accepting an increase 79ms
 ✓ tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition throw error 1ms
 ✓ tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition begin error 0ms
 ✓ tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition query error 0ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > creates a guest cart and adds items with stock validation 15ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > keeps empty-cart persistence readable by N-1 without treating its fallback as store truth 28ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > leaves an edited cart line intact when clearing a completed checkout snapshot 35ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > serializes a user-cart lookup with the first item add 152ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > serializes a guest-cart lookup with its first item add 97ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > uses one user key for mixed-case merge, creation and first add 207ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > resolves legacy composite IDs but rejects stale persisted cart UUIDs 61ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > merges guest cart into authenticated user cart upon login 80ms

 Test Files  2 passed (2)
      Tests  38 passed (38)
   Start at  19:50:01
   Duration  4.92s (transform 697ms, setup 26ms, collect 734ms, tests 3.75s, environment 0ms, prepare 77ms)
```

### Command 6

- **command**: `node_modules/.bin/vitest run tests/integration/{checkout-retirement,inventory,inventory-stock-safety,booking-engine,booking-expiry}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T19:50:12.845Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/checkout-retirement.test.ts > rejects an inactive selection before payment (mixed cart: false); removal works 692ms
 ✓ tests/integration/checkout-retirement.test.ts > rejects an inactive selection before payment (mixed cart: true); removal works 135ms
 ✓ tests/integration/checkout-retirement.test.ts > retire after reservation: allow a paid transition, recheck only a fresh attempt 83ms
 ✓ tests/integration/checkout-retirement.test.ts > retire after reservation: allow a cancelled transition, recheck only a fresh attempt 80ms
 ✓ tests/integration/checkout-retirement.test.ts > checks the complete set before reserving even part of it, including missing rows 49ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > retirement commits first; subsequent session event: null 151ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first; subsequent session event: completed 218ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first; subsequent session event: expired 180ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > retirement commits first; subsequent session event: null 219ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first; subsequent session event: completed 192ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first; subsequent session event: expired 186ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > commitStock waits on the lower UUID first even with descending input 96ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > releaseReservation waits on the lower UUID first even with descending input 96ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > import waits on the lower UUID first even with descending input 164ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > aggregates repeated and case-varied UUIDs, then honors settlement and release after retirement 40ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > calculates available slots and reserves a pending slot cleanly 28ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > revalidates slot availability on the reservation's single database connection 22ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > rejects an incompatible booking currency before creating a reservation 5ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > compensates only an owned, unlinked provisional booking hold 16ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > reserves a midnight slot advertised for an explicit collaborator 10ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > keeps slots inside the exact requested UTC window 3ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > allows adjacent active slots and ignores cancelled overlaps 6ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > rolls back a new guest cart when its first booking add fails stock validation 25ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > keeps booking cart lines linked to live holds and removes them after the order expires 90ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > clears only the checkout snapshot when another booking is added during the provider round trip 70ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > rolls back a guest-cart merge when a linked booking hold has expired 58ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > confirms the linked booking atomically when the payment webhook settles its order 56ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > rejects one of two concurrent reservations for the same slot 19ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > enforces active-slot overlap exclusion at the database under concurrent inserts 1021ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > does not offer inactive collaborators even if their profile accepts bookings 16ms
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

 ✓ tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a) > locks set/adjust writes and refuses to drop below reserved stock 24ms
 ✓ tests/integration/inventory.test.ts > Integration: Concurrency-Safe Inventory Engine > atomically reserves stock, moving available to reserved 5ms
 ✓ tests/integration/inventory.test.ts > Integration: Concurrency-Safe Inventory Engine > rejects reservations exceeding available stock 2ms
 ✓ tests/integration/inventory.test.ts > Integration: Concurrency-Safe Inventory Engine > commits stock upon purchase, reducing total and reserved stock 4ms
 ✓ tests/integration/booking-expiry.test.ts > Integration: Expired pending booking release > cancels pending bookings older than 15 minutes 5ms

 Test Files  5 passed (5)
      Tests  35 passed (35)
   Start at  19:50:06
   Duration  5.94s (transform 703ms, setup 27ms, collect 854ms, tests 4.67s, environment 0ms, prepare 138ms)
```

### Command 7

- **command**: `node_modules/.bin/vitest run tests/unit/{store-currency,store-policy,catalog-variant-currency,pricing,openapi-spec}.test.ts tests/unit/{storefront-facts,iss-202-form-rendering}.test.tsx --reporter=verbose 2>&1`
- **date**: 2026-12-13T19:50:15.031Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/unit/storefront-facts.test.tsx > applies the existing checkout rule inclusively to the explicit 10,000 fixture 2ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, en > requires an explicit policy and denomination, not the legacy default 16ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, en > renders the supplied USD threshold inclusively with Money and no fulfillment promise 26ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, en > renders the supplied MXN threshold inclusively with Money and no fulfillment promise 3ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, en > handles a zero fee or threshold without inventing a minimum and respects the switch 3ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, es-MX > requires an explicit policy and denomination, not the legacy default 8ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, es-MX > renders the supplied USD threshold inclusively with Money and no fulfillment promise 2ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, es-MX > renders the supplied MXN threshold inclusively with Money and no fulfillment promise 2ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, es-MX > handles a zero fee or threshold without inventing a minimum and respects the switch 2ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx > ISS-202 route form markup > preserves login fields and labels 6ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx > ISS-202 route form markup > preserves register fields and labels 2ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx > ISS-202 route form markup > rejects unauthorized setup requests before reading wizard state 3ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx > ISS-202 route form markup > retains setup disclaimer, warnings and submit controls 4ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx > ISS-202 route form markup > requires configured currency before rendering a GO LIVE form 3ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx > ISS-202 route form markup > renders product fields, choices and dynamic row controls 9ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx > shared CheckoutForm > preserves consent and submit state when checkoutBlocked=false 11ms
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
 ✓ tests/unit/store-currency.test.ts > store currency shipping policies > rejects shipping policies whose largest charged subtotal overflows an order 1ms
 ✓ tests/unit/store-currency.test.ts > store currency shipping policies > never borrows another currency's shipping policy 1ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > calculates line item total accurately without float drift 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > applies fixed minor unit discounts up to the subtotal cap 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > applies basis points percentage discounts accurately 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > calculates comprehensive order totals with discount, tax, and shipping 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > formats currency minor units into formatted localized strings 0ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > tolerates an invalid locale without changing currency and rejects missing currency 1ms
 ✓ tests/unit/pricing.test.ts > Pricing Engine (Integer Minor Units) > flags a sale only when the compare-at price is strictly higher (ISS-113) 0ms
 ✓ tests/unit/catalog-variant-currency.test.ts > catalog variant currency write policy > preserves an unchanged inactive historical denomination 0ms
 ✓ tests/unit/catalog-variant-currency.test.ts > catalog variant currency write policy > rejects relabeling to the store currency 0ms
 ✓ tests/unit/catalog-variant-currency.test.ts > catalog variant currency write policy > rejects repricing the historical variant 0ms
 ✓ tests/unit/catalog-variant-currency.test.ts > catalog variant currency write policy > rejects reactivating the historical variant 0ms
 ✓ tests/unit/catalog-variant-currency.test.ts > catalog variant currency write policy > rejects using an unknown currency 0ms
 ✓ tests/unit/catalog-variant-currency.test.ts > catalog variant currency write policy > requires the configured currency for new and current-currency variants 0ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > charges the configured USD policy without converting its amounts 0ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > charges the configured MXN policy without converting its amounts 0ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > does not let negative or non-finite input produce a negative charge 0ms
 ✓ tests/unit/store-policy.test.ts > currency-specific store shipping policy > uses the supplied currency policy for progress and shows nothing when policy is unset 0ms

 Test Files  7 passed (7)
      Tests  54 passed (54)
   Start at  19:50:13
   Duration  1.71s (transform 472ms, setup 31ms, collect 1.13s, tests 127ms, environment 0ms, prepare 162ms)
```

### Command 8

- **command**: `node_modules/.bin/vitest run tests/integration/{product-customizations,headless-api,checkout-consent,catalog-storefront}.test.ts tests/integration/storefront-facts.test.tsx --reporter=verbose 2>&1`
- **date**: 2026-12-13T19:50:22.969Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > excludes archived products from every query 28ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > searches title and description case-insensitively 12ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > does not treat wildcard characters in the search as wildcards 13ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > survives injection-shaped search input 8ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters by category and product type 15ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters by attribute facets case-insensitively and ANDs them 9ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters on the display variant's stock 15ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: sorting (ISS-190 SR-AC-04) > orders featured and newest identically, newest-first, with an id tie-break 7ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: sorting (ISS-190 SR-AC-04) > orders by display-variant price with a deterministic tie-break 14ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > partitions the full result set across pages without duplicates 11ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > keeps the same partition under every sort 33ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > reports an honest total on an out-of-range page 5ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > reports zero for an empty filtered result without a row query 2ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: inactive-first 14ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: all-inactive 11ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: variant-tie 10ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: no-inventory 10ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275: never counts inactive stock or another variant's stock for inStock=1 13ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275: keeps active and retired choices in one PDP read and archived products hidden 18ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > prefers the active variant even when an inactive one was created first 3ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > falls back to the first variant when every variant is inactive 3ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > treats a missing inventory row as zero stock 3ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > uses the same display variant on the home strip as in the catalog 7ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > loads a catalog page in a constant number of statements 41ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > adds no statements for filters, sorts or the stock join 106ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > loads the home strip in one relational read 10ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > keeps the statement count flat as fixture rows grow 34ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > reports counts for a filtered page with the stock lateral 37ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > excludes newer legacy blanks before the featured limit, not from the catalog 27ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > does not advertise or match inactive categories, but keeps their products browsable 15ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > keeps a product discoverable across category removal before the contract and backfill 393ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > #275 MED-04: category counts and pages use the same title rule as the promotion 40ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > checks category eligibility before the landing limit, outside the featured window 25ms
 ✓ tests/integration/catalog-storefront.test.ts > cleanup guard > only ever wrote prefixed fixture rows 1ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > treats an empty guest-session cookie as absent on an anonymous first add 39ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > registers/logs in and browses the catalog with no cookie 69ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > completes browse → cart → reserve slot → checkout → order with Bearer + X-Cart-Id only 225ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > validates the checkout locale against the routing config (F3) 1ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > reassign validates assignee eligibility: active collaborator only (F2) 204ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > enforces the booking state machine on session status PATCHes (F7) 104ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > enforces collaborator revenue opacity and capability denial 70ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > shows full monetary fields to an admin token 58ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > generates admin prompt drafts and enforces catalog:manage 109ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > rejects unauthenticated account access 1ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > subscribes to the newsletter with consent and case-insensitive dedupe 68ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > never mutates on GET of an unsubscribe link, and unsubscribes idempotently on POST 30ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > keeps the customer's order scoped to their own account 87ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > requires consent first and rejects ambiguous web values before creating a cart 2ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > validates supplied addresses at the session boundary even without a cart 3ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > web: no cart, stock, order or payment changes before one corrected checkout 132ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > shippingAddress: no cart, stock, order or payment changes before one corrected checkout 123ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > billingAddress: no cart, stock, order or payment changes before one corrected checkout 124ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > web action rejects absent/partial consent before cart mutation 25ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {} 1ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":true} 0ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":true,"acceptPrivacy":false} 0ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":"true","acceptPrivacy":"true"} 1ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > web acceptance writes current locale versions and server time, ignoring forged versions 54ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API persists the same consent for a product cart 51ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > rejects a guest cart addition for a booking variant without an owned slot hold 11ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > live drafts fail closed in both transports without creating an order 46ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > handles paid replay after legal becomes live-unready without rewriting consent 97ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > handles cancelled replay after legal becomes live-unready without rewriting consent 65ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > idempotent order replays never rewrite acceptance; legacy/internal rows remain nullable 32ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects admin on owner pages and actions, including forged actor fields 292ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects customer on owner pages and actions, including forged actor fields 7ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects collaborator on owner pages and actions, including forged actor fields 7ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects anonymous on owner pages and actions, including forged actor fields 4ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > owner identity action reads its real session, persists and invalidates legal cache; stale edits are rejected 9ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe= Conekta= → null 133ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=   Conekta=	 → null 44ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=local-only Conekta= → Stripe 71ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe= Conekta=local-only → Conekta 71ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=local-only Conekta=local-only → Stripe 68ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 en: show only configured, localized public hours 132ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 es-MX: show only configured, localized public hours 27ms
 ✓ tests/integration/product-customizations.test.ts > Integration: Purchase-Time Customizations (ISS-115) > persists option definitions and price deltas through createProduct 0ms
 ✓ tests/integration/product-customizations.test.ts > Integration: Purchase-Time Customizations (ISS-115) > enforces per-type value rules at product creation 3ms
 ✓ tests/integration/product-customizations.test.ts > Integration: Purchase-Time Customizations (ISS-115) > rejects invalid selections at add-to-cart time 28ms
 ✓ tests/integration/product-customizations.test.ts > Integration: Purchase-Time Customizations (ISS-115) > merges identical selections and splits distinct ones into separate lines 52ms
 ✓ tests/integration/product-customizations.test.ts > Integration: Purchase-Time Customizations (ISS-115) > snapshots selections immutably at checkout and prices deltas server-side 26ms

 Test Files  5 passed (5)
      Tests  81 passed (81)
   Start at  19:50:15
   Duration  7.47s (transform 1.20s, setup 68ms, collect 1.83s, tests 5.16s, environment 0ms, prepare 153ms)
```

### Command 9

- **command**: `node_modules/.bin/playwright test tests/e2e/{cart-sync-mxn,cart-sync-usd,checkout-retirement,checkout-journey,checkout-consent,checkout-payment-states,catalog-promotions,storefront-facts}.spec.ts --retries=0 2>&1`
- **date**: 2026-12-13T19:53:50.361Z
- **exit**: 1

```text

Running 50 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/helpers/cart-sync.ts:89:7 › server cart MXN › en: lost committed add, stale storage, reload, explicit repeat and server error (2.8s)
  ✓   2 [chromium] › tests/e2e/helpers/cart-sync.ts:149:7 › server cart MXN › en: accepted sibling edits cross both ways; stock refusal never promises shipping (12.9s)
  ✓   3 [chromium] › tests/e2e/helpers/cart-sync.ts:278:7 › server cart MXN › en: a late accepted increment cannot undo another tab's removal or target a replacement (4.6s)
  ✓   4 [chromium] › tests/e2e/helpers/cart-sync.ts:371:7 › server cart MXN › en: a failed recheck blocks edits, and stale retirement remains removable on both views (2.1s)
  ✓   5 [chromium] › tests/e2e/helpers/cart-sync.ts:423:7 › server cart MXN › en: cold tabs share one cookie and recheck shipping when a policy changes (2.3s)
  ✓   6 [chromium] › tests/e2e/helpers/cart-sync.ts:485:7 › server cart MXN › en: the drawer, page and checkout reject a mixed basket without totaling or relabeling it (1.3s)
  ✓   7 [chromium] › tests/e2e/helpers/cart-sync.ts:523:7 › server cart MXN › en: real picker releases a newly refused hold but not an accepted attachment with a lost reply (2.9s)
  ✓   8 [chromium] › tests/e2e/helpers/cart-sync.ts:89:7 › server cart MXN › es-MX: lost committed add, stale storage, reload, explicit repeat and server error (2.5s)
  ✓   9 [chromium] › tests/e2e/helpers/cart-sync.ts:149:7 › server cart MXN › es-MX: accepted sibling edits cross both ways; stock refusal never promises shipping (11.5s)
  ✓  10 [chromium] › tests/e2e/helpers/cart-sync.ts:278:7 › server cart MXN › es-MX: a late accepted increment cannot undo another tab's removal or target a replacement (4.9s)
  ✓  11 [chromium] › tests/e2e/helpers/cart-sync.ts:371:7 › server cart MXN › es-MX: a failed recheck blocks edits, and stale retirement remains removable on both views (1.8s)
  ✓  12 [chromium] › tests/e2e/helpers/cart-sync.ts:423:7 › server cart MXN › es-MX: cold tabs share one cookie and recheck shipping when a policy changes (2.1s)
  ✓  13 [chromium] › tests/e2e/helpers/cart-sync.ts:485:7 › server cart MXN › es-MX: the drawer, page and checkout reject a mixed basket without totaling or relabeling it (1.4s)
  ✓  14 [chromium] › tests/e2e/helpers/cart-sync.ts:523:7 › server cart MXN › es-MX: real picker releases a newly refused hold but not an accepted attachment with a lost reply (2.9s)
  ✓  15 [chromium] › tests/e2e/helpers/cart-sync.ts:89:7 › server cart USD › en: lost committed add, stale storage, reload, explicit repeat and server error (3.3s)
  ✓  16 [chromium] › tests/e2e/helpers/cart-sync.ts:149:7 › server cart USD › en: accepted sibling edits cross both ways; stock refusal never promises shipping (14.4s)
  ✓  17 [chromium] › tests/e2e/helpers/cart-sync.ts:278:7 › server cart USD › en: a late accepted increment cannot undo another tab's removal or target a replacement (4.2s)
  ✓  18 [chromium] › tests/e2e/helpers/cart-sync.ts:371:7 › server cart USD › en: a failed recheck blocks edits, and stale retirement remains removable on both views (2.0s)
  ✓  19 [chromium] › tests/e2e/helpers/cart-sync.ts:423:7 › server cart USD › en: cold tabs share one cookie and recheck shipping when a policy changes (2.3s)
  ✓  20 [chromium] › tests/e2e/helpers/cart-sync.ts:485:7 › server cart USD › en: the drawer, page and checkout reject a mixed basket without totaling or relabeling it (1.4s)
  ✓  21 [chromium] › tests/e2e/helpers/cart-sync.ts:523:7 › server cart USD › en: real picker releases a newly refused hold but not an accepted attachment with a lost reply (3.0s)
  ✓  22 [chromium] › tests/e2e/helpers/cart-sync.ts:89:7 › server cart USD › es-MX: lost committed add, stale storage, reload, explicit repeat and server error (2.3s)
  ✘  23 [chromium] › tests/e2e/helpers/cart-sync.ts:149:7 › server cart USD › es-MX: accepted sibling edits cross both ways; stock refusal never promises shipping (16.9s)
  ✓  24 [chromium] › tests/e2e/helpers/cart-sync.ts:278:7 › server cart USD › es-MX: a late accepted increment cannot undo another tab's removal or target a replacement (6.3s)
  ✓  25 [chromium] › tests/e2e/helpers/cart-sync.ts:371:7 › server cart USD › es-MX: a failed recheck blocks edits, and stale retirement remains removable on both views (2.4s)
  ✓  26 [chromium] › tests/e2e/helpers/cart-sync.ts:423:7 › server cart USD › es-MX: cold tabs share one cookie and recheck shipping when a policy changes (3.4s)
  ✓  27 [chromium] › tests/e2e/helpers/cart-sync.ts:485:7 › server cart USD › es-MX: the drawer, page and checkout reject a mixed basket without totaling or relabeling it (1.4s)
  ✓  28 [chromium] › tests/e2e/helpers/cart-sync.ts:523:7 › server cart USD › es-MX: real picker releases a newly refused hold but not an accepted attachment with a lost reply (4.2s)
  ✓  29 [chromium] › tests/e2e/catalog-promotions.spec.ts:78:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (2.3s)
  ✓  30 [chromium] › tests/e2e/catalog-promotions.spec.ts:127:3 › en: follow books-only and matching category links through deactivation and deletion (6.6s)
  ✓  31 [chromium] › tests/e2e/catalog-promotions.spec.ts:201:3 › en: home and footer reach a named result past a page of legacy blanks (2.3s)
  ✓  32 [chromium] › tests/e2e/catalog-promotions.spec.ts:246:3 › en: #275 display variant, real stock and display-only fallback (3.4s)
  ✓  33 [chromium] › tests/e2e/catalog-promotions.spec.ts:78:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.6s)
  ✓  34 [chromium] › tests/e2e/catalog-promotions.spec.ts:127:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.8s)
  ✓  35 [chromium] › tests/e2e/catalog-promotions.spec.ts:201:3 › es-MX: home and footer reach a named result past a page of legacy blanks (1.8s)
  ✓  36 [chromium] › tests/e2e/catalog-promotions.spec.ts:246:3 › es-MX: #275 display variant, real stock and display-only fallback (3.6s)
  ✓  37 [chromium] › tests/e2e/checkout-consent.spec.ts:4:1 › checkout exposes separate consent controls and the API rejects missing consent (2.5s)
  ✓  38 [chromium] › tests/e2e/checkout-journey.spec.ts:5:3 › Checkout journey without a configured payment provider › keeps the buyer's cart when checkout is unavailable (1.6s)
  ✓  39 [chromium] › tests/e2e/checkout-payment-states.spec.ts:5:3 › Checkout payment states (ISS-105 client half) › renders payment_failed while checkout remains blocked without a provider (1.0s)
  ✓  40 [chromium] › tests/e2e/checkout-payment-states.spec.ts:18:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner (1.4s)
  ✓  41 [chromium] › tests/e2e/checkout-payment-states.spec.ts:28:3 › Checkout payment states (ISS-105 client half) › ignores payment params outside the allowlist (950ms)
  ✓  42 [chromium] › tests/e2e/checkout-payment-states.spec.ts:36:3 › Checkout payment states (ISS-105 client half) › unconfigured checkout shows the unavailable state and preserves the cart (1.6s)
  ✓  43 [chromium] › tests/e2e/checkout-retirement.spec.ts:25:3 › en: retire a variant after opening checkout, remove it and order only the other line (3.0s)
  ✓  44 [chromium] › tests/e2e/checkout-retirement.spec.ts:25:3 › es-MX: retire a variant after opening checkout, remove it and order only the other line (2.2s)
  ✓  45 [chromium] › tests/e2e/storefront-facts.spec.ts:76:7 › Storefront facts: disabled › en: shoppers and crawlers see the same facts (2.8s)
  ✓  46 [chromium] › tests/e2e/storefront-facts.spec.ts:76:7 › Storefront facts: disabled › es-MX: shoppers and crawlers see the same facts (2.2s)
  ✓  47 [chromium] › tests/e2e/storefront-facts.spec.ts:76:7 › Storefront facts: reviewed › en: shoppers and crawlers see the same facts (3.9s)
  ✓  48 [chromium] › tests/e2e/storefront-facts.spec.ts:76:7 › Storefront facts: reviewed › es-MX: shoppers and crawlers see the same facts (3.4s)
  ✓  49 [chromium] › tests/e2e/storefront-facts.spec.ts:76:7 › Storefront facts: unknown › en: shoppers and crawlers see the same facts (2.9s)
  ✓  50 [chromium] › tests/e2e/storefront-facts.spec.ts:76:7 › Storefront facts: unknown › es-MX: shoppers and crawlers see the same facts (2.4s)


  1) [chromium] › tests/e2e/helpers/cart-sync.ts:149:7 › server cart USD › es-MX: accepted sibling edits cross both ways; stock refusal never promises shipping

    Error: expect(locator).toContainText(expected) failed

    Locator: locator('main').getByRole('alert')
    Expected substring: "No hay existencias suficientes para esa cantidad. Elige una cantidad menor."
    Timeout: 5000ms
    Error: element(s) not found

    Call log:
      - Expect "toContainText" locator('main').getByRole('alert') with timeout 5000ms
      - waiting for locator('main').getByRole('alert')


      271 |           .where(eq(inventoryLevels.variantId, shop.base));
      272 |         await control(base, t.update).click();
    > 273 |         await expect(tab.locator("main").getByRole("alert")).toContainText(t.insufficientStock);
          |                                                              ^
      274 |         await expect(base.getByRole("spinbutton")).toHaveValue("1");
      275 |         await compare(0, 1);
      276 |       });
        at /home/user/com/tests/e2e/helpers/cart-sync.ts:273:62

    attachment #1: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/cart-sync-usd-server-cart--e878d-sal-never-promises-shipping-chromium/test-failed-1.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    attachment #2: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/cart-sync-usd-server-cart--e878d-sal-never-promises-shipping-chromium/test-failed-2.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/cart-sync-usd-server-cart--e878d-sal-never-promises-shipping-chromium/error-context.md

  1 failed
    [chromium] › tests/e2e/helpers/cart-sync.ts:149:7 › server cart USD › es-MX: accepted sibling edits cross both ways; stock refusal never promises shipping
  49 passed (3.4m)
```

### Command 10

- **command**: `npm run test:e2e:locales 2>&1`
- **date**: 2026-12-13T19:56:40.926Z
- **exit**: 0

```text

> commerce-starter@0.1.0 test:e2e:locales
> bash scripts/i18n/e2e-profiles.sh


--> Storefront locales: en, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 57ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 778ms
  Running TypeScript ...
  Finished TypeScript in 6.0s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 146ms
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

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:82:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (5.7s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:236:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (688ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:352:5 › en prefixed › keeps admin and account authorization on canonical URLs (3.8s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:439:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.3s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (146ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (1.1s)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (722ms)

  7 passed (24.6s)

--> Storefront locales: en, prefix: never

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 51ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1282ms
  Running TypeScript ...
  Finished TypeScript in 5.7s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 129ms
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
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:236:5 › en omitted › serves canonical pages, preserves legacy queries and rejects disabled paths (730ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:352:5 › en omitted › keeps admin and account authorization on canonical URLs (3.3s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:439:5 › en omitted › sends the chosen language and a working canonical opt-out link via local Mailpit (1.4s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (47ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (894ms)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (621ms)

  7 passed (23.7s)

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
✓ Compiled successfully in 1417ms
  Running TypeScript ...
  Finished TypeScript in 6.1s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 119ms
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

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:82:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.6s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:236:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (655ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:352:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (3.3s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:439:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (38ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (918ms)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (517ms)

  7 passed (21.4s)

--> Storefront locales: es-MX, prefix: never

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 54ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 957ms
  Running TypeScript ...
  Finished TypeScript in 4.9s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 133ms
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

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:82:5 › es-MX omitted › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (5.1s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:236:5 › es-MX omitted › serves canonical pages, preserves legacy queries and rejects disabled paths (778ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:352:5 › es-MX omitted › keeps admin and account authorization on canonical URLs (2.9s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:439:5 › es-MX omitted › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (59ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (838ms)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (548ms)

  7 passed (22.0s)

--> Storefront locales: en,es-MX, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 52ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1068ms
  Running TypeScript ...
  Finished TypeScript in 5.0s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 138ms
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
  ✓   2 [chromium] › tests/e2e/locale-profiles.spec.ts:236:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (387ms)
  ✓   3 [chromium] › tests/e2e/locale-profiles.spec.ts:352:5 › en prefixed › keeps admin and account authorization on canonical URLs (3.4s)
  ✓   4 [chromium] › tests/e2e/locale-profiles.spec.ts:439:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.4s)
  ✓   5 [chromium] › tests/e2e/locale-profiles.spec.ts:82:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.7s)
  ✓   6 [chromium] › tests/e2e/locale-profiles.spec.ts:236:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (383ms)
  ✓   7 [chromium] › tests/e2e/locale-profiles.spec.ts:352:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (2.7s)
  ✓   8 [chromium] › tests/e2e/locale-profiles.spec.ts:439:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.3s)
  ✓   9 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (94ms)
  ✓  10 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (1.1s)
  ✓  11 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (580ms)

  11 passed (31.3s)
```

### Command 11

- **command**: `cat "$W/drawer.cjs"`
- **date**: 2026-12-13T19:56:40.933Z
- **exit**: 0

```text
const path = require("node:path"),
  fs = require("node:fs"),
  net = require("node:net");
const { randomUUID: id } = require("node:crypto"),
  { once } = require("node:events"),
  { spawn } = require("node:child_process");
const { setTimeout: delay } = require("node:timers/promises"),
  assert = require("node:assert/strict");
const repo = (file) => require(path.resolve(file)),
  { chromium } = repo("node_modules/playwright");
const { products, productVariants, inventoryLevels, carts, productOptions } = repo("src/infrastructure/db/schema.ts");
const { createDisposableDatabase } = repo("tests/helpers/disposable-database.ts");
const { seedLegalDefaults } = repo("src/modules/compliance/seed.ts");
const { shippingForSubtotal } = repo("src/config/policy.ts");
const observe = (name, values, passes) => {
  console.log(name, JSON.stringify(values), "invariant:", passes ? "PASS" : "FAIL");
  if (!passes) process.exitCode = 1;
};
const {fixtureCategoryId} = repo('tests/helpers/catalog-fixtures.ts');
async function run(currency) {
  const local=new URL(process.env.DATABASE_URL);
  assert.equal(process.env.DATABASE_URL, process.env.DATABASE_URL_UNPOOLED);
  assert.equal(local.hostname,'127.0.0.1');assert.equal(local.port,'55483');assert.equal(local.pathname,'/commerce');
  assert.notEqual(process.env.NODE_ENV,'production');
  const capture = currency==='USD';
  const fixture = await createDisposableDatabase(),
    db = fixture.connection,
    pg = fixture.client;
  let server, browser, directory;
  try {
    const [info]=await pg`select current_database() as name, current_setting('data_directory') as d, inet_server_port() as port`;
    assert.match(info.name,/^iss126_test_[0-9a-f]{32}$/);assert.equal(info.d,process.env.U+'/data');assert.equal(info.port,55483);
    await fixture.migrateThrough();
    await fixture.configureCheckout(currency);
    const categoryId=await fixtureCategoryId(db);
    await seedLegalDefaults(db);
    async function insert(slug, isActive, currency="USD",priceInCents=5000,option) {
      const productId = id(),
        variantId = id();
      await db.insert(products).values({ id: productId, slug, categoryId, title: slug });
      await db
        .insert(productVariants)
        .values({
          id: variantId,
          productId,
          priceInCents,currency,
          name: "Fixture",
          sku: id(),
          isActive,
        });
      await db.insert(inventoryLevels).values({ variantId, availableStock: 4, totalStock: 4 });
      if(option) await db.insert(productOptions).values({id:option,productId,name:"Personalize",type:"text"}); return variantId;
    }

    fs.mkdirSync(".cache", { recursive: true });
    directory = fs.mkdtempSync(path.resolve(".cache/gh-275-commerce-"));
    fs.cpSync(".next", path.join(directory, ".next"), {
      recursive: true,
      filter: (src) => !path.relative(".next", src).split(path.sep).includes("cache"),
    });
    for (const file of [
      "node_modules",
      "src",
      "public",
      "messages",
      "next.config.ts",
      "package.json",
      "tsconfig.json",
    ])
      if (fs.existsSync(file)) fs.symlinkSync(path.resolve(file), path.join(directory, file));
    const probe = net.createServer().listen(0, "127.0.0.1");
    await once(probe, "listening");
    const port = probe.address().port;
    await new Promise((res) => probe.close(res));
    const origin = "http://localhost:" + port;
    server = spawn(
      process.execPath,
      [
        ...(capture?["--require",path.resolve("tests/helpers/capture-checkout.cjs")]:[]),
        path.resolve("node_modules/next/dist/bin/next"),
        "start",
        directory,
        "--hostname",
        "0.0.0.0",
        "--port",
        String(port),
      ],
      {
        cwd: directory,
        env: {
          ...process.env,
          DATABASE_URL: fixture.url,
          DATABASE_URL_UNPOOLED: fixture.url,
          APP_URL: origin,
          NEXT_PUBLIC_APP_URL: origin,
          NEXT_PUBLIC_STOREFRONT_LOCALES: "en,es-MX",
          NEXT_PUBLIC_LOCALE_PREFIX: "always",
          STRIPE_SECRET_KEY: capture?"local-session-only":"",
          CONEKTA_PRIVATE_KEY: "",
          RESEND_API_KEY: "",
          MAINTENANCE_MODE: "false",
        },
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    let serverErrors = "";
    server.stderr.on("data", (chunk) => {
      serverErrors = (serverErrors + String(chunk)).slice(-24000);
    });
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("App deadline")), 30000);
      timer.unref();
      server.stdout.on("data", (d) => {
        if (String(d).includes("Ready")) {
          clearTimeout(timer);
          resolve();
        }
      });
      server.on("exit", () => reject(new Error("Local app exited")));
    });
    browser = await chromium.launch();
    const policy={freeThresholdInCents:10000,standardInCents:500};
    assert.deepEqual([9999,10000,10001].map(n=>shippingForSubtotal(n,policy)),[500,0,0]);
    console.log('Local production Next, Chromium',browser.version(),currency,'policy 10000/500, no live payment endpoints.');
    // Filter out read/reconcile actions, even on a newly loaded page.
    const isPost = r=>r.method()==='POST'&&!!r.headers()['next-action']&&/variantId|itemId/.test(r.postData()||'');
    const stream = p=>p.locator('div[hidden][id^="S:"]').first().waitFor({state:'detached'});
    const rowsFor = cartId=>pg`select i.id,i.quantity as q,i.selected_options as options,v.price_in_cents as price,v.currency from cart_items i join product_variants v on v.id=i.variant_id where i.cart_id=${cartId} order by i.created_at,i.id`;
    const units=rows=>rows.reduce((n,x)=>n+x.q,0);
    const asAmounts = rows=>rows.reduce((n,x)=>n+x.price*x.q,0);
    const shown=async container=>container.locator('[data-cart-line]').evaluateAll(els=>els.map(el=>({id:el.dataset.cartLine,quantity:Number(el.dataset.quantity),text:el.innerText})));
    const show=async p=>{
      if(!await cart(p).isVisible())await p.getByTestId('cart-drawer-trigger').click();
      await p.locator('[data-testid="cart-drawer"][aria-busy="false"]').waitFor({state:'visible'});
    };
    const cart=p=>p.getByTestId('cart-drawer');
    const close=p=>cart(p).locator('[data-cart-drawer-close]').click();
    const post=async(p,button)=>{const [r]=await Promise.all([p.waitForResponse(res=>isPost(res.request())),button.click()]);await r.finished();return r.status()};
    const total = base=>base.getByTestId('cart-subtotal').textContent();
    for(const locale of ['en','es-MX']){
      const slug=locale.toLowerCase()+'-'+currency.toLowerCase(),t=repo('messages/'+locale+'.json');
      const id1=await insert('base-'+slug,true,currency,9998); const option=id();
      const id2=await insert('penny-'+slug,true,currency,1,option);
      const money=n=>new Intl.NumberFormat(locale,{style:'currency',currency}).format(n/100);
      const fixture=async()=>{
        const context=await browser.newContext();context.setDefaultTimeout(12000);
        const session=id(),cartId=id();
        await db.insert(carts).values({id:cartId,guestSessionId:session,currency});
        await context.addCookies([{name:'commerce_guest_session',url:origin,value:session,httpOnly:true}]);
        await context.route(u=>u.origin!==origin,route=>route.abort());
        const page=await context.newPage();
        const visit=async(p,suffix)=>{const result=await p.goto(origin+'/'+locale+suffix);assert.equal(result.status(),200);await stream(p)};
        await visit(page,'/products/base-'+slug);const accept=page.getByTestId('cookie-accept-all');if(await accept.isVisible())await accept.click();
        const button=page.getByTestId('add-to-cart-button'),drawer=cart(page);
        return {page,context,button,drawer,rows:()=>rowsFor(cartId),visit};
      };
      const buttonIn=(container,name)=>container.getByRole('button',{name,exact:true});
      const inc=t.Cart.increaseQuantity, dec=t.Cart.decreaseQuantity, rm=t.Cart.remove;
      const unlocked = async d=>(await d.innerText()).toLowerCase().includes(t.Cart.unlockedFreeShipping.toLowerCase());
      // Real rendered UUID, quantity and labels, not the retired tab-local cache.
      const matches=(items,state)=>items.length===state.length&&items.every(x=>state.some(y=>y.id===x.id&&x.quantity===y.q&&x.text.includes(y.options?.[option]?.text??'base-'+slug)&&x.text.includes(money(y.price*y.q))));
      const amounts = async (tab,visit,state)=>{
        const readings=[];
        for(const path of ['/cart','/checkout']) {
          await visit(tab,path);
          const main=tab.locator('main');
          readings.push({total:await total(main),delivery:await main.getByTestId('cart-shipping').textContent(),currency:await main.getByTestId('cart-subtotal').getAttribute('data-currency'),lines:matches(await shown(main),state)});
        }
        const same=readings.every(r=>r.lines&&r.currency===currency&&r.total===money(asAmounts(state))&&r.delivery===money(asAmounts(state)<10000?500:0));
        return {full:readings[0].total,checkout:readings[1].total,shipping:readings.map(r=>r.delivery),same};
      };
      const idle=p=>p.locator('[data-testid="cart-drawer"][aria-busy="false"]').waitFor({state:'visible'});
      {
        const {page:p,context,button,drawer,rows,visit}=await fixture();
        const tab=await context.newPage();
        assert.equal(await post(p,button),200);await idle(p);await close(p);
        await visit(p,'/products/penny-'+slug);
        const first=drawer.locator('li').filter({hasText:'First'});
        const observations=[];
        for (const [step,label] of ['First','Second',inc,dec,rm].entries()){
          let status=200;
          if(step<2){
            if(step===1)await close(p);
            await p.getByTestId('product-custom-options').locator('input').fill(label);
            status=await post(p,button);
          }else status=await post(p,buttonIn(first,label));
          await idle(p);
          const state=await rows(),items=await shown(drawer),dbSum=asAmounts(state);
          const pair=['First','Second'].map(s=>state.find(x=>x.options?.[option]?.text===s)?.q||0);
          const local=['First','Second'].map(s=>items.find(x=>x.text.includes("Personalize: "+s))?.quantity||0);
          const free=await unlocked(drawer),amount=await total(drawer);
          const pages=await amounts(tab,visit,state);
          observations.push({status,pair,local,dbSum,drawer:amount,free,...pages,aligned:pages.same&&amount===money(dbSum),uuid:matches(items,state)});
        }
        const expected=[[1,0],[1,1],[2,1],[1,1],[0,1]];
        observe('#285/287 accepted edits '+slug, observations, observations.every((x,i)=>x.status===200&&x.uuid&&String(x.pair)===String(expected[i])&&String(x.local)===String(expected[i])&&x.dbSum===[9999,10000,10001,10000,9999][i]&&x.free===(x.dbSum>=10000)&&x.aligned));
        await p.reload();await stream(p);await show(p);
        const reloaded=await total(drawer),desired=money(asAmounts(await rows()));
        observe('#285/287 normal reload '+slug,{reloaded,desired},reloaded===desired);
        await pg`update inventory_levels set total_stock=1,available_stock=1 where variant_id=${id2}`;
        let release,seen;
        const gate=new Promise(resolve=>release=resolve);
        const captured=new Promise((resolve,reject)=>{seen=resolve;setTimeout(()=>reject(Error('response did not reach barrier')),12000).unref()});
        const intercept=async route=>{
          if(new URL(route.request().url()).origin!==origin)return route.abort();
          if(!isPost(route.request()))return route.continue();
          const res=await route.fetch({maxRedirects:0});seen(res.status());await gate;await route.fulfill({response:res});
        };
        await p.route('**/*',intercept);
        let whileWaiting;
        const increase=post(p,buttonIn(drawer.locator('li').filter({hasText:'Second'}),inc));
        try{assert.equal(await captured,200);whileWaiting=await unlocked(drawer)}finally{release()}
        await increase;await idle(p);await p.unroute('**/*',intercept);
        const alerts=await drawer.getByRole('alert').count();const after=await unlocked(drawer);
        const subtotal=asAmounts(await rows());const restored=await total(drawer);
        const pages=await amounts(tab,visit,await rows());
        const stock=(await drawer.getByRole('alert').innerText()).includes(t.Cart.insufficientStock);
        observe('#285/287 stock refusal '+slug,{whileWaiting,after,alerts,stock,subtotal,restored,...pages},!whileWaiting&&!after&&alerts===1&&stock&&subtotal===9999&&restored===money(9999)&&pages.same);
        await context.close();
      }
      {
        const {page:p,context,button,drawer,rows,visit}=await fixture();
        let status=0,committed=0;
        const drop=async route=>{
          if(new URL(route.request().url()).origin!==origin)return route.abort();
          if(!isPost(route.request()))return route.continue();
          if(status)return route.continue();
          const response=await route.fetch({maxRedirects:0});status=response.status();committed=units(await rows());return route.abort('failed');
        };
        await p.route('**/*',drop);
        await Promise.all([p.waitForEvent('requestfailed',{predicate:isPost}),button.click()]);
        await idle(p);await p.unroute('**/*',drop);
        const alerts=await drawer.getByRole('alert').count();
        const announced=alerts===1&&(await drawer.getByRole('alert').innerText()).includes(t.Cart.outcomeUnknown);
        const tab=await context.newPage();
        await close(p);await show(p);
        const state1=await rows(),before=await amounts(tab,visit,state1);
        const onReopen=(await shown(drawer))[0]?.quantity||0,first=await total(drawer);
        observe('#285/287 lost add '+slug,{status,committed,alerts,announced,onReopen,drawer:first,...before},status===200&&committed===1&&announced&&onReopen===1&&first===money(9998)&&before.same&&matches(await shown(drawer),state1));
        await close(p);
        const retry=await post(p,button);await idle(p);
        const state=await rows(),after=units(state),local=(await shown(drawer))[0]?.quantity||0;
        const free=await unlocked(drawer);const dbSum=asAmounts(state);const amount=await total(drawer);
        const pages=await amounts(tab,visit,state);
        observe('#285/287 manual repeat '+slug,{retry,after,local,dbSum,amount,free,...pages},retry===200&&after===2&&after===local&&free&&dbSum===19996&&amount===money(dbSum)&&pages.same&&matches(await shown(drawer),state));
        await context.close();
      }
      if(!capture)continue;
      {
        const {page:p,context,button,drawer,rows,visit}=await fixture();
        assert.equal(await post(p,button),200);await idle(p);await close(p);
        await visit(p,'/checkout');
        const form=p.locator('form').filter({has:p.locator('[name="acceptTerms"]')});
        for(const [field,value] of Object.entries({email:'demo@example.test',fullName:'Demo User',line1:'Calle 7',city:'Nogales',state:'Sonora',postalCode:'84000',country:'MX'}))await form.locator(`input[name="${field}"]`).fill(value);
        for(const field of ['acceptTerms','acceptPrivacy'])await form.locator(`input[name="${field}"]`).check();
        const hosted='https://checkout.example.test/**';
        await p.route(hosted,async route=>{
          const {pathname,search}=new URL(route.request().url());
          await route.fulfill({status:303,headers:{location:origin+pathname+search}});
        },{times:1});
        const [request]=await Promise.all([p.waitForRequest(hosted),form.getByRole('button',{name:t.Checkout.placeOrder}).click()]);
        const {pathname,search}=new URL(request.url());
        assert.equal(search,'?placed=1');assert.ok(pathname.startsWith('/'+locale+'/orders/ORD-'));
        await p.waitForURL(origin+pathname+search);await stream(p);
        await p.locator('main').getByText(pathname.split('/').at(-1),{exact:true}).waitFor();
        assert.equal(units(await rows()),0);
        await visit(p,'/products/penny-'+slug);
        await p.getByTestId('product-custom-options').locator('input').fill('Later');
        assert.equal(await post(p,button),200);await idle(p);
        const before=units(await rows());const localBefore=(await shown(drawer)).length;
        await close(p);
        const response=await p.goto(origin+pathname+search);
        assert.equal(response.status(),200);await stream(p);
        await p.locator('main').getByText(pathname.split('/').at(-1),{exact:true}).waitFor();
        await show(p);
        const after=units(await rows()),localAfter=(await shown(drawer)).length;
        const amount=await total(drawer);const {full}=await amounts(await context.newPage(),visit,await rows());
        observe('#290 authorized placed revisit '+slug,{before,localBefore,after,localAfter,amount,full},before===1&&localBefore===1&&after===1&&localAfter===1&&full===amount);
        await context.close();
      }
    }
    console.log("Completed checks; nonzero means open storefront regressions.");
  } finally {
    if (browser) await browser.close();
    if (server && server.exitCode === null && server.signalCode === null) {
      const end = once(server, "exit");
      server.kill("SIGTERM");
      await Promise.race([end, delay(5000, undefined, { ref: false })]);
      if (server.exitCode === null && server.signalCode === null) {
        server.kill("SIGKILL");
        await end;
      }
    }
    await fixture.close();
    if (directory) fs.rmSync(directory, { recursive: true, force: true });
    console.log("Closed browser and local server; removed test-owned DB and cache.");
  }
}
(async()=>{for(const currency of ["USD","MXN"])await run(currency)})().catch((error) => {
  console.error(
    "Harness error",
    error.name,
    String(error.message)
      .replace(/postgres(ql)?:\/\/[^\s]+/g, "[redacted]")
      .slice(0, 214),
    String(error.stack)
      .split("\n")
      .find((line) => line.includes("drawer.cjs")),
  );
  process.exitCode = 2;
});
```

### Command 12

- **command**: `git hash-object "$W"/{owned,remaining,totals,headless,races,drawer}.cjs`
- **date**: 2026-12-13T19:56:40.943Z
- **exit**: 0

```text
d5093b8009cfa2cbc4b0061be04f462f915a1947
900aeda4a6c84a17de6e8eac66b7d11745eefb36
19473564fec1f8b619df7567dff2d8c209bfcb8f
519fea563b3eb05f0803d6b7788c46ff1fc535d4
1a8e708f470ceabf52bfddb7b21ce8ab3cc7d210
4ec0f7fc915ae46b278aa403784f68b2005b6125
```

### Command 13

- **command**: `git diff --exit-code "$FIRST_TREE" HEAD -- . ":(exclude)tests/e2e" && git diff "$FIRST_TREE" HEAD -- tests/e2e`
- **date**: 2026-12-13T19:56:40.954Z
- **exit**: 0

```text
diff --git a/tests/e2e/checkout-consent.spec.ts b/tests/e2e/checkout-consent.spec.ts
index bb06815..32c8ce7 100644
--- a/tests/e2e/checkout-consent.spec.ts
+++ b/tests/e2e/checkout-consent.spec.ts
@@ -1,15 +1,10 @@
 import { test, expect } from "@playwright/test";
+import { addHoodieToCart } from "./helpers/checkout-cart";

 test("checkout exposes separate consent controls and the API rejects missing consent", async ({
   page,
 }) => {
-  await page.goto("/en/products/minimalist-wool-hoodie");
-  await Promise.all([
-    page.waitForResponse(
-      (response) => response.request().method() === "POST" && response.status() < 400,
-    ),
-    page.locator('button[type="submit"]').first().click(),
-  ]);
+  await addHoodieToCart(page);
   await page.goto("/en/checkout");

   const terms = page.locator('input[name="acceptTerms"]');
diff --git a/tests/e2e/checkout-journey.spec.ts b/tests/e2e/checkout-journey.spec.ts
index d81947e..0342ac8 100644
--- a/tests/e2e/checkout-journey.spec.ts
+++ b/tests/e2e/checkout-journey.spec.ts
@@ -1,17 +1,9 @@
 import { test, expect } from "@playwright/test";
+import { addHoodieToCart } from "./helpers/checkout-cart";

 test.describe("Checkout journey without a configured payment provider", () => {
   test("keeps the buyer's cart when checkout is unavailable", async ({ page }) => {
-    await page.goto("/en/products/minimalist-wool-hoodie", { waitUntil: "domcontentloaded" });
-    await expect(page.locator("h1")).toContainText("Minimalist Wool Hoodie");
-
-    const addToCartButton = page.locator('button[type="submit"]').first();
-    await expect(addToCartButton).toBeVisible();
-    await addToCartButton.click();
-    // A new shopper may first receive the HTTP-only cookie. Wait for the
-    // confirmed line rather than treating any successful POST as an add.
-    await expect(page.getByTestId("cart-drawer")).toContainText("Minimalist Wool Hoodie");
-
+    await addHoodieToCart(page);
     await page.goto("/en/cart", { waitUntil: "domcontentloaded" });
     await expect(page.locator("body")).toContainText("Minimalist Wool Hoodie");

diff --git a/tests/e2e/checkout-payment-states.spec.ts b/tests/e2e/checkout-payment-states.spec.ts
index fbe67aa..860e89b 100644
--- a/tests/e2e/checkout-payment-states.spec.ts
+++ b/tests/e2e/checkout-payment-states.spec.ts
@@ -1,17 +1,5 @@
-import { expect, test, type Page } from "@playwright/test";
-
-async function addHoodieToCart(page: Page) {
-  await page.goto("/en/products/minimalist-wool-hoodie", { waitUntil: "domcontentloaded" });
-  await expect(page.locator("h1")).toContainText("Minimalist Wool Hoodie");
-
-  // Add to cart and wait for the server action before navigating
-  const addToCartButton = page.locator('button[type="submit"]').first();
-  await expect(addToCartButton).toBeVisible();
-  await Promise.all([
-    page.waitForResponse((r) => r.request().method() === "POST" && r.status() < 400),
-    addToCartButton.click(),
-  ]);
-}
+import { test, expect } from "@playwright/test";
+import { addHoodieToCart } from "./helpers/checkout-cart";

 test.describe("Checkout payment states (ISS-105 client half)", () => {
   test("renders payment_failed while checkout remains blocked without a provider", async ({
@@ -40,6 +28,8 @@ test.describe("Checkout payment states (ISS-105 client half)", () => {
   test("ignores payment params outside the allowlist", async ({ page }) => {
     await addHoodieToCart(page);
     await page.goto("/en/checkout?payment=bogus", { waitUntil: "domcontentloaded" });
+    // A redirect to the empty cart must not satisfy the negative assertion.
+    await expect(page.getByTestId("checkout-payment-unavailable")).toBeVisible();
     await expect(page.getByTestId("payment-error")).toHaveCount(0);
   });

diff --git a/tests/e2e/helpers/checkout-cart.ts b/tests/e2e/helpers/checkout-cart.ts
new file mode 100644
index 0000000..4e9ad17
--- /dev/null
+++ b/tests/e2e/helpers/checkout-cart.ts
@@ -0,0 +1,32 @@
+import { expect, type Page } from "@playwright/test";
+import { waitForStreamedContent } from "./streaming";
+
+/** Start the providerless checkout journeys with a real, confirmed cart line.
+ * The first POST for a new shopper may install a cookie, not add a product. */
+export async function addHoodieToCart(page: Page) {
+  await page.goto("/en/products/minimalist-wool-hoodie");
+  await waitForStreamedContent(page);
+  await expect(page.locator("h1")).toHaveCount(1);
+  await expect(page.locator("h1")).toContainText("Minimalist Wool Hoodie");
+  const add = page.getByTestId("add-to-cart-button");
+  await expect(add).toBeVisible();
+  const [response] = await Promise.all([
+    page.waitForResponse((res) => {
+      const request = res.request();
+      return (
+        request.method() === "POST" &&
+        !!request.headers()["next-action"] &&
+        !!request.postData()?.includes("variantId")
+      );
+    }),
+    add.click(),
+  ]);
+  expect(response.status()).toBe(200);
+  const drawer = page.getByTestId("cart-drawer");
+  const line = drawer.locator("[data-cart-line]");
+  await expect(line).toBeVisible();
+  await expect(line).toContainText("Minimalist Wool Hoodie");
+  await expect(line).toHaveAttribute("data-quantity", "1");
+  await expect(drawer).toHaveAttribute("aria-busy", "false");
+  await expect(drawer.getByRole("alert")).toHaveCount(0);
+}
```
