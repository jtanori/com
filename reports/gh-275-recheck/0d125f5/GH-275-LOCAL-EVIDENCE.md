# command: git rev-parse HEAD && git status --porcelain && git diff --name-only fb3e086..HEAD && git diff --exit-code fb3e086..HEAD -- src tests/e2e tests/integration tests/helpers scripts .github next.config.ts package.json package-lock.json messages 2>&1 && npx vitest run tests/unit/product-create-action.test.ts tests/integration/dashboard-sprint0.test.ts tests/integration/product-image-contract.test.ts --reporter verbose 2>&1 && node_modules/.bin/prettier --check tests/unit/product-create-action.test.ts 2>&1
# revision: 0d125f5 (+1 dirty)
# runner: sandbox
# date: 2026-12-13T11:09:15.347Z
# exit: 1

# GH-275 — LOCAL-EVIDENCE

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD && git status --porcelain && git diff --name-only fb3e086..HEAD && git diff --exit-code fb3e086..HEAD -- src tests/e2e tests/integration tests/helpers scripts .github next.config.ts package.json package-lock.json messages 2>&1`
- **date**: 2026-12-13T11:09:15.347Z
- **exit**: 0

```text
0d125f5a769c88afff5632688f640a1ef7b4befb
?? docs/planning/issues/GH-275-shared-storefront.md
docs/domains/catalog-inventory.md
tests/unit/product-create-action.test.ts
```

### Command 2

- **command**: `npx vitest run tests/unit/product-create-action.test.ts tests/integration/dashboard-sprint0.test.ts tests/integration/product-image-contract.test.ts --reporter verbose 2>&1`
- **date**: 2026-12-13T11:09:19.939Z
- **exit**: 1

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > lower UUIDs: upload, gallery, API, PDP metadata and private bytes agree 138ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > upper UUIDs: upload, gallery, API, PDP metadata and private bytes agree 58ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > mixed UUIDs: upload, gallery, API, PDP metadata and private bytes agree 51ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > compares UUIDs, not object keys: reads and detaches the exact legacy object and compacts 35ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > rejects a wrong pair and a matching row with another product's key without object access or writes 27ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > a private object is not read for an archived product, but an admin can still detach it 33ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > preserves external redirects and detach, while denying archived public reads 15ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > checks authorization before validating UUIDs; malformed paths never reach storage 22ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > admin create compacts omitted ranks in input order 16ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > import create compacts omitted ranks in input order 29ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > orders legacy ties by UUID for gallery, PDP and metadata before an append compacts them 32ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > patch persists dense stable positions without a later append 36ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > import persists dense stable positions without a later append 53ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > a replacement queued behind an upload is compact even when it commits last 90ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > checks the cap when import commits before an upload 134ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes same-case uploads at nine: one 201, one 422, positions 0–9 122ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case uploads at nine: one 201, one 422, positions 0–9 125ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case removal then append, with no gap or duplicate 133ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an append follows the normalized positions of a tied and sparse replacement 139ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > checks the cap after a mixed-case PATCH replaces the gallery 127ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > never switches galleries if a slug is reassigned while import waits for its lock 67ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an earlier mixed-case upload makes the import preview stale under the shared lock 128ms
 ✓ tests/integration/dashboard-sprint0.test.ts > ISS-170 C-01: dashboard inventory adjust > adjusts when the form submits the field name the dashboard renders 3ms
 ✓ tests/integration/dashboard-sprint0.test.ts > ISS-170 C-01: dashboard inventory adjust > rejects a downward adjustment below zero instead of clamping 3ms
 ✓ tests/integration/dashboard-sprint0.test.ts > ISS-170 C-01: dashboard inventory adjust > redirects instead of throwing when the adjustment is not a number 1ms
 ✓ tests/integration/dashboard-sprint0.test.ts > ISS-170 C-01: dashboard inventory adjust > sends an unauthenticated caller to login instead of a 500 0ms
 ✓ tests/integration/dashboard-sprint0.test.ts > ISS-170 C-02a: dashboard product creation produces sellable stock > creates a product whose stock can actually be carted 30ms
 ✓ tests/integration/dashboard-sprint0.test.ts > ISS-170 C-02a: dashboard product creation produces sellable stock > redirects on a duplicate slug instead of leaking a 500 3ms
 ✓ tests/integration/dashboard-sprint0.test.ts > ISS-170 C-02a: dashboard product creation produces sellable stock > rejects a non-numeric price rather than writing NaN 2ms
 ✓ tests/integration/dashboard-sprint0.test.ts > ISS-170 DSH-AC-05: extended create fields > persists category, type, attributes, metadata, images and options from the submitted form 14ms
 × tests/unit/product-create-action.test.ts > ISS-170 create product action > sends all extended fields through schema validation to the service 5ms
   → expected [Function] to throw error including 'REDIRECT:/en/admin/products/created-i…' but got 'NEXT_REDIRECT:/en/login'
 × tests/unit/product-create-action.test.ts > ISS-170 create product action > passes dense positions in stable rank order, including the legacy productImages field 1ms
   → expected [Function] to throw error including 'REDIRECT:/en/admin/products/created-i…' but got 'NEXT_REDIRECT:/en/login'
 × tests/unit/product-create-action.test.ts > ISS-170 create product action > preserves defaults for old clients 0ms
   → Cannot read properties of undefined (reading '0')
 × tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid productAttributes without writing 1ms
   → expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'
 × tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid productAttributes without writing 1ms
   → expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'
 × tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid metadata without writing 1ms
   → expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'
 × tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid images without writing 1ms
   → expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'
 × tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid images without writing 1ms
   → expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'
 × tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid images without writing 2ms
   → expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'
 × tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid images without writing 1ms
   → expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'
 × tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid options without writing 1ms
   → expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'
 × tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid categoryId without writing 1ms
   → expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'
 × tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid productType without writing 0ms
   → expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'
 ✓ tests/unit/product-create-action.test.ts > ISS-170 create product action > denies callers without catalog:manage 0ms
 ✓ tests/unit/product-create-action.test.ts > ISS-170 create product action > denies callers without catalog:manage 0ms
 × tests/unit/product-create-action.test.ts > ISS-170 create product action > retains the duplicate redirect 1ms
   → expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'
 × tests/unit/product-create-action.test.ts > ISS-117 update product action error classification > maps a typed unique violation (unwrapped from a cause) to slug_taken 1ms
   → expected [Function] to throw error including 'REDIRECT:/en/admin/products/22222222-…' but got 'Forbidden: catalog:manage required'
 × tests/unit/product-create-action.test.ts > ISS-117 update product action error classification > does not classify an unexpected error by its message text 3ms
   → expected [Function] to throw error including 'REDIRECT:/en/admin/products/22222222-…' but got 'Forbidden: catalog:manage required'
 × tests/unit/product-create-action.test.ts > ISS-117 update product action error classification > redirects to the saved state on success 1ms
   → expected [Function] to throw error including 'REDIRECT:/en/admin/products/22222222-…' but got 'Forbidden: catalog:manage required'

⎯⎯⎯⎯⎯⎯ Failed Tests 17 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > sends all extended fields through schema validation to the service
AssertionError: expected [Function] to throw error including 'REDIRECT:/en/admin/products/created-i…' but got 'NEXT_REDIRECT:/en/login'

Expected: "REDIRECT:/en/admin/products/created-id/edit?success=created"
Received: "NEXT_REDIRECT:/en/login"

 ❯ tests/unit/product-create-action.test.ts:43:5
     41|   it("sends all extended fields through schema validation to the servi…
     42|     const categoryId = "11111111-1111-4111-8111-111111111111";
     43|     await expect(
       |     ^
     44|       createProductAction(
     45|         form({

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/17]⎯

 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > passes dense positions in stable rank order, including the legacy productImages field
AssertionError: expected [Function] to throw error including 'REDIRECT:/en/admin/products/created-i…' but got 'NEXT_REDIRECT:/en/login'

Expected: "REDIRECT:/en/admin/products/created-id/edit?success=created"
Received: "NEXT_REDIRECT:/en/login"

 ❯ tests/unit/product-create-action.test.ts:88:5
     86|     const second = { url: "https://example.com/second.jpg", altText: "…
     87|     const back = { url: "https://example.com/back.jpg", altText: "Back…
     88|     await expect(
       |     ^
     89|       createProductAction(form({ productImages: JSON.stringify([back, …
     90|     ).rejects.toThrow("REDIRECT:/en/admin/products/created-id/edit?suc…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/17]⎯

 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > preserves defaults for old clients
TypeError: Cannot read properties of undefined (reading '0')
 ❯ tests/unit/product-create-action.test.ts:101:37
     99|   it("preserves defaults for old clients", async () => {
    100|     await expect(createProductAction(form())).rejects.toThrow("REDIREC…
    101|     expect(mocks.create.mock.calls[0]![0]).toMatchObject({
       |                                     ^
    102|       productType: "physical",
    103|       attributes: {},

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/17]⎯

 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid productAttributes without writing
 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid productAttributes without writing
 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid metadata without writing
 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid images without writing
 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid images without writing
 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid images without writing
 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid images without writing
 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid options without writing
 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid categoryId without writing
 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid productType without writing
AssertionError: expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'

Expected: "REDIRECT:/en/admin/products/new?error=invalid_input"
Received: "NEXT_REDIRECT:/en/login"

 ❯ tests/unit/product-create-action.test.ts:126:5
    124|     ["productType", "unknown"],
    125|   ])("rejects invalid %s without writing", async (key, value) => {
    126|     await expect(createProductAction(form({ [key]: value }))).rejects.…
       |     ^
    127|       "REDIRECT:/en/admin/products/new?error=invalid_input",
    128|     );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/17]⎯

 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > retains the duplicate redirect
AssertionError: expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'

Expected: "REDIRECT:/en/admin/products/new?error=duplicate_slug"
Received: "NEXT_REDIRECT:/en/login"

 ❯ tests/unit/product-create-action.test.ts:143:5
    141|   it("retains the duplicate redirect", async () => {
    142|     mocks.create.mockRejectedValue({ cause: { code: "23505" } });
    143|     await expect(createProductAction(form())).rejects.toThrow(
       |     ^
    144|       "REDIRECT:/en/admin/products/new?error=duplicate_slug",
    145|     );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/17]⎯

 FAIL  tests/unit/product-create-action.test.ts > ISS-117 update product action error classification > maps a typed unique violation (unwrapped from a cause) to slug_taken
AssertionError: expected [Function] to throw error including 'REDIRECT:/en/admin/products/22222222-…' but got 'Forbidden: catalog:manage required'

Expected: "REDIRECT:/en/admin/products/22222222-2222-4222-8222-222222222222/edit?error=slug_taken"
Received: "Forbidden: catalog:manage required"

 ❯ tests/unit/product-create-action.test.ts:171:5
    169|   it("maps a typed unique violation (unwrapped from a cause) to slug_t…
    170|     mocks.update.mockRejectedValue({ cause: { code: "23505" } });
    171|     await expect(updateProductAction(updateForm())).rejects.toThrow(`$…
       |     ^
    172|   });
    173|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/17]⎯

 FAIL  tests/unit/product-create-action.test.ts > ISS-117 update product action error classification > does not classify an unexpected error by its message text
AssertionError: expected [Function] to throw error including 'REDIRECT:/en/admin/products/22222222-…' but got 'Forbidden: catalog:manage required'

Expected: "REDIRECT:/en/admin/products/22222222-2222-4222-8222-222222222222/edit?error=save_failed"
Received: "Forbidden: catalog:manage required"

 ❯ tests/unit/product-create-action.test.ts:178:5
    176|     // key" or "slug" must not be treated as a unique violation.
    177|     mocks.update.mockRejectedValue(new Error("duplicate key value viol…
    178|     await expect(updateProductAction(updateForm())).rejects.toThrow(
       |     ^
    179|       `${editBack}?error=save_failed`,
    180|     );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/17]⎯

 FAIL  tests/unit/product-create-action.test.ts > ISS-117 update product action error classification > redirects to the saved state on success
AssertionError: expected [Function] to throw error including 'REDIRECT:/en/admin/products/22222222-…' but got 'Forbidden: catalog:manage required'

Expected: "REDIRECT:/en/admin/products/22222222-2222-4222-8222-222222222222/edit?success=saved"
Received: "Forbidden: catalog:manage required"

 ❯ tests/unit/product-create-action.test.ts:184:5
    182|
    183|   it("redirects to the saved state on success", async () => {
    184|     await expect(updateProductAction(updateForm())).rejects.toThrow(`$…
       |     ^
    185|   });
    186| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/17]⎯


 Test Files  1 failed | 2 passed (3)
      Tests  17 failed | 32 passed (49)
   Start at  11:09:15
   Duration  3.90s (transform 734ms, setup 24ms, collect 1.70s, tests 1.72s, environment 0ms, prepare 65ms)
```

### Command 3

- **command**: `node_modules/.bin/prettier --check tests/unit/product-create-action.test.ts 2>&1`
- **date**: 2026-12-13T11:09:20.174Z
- **exit**: 0

```text
Checking formatting...
All matched files use Prettier code style!
```

## Appended 2026-12-13T11:11:38.808Z

- **command**: `git rev-parse HEAD && git status --porcelain && grep -C 2 "isolate: false" vitest.config.ts 2>&1`
- **exit**: 0

```text
0d125f5a769c88afff5632688f640a1ef7b4befb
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

## Appended 2026-12-13T11:11:38.808Z

- **command**: `npx vitest run tests/unit/product-create-action.test.ts tests/integration/dashboard-sprint0.test.ts tests/integration/product-image-contract.test.ts --sequence.shuffle.files --sequence.seed=2 2>&1`
- **exit**: 1

```text

 RUN  v3.2.7 /home/user/com
      Running tests with seed "2"

 ✓ tests/integration/product-image-contract.test.ts (22 tests) 1628ms
 ✓ tests/integration/dashboard-sprint0.test.ts (8 tests) 60ms
 ❯ tests/unit/product-create-action.test.ts (19 tests | 17 failed) 23ms
   × ISS-170 create product action > sends all extended fields through schema validation to the service 5ms
     → expected [Function] to throw error including 'REDIRECT:/en/admin/products/created-i…' but got 'NEXT_REDIRECT:/en/login'
   × ISS-170 create product action > passes dense positions in stable rank order, including the legacy productImages field 1ms
     → expected [Function] to throw error including 'REDIRECT:/en/admin/products/created-i…' but got 'NEXT_REDIRECT:/en/login'
   × ISS-170 create product action > preserves defaults for old clients 1ms
     → Cannot read properties of undefined (reading '0')
   × ISS-170 create product action > rejects invalid productAttributes without writing 1ms
     → expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'
   × ISS-170 create product action > rejects invalid productAttributes without writing 1ms
     → expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'
   × ISS-170 create product action > rejects invalid metadata without writing 1ms
     → expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'
   × ISS-170 create product action > rejects invalid images without writing 1ms
     → expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'
   × ISS-170 create product action > rejects invalid images without writing 1ms
     → expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'
   × ISS-170 create product action > rejects invalid images without writing 2ms
     → expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'
   × ISS-170 create product action > rejects invalid images without writing 1ms
     → expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'
   × ISS-170 create product action > rejects invalid options without writing 1ms
     → expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'
   × ISS-170 create product action > rejects invalid categoryId without writing 1ms
     → expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'
   × ISS-170 create product action > rejects invalid productType without writing 1ms
     → expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'
   ✓ ISS-170 create product action > denies callers without catalog:manage 0ms
   ✓ ISS-170 create product action > denies callers without catalog:manage 0ms
   × ISS-170 create product action > retains the duplicate redirect 1ms
     → expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'
   × ISS-117 update product action error classification > maps a typed unique violation (unwrapped from a cause) to slug_taken 3ms
     → expected [Function] to throw error including 'REDIRECT:/en/admin/products/22222222-…' but got 'Forbidden: catalog:manage required'
   × ISS-117 update product action error classification > does not classify an unexpected error by its message text 2ms
     → expected [Function] to throw error including 'REDIRECT:/en/admin/products/22222222-…' but got 'Forbidden: catalog:manage required'
   × ISS-117 update product action error classification > redirects to the saved state on success 1ms
     → expected [Function] to throw error including 'REDIRECT:/en/admin/products/22222222-…' but got 'Forbidden: catalog:manage required'

⎯⎯⎯⎯⎯⎯ Failed Tests 17 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > sends all extended fields through schema validation to the service
AssertionError: expected [Function] to throw error including 'REDIRECT:/en/admin/products/created-i…' but got 'NEXT_REDIRECT:/en/login'

Expected: "REDIRECT:/en/admin/products/created-id/edit?success=created"
Received: "NEXT_REDIRECT:/en/login"

 ❯ tests/unit/product-create-action.test.ts:43:5
     41|   it("sends all extended fields through schema validation to the servi…
     42|     const categoryId = "11111111-1111-4111-8111-111111111111";
     43|     await expect(
       |     ^
     44|       createProductAction(
     45|         form({

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/17]⎯

 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > passes dense positions in stable rank order, including the legacy productImages field
AssertionError: expected [Function] to throw error including 'REDIRECT:/en/admin/products/created-i…' but got 'NEXT_REDIRECT:/en/login'

Expected: "REDIRECT:/en/admin/products/created-id/edit?success=created"
Received: "NEXT_REDIRECT:/en/login"

 ❯ tests/unit/product-create-action.test.ts:88:5
     86|     const second = { url: "https://example.com/second.jpg", altText: "…
     87|     const back = { url: "https://example.com/back.jpg", altText: "Back…
     88|     await expect(
       |     ^
     89|       createProductAction(form({ productImages: JSON.stringify([back, …
     90|     ).rejects.toThrow("REDIRECT:/en/admin/products/created-id/edit?suc…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/17]⎯

 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > preserves defaults for old clients
TypeError: Cannot read properties of undefined (reading '0')
 ❯ tests/unit/product-create-action.test.ts:101:37
     99|   it("preserves defaults for old clients", async () => {
    100|     await expect(createProductAction(form())).rejects.toThrow("REDIREC…
    101|     expect(mocks.create.mock.calls[0]![0]).toMatchObject({
       |                                     ^
    102|       productType: "physical",
    103|       attributes: {},

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/17]⎯

 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid productAttributes without writing
 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid productAttributes without writing
 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid metadata without writing
 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid images without writing
 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid images without writing
 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid images without writing
 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid images without writing
 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid options without writing
 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid categoryId without writing
 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > rejects invalid productType without writing
AssertionError: expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'

Expected: "REDIRECT:/en/admin/products/new?error=invalid_input"
Received: "NEXT_REDIRECT:/en/login"

 ❯ tests/unit/product-create-action.test.ts:126:5
    124|     ["productType", "unknown"],
    125|   ])("rejects invalid %s without writing", async (key, value) => {
    126|     await expect(createProductAction(form({ [key]: value }))).rejects.…
       |     ^
    127|       "REDIRECT:/en/admin/products/new?error=invalid_input",
    128|     );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/17]⎯

 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > retains the duplicate redirect
AssertionError: expected [Function] to throw error including 'REDIRECT:/en/admin/products/new?error…' but got 'NEXT_REDIRECT:/en/login'

Expected: "REDIRECT:/en/admin/products/new?error=duplicate_slug"
Received: "NEXT_REDIRECT:/en/login"

 ❯ tests/unit/product-create-action.test.ts:143:5
    141|   it("retains the duplicate redirect", async () => {
    142|     mocks.create.mockRejectedValue({ cause: { code: "23505" } });
    143|     await expect(createProductAction(form())).rejects.toThrow(
       |     ^
    144|       "REDIRECT:/en/admin/products/new?error=duplicate_slug",
    145|     );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/17]⎯

 FAIL  tests/unit/product-create-action.test.ts > ISS-117 update product action error classification > maps a typed unique violation (unwrapped from a cause) to slug_taken
AssertionError: expected [Function] to throw error including 'REDIRECT:/en/admin/products/22222222-…' but got 'Forbidden: catalog:manage required'

Expected: "REDIRECT:/en/admin/products/22222222-2222-4222-8222-222222222222/edit?error=slug_taken"
Received: "Forbidden: catalog:manage required"

 ❯ tests/unit/product-create-action.test.ts:171:5
    169|   it("maps a typed unique violation (unwrapped from a cause) to slug_t…
    170|     mocks.update.mockRejectedValue({ cause: { code: "23505" } });
    171|     await expect(updateProductAction(updateForm())).rejects.toThrow(`$…
       |     ^
    172|   });
    173|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/17]⎯

 FAIL  tests/unit/product-create-action.test.ts > ISS-117 update product action error classification > does not classify an unexpected error by its message text
AssertionError: expected [Function] to throw error including 'REDIRECT:/en/admin/products/22222222-…' but got 'Forbidden: catalog:manage required'

Expected: "REDIRECT:/en/admin/products/22222222-2222-4222-8222-222222222222/edit?error=save_failed"
Received: "Forbidden: catalog:manage required"

 ❯ tests/unit/product-create-action.test.ts:178:5
    176|     // key" or "slug" must not be treated as a unique violation.
    177|     mocks.update.mockRejectedValue(new Error("duplicate key value viol…
    178|     await expect(updateProductAction(updateForm())).rejects.toThrow(
       |     ^
    179|       `${editBack}?error=save_failed`,
    180|     );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/17]⎯

 FAIL  tests/unit/product-create-action.test.ts > ISS-117 update product action error classification > redirects to the saved state on success
AssertionError: expected [Function] to throw error including 'REDIRECT:/en/admin/products/22222222-…' but got 'Forbidden: catalog:manage required'

Expected: "REDIRECT:/en/admin/products/22222222-2222-4222-8222-222222222222/edit?success=saved"
Received: "Forbidden: catalog:manage required"

 ❯ tests/unit/product-create-action.test.ts:184:5
    182|
    183|   it("redirects to the saved state on success", async () => {
    184|     await expect(updateProductAction(updateForm())).rejects.toThrow(`$…
       |     ^
    185|   });
    186| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/17]⎯


 Test Files  1 failed | 2 passed (3)
      Tests  17 failed | 32 passed (49)
   Start at  11:11:29
   Duration  3.95s (transform 805ms, setup 24ms, collect 1.81s, tests 1.71s, environment 0ms, prepare 75ms)
```

## Appended 2026-12-13T11:11:38.808Z

- **command**: `npx vitest run tests/unit/product-create-action.test.ts tests/integration/dashboard-sprint0.test.ts tests/integration/product-image-contract.test.ts --sequence.shuffle.files --sequence.seed=3 2>&1`
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com
      Running tests with seed "3"

 ✓ tests/unit/product-create-action.test.ts (19 tests) 22ms
 ✓ tests/integration/product-image-contract.test.ts (22 tests) 1700ms
 ✓ tests/integration/dashboard-sprint0.test.ts (8 tests) 61ms

 Test Files  3 passed (3)
      Tests  49 passed (49)
   Start at  11:11:34
   Duration  4.09s (transform 863ms, setup 29ms, collect 1.88s, tests 1.78s, environment 0ms, prepare 66ms)
```
