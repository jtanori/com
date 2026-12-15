# command: git rev-parse HEAD && git status --porcelain && git diff --check origin/main...HEAD 2>&1 && node -v && npm -v && npx playwright --version && cat "$W/review-all-e2e.json" && node_modules/.bin/tsc -p "$W/review-all-e2e.json" --noEmit 2>&1 && npm run audit:settings 2>&1 && npx vitest run tests/unit/{verify,upgrade-cache-invalidation,locale-profiles,storefront-smoke,smoke,deploy-*,headless-cors,openapi-spec,release-audit-checks,incident-drill,push-env}.test.ts 2>&1 && npx vitest run tests/integration/{settings-configuration,product-image-contract,product-image-cleanup,checkout-retirement,locale-payment-urls}.test.ts --reporter verbose 2>&1 && npx vitest run tests/integration/{catalog-import,catalog-titles,catalog-storefront,inventory,inventory-stock-safety,jobs,booking-engine,checkout-consent,legal-release}.test.ts 2>&1 && node --conditions=react-server --require tsx/cjs "$W/category.cjs" 2>&1 && npx playwright test tests/e2e/{admin-settings-concurrency,admin-configuration,product-image-identity,catalog-promotions,checkout-retirement}.spec.ts --retries=0 2>&1
# revision: fb3e086 (+1 dirty)
# runner: sandbox
# date: 2026-12-13T11:00:56.842Z
# exit: 0

# GH-275 — LOCAL-EVIDENCE

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD && git status --porcelain && git diff --check origin/main...HEAD 2>&1`
- **date**: 2026-12-13T11:00:56.842Z
- **exit**: 0

```text
fb3e086232d7159e4037880fdf7b34ac60c36ed9
?? docs/planning/issues/GH-275-shared-storefront.md
```

### Command 2

- **command**: `node -v && npm -v && npx playwright --version && cat "$W/review-all-e2e.json" && node_modules/.bin/tsc -p "$W/review-all-e2e.json" --noEmit 2>&1`
- **date**: 2026-12-13T11:01:06.472Z
- **exit**: 0

```text
v22.22.3
10.9.8
Version 1.65.2
{
  "extends": "/home/user/com/tsconfig.json",
  "compilerOptions": {
    "incremental": false
  },
  "include": [
    "/home/user/com/next-env.d.ts",
    "/home/user/com/tests/e2e/admin-ops.spec.ts",
    "/home/user/com/tests/e2e/admin-settings-concurrency.spec.ts",
    "/home/user/com/tests/e2e/card-contrast.spec.ts",
    "/home/user/com/tests/e2e/catalog-promotions.spec.ts",
    "/home/user/com/tests/e2e/checkout-country.spec.ts",
    "/home/user/com/tests/e2e/checkout-retirement.spec.ts",
    "/home/user/com/tests/e2e/contact-admin.spec.ts",
    "/home/user/com/tests/e2e/helpers/contact-visitor.ts",
    "/home/user/com/tests/e2e/iss-202-forms.spec.ts",
    "/home/user/com/tests/e2e/locale-profiles.spec.ts",
    "/home/user/com/tests/e2e/privacy-consent.spec.ts",
    "/home/user/com/tests/e2e/product-image-identity.spec.ts",
    "/home/user/com/tests/e2e/product-media.spec.ts",
    "/home/user/com/tests/e2e/seo-metadata.spec.ts",
    "/home/user/com/tests/e2e/storefront-facts.spec.ts",
    "/home/user/com/tests/e2e/storefront-smoke.spec.ts",
    "/home/user/com/tests/e2e/storefront.spec.ts",
    "/home/user/com/tests/e2e/theme-override.spec.ts"
  ],
  "exclude": [
    "node_modules"
  ]
}
```

### Command 3

- **command**: `npm run audit:settings 2>&1`
- **date**: 2026-12-13T11:01:07.042Z
- **exit**: 0

```text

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

### Command 4

- **command**: `npx vitest run tests/unit/{verify,upgrade-cache-invalidation,locale-profiles,storefront-smoke,smoke,deploy-*,headless-cors,openapi-spec,release-audit-checks,incident-drill,push-env}.test.ts 2>&1`
- **date**: 2026-12-13T11:01:10.869Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

stderr | tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > checks the returned marker es-MX:never before promotion and persists the verified candidate
[release:vercel] autoAssignCustomDomains is enabled; verify Vercel production-branch auto-deploy behavior before the next production push. This workflow does not change the project setting.

 ✓ tests/unit/storefront-smoke.test.ts (65 tests) 387ms
 ✓ tests/unit/locale-profiles.test.ts (25 tests) 367ms
 ✓ tests/unit/verify.test.ts (14 tests) 375ms
 ✓ tests/unit/push-env.test.ts (42 tests) 16ms
 ✓ tests/unit/deploy-vercel.test.ts (34 tests) 18ms
 ✓ tests/unit/release-audit-checks.test.ts (38 tests) 15ms
 ✓ tests/unit/headless-cors.test.ts (9 tests) 9ms
 ✓ tests/unit/deploy-iss159.test.ts (22 tests) 8ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts (9 tests) 10ms
 ✓ tests/unit/openapi-spec.test.ts (12 tests) 6ms
 ✓ tests/unit/deploy-rollback-policy.test.ts (12 tests) 3ms
 ✓ tests/unit/incident-drill.test.ts (14 tests) 5ms
 ✓ tests/unit/deploy-preflight.test.ts (18 tests) 3ms
 ✓ tests/unit/smoke.test.ts (21 tests) 3ms
 ✓ tests/unit/deploy-ci-assert.test.ts (6 tests) 1ms
 ✓ tests/unit/deploy-state.test.ts (4 tests) 1ms
 ✓ tests/unit/deploy-evidence.test.ts (4 tests) 1ms

 Test Files  17 passed (17)
      Tests  349 passed (349)
   Start at  11:01:07
   Duration  3.12s (transform 732ms, setup 38ms, collect 1.34s, tests 1.23s, environment 1ms, prepare 83ms)
```

### Command 5

- **command**: `npx vitest run tests/integration/{settings-configuration,product-image-contract,product-image-cleanup,checkout-retirement,locale-payment-urls}.test.ts --reporter verbose 2>&1`
- **date**: 2026-12-13T11:01:19.273Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/checkout-retirement.test.ts > rejects an inactive selection before payment (mixed cart: false); removal works 541ms
 ✓ tests/integration/checkout-retirement.test.ts > rejects an inactive selection before payment (mixed cart: true); removal works 79ms
 ✓ tests/integration/checkout-retirement.test.ts > retire after reservation: allow a paid transition, recheck only a fresh attempt 60ms
 ✓ tests/integration/checkout-retirement.test.ts > retire after reservation: allow a cancelled transition, recheck only a fresh attempt 55ms
 ✓ tests/integration/checkout-retirement.test.ts > checks the complete set before reserving even part of it, including missing rows 32ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > retirement commits first 98ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first 148ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > retirement commits first 205ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first 150ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > commitStock waits on the lower UUID first even with descending input 81ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > releaseReservation waits on the lower UUID first even with descending input 82ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > import waits on the lower UUID first even with descending input 91ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > aggregates repeated and case-varied UUIDs, then honors settlement and release after retirement 28ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > lower UUIDs: upload, gallery, API, PDP metadata and private bytes agree 107ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > upper UUIDs: upload, gallery, API, PDP metadata and private bytes agree 92ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > mixed UUIDs: upload, gallery, API, PDP metadata and private bytes agree 61ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > compares UUIDs, not object keys: reads and detaches the exact legacy object and compacts 37ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > rejects a wrong pair and a matching row with another product's key without object access or writes 22ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > a private object is not read for an archived product, but an admin can still detach it 30ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > preserves external redirects and detach, while denying archived public reads 12ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > checks authorization before validating UUIDs; malformed paths never reach storage 19ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > admin create compacts omitted ranks in input order 15ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > import create compacts omitted ranks in input order 24ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > orders legacy ties by UUID for gallery, PDP and metadata before an append compacts them 29ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > patch persists dense stable positions without a later append 40ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > import persists dense stable positions without a later append 48ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > a replacement queued behind an upload is compact even when it commits last 83ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > checks the cap when import commits before an upload 127ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes same-case uploads at nine: one 201, one 422, positions 0–9 119ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case uploads at nine: one 201, one 422, positions 0–9 118ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case removal then append, with no gap or duplicate 124ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an append follows the normalized positions of a tied and sparse replacement 128ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > checks the cap after a mixed-case PATCH replaces the gallery 119ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > never switches galleries if a slug is reassigned while import waits for its lock 64ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an earlier mixed-case upload makes the import preview stale under the shared lock 124ms
 ✓ tests/integration/locale-payment-urls.test.ts > en,es-MX/always, API en: checkout redirects, verification mail and both compliance checks 150ms
 ✓ tests/integration/locale-payment-urls.test.ts > en,es-MX/always, API es-MX: checkout redirects, verification mail and both compliance checks 124ms
 ✓ tests/integration/locale-payment-urls.test.ts > en/always, API es-MX: checkout redirects, verification mail and both compliance checks 125ms
 ✓ tests/integration/locale-payment-urls.test.ts > es-MX/always, API default: checkout redirects, verification mail and both compliance checks 118ms
 ✓ tests/integration/locale-payment-urls.test.ts > en/never, API en: checkout redirects, verification mail and both compliance checks 117ms
 ✓ tests/integration/locale-payment-urls.test.ts > es-MX/never, API es-MX: checkout redirects, verification mail and both compliance checks 124ms
 ✓ tests/integration/product-image-cleanup.test.ts > #275 A10: a deferred SQL failure preserves both the gallery and the exact private object 49ms
 ✓ tests/integration/product-image-cleanup.test.ts > an unavailable store before detach leaves the row and bytes in place 13ms
 ✓ tests/integration/product-image-cleanup.test.ts > a failed post-commit deletion is explicit and the normal worker can finish it 181ms
 ✓ tests/integration/product-image-cleanup.test.ts > never deletes an exact legacy key still used by another gallery row 33ms
 ✓ tests/integration/product-image-cleanup.test.ts > a worker cannot claim an overdue task in the middle of the request's deletion 27ms
 ✓ tests/integration/product-image-cleanup.test.ts > a worker replay rechecks references after reattachment 24ms
 ✓ tests/integration/product-image-cleanup.test.ts > terminally rejects mismatched owners, buckets, external URLs and tasks before deleting 63ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > reads environment values as defaults when nothing is stored 4ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > persists an admin change and makes it win over a contradictory env value 8ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > writes one audit row per changed key with before and after 7ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > does not write an audit row when a value is unchanged 7ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > requires a matching version for every edit, including absence, without materializing no-ops 5ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > distinguishes absence, invalid stored null and an explicit override matching the env 9ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > rejects a stale reset atomically and audits a fresh reset only once 15ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > does not let an unreadable configuration object serve as an edit baseline 6ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > preserves unrelated keys when saving a subset 8ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > rejects an invalid value without writing anything 2ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > rejects an unknown setting key 2ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > refuses a non-admin actor 1ms
 ✓ tests/integration/settings-configuration.test.ts > LLM runtime bridge honours admin overrides (ISS-182) > applies a stored budget over the environment 6ms
 ✓ tests/integration/settings-configuration.test.ts > LLM runtime bridge honours admin overrides (ISS-182) > passes administrator-set model and base URL through to the provider config 6ms
 ✓ tests/integration/settings-configuration.test.ts > LLM runtime bridge honours admin overrides (ISS-182) > never leaks the API key into the synthesized env map from the database 2ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > is off by default with no stored configuration 1ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > is on once an admin enables it and a key is present 6ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > reports missing_provider_key instead of pretending the module works 15ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > allows a local base URL without a key 6ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for http://localhost:11434/v1 without a key 7ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for http://127.0.0.1:11434/v1 without a key 8ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for http://host.docker.internal:11434/v1 without a key 5ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for http://[::1]:11434/v1 without a key 5ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for https://api.openai.com/v1 without a key 5ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for https://localhost.evil.example.com/v1 without a key 5ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > accepts the legacy OPENAI_API_KEY alias for a remote provider 5ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > reports a switched-off module as disabled, never as missing a key 5ms
 ✓ tests/integration/settings-configuration.test.ts > settings concurrency (#275 HIGH-03) > 'missing' row, 'same' keys: serialize writes in independent sessions 74ms
 ✓ tests/integration/settings-configuration.test.ts > settings concurrency (#275 HIGH-03) > 'missing' row, 'disjoint' keys: serialize writes in independent sessions 13ms
 ✓ tests/integration/settings-configuration.test.ts > settings concurrency (#275 HIGH-03) > 'existing' row, 'same' keys: serialize writes in independent sessions 9ms
 ✓ tests/integration/settings-configuration.test.ts > settings concurrency (#275 HIGH-03) > 'existing' row, 'disjoint' keys: serialize writes in independent sessions 9ms

 Test Files  5 passed (5)
      Tests  79 passed (79)
   Start at  11:01:11
   Duration  7.71s (transform 937ms, setup 29ms, collect 1.38s, tests 5.91s, environment 0ms, prepare 83ms)
```

### Command 6

- **command**: `npx vitest run tests/integration/{catalog-import,catalog-titles,catalog-storefront,inventory,inventory-stock-safety,jobs,booking-engine,checkout-consent,legal-release}.test.ts 2>&1`
- **date**: 2026-12-13T11:01:33.086Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/legal-release.test.ts (7 tests) 7915ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > exits zero for demo drafts and one for the same live fixture, with a report  843ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > blocks missing MX fields, placeholders and unreviewed publications, then passes complete reviewed live data  924ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > returns BLOCK for unreachable DB or missing settings instead of inventing demo mode  753ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > release-audit writes the legal BLOCK section and exits nonzero; existing gates still execute  5264ms
 ✓ tests/integration/catalog-storefront.test.ts (33 tests) 993ms
 ✓ tests/integration/checkout-consent.test.ts (22 tests) 1330ms
 ✓ tests/integration/catalog-titles.test.ts (6 tests) 496ms
 ✓ tests/integration/catalog-import.test.ts (16 tests) 280ms
 ✓ tests/integration/booking-engine.test.ts (7 tests) 237ms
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
[db:seed] seeding initial users...

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:seed] seeding categories...

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:seed] seeding products & variants...

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:seed] seeding inventory levels...

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:seed] database seeded successfully

 ✓ tests/integration/inventory-stock-safety.test.ts (1 test) 177ms
 ✓ tests/integration/inventory.test.ts (3 tests) 30ms
 ✓ tests/integration/jobs.test.ts (2 tests) 17ms

 Test Files  9 passed (9)
      Tests  97 passed (97)
   Start at  11:01:19
   Duration  13.11s (transform 867ms, setup 32ms, collect 1.18s, tests 11.47s, environment 0ms, prepare 108ms)
```

### Command 7

- **command**: `node --conditions=react-server --require tsx/cjs "$W/category.cjs" 2>&1`
- **date**: 2026-12-13T11:01:33.703Z
- **exit**: 0

```text
MED-04 {
  path: '/en/catalog?category=books%2Bart',
  featured: [ 'A book' ],
  total: 1,
  firstPageRows: 1,
  named: [ 'A book' ],
  secondPageNames: [],
  ordinaryCatalogCount: 25
}
Closed the isolated catalog fixture.
```

### Command 8

- **command**: `npx playwright test tests/e2e/{admin-settings-concurrency,admin-configuration,product-image-identity,catalog-promotions,checkout-retirement}.spec.ts --retries=0 2>&1`
- **date**: 2026-12-13T11:02:42.301Z
- **exit**: 0

```text

Running 26 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/admin-configuration.spec.ts:20:3 › Admin configuration E2E (ISS-182) › renders the three tiers and shows where each value comes from (1.7s)
  ✓   2 [chromium] › tests/e2e/admin-configuration.spec.ts:44:3 › Admin configuration E2E (ISS-182) › saves a budget change and applies it on the next request (2.5s)
  ✓   3 [chromium] › tests/e2e/admin-configuration.spec.ts:75:3 › Admin configuration E2E (ISS-182) › the module switch follows the stored value, not the environment (2.7s)
  ✓   4 [chromium] › tests/e2e/admin-configuration.spec.ts:111:3 › Admin configuration E2E (ISS-182) › rejects an out-of-range value and does not persist it (1.1s)
  ✓   5 [chromium] › tests/e2e/admin-configuration.spec.ts:123:3 › Admin configuration E2E (ISS-182) › the setup wizard surfaces the seeded configuration for review (1.7s)
  ✓   6 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:51:1 › two tabs submit only intentional edits and keep both changes on the same tier (3.3s)
  ✓   7 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:83:1 › a stale edit cannot overwrite another tab; reload before explicitly restoring defaults (3.1s)
  ✓   8 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:122:1 › a failed editor read never turns defaults into an editable baseline (983ms)
  ✓   9 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:143:1 › an audit failure rolls back the value, preserves the draft and permits one retry (851ms)
  ✓  10 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:167:1 › a session lost after load cannot save the draft (664ms)
  ✓  11 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:224:1 › a lost write acknowledgement asks the operator to reload instead of claiming success or rollback (969ms)
  ✓  12 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:182:1 › a deferred cache failure after commit allows only an authorized refresh (1.6s)
  ✓  13 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (2.1s)
  ✓  14 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › en: follow books-only and matching category links through deactivation and deletion (6.4s)
  ✓  15 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › en: home and footer reach a named result past a page of legacy blanks (1.4s)
  ✓  16 [chromium] › tests/e2e/catalog-promotions.spec.ts:232:3 › en: #275 display variant, real stock and display-only fallback (3.1s)
  ✓  17 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.3s)
  ✓  18 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.2s)
  ✓  19 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › es-MX: home and footer reach a named result past a page of legacy blanks (1.2s)
  ✓  20 [chromium] › tests/e2e/catalog-promotions.spec.ts:232:3 › es-MX: #275 display variant, real stock and display-only fallback (2.9s)
  ✓  21 [chromium] › tests/e2e/checkout-retirement.spec.ts:24:3 › en: retire a variant after opening checkout, remove it and order only the other line (2.1s)
  ✓  22 [chromium] › tests/e2e/checkout-retirement.spec.ts:24:3 › es-MX: retire a variant after opening checkout, remove it and order only the other line (1.4s)
  ✓  23 [chromium] › tests/e2e/product-image-identity.spec.ts:65:1 › a mixed-case upload has one stable URL in the editor, product metadata and JSON-LD (1.8s)
  ✓  24 [chromium] › tests/e2e/product-image-identity.spec.ts:119:3 › en editor distinguishes rollback from committed detach needing cleanup (1.2s)
  ✓  25 [chromium] › tests/e2e/product-image-identity.spec.ts:119:3 › es-MX editor distinguishes rollback from committed detach needing cleanup (1.2s)
  ✓  26 [chromium] › tests/e2e/product-image-identity.spec.ts:183:1 › await a detach receipt once; do not infer success from an unrelated 200 page (900ms)

  26 passed (1.1m)
```

## Appended 2026-12-13T11:05:17.316Z

- **command**: `git rev-parse HEAD && npm run test:e2e:locales 2>&1`
- **exit**: 0

```text
fb3e086232d7159e4037880fdf7b34ac60c36ed9

> commerce-starter@0.1.0 test:e2e:locales
> bash scripts/i18n/e2e-profiles.sh


--> Storefront locales: en, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 62ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 776ms
  Running TypeScript ...
  Finished TypeScript in 4.9s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 129ms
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

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.1s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (663ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:347:5 › en prefixed › keeps admin and account authorization on canonical URLs (2.6s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:428:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (39ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (858ms)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (564ms)

  7 passed (19.8s)

--> Storefront locales: en, prefix: never

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 68ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1000ms
  Running TypeScript ...
  Finished TypeScript in 5.0s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 125ms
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

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › en omitted › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.2s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › en omitted › serves canonical pages, preserves legacy queries and rejects disabled paths (750ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:347:5 › en omitted › keeps admin and account authorization on canonical URLs (2.8s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:428:5 › en omitted › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (161ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (921ms)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (569ms)

  7 passed (21.1s)

--> Storefront locales: es-MX, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 54ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 946ms
  Running TypeScript ...
  Finished TypeScript in 4.8s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 130ms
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

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.7s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (646ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:347:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (2.7s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:428:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (42ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (891ms)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (529ms)

  7 passed (20.5s)

--> Storefront locales: es-MX, prefix: never

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 51ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 926ms
  Running TypeScript ...
  Finished TypeScript in 4.7s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 159ms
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

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › es-MX omitted › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.3s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › es-MX omitted › serves canonical pages, preserves legacy queries and rejects disabled paths (829ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:347:5 › es-MX omitted › keeps admin and account authorization on canonical URLs (2.6s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:428:5 › es-MX omitted › sends the chosen language and a working canonical opt-out link via local Mailpit (1.2s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (52ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (850ms)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (549ms)

  7 passed (20.4s)

--> Storefront locales: en,es-MX, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 67ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 949ms
  Running TypeScript ...
  Finished TypeScript in 5.0s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 129ms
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

  ✓   1 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (5.0s)
  ✓   2 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (366ms)
  ✓   3 [chromium] › tests/e2e/locale-profiles.spec.ts:347:5 › en prefixed › keeps admin and account authorization on canonical URLs (3.4s)
  ✓   4 [chromium] › tests/e2e/locale-profiles.spec.ts:428:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.3s)
  ✓   5 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.0s)
  ✓   6 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (313ms)
  ✓   7 [chromium] › tests/e2e/locale-profiles.spec.ts:347:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (2.5s)
  ✓   8 [chromium] › tests/e2e/locale-profiles.spec.ts:428:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.2s)
  ✓   9 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (162ms)
  ✓  10 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (1.1s)
  ✓  11 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (492ms)

  11 passed (30.4s)
```

## Appended 2026-12-13T11:05:40.907Z

- **command**: `git rev-parse HEAD && bash "$W/rehearse" 2>&1`
- **exit**: 0

```text
fb3e086232d7159e4037880fdf7b34ac60c36ed9
Building earlier profile: es-MX:never

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 54ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1182ms
  Running TypeScript ...
  Finished TypeScript in 5.2s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 134ms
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

Building replacement profile: en,es-MX:always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 57ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1020ms
  Running TypeScript ...
  Finished TypeScript in 5.6s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 122ms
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

LOCAL rehearsal only: two production builds, plus maintenance, migrated disposable PostgreSQL; simulated control plane, no public DNS/TLS or delivery-fence change.
Source revision: fb3e086232d7159e4037880fdf7b34ac60c36ed9
Compiled profile precondition, local app: dpl_earlier_spanish expected: en,es-MX:always
Mismatched declaration/build quarantined before simulated promotion.
Compiled profile precondition, local app: dpl_later_starter expected: en,es-MX:always
[release:vercel] autoAssignCustomDomains is enabled; verify Vercel production-branch auto-deploy behavior before the next production push. This workflow does not change the project setting.
[release:vercel] promoted and verified dpl_later_starter (fb3e086232d7159e4037880fdf7b34ac60c36ed9) serving shop.example.com https://later-test-build.vercel.app
[PASS] deployment-target-before-smoke: dpl_later_starter (fb3e086232d7159e4037880fdf7b34ac60c36ed9) owns configured aliases
[PASS] storefront-profile: en,es-MX:always (verified deployment)
[PASS] compiled-storefront: expected en,es-MX:always
[PASS] health: status 200; final host shop.example.com
[PASS] ready: status 200, database ok; final host shop.example.com
[PASS] page:/en: status 200 (expected 200)
[PASS] page:/en/privacy: status 200 (expected 200)
[PASS] page:/en/terms: status 200 (expected 200)
[PASS] page:/en/cookies: status 200 (expected 200)
[PASS] page:/en/shipping: status 200 (expected 200)
[PASS] page:/en/refunds: status 200 (expected 200)
[PASS] page:/en/accessibility: status 200 (expected 200)
[PASS] page:/es-MX: status 200 (expected 200)
[PASS] page:/es-MX/privacy: status 200 (expected 200)
[PASS] page:/es-MX/terms: status 200 (expected 200)
[PASS] page:/es-MX/cookies: status 200 (expected 200)
[PASS] page:/es-MX/shipping: status 200 (expected 200)
[PASS] page:/es-MX/refunds: status 200 (expected 200)
[PASS] page:/es-MX/accessibility: status 200 (expected 200)
[PASS] admin-redirect: status 307; expected 307 from /en/admin to /en/login on the same verified HTTPS origin
[PASS] admin-login: status 200 (expected 200)
[PASS] cron:GET: status 401; final host shop.example.com
[PASS] cron:POST: status 401; final host shop.example.com
[PASS] production-host: final host shop.example.com
[PASS] header:strict-transport-security: present
[PASS] header:x-content-type-options: present
[PASS] header:referrer-policy: present
[PASS] header:content-security-policy: present
[PASS] migration-count: 23/23 applied
[PASS] deployment-target-after-smoke: dpl_later_starter (fb3e086232d7159e4037880fdf7b34ac60c36ed9) remained active
[release:smoke] passed
CHECK dpl_later_starter passed: 30 checks; 21 local HTTP requests
Compiled profile precondition, local app: dpl_earlier_spanish expected: es-MX:never
Simulated rollback: dpl_later_starter -> dpl_earlier_spanish same SHA; runner still configured with en,es-MX:always
[PASS] deployment-target-before-smoke: dpl_earlier_spanish (fb3e086232d7159e4037880fdf7b34ac60c36ed9) owns configured aliases
[PASS] storefront-profile: es-MX:never (verified deployment)
[PASS] compiled-storefront: expected es-MX:never
[PASS] health: status 200; final host shop.example.com
[PASS] ready: status 200, database ok; final host shop.example.com
[PASS] page:/: status 200 (expected 200)
[PASS] alias:/es-MX: status 308; expected 308 to /
[PASS] disabled:/en: status 404 (expected 404, no redirect)
[PASS] page:/privacy: status 200 (expected 200)
[PASS] alias:/es-MX/privacy: status 308; expected 308 to /privacy
[PASS] disabled:/en/privacy: status 404 (expected 404, no redirect)
[PASS] page:/terms: status 200 (expected 200)
[PASS] alias:/es-MX/terms: status 308; expected 308 to /terms
[PASS] disabled:/en/terms: status 404 (expected 404, no redirect)
[PASS] page:/cookies: status 200 (expected 200)
[PASS] alias:/es-MX/cookies: status 308; expected 308 to /cookies
[PASS] disabled:/en/cookies: status 404 (expected 404, no redirect)
[PASS] page:/shipping: status 200 (expected 200)
[PASS] alias:/es-MX/shipping: status 308; expected 308 to /shipping
[PASS] disabled:/en/shipping: status 404 (expected 404, no redirect)
[PASS] page:/refunds: status 200 (expected 200)
[PASS] alias:/es-MX/refunds: status 308; expected 308 to /refunds
[PASS] disabled:/en/refunds: status 404 (expected 404, no redirect)
[PASS] page:/accessibility: status 200 (expected 200)
[PASS] alias:/es-MX/accessibility: status 308; expected 308 to /accessibility
[PASS] disabled:/en/accessibility: status 404 (expected 404, no redirect)
[PASS] page:/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o: status 200 (expected 200)
[PASS] alias:/es-MX/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o: status 308; expected 308 to /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o
[PASS] disabled:/en/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o: status 404 (expected 404, no redirect)
[PASS] alias:/es-MX/admin: status 308; expected 308 to /admin
[PASS] disabled:/en/admin: status 404 (expected 404, no redirect)
[PASS] alias:/es-MX/: status 308; expected 308 to /
[PASS] disabled:/en/: status 404 (expected 404, no redirect)
[PASS] alias:/es-MX/catalog/?q=tv%2Bhd&sort=newest&q=ni%C3%B1o: status 308; expected 308 to /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o
[PASS] disabled:/en/catalog/?q=tv%2Bhd&sort=newest&q=ni%C3%B1o: status 404 (expected 404, no redirect)
[PASS] alias:/es-MX/admin/: status 308; expected 308 to /admin
[PASS] disabled:/en/admin/: status 404 (expected 404, no redirect)
[PASS] admin-redirect: status 307; expected 307 from /admin to /login on the same verified HTTPS origin
[PASS] admin-login: status 200 (expected 200)
[PASS] cron:GET: status 401; final host shop.example.com
[PASS] cron:POST: status 401; final host shop.example.com
[PASS] production-host: final host shop.example.com
[PASS] header:strict-transport-security: present
[PASS] header:x-content-type-options: present
[PASS] header:referrer-policy: present
[PASS] header:content-security-policy: present
[PASS] migration-count: 23/23 applied
[PASS] deployment-target-after-smoke: dpl_earlier_spanish (fb3e086232d7159e4037880fdf7b34ac60c36ed9) remained active
[release:smoke] passed
CHECK dpl_earlier_spanish passed: 48 checks; 40 local HTTP requests
[release:maintenance] storefront=503 ready=200 admin=307 login-redirect=true compiled-profile=true
[PASS] storefront-profile: es-MX:never (configured)
[PASS] compiled-storefront: expected es-MX:never
[PASS] health: status 200; final host shop.example.com
[PASS] ready: status 200, database ok; final host shop.example.com
[PASS] page:/: status 503 (expected 503)
[PASS] alias:/es-MX: status 503; expected 503
[PASS] disabled:/en: status 503 (expected 503, no redirect)
[PASS] page:/privacy: status 503 (expected 503)
[PASS] alias:/es-MX/privacy: status 503; expected 503
[PASS] disabled:/en/privacy: status 503 (expected 503, no redirect)
[PASS] page:/terms: status 503 (expected 503)
[PASS] alias:/es-MX/terms: status 503; expected 503
[PASS] disabled:/en/terms: status 503 (expected 503, no redirect)
[PASS] page:/cookies: status 503 (expected 503)
[PASS] alias:/es-MX/cookies: status 503; expected 503
[PASS] disabled:/en/cookies: status 503 (expected 503, no redirect)
[PASS] page:/shipping: status 503 (expected 503)
[PASS] alias:/es-MX/shipping: status 503; expected 503
[PASS] disabled:/en/shipping: status 503 (expected 503, no redirect)
[PASS] page:/refunds: status 503 (expected 503)
[PASS] alias:/es-MX/refunds: status 503; expected 503
[PASS] disabled:/en/refunds: status 503 (expected 503, no redirect)
[PASS] page:/accessibility: status 503 (expected 503)
[PASS] alias:/es-MX/accessibility: status 503; expected 503
[PASS] disabled:/en/accessibility: status 503 (expected 503, no redirect)
[PASS] page:/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o: status 503 (expected 503)
[PASS] alias:/es-MX/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o: status 503; expected 503
[PASS] disabled:/en/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o: status 503 (expected 503, no redirect)
[PASS] alias:/es-MX/admin: status 308; expected 308 to /admin
[PASS] disabled:/en/admin: status 503 (expected 503, no redirect)
[PASS] alias:/es-MX/: status 503; expected 503
[PASS] disabled:/en/: status 503 (expected 503, no redirect)
[PASS] alias:/es-MX/catalog/?q=tv%2Bhd&sort=newest&q=ni%C3%B1o: status 503; expected 503
[PASS] disabled:/en/catalog/?q=tv%2Bhd&sort=newest&q=ni%C3%B1o: status 503 (expected 503, no redirect)
[PASS] alias:/es-MX/admin/: status 308; expected 308 to /admin
[PASS] disabled:/en/admin/: status 503 (expected 503, no redirect)
[PASS] admin-redirect: status 307; expected 307 from /admin to /login on the same verified HTTPS origin
[PASS] admin-login: status 200 (expected 200)
[PASS] cron:GET: status 503; final host shop.example.com
[PASS] cron:POST: status 503; final host shop.example.com
[PASS] production-host: final host shop.example.com
[PASS] header:strict-transport-security: present
[PASS] header:x-content-type-options: present
[PASS] header:referrer-policy: present
[PASS] header:content-security-policy: present
[PASS] migration-count: 23/23 applied
[release:smoke] passed
CHECK contract passed: 46 checks; 42 local HTTP requests
Closed local apps and removed test-owned database.
```

## Appended 2026-12-13T11:05:53.562Z

- **command**: `git rev-parse HEAD && node --require tsx/cjs "$W/query.cjs" 2>&1`
- **exit**: 0

```text
fb3e086232d7159e4037880fdf7b34ac60c36ed9
compiled es-MX:never runtime es-MX:never
GET /es-MX/catalog 308 target /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2
HEAD /es-MX/catalog 308 target /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2
GET /es-MX/catalog/ 308 target /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2
HEAD /es-MX/catalog/ 308 target /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2
compiled es-MX:never runtime en:always
GET /es-MX/catalog 308 target /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2
HEAD /es-MX/catalog 308 target /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2
GET /es-MX/catalog/ 308 target /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2
HEAD /es-MX/catalog/ 308 target /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2
compiled es-MX:never runtime en,es-MX:always
GET /es-MX/catalog 308 target /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2
HEAD /es-MX/catalog 308 target /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2
GET /es-MX/catalog/ 308 target /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2
HEAD /es-MX/catalog/ 308 target /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2
Failed exact redirects: 0
```

## Appended 2026-12-13T11:05:53.562Z

- **command**: `sha256sum "$W/rehearse" "$W/rehearse.cjs" "$W/query.cjs" "$W/category.cjs" "$W/controls.py" 2>&1`
- **exit**: 0

```text
559a26d2d2c87e125a4cdcf97c9331a9012b73bdd2b9f10e04dbc734773e13f7  /tmp/gh275-after-review.yUTuH3B0/rehearse
6219db6972e7e403170750002de445377e38724c3f65d322e30effa356e11898  /tmp/gh275-after-review.yUTuH3B0/rehearse.cjs
24927a50a474a54d7417eff9152f347ab8b0ca1f302025c295fa704bf923657c  /tmp/gh275-after-review.yUTuH3B0/query.cjs
482135f209b771693aab742d30b36e1ddec5c7c64cadfd609024bf27dcdf0486  /tmp/gh275-after-review.yUTuH3B0/category.cjs
77cb470ff2ead4a6ae3592e817323e6d877d7e005720fe94adde451f01c20c16  /tmp/gh275-after-review.yUTuH3B0/controls.py
```
