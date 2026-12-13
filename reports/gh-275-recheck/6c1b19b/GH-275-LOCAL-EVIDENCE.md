# command: git rev-parse HEAD && git status --porcelain && grep -C 2 "isolate: false" vitest.config.ts 2>&1 && npx vitest run tests/unit/product-create-action.test.ts tests/integration/dashboard-sprint0.test.ts tests/integration/product-image-contract.test.ts --sequence.shuffle.files --sequence.seed=2 2>&1 && npx vitest run tests/unit/product-create-action.test.ts tests/integration/dashboard-sprint0.test.ts tests/integration/product-image-contract.test.ts --sequence.shuffle.files --sequence.seed=3 2>&1
# revision: 6c1b19b (+1 dirty)
# runner: sandbox
# date: 2026-12-13T11:11:51.885Z
# exit: 0

# GH-275 — LOCAL-EVIDENCE

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD && git status --porcelain && grep -C 2 "isolate: false" vitest.config.ts 2>&1`
- **date**: 2026-12-13T11:11:51.885Z
- **exit**: 0

```text
6c1b19bc8830ec72c469e088100d0bf33a62fc8c
?? docs/planning/issues/GH-275-shared-storefront.md
    poolOptions: {
      forks: {
        isolate: false,
      },
    },
    // `next/cache` needs a request store that does not exist here; one
    // deterministic double for every file keeps the settings cache honest under
    // `isolate: false`. See tests/helpers/next-cache-setup.ts.
    setupFiles: ["./tests/helpers/next-cache-setup.ts"],
    // Audit G-T01: coverage floors, ratcheted up as Sprint 0/1 issues land.
```

### Command 2

- **command**: `npx vitest run tests/unit/product-create-action.test.ts tests/integration/dashboard-sprint0.test.ts tests/integration/product-image-contract.test.ts --sequence.shuffle.files --sequence.seed=2 2>&1`
- **date**: 2026-12-13T11:11:56.584Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com
      Running tests with seed "2"

 ✓ tests/integration/product-image-contract.test.ts (22 tests) 1665ms
 ✓ tests/integration/dashboard-sprint0.test.ts (8 tests) 56ms
 ✓ tests/unit/product-create-action.test.ts (19 tests) 11ms

 Test Files  3 passed (3)
      Tests  49 passed (49)
   Start at  11:11:52
   Duration  4.00s (transform 770ms, setup 25ms, collect 1.83s, tests 1.73s, environment 0ms, prepare 79ms)
```

### Command 3

- **command**: `npx vitest run tests/unit/product-create-action.test.ts tests/integration/dashboard-sprint0.test.ts tests/integration/product-image-contract.test.ts --sequence.shuffle.files --sequence.seed=3 2>&1`
- **date**: 2026-12-13T11:12:01.221Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com
      Running tests with seed "3"

 ✓ tests/unit/product-create-action.test.ts (19 tests) 22ms
 ✓ tests/integration/product-image-contract.test.ts (22 tests) 1673ms
 ✓ tests/integration/dashboard-sprint0.test.ts (8 tests) 65ms

 Test Files  3 passed (3)
      Tests  49 passed (49)
   Start at  11:11:57
   Duration  3.94s (transform 788ms, setup 25ms, collect 1.76s, tests 1.76s, environment 0ms, prepare 140ms)
```

## Appended 2026-12-13T11:12:06.545Z

- **command**: `git rev-parse HEAD && git status --porcelain && git diff --name-only fb3e086..HEAD && git diff --exit-code fb3e086..HEAD -- src tests/e2e tests/integration tests/helpers scripts .github next.config.ts package.json package-lock.json messages 2>&1`
- **exit**: 0

```text
6c1b19bc8830ec72c469e088100d0bf33a62fc8c
?? docs/planning/issues/GH-275-shared-storefront.md
docs/domains/catalog-inventory.md
tests/unit/product-create-action.test.ts
```

## Appended 2026-12-13T11:12:06.545Z

- **command**: `npx vitest run tests/unit/product-create-action.test.ts tests/integration/dashboard-sprint0.test.ts tests/integration/product-image-contract.test.ts --reporter verbose 2>&1`
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > lower UUIDs: upload, gallery, API, PDP metadata and private bytes agree 144ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > upper UUIDs: upload, gallery, API, PDP metadata and private bytes agree 56ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > mixed UUIDs: upload, gallery, API, PDP metadata and private bytes agree 54ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > compares UUIDs, not object keys: reads and detaches the exact legacy object and compacts 42ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > rejects a wrong pair and a matching row with another product's key without object access or writes 28ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > a private object is not read for an archived product, but an admin can still detach it 37ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > preserves external redirects and detach, while denying archived public reads 15ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > checks authorization before validating UUIDs; malformed paths never reach storage 24ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > admin create compacts omitted ranks in input order 17ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > import create compacts omitted ranks in input order 29ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > orders legacy ties by UUID for gallery, PDP and metadata before an append compacts them 44ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > patch persists dense stable positions without a later append 49ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > import persists dense stable positions without a later append 57ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > a replacement queued behind an upload is compact even when it commits last 85ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > checks the cap when import commits before an upload 130ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes same-case uploads at nine: one 201, one 422, positions 0–9 121ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case uploads at nine: one 201, one 422, positions 0–9 119ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case removal then append, with no gap or duplicate 131ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an append follows the normalized positions of a tied and sparse replacement 129ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > checks the cap after a mixed-case PATCH replaces the gallery 127ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > never switches galleries if a slug is reassigned while import waits for its lock 67ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an earlier mixed-case upload makes the import preview stale under the shared lock 122ms
 ✓ tests/integration/dashboard-sprint0.test.ts > ISS-170 C-01: dashboard inventory adjust > adjusts when the form submits the field name the dashboard renders 4ms
 ✓ tests/integration/dashboard-sprint0.test.ts > ISS-170 C-01: dashboard inventory adjust > rejects a downward adjustment below zero instead of clamping 3ms
 ✓ tests/integration/dashboard-sprint0.test.ts > ISS-170 C-01: dashboard inventory adjust > redirects instead of throwing when the adjustment is not a number 1ms
 ✓ tests/integration/dashboard-sprint0.test.ts > ISS-170 C-01: dashboard inventory adjust > sends an unauthenticated caller to login instead of a 500 0ms
 ✓ tests/integration/dashboard-sprint0.test.ts > ISS-170 C-02a: dashboard product creation produces sellable stock > creates a product whose stock can actually be carted 32ms
 ✓ tests/integration/dashboard-sprint0.test.ts > ISS-170 C-02a: dashboard product creation produces sellable stock > redirects on a duplicate slug instead of leaking a 500 3ms
 ✓ tests/integration/dashboard-sprint0.test.ts > ISS-170 C-02a: dashboard product creation produces sellable stock > rejects a non-numeric price rather than writing NaN 3ms
 ✓ tests/integration/dashboard-sprint0.test.ts > ISS-170 DSH-AC-05: extended create fields > persists category, type, attributes, metadata, images and options from the submitted form 17ms
 ✓ tests/unit/product-create-action.test.ts > ISS-170 create product action > sends all extended fields through schema validation to the service 3ms
 ✓ tests/unit/product-create-action.test.ts > ISS-170 create product action > passes dense positions in stable rank order, including the legacy productImages field 1ms
 ✓ tests/unit/product-create-action.test.ts > ISS-170 create product action > preserves defaults for old clients 1ms
 ✓ tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid productAttributes without writing 1ms
 ✓ tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid productAttributes without writing 0ms
 ✓ tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid metadata without writing 0ms
 ✓ tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid images without writing 0ms
 ✓ tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid images without writing 0ms
 ✓ tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid images without writing 0ms
 ✓ tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid images without writing 0ms
 ✓ tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid options without writing 0ms
 ✓ tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid categoryId without writing 0ms
 ✓ tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid productType without writing 0ms
 ✓ tests/unit/product-create-action.test.ts > ISS-170 create product action > denies callers without catalog:manage 0ms
 ✓ tests/unit/product-create-action.test.ts > ISS-170 create product action > denies callers without catalog:manage 0ms
 ✓ tests/unit/product-create-action.test.ts > ISS-170 create product action > retains the duplicate redirect 0ms
 ✓ tests/unit/product-create-action.test.ts > ISS-117 update product action error classification > maps a typed unique violation (unwrapped from a cause) to slug_taken 1ms
 ✓ tests/unit/product-create-action.test.ts > ISS-117 update product action error classification > does not classify an unexpected error by its message text 0ms
 ✓ tests/unit/product-create-action.test.ts > ISS-117 update product action error classification > redirects to the saved state on success 0ms

 Test Files  3 passed (3)
      Tests  49 passed (49)
   Start at  11:12:02
   Duration  4.08s (transform 842ms, setup 29ms, collect 1.93s, tests 1.74s, environment 0ms, prepare 170ms)
```

## Appended 2026-12-13T11:12:06.545Z

- **command**: `node_modules/.bin/prettier --check tests/unit/product-create-action.test.ts 2>&1`
- **exit**: 0

```text
Checking formatting...
All matched files use Prettier code style!
```
