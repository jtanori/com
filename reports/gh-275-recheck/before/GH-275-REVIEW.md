# command: npx vitest run tests/unit/upgrade-cache-invalidation.test.ts --reporter verbose 2>&1 && npx playwright test tests/e2e/admin-settings-concurrency.spec.ts --retries=0 -g 'deferred cache|lost write' 2>&1
# revision: 941dc39 (+5 dirty)
# runner: sandbox
# date: 2026-12-13T10:06:55.809Z
# exit: 1

# GH-275 — REVIEW

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `npx vitest run tests/unit/upgrade-cache-invalidation.test.ts --reporter verbose 2>&1`
- **date**: 2026-12-13T10:06:55.809Z
- **exit**: 1

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/unit/upgrade-cache-invalidation.test.ts > Next 16 cache invalidation after a successful mutation > expires the legal cache immediately 3ms
 × tests/unit/upgrade-cache-invalidation.test.ts > Next 16 cache invalidation after a successful mutation > acknowledges the commit separately, then immediately expires the settings cache 10ms
   → expected { status: 'success', …(2) } to deeply equal { status: 'committed', …(1) }
 × tests/unit/upgrade-cache-invalidation.test.ts > Next 16 cache invalidation after a successful mutation > a failed tag refresh after commit never replays the write 2ms
   → expected { status: 'refresh_pending', …(1) } to deeply equal { status: 'committed', …(1) }
 × tests/unit/upgrade-cache-invalidation.test.ts > Next 16 cache invalidation after a successful mutation > a failed path refresh after commit never replays the write 1ms
   → expected { status: 'refresh_pending', …(1) } to deeply equal { status: 'committed', …(1) }
 ✓ tests/unit/upgrade-cache-invalidation.test.ts > Next 16 cache invalidation after a successful mutation > does not invalidate or leak database errors when a write fails 1ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts > Next 16 cache invalidation after a successful mutation > does not authorize null for either endpoint 1ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts > Next 16 cache invalidation after a successful mutation > does not authorize {"role":"customer"} for either endpoint 0ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts > Next 16 cache invalidation after a successful mutation > does not authorize {"role":"collaborator"} for either endpoint 0ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts > Next 16 cache invalidation after a successful mutation > does not accept actor or database overrides in a patch 0ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/upgrade-cache-invalidation.test.ts > Next 16 cache invalidation after a successful mutation > acknowledges the commit separately, then immediately expires the settings cache
AssertionError: expected { status: 'success', …(2) } to deeply equal { status: 'committed', …(1) }

- Expected
+ Received

  {
    "changed": [
      "llm.dailyTokenBudget",
    ],
-   "status": "committed",
+   "code": "saved",
+   "status": "success",
  }

 ❯ tests/unit/upgrade-cache-invalidation.test.ts:47:5
     45|
     46|   it("acknowledges the commit separately, then immediately expires the…
     47|     await expect(saveSettingsAction(patch)).resolves.toEqual({
       |     ^
     48|       status: "committed",
     49|       changed: [key],

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯

 FAIL  tests/unit/upgrade-cache-invalidation.test.ts > Next 16 cache invalidation after a successful mutation > a failed tag refresh after commit never replays the write
 FAIL  tests/unit/upgrade-cache-invalidation.test.ts > Next 16 cache invalidation after a successful mutation > a failed path refresh after commit never replays the write
AssertionError: expected { status: 'refresh_pending', …(1) } to deeply equal { status: 'committed', …(1) }

- Expected
+ Received

  {
    "changed": [
      "llm.dailyTokenBudget",
    ],
-   "status": "committed",
+   "status": "refresh_pending",
  }

 ❯ tests/unit/upgrade-cache-invalidation.test.ts:64:7
     62|         throw new Error("private cache details");
     63|       });
     64|       await expect(saveSettingsAction(patch)).resolves.toEqual({
       |       ^
     65|         status: "committed",
     66|         changed: [key],

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯


 Test Files  1 failed (1)
      Tests  3 failed | 6 passed (9)
   Start at  10:06:55
   Duration  652ms (transform 160ms, setup 22ms, collect 222ms, tests 20ms, environment 0ms, prepare 79ms)
```

### Command 2

- **command**: `npx playwright test tests/e2e/admin-settings-concurrency.spec.ts --retries=0 -g 'deferred cache|lost write' 2>&1`
- **date**: 2026-12-13T10:07:14.307Z
- **exit**: 1

```text

Running 2 tests using 1 worker

  ✘  1 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:182:1 › a deferred cache failure after commit allows only an authorized refresh (6.0s)
  ✘  2 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:224:1 › a lost write acknowledgement asks the operator to reload instead of claiming success or rollback (5.9s)


  1) [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:182:1 › a deferred cache failure after commit allows only an authorized refresh

    Error: expect(locator).toContainText(expected) failed

    Locator: getByTestId('settings-refresh-pending')
    Expected substring: "Settings were saved"
    Timeout: 5000ms
    Error: element(s) not found

    Call log:
      - Expect "toContainText" getByTestId('settings-refresh-pending') with timeout 5000ms
      - waiting for getByTestId('settings-refresh-pending')


      194 |     const notice = page.getByTestId("settings-refresh-pending");
      195 |     const retry = page.getByTestId("settings-retry-refresh");
    > 196 |     await expect(notice).toContainText("Settings were saved");
          |                          ^
      197 |     await expect(page.getByTestId("settings-save")).toHaveCount(0);
      198 |     expect(legalApp.serverLogged("deferred-settings-outage-1")).toBe(true);
      199 |     expect(posts.map((post) => post.status)).toEqual([200, 500]);
        at /home/user/com/tests/e2e/admin-settings-concurrency.spec.ts:196:26

    attachment #1: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/admin-settings-concurrency-6e4dd--only-an-authorized-refresh-chromium/test-failed-1.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/admin-settings-concurrency-6e4dd--only-an-authorized-refresh-chromium/error-context.md

  2) [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:224:1 › a lost write acknowledgement asks the operator to reload instead of claiming success or rollback

    Error: expect(locator).toContainText(expected) failed

    Locator: getByTestId('settings-unconfirmed')
    Expected substring: "No pudimos confirmar"
    Timeout: 5000ms
    Error: element(s) not found

    Call log:
      - Expect "toContainText" getByTestId('settings-unconfirmed') with timeout 5000ms
      - waiting for getByTestId('settings-unconfirmed')


      238 |   );
      239 |   await page.getByTestId("settings-save").click();
    > 240 |   await expect(page.getByTestId("settings-unconfirmed")).toContainText("No pudimos confirmar");
          |                                                          ^
      241 |   await expect(page.getByTestId("settings-save")).toHaveCount(0);
      242 |   await expect(input(page, budget)).toHaveValue("5106");
      243 |   await page.getByTestId("settings-reload").click();
        at /home/user/com/tests/e2e/admin-settings-concurrency.spec.ts:240:58

    attachment #1: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/admin-settings-concurrency-e7ca5-laiming-success-or-rollback-chromium/test-failed-1.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/admin-settings-concurrency-e7ca5-laiming-success-or-rollback-chromium/error-context.md

  2 failed
    [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:182:1 › a deferred cache failure after commit allows only an authorized refresh
    [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:224:1 › a lost write acknowledgement asks the operator to reload instead of claiming success or rollback
```

## Appended 2026-12-13T10:09:55.804Z

- **command**: `npx vitest run tests/integration/product-image-contract.test.ts --reporter verbose 2>&1`
- **exit**: 1

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > lower UUIDs: upload, gallery, API, PDP metadata and private bytes agree 130ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > upper UUIDs: upload, gallery, API, PDP metadata and private bytes agree 56ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > mixed UUIDs: upload, gallery, API, PDP metadata and private bytes agree 45ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > compares UUIDs, not object keys: reads and detaches the exact legacy object and compacts 31ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > rejects a wrong pair and a matching row with another product's key without object access or writes 25ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > a private object is not read for an archived product, but an admin can still detach it 25ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > preserves external redirects and detach, while denying archived public reads 13ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > checks authorization before validating UUIDs; malformed paths never reach storage 21ms
 × tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > admin create compacts omitted ranks in input order 21ms
   → expected [ { …(4) }, { …(4) }, { …(4) } ] to match object [ { …(2) }, { …(2) }, { …(2) } ]
(4 matching properties omitted from actual)
 × tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > import create compacts omitted ranks in input order 29ms
   → expected [ { …(6) }, { …(6) }, { …(6) } ] to match object [ { …(2) }, { …(2) }, { …(2) } ]
(8 matching properties omitted from actual)
 × tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > orders legacy ties by UUID for gallery, PDP and metadata before an append compacts them 30ms
   → expected [ …(3) ] to deeply equal [ …(3) ]
   → expected [ …(3) ] to deeply equal [ …(3) ]
 × tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > patch persists dense stable positions without a later append 16ms
   → expected [ { …(4) }, { …(4) }, { …(4) }, …(1) ] to match object [ { …(2) }, { …(2) }, { …(2) }, …(1) ]
(8 matching properties omitted from actual)
 × tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > import persists dense stable positions without a later append 48ms
   → expected '6d8ae5d7c97743c385b8cb7a9810c67429c14…' to be '384fc39e6dd784324ebff187c68a10038ef27…' // Object.is equality
   → expected [ { …(6) }, { …(6) }, { …(6) }, …(1) ] to match object [ { …(2) }, { …(2) }, { …(2) }, …(1) ]
(16 matching properties omitted from actual)
 × tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > a replacement queued behind an upload is compact even when it commits last 99ms
   → expected [ { …(6) }, { …(6) }, { …(6) }, …(7) ] to match object [ { …(2) }, { …(2) }, { …(2) }, …(7) ]
(40 matching properties omitted from actual)
 × tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > checks the cap when import commits before an upload 129ms
   → expected [ { …(6) }, { …(6) }, { …(6) }, …(7) ] to match object [ { …(2) }, { …(2) }, { …(2) }, …(7) ]
(40 matching properties omitted from actual)
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes same-case uploads at nine: one 201, one 422, positions 0–9 120ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case uploads at nine: one 201, one 422, positions 0–9 118ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case removal then append, with no gap or duplicate 125ms
 × tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an append follows the normalized positions of a tied and sparse replacement 142ms
   → expected [ { …(6) }, { …(6) }, { …(6) }, …(6) ] to match object [ { …(2) }, { …(2) }, { …(2) }, …(6) ]
(8 matching properties omitted from actual)
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > checks the cap after a mixed-case PATCH replaces the gallery 127ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an earlier mixed-case upload makes the import preview stale under the shared lock 126ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 8 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > admin create compacts omitted ranks in input order
AssertionError: expected [ { …(4) }, { …(4) }, { …(4) } ] to match object [ { …(2) }, { …(2) }, { …(2) } ]
(4 matching properties omitted from actual)

- Expected
+ Received

@@ -2,13 +2,13 @@
    {
      "sortOrder": 0,
      "url": "https://example.test/legacy/0.png",
    },
    {
-     "sortOrder": 1,
+     "sortOrder": 0,
      "url": "https://example.test/legacy/1.png",
    },
    {
-     "sortOrder": 2,
+     "sortOrder": 0,
      "url": "https://example.test/legacy/2.png",
    },
  ]

 ❯ tests/integration/product-image-contract.test.ts:394:53
    392|         );
    393|         expect(response.status).toBe(201);
    394|         expect((await response.json()).data.images).toMatchObject(exte…
       |                                                     ^
    395|       } else {
    396|         const file = { filename: "new.json", text: JSON.stringify([inp…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/10]⎯

 FAIL  tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > import create compacts omitted ranks in input order
AssertionError: expected [ { …(6) }, { …(6) }, { …(6) } ] to match object [ { …(2) }, { …(2) }, { …(2) } ]
(8 matching properties omitted from actual)

- Expected
+ Received

@@ -2,13 +2,13 @@
    {
      "sortOrder": 0,
      "url": "https://example.test/legacy/0.png",
    },
    {
-     "sortOrder": 1,
-     "url": "https://example.test/legacy/1.png",
+     "sortOrder": 0,
+     "url": "https://example.test/legacy/2.png",
    },
    {
-     "sortOrder": 2,
-     "url": "https://example.test/legacy/2.png",
+     "sortOrder": 0,
+     "url": "https://example.test/legacy/1.png",
    },
  ]

 ❯ tests/integration/product-image-contract.test.ts:408:39
    406|       }
    407|       const [created] = await db.select().from(products).where(eq(prod…
    408|       expect(await rows(created!.id)).toMatchObject(externalImages(3));
       |                                       ^
    409|     } finally {
    410|       await db.delete(products).where(eq(products.slug, newSlug));

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/10]⎯

 FAIL  tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > orders legacy ties by UUID for gallery, PDP and metadata before an append compacts them
AssertionError: expected [ …(3) ] to deeply equal [ …(3) ]

- Expected
+ Received

  [
-   "https://example.test/legacy/0.png",
-   "https://example.test/legacy/1.png",
    "https://example.test/legacy/2.png",
+   "https://example.test/legacy/1.png",
+   "https://example.test/legacy/0.png",
  ]

 ❯ tests/integration/product-image-contract.test.ts:435:86
    433|       urls,
    434|     );
    435|     expect.soft((await loadProductPageData(slug))!.images.map((image) …
       |                                                                                      ^
    436|     const meta = await generateMetadata(params({ locale: "en", slug })…
    437|     expect.soft(meta.twitter?.images).toEqual(urls);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/10]⎯

 FAIL  tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > orders legacy ties by UUID for gallery, PDP and metadata before an append compacts them
AssertionError: expected [ …(3) ] to deeply equal [ …(3) ]

- Expected
+ Received

  [
-   "https://example.test/legacy/0.png",
-   "https://example.test/legacy/1.png",
    "https://example.test/legacy/2.png",
+   "https://example.test/legacy/1.png",
+   "https://example.test/legacy/0.png",
  ]

 ❯ tests/integration/product-image-contract.test.ts:437:39
    435|     expect.soft((await loadProductPageData(slug))!.images.map((image) …
    436|     const meta = await generateMetadata(params({ locale: "en", slug })…
    437|     expect.soft(meta.twitter?.images).toEqual(urls);
       |                                       ^
    438|     expect((await upload(productId)).status).toBe(201);
    439|     const saved = await rows();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/10]⎯

 FAIL  tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > patch persists dense stable positions without a later append
AssertionError: expected [ { …(4) }, { …(4) }, { …(4) }, …(1) ] to match object [ { …(2) }, { …(2) }, { …(2) }, …(1) ]
(8 matching properties omitted from actual)

- Expected
+ Received

  [
    {
-     "sortOrder": 0,
+     "sortOrder": -1,
      "url": "https://example.test/legacy/3.png",
    },
    {
-     "sortOrder": 1,
+     "sortOrder": 4,
      "url": "https://example.test/legacy/1.png",
    },
    {
-     "sortOrder": 2,
+     "sortOrder": 4,
      "url": "https://example.test/legacy/2.png",
    },
    {
-     "sortOrder": 3,
+     "sortOrder": 12,
      "url": "https://example.test/legacy/0.png",
    },
  ]

 ❯ tests/integration/product-image-contract.test.ts:458:53
    456|         const response = await replace(mixed(productId), input);
    457|         expect(response.status).toBe(200);
    458|         expect((await response.json()).data.images).toMatchObject(expe…
       |                                                     ^
    459|       } else {
    460|         const file = { filename: "images.json", text: JSON.stringify([…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/10]⎯

 FAIL  tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > import persists dense stable positions without a later append
AssertionError: expected '6d8ae5d7c97743c385b8cb7a9810c67429c14…' to be '384fc39e6dd784324ebff187c68a10038ef27…' // Object.is equality

Expected: "384fc39e6dd784324ebff187c68a10038ef27d7fb359e91dedd658505928fd48"
Received: "6d8ae5d7c97743c385b8cb7a9810c67429c14efa3d3da7562a2204b89bbaadad"

 ❯ tests/integration/product-image-contract.test.ts:467:39
    465|           text: JSON.stringify([{ ...input, images: expected }]),
    466|         });
    467|         expect.soft(preview.planHash).toBe(normalized.planHash);
       |                                       ^
    468|         const commit = await commitCatalogImport({
    469|           ...file,

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/10]⎯

 FAIL  tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > import persists dense stable positions without a later append
AssertionError: expected [ { …(6) }, { …(6) }, { …(6) }, …(1) ] to match object [ { …(2) }, { …(2) }, { …(2) }, …(1) ]
(16 matching properties omitted from actual)

- Expected
+ Received

  [
    {
-     "sortOrder": 0,
+     "sortOrder": -1,
      "url": "https://example.test/legacy/3.png",
    },
    {
-     "sortOrder": 1,
+     "sortOrder": 4,
      "url": "https://example.test/legacy/1.png",
    },
    {
-     "sortOrder": 2,
+     "sortOrder": 4,
      "url": "https://example.test/legacy/2.png",
    },
    {
-     "sortOrder": 3,
+     "sortOrder": 12,
      "url": "https://example.test/legacy/0.png",
    },
  ]

 ❯ tests/integration/product-image-contract.test.ts:476:28
    474|         expect(commit.ok).toBe(true);
    475|       }
    476|       expect(await rows()).toMatchObject(expected);
       |                            ^
    477|       const before = await rows();
    478|       const withoutImages = { ...input, images: undefined };

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/10]⎯

 FAIL  tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > a replacement queued behind an upload is compact even when it commits last
AssertionError: expected [ { …(6) }, { …(6) }, { …(6) }, …(7) ] to match object [ { …(2) }, { …(2) }, { …(2) }, …(7) ]
(40 matching properties omitted from actual)

- Expected
+ Received

  [
    {
-     "sortOrder": 0,
-     "url": "https://example.test/legacy/0.png",
+     "sortOrder": 4,
+     "url": "https://example.test/legacy/9.png",
    },
    {
-     "sortOrder": 1,
+     "sortOrder": 4,
      "url": "https://example.test/legacy/1.png",
    },
    {
-     "sortOrder": 2,
-     "url": "https://example.test/legacy/2.png",
+     "sortOrder": 4,
+     "url": "https://example.test/legacy/0.png",
    },
    {
-     "sortOrder": 3,
-     "url": "https://example.test/legacy/3.png",
+     "sortOrder": 4,
+     "url": "https://example.test/legacy/7.png",
    },
    {
      "sortOrder": 4,
-     "url": "https://example.test/legacy/4.png",
+     "url": "https://example.test/legacy/3.png",
    },
    {
-     "sortOrder": 5,
+     "sortOrder": 4,
      "url": "https://example.test/legacy/5.png",
    },
    {
-     "sortOrder": 6,
-     "url": "https://example.test/legacy/6.png",
+     "sortOrder": 4,
+     "url": "https://example.test/legacy/2.png",
    },
    {
-     "sortOrder": 7,
-     "url": "https://example.test/legacy/7.png",
+     "sortOrder": 4,
+     "url": "https://example.test/legacy/4.png",
    },
    {
-     "sortOrder": 8,
-     "url": "https://example.test/legacy/8.png",
+     "sortOrder": 4,
+     "url": "https://example.test/legacy/6.png",
    },
    {
-     "sortOrder": 9,
-     "url": "https://example.test/legacy/9.png",
+     "sortOrder": 4,
+     "url": "https://example.test/legacy/8.png",
    },
  ]

 ❯ tests/integration/product-image-contract.test.ts:504:26
    502|     );
    503|     expect([add.status, patch.status]).toEqual([201, 200]);
    504|     expect(await rows()).toMatchObject(externalImages(10));
       |                          ^
    505|     expect(uploadSpy).toHaveBeenCalledTimes(1);
    506|     expect(deleteSpy).not.toHaveBeenCalled();

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/10]⎯

 FAIL  tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > checks the cap when import commits before an upload
AssertionError: expected [ { …(6) }, { …(6) }, { …(6) }, …(7) ] to match object [ { …(2) }, { …(2) }, { …(2) }, …(7) ]
(40 matching properties omitted from actual)

- Expected
+ Received

  [
    {
-     "sortOrder": 0,
-     "url": "https://example.test/legacy/0.png",
+     "sortOrder": 4,
+     "url": "https://example.test/legacy/8.png",
    },
    {
-     "sortOrder": 1,
+     "sortOrder": 4,
      "url": "https://example.test/legacy/1.png",
    },
    {
-     "sortOrder": 2,
-     "url": "https://example.test/legacy/2.png",
+     "sortOrder": 4,
+     "url": "https://example.test/legacy/6.png",
    },
    {
-     "sortOrder": 3,
-     "url": "https://example.test/legacy/3.png",
+     "sortOrder": 4,
+     "url": "https://example.test/legacy/7.png",
    },
    {
      "sortOrder": 4,
-     "url": "https://example.test/legacy/4.png",
+     "url": "https://example.test/legacy/9.png",
    },
    {
-     "sortOrder": 5,
+     "sortOrder": 4,
      "url": "https://example.test/legacy/5.png",
    },
    {
-     "sortOrder": 6,
-     "url": "https://example.test/legacy/6.png",
+     "sortOrder": 4,
+     "url": "https://example.test/legacy/4.png",
    },
    {
-     "sortOrder": 7,
-     "url": "https://example.test/legacy/7.png",
+     "sortOrder": 4,
+     "url": "https://example.test/legacy/0.png",
    },
    {
-     "sortOrder": 8,
-     "url": "https://example.test/legacy/8.png",
+     "sortOrder": 4,
+     "url": "https://example.test/legacy/2.png",
    },
    {
-     "sortOrder": 9,
-     "url": "https://example.test/legacy/9.png",
+     "sortOrder": 4,
+     "url": "https://example.test/legacy/3.png",
    },
  ]

 ❯ tests/integration/product-image-contract.test.ts:530:26
    528|     expect(add.status).toBe(422);
    529|     expect(uploadSpy).not.toHaveBeenCalled();
    530|     expect(await rows()).toMatchObject(externalImages(10));
       |                          ^
    531|   });
    532|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/10]⎯

 FAIL  tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an append follows the normalized positions of a tied and sparse replacement
AssertionError: expected [ { …(6) }, { …(6) }, { …(6) }, …(6) ] to match object [ { …(2) }, { …(2) }, { …(2) }, …(6) ]
(8 matching properties omitted from actual)

- Expected
+ Received

@@ -1,13 +1,13 @@
  [
    {
      "sortOrder": 0,
-     "url": "https://example.test/legacy/0.png",
+     "url": "https://example.test/legacy/1.png",
    },
    {
      "sortOrder": 1,
-     "url": "https://example.test/legacy/1.png",
+     "url": "https://example.test/legacy/0.png",
    },
    {
      "sortOrder": 2,
      "url": "https://example.test/legacy/2.png",
    },

 ❯ tests/integration/product-image-contract.test.ts:575:31
    573|     const saved = await rows();
    574|     expect(saved.map((r) => r.sortOrder)).toEqual(positions(10));
    575|     expect(saved.slice(0, 9)).toMatchObject(externalImages(9));
       |                               ^
    576|     expect(saved[9]!.id).toBe((await add.json()).data.id);
    577|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/10]⎯


 Test Files  1 failed (1)
      Tests  8 failed | 13 passed (21)
   Start at  10:09:52
   Duration  3.63s (transform 719ms, setup 24ms, collect 1.71s, tests 1.51s, environment 0ms, prepare 80ms)
```

## Appended 2026-12-13T10:11:52.551Z

- **command**: `npx vitest run tests/integration/checkout-retirement.test.ts -t "A9:" --reporter verbose 2>&1`
- **exit**: 1

```text

 RUN  v3.2.7 /home/user/com

 ↓ tests/integration/checkout-retirement.test.ts > rejects an inactive selection before payment (mixed cart: false); removal works
 ↓ tests/integration/checkout-retirement.test.ts > rejects an inactive selection before payment (mixed cart: true); removal works
 ↓ tests/integration/checkout-retirement.test.ts > retire after reservation: allow a paid transition, recheck only a fresh attempt
 ↓ tests/integration/checkout-retirement.test.ts > retire after reservation: allow a cancelled transition, recheck only a fresh attempt
 ↓ tests/integration/checkout-retirement.test.ts > checks the complete set before reserving even part of it, including missing rows
 ↓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > retirement commits first
 ↓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first
 ↓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > retirement commits first
 ↓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first
 × tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > commitStock waits on the lower UUID first even with descending input 662ms
   → expected [] to have a length of 1 but got +0
 × tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > releaseReservation waits on the lower UUID first even with descending input 140ms
   → expected [] to have a length of 1 but got +0
 × tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > import waits on the lower UUID first even with descending input 141ms
   → expected [] to have a length of 1 but got +0
 × tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > aggregates repeated and case-varied UUIDs, then honors settlement and release after retirement 19ms
   → Insufficient stock for variant 049DB2EF-B16E-4AAA-910D-20CE145B77BE: requested 1, available 0

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > commitStock waits on the lower UUID first even with descending input
 FAIL  tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > releaseReservation waits on the lower UUID first even with descending input
 FAIL  tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > import waits on the lower UUID first even with descending input
AssertionError: expected [] to have a length of 1 but got +0

- Expected
+ Received

- 1
+ 0

 ❯ tests/integration/checkout-retirement.test.ts:459:33
    457|           const unlocked = await gate`select variant_id from inventory…
    458|             where variant_id = ${high.id} for update skip locked`;
    459|           expect.soft(unlocked).toHaveLength(1);
       |                                 ^
    460|           tasks.push(
    461|             operation === "import"
 ❯ scope node_modules/postgres/src/index.js:260:18
 ❯ Function.begin node_modules/postgres/src/index.js:243:14
 ❯ tests/integration/checkout-retirement.test.ts:450:9

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/4]⎯

 FAIL  tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > aggregates repeated and case-varied UUIDs, then honors settlement and release after retirement
InsufficientStockError: Insufficient stock for variant 049DB2EF-B16E-4AAA-910D-20CE145B77BE: requested 1, available 0
 ❯ executeReservation src/modules/inventory/service.ts:61:29
     59|       for (const id of sortedVariantIds) {
     60|         const variant = byId.get(id);
     61|         if (!variant) throw new InsufficientStockError(id, aggregated.…
       |                             ^
     62|         if (!variant.isActive) throw new InactiveVariantError(id, vari…
     63|       }
 ❯ src/modules/inventory/service.ts:104:9
 ❯ scope node_modules/postgres/src/index.js:260:18
 ❯ Function.begin node_modules/postgres/src/index.js:243:14
 ❯ InventoryService.reserveStock src/modules/inventory/service.ts:103:7
 ❯ tests/integration/checkout-retirement.test.ts:488:5

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯
Serialized Error: { variantId: '049DB2EF-B16E-4AAA-910D-20CE145B77BE', requested: 1, available: +0 }
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/4]⎯


 Test Files  1 failed (1)
      Tests  4 failed | 9 skipped (13)
   Start at  10:11:50
   Duration  2.39s (transform 540ms, setup 22ms, collect 707ms, tests 1.30s, environment 0ms, prepare 66ms)
```

## Appended 2026-12-13T10:12:47.405Z

- **command**: `npx vitest run tests/integration/product-image-cleanup.test.ts --reporter verbose 2>&1`
- **exit**: 1

```text

 RUN  v3.2.7 /home/user/com

 × tests/integration/product-image-cleanup.test.ts > #275 A10: a deferred SQL failure preserves both the gallery and the exact private object 279ms
   → expected "deleteFile" to not be called at all, but actually been called 1 times

Received:

  1st deleteFile call:

    Array [
      "products/82286FDC-D7FC-4B80-A3B2-C86A21B3B236/CoverPhoto.PNG",
    ]


Number of calls: 1

   → expected null not to be null
 × tests/integration/product-image-cleanup.test.ts > an unavailable store before detach leaves the row and bytes in place 24ms
   → expected 204 to be 503 // Object.is equality
(node:592002) [DEP0066] DeprecationWarning: OutgoingMessage.prototype._headers is deprecated
(Use `node --trace-deprecation ...` to show where the warning was created)
 × tests/integration/product-image-cleanup.test.ts > a failed post-commit deletion is explicit and the normal worker can finish it 209ms
   → expected 503 to be 202 // Object.is equality
 × tests/integration/product-image-cleanup.test.ts > never deletes an exact legacy key still used by another gallery row 28ms
   → The specified key does not exist.

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 4 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/product-image-cleanup.test.ts > #275 A10: a deferred SQL failure preserves both the gallery and the exact private object
AssertionError: expected "deleteFile" to not be called at all, but actually been called 1 times

Received:

  1st deleteFile call:

    Array [
      "products/82286FDC-D7FC-4B80-A3B2-C86A21B3B236/CoverPhoto.PNG",
    ]


Number of calls: 1

 ❯ tests/integration/product-image-cleanup.test.ts:85:29
     83|     expect(await row()).toMatchObject([{ url: key, sortOrder: 0 }]);
     84|     expect(await tasks()).toHaveLength(0);
     85|     expect.soft(remove).not.toHaveBeenCalled();
       |                             ^
     86|     expect(await storage.getObjectInfo(key)).not.toBeNull();
     87|     expect(await storage.downloadFile(key)).toEqual(bytes);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/5]⎯

 FAIL  tests/integration/product-image-cleanup.test.ts > #275 A10: a deferred SQL failure preserves both the gallery and the exact private object
AssertionError: expected null not to be null
 ❯ tests/integration/product-image-cleanup.test.ts:86:50
     84|     expect(await tasks()).toHaveLength(0);
     85|     expect.soft(remove).not.toHaveBeenCalled();
     86|     expect(await storage.getObjectInfo(key)).not.toBeNull();
       |                                                  ^
     87|     expect(await storage.downloadFile(key)).toEqual(bytes);
     88|   } finally {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/5]⎯

 FAIL  tests/integration/product-image-cleanup.test.ts > an unavailable store before detach leaves the row and bytes in place
AssertionError: expected 204 to be 503 // Object.is equality

- Expected
+ Received

- 503
+ 204

 ❯ tests/integration/product-image-cleanup.test.ts:96:27
     94|   vi.spyOn(storage, "getObjectInfo").mockRejectedValueOnce(new Error("…
     95|   const response = await detach();
     96|   expect(response.status).toBe(503);
       |                           ^
     97|   expect((await response.json()).error.code).toBe("storage_not_configu…
     98|   expect(await row()).toHaveLength(1);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/5]⎯

 FAIL  tests/integration/product-image-cleanup.test.ts > a failed post-commit deletion is explicit and the normal worker can finish it
AssertionError: expected 503 to be 202 // Object.is equality

- Expected
+ Received

- 202
+ 503

 ❯ tests/integration/product-image-cleanup.test.ts:110:27
    108|     .mockRejectedValueOnce(new Error("object temporarily unavailable")…
    109|   const response = await detach();
    110|   expect(response.status).toBe(202);
       |                           ^
    111|   expect(await response.json()).toEqual({ data: { status: "cleanup_pen…
    112|   expect(await row()).toHaveLength(0);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/5]⎯

 FAIL  tests/integration/product-image-cleanup.test.ts > never deletes an exact legacy key still used by another gallery row
NoSuchKey: The specified key does not exist.
 ❯ S3RestXmlProtocol.handleError node_modules/@aws-sdk/core/dist-cjs/submodules/protocols/index.js:1398:27
 ❯ S3RestXmlProtocol.deserializeResponse node_modules/@smithy/core/dist-cjs/submodules/protocols/index.js:663:13
 ❯ node_modules/@smithy/core/dist-cjs/submodules/schema/index.js:23:24
 ❯ node_modules/@aws-sdk/middleware-sdk-s3/dist-cjs/submodules/s3/index.js:380:20
 ❯ node_modules/@smithy/core/dist-cjs/submodules/retry/index.js:213:50
 ❯ node_modules/@aws-sdk/middleware-sdk-s3/dist-cjs/submodules/s3/index.js:62:28
 ❯ node_modules/@aws-sdk/middleware-sdk-s3/dist-cjs/submodules/s3/index.js:89:20
 ❯ node_modules/@aws-sdk/core/dist-cjs/submodules/client/index.js:138:26
 ❯ StorageService.downloadFile src/modules/storage/service.ts:188:22
    186|    */
    187|   async downloadFile(key: string, bucket = this.defaultBucket): Promis…
    188|     const response = await this.client.send(
       |                      ^
    189|       new GetObjectCommand({
    190|         Bucket: bucket,

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯
Serialized Error: { '$fault': 'client', '$response': { statusCode: 404, reason: 'Not Found', headers: { 'accept-ranges': 'bytes', 'content-length': '469', 'content-type': 'application/xml', server: 'MinIO', 'strict-transport-security': 'max-age=31536000; includeSubDomains', vary: 'Origin, Accept-Encoding', 'x-amz-id-2': 'fad4b3083214c3b0ad28cc0f83fd770a8fd5fb5e47b065bc7cae01b61e817e1a', 'x-amz-request-id': '18F0C88EDBC9869A', 'x-content-type-options': 'nosniff', 'x-xss-protection': '1; mode=block', date: 'Sun, 13 Dec 2026 10:12:47 GMT' }, body: { _events: { close: undefined, error: 'Function<anonymous>', data: undefined, end: 'Function<responseOnEnd>', readable: undefined }, _readableState: { highWaterMark: 65536, buffer: [], bufferIndex: +0, length: +0, pipes: [], awaitDrainWriters: null, constructor: 'Function<ReadableState>', objectMode: false, ended: true, endEmitted: true, reading: false, constructed: true, sync: true, needReadable: false, emittedReadable: false, readableListening: false, resumeScheduled: false, errorEmitted: false, emitClose: true, autoDestroy: true, destroyed: true, closed: true, closeEmitted: true, multiAwaitDrain: false, readingMore: true, dataEmitted: true, errored: null, defaultEncoding: 'utf8', decoder: null, encoding: null, flowing: false, pipesCount: +0, paused: true }, _maxListeners: undefined, socket: null, httpVersionMajor: 1, httpVersionMinor: 1, httpVersion: '1.1', complete: true, rawHeaders: [ 'Accept-Ranges', 'bytes', 'Content-Length', '469', 'Content-Type', 'application/xml', 'Server', 'MinIO', 'Strict-Transport-Security', 'max-age=31536000; includeSubDomains', 'Vary', 'Origin', 'Vary', 'Accept-Encoding', 'X-Amz-Id-2', 'fad4b3083214c3b0ad28cc0f83fd770a8fd5fb5e47b065bc7cae01b61e817e1a', 'X-Amz-Request-Id', '18F0C88EDBC9869A', 'X-Content-Type-Options', 'nosniff', 'X-Xss-Protection', '1; mode=block', 'Date', 'Sun, 13 Dec 2026 10:12:47 GMT' ], rawTrailers: [], joinDuplicateHeaders: undefined, aborted: false, upgrade: false, url: '', method: null, statusCode: 404, statusMessage: 'Not Found', client: { connecting: false, _hadError: false, _parent: null, _host: null, _closeAfterHandlingError: false, _events: { close: 'Function<onClose>', error: 'Function<bound onceWrapper>', prefinish: undefined, finish: undefined, drain: undefined, data: undefined, end: 'Function<onReadableStreamEnd>', readable: undefined, connect: undefined, free: 'Function<onFree>', timeout: 'Function<onTimeout>', agentRemove: 'Function<onRemove>' }, _readableState: { highWaterMark: 65536, buffer: [], bufferIndex: +0, length: +0, pipes: [], awaitDrainWriters: null, constructor: 'Function<ReadableState>', objectMode: false, ended: false, endEmitted: false, reading: true, constructed: true, sync: false, needReadable: true, emittedReadable: false, readableListening: false, resumeScheduled: false, errorEmitted: false, emitClose: false, autoDestroy: true, destroyed: false, closed: false, closeEmitted: false, multiAwaitDrain: false, readingMore: false, dataEmitted: true, errored: null, defaultEncoding: 'utf8', decoder: null, encoding: null, flowing: true, pipesCount: +0, paused: false }, _writableState: { highWaterMark: 65536, length: +0, corked: +0, onwrite: 'Function<bound onwrite>', writelen: +0, bufferedIndex: +0, pendingcb: +0, constructor: 'Function<WritableState>', objectMode: false, finalCalled: false, needDrain: false, ending: false, ended: false, finished: false, destroyed: false, decodeStrings: false, writing: false, sync: false, bufferProcessing: false, constructed: true, prefinished: false, errorEmitted: false, emitClose: false, autoDestroy: true, closed: false, closeEmitted: false, allBuffers: true, allNoop: true, errored: null, writable: undefined, defaultEncoding: 'utf8', writecb: 'Function<nop>', afterWriteTickInfo: null, buffered: [], getBuffer: 'Function<getBuffer>', bufferedRequestCount: +0 }, allowHalfOpen: false, _maxListeners: undefined, _eventsCount: 6, _sockname: null, _pendingData: null, _pendingEncoding: '', server: null, _server: null, parser: null, _httpMessage: null, timeout: +0, constructor: 'Function<Socket>', _unrefTimer: 'Function<_unrefTimer>', _final: 'Function<anonymous>', setTimeout: 'Function<setStreamTimeout>', _onTimeout: 'Function<anonymous>', setNoDelay: 'Function<anonymous>', setKeepAlive: 'Function<anonymous>', address: 'Function<anonymous>', _connecting: false, pending: false, readyState: 'open', bufferSize: +0, _read: 'Function<anonymous>', end: 'Function<anonymous>', resetAndDestroy: 'Function<anonymous>', pause: 'Function<anonymous>', resume: 'Function<anonymous>', read: 'Function<anonymous>', destroySoon: 'Function<anonymous>', _destroy: 'Function<anonymous>', _reset: 'Function<anonymous>', _getpeername: 'Function<anonymous>', bytesRead: 7246, remoteAddress: '127.0.0.1', remoteFamily: 'IPv4', remotePort: 9002, _getsockname: 'Function<anonymous>', localAddress: '127.0.0.1', localPort: 53050, localFamily: 'IPv4', _writeGeneric: 'Function<anonymous>', _writev: 'Function<anonymous>', _write: 'Function<anonymous>', _bytesDispatched: 13376, bytesWritten: 13376, connect: 'Function<anonymous>', ref: 'Function<anonymous>', unref: 'Function<anonymous>', _handle: { reading: true, onconnection: null, open: 'Function<open>', bind: 'Function<bind>', listen: 'Function<listen>', connect: 'Function<connect>', bind6: 'Function<bind6>', connect6: 'Function<connect6>', getsockname: 'Function<getsockname>', getpeername: 'Function<getpeername>', setNoDelay: 'Function<setNoDelay>', setKeepAlive: 'Function<setKeepAlive>', reset: 'Function<reset>', constructor: 'Function<TCP>', owner: [Circular], writeQueueSize: +0, setBlocking: 'Function<setBlocking>', fd: 24, _externalStream: {}, bytesRead: 7246, bytesWritten: 13376, readStart: 'Function<readStart>', readStop: 'Function<readStop>', shutdown: 'Function<shutdown>', useUserBuffer: 'Function<useUserBuffer>', writev: 'Function<writev>', writeBuffer: 'Function<writeBuffer>', writeAsciiString: 'Function<writeAsciiString>', writeUtf8String: 'Function<writeUtf8String>', writeUcs2String: 'Function<writeUcs2String>', writeLatin1String: 'Function<writeLatin1String>', isStreamBase: true, onread: 'Function<onStreamRead>', close: 'Function<close>', hasRef: 'Function<hasRef>', ref: 'Function<ref>', unref: 'Function<unref>', getAsyncId: 'Function<getAsyncId>', asyncReset: 'Function<asyncReset>', getProviderType: 'Function<getProviderType>' }, write: 'Function<anonymous>', cork: 'Function<anonymous>', uncork: 'Function<anonymous>', setDefaultEncoding: 'Function<setDefaultEncoding>', destroy: 'Function<anonymous>', writable: true, writableHighWaterMark: 65536, writableObjectMode: false, writableBuffer: [], writableLength: +0, writableFinished: false, writableCorked: +0, writableEnded: false, writableNeedDrain: false, destroyed: false, _undestroy: 'Function<undestroy>', push: 'Function<anonymous>', unshift: 'Function<anonymous>', isPaused: 'Function<anonymous>', setEncoding: 'Function<anonymous>', pipe: 'Function<anonymous>', unpipe: 'Function<anonymous>', on: 'Function<anonymous>', addListener: 'Function<anonymous>', removeListener: 'Function<anonymous>', off: 'Function<anonymous>', removeAllListeners: 'Function<anonymous>', wrap: 'Function<anonymous>', iterator: 'Function<anonymous>', readable: true, readableDidRead: true, readableAborted: false, readableHighWaterMark: 65536, readableBuffer: [], readableFlowing: true, readableLength: +0, readableObjectMode: false, readableEncoding: null, errored: null, closed: false, readableEnded: false, drop: 'Function<drop>', filter: 'Function<filter>', flatMap: 'Function<flatMap>', map: 'Function<map>', take: 'Function<take>', compose: 'Function<compose>', every: 'Function<every>', forEach: 'Function<forEach>', reduce: 'Function<reduce>', toArray: 'Function<toArray>', some: 'Function<some>', find: 'Function<find>', eventNames: 'Function<eventNames>', setMaxListeners: 'Function<setMaxListeners>', getMaxListeners: 'Function<getMaxListeners>', emit: 'Function<emit>', prependListener: 'Function<prependListener>', once: 'Function<once>', prependOnceListener: 'Function<prependOnceListener>', listeners: 'Function<listeners>', rawListeners: 'Function<rawListeners>', listenerCount: 'Function<listenerCount>' }, _consuming: false, _dumped: false, req: { _events: { error: 'Function<anonymous>', finish: 'Function<requestOnFinish>' }, _eventsCount: 2, _maxListeners: undefined, outputData: [], outputSize: +0, writable: true, destroyed: true, _last: true, chunkedEncoding: false, shouldKeepAlive: true, maxRequestsOnConnectionReached: false, _defaultKeepAlive: true, useChunkedEncodingByDefault: false, sendDate: false, _removedConnection: false, _removedContLen: false, _removedTE: false, strictContentLength: false, _contentLength: +0, _hasBody: true, _trailer: '', finished: true, _headerSent: true, _closed: true, _header: 'GET /commerce-deliverables/products/5B340294-B6B6-4ADA-8BA6-FE771F8C77F9/CoverPhoto.PNG?x-id=GetObject HTTP/1.1\r\nx-amz-checksum-mode: ENABLED\r\nx-amz-user-agent: aws-sdk-js/3.1188.0\r\nuser-agent: aws-sdk-js/3.1188.0 ua/2.1 os/linux#6.1.158+ lang/js md/nodejs#22.22.3 api/s3#3.1188.0 m/N,Z,b,E,e\r\nhost: 127.0.0.1:9002\r\namz-sdk-invocation-id: 691c777b-3ed0-40a2-8aff-755ecd4f753d\r\namz-sdk-request: attempt=1; max=3\r\nx-amz-date: 20261213T101247Z\r\nx-amz-content-sha256: e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855\r\nauthorization: AWS4-HMAC-SHA256 Credential=commerce/20261213/us-east-1/s3/aws4_request, SignedHeaders=amz-sdk-invocation-id;amz-sdk-request;host;x-amz-checksum-mode;x-amz-content-sha256;x-amz-date;x-amz-user-agent, Signature=86b69b93eedacae07b96fcc266af267b728469190080c75da94294e0346bde63\r\nConnection: keep-alive\r\n\r\n', _keepAliveTimeout: +0, _onPendingData: 'Function<nop>', agent: { _events: { free: 'Function<anonymous>', newListener: 'Function<maybeEnableKeylog>' }, _eventsCount: 2, _maxListeners: undefined, options: { keepAlive: true, maxSockets: 50, noDelay: true, path: null }, defaultPort: 80, protocol: 'http:', requests: {}, sockets: {}, freeSockets: { '127.0.0.1:9002:': [ { connecting: false, _hadError: false, _parent: null, _host: null, _closeAfterHandlingError: false, _events: { close: 'Function<onClose>', error: 'Function<bound onceWrapper>', prefinish: undefined, finish: undefined, drain: undefined, data: undefined, end: 'Function<onReadableStreamEnd>', readable: undefined, connect: undefined, free: 'Function<onFree>', timeout: 'Function<onTimeout>', agentRemove: 'Function<onRemove>' }, _readableState: { highWaterMark: 65536, buffer: [], bufferIndex: +0, length: +0, pipes: [], awaitDrainWriters: null, constructor: 'Function<ReadableState>', objectMode: false, ended: false, endEmitted: false, reading: true, constructed: true, sync: false, needReadable: true, emittedReadable: false, readableListening: false, resumeScheduled: false, errorEmitted: false, emitClose: false, autoDestroy: true, destroyed: false, closed: false, closeEmitted: false, multiAwaitDrain: false, readingMore: false, dataEmitted: true, errored: null, defaultEncoding: 'utf8', decoder: null, encoding: null, flowing: true, pipesCount: +0, paused: false }, _writableState: { highWaterMark: 65536, length: +0, corked: +0, onwrite: 'Function<bound onwrite>', writelen: +0, bufferedIndex: +0, pendingcb: +0, constructor: 'Function<WritableState>', objectMode: false, finalCalled: false, needDrain: false, ending: false, ended: false, finished: false, destroyed: false, decodeStrings: false, writing: false, sync: false, bufferProcessing: false, constructed: true, prefinished: false, errorEmitted: false, emitClose: false, autoDestroy: true, closed: false, closeEmitted: false, allBuffers: true, allNoop: true, errored: null, writable: undefined, defaultEncoding: 'utf8', writecb: 'Function<nop>', afterWriteTickInfo: null, buffered: [], getBuffer: 'Function<getBuffer>', bufferedRequestCount: +0 }, allowHalfOpen: false, _maxListeners: undefined, _eventsCount: 6, _sockname: null, _pendingData: null, _pendingEncoding: '', server: null, _server: null, parser: null, _httpMessage: null, timeout: +0, constructor: 'Function<Socket>', _unrefTimer: 'Function<_unrefTimer>', _final: 'Function<anonymous>', setTimeout: 'Function<setStreamTimeout>', _onTimeout: 'Function<anonymous>', setNoDelay: 'Function<anonymous>', setKeepAlive: 'Function<anonymous>', address: 'Function<anonymous>', _connecting: false, pending: false, readyState: 'open', bufferSize: +0, _read: 'Function<anonymous>', end: 'Function<anonymous>', resetAndDestroy: 'Function<anonymous>', pause: 'Function<anonymous>', resume: 'Function<anonymous>', read: 'Function<anonymous>', destroySoon: 'Function<anonymous>', _destroy: 'Function<anonymous>', _reset: 'Function<anonymous>', _getpeername: 'Function<anonymous>', bytesRead: 7246, remoteAddress: '127.0.0.1', remoteFamily: 'IPv4', remotePort: 9002, _getsockname: 'Function<anonymous>', localAddress: '127.0.0.1', localPort: 53050, localFamily: 'IPv4', _writeGeneric: 'Function<anonymous>', _writev: 'Function<anonymous>', _write: 'Function<anonymous>', _bytesDispatched: 13376, bytesWritten: 13376, connect: 'Function<anonymous>', ref: 'Function<anonymous>', unref: 'Function<anonymous>', _handle: { reading: true, onconnection: null, open: 'Function<open>', bind: 'Function<bind>', listen: 'Function<listen>', connect: 'Function<connect>', bind6: 'Function<bind6>', connect6: 'Function<connect6>', getsockname: 'Function<getsockname>', getpeername: 'Function<getpeername>', setNoDelay: 'Function<setNoDelay>', setKeepAlive: 'Function<setKeepAlive>', reset: 'Function<reset>', constructor: 'Function<TCP>', owner: [Circular], writeQueueSize: +0, setBlocking: 'Function<setBlocking>', fd: 24, _externalStream: {}, bytesRead: 7246, bytesWritten: 13376, readStart: 'Function<readStart>', readStop: 'Function<readStop>', shutdown: 'Function<shutdown>', useUserBuffer: 'Function<useUserBuffer>', writev: 'Function<writev>', writeBuffer: 'Function<writeBuffer>', writeAsciiString: 'Function<writeAsciiString>', writeUtf8String: 'Function<writeUtf8String>', writeUcs2String: 'Function<writeUcs2String>', writeLatin1String: 'Function<writeLatin1String>', isStreamBase: true, onread: 'Function<onStreamRead>', close: 'Function<close>', hasRef: 'Function<hasRef>', ref: 'Function<ref>', unref: 'Function<unref>', getAsyncId: 'Function<getAsyncId>', asyncReset: 'Function<asyncReset>', getProviderType: 'Function<getProviderType>' }, write: 'Function<anonymous>', cork: 'Function<anonymous>', uncork: 'Function<anonymous>', setDefaultEncoding: 'Function<setDefaultEncoding>', destroy: 'Function<anonymous>', writable: true, writableHighWaterMark: 65536, writableObjectMode: false, writableBuffer: [], writableLength: +0, writableFinished: false, writableCorked: +0, writableEnded: false, writableNeedDrain: false, destroyed: false, _undestroy: 'Function<undestroy>', push: 'Function<anonymous>', unshift: 'Function<anonymous>', isPaused: 'Function<anonymous>', setEncoding: 'Function<anonymous>', pipe: 'Function<anonymous>', unpipe: 'Function<anonymous>', on: 'Function<anonymous>', addListener: 'Function<anonymous>', removeListener: 'Function<anonymous>', off: 'Function<anonymous>', removeAllListeners: 'Function<anonymous>', wrap: 'Function<anonymous>', iterator: 'Function<anonymous>', readable: true, readableDidRead: true, readableAborted: false, readableHighWaterMark: 65536, readableBuffer: [], readableFlowing: true, readableLength: +0, readableObjectMode: false, readableEncoding: null, errored: null, closed: false, readableEnded: false, drop: 'Function<drop>', filter: 'Function<filter>', flatMap: 'Function<flatMap>', map: 'Function<map>', take: 'Function<take>', compose: 'Function<compose>', every: 'Function<every>', forEach: 'Function<forEach>', reduce: 'Function<reduce>', toArray: 'Function<toArray>', some: 'Function<some>', find: 'Function<find>', eventNames: 'Function<eventNames>', setMaxListeners: 'Function<setMaxListeners>', getMaxListeners: 'Function<getMaxListeners>', emit: 'Function<emit>', prependListener: 'Function<prependListener>', once: 'Function<once>', prependOnceListener: 'Function<prependOnceListener>', listeners: 'Function<listeners>', rawListeners: 'Function<rawListeners>', listenerCount: 'Function<listenerCount>' } ] }, keepAliveMsecs: 1000, keepAlive: true, maxSockets: 50, maxFreeSockets: 256, scheduling: 'lifo', maxTotalSockets: Infinity, totalSocketCount: 1, agentKeepAliveTimeoutBuffer: 1000, constructor: 'Function<Agent>', createConnection: 'Function<createConnection>', getName: 'Function<getName>', addRequest: 'Function<addRequest>', createSocket: 'Function<createSocket>', removeSocket: 'Function<removeSocket>', keepSocketAlive: 'Function<keepSocketAlive>', reuseSocket: 'Function<reuseSocket>', destroy: 'Function<destroy>', setMaxListeners: 'Function<setMaxListeners>', getMaxListeners: 'Function<getMaxListeners>', emit: 'Function<emit>', addListener: 'Function<addListener>', on: 'Function<addListener>', prependListener: 'Function<prependListener>', once: 'Function<once>', prependOnceListener: 'Function<prependOnceListener>', removeListener: 'Function<removeListener>', off: 'Function<removeListener>', removeAllListeners: 'Function<removeAllListeners>', listeners: 'Function<listeners>', rawListeners: 'Function<rawListeners>', listenerCount: 'Function<listenerCount>', eventNames: 'Function<eventNames>' }, socketPath: undefined, method: 'GET', maxHeaderSize: undefined, insecureHTTPParser: undefined, joinDuplicateHeaders: undefined, path: '/commerce-deliverables/products/5B340294-B6B6-4ADA-8BA6-FE771F8C77F9/CoverPhoto.PNG?x-id=GetObject', _ended: true, res: [Circular], aborted: false, timeoutCb: null, upgradeOrConnect: false, parser: null, maxHeadersCount: null, reusedSocket: true, host: '127.0.0.1', protocol: 'http:', constructor: 'Function<ClientRequest>', _finish: 'Function<_finish>', _implicitHeader: 'Function<_implicitHeader>', abort: 'Function<abort>', destroy: 'Function<destroy>', onSocket: 'Function<onSocket>', _deferToConnect: 'Function<_deferToConnect>', setTimeout: 'Function<setTimeout>', setNoDelay: 'Function<setNoDelay>', setSocketKeepAlive: 'Function<setSocketKeepAlive>', clearTimeout: 'Function<clearTimeout>', errored: null, closed: true, writableFinished: true, writableObjectMode: false, writableLength: +0, writableHighWaterMark: 65536, writableCorked: +0, _headers: { 'x-amz-checksum-mode': 'ENABLED', 'x-amz-user-agent': 'aws-sdk-js/3.1188.0', 'user-agent': 'aws-sdk-js/3.1188.0 ua/2.1 os/linux#6.1.158+ lang/js md/nodejs#22.22.3 api/s3#3.1188.0 m/N,Z,b,E,e', host: '127.0.0.1:9002', 'amz-sdk-invocation-id': '691c777b-3ed0-40a2-8aff-755ecd4f753d', 'amz-sdk-request': 'attempt=1; max=3', 'x-amz-date': '20261213T101247Z', 'x-amz-content-sha256': 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855', authorization: 'AWS4-HMAC-SHA256 Credential=commerce/20261213/us-east-1/s3/aws4_request, SignedHeaders=amz-sdk-invocation-id;amz-sdk-request;host;x-amz-checksum-mode;x-amz-content-sha256;x-amz-date;x-amz-user-agent, Signature=86b69b93eedacae07b96fcc266af267b728469190080c75da94294e0346bde63' }, connection: { connecting: false, _hadError: false, _parent: null, _host: null, _closeAfterHandlingError: false, _events: { close: 'Function<onClose>', error: 'Function<bound onceWrapper>', prefinish: undefined, finish: undefined, drain: undefined, data: undefined, end: 'Function<onReadableStreamEnd>', readable: undefined, connect: undefined, free: 'Function<onFree>', timeout: 'Function<onTimeout>', agentRemove: 'Function<onRemove>' }, _readableState: { highWaterMark: 65536, buffer: [], bufferIndex: +0, length: +0, pipes: [], awaitDrainWriters: null, constructor: 'Function<ReadableState>', objectMode: false, ended: false, endEmitted: false, reading: true, constructed: true, sync: false, needReadable: true, emittedReadable: false, readableListening: false, resumeScheduled: false, errorEmitted: false, emitClose: false, autoDestroy: true, destroyed: false, closed: false, closeEmitted: false, multiAwaitDrain: false, readingMore: false, dataEmitted: true, errored: null, defaultEncoding: 'utf8', decoder: null, encoding: null, flowing: true, pipesCount: +0, paused: false }, _writableState: { highWaterMark: 65536, length: +0, corked: +0, onwrite: 'Function<bound onwrite>', writelen: +0, bufferedIndex: +0, pendingcb: +0, constructor: 'Function<WritableState>', objectMode: false, finalCalled: false, needDrain: false, ending: false, ended: false, finished: false, destroyed: false, decodeStrings: false, writing: false, sync: false, bufferProcessing: false, constructed: true, prefinished: false, errorEmitted: false, emitClose: false, autoDestroy: true, closed: false, closeEmitted: false, allBuffers: true, allNoop: true, errored: null, writable: undefined, defaultEncoding: 'utf8', writecb: 'Function<nop>', afterWriteTickInfo: null, buffered: [], getBuffer: 'Function<getBuffer>', bufferedRequestCount: +0 }, allowHalfOpen: false, _maxListeners: undefined, _eventsCount: 6, _sockname: null, _pendingData: null, _pendingEncoding: '', server: null, _server: null, parser: null, _httpMessage: null, timeout: +0, constructor: 'Function<Socket>', _unrefTimer: 'Function<_unrefTimer>', _final: 'Function<anonymous>', setTimeout: 'Function<setStreamTimeout>', _onTimeout: 'Function<anonymous>', setNoDelay: 'Function<anonymous>', setKeepAlive: 'Function<anonymous>', address: 'Function<anonymous>', _connecting: false, pending: false, readyState: 'open', bufferSize: +0, _read: 'Function<anonymous>', end: 'Function<anonymous>', resetAndDestroy: 'Function<anonymous>', pause: 'Function<anonymous>', resume: 'Function<anonymous>', read: 'Function<anonymous>', destroySoon: 'Function<anonymous>', _destroy: 'Function<anonymous>', _reset: 'Function<anonymous>', _getpeername: 'Function<anonymous>', bytesRead: 7246, remoteAddress: '127.0.0.1', remoteFamily: 'IPv4', remotePort: 9002, _getsockname: 'Function<anonymous>', localAddress: '127.0.0.1', localPort: 53050, localFamily: 'IPv4', _writeGeneric: 'Function<anonymous>', _writev: 'Function<anonymous>', _write: 'Function<anonymous>', _bytesDispatched: 13376, bytesWritten: 13376, connect: 'Function<anonymous>', ref: 'Function<anonymous>', unref: 'Function<anonymous>', _handle: { reading: true, onconnection: null, open: 'Function<open>', bind: 'Function<bind>', listen: 'Function<listen>', connect: 'Function<connect>', bind6: 'Function<bind6>', connect6: 'Function<connect6>', getsockname: 'Function<getsockname>', getpeername: 'Function<getpeername>', setNoDelay: 'Function<setNoDelay>', setKeepAlive: 'Function<setKeepAlive>', reset: 'Function<reset>', constructor: 'Function<TCP>', owner: [Circular], writeQueueSize: +0, setBlocking: 'Function<setBlocking>', fd: 24, _externalStream: {}, bytesRead: 7246, bytesWritten: 13376, readStart: 'Function<readStart>', readStop: 'Function<readStop>', shutdown: 'Function<shutdown>', useUserBuffer: 'Function<useUserBuffer>', writev: 'Function<writev>', writeBuffer: 'Function<writeBuffer>', writeAsciiString: 'Function<writeAsciiString>', writeUtf8String: 'Function<writeUtf8String>', writeUcs2String: 'Function<writeUcs2String>', writeLatin1String: 'Function<writeLatin1String>', isStreamBase: true, onread: 'Function<onStreamRead>', close: 'Function<close>', hasRef: 'Function<hasRef>', ref: 'Function<ref>', unref: 'Function<unref>', getAsyncId: 'Function<getAsyncId>', asyncReset: 'Function<asyncReset>', getProviderType: 'Function<getProviderType>' }, write: 'Function<anonymous>', cork: 'Function<anonymous>', uncork: 'Function<anonymous>', setDefaultEncoding: 'Function<setDefaultEncoding>', destroy: 'Function<anonymous>', writable: true, writableHighWaterMark: 65536, writableObjectMode: false, writableBuffer: [], writableLength: +0, writableFinished: false, writableCorked: +0, writableEnded: false, writableNeedDrain: false, destroyed: false, _undestroy: 'Function<undestroy>', push: 'Function<anonymous>', unshift: 'Function<anonymous>', isPaused: 'Function<anonymous>', setEncoding: 'Function<anonymous>', pipe: 'Function<anonymous>', unpipe: 'Function<anonymous>', on: 'Function<anonymous>', addListener: 'Function<anonymous>', removeListener: 'Function<anonymous>', off: 'Function<anonymous>', removeAllListeners: 'Function<anonymous>', wrap: 'Function<anonymous>', iterator: 'Function<anonymous>', readable: true, readableDidRead: true, readableAborted: false, readableHighWaterMark: 65536, readableBuffer: [], readableFlowing: true, readableLength: +0, readableObjectMode: false, readableEncoding: null, errored: null, closed: false, readableEnded: false, drop: 'Function<drop>', filter: 'Function<filter>', flatMap: 'Function<flatMap>', map: 'Function<map>', take: 'Function<take>', compose: 'Function<compose>', every: 'Function<every>', forEach: 'Function<forEach>', reduce: 'Function<reduce>', toArray: 'Function<toArray>', some: 'Function<some>', find: 'Function<find>', eventNames: 'Function<eventNames>', setMaxListeners: 'Function<setMaxListeners>', getMaxListeners: 'Function<getMaxListeners>', emit: 'Function<emit>', prependListener: 'Function<prependListener>', once: 'Function<once>', prependOnceListener: 'Function<prependOnceListener>', listeners: 'Function<listeners>', rawListeners: 'Function<rawListeners>', listenerCount: 'Function<listenerCount>' }, socket: { connecting: false, _hadError: false, _parent: null, _host: null, _closeAfterHandlingError: false, _events: { close: 'Function<onClose>', error: 'Function<bound onceWrapper>', prefinish: undefined, finish: undefined, drain: undefined, data: undefined, end: 'Function<onReadableStreamEnd>', readable: undefined, connect: undefined, free: 'Function<onFree>', timeout: 'Function<onTimeout>', agentRemove: 'Function<onRemove>' }, _readableState: { highWaterMark: 65536, buffer: [], bufferIndex: +0, length: +0, pipes: [], awaitDrainWriters: null, constructor: 'Function<ReadableState>', objectMode: false, ended: false, endEmitted: false, reading: true, constructed: true, sync: false, needReadable: true, emittedReadable: false, readableListening: false, resumeScheduled: false, errorEmitted: false, emitClose: false, autoDestroy: true, destroyed: false, closed: false, closeEmitted: false, multiAwaitDrain: false, readingMore: false, dataEmitted: true, errored: null, defaultEncoding: 'utf8', decoder: null, encoding: null, flowing: true, pipesCount: +0, paused: false }, _writableState: { highWaterMark: 65536, length: +0, corked: +0, onwrite: 'Function<bound onwrite>', writelen: +0, bufferedIndex: +0, pendingcb: +0, constructor: 'Function<WritableState>', objectMode: false, finalCalled: false, needDrain: false, ending: false, ended: false, finished: false, destroyed: false, decodeStrings: false, writing: false, sync: false, bufferProcessing: false, constructed: true, prefinished: false, errorEmitted: false, emitClose: false, autoDestroy: true, closed: false, closeEmitted: false, allBuffers: true, allNoop: true, errored: null, writable: undefined, defaultEncoding: 'utf8', writecb: 'Function<nop>', afterWriteTickInfo: null, buffered: [], getBuffer: 'Function<getBuffer>', bufferedRequestCount: +0 }, allowHalfOpen: false, _maxListeners: undefined, _eventsCount: 6, _sockname: null, _pendingData: null, _pendingEncoding: '', server: null, _server: null, parser: null, _httpMessage: null, timeout: +0, constructor: 'Function<Socket>', _unrefTimer: 'Function<_unrefTimer>', _final: 'Function<anonymous>', setTimeout: 'Function<setStreamTimeout>', _onTimeout: 'Function<anonymous>', setNoDelay: 'Function<anonymous>', setKeepAlive: 'Function<anonymous>', address: 'Function<anonymous>', _connecting: false, pending: false, readyState: 'open', bufferSize: +0, _read: 'Function<anonymous>', end: 'Function<anonymous>', resetAndDestroy: 'Function<anonymous>', pause: 'Function<anonymous>', resume: 'Function<anonymous>', read: 'Function<anonymous>', destroySoon: 'Function<anonymous>', _destroy: 'Function<anonymous>', _reset: 'Function<anonymous>', _getpeername: 'Function<anonymous>', bytesRead: 7246, remoteAddress: '127.0.0.1', remoteFamily: 'IPv4', remotePort: 9002, _getsockname: 'Function<anonymous>', localAddress: '127.0.0.1', localPort: 53050, localFamily: 'IPv4', _writeGeneric: 'Function<anonymous>', _writev: 'Function<anonymous>', _write: 'Function<anonymous>', _bytesDispatched: 13376, bytesWritten: 13376, connect: 'Function<anonymous>', ref: 'Function<anonymous>', unref: 'Function<anonymous>', _handle: { reading: true, onconnection: null, open: 'Function<open>', bind: 'Function<bind>', listen: 'Function<listen>', connect: 'Function<connect>', bind6: 'Function<bind6>', connect6: 'Function<connect6>', getsockname: 'Function<getsockname>', getpeername: 'Function<getpeername>', setNoDelay: 'Function<setNoDelay>', setKeepAlive: 'Function<setKeepAlive>', reset: 'Function<reset>', constructor: 'Function<TCP>', owner: [Circular], writeQueueSize: +0, setBlocking: 'Function<setBlocking>', fd: 24, _externalStream: {}, bytesRead: 7246, bytesWritten: 13376, readStart: 'Function<readStart>', readStop: 'Function<readStop>', shutdown: 'Function<shutdown>', useUserBuffer: 'Function<useUserBuffer>', writev: 'Function<writev>', writeBuffer: 'Function<writeBuffer>', writeAsciiString: 'Function<writeAsciiString>', writeUtf8String: 'Function<writeUtf8String>', writeUcs2String: 'Function<writeUcs2String>', writeLatin1String: 'Function<writeLatin1String>', isStreamBase: true, onread: 'Function<onStreamRead>', close: 'Function<close>', hasRef: 'Function<hasRef>', ref: 'Function<ref>', unref: 'Function<unref>', getAsyncId: 'Function<getAsyncId>', asyncReset: 'Function<asyncReset>', getProviderType: 'Function<getProviderType>' }, write: 'Function<anonymous>', cork: 'Function<anonymous>', uncork: 'Function<anonymous>', setDefaultEncoding: 'Function<setDefaultEncoding>', destroy: 'Function<anonymous>', writable: true, writableHighWaterMark: 65536, writableObjectMode: false, writableBuffer: [], writableLength: +0, writableFinished: false, writableCorked: +0, writableEnded: false, writableNeedDrain: false, destroyed: false, _undestroy: 'Function<undestroy>', push: 'Function<anonymous>', unshift: 'Function<anonymous>', isPaused: 'Function<anonymous>', setEncoding: 'Function<anonymous>', pipe: 'Function<anonymous>', unpipe: 'Function<anonymous>', on: 'Function<anonymous>', addListener: 'Function<anonymous>', removeListener: 'Function<anonymous>', off: 'Function<anonymous>', removeAllListeners: 'Function<anonymous>', wrap: 'Function<anonymous>', iterator: 'Function<anonymous>', readable: true, readableDidRead: true, readableAborted: false, readableHighWaterMark: 65536, readableBuffer: [], readableFlowing: true, readableLength: +0, readableObjectMode: false, readableEncoding: null, errored: null, closed: false, readableEnded: false, drop: 'Function<drop>', filter: 'Function<filter>', flatMap: 'Function<flatMap>', map: 'Function<map>', take: 'Function<take>', compose: 'Function<compose>', every: 'Function<every>', forEach: 'Function<forEach>', reduce: 'Function<reduce>', toArray: 'Function<toArray>', some: 'Function<some>', find: 'Function<find>', eventNames: 'Function<eventNames>', setMaxListeners: 'Function<setMaxListeners>', getMaxListeners: 'Function<getMaxListeners>', emit: 'Function<emit>', prependListener: 'Function<prependListener>', once: 'Function<once>', prependOnceListener: 'Function<prependOnceListener>', listeners: 'Function<listeners>', rawListeners: 'Function<rawListeners>', listenerCount: 'Function<listenerCount>' }, _headerNames: { 'x-amz-checksum-mode': 'x-amz-checksum-mode', 'x-amz-user-agent': 'x-amz-user-agent', 'user-agent': 'user-agent', host: 'host', 'amz-sdk-invocation-id': 'amz-sdk-invocation-id', 'amz-sdk-request': 'amz-sdk-request', 'x-amz-date': 'x-amz-date', 'x-amz-content-sha256': 'x-amz-content-sha256', authorization: 'authorization' }, _renderHeaders: 'Function<_renderHeaders>', cork: 'Function<cork>', uncork: 'Function<uncork>', _send: 'Function<_send>', _writeRaw: 'Function<_writeRaw>', _storeHeader: 'Function<_storeHeader>', setHeader: 'Function<setHeader>', setHeaders: 'Function<setHeaders>', appendHeader: 'Function<appendHeader>', getHeader: 'Function<getHeader>', getHeaderNames: 'Function<getHeaderNames>', getRawHeaderNames: 'Function<getRawHeaderNames>', getHeaders: 'Function<getHeaders>', hasHeader: 'Function<hasHeader>', removeHeader: 'Function<removeHeader>', headersSent: true, writableEnded: true, writableNeedDrain: false, write: 'Function<write>', addTrailers: 'Function<addTrailers>', end: 'Function<end>', _flush: 'Function<_flush>', _flushOutput: 'Function<_flushOutput>', flushHeaders: 'Function<flushHeaders>', pipe: 'Function<pipe>', eventNames: 'Function<eventNames>', setMaxListeners: 'Function<setMaxListeners>', getMaxListeners: 'Function<getMaxListeners>', emit: 'Function<emit>', addListener: 'Function<addListener>', on: 'Function<addListener>', prependListener: 'Function<prependListener>', once: 'Function<once>', prependOnceListener: 'Function<prependOnceListener>', removeListener: 'Function<removeListener>', off: 'Function<removeListener>', removeAllListeners: 'Function<removeAllListeners>', listeners: 'Function<listeners>', rawListeners: 'Function<rawListeners>', listenerCount: 'Function<listenerCount>' }, _eventsCount: 2, constructor: 'Function<IncomingMessage>', connection: null, headers: { 'accept-ranges': 'bytes', 'content-length': '469', 'content-type': 'application/xml', server: 'MinIO', 'strict-transport-security': 'max-age=31536000; includeSubDomains', vary: 'Origin, Accept-Encoding', 'x-amz-id-2': 'fad4b3083214c3b0ad28cc0f83fd770a8fd5fb5e47b065bc7cae01b61e817e1a', 'x-amz-request-id': '18F0C88EDBC9869A', 'x-content-type-options': 'nosniff', 'x-xss-protection': '1; mode=block', date: 'Sun, 13 Dec 2026 10:12:47 GMT' }, headersDistinct: { 'accept-ranges': [ 'bytes' ], 'content-length': [ '469' ], 'content-type': [ 'application/xml' ], server: [ 'MinIO' ], 'strict-transport-security': [ 'max-age=31536000; includeSubDomains' ], vary: [ 'Origin', 'Accept-Encoding' ], 'x-amz-id-2': [ 'fad4b3083214c3b0ad28cc0f83fd770a8fd5fb5e47b065bc7cae01b61e817e1a' ], 'x-amz-request-id': [ '18F0C88EDBC9869A' ], 'x-content-type-options': [ 'nosniff' ], 'x-xss-protection': [ '1; mode=block' ], date: [ 'Sun, 13 Dec 2026 10:12:47 GMT' ] }, trailers: {}, trailersDistinct: {}, setTimeout: 'Function<setTimeout>', _read: 'Function<_read>', _destroy: 'Function<_destroy>', _addHeaderLines: 'Function<_addHeaderLines>', _addHeaderLine: 'Function<_addHeaderLine>', _addHeaderLineDistinct: 'Function<_addHeaderLineDistinct>', _dump: 'Function<_dump>', destroy: 'Function<destroy>', _undestroy: 'Function<undestroy>', push: 'Function<anonymous>', unshift: 'Function<anonymous>', isPaused: 'Function<anonymous>', setEncoding: 'Function<anonymous>', read: 'Function<anonymous>', pipe: 'Function<anonymous>', unpipe: 'Function<anonymous>', on: 'Function<anonymous>', addListener: 'Function<anonymous>', removeListener: 'Function<anonymous>', off: 'Function<anonymous>', removeAllListeners: 'Function<anonymous>', resume: 'Function<anonymous>', pause: 'Function<anonymous>', wrap: 'Function<anonymous>', iterator: 'Function<anonymous>', readable: false, readableDidRead: true, readableAborted: false, readableHighWaterMark: 65536, readableBuffer: [], readableFlowing: false, readableLength: +0, readableObjectMode: false, readableEncoding: null, errored: null, closed: true, destroyed: true, readableEnded: true, drop: 'Function<drop>', filter: 'Function<filter>', flatMap: 'Function<flatMap>', map: 'Function<map>', take: 'Function<take>', compose: 'Function<compose>', every: 'Function<every>', forEach: 'Function<forEach>', reduce: 'Function<reduce>', toArray: 'Function<toArray>', some: 'Function<some>', find: 'Function<find>', eventNames: 'Function<eventNames>', setMaxListeners: 'Function<setMaxListeners>', getMaxListeners: 'Function<getMaxListeners>', emit: 'Function<emit>', prependListener: 'Function<prependListener>', once: 'Function<once>', prependOnceListener: 'Function<prependOnceListener>', listeners: 'Function<listeners>', rawListeners: 'Function<rawListeners>', listenerCount: 'Function<listenerCount>' }, constructor: 'Function<HttpResponse>' }, '$retryable': undefined, '$metadata': { httpStatusCode: 404, requestId: '18F0C88EDBC9869A', extendedRequestId: 'fad4b3083214c3b0ad28cc0f83fd770a8fd5fb5e47b065bc7cae01b61e817e1a', cfId: undefined, attempts: 1, totalRetryDelay: +0 }, Code: 'NoSuchKey', Key: 'products/5B340294-B6B6-4ADA-8BA6-FE771F8C77F9/CoverPhoto.PNG', BucketName: 'commerce-deliverables', Resource: '/commerce-deliverables/products/5B340294-B6B6-4ADA-8BA6-FE771F8C77F9/CoverPhoto.PNG', RequestId: '18F0C88EDBC9869A', HostId: 'fad4b3083214c3b0ad28cc0f83fd770a8fd5fb5e47b065bc7cae01b61e817e1a' }
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/5]⎯


 Test Files  1 failed (1)
      Tests  4 failed (4)
   Start at  10:12:45
   Duration  2.05s (transform 450ms, setup 23ms, collect 576ms, tests 1.08s, environment 0ms, prepare 147ms)
```

## Appended 2026-12-13T10:16:31.947Z

- **command**: `npx vitest run tests/unit/locale-profiles.test.ts --reporter verbose 2>&1`
- **exit**: 1

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "" / "always" 34ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings " " / "never" 3ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en," / "always" 3ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en,en" / "never" 3ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en,es-MX" / "never" 3ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "es-MX,en" / "never" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "es-MX,en" / "always" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "es" / "always" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en,fr" / "always" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en" / "" 12ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en" / "as-needed" 3ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "es-MX" / "false" 2ms
 ✓ tests/unit/locale-profiles.test.ts > defaults to both prefixed locales, English by default, with negotiation 115ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (always) > uses one canonical public path for metadata, pagination, email and API documentation 52ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (always) > rejects disabled paths; ignores conflicting headers and cookies, preserving the exact query 25ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (always) > keeps API, spec, CSP, status, headless and maintenance contracts separate from page prefixes 16ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (never) > uses one canonical public path for metadata, pagination, email and API documentation 7ms
 × tests/unit/locale-profiles.test.ts > en alone (never) > rejects disabled paths; ignores conflicting headers and cookies, preserving the exact query 24ms
   → expected 200 to be 308 // Object.is equality
 ✓ tests/unit/locale-profiles.test.ts > en alone (never) > keeps API, spec, CSP, status, headless and maintenance contracts separate from page prefixes 15ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (always) > uses one canonical public path for metadata, pagination, email and API documentation 6ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (always) > rejects disabled paths; ignores conflicting headers and cookies, preserving the exact query 16ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (always) > keeps API, spec, CSP, status, headless and maintenance contracts separate from page prefixes 14ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (never) > uses one canonical public path for metadata, pagination, email and API documentation 6ms
 × tests/unit/locale-profiles.test.ts > es-MX alone (never) > rejects disabled paths; ignores conflicting headers and cookies, preserving the exact query 13ms
   → expected 200 to be 308 // Object.is equality
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (never) > keeps API, spec, CSP, status, headless and maintenance contracts separate from page prefixes 16ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/locale-profiles.test.ts > en alone (never) > rejects disabled paths; ignores conflicting headers and cookies, preserving the exact query
 FAIL  tests/unit/locale-profiles.test.ts > es-MX alone (never) > rejects disabled paths; ignores conflicting headers and cookies, preserving the exact query
AssertionError: expected 200 to be 308 // Object.is equality

- Expected
+ Received

- 308
+ 200

 ❯ tests/unit/locale-profiles.test.ts:160:40
    158|             for (const alias of [legacy, tail].filter(Boolean)) {
    159|               const withSlash = middleware(request(`${alias}/${query}`…
    160|               expect(withSlash.status).toBe(308);
       |                                        ^
    161|               expect(withSlash.headers.get("location")).toBe(origin + …
    162|             }

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯


 Test Files  1 failed (1)
      Tests  2 failed | 23 passed (25)
   Start at  10:15:59
   Duration  890ms (transform 158ms, setup 22ms, collect 63ms, tests 398ms, environment 0ms, prepare 94ms)
```

## Appended 2026-12-13T10:16:31.947Z

- **command**: `export NEXT_PUBLIC_STOREFRONT_LOCALES=es-MX NEXT_PUBLIC_LOCALE_PREFIX=never; npm run build && npx playwright test tests/e2e/locale-profiles.spec.ts tests/e2e/storefront-smoke.spec.ts -g 'serves canonical|checks the built' --retries=0 2>&1`
- **exit**: 1

```text

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 51ms

  Creating an optimized production build ...
✓ Compiled successfully in 3.5s
  Running TypeScript ...
  Finished TypeScript in 14.5s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 123ms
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


Running 3 tests using 1 worker

  ✘  1 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › es-MX omitted › serves canonical pages, preserves legacy queries and rejects disabled paths (1.1s)
  ✘  2 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Release smoke › checks the built page profile, disabled URLs and admin login (937ms)
  ✘  3 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (571ms)


  1) [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › es-MX omitted › serves canonical pages, preserves legacy queries and rejects disabled paths

    Error: /es-MX/?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2

    expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34017/?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34017/es-MX?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      253 |           ]) {
      254 |             expect(response.status(), legacy).toBe(308);
    > 255 |             expect.soft(new URL(response.headers().location!, origin).href, legacy).toBe(target);
          |                                                                                     ^
      256 |           }
      257 |           const disabled = await get(`/${other}${path}/${query}`);
      258 |           expect.soft(disabled.status()).toBe(404);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:255:85

    Error: /es-MX/?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2

    expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34017/?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34017/es-MX?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      253 |           ]) {
      254 |             expect(response.status(), legacy).toBe(308);
    > 255 |             expect.soft(new URL(response.headers().location!, origin).href, legacy).toBe(target);
          |                                                                                     ^
      256 |           }
      257 |           const disabled = await get(`/${other}${path}/${query}`);
      258 |           expect.soft(disabled.status()).toBe(404);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:255:85

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: 404
    Received: 308

      256 |           }
      257 |           const disabled = await get(`/${other}${path}/${query}`);
    > 258 |           expect.soft(disabled.status()).toBe(404);
          |                                          ^
      259 |           expect.soft(disabled.headers().location).toBeUndefined();
      260 |           if (path) {
      261 |             const slash = await get(`${path}/${query}`);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:258:42

    Error: expect(received).toBeUndefined()

    Received: "/en?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      257 |           const disabled = await get(`/${other}${path}/${query}`);
      258 |           expect.soft(disabled.status()).toBe(404);
    > 259 |           expect.soft(disabled.headers().location).toBeUndefined();
          |                                                    ^
      260 |           if (path) {
      261 |             const slash = await get(`${path}/${query}`);
      262 |             expect.soft(slash.status()).toBe(308);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:259:52

    Error: /es-MX/catalog/?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2

    expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34017/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34017/es-MX/catalog?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      253 |           ]) {
      254 |             expect(response.status(), legacy).toBe(308);
    > 255 |             expect.soft(new URL(response.headers().location!, origin).href, legacy).toBe(target);
          |                                                                                     ^
      256 |           }
      257 |           const disabled = await get(`/${other}${path}/${query}`);
      258 |           expect.soft(disabled.status()).toBe(404);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:255:85

    Error: /es-MX/catalog/?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2

    expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34017/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34017/es-MX/catalog?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      253 |           ]) {
      254 |             expect(response.status(), legacy).toBe(308);
    > 255 |             expect.soft(new URL(response.headers().location!, origin).href, legacy).toBe(target);
          |                                                                                     ^
      256 |           }
      257 |           const disabled = await get(`/${other}${path}/${query}`);
      258 |           expect.soft(disabled.status()).toBe(404);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:255:85

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: 404
    Received: 308

      256 |           }
      257 |           const disabled = await get(`/${other}${path}/${query}`);
    > 258 |           expect.soft(disabled.status()).toBe(404);
          |                                          ^
      259 |           expect.soft(disabled.headers().location).toBeUndefined();
      260 |           if (path) {
      261 |             const slash = await get(`${path}/${query}`);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:258:42

    Error: expect(received).toBeUndefined()

    Received: "/en/catalog?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      257 |           const disabled = await get(`/${other}${path}/${query}`);
      258 |           expect.soft(disabled.status()).toBe(404);
    > 259 |           expect.soft(disabled.headers().location).toBeUndefined();
          |                                                    ^
      260 |           if (path) {
      261 |             const slash = await get(`${path}/${query}`);
      262 |             expect.soft(slash.status()).toBe(308);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:259:52

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34017/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34017/catalog?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      261 |             const slash = await get(`${path}/${query}`);
      262 |             expect.soft(slash.status()).toBe(308);
    > 263 |             expect.soft(new URL(slash.headers().location!, origin).href).toBe(target);
          |                                                                          ^
      264 |           }
      265 |         }
      266 |       }
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:263:74

    Error: /es-MX/cart/?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2

    expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34017/cart?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34017/es-MX/cart?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      253 |           ]) {
      254 |             expect(response.status(), legacy).toBe(308);
    > 255 |             expect.soft(new URL(response.headers().location!, origin).href, legacy).toBe(target);
          |                                                                                     ^
      256 |           }
      257 |           const disabled = await get(`/${other}${path}/${query}`);
      258 |           expect.soft(disabled.status()).toBe(404);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:255:85

    Error: /es-MX/cart/?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2

    expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34017/cart?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34017/es-MX/cart?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      253 |           ]) {
      254 |             expect(response.status(), legacy).toBe(308);
    > 255 |             expect.soft(new URL(response.headers().location!, origin).href, legacy).toBe(target);
          |                                                                                     ^
      256 |           }
      257 |           const disabled = await get(`/${other}${path}/${query}`);
      258 |           expect.soft(disabled.status()).toBe(404);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:255:85

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: 404
    Received: 308

      256 |           }
      257 |           const disabled = await get(`/${other}${path}/${query}`);
    > 258 |           expect.soft(disabled.status()).toBe(404);
          |                                          ^
      259 |           expect.soft(disabled.headers().location).toBeUndefined();
      260 |           if (path) {
      261 |             const slash = await get(`${path}/${query}`);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:258:42

    Error: expect(received).toBeUndefined()

    Received: "/en/cart?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      257 |           const disabled = await get(`/${other}${path}/${query}`);
      258 |           expect.soft(disabled.status()).toBe(404);
    > 259 |           expect.soft(disabled.headers().location).toBeUndefined();
          |                                                    ^
      260 |           if (path) {
      261 |             const slash = await get(`${path}/${query}`);
      262 |             expect.soft(slash.status()).toBe(308);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:259:52

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34017/cart?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34017/cart?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      261 |             const slash = await get(`${path}/${query}`);
      262 |             expect.soft(slash.status()).toBe(308);
    > 263 |             expect.soft(new URL(slash.headers().location!, origin).href).toBe(target);
          |                                                                          ^
      264 |           }
      265 |         }
      266 |       }
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:263:74

    Error: /es-MX/checkout/?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2

    expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34017/checkout?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34017/es-MX/checkout?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      253 |           ]) {
      254 |             expect(response.status(), legacy).toBe(308);
    > 255 |             expect.soft(new URL(response.headers().location!, origin).href, legacy).toBe(target);
          |                                                                                     ^
      256 |           }
      257 |           const disabled = await get(`/${other}${path}/${query}`);
      258 |           expect.soft(disabled.status()).toBe(404);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:255:85

    Error: /es-MX/checkout/?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2

    expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34017/checkout?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34017/es-MX/checkout?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      253 |           ]) {
      254 |             expect(response.status(), legacy).toBe(308);
    > 255 |             expect.soft(new URL(response.headers().location!, origin).href, legacy).toBe(target);
          |                                                                                     ^
      256 |           }
      257 |           const disabled = await get(`/${other}${path}/${query}`);
      258 |           expect.soft(disabled.status()).toBe(404);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:255:85

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: 404
    Received: 308

      256 |           }
      257 |           const disabled = await get(`/${other}${path}/${query}`);
    > 258 |           expect.soft(disabled.status()).toBe(404);
          |                                          ^
      259 |           expect.soft(disabled.headers().location).toBeUndefined();
      260 |           if (path) {
      261 |             const slash = await get(`${path}/${query}`);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:258:42

    Error: expect(received).toBeUndefined()

    Received: "/en/checkout?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      257 |           const disabled = await get(`/${other}${path}/${query}`);
      258 |           expect.soft(disabled.status()).toBe(404);
    > 259 |           expect.soft(disabled.headers().location).toBeUndefined();
          |                                                    ^
      260 |           if (path) {
      261 |             const slash = await get(`${path}/${query}`);
      262 |             expect.soft(slash.status()).toBe(308);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:259:52

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34017/checkout?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34017/checkout?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      261 |             const slash = await get(`${path}/${query}`);
      262 |             expect.soft(slash.status()).toBe(308);
    > 263 |             expect.soft(new URL(slash.headers().location!, origin).href).toBe(target);
          |                                                                          ^
      264 |           }
      265 |         }
      266 |       }
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:263:74

    Error: /es-MX/admin/?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2

    expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34017/admin?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34017/es-MX/admin?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      253 |           ]) {
      254 |             expect(response.status(), legacy).toBe(308);
    > 255 |             expect.soft(new URL(response.headers().location!, origin).href, legacy).toBe(target);
          |                                                                                     ^
      256 |           }
      257 |           const disabled = await get(`/${other}${path}/${query}`);
      258 |           expect.soft(disabled.status()).toBe(404);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:255:85

    Error: /es-MX/admin/?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2

    expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34017/admin?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34017/es-MX/admin?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      253 |           ]) {
      254 |             expect(response.status(), legacy).toBe(308);
    > 255 |             expect.soft(new URL(response.headers().location!, origin).href, legacy).toBe(target);
          |                                                                                     ^
      256 |           }
      257 |           const disabled = await get(`/${other}${path}/${query}`);
      258 |           expect.soft(disabled.status()).toBe(404);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:255:85

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: 404
    Received: 308

      256 |           }
      257 |           const disabled = await get(`/${other}${path}/${query}`);
    > 258 |           expect.soft(disabled.status()).toBe(404);
          |                                          ^
      259 |           expect.soft(disabled.headers().location).toBeUndefined();
      260 |           if (path) {
      261 |             const slash = await get(`${path}/${query}`);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:258:42

    Error: expect(received).toBeUndefined()

    Received: "/en/admin?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      257 |           const disabled = await get(`/${other}${path}/${query}`);
      258 |           expect.soft(disabled.status()).toBe(404);
    > 259 |           expect.soft(disabled.headers().location).toBeUndefined();
          |                                                    ^
      260 |           if (path) {
      261 |             const slash = await get(`${path}/${query}`);
      262 |             expect.soft(slash.status()).toBe(308);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:259:52

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34017/admin?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34017/admin?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      261 |             const slash = await get(`${path}/${query}`);
      262 |             expect.soft(slash.status()).toBe(308);
    > 263 |             expect.soft(new URL(slash.headers().location!, origin).href).toBe(target);
          |                                                                          ^
      264 |           }
      265 |         }
      266 |       }
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:263:74

    Error: /es-MX/account/?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2

    expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34017/account?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34017/es-MX/account?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      253 |           ]) {
      254 |             expect(response.status(), legacy).toBe(308);
    > 255 |             expect.soft(new URL(response.headers().location!, origin).href, legacy).toBe(target);
          |                                                                                     ^
      256 |           }
      257 |           const disabled = await get(`/${other}${path}/${query}`);
      258 |           expect.soft(disabled.status()).toBe(404);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:255:85

    Error: /es-MX/account/?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2

    expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34017/account?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34017/es-MX/account?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      253 |           ]) {
      254 |             expect(response.status(), legacy).toBe(308);
    > 255 |             expect.soft(new URL(response.headers().location!, origin).href, legacy).toBe(target);
          |                                                                                     ^
      256 |           }
      257 |           const disabled = await get(`/${other}${path}/${query}`);
      258 |           expect.soft(disabled.status()).toBe(404);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:255:85

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: 404
    Received: 308

      256 |           }
      257 |           const disabled = await get(`/${other}${path}/${query}`);
    > 258 |           expect.soft(disabled.status()).toBe(404);
          |                                          ^
      259 |           expect.soft(disabled.headers().location).toBeUndefined();
      260 |           if (path) {
      261 |             const slash = await get(`${path}/${query}`);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:258:42

    Error: expect(received).toBeUndefined()

    Received: "/en/account?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      257 |           const disabled = await get(`/${other}${path}/${query}`);
      258 |           expect.soft(disabled.status()).toBe(404);
    > 259 |           expect.soft(disabled.headers().location).toBeUndefined();
          |                                                    ^
      260 |           if (path) {
      261 |             const slash = await get(`${path}/${query}`);
      262 |             expect.soft(slash.status()).toBe(308);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:259:52

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34017/account?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34017/account?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      261 |             const slash = await get(`${path}/${query}`);
      262 |             expect.soft(slash.status()).toBe(308);
    > 263 |             expect.soft(new URL(slash.headers().location!, origin).href).toBe(target);
          |                                                                          ^
      264 |           }
      265 |         }
      266 |       }
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:263:74

    Error: /es-MX/privacy/?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2

    expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34017/privacy?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34017/es-MX/privacy?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      253 |           ]) {
      254 |             expect(response.status(), legacy).toBe(308);
    > 255 |             expect.soft(new URL(response.headers().location!, origin).href, legacy).toBe(target);
          |                                                                                     ^
      256 |           }
      257 |           const disabled = await get(`/${other}${path}/${query}`);
      258 |           expect.soft(disabled.status()).toBe(404);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:255:85

    Error: /es-MX/privacy/?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2

    expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34017/privacy?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34017/es-MX/privacy?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      253 |           ]) {
      254 |             expect(response.status(), legacy).toBe(308);
    > 255 |             expect.soft(new URL(response.headers().location!, origin).href, legacy).toBe(target);
          |                                                                                     ^
      256 |           }
      257 |           const disabled = await get(`/${other}${path}/${query}`);
      258 |           expect.soft(disabled.status()).toBe(404);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:255:85

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: 404
    Received: 308

      256 |           }
      257 |           const disabled = await get(`/${other}${path}/${query}`);
    > 258 |           expect.soft(disabled.status()).toBe(404);
          |                                          ^
      259 |           expect.soft(disabled.headers().location).toBeUndefined();
      260 |           if (path) {
      261 |             const slash = await get(`${path}/${query}`);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:258:42

    Error: expect(received).toBeUndefined()

    Received: "/en/privacy?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      257 |           const disabled = await get(`/${other}${path}/${query}`);
      258 |           expect.soft(disabled.status()).toBe(404);
    > 259 |           expect.soft(disabled.headers().location).toBeUndefined();
          |                                                    ^
      260 |           if (path) {
      261 |             const slash = await get(`${path}/${query}`);
      262 |             expect.soft(slash.status()).toBe(308);
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:259:52

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34017/privacy?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34017/privacy?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1%202"

      261 |             const slash = await get(`${path}/${query}`);
      262 |             expect.soft(slash.status()).toBe(308);
    > 263 |             expect.soft(new URL(slash.headers().location!, origin).href).toBe(target);
          |                                                                          ^
      264 |           }
      265 |         }
      266 |       }
        at /home/user/com/tests/e2e/locale-profiles.spec.ts:263:74

    attachment #1: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/locale-profiles-es-MX-omit-a749d--and-rejects-disabled-paths-chromium/test-failed-1.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/locale-profiles-es-MX-omit-a749d--and-rejects-disabled-paths-chromium/error-context.md

  2) [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Release smoke › checks the built page profile, disabled URLs and admin login

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: "es-MX:never"
    Received: null

      21 |       expect
      22 |         .soft(health.headers.get("x-commerce-storefront"))
    > 23 |         .toBe(`${profile.locales.join(",")}:${profile.localePrefix}`);
         |          ^
      24 |       const { checks, home } = await probeStorefront({
      25 |         profile,
      26 |         baseUrl: SMOKE_ORIGIN,
        at /home/user/com/tests/e2e/storefront-smoke.spec.ts:23:10

    Error Context: test-results/storefront-smoke-Release-s-8296f-sabled-URLs-and-admin-login-chromium/error-context.md

  3) [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Contract smoke › checks the built page profile, disabled URLs and admin login

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: "es-MX:never"
    Received: null

      21 |       expect
      22 |         .soft(health.headers.get("x-commerce-storefront"))
    > 23 |         .toBe(`${profile.locales.join(",")}:${profile.localePrefix}`);
         |          ^
      24 |       const { checks, home } = await probeStorefront({
      25 |         profile,
      26 |         baseUrl: SMOKE_ORIGIN,
        at /home/user/com/tests/e2e/storefront-smoke.spec.ts:23:10

    Error Context: test-results/storefront-smoke-Contract--07112-sabled-URLs-and-admin-login-chromium/error-context.md

  3 failed
    [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › es-MX omitted › serves canonical pages, preserves legacy queries and rejects disabled paths
    [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Release smoke › checks the built page profile, disabled URLs and admin login
    [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Contract smoke › checks the built page profile, disabled URLs and admin login

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
```

## Appended 2026-12-13T10:17:30.869Z

- **command**: `npx vitest run tests/unit/storefront-smoke.test.ts --reporter verbose 2>&1`
- **exit**: 1

```text

 RUN  v3.2.7 /home/user/com

stderr | tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > checks the returned marker es-MX:never before promotion and persists the verified candidate
[release:vercel] autoAssignCustomDomains is enabled; verify Vercel production-branch auto-deploy behavior before the next production push. This workflow does not change the project setting.

stderr | tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"compiled":"en:always"}
[release:vercel] autoAssignCustomDomains is enabled; verify Vercel production-branch auto-deploy behavior before the next production push. This workflow does not change the project setting.

stderr | tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"compiled":null}
[release:vercel] autoAssignCustomDomains is enabled; verify Vercel production-branch auto-deploy behavior before the next production push. This workflow does not change the project setting.

stderr | tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildStatus":307}
[release:vercel] autoAssignCustomDomains is enabled; verify Vercel production-branch auto-deploy behavior before the next production push. This workflow does not change the project setting.

stderr | tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildStatus":401}
[release:vercel] autoAssignCustomDomains is enabled; verify Vercel production-branch auto-deploy behavior before the next production push. This workflow does not change the project setting.

stderr | tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildUrl":"fixture.vercel.app.example.com"}
[release:vercel] autoAssignCustomDomains is enabled; verify Vercel production-branch auto-deploy behavior before the next production push. This workflow does not change the project setting.

stderr | tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildUrl":"https://ignored@fixture.vercel.app"}
[release:vercel] autoAssignCustomDomains is enabled; verify Vercel production-branch auto-deploy behavior before the next production push. This workflow does not change the project setting.

 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > records only validated, public deployment metadata for en,es-MX/always 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > records only validated, public deployment metadata for en/always 0ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > records only validated, public deployment metadata for en/never 0ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > records only validated, public deployment metadata for es-MX/always 0ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > records only validated, public deployment metadata for es-MX/never 0ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > treats missing optional production secrets as absent but rejects ambiguous metadata 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > wires preflight, deployment and both maintenance checks, not the current pair into rollback 3ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > checks the returned marker es-MX:never before promotion and persists the verified candidate 34ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > checks the returned marker en:always before promotion and persists the verified candidate 4ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > checks the returned marker undefined before promotion and persists the verified candidate 3ms
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"compiled":"en:always"} 14ms
   → promise resolved "undefined" instead of rejecting
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"compiled":null} 8ms
   → promise resolved "undefined" instead of rejecting
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildStatus":307} 6ms
   → promise resolved "undefined" instead of rejecting
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildStatus":401} 5ms
   → promise resolved "undefined" instead of rejecting
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildUrl":"fixture.vercel.app.example.com"} 6ms
   → promise resolved "undefined" instead of rejecting
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildUrl":"https://ignored@fixture.vercel.app"} 5ms
   → promise resolved "undefined" instead of rejecting
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not roll back to an inconsistent build (en:never) 5ms
   → promise resolved "{ deploymentId: 'dpl_target', …(4) }" instead of rejecting
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not roll back to an inconsistent build (null) 7ms
   → promise resolved "{ deploymentId: 'dpl_target', …(4) }" instead of rejecting
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > verifies every bilingual document on an unmarked rollback destination before moving the pointer 3ms
   → promise resolved "{ deploymentId: 'dpl_target', …(4) }" instead of rejecting
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not accept drift between the verified target marker and the serving origin 15ms
   → promise resolved "undefined" instead of rejecting
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > refuses to move the pointer if the previous deployment has malformed metadata 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects non-HTTPS and non-origin base URLs before any request 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > uses the verified previous deployment even for a same-SHA rollback to bare Spanish 13ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > observes the contract window before migration and fails on a false admin redirect 14ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > requires both homes and all twelve pages for a pre-profile rollback 6ms
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not let same-language login HTML pass any legal probe 12ms
   → promise resolved "undefined" instead of rejecting
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (0) 14ms
   → promise resolved "undefined" instead of rejecting
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (1) 5ms
   → promise resolved "undefined" instead of rejecting
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (2) 6ms
   → promise resolved "undefined" instead of rejecting
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (3) 10ms
   → promise resolved "undefined" instead of rejecting
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (4) 12ms
   → promise resolved "undefined" instead of rejecting
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (5) 6ms
   → promise resolved "undefined" instead of rejecting
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (6) 5ms
   → promise resolved "undefined" instead of rejecting
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for malformed deployment metadata and records the failed target 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for mismatch deployment metadata and records the failed target 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for missing deployment metadata and records the failed target 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for wrong ID deployment metadata and records the failed target 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for wrong SHA deployment metadata and records the failed target 3ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for alias drift deployment metadata and records the failed target 6ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for profile drift deployment metadata and records the failed target 9ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > reports every bad route, guard and header without following or logging the location 8ms

⎯⎯⎯⎯⎯⎯ Failed Tests 18 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"compiled":"en:always"}
 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"compiled":null}
 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildStatus":307}
 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildStatus":401}
 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildUrl":"fixture.vercel.app.example.com"}
 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildUrl":"https://ignored@fixture.vercel.app"}
AssertionError: promise resolved "undefined" instead of rejecting

- Expected:
Error {
  "message": "rejected promise",
}

+ Received:
undefined

 ❯ tests/unit/storefront-smoke.test.ts:353:26
    351|     process.argv[process.argv.indexOf("--tag") + 1] = "new-release";
    352|     const mutations = transport("es-MX:never", { active: "dpl_previous…
    353|     await expect(deploy()).rejects.toThrow(/build profile/i);
       |                          ^
    354|     expect(mutations).toEqual(["/v13/deployments"]);
    355|     expect(readState("new-release")?.deployment?.status).not.toBe("ver…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/18]⎯

 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not roll back to an inconsistent build (en:never)
 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not roll back to an inconsistent build (null)
AssertionError: promise resolved "{ deploymentId: 'dpl_target', …(4) }" instead of rejecting

- Expected
+ Received

- Error {
-   "message": "rejected promise",
+ {
+   "aliases": [
+     "shop.example.com",
+   ],
+   "autoAssignCustomDomains": true,
+   "autoAssignCustomDomainsBefore": true,
+   "deploymentId": "dpl_target",
+   "sha": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  }

 ❯ tests/unit/storefront-smoke.test.ts:371:7
    369|           expectedHosts: ["shop.example.com"],
    370|         }),
    371|       ).rejects.toThrow(/no Vercel mutation.*build profile/i);
       |       ^
    372|       expect(mutations).toEqual([]);
    373|       expect(calls).toEqual(["/api/health"]);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/18]⎯

 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > verifies every bilingual document on an unmarked rollback destination before moving the pointer
AssertionError: promise resolved "{ deploymentId: 'dpl_target', …(4) }" instead of rejecting

- Expected
+ Received

- Error {
-   "message": "rejected promise",
+ {
+   "aliases": [
+     "shop.example.com",
+   ],
+   "autoAssignCustomDomains": true,
+   "autoAssignCustomDomainsBefore": true,
+   "deploymentId": "dpl_target",
+   "sha": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  }

 ❯ tests/unit/storefront-smoke.test.ts:392:5
    390|         expectedHosts: ["shop.example.com"],
    391|       }),
    392|     ).rejects.toThrow(/no Vercel mutation.*build profile/i);
       |     ^
    393|     expect(mutations).toEqual([]);
    394|     for (const path of LEGAL_SMOKE_PATHS) expect(calls).toContain(path…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/18]⎯

 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not accept drift between the verified target marker and the serving origin
AssertionError: promise resolved "undefined" instead of rejecting

- Expected:
Error {
  "message": "rejected promise",
}

+ Received:
undefined

 ❯ tests/unit/storefront-smoke.test.ts:399:25
    397|   it("does not accept drift between the verified target marker and the…
    398|     transport("es-MX:never", { compiled: "en,es-MX:always" });
    399|     await expect(smoke()).rejects.toThrow("exit:1");
       |                         ^
    400|     expect(readState(tag)?.smoke?.checks).toContainEqual(
    401|       expect.objectContaining({ name: "compiled-storefront", ok: false…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/18]⎯

 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not let same-language login HTML pass any legal probe
AssertionError: promise resolved "undefined" instead of rejecting

- Expected:
Error {
  "message": "rejected promise",
}

+ Received:
undefined

 ❯ tests/unit/storefront-smoke.test.ts:520:25
    518|       },
    519|     });
    520|     await expect(smoke()).rejects.toThrow("exit:1");
       |                         ^
    521|     const checks = readState(tag)?.smoke?.checks ?? [];
    522|     expect(checks.filter((r) => !r.ok).map((r) => r.name)).toEqual(

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/18]⎯

 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (0)
 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (1)
 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (2)
 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (3)
 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (4)
 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (5)
 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (6)
AssertionError: promise resolved "undefined" instead of rejecting

- Expected:
Error {
  "message": "rejected promise",
}

+ Received:
undefined

 ❯ tests/unit/storefront-smoke.test.ts:542:25
    540|       },
    541|     });
    542|     await expect(smoke()).rejects.toThrow("exit:1");
       |                         ^
    543|     expect(
    544|       readState(tag)

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/18]⎯


 Test Files  1 failed (1)
      Tests  18 failed | 23 passed (41)
   Start at  10:17:29
   Duration  1.29s (transform 355ms, setup 29ms, collect 381ms, tests 268ms, environment 0ms, prepare 251ms)
```

## Appended 2026-12-13T10:23:34.292Z

- **command**: `npx vitest run tests/unit/{storefront-smoke,deploy-vercel}.test.ts 2>&1`
- **exit**: 1

```text

 RUN  v3.2.7 /home/user/com

stderr | tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > checks the returned marker es-MX:never before promotion and persists the verified candidate
[release:vercel] autoAssignCustomDomains is enabled; verify Vercel production-branch auto-deploy behavior before the next production push. This workflow does not change the project setting.

stderr | tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"substate":"ROLLING"}
[release:vercel] autoAssignCustomDomains is enabled; verify Vercel production-branch auto-deploy behavior before the next production push. This workflow does not change the project setting.

stderr | tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"substate":"PROMOTED"}
[release:vercel] autoAssignCustomDomains is enabled; verify Vercel production-branch auto-deploy behavior before the next production push. This workflow does not change the project setting.

stderr | tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"substate":""}
[release:vercel] autoAssignCustomDomains is enabled; verify Vercel production-branch auto-deploy behavior before the next production push. This workflow does not change the project setting.

stderr | tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"disableAssignment":true}
[release:vercel] note: autoAssignCustomDomains changed true -> false during promotion

 ❯ tests/unit/storefront-smoke.test.ts (56 tests | 14 failed) 294ms
   ✓ #275 release URL profile > records only validated, public deployment metadata for en,es-MX/always 2ms
   ✓ #275 release URL profile > records only validated, public deployment metadata for en/always 0ms
   ✓ #275 release URL profile > records only validated, public deployment metadata for en/never 0ms
   ✓ #275 release URL profile > records only validated, public deployment metadata for es-MX/always 0ms
   ✓ #275 release URL profile > records only validated, public deployment metadata for es-MX/never 0ms
   ✓ #275 release URL profile > treats missing optional production secrets as absent but rejects ambiguous metadata 2ms
   ✓ #275 release URL profile > wires preflight, deployment and both maintenance checks, not the current pair into rollback 2ms
   ✓ #275 deploy/rollback smoke decisions > checks the returned marker es-MX:never before promotion and persists the verified candidate 35ms
   ✓ #275 deploy/rollback smoke decisions > checks the returned marker en:always before promotion and persists the verified candidate 4ms
   ✓ #275 deploy/rollback smoke decisions > checks the returned marker undefined before promotion and persists the verified candidate 3ms
   × #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"substate":"ROLLING"} 15ms
     → promise resolved "undefined" instead of rejecting
   × #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"substate":"PROMOTED"} 5ms
     → promise resolved "undefined" instead of rejecting
   × #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"substate":""} 4ms
     → promise resolved "undefined" instead of rejecting
   × #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"disableAssignment":true} 5ms
     → promise resolved "undefined" instead of rejecting
   × #275 deploy/rollback smoke decisions > does not accept matching headers on a sign-in page pretending to be health 6ms
     → promise resolved "{ deploymentId: 'dpl_target', …(4) }" instead of rejecting
   ✓ #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"compiled":"en:always"} 3ms
   × #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"offline":true} 4ms
     → expected [Function] to throw error matching /build profile/i but got 'build origin offline'
   ✓ #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"compiled":null} 3ms
   ✓ #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildStatus":307} 3ms
   ✓ #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildStatus":401} 5ms
   ✓ #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildUrl":"fixture.vercel.app.example.com"} 3ms
   ✓ #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildUrl":"https://ignored@fixture.vercel.app"} 3ms
   ✓ #275 deploy/rollback smoke decisions > does not roll back to an inconsistent build (en:never) 2ms
   ✓ #275 deploy/rollback smoke decisions > does not roll back to an inconsistent build (null) 2ms
   ✓ #275 deploy/rollback smoke decisions > verifies every bilingual document on an unmarked rollback destination before moving the pointer 7ms
   ✓ #275 deploy/rollback smoke decisions > supports a real pre-header bilingual rollback target after checking all 12 documents 7ms
   ✓ #275 deploy/rollback smoke decisions > does not accept drift between the verified target marker and the serving origin 12ms
   ✓ #275 deploy/rollback smoke decisions > refuses to move the pointer if the previous deployment has malformed metadata 2ms
   ✓ #275 deploy/rollback smoke decisions > rejects non-HTTPS and non-origin base URLs before any request 2ms
   ✓ #275 deploy/rollback smoke decisions > uses the verified previous deployment even for a same-SHA rollback to bare Spanish 13ms
   × #275 deploy/rollback smoke decisions > observes the contract window before migration and fails on a false admin redirect 3ms
     → expected [ '/', '/api/ready', '/admin' ] to deeply equal [ '/', '/api/ready', '/admin', …(1) ]
   ✓ #275 deploy/rollback smoke decisions > requires both homes and all twelve pages for a pre-profile rollback 6ms
   ✓ #275 deploy/rollback smoke decisions > does not let same-language login HTML pass any legal probe 6ms
   ✓ #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (0) 6ms
   ✓ #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (1) 5ms
   ✓ #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (2) 5ms
   ✓ #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (3) 5ms
   × #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (4) 7ms
     → promise resolved "undefined" instead of rejecting
   × #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (5) 6ms
     → promise resolved "undefined" instead of rejecting
   × #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (6) 6ms
     → promise resolved "undefined" instead of rejecting
   × #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (7) 5ms
     → promise resolved "undefined" instead of rejecting
   ✓ #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (8) 5ms
   ✓ #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (9) 4ms
   ✓ #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (10) 5ms
   × #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (0) 5ms
     → promise resolved "undefined" instead of rejecting
   × #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (1) 5ms
     → promise resolved "undefined" instead of rejecting
   ✓ #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (2) 5ms
   × #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (3) 5ms
     → promise resolved "undefined" instead of rejecting
   ✓ #275 deploy/rollback smoke decisions > fails closed for malformed deployment metadata and records the failed target 2ms
   ✓ #275 deploy/rollback smoke decisions > fails closed for mismatch deployment metadata and records the failed target 2ms
   ✓ #275 deploy/rollback smoke decisions > fails closed for missing deployment metadata and records the failed target 3ms
   ✓ #275 deploy/rollback smoke decisions > fails closed for wrong ID deployment metadata and records the failed target 7ms
   ✓ #275 deploy/rollback smoke decisions > fails closed for wrong SHA deployment metadata and records the failed target 3ms
   ✓ #275 deploy/rollback smoke decisions > fails closed for alias drift deployment metadata and records the failed target 10ms
   ✓ #275 deploy/rollback smoke decisions > fails closed for profile drift deployment metadata and records the failed target 8ms
   ✓ #275 deploy/rollback smoke decisions > reports every bad route, guard and header without following or logging the location 8ms
 ❯ tests/unit/deploy-vercel.test.ts (34 tests | 1 failed) 23ms
   × Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > creates a production deployment for the exact SHA, not a branch 4ms
     → expected { name: 'commerce', …(4) } to match object { name: 'commerce', …(4) }
(2 matching properties omitted from actual)
   ✓ Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > requires every configured production URL to be a valid HTTPS origin 1ms
   ✓ Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > rejects IP literals, single-label names, and special-use/reserved DNS names 1ms
   ✓ Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > does not make Vercel API requests when configured production host validation fails 1ms
   ✓ Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > fails when the project has no Git link 0ms
   ✓ Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > classifies READY, failed, and pending states 0ms
   ✓ Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > rejects deployments with the wrong project or exact commit SHA 0ms
   ✓ Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > builds the rollback request with the team scope 0ms
   ✓ Unit: Vercel production promotion verification (ISS-269) > does not promote again when candidate and all aliases are already verified 1ms
   ✓ Unit: Vercel production promotion verification (ISS-269) > promotes once when the candidate pointer is active but required aliases are missing 1ms
   ✓ Unit: Vercel production promotion verification (ISS-269) > reconciles a lost promotion response without retrying the mutating request 0ms
   ✓ Unit: Vercel production promotion verification (ISS-269) > stops immediately on a definite promotion rejection 1ms
   ✓ Unit: Vercel production promotion verification (ISS-269) > refuses to overwrite a target changed since the pre-deploy snapshot 0ms
   ✓ Unit: Vercel production promotion verification (ISS-269) > rejects a matching read that completes after the verification deadline 1ms
   ✓ Unit: Vercel production promotion verification (ISS-269) > stops polling if another actor replaces the target during alias propagation 1ms
   ✓ Unit: Vercel production promotion verification (ISS-269) > fails closed when the active candidate never receives every configured alias 1ms
   ✓ Unit: Vercel smoke target verification (ISS-269) > requires exact deployment identity, active production pointer, and every alias 1ms
   ✓ Unit: Vercel rollback target and alias verification (ISS-269) > preflights the expected current target and exact identity for interrupted promotion recovery 1ms
   ✓ Unit: Vercel rollback target and alias verification (ISS-269) > rejects the expected active target before any Vercel API read or mutation 0ms
   ✓ Unit: Vercel rollback target and alias verification (ISS-269) > rejects an already-active destination when it differs from the expected current snapshot 3ms
   ✓ Unit: Vercel rollback target and alias verification (ISS-269) > verifies the rollback deployment SHA, active pointer, and aliases 1ms
   ✓ Unit: Vercel rollback target and alias verification (ISS-269) > reconciles a lost rollback response without repeating the POST 1ms
   ✓ Unit: Vercel rollback target and alias verification (ISS-269) > restores the no-mutation path when the requested rollback target is already active but aliases are missing 1ms
   ✓ Unit: Vercel rollback target and alias verification (ISS-269) > classifies a definite rollback rejection as not applied 0ms
   ✓ Unit: Vercel rollback target and alias verification (ISS-269) > fails closed when rollback target aliases do not propagate before timeout 0ms
   ✓ Unit: Vercel rollback target and alias verification (ISS-269) > refuses a stale rollback before mutating Vercel 1ms
   ✓ Unit: known-good rollback target selection > uses the active target when it owns every production host 0ms
   ✓ Unit: known-good rollback target selection > skips an unaliased active target and finds the last alias-owning deployment 0ms
   ✓ Unit: known-good rollback target selection > refuses to release when no alias-owning production deployment exists 0ms
   ✓ Unit: known-good rollback target selection > returns null for a first release with no production target 0ms
   ✓ Unit: rollback alias precondition > refuses an unaliased rollback target before mutation when autoAssign is false 1ms
   ✓ Unit: promotion alias precondition > refuses to promote an unaliased candidate when autoAssign is false 0ms
   ✓ Unit: promotion alias precondition > allows a candidate that already owns the hosts when autoAssign is false 0ms
   ✓ Unit: promotion alias precondition > allows promotion when autoAssign can assign the hosts 0ms

⎯⎯⎯⎯⎯⎯ Failed Tests 15 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/deploy-vercel.test.ts > Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > creates a production deployment for the exact SHA, not a branch
AssertionError: expected { name: 'commerce', …(4) } to match object { name: 'commerce', …(4) }
(2 matching properties omitted from actual)

- Expected
+ Received

@@ -1,7 +1,6 @@
  {
-   "autoAssignCustomDomains": false,
    "gitSource": {
      "ref": "abc123",
      "repoId": 456,
      "type": "github",
    },

 ❯ tests/unit/deploy-vercel.test.ts:32:26
     30|     expect(request.url).toContain("/v13/deployments");
     31|     expect(request.url).toContain("teamId=org_1");
     32|     expect(request.body).toMatchObject({
       |                          ^
     33|       name: "commerce",
     34|       project: "prj_123",

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/15]⎯

 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"substate":"ROLLING"}
AssertionError: promise resolved "undefined" instead of rejecting

- Expected:
Error {
  "message": "rejected promise",
}

+ Received:
undefined

 ❯ tests/unit/storefront-smoke.test.ts:356:26
    354|     process.argv[process.argv.indexOf("--tag") + 1] = "staging";
    355|     const mutations = transport("es-MX:never", { active: "dpl_previous…
    356|     await expect(deploy()).rejects.toThrow(/STAGED|autoAssignCustomDom…
       |                          ^
    357|     expect(mutations).toEqual(["/v13/deployments"]);
    358|     expect(readState("staging")?.deployment).toMatchObject({

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/15]⎯

 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"substate":"PROMOTED"}
 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"substate":""}
 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"disableAssignment":true}
AssertionError: promise resolved "undefined" instead of rejecting

- Expected:
Error {
  "message": "rejected promise",
}

+ Received:
undefined

 ❯ tests/unit/storefront-smoke.test.ts:356:26
    354|     process.argv[process.argv.indexOf("--tag") + 1] = "staging";
    355|     const mutations = transport("es-MX:never", { active: "dpl_previous…
    356|     await expect(deploy()).rejects.toThrow(/STAGED|autoAssignCustomDom…
       |                          ^
    357|     expect(mutations).toEqual(["/v13/deployments"]);
    358|     expect(readState("staging")?.deployment).toMatchObject({

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/15]⎯

 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not accept matching headers on a sign-in page pretending to be health
AssertionError: promise resolved "{ deploymentId: 'dpl_target', …(4) }" instead of rejecting

- Expected
+ Received

- Error {
-   "message": "rejected promise",
+ {
+   "aliases": [
+     "shop.example.com",
+   ],
+   "autoAssignCustomDomains": true,
+   "autoAssignCustomDomainsBefore": true,
+   "deploymentId": "dpl_target",
+   "sha": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  }

 ❯ tests/unit/storefront-smoke.test.ts:383:5
    381|         expectedHosts: ["shop.example.com"],
    382|       }),
    383|     ).rejects.toThrow(/no Vercel mutation.*build profile/i);
       |     ^
    384|     expect(mutations).toEqual([]);
    385|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/15]⎯

 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"offline":true}
AssertionError: expected [Function] to throw error matching /build profile/i but got 'build origin offline'

- Expected:
/build profile/i

+ Received:
"build origin offline"

 ❯ tests/unit/storefront-smoke.test.ts:400:5
    398|     process.argv[process.argv.indexOf("--tag") + 1] = "new-release";
    399|     const mutations = transport("es-MX:never", { active: "dpl_previous…
    400|     await expect(deploy()).rejects.toThrow(/build profile/i);
       |     ^
    401|     expect(mutations).toEqual(["/v13/deployments"]);
    402|     expect(readState("new-release")?.deployment?.status).not.toBe("ver…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/15]⎯

 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > observes the contract window before migration and fails on a false admin redirect
AssertionError: expected [ '/', '/api/ready', '/admin' ] to deeply equal [ '/', '/api/ready', '/admin', …(1) ]

- Expected
+ Received

  [
    "/",
    "/api/ready",
    "/admin",
-   "/api/health",
  ]

 ❯ tests/unit/storefront-smoke.test.ts:560:19
    558|     });
    559|     await checkMaintenance();
    560|     expect(calls).toEqual(["/", "/api/ready", "/admin", "/api/health"]…
       |                   ^
    561|     await smoke();
    562|     expect(readState(tag)?.smoke?.passed).toBe(true);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/15]⎯

 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (4)
 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (5)
 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (6)
 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (7)
AssertionError: promise resolved "undefined" instead of rejecting

- Expected:
Error {
  "message": "rejected promise",
}

+ Received:
undefined

 ❯ tests/unit/storefront-smoke.test.ts:618:25
    616|       },
    617|     });
    618|     await expect(smoke()).rejects.toThrow("exit:1");
       |                         ^
    619|     expect(
    620|       readState(tag)

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/15]⎯

 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (0)
 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (1)
 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (3)
AssertionError: promise resolved "undefined" instead of rejecting

- Expected:
Error {
  "message": "rejected promise",
}

+ Received:
undefined

 ❯ tests/unit/storefront-smoke.test.ts:637:25
    635|       },
    636|     });
    637|     await expect(smoke()).rejects.toThrow("exit:1");
       |                         ^
    638|     expect(
    639|       readState(tag)

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/15]⎯


 Test Files  2 failed (2)
      Tests  15 failed | 75 passed (90)
   Start at  10:23:33
   Duration  984ms (transform 237ms, setup 27ms, collect 263ms, tests 317ms, environment 0ms, prepare 111ms)
```

## Appended 2026-12-13T10:27:31.703Z

- **command**: `npm run test:integration -- tests/integration/product-image-cleanup.test.ts --reporter verbose 2>&1`
- **exit**: 1

```text

> commerce-starter@0.1.0 test:integration
> vitest run tests/integration tests/integration/product-image-cleanup.test.ts --reporter verbose


 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/legal-release.test.ts > ISS-126 real PostgreSQL optimistic concurrency > allows exactly one of two simultaneous identity writes and one of two document writes 27ms
 ✓ tests/integration/legal-release.test.ts > CAS permits exactly one concurrent archived-to-draft recovery, with one audit and an immutable boundary 21ms
 ✓ tests/integration/legal-release.test.ts > ISS-126 real CLI mode fixtures and release propagation > exits zero for demo drafts and one for the same live fixture, with a report 832ms
 ✓ tests/integration/legal-release.test.ts > ISS-126 real CLI mode fixtures and release propagation > blocks missing MX fields, placeholders and unreviewed publications, then passes complete reviewed live data 954ms
 ✓ tests/integration/legal-release.test.ts > ISS-126 real CLI mode fixtures and release propagation > returns BLOCK for unreachable DB or missing settings instead of inventing demo mode 786ms
 ✓ tests/integration/legal-release.test.ts > ISS-126 real CLI mode fixtures and release propagation > release-audit writes the legal BLOCK section and exits nonzero; existing gates still execute 5389ms
 ✓ tests/integration/legal-release.test.ts > preflight legal reads still work on schema 0007 before the additive revision migration 24ms
{"level":"warn","time":"2026-12-13T10:27:04.031Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
 ✓ tests/integration/legal-bootstrap.test.ts > ISS-126 review: real 0006 bootstrap before backup/migration > blocks the pending audit contract while recording the legal bootstrap deferral 922ms
 ✓ tests/integration/legal-bootstrap.test.ts > ISS-126 review: real 0006 bootstrap before backup/migration > defers a completely empty database as a verified fresh bootstrap, but not once any public table exists 105ms
 ✓ tests/integration/legal-bootstrap.test.ts > ISS-126 review: real 0006 bootstrap before backup/migration > never defers an outage, partial legal schema, or mismatched applied journal 41ms
{"level":"warn","time":"2026-12-13T10:27:04.353Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T10:27:05.356Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
 ✓ tests/integration/legal-bootstrap.test.ts > ISS-126 review: real 0006 bootstrap before backup/migration > makes the mandatory post-migration gate decisive: missing settings BLOCK, seeded demo WARN, live drafts BLOCK, reviewed live PASS 1625ms
 ✓ tests/integration/checkout-retirement.test.ts > rejects an inactive selection before payment (mixed cart: false); removal works 396ms
 ✓ tests/integration/checkout-retirement.test.ts > rejects an inactive selection before payment (mixed cart: true); removal works 87ms
 ✓ tests/integration/checkout-retirement.test.ts > retire after reservation: allow a paid transition, recheck only a fresh attempt 64ms
 ✓ tests/integration/checkout-retirement.test.ts > retire after reservation: allow a cancelled transition, recheck only a fresh attempt 59ms
 ✓ tests/integration/checkout-retirement.test.ts > checks the complete set before reserving even part of it, including missing rows 33ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > retirement commits first 97ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first 144ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > retirement commits first 207ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first 146ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > commitStock waits on the lower UUID first even with descending input 89ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > releaseReservation waits on the lower UUID first even with descending input 81ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > import waits on the lower UUID first even with descending input 142ms
 ✓ tests/integration/checkout-retirement.test.ts > #275 A9: inventory lock order across existing holds and multi-SKU writers > aggregates repeated and case-varied UUIDs, then honors settlement and release after retirement 37ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > lower UUIDs: upload, gallery, API, PDP metadata and private bytes agree 107ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > upper UUIDs: upload, gallery, API, PDP metadata and private bytes agree 52ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > mixed UUIDs: upload, gallery, API, PDP metadata and private bytes agree 67ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > compares UUIDs, not object keys: reads and detaches the exact legacy object and compacts 45ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > rejects a wrong pair and a matching row with another product's key without object access or writes 31ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > a private object is not read for an archived product, but an admin can still detach it 39ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > preserves external redirects and detach, while denying archived public reads 18ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > checks authorization before validating UUIDs; malformed paths never reach storage 22ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > admin create compacts omitted ranks in input order 16ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > import create compacts omitted ranks in input order 26ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > orders legacy ties by UUID for gallery, PDP and metadata before an append compacts them 29ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > patch persists dense stable positions without a later append 38ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > import persists dense stable positions without a later append 55ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > a replacement queued behind an upload is compact even when it commits last 84ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > checks the cap when import commits before an upload 127ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes same-case uploads at nine: one 201, one 422, positions 0–9 119ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case uploads at nine: one 201, one 422, positions 0–9 121ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case removal then append, with no gap or duplicate 125ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an append follows the normalized positions of a tied and sparse replacement 132ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > checks the cap after a mixed-case PATCH replaces the gallery 119ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an earlier mixed-case upload makes the import preview stale under the shared lock 124ms
 ✓ tests/integration/release-audit.test.ts > Integration: release audit negative paths (REL-AC-01..04) > env-contract exits 0 on a valid production env and 1 on a missing BLOCK var 456ms
 ✓ tests/integration/release-audit.test.ts > Integration: release audit negative paths (REL-AC-01..04) > security-smoke exits 1 on a seeded secret log and 0 on a clean tree 377ms
 ✓ tests/integration/release-audit.test.ts > Integration: release audit negative paths (REL-AC-01..04) > migration-safety fixture exits 1 without an allow-destructive comment and 0 with it 308ms
 ✓ tests/integration/release-audit.test.ts > Integration: release audit negative paths (REL-AC-01..04) > verification-debt exits 1 with an open row and 0 when empty 334ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > calculates available slots and reserves a pending slot cleanly 63ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > reserves a midnight slot advertised for an explicit collaborator 19ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > keeps slots inside the exact requested UTC window 10ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > allows adjacent active slots and ignores cancelled overlaps 11ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > rejects one of two concurrent reservations for the same slot 39ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > enforces active-slot overlap exclusion at the database under concurrent inserts 40ms
 ✓ tests/integration/booking-engine.test.ts > Booking Engine Integration > does not offer inactive collaborators even if their profile accepts bookings 31ms
 ✓ tests/integration/locale-payment-urls.test.ts > en,es-MX/always, API en: checkout redirects, verification mail and both compliance checks 137ms
 ✓ tests/integration/locale-payment-urls.test.ts > en,es-MX/always, API es-MX: checkout redirects, verification mail and both compliance checks 133ms
 ✓ tests/integration/locale-payment-urls.test.ts > en/always, API es-MX: checkout redirects, verification mail and both compliance checks 138ms
 ✓ tests/integration/locale-payment-urls.test.ts > es-MX/always, API default: checkout redirects, verification mail and both compliance checks 120ms
 ✓ tests/integration/locale-payment-urls.test.ts > en/never, API en: checkout redirects, verification mail and both compliance checks 120ms
 ✓ tests/integration/locale-payment-urls.test.ts > es-MX/never, API es-MX: checkout redirects, verification mail and both compliance checks 114ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > registers/logs in and browses the catalog with no cookie 69ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > completes browse → cart → reserve slot → checkout → order with Bearer + X-Cart-Id only 136ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > validates the checkout locale against the routing config (F3) 1ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > reassign validates assignee eligibility: active collaborator only (F2) 202ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > enforces the booking state machine on session status PATCHes (F7) 101ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > enforces collaborator revenue opacity and capability denial 55ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > shows full monetary fields to an admin token 45ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > generates admin prompt drafts and enforces catalog:manage 98ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > rejects unauthenticated account access 0ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > subscribes to the newsletter with consent and case-insensitive dedupe 71ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > never mutates on GET of an unsubscribe link, and unsubscribes idempotently on POST 25ms
 ✓ tests/integration/headless-api.test.ts > Integration: Headless API journey (zero-cookie client) > keeps the customer's order scoped to their own account 87ms
 ✓ tests/integration/fresh-database.test.ts > fresh-database detection (release bootstrap) > accepts a pending contract migration in preflight only before the first migration 898ms
 ✓ tests/integration/fresh-database.test.ts > fresh-database detection (release bootstrap) > recognizes a database with no journal and no public relations 7ms
 ✓ tests/integration/fresh-database.test.ts > fresh-database detection (release bootstrap) > does not treat a public table without a journal as fresh 16ms
 ✓ tests/integration/fresh-database.test.ts > fresh-database detection (release bootstrap) > does not treat an applied journal as fresh 109ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > excludes archived products from every query 21ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > searches title and description case-insensitively 6ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > does not treat wildcard characters in the search as wildcards 9ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > survives injection-shaped search input 6ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters by category and product type 12ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters by attribute facets case-insensitively and ANDs them 6ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters on the display variant's stock 13ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: sorting (ISS-190 SR-AC-04) > orders featured and newest identically, newest-first, with an id tie-break 6ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: sorting (ISS-190 SR-AC-04) > orders by display-variant price with a deterministic tie-break 10ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > partitions the full result set across pages without duplicates 10ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > keeps the same partition under every sort 25ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > reports an honest total on an out-of-range page 5ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > reports zero for an empty filtered result without a row query 1ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: inactive-first 15ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: all-inactive 9ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: variant-tie 9ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: no-inventory 9ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275: never counts inactive stock or another variant's stock for inStock=1 8ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275: keeps active and retired choices in one PDP read and archived products hidden 16ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > prefers the active variant even when an inactive one was created first 3ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > falls back to the first variant when every variant is inactive 3ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > treats a missing inventory row as zero stock 3ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > uses the same display variant on the home strip as in the catalog 6ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > loads a catalog page in a constant number of statements 39ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > adds no statements for filters, sorts or the stock join 96ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > loads the home strip in one relational read 10ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > keeps the statement count flat as fixture rows grow 31ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > reports counts for a filtered page with the stock lateral 14ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > excludes newer legacy blanks before the featured limit, not from the catalog 25ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > does not advertise or match inactive categories, but keeps their products browsable 16ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > checks category eligibility before the landing limit, outside the featured window 24ms
 ✓ tests/integration/catalog-storefront.test.ts > cleanup guard > only ever wrote prefixed fixture rows 1ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > requires consent first and rejects ambiguous web values before creating a cart 3ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > validates supplied addresses at the session boundary even without a cart 2ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > web: no cart, stock, order or payment changes before one corrected checkout 97ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > shippingAddress: no cart, stock, order or payment changes before one corrected checkout 79ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > billingAddress: no cart, stock, order or payment changes before one corrected checkout 77ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > web action rejects absent/partial consent before cart mutation 13ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {} 1ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":true} 1ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":true,"acceptPrivacy":false} 0ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":"true","acceptPrivacy":"true"} 0ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > web acceptance writes current locale versions and server time, ignoring forged versions 34ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API persists the same consent for product/booking variant 0 27ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API persists the same consent for product/booking variant 1 26ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > live drafts fail closed in both transports without creating an order 29ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > handles paid replay after legal becomes live-unready without rewriting consent 63ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > handles cancelled replay after legal becomes live-unready without rewriting consent 45ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > idempotent order replays never rewrite acceptance; legacy/internal rows remain nullable 33ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects admin on owner pages and actions, including forged actor fields 211ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects customer on owner pages and actions, including forged actor fields 9ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects collaborator on owner pages and actions, including forged actor fields 7ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects anonymous on owner pages and actions, including forged actor fields 5ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > owner identity action reads its real session, persists and invalidates legal cache; stale edits are rejected 9ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > product browse moves from first 25 to remaining records 65ms
stderr | tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > session browse moves from first 25 to remaining records
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > order browse moves from first 25 to remaining records 172ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > customer browse moves from first 25 to remaining records 23ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > customer browse moves from first 25 to remaining records 33ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > subscriber browse moves from first 25 to remaining records 19ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > session browse moves from first 25 to remaining records 61ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > file browse moves from first 25 to remaining records 26ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > contact browse moves from first 25 to remaining records 32ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > associates each independent pager with its own collection 20ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > associates each independent pager with its own collection 17ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > inventory windows variants with their product relation, not joined duplicate rows 14ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > keeps filters on actual product next links and supports empty and out-of-range recovery 18ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > customer histories page independently 7ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > collaborator windows stay assigned-only and money-free 38ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > calendar exception history pages without truncating the weekly editor 19ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > literal product searches do not treat percent as a wildcard 4ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > contact all includes spam, while open does not 45ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe= Conekta= → null 91ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=   Conekta=	 → null 32ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=local-only Conekta= → Stripe 36ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe= Conekta=local-only → Conekta 31ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=local-only Conekta=local-only → Stripe 32ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 en: show only configured, localized public hours 68ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 es-MX: show only configured, localized public hours 16ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > reads environment values as defaults when nothing is stored 4ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > persists an admin change and makes it win over a contradictory env value 8ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > writes one audit row per changed key with before and after 10ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > does not write an audit row when a value is unchanged 8ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > requires a matching version for every edit, including absence, without materializing no-ops 5ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > distinguishes absence, invalid stored null and an explicit override matching the env 10ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > rejects a stale reset atomically and audits a fresh reset only once 14ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > does not let an unreadable configuration object serve as an edit baseline 6ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > preserves unrelated keys when saving a subset 8ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > rejects an invalid value without writing anything 2ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > rejects an unknown setting key 1ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > refuses a non-admin actor 1ms
 ✓ tests/integration/settings-configuration.test.ts > LLM runtime bridge honours admin overrides (ISS-182) > applies a stored budget over the environment 6ms
 ✓ tests/integration/settings-configuration.test.ts > LLM runtime bridge honours admin overrides (ISS-182) > passes administrator-set model and base URL through to the provider config 6ms
 ✓ tests/integration/settings-configuration.test.ts > LLM runtime bridge honours admin overrides (ISS-182) > never leaks the API key into the synthesized env map from the database 2ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > is off by default with no stored configuration 1ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > is on once an admin enables it and a key is present 6ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > reports missing_provider_key instead of pretending the module works 6ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > allows a local base URL without a key 5ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for http://localhost:11434/v1 without a key 6ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for http://127.0.0.1:11434/v1 without a key 5ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for http://host.docker.internal:11434/v1 without a key 5ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for http://[::1]:11434/v1 without a key 5ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for https://api.openai.com/v1 without a key 5ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for https://localhost.evil.example.com/v1 without a key 5ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > accepts the legacy OPENAI_API_KEY alias for a remote provider 6ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > reports a switched-off module as disabled, never as missing a key 5ms
 ✓ tests/integration/settings-configuration.test.ts > settings concurrency (#275 HIGH-03) > 'missing' row, 'same' keys: serialize writes in independent sessions 75ms
 ✓ tests/integration/settings-configuration.test.ts > settings concurrency (#275 HIGH-03) > 'missing' row, 'disjoint' keys: serialize writes in independent sessions 14ms
 ✓ tests/integration/settings-configuration.test.ts > settings concurrency (#275 HIGH-03) > 'existing' row, 'same' keys: serialize writes in independent sessions 10ms
 ✓ tests/integration/settings-configuration.test.ts > settings concurrency (#275 HIGH-03) > 'existing' row, 'disjoint' keys: serialize writes in independent sessions 10ms
 ✓ tests/integration/product-image-cleanup.test.ts > #275 A10: a deferred SQL failure preserves both the gallery and the exact private object 66ms
 ✓ tests/integration/product-image-cleanup.test.ts > an unavailable store before detach leaves the row and bytes in place 14ms
 ✓ tests/integration/product-image-cleanup.test.ts > a failed post-commit deletion is explicit and the normal worker can finish it 126ms
 ✓ tests/integration/product-image-cleanup.test.ts > never deletes an exact legacy key still used by another gallery row 31ms
 × tests/integration/product-image-cleanup.test.ts > a worker cannot claim an overdue task in the middle of the request's deletion 33ms
   → expected 'a1b1639a-e18b-48ff-93da-0e24ddc7f10d' to be null
 ✓ tests/integration/product-image-cleanup.test.ts > a worker replay rechecks references after reattachment 25ms
 ✓ tests/integration/product-image-cleanup.test.ts > terminally rejects mismatched owners, buckets, external URLs and tasks before deleting 32ms
 ✓ tests/integration/catalog-import-upload.test.ts > Integration: presigned catalog import upload transport (GH-213b) > enforces catalog:manage and explicit validation codes on upload intent 8ms
 ✓ tests/integration/catalog-import-upload.test.ts > Integration: presigned catalog import upload transport (GH-213b) > uploads via presigned POST to storage, previews, commits, cleans up, and replays after deletion 55ms
 ✓ tests/integration/catalog-import-upload.test.ts > Integration: presigned catalog import upload transport (GH-213b) > rejects oversized or wrong-type uploads at storage policy enforcement 68ms
 ✓ tests/integration/catalog-import-upload.test.ts > Integration: presigned catalog import upload transport (GH-213b) > keeps the uploaded object when the commit fails, so the import can be retried 32ms
 ✓ tests/integration/catalog-import-upload.test.ts > Integration: presigned catalog import upload transport (GH-213b) > rejects an object whose stored content type contradicts the key extension 9ms
 ✓ tests/integration/catalog-import-upload.test.ts > Integration: presigned catalog import upload transport (GH-213b) > rejects missing, malformed, wrong-actor, oversized keys and unsupported media types 73ms
 ✓ tests/integration/catalog-import-upload.test.ts > Integration: presigned catalog import upload transport (GH-213b) > keeps the multipart branch working and maps storage outages to 503 19ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > keeps separate user and system runtime identities non-privileged and non-assumable 15ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > uses a distinct system identity for explicitly system-scoped cross-owner reads 8ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > why the enforcing migration is a contract step > FORCE also restricts a non-superuser table owner, so it is not inert 18ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > why the enforcing migration is a contract step > denies every role the policies are not scoped to (deny-all, not no-op) 5ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > access paths the policies must not break > lets the assigned collaborator read the order they are working on 3ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > access paths the policies must not break > gives the assigned collaborator the order's line items, not an empty list 3ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > access paths the policies must not break > refuses collaborator DELETEs on line items 3ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > access paths the policies must not break > refuses a collaborator taking ownership of the customer's order 2ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > access paths the policies must not break > refuses collaborator writes to the order, including a status change 2ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > access paths the policies must not break > refuses a collaborator taking ownership of the customer's booking 2ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > access paths the policies must not break > still refuses collaborator writes to line items 4ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > access paths the policies must not break > refuses a guest session access to a cart attached to an account 5ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > access paths the policies must not break > refuses a deliverable whose owner does not own the parent order 2ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > access paths the policies must not break > still allows the owner to create a deliverable on their own order 3ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > cutover trap: membership is not inheritance > a WITH INHERIT FALSE member passes a MEMBER check but loses every grant 12ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > uses a role that cannot bypass row security 2ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > cross-tenant reads return zero rows > orders: A cannot see B's row 2ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > cross-tenant reads return zero rows > bookings: A cannot see B's row 2ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > cross-tenant reads return zero rows > order_items: A sees only the items of A's order 2ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > cross-tenant reads return zero rows > deliverables: A sees its own row and not B's, including the legacy NULL row 2ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > cross-tenant reads return zero rows > carts: A sees only A's cart, never B's and never the guest cart 1ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > cross-tenant reads return zero rows > cart_items: A sees only the items of A's cart 2ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > cross-tenant reads return zero rows > sessions: A sees only its own session token 1ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > fails closed without a usable context > returns zero rows for every table when no context is set 4ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > fails closed without a usable context > returns zero rows for a malformed (non-uuid) context rather than erroring 3ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > fails closed without a usable context > cannot nest a scope to smuggle in another identity 1ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > cross-tenant writes are refused > cannot insert an order owned by another user (WITH CHECK) 2ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > cross-tenant writes are refused > cannot insert a cart owned by another user 2ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > cross-tenant writes are refused > cannot move a row to another owner (update) 2ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > cross-tenant writes are refused > cannot insert an order item into another user's order 2ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > cross-tenant writes are refused > cannot insert a cart item into another user's cart 2ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > cross-tenant writes are refused > cannot insert a session for another user 2ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > cross-tenant writes are refused > cannot delete rows it cannot see 3ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > guest possession and legacy rows > a guest can read its own cart and items 1ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > guest possession and legacy rows > lets a guest mutate its own cart but never an account-owned cart 7ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > guest possession and legacy rows > a guest cannot read another guest's cart 1ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > guest possession and legacy rows > a signed-in user cannot reach a guest cart by guessing its id 1ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > guest possession and legacy rows > a legacy deliverable with a NULL user is reachable through its order 1ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > guest possession and legacy rows > ...and is not reachable by the wrong user 1ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > pooled connection reuse > does not leak context to the next transaction on the same connection 1ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > pooled connection reuse > rolls context back when the transaction fails 1ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > pooled connection reuse > keeps concurrent scopes separate 7ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > grants > withholds DELETE on orders 2ms
 ✓ tests/integration/rls-policy-enforcement.test.ts > RLS policy enforcement on a non-owner runtime role > grants > leaves the privileged fixture connection's access untouched 1ms
 ✓ tests/integration/auth-mfa.test.ts > Integration: MFA enforcement at sign-in (ISS-101) > AC1: signs in with email + password only when MFA is disabled 97ms
 ✓ tests/integration/auth-mfa.test.ts > Integration: MFA enforcement at sign-in (ISS-101) > AC2: rejects an MFA-enabled user who submits no TOTP code (fail closed, no session) 87ms
 ✓ tests/integration/auth-mfa.test.ts > Integration: MFA enforcement at sign-in (ISS-101) > AC2: rejects a TOTP code outside the ±1 step drift window 87ms
 ✓ tests/integration/auth-mfa.test.ts > Integration: MFA enforcement at sign-in (ISS-101) > AC2: fails closed when MFA is enabled but the secret is missing 86ms
 ✓ tests/integration/auth-mfa.test.ts > Integration: MFA enforcement at sign-in (ISS-101) > AC3: signs in with a valid current TOTP code and issues a working session 91ms
 ✓ tests/integration/catalog-titles.test.ts > #275 HIGH-08 shared title writes > trims both service inputs before measuring length and rejects blanks without touching stock 28ms
 ✓ tests/integration/catalog-titles.test.ts > #275 HIGH-08 shared title writes > admin POST rejects a blank title with 400 and stores trimmed Unicode 34ms
 ✓ tests/integration/catalog-titles.test.ts > #275 HIGH-08 shared title writes > admin PATCH rejects a blank title with 400 and stores trimmed Unicode 34ms
 ✓ tests/integration/catalog-titles.test.ts > #275 HIGH-08 shared title writes > json preview and commit reject the entire file, then trim both creates and updates 158ms
 ✓ tests/integration/catalog-titles.test.ts > #275 HIGH-08 shared title writes > csv preview and commit reject the entire file, then trim both creates and updates 161ms
 ✓ tests/integration/catalog-titles.test.ts > #275 MED-04 keeps a named product but not its inactive category on public API cards 25ms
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

 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > persists the message first and records a failed notification without losing it 25ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > retries a persisted failed notification and audits the outcome 25ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > serializes concurrent retries and records one successful send 17ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > releases the database while sending and fences a late retry finalization 18ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > returns uncertain when retry finalization fails after the provider accepts 20ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > reconciles a legacy pre-consent pending acknowledgment without an outcome 19ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > reconciles one delivery at a time and leaves the other claim fenced 26ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > stores a submission without claims while the rollback freeze is active 10ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > clears the claim on a confirmed pre-send retry rejection 11ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > rejects deletion while delivery is pending and rolls back deletion if audit fails 15ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > allows deletion of a legacy row with the migration-default pending acknowledgement 4ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > rejects an invalid submission before writing anything 3ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > drops honeypot submissions without writing a row 2ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > rate limits a flood so spam cannot reach the admin list 60ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > limits independently by IP and normalized email 58ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > does not consume an email bucket when the IP is already limited 54ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > keeps spam out of the default list and counts it separately 19ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > enforces the state machine, writes an audit row, and refuses illegal jumps 21ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > is reachable through the server action and reports the real outcome (not always success) 21ms
 ✓ tests/integration/legal-documents.test.ts > Integration: legal documents (LEG-AC-01/07/08/09) > seeds twice without overwriting owner edits or touching accounts/commerce 14ms
 ✓ tests/integration/legal-documents.test.ts > Integration: legal documents (LEG-AC-01/07/08/09) > enforces the singleton and document key/pack/locale uniqueness in PostgreSQL 9ms
 ✓ tests/integration/legal-documents.test.ts > Integration: legal documents (LEG-AC-01/07/08/09) > rejects invalid state, version and JSON shapes at the database boundary 9ms
 ✓ tests/integration/legal-documents.test.ts > Integration: legal documents (LEG-AC-01/07/08/09) > allows snapshot inserts but rejects update, delete, truncate, duplicate versions and parent deletion 12ms
 ✓ tests/integration/legal-documents.test.ts > Integration: legal documents (LEG-AC-01/07/08/09) > renders a database override with resolved identity, version and document date 23ms
 ✓ tests/integration/legal-documents.test.ts > Integration: legal documents (LEG-AC-01/07/08/09) > retains the published snapshot, not an in-progress draft, in live mode 8ms
 ✓ tests/integration/legal-documents.test.ts > Integration: legal documents (LEG-AC-01/07/08/09) > reads an empty real schema as draft defaults without inventing publication 10ms
 ✓ tests/integration/legal-documents.test.ts > Integration: legal documents (LEG-AC-01/07/08/09) > falls back on a real unavailable database without presenting it as release-ready 354ms
 ✓ tests/integration/session-revocation-race.test.ts > session revocation containment ordering > containment first: a global action admitted before demotion deletes nothing and writes no success audit 30ms
 ✓ tests/integration/session-revocation-race.test.ts > session revocation containment ordering > containment first: a per-user action admitted before the actor's session is revoked deletes nothing 11ms
 ✓ tests/integration/session-revocation-race.test.ts > session revocation containment ordering > action first: a per-user action commits its count/audit before containment proceeds 18ms
 ✓ tests/integration/session-revocation-race.test.ts > session revocation containment ordering > action first: a global action that deletes the containment actor's session makes the later containment fail closed 22ms
 ✓ tests/integration/session-revocation-race.test.ts > session revocation containment ordering > rejects an expired presented session inside the transaction 7ms
 ✓ tests/integration/session-revocation-race.test.ts > session revocation containment ordering > rejects a token signed with a rotated key inside the transaction 5ms
 ✓ tests/integration/session-revocation-race.test.ts > session revocation containment ordering > does not deadlock or bypass authorization when two administrators revoke concurrently 6ms
 ✓ tests/integration/session-revocation.test.ts > session revocation and rejection signals > denies unauthorized per-user and global revocations without deleting or auditing 7ms
 ✓ tests/integration/session-revocation.test.ts > session revocation and rejection signals > revokes only the target and records actor and actual count, including zero 15ms
 ✓ tests/integration/session-revocation.test.ts > session revocation and rejection signals > globally revokes including the acting administrator and audits count 8ms
 ✓ tests/integration/session-revocation.test.ts > session revocation and rejection signals > does not invalidate a session issued after global revocation 4ms
 ✓ tests/integration/session-revocation.test.ts > session revocation and rejection signals > rolls back deletions if the audit insert fails 7ms
 ✓ tests/integration/session-revocation.test.ts > session revocation and rejection signals > rolls back global revocation if its audit insert fails 7ms
 ✓ tests/integration/session-revocation.test.ts > session revocation and rejection signals > separates absent cookies from rejected credentials and throttles concurrent checks 29ms
 ✓ tests/integration/session-revocation.test.ts > session revocation and rejection signals > does not wait for a busy reason lock or suppress the other reason 8ms
 ✓ tests/integration/session-revocation.test.ts > session revocation and rejection signals > treats a token signed with a rotated secret as unverifiable 3ms
 ✓ tests/integration/rls-context.test.ts > future RLS transaction context on isolated application tables > rejects malformed identity and privileged connection 4ms
 ✓ tests/integration/rls-context.test.ts > future RLS transaction context on isolated application tables > scopes parallel transactions and clears context after commit and rollback 19ms
 ✓ tests/integration/rls-context.test.ts > future RLS transaction context on isolated application tables > scopes and clears context inside a caller-owned transaction 6ms
 ✓ tests/integration/rls-context.test.ts > future RLS transaction context on isolated application tables > rejects overlapping scopes on the same caller-owned transaction 5ms
 ✓ tests/integration/rls-context.test.ts > future RLS transaction context on isolated application tables > rejects a connection with leftover session context 11ms
 ✓ tests/integration/rls-context.test.ts > future RLS transaction context on isolated application tables > rejects a connection with leftover guest-cart session context 10ms
 ✓ tests/integration/rls-context.test.ts > future RLS transaction context on isolated application tables > fails closed when an application table lacks required RLS 4ms
 ✓ tests/integration/audit-immutability.test.ts > contract audit guard with a real non-owner runtime role > preserves prior history and allows normal audit insertion 8ms
 ✓ tests/integration/audit-immutability.test.ts > contract audit guard with a real non-owner runtime role > rejects direct update, actor nulling, delete and truncate despite grants 5ms
 ✓ tests/integration/audit-immutability.test.ts > contract audit guard with a real non-owner runtime role > allows the existing user-deletion FK action without changing other fields 7ms
 ✓ tests/integration/audit-immutability.test.ts > contract audit guard with a real non-owner runtime role > documents that cluster superusers can still alter records 2ms
 ✓ tests/integration/catalog-import.test.ts > catalog import service (ISS-213) > previews without writing catalog rows 11ms
 ✓ tests/integration/catalog-import.test.ts > catalog import service (ISS-213) > commits products, variants, stock, and an audit row in one transaction 23ms
 ✓ tests/integration/catalog-import.test.ts > catalog import service (ISS-213) > serializes concurrent same-file commits and returns one replay 15ms
 ✓ tests/integration/catalog-import.test.ts > catalog import service (ISS-213) > updates an existing product on a repeated slug/SKU instead of creating a duplicate 38ms
 ✓ tests/integration/catalog-import.test.ts > catalog import service (ISS-213) > rejects a JSON file over the variant-work cap before database lookups 4ms
 ✓ tests/integration/catalog-import.test.ts > catalog import service (ISS-213) > starts a new import for a fresh preview after the old keys are freed 28ms
 ✓ tests/integration/catalog-import.test.ts > catalog import service (ISS-213) > updates a product, adds a variant, and deactivates an omitted variant only after confirmation 50ms
 ✓ tests/integration/catalog-import.test.ts > catalog import service (ISS-213) > applies a delta stock once per preview and preserves omitted images 56ms
 ✓ tests/integration/catalog-import.test.ts > catalog import service (ISS-213) > rejects a SKU owned by another product without writing the new product 17ms
 ✓ tests/integration/catalog-import.test.ts > catalog import service (ISS-213) > matches a case-only SKU to the existing variant and preserves the stored SKU 22ms
 ✓ tests/integration/catalog-import.test.ts > catalog import service (ISS-213) > reports a set-stock target below reserved instead of writing it 19ms
 ✓ tests/integration/catalog-import.test.ts > catalog import service (ISS-213) > enforces case-insensitive SKU uniqueness under concurrent creates 7ms
 ✓ tests/integration/catalog-import.test.ts > catalog import service (ISS-213) > rejects stock above the database range and repeated option names in preview 7ms
 ✓ tests/integration/catalog-import.test.ts > catalog import service (ISS-213) > returns preview_stale when the stored product changes after preview 19ms
 ✓ tests/integration/catalog-import.test.ts > catalog import service (ISS-213) > reports an unknown category slug 1ms
 ✓ tests/integration/catalog-import.test.ts > catalog import service (ISS-213) > records transport and objectKeyHash on commitCatalogImport without leaking the raw key 17ms
 ✓ tests/integration/rls-context-bridge.test.ts > explicit pre-enforcement user context bridge > sets transaction-local identity while requiring app-level row predicates 10ms
 ✓ tests/integration/rls-context-bridge.test.ts > explicit pre-enforcement user context bridge > clears bridge context inside a caller-owned transaction 3ms
 ✓ tests/integration/rls-context-bridge.test.ts > explicit pre-enforcement user context bridge > rejects overlapping bridge scopes on the same caller-owned transaction 5ms
 ✓ tests/integration/rls-context-bridge.test.ts > explicit pre-enforcement user context bridge > does not let bridge mode operate after enforcement begins 5ms
 ✓ tests/integration/seeded-users.test.ts > Integration: Seeded Users Can Authenticate > seed step persists password hashes and roles for all credential accounts 6ms
 ✓ tests/integration/seeded-users.test.ts > Integration: Seeded Users Can Authenticate > authenticates admin@example.com with the seeded password and rejects a wrong one 83ms
 ✓ tests/integration/seeded-users.test.ts > Integration: Seeded Users Can Authenticate > authenticates owner@example.com with the seeded password and rejects a wrong one 81ms
 ✓ tests/integration/seeded-users.test.ts > Integration: Seeded Users Can Authenticate > authenticates collaborator@example.com with the seeded password and rejects a wrong one 81ms
 ✓ tests/integration/seeded-users.test.ts > Integration: Seeded Users Can Authenticate > authenticates customer@example.com with the seeded password and rejects a wrong one 82ms
 ✓ tests/integration/database-runtime-check.test.ts > read-only runtime database check > detects elevated owner and missing RLS on real migrated tables 4ms
 ✓ tests/integration/database-runtime-check.test.ts > read-only runtime database check > detects effective audit update grant for a restricted login 10ms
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
[db:seed] seeding initial users...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding categories...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding products & variants...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding inventory levels...

stdout | tests/integration/booking-email.test.ts
[db:seed] database seeded successfully

 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 78ms
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 24ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 1ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 1ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 6ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 2ms
 ✓ tests/integration/account-deletion.test.ts > Integration: account deletion lifecycle > blocks deletion while an order is open and does not create a request 5ms
 ✓ tests/integration/account-deletion.test.ts > Integration: account deletion lifecycle > rejects staff accounts 1ms
 ✓ tests/integration/account-deletion.test.ts > Integration: account deletion lifecycle > requires the typed confirmation and password re-authentication 81ms
 ✓ tests/integration/account-deletion.test.ts > Integration: account deletion lifecycle > schedules, exposes through the API, rejects duplicates, and cancels 62ms
 ✓ tests/integration/account-deletion.test.ts > Integration: account deletion lifecycle > does not execute before the grace period 6ms
 ✓ tests/integration/account-deletion.test.ts > Integration: account deletion lifecycle > anonymizes after the grace period while preserving financial records and files 19ms
 ✓ tests/integration/account-deletion.test.ts > Integration: account deletion lifecycle > is idempotent after completion 1ms
 ✓ tests/integration/auth.test.ts > Identity & RBAC Integration Tests (Real Database) > registers a new customer user and hashes password with scrypt 45ms
 ✓ tests/integration/auth.test.ts > Identity & RBAC Integration Tests (Real Database) > authenticates registered user and issues a valid session token 46ms
 ✓ tests/integration/auth.test.ts > Identity & RBAC Integration Tests (Real Database) > rejects invalid password authentication 42ms
 ✓ tests/integration/auth.test.ts > Identity & RBAC Integration Tests (Real Database) > enforces role guards server-side (prevents customer from acting as admin) 44ms
 ✓ tests/integration/auth.test.ts > Identity & RBAC Integration Tests (Real Database) > invalidates session token upon logout 48ms
stdout | tests/integration/catalog.test.ts > Integration: Catalog Module
[db:migrate] connecting to database...

stdout | tests/integration/catalog.test.ts > Integration: Catalog Module
[db:migrate] advisory lock acquired

stdout | tests/integration/catalog.test.ts > Integration: Catalog Module
[db:migrate] applying pending drizzle migrations...

stdout | tests/integration/catalog.test.ts > Integration: Catalog Module
[db:migrate] migrations applied successfully

stdout | tests/integration/catalog.test.ts > Integration: Catalog Module
[db:seed] connecting to database...
[db:seed] seeding initial users...

stdout | tests/integration/catalog.test.ts > Integration: Catalog Module
[db:seed] seeding categories...

stdout | tests/integration/catalog.test.ts > Integration: Catalog Module
[db:seed] seeding products & variants...

stdout | tests/integration/catalog.test.ts > Integration: Catalog Module
[db:seed] seeding inventory levels...

stdout | tests/integration/catalog.test.ts > Integration: Catalog Module
[db:seed] database seeded successfully

 ✓ tests/integration/catalog.test.ts > Integration: Catalog Module > retrieves seeded categories and active products 7ms
 ✓ tests/integration/catalog.test.ts > Integration: Catalog Module > retrieves a product by slug with variants and image relations 6ms
 ✓ tests/integration/catalog.test.ts > Integration: Catalog Module > allows admin to create a new product with variants and initial stock 8ms
 ✓ tests/integration/catalog.test.ts > Integration: Catalog Module > round-trips public attributes on products, including the {} default 3ms
 ✓ tests/integration/catalog.test.ts > Integration: Catalog Module > round-trips variant sale and logistics fields (nullable) 3ms
 ✓ tests/integration/catalog.test.ts > Integration: Catalog Module > updates metadata/images/options and keeps a newly inserted variant active 21ms
 ✓ tests/integration/auth-session.test.ts > Integration: Storefront Auth Credentials & Session Flow > registers a customer account, hashes password with scrypt, and verifies login credentials 126ms
 ✓ tests/integration/auth-session.test.ts > Session token validation (real database) > rejects forged and unknown tokens 3ms
 ✓ tests/integration/auth-session.test.ts > Session token validation (real database) > rejects sessions for inactive users and expired sessions 73ms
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

 ✓ tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a) > locks set/adjust writes and refuses to drop below reserved stock 16ms
 ✓ tests/integration/contact-helpdesk.test.ts > Integration: contact helpdesk core (ISS-175) > stores internal notes without email and keeps them out of the visitor thread 30ms
 ✓ tests/integration/contact-helpdesk.test.ts > Integration: contact helpdesk core (ISS-175) > assigns to an active admin, rejects a collaborator, and audits the change 25ms
 ✓ tests/integration/contact-helpdesk.test.ts > Integration: contact helpdesk core (ISS-175) > replaces tags and filters by tag and assignee 23ms
 ✓ tests/integration/contact-helpdesk.test.ts > Integration: contact helpdesk core (ISS-175) > replies by email, logs the provider id, and moves the message to replied 24ms
 ✓ tests/integration/contact-helpdesk.test.ts > Integration: contact helpdesk core (ISS-175) > exports the filtered rows with assignment and tags 23ms
 ✓ tests/integration/contact-helpdesk.test.ts > Integration: contact helpdesk core (ISS-175) > applies bulk status and delete, reporting skipped rows 30ms
 ✓ tests/integration/contact-helpdesk.test.ts > Integration: contact helpdesk core (ISS-175) > searches by name, email, subject, body, and order number 15ms
 ✓ tests/integration/legal-admin.test.ts > ISS-126 real session owner-only access matrix > denies admin reads and every write before parsing input 1ms
 ✓ tests/integration/legal-admin.test.ts > ISS-126 real session owner-only access matrix > denies customer reads and every write before parsing input 1ms
 ✓ tests/integration/legal-admin.test.ts > ISS-126 real session owner-only access matrix > denies collaborator reads and every write before parsing input 1ms
 ✓ tests/integration/legal-admin.test.ts > ISS-126 real session owner-only access matrix > denies anonymous reads and every write before parsing input 1ms
 ✓ tests/integration/legal-admin.test.ts > ISS-126 real session owner-only access matrix > accepts an active owner session, but immediately observes demotion, inactivity and expiry 8ms
 ✓ tests/integration/legal-admin.test.ts > ISS-126 real PostgreSQL editing / audit / history > persists identity with before/after, rejects invalid MX identity and stale settings without audit 20ms
 ✓ tests/integration/legal-admin.test.ts > ISS-126 real PostgreSQL editing / audit / history > enables Spanish-primary MX drafts and restores base without deleting MX edits 34ms
 ✓ tests/integration/legal-admin.test.ts > ISS-126 real PostgreSQL editing / audit / history > restores a pre-revision archive without reviving withdrawn history or altering immutable snapshots 12ms
 ✓ tests/integration/legal-admin.test.ts > ISS-126 real PostgreSQL editing / audit / history > requires review, publishes an immutable snapshot, retains it during edits and archives without erasing history 68ms
 ✓ tests/integration/newsletter-lifecycle.test.ts > Integration: newsletter lifecycle (ISS-127 AC-04/AC-05) > records consent, status and timestamps on a first subscribe 7ms
 ✓ tests/integration/newsletter-lifecycle.test.ts > Integration: newsletter lifecycle (ISS-127 AC-04/AC-05) > refuses a subscribe with no consent version, writing nothing 1ms
 ✓ tests/integration/newsletter-lifecycle.test.ts > Integration: newsletter lifecycle (ISS-127 AC-04/AC-05) > treats a repeat signup as duplicate and re-sends no greeting 7ms
 ✓ tests/integration/newsletter-lifecycle.test.ts > Integration: newsletter lifecycle (ISS-127 AC-04/AC-05) > re-subscribes an unsubscribed address and clears unsubscribed_at 15ms
 ✓ tests/integration/newsletter-lifecycle.test.ts > Integration: unsubscribe flow (ISS-127 AC-06) > verifies on GET without mutating, then unsubscribes on POST idempotently 9ms
 ✓ tests/integration/newsletter-lifecycle.test.ts > Integration: unsubscribe flow (ISS-127 AC-06) > reports not_found for an address that was never subscribed, as a success 1ms
 ✓ tests/integration/newsletter-lifecycle.test.ts > Integration: unsubscribe flow (ISS-127 AC-06) > rejects a tampered or expired token without touching any row 8ms
 ✓ tests/integration/newsletter-lifecycle.test.ts > Integration: welcome email (ISS-127 AC-06/AC-08) > renders a visible, working unsubscribe link and sends no List-Unsubscribe header 12ms
 ✓ tests/integration/newsletter-lifecycle.test.ts > Integration: welcome email (ISS-127 AC-06/AC-08) > renders Spanish copy for es-MX, with the locale in the link 17ms
 ✓ tests/integration/newsletter-lifecycle.test.ts > Integration: welcome email (ISS-127 AC-06/AC-08) > refuses to build a link when the deployment cannot sign one (production fail-closed) 0ms
 ✓ tests/integration/newsletter-lifecycle.test.ts > Integration: admin list and export read the lifecycle (ISS-127 AC-07) > lists both statuses with timestamps and consent versions 19ms
 ✓ tests/integration/newsletter-lifecycle.test.ts > Integration: admin list and export read the lifecycle (ISS-127 AC-07) > exports the same rows the list shows, in the seven-column audit shape 9ms
 ✓ tests/integration/newsletter-lifecycle.test.ts > Integration: admin list and export read the lifecycle (ISS-127 AC-07) > excludes spam-shaped rows from the CSV when filtering by status 1ms
 ✓ tests/integration/newsletter-lifecycle.test.ts > Integration: admin list and export read the lifecycle (ISS-127 AC-07) > counts per status for the filter bar 1ms
 ✓ tests/integration/newsletter-lifecycle.test.ts > Integration: the limiter applies to the newsletter too (ISS-127 AC-12) > limits independently by IP and normalized email 45ms
 ✓ tests/integration/newsletter-lifecycle.test.ts > Integration: the limiter applies to the newsletter too (ISS-127 AC-12) > rate limits repeated signups sharing a fingerprint 71ms
 ✓ tests/integration/privacy-retention.test.ts > Integration: retention dry-run and enforcement > counts due rows without mutating in dry-run mode 14ms
 ✓ tests/integration/privacy-retention.test.ts > Integration: retention dry-run and enforcement > enforces the policy while respecting holds and preserving financial totals 27ms
 ✓ tests/integration/privacy-retention.test.ts > Integration: retention dry-run and enforcement > is idempotent after enforcement 13ms
 ✓ tests/integration/privacy-retention.test.ts > Integration: retention dry-run and enforcement > requires the audit opt-in and preserves held audit rows 46ms
{"level":"warn","time":"2026-12-13T10:27:28.919Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-BUDGET-1797157648861-12f717-1797157648861-12f717","reason":"order_budget","limit":1,"used":0,"requested":281,"dailyTokensUsed":"[redacted]"}
{"level":"warn","time":"2026-12-13T10:27:28.926Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-ORDER_CAP-1797157648861-12f717-1797157648861-12f717","reason":"order_budget","limit":8000,"used":8000,"requested":2271,"dailyTokensUsed":"[redacted]"}
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > records token usage, cost and generator metadata for a successful generation 24ms
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > drops an injection-shaped note, audits it, and still produces a labelled deliverable 15ms
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > refuses an over-budget generation before the provider, recording skipped_budget 6ms
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > marks a budget refusal thrown by the production handler as terminal 5ms
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > aggregates the admin spend summary from stored metadata 7ms
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > is idempotent: an order with a deliverable never enqueues a second job 3ms
 ✓ tests/integration/admin-actions.test.ts > Integration: product action RBAC + update flow (ISS-117 / ISS-116) > rejects a collaborator calling updateProductAction 0ms
 ✓ tests/integration/admin-actions.test.ts > Integration: product action RBAC + update flow (ISS-117 / ISS-116) > rejects a collaborator calling archiveProductAction 0ms
 ✓ tests/integration/admin-actions.test.ts > Integration: product action RBAC + update flow (ISS-117 / ISS-116) > rejects an anonymous caller 0ms
 ✓ tests/integration/admin-actions.test.ts > Integration: product action RBAC + update flow (ISS-117 / ISS-116) > updates scalars and deactivates (never deletes) variants 19ms
 ✓ tests/integration/admin-actions.test.ts > Integration: order status actions (ISS-117 DASH-P1-AC-02) > persists fulfill and cancel transitions for an admin actor 7ms
 ✓ tests/integration/admin-actions.test.ts > Integration: order status actions (ISS-117 DASH-P1-AC-02) > rejects a collaborator moving an order that is not assigned to them 3ms
 ✓ tests/integration/admin-actions.test.ts > Integration: order status actions (ISS-117 DASH-P1-AC-02) > rejects an anonymous caller 1ms
 ✓ tests/integration/admin-actions.test.ts > Integration: jobs retry re-enqueue (ISS-117 DASH-P3-AC-01) > re-enqueues a failed job through the jobs service and keeps the failed record 7ms
 ✓ tests/integration/admin-actions.test.ts > Integration: jobs retry re-enqueue (ISS-117 DASH-P3-AC-01) > rejects retrying a job that is not failed 3ms
 ✓ tests/integration/admin-actions.test.ts > Integration: jobs retry re-enqueue (ISS-117 DASH-P3-AC-01) > denies collaborators and anonymous callers 3ms
 ✓ tests/integration/admin-actions.test.ts > Integration: session assignment (ISS-117 DASH-P2-AC-01) > reassigns a session to another active collaborator 8ms
 ✓ tests/integration/admin-actions.test.ts > Integration: session assignment (ISS-117 DASH-P2-AC-01) > returns an inline conflict when reassignment overlaps another active session 5ms
 ✓ tests/integration/admin-actions.test.ts > Integration: session assignment (ISS-117 DASH-P2-AC-01) > refuses to assign a session to a non-collaborator 1ms
 ✓ tests/integration/admin-actions.test.ts > Integration: session assignment (ISS-117 DASH-P2-AC-01) > denies anonymous callers 0ms
 ✓ tests/integration/admin-actions.test.ts > Integration: newsletter CSV export route (ISS-117 DASH-P3-AC-03) > streams text/csv with the subscriber rows for an admin 3ms
 ✓ tests/integration/admin-actions.test.ts > Integration: newsletter CSV export route (ISS-117 DASH-P3-AC-03) > returns 403 for collaborators and anonymous callers 0ms
 ✓ tests/integration/admin-actions.test.ts > Integration: booking status transitions enforce the state machine (F7) > lets a collaborator complete a confirmed session 5ms
 ✓ tests/integration/admin-actions.test.ts > Integration: booking status transitions enforce the state machine (F7) > denies a collaborator cancelling, leaving the row unchanged 3ms
 ✓ tests/integration/admin-actions.test.ts > Integration: booking status transitions enforce the state machine (F7) > allows no_show only after the 10-minute grace period 6ms
 ✓ tests/integration/admin-actions.test.ts > Integration: booking status transitions enforce the state machine (F7) > rejects a status string outside the enum 2ms
 ✓ tests/integration/admin-actions.test.ts > Integration: booking status transitions enforce the state machine (F7) > returns an inline conflict when activation overlaps another active session 5ms
 ✓ tests/integration/admin-actions.test.ts > Integration: booking status transitions enforce the state machine (F7) > lets an admin cancel any session (unrestricted) 3ms
 ✓ tests/integration/admin-actions.test.ts > Integration: collaborator availability save guard > preserves the stored schedule when the submitted form is invalid 8ms
 ✓ tests/integration/admin-actions.test.ts > Session revocation server action authorization > rejects collaborator and anonymous callers for both actions 1ms
 ✓ tests/integration/rls-defense-prototype.test.ts > ISS-156 scoped RLS prototype (real disposable PostgreSQL) > denies access without context and isolates A and B in separate transactions 4ms
 ✓ tests/integration/rls-defense-prototype.test.ts > ISS-156 scoped RLS prototype (real disposable PostgreSQL) > rejects an insert for another user 2ms
 ✓ tests/integration/rls-defense-prototype.test.ts > ISS-156 scoped RLS prototype (real disposable PostgreSQL) > documents that arbitrary SQL can impersonate another identity 1ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > creates a guest cart and adds items with stock validation 9ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > merges guest cart into authenticated user cart upon login 60ms
 ✓ tests/integration/session-signing.test.ts > Integration: signed sessions (ISS-212 / G-S05) > stores the sid but hands the browser a signed token 2ms
 ✓ tests/integration/session-signing.test.ts > Integration: signed sessions (ISS-212 / G-S05) > resolves the user from a valid signed token through both auth paths 3ms
 ✓ tests/integration/session-signing.test.ts > Integration: signed sessions (ISS-212 / G-S05) > refuses a forged session even when its sid names a real row 1ms
 ✓ tests/integration/session-signing.test.ts > Integration: signed sessions (ISS-212 / G-S05) > refuses a bare-hex token once legacy acceptance is switched off 3ms
 ✓ tests/integration/session-signing.test.ts > Integration: signed sessions (ISS-212 / G-S05) > deletes the right row on logout whether given the signed token or the sid 5ms
 ✓ tests/integration/session-signing.test.ts > Integration: signed sessions (ISS-212 / G-S05) > leaves orphan rows alone when an unsigned value is presented 2ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > updates the checkout payment row on webhook instead of inserting a duplicate external_id 30ms
 ✓ tests/integration/payments-checkout.test.ts > Integration: checkout session persistence then webhook update > creates a fresh order after a definitive failure cancels the attempt 34ms
 ✓ tests/integration/booking-preference.test.ts > per-user booking preference (ISS-216) > reads on, off, and missing profiles from the database 16ms
 ✓ tests/integration/booking-preference.test.ts > per-user booking preference (ISS-216) > rejects an explicit collaboratorId when that collaborator is off 12ms
 ✓ tests/integration/booking-preference.test.ts > per-user booking preference (ISS-216) > excludes an off collaborator from availability 40ms
 ✓ tests/integration/booking-preference.test.ts > per-user booking preference (ISS-216) > keeps the profile preference when the update omits the control 9ms
 ✓ tests/integration/newsletter.test.ts > Integration: Newsletter subscription (ISS-114, ISS-127) > persists a normalized (lowercased) email and reports subscribed 11ms
 ✓ tests/integration/newsletter.test.ts > Integration: Newsletter subscription (ISS-114, ISS-127) > reports duplicate (no 500) for the same email in different case, keeping exactly one row 15ms
 ✓ tests/integration/newsletter.test.ts > Integration: Newsletter subscription (ISS-114, ISS-127) > rejects invalid emails without writing a row 4ms
 ✓ tests/integration/newsletter.test.ts > Integration: Newsletter subscription (ISS-114, ISS-127) > refuses a signup without explicit consent and writes nothing 3ms
 ✓ tests/integration/newsletter.test.ts > Integration: Newsletter subscription (ISS-114, ISS-127) > drops honeypot submissions silently (pretend success, no row) 1ms
 ✓ tests/integration/newsletter.test.ts > Integration: Newsletter subscription (ISS-114, ISS-127) > defaults the source to 'footer' when the field is absent 9ms
 ✓ tests/integration/newsletter.test.ts > Integration: Newsletter subscription (ISS-114, ISS-127) > unsubscribes without deleting, then a re-subscribe clears unsubscribed_at 29ms
 ✓ tests/integration/newsletter.test.ts > Integration: Newsletter subscription (ISS-114, ISS-127) > keeps a pre-lifecycle row working (legacy backfill semantics) 3ms
{"level":"warn","time":"2026-12-13T10:27:29.752Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
{"level":"warn","time":"2026-12-13T10:27:29.766Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
{"level":"warn","time":"2026-12-13T10:27:29.779Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/worker-route.test.ts > Integration: POST /api/jobs/process Worker Cron Route > drains the deliverables queue via HTTP POST and generates S3 deliverable 56ms
 ✓ tests/integration/product-customizations.test.ts > Integration: Purchase-Time Customizations (ISS-115) > persists option definitions and price deltas through createProduct 0ms
 ✓ tests/integration/product-customizations.test.ts > Integration: Purchase-Time Customizations (ISS-115) > enforces per-type value rules at product creation 1ms
 ✓ tests/integration/product-customizations.test.ts > Integration: Purchase-Time Customizations (ISS-115) > rejects invalid selections at add-to-cart time 13ms
 ✓ tests/integration/product-customizations.test.ts > Integration: Purchase-Time Customizations (ISS-115) > merges identical selections and splits distinct ones into separate lines 34ms
 ✓ tests/integration/product-customizations.test.ts > Integration: Purchase-Time Customizations (ISS-115) > snapshots selections immutably at checkout and prices deltas server-side 21ms
 ✓ tests/integration/privacy-rectification.test.ts > Integration: staff-mediated rectification > corrects a guest order email and only the changed address fields 10ms
 ✓ tests/integration/privacy-rectification.test.ts > Integration: staff-mediated rectification > rejects a second correction on the same request 1ms
 ✓ tests/integration/privacy-rectification.test.ts > Integration: staff-mediated rectification > corrects booking contact data 5ms
 ✓ tests/integration/privacy-rectification.test.ts > Integration: staff-mediated rectification > binds the target to the request identity and open-record policy 6ms
 ✓ tests/integration/privacy-rectification.test.ts > Integration: staff-mediated rectification > rejects an order email change on an account-owned order 2ms
 ✓ tests/integration/privacy-rectification.test.ts > Integration: staff-mediated rectification > rejects an unchanged contact value without consuming the request 3ms
 ✓ tests/integration/payments.test.ts > Integration: Payment Webhooks & Replay Protection Ledger > processes successful Stripe payment, records payment, updates order to paid, and commits stock 26ms
 ✓ tests/integration/payments.test.ts > Integration: Payment Webhooks & Replay Protection Ledger > processes failed Conekta payment, cancels order, and releases reserved stock back to available 25ms
 ✓ tests/integration/webhooks.test.ts > Integration: Live Webhook HTTP Route Handlers > handles Stripe webhook POST request via live Next.js route handler 20ms
 ✓ tests/integration/webhooks.test.ts > Integration: Live Webhook HTTP Route Handlers > handles Conekta webhook POST request via live Next.js route handler 27ms
 ✓ tests/integration/admin-rbac.test.ts > Integration: forged role cannot escalate (OWN-AC-02) > ignores a role field on public registration and creates a customer 46ms
 ✓ tests/integration/privacy-requests.test.ts > Integration: ARCO privacy requests > creates a request with 20 + 15 business-day anchors and an audit row 3ms
 ✓ tests/integration/privacy-requests.test.ts > Integration: ARCO privacy requests > scopes the account list and API to the signed-in subject 5ms
 ✓ tests/integration/privacy-requests.test.ts > Integration: ARCO privacy requests > creates from the account API with the session email and account channel 5ms
 ✓ tests/integration/privacy-requests.test.ts > Integration: ARCO privacy requests > requires authentication 0ms
 ✓ tests/integration/privacy-requests.test.ts > Integration: ARCO privacy requests > enforces the state machine and requires a response to close 10ms
 ✓ tests/integration/privacy-requests.test.ts > Integration: ARCO privacy requests > filters the inbox and counts overdue active requests 3ms
 ✓ tests/integration/privacy-requests.test.ts > Integration: ARCO privacy requests > places and releases a legal hold without deleting history 7ms
 ✓ tests/integration/conekta-webhook-secret.test.ts > Integration: Conekta webhook secret resolution (ISS-122 production parity) > accepts a webhook signed with CONEKTA_WEBHOOK_SECRET when the legacy var is unset 23ms
 ✓ tests/integration/conekta-webhook-secret.test.ts > Integration: Conekta webhook secret resolution (ISS-122 production parity) > stays fail-closed (400) for a signature from any other secret 19ms
 ✓ tests/integration/dashboard-sprint0.test.ts > ISS-170 C-01: dashboard inventory adjust > adjusts when the form submits the field name the dashboard renders 3ms
 ✓ tests/integration/dashboard-sprint0.test.ts > ISS-170 C-01: dashboard inventory adjust > rejects a downward adjustment below zero instead of clamping 2ms
 ✓ tests/integration/dashboard-sprint0.test.ts > ISS-170 C-01: dashboard inventory adjust > redirects instead of throwing when the adjustment is not a number 8ms
 ✓ tests/integration/dashboard-sprint0.test.ts > ISS-170 C-01: dashboard inventory adjust > sends an unauthenticated caller to login instead of a 500 0ms
 ✓ tests/integration/dashboard-sprint0.test.ts > ISS-170 C-02a: dashboard product creation produces sellable stock > creates a product whose stock can actually be carted 31ms
 ✓ tests/integration/dashboard-sprint0.test.ts > ISS-170 C-02a: dashboard product creation produces sellable stock > redirects on a duplicate slug instead of leaking a 500 2ms
 ✓ tests/integration/dashboard-sprint0.test.ts > ISS-170 C-02a: dashboard product creation produces sellable stock > rejects a non-numeric price rather than writing NaN 1ms
 × tests/integration/dashboard-sprint0.test.ts > ISS-170 DSH-AC-05: extended create fields > persists category, type, attributes, metadata, images and options from the submitted form 16ms
   → expected { …(6) } to match object { …(3) }
(3 matching properties omitted from actual)
 ✓ tests/integration/account-export.test.ts > Integration: account data export > returns only the signed-in user's bundle 7ms
 ✓ tests/integration/account-export.test.ts > Integration: account data export > includes order, booking, deliverable, newsletter, and consent data 6ms
 ✓ tests/integration/account-export.test.ts > Integration: account data export > omits the newsletter until the address is verified 6ms
 ✓ tests/integration/account-export.test.ts > Integration: account data export > requires authentication 0ms
 ✓ tests/integration/owner-governance.test.ts > Integration: owner governance (OWN-AC-04/05/08) > blocks an admin from promoting to owner 2ms
 ✓ tests/integration/owner-governance.test.ts > Integration: owner governance (OWN-AC-04/05/08) > blocks an admin from demoting or editing an owner row 2ms
 ✓ tests/integration/owner-governance.test.ts > Integration: owner governance (OWN-AC-04/05/08) > lets an owner promote another user and writes an audit row 4ms
 ✓ tests/integration/owner-governance.test.ts > Integration: owner governance (OWN-AC-04/05/08) > refuses to demote the last active owner 7ms
 ✓ tests/integration/owner-governance.test.ts > Integration: owner governance (OWN-AC-04/05/08) > serializes concurrent demotions so at least one owner remains 13ms
 ✓ tests/integration/owner-governance.test.ts > Integration: owner governance (OWN-AC-04/05/08) > records denied attempts when the action logs them 2ms
 ✓ tests/integration/email-verification.test.ts > Integration: email verification and change > verifies the current address with a single-use token 7ms
 ✓ tests/integration/email-verification.test.ts > Integration: email verification and change > changes the address only after confirmation and revokes sessions 9ms
 ✓ tests/integration/email-verification.test.ts > Integration: email verification and change > rejects an address another account already owns 4ms
 ✓ tests/integration/email-verification.test.ts > Integration: email verification and change > rejects an expired token 3ms
 ✓ tests/integration/email-verification.test.ts > Integration: email verification and change > consumes older tokens for the same purpose 7ms
 ✓ tests/integration/email-verification.test.ts > Unit: verification email rendering > builds the locale-specific account link 0ms
 ✓ tests/integration/email-verification.test.ts > Unit: verification email rendering > escapes the link and rejects relative URLs 1ms
{"level":"warn","time":"2026-12-13T10:27:30.785Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/ai-deliverables.test.ts > AI Deliverables Integration & Async Workflow > executes the complete async AI deliverable workflow from job queue to MinIO storage 30ms
 ✓ tests/integration/deliverables.test.ts > Integration: Digital Deliverables Full Workflow > attaches generated PDF deliverable to order, uploads to MinIO, and provides presigned URL 13ms
 ✓ tests/integration/contact-rate-limit.test.ts > Integration: DB-backed fixed-window limiter (ISS-127 AC-12) > records the first attempt as count 1 and allows it 4ms
 ✓ tests/integration/contact-rate-limit.test.ts > Integration: DB-backed fixed-window limiter (ISS-127 AC-12) > increments within the window and rejects past the ceiling 6ms
 ✓ tests/integration/contact-rate-limit.test.ts > Integration: DB-backed fixed-window limiter (ISS-127 AC-12) > does not count one fingerprint against another 5ms
 ✓ tests/integration/contact-rate-limit.test.ts > Integration: DB-backed fixed-window limiter (ISS-127 AC-12) > starts a fresh bucket in the next window 5ms
 ✓ tests/integration/contact-rate-limit.test.ts > Integration: DB-backed fixed-window limiter (ISS-127 AC-12) > is atomic under concurrent requests 5ms
 ✓ tests/integration/contact-rate-limit.test.ts > Integration: DB-backed fixed-window limiter (ISS-127 AC-12) > prunes closed windows without touching the open one 3ms
 ✓ tests/integration/contact-rate-limit.test.ts > Integration: DB-backed fixed-window limiter (ISS-127 AC-12) > fails open (returns null) when the limiter itself is unavailable 0ms
 ✓ tests/integration/contact-rate-limit.test.ts > Integration: DB-backed fixed-window limiter (ISS-127 AC-12) > keeps the table free of request content (PII rule) 1ms
 ✓ tests/integration/contact-rate-limit.test.ts > Integration: DB-backed fixed-window limiter (ISS-127 AC-12) > exposes the count as an integer, not a string 1ms
 ✓ tests/integration/checkout.test.ts > Integration: Idempotent Checkout and Point-in-Time Order Preservation > executes atomic checkout, creates immutable order snapshots, and clears cart 24ms
 ✓ tests/integration/storage.test.ts > Integration: S3-Compatible Object Storage (MinIO) > uploads, inspects, downloads, and deletes an object from local MinIO 15ms
 ✓ tests/integration/storage.test.ts > Integration: S3-Compatible Object Storage (MinIO) > enforces byte caps in downloadFileBounded and maps missing objects 17ms
 ✓ tests/integration/booking-reminders.test.ts > Integration: Booking reminder sweep > stamps and sends 24h and 1h reminders exactly once 18ms
 ✓ tests/integration/collaborators.test.ts > Collaborator Profile, Calendar & Order Assignment Isolation > initializes collaborator profile and default Mon-Fri availability windows 6ms
 ✓ tests/integration/collaborators.test.ts > Collaborator Profile, Calendar & Order Assignment Isolation > enforces strict order assignment isolation and operational-only fields for collaborators 6ms
 ✓ tests/integration/owner-bootstrap.test.ts > Integration: Vercel-safe owner claim (OWN-AC-06) > rejects a wrong token without promoting 2ms
 ✓ tests/integration/owner-bootstrap.test.ts > Integration: Vercel-safe owner claim (OWN-AC-06) > rejects a mismatched email 0ms
 ✓ tests/integration/owner-bootstrap.test.ts > Integration: Vercel-safe owner claim (OWN-AC-06) > rejects an inactive account 2ms
 ✓ tests/integration/owner-bootstrap.test.ts > Integration: Vercel-safe owner claim (OWN-AC-06) > promotes the authenticated user and writes an audit row 5ms
 ✓ tests/integration/owner-bootstrap.test.ts > Integration: Vercel-safe owner claim (OWN-AC-06) > is inert once an owner exists 2ms
 ✓ tests/integration/deliverable-download-security.test.ts > deliverable authorization against real PostgreSQL > allows the order owner, including legacy null-user records 2ms
 ✓ tests/integration/deliverable-download-security.test.ts > deliverable authorization against real PostgreSQL > denies other users, invalid ids, mismatches and skipped records without signing 4ms
 ✓ tests/integration/deliverable-download-security.test.ts > deliverable authorization against real PostgreSQL > authorizes a valid proof for this guest order, including after sign-in 5ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > renders the LandingScreen default from fixture props 1ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > renders the CatalogScreen default from fixture props 1ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > renders the ProductDetailScreen default from fixture props 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > renders the CheckoutScreen default from fixture props 1ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > renders the OrderConfirmationScreen default from fixture props 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > renders the AboutScreen default from fixture props 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > renders the ContactScreen default from fixture props 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > renders the FaqScreen default from fixture props 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > renders the TermsScreen default from fixture props 1ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > renders the PrivacyScreen default from fixture props 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > forwards a selected state and explicit state content for LandingScreen 1ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > forwards a selected state and explicit state content for CatalogScreen 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > forwards a selected state and explicit state content for ProductDetailScreen 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > forwards a selected state and explicit state content for CheckoutScreen 1ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > forwards a selected state and explicit state content for OrderConfirmationScreen 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > forwards a selected state and explicit state content for AboutScreen 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > forwards a selected state and explicit state content for ContactScreen 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > forwards a selected state and explicit state content for FaqScreen 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > forwards a selected state and explicit state content for TermsScreen 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > forwards a selected state and explicit state content for PrivacyScreen 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > renders the shared storefront state ready 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > renders the shared storefront state loading 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > renders the shared storefront state empty 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > renders the shared storefront state error 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > renders the shared storefront state unauthorized 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > renders checkout form/summary/status regions and error semantics 1ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > renders auth and legal surfaces in every applicable state 3ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > keeps the error surface labelled and recovery content caller-owned 1ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > resolves PromoBar and CartDrawer through typed slot overrides 1ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > keeps route-owned paging outside a screen override that ignores children 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront surface contracts (ISS-204) > lets an institutional override retain the route body 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront invariant source guards (ISS-204 AC-05/06) > keeps every localized page within the 250-line surface budget 3ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront invariant source guards (ISS-204 AC-05/06) > keeps catalog paging outside the replaceable catalog screen 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront invariant source guards (ISS-204 AC-05/06) > keeps statutory identity outside the replaceable footer 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront invariant source guards (ISS-204 AC-05/06) > keeps legal draft/integrity warnings outside the replaceable screen 0ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx > storefront invariant source guards (ISS-204 AC-05/06) > keeps checkout on the shared action and consent boundary 0ms
 ✓ tests/integration/inventory.test.ts > Integration: Concurrency-Safe Inventory Engine > atomically reserves stock, moving available to reserved 5ms
 ✓ tests/integration/inventory.test.ts > Integration: Concurrency-Safe Inventory Engine > rejects reservations exceeding available stock 2ms
 ✓ tests/integration/inventory.test.ts > Integration: Concurrency-Safe Inventory Engine > commits stock upon purchase, reducing total and reserved stock 4ms
 ✓ tests/integration/jobs.test.ts > Integration: Durable PostgreSQL Background Jobs Queue > enqueues, locks with skip-locked, and completes a background job successfully 5ms
 ✓ tests/integration/jobs.test.ts > Integration: Durable PostgreSQL Background Jobs Queue > retries a failing job with backoff and marks failed when max attempts exceeded 11ms
 ✓ tests/integration/maintenance-mode.test.ts > Integration: maintenance mode (DBM-AC-07) > returns a 503 maintenance page for storefront pages 1ms
 ✓ tests/integration/maintenance-mode.test.ts > Integration: maintenance mode (DBM-AC-07) > covers localized storefront routes 1ms
 ✓ tests/integration/maintenance-mode.test.ts > Integration: maintenance mode (DBM-AC-07) > keeps the status page reachable, because that is when it is needed 4ms
 ✓ tests/integration/maintenance-mode.test.ts > Integration: maintenance mode (DBM-AC-07) > pauses the background worker with a machine-readable 503 1ms
 ✓ tests/integration/maintenance-mode.test.ts > Integration: maintenance mode (DBM-AC-07) > pauses storefront API writes with a machine-readable 503 0ms
 ✓ tests/integration/maintenance-mode.test.ts > Integration: maintenance mode (DBM-AC-07) > keeps health, readiness, admin, login, and spec reachable 4ms
 ✓ tests/integration/maintenance-mode.test.ts > Integration: maintenance mode (DBM-AC-07) > keeps Next internals and static assets reachable 1ms
 ✓ tests/integration/maintenance-mode.test.ts > Integration: maintenance mode (DBM-AC-07) > does nothing when maintenance mode is off 1ms
 ✓ tests/integration/post-payment-jobs.test.ts > Integration: Post-Payment Automatic Job Enqueuing > enqueues order confirmation email and AI deliverable jobs upon order payment 4ms
 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 8ms
 ✓ tests/integration/checkout-identity.test.ts > Integration: order identity persistence (ISS-180) > stores user_id for a signed-in buyer while keeping the receipt address 3ms
 ✓ tests/integration/checkout-identity.test.ts > Integration: order identity persistence (ISS-180) > still stores a guest order with no user_id 3ms
 ✓ tests/integration/checkout-identity.test.ts > Integration: order identity persistence (ISS-180) > refuses an order with neither an owner nor a contact address 1ms
 ✓ tests/integration/booking-expiry.test.ts > Integration: Expired pending booking release > cancels pending bookings older than 15 minutes 2ms
 ✓ tests/integration/db.test.ts > Database Real Integration Test (PostgreSQL) > connects to real database and returns database name 1ms
 ✓ tests/integration/db.test.ts > Database Real Integration Test (PostgreSQL) > verifies seeded admin and customer users exist in users table 2ms
 ✓ tests/integration/db.test.ts > Database Real Integration Test (PostgreSQL) > verifies products, variants and inventory relations exist 3ms
 ✓ tests/integration/db.test.ts > Database Real Integration Test (PostgreSQL) > verifies integer minor units price representation (not floating point) 1ms
 ✓ tests/integration/admin-product.test.ts > Integration: Admin Product, Variant & Inventory Creation > creates a product with variant and initial inventory in a single workflow 4ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/dashboard-sprint0.test.ts > ISS-170 DSH-AC-05: extended create fields > persists category, type, attributes, metadata, images and options from the submitted form
AssertionError: expected { …(6) } to match object { …(3) }
(3 matching properties omitted from actual)

- Expected
+ Received

  {
    "altText": "Test",
-   "sortOrder": 1,
+   "sortOrder": 0,
    "url": "https://example.com/test.jpg",
  }

 ❯ tests/integration/dashboard-sprint0.test.ts:326:21
    324|         .from(productImages)
    325|         .where(eq(productImages.productId, product!.id));
    326|       expect(image).toMatchObject({
       |                     ^
    327|         url: "https://example.com/test.jpg",
    328|         altText: "Test",

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/integration/product-image-cleanup.test.ts > a worker cannot claim an overdue task in the middle of the request's deletion
AssertionError: expected 'a1b1639a-e18b-48ff-93da-0e24ddc7f10d' to be null

- Expected:
null

+ Received:
"a1b1639a-e18b-48ff-93da-0e24ddc7f10d"

 ❯ tests/integration/product-image-cleanup.test.ts:161:19
    159|   try {
    160|     expect((await detach()).status).toBe(204);
    161|     expect(claim).toBeNull();
       |                   ^
    162|     expect(await tasks()).toMatchObject([{ status: "completed", attemp…
    163|   } finally {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  2 failed | 76 passed (78)
      Tests  2 failed | 590 passed (592)
   Start at  10:26:53
   Duration  37.98s (transform 2.35s, setup 107ms, collect 3.88s, tests 33.09s, environment 2ms, prepare 193ms)
```

## Appended 2026-12-13T10:36:06.215Z

- **command**: `npx vitest run tests/integration/product-image-contract.test.ts tests/unit/storefront-smoke.test.ts tests/unit/deploy-vercel.test.ts --reporter verbose 2>&1`
- **exit**: 1

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > lower UUIDs: upload, gallery, API, PDP metadata and private bytes agree 132ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > upper UUIDs: upload, gallery, API, PDP metadata and private bytes agree 54ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > mixed UUIDs: upload, gallery, API, PDP metadata and private bytes agree 51ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > compares UUIDs, not object keys: reads and detaches the exact legacy object and compacts 34ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > rejects a wrong pair and a matching row with another product's key without object access or writes 23ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > a private object is not read for an archived product, but an admin can still detach it 28ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > preserves external redirects and detach, while denying archived public reads 12ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > checks authorization before validating UUIDs; malformed paths never reach storage 21ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > admin create compacts omitted ranks in input order 17ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > import create compacts omitted ranks in input order 31ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > orders legacy ties by UUID for gallery, PDP and metadata before an append compacts them 29ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > patch persists dense stable positions without a later append 41ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > import persists dense stable positions without a later append 55ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > a replacement queued behind an upload is compact even when it commits last 85ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > checks the cap when import commits before an upload 126ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes same-case uploads at nine: one 201, one 422, positions 0–9 119ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case uploads at nine: one 201, one 422, positions 0–9 116ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case removal then append, with no gap or duplicate 125ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an append follows the normalized positions of a tied and sparse replacement 128ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > checks the cap after a mixed-case PATCH replaces the gallery 123ms
 × tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > never switches galleries if a slug is reassigned while import waits for its lock 76ms
   → expected { ok: true, createdProducts: +0, …(7) } to match object { ok: false, …(1) }
(7 matching properties omitted from actual)
   → expected [ { …(6) }, { …(6) } ] to have a length of +0 but got 2
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an earlier mixed-case upload makes the import preview stale under the shared lock 127ms
stderr | tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > checks the returned marker es-MX:never before promotion and persists the verified candidate
[release:vercel] autoAssignCustomDomains is enabled; verify Vercel production-branch auto-deploy behavior before the next production push. This workflow does not change the project setting.

stderr | tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"enableGitDeployments":true}
[release:vercel] autoAssignCustomDomains is enabled; verify Vercel production-branch auto-deploy behavior before the next production push. This workflow does not change the project setting.

 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > records only validated, public deployment metadata for en,es-MX/always 1ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > records only validated, public deployment metadata for en/always 0ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > records only validated, public deployment metadata for en/never 0ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > records only validated, public deployment metadata for es-MX/always 0ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > records only validated, public deployment metadata for es-MX/never 0ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > treats missing optional production secrets as absent but rejects ambiguous metadata 1ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > wires preflight, deployment and both maintenance checks, not the current pair into rollback 1ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > checks the returned marker es-MX:never before promotion and persists the verified candidate 30ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > checks the returned marker en:always before promotion and persists the verified candidate 4ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > checks the returned marker undefined before promotion and persists the verified candidate 3ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"substate":"ROLLING"} 3ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"substate":"PROMOTED"} 3ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"substate":""} 3ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"disableAssignment":true} 4ms
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"enableGitDeployments":true} 6ms
   → promise resolved "undefined" instead of rejecting
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not accept matching headers on a sign-in page pretending to be health 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"compiled":"en:always"} 4ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"offline":true} 3ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"compiled":null} 4ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildStatus":307} 3ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildStatus":401} 3ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildUrl":"changed.vercel.app"} 3ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildUrl":"fixture.vercel.app.example.com"} 3ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > cannot promote a declaration without independent build proof: {"buildUrl":"https://ignored@fixture.vercel.app"} 3ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not roll back to an inconsistent build (en:never) 1ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not roll back to an inconsistent build (null) 1ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > verifies every bilingual document on an unmarked rollback destination before moving the pointer 12ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > supports a real pre-header bilingual rollback target after checking all 12 documents 8ms
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects changed project settings after proving a rollback build ({"enableGitDeployments":true}) 3ms
   → promise resolved "{ deploymentId: 'dpl_target', …(4) }" instead of rejecting
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects changed project settings after proving a rollback build ({"disableAssignment":true}) 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not accept drift between the verified target marker and the serving origin 10ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > refuses to move the pointer if the previous deployment has malformed metadata 1ms
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects non-HTTPS and non-origin base URLs before any request 3ms
   → expected [Function] to throw error including 'HTTPS origin' but got 'Unexpected network destination'
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > uses the verified previous deployment even for a same-SHA rollback to bare Spanish 14ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > observes the contract window before migration and fails on a false admin redirect 22ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > requires both homes and all twelve pages for a pre-profile rollback 8ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not let same-language login HTML pass any legal probe 7ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (0) 7ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (1) 6ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (2) 6ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (3) 6ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (4) 7ms
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (5) 8ms
   → promise resolved "undefined" instead of rejecting
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (6) 10ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (7) 9ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (8) 6ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (9) 8ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (10) 9ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (11) 6ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (0) 7ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (1) 6ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (2) 10ms
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (3) 6ms
   → promise resolved "undefined" instead of rejecting
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (4) 6ms
   → promise resolved "undefined" instead of rejecting
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (5) 6ms
   → promise resolved "undefined" instead of rejecting
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (6) 6ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for malformed deployment metadata and records the failed target 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for mismatch deployment metadata and records the failed target 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for missing deployment metadata and records the failed target 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for wrong ID deployment metadata and records the failed target 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for wrong SHA deployment metadata and records the failed target 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for alias drift deployment metadata and records the failed target 7ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for profile drift deployment metadata and records the failed target 7ms
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > keeps automatic rollback ineligible if proof is interrupted after a build mismatch 6ms
   → expected '\n        id: rollback\n        if: s…' to contain 'steps.smoke.outputs.target_verificati…'
 × tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > reports every bad route, guard and header without following or logging the location 8ms
   → ENOENT: no such file or directory, open '/tmp/smoke-275-hldhmk/outputs'
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > creates a production deployment for the exact SHA, not a branch 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > requires every configured production URL to be a valid HTTPS origin 0ms
 × tests/unit/deploy-vercel.test.ts > Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > rejects IP literals, single-label names, and special-use/reserved DNS names 2ms
   → expected [Function] to throw an error
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > does not make Vercel API requests when configured production host validation fails 1ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > fails when the project has no Git link 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > classifies READY, failed, and pending states 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > rejects deployments with the wrong project or exact commit SHA 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > builds the rollback request with the team scope 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel production promotion verification (ISS-269) > does not promote again when candidate and all aliases are already verified 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel production promotion verification (ISS-269) > promotes once when the candidate pointer is active but required aliases are missing 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel production promotion verification (ISS-269) > reconciles a lost promotion response without retrying the mutating request 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel production promotion verification (ISS-269) > stops immediately on a definite promotion rejection 1ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel production promotion verification (ISS-269) > refuses to overwrite a target changed since the pre-deploy snapshot 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel production promotion verification (ISS-269) > rejects a matching read that completes after the verification deadline 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel production promotion verification (ISS-269) > stops polling if another actor replaces the target during alias propagation 1ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel production promotion verification (ISS-269) > fails closed when the active candidate never receives every configured alias 1ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel smoke target verification (ISS-269) > requires exact deployment identity, active production pointer, and every alias 1ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel rollback target and alias verification (ISS-269) > preflights the expected current target and exact identity for interrupted promotion recovery 1ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel rollback target and alias verification (ISS-269) > rejects the expected active target before any Vercel API read or mutation 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel rollback target and alias verification (ISS-269) > rejects an already-active destination when it differs from the expected current snapshot 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel rollback target and alias verification (ISS-269) > verifies the rollback deployment SHA, active pointer, and aliases 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel rollback target and alias verification (ISS-269) > reconciles a lost rollback response without repeating the POST 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel rollback target and alias verification (ISS-269) > restores the no-mutation path when the requested rollback target is already active but aliases are missing 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel rollback target and alias verification (ISS-269) > classifies a definite rollback rejection as not applied 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel rollback target and alias verification (ISS-269) > fails closed when rollback target aliases do not propagate before timeout 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: Vercel rollback target and alias verification (ISS-269) > refuses a stale rollback before mutating Vercel 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: known-good rollback target selection > uses the active target when it owns every production host 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: known-good rollback target selection > skips an unaliased active target and finds the last alias-owning deployment 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: known-good rollback target selection > refuses to release when no alias-owning production deployment exists 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: known-good rollback target selection > returns null for a first release with no production target 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: rollback alias precondition > refuses an unaliased rollback target before mutation when autoAssign is false 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: promotion alias precondition > refuses to promote an unaliased candidate when autoAssign is false 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: promotion alias precondition > allows a candidate that already owns the hosts when autoAssign is false 0ms
 ✓ tests/unit/deploy-vercel.test.ts > Unit: promotion alias precondition > allows promotion when autoAssign can assign the hosts 0ms

⎯⎯⎯⎯⎯⎯ Failed Tests 11 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > never switches galleries if a slug is reassigned while import waits for its lock
AssertionError: expected { ok: true, createdProducts: +0, …(7) } to match object { ok: false, …(1) }
(7 matching properties omitted from actual)

- Expected
+ Received

  {
-   "issues": [
-     {
-       "code": "preview_stale",
-     },
-   ],
-   "ok": false,
+   "issues": [],
+   "ok": true,
  }

 ❯ tests/integration/product-image-contract.test.ts:630:31
    628|       await commit;
    629|     }
    630|     expect.soft(await commit).toMatchObject({ ok: false, issues: [{ co…
       |                               ^
    631|     expect(await rows()).toHaveLength(0);
    632|     expect(await rows(otherProductId)).toHaveLength(0);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/12]⎯

 FAIL  tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > never switches galleries if a slug is reassigned while import waits for its lock
AssertionError: expected [ { …(6) }, { …(6) } ] to have a length of +0 but got 2

- Expected
+ Received

- 0
+ 2

 ❯ tests/integration/product-image-contract.test.ts:632:40
    630|     expect.soft(await commit).toMatchObject({ ok: false, issues: [{ co…
    631|     expect(await rows()).toHaveLength(0);
    632|     expect(await rows(otherProductId)).toHaveLength(0);
       |                                        ^
    633|   });
    634|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/12]⎯

 FAIL  tests/unit/deploy-vercel.test.ts > Unit: Vercel exact-SHA deploy requests (REL2-AC-07) > rejects IP literals, single-label names, and special-use/reserved DNS names
AssertionError: expected [Function] to throw an error

- Expected:
null

+ Received:
undefined

 ❯ tests/unit/deploy-vercel.test.ts:70:53
     68|       "https://-shop.example.com",
     69|     ]) {
     70|       expect(() => expectedProductionHosts(origin)).toThrow(/public HT…
       |                                                     ^
     71|     }
     72|     expect(expectedProductionHosts("https://shop.example.com")).toEqua…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/12]⎯

 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > quarantines a candidate if staging or live assignment is unsafe: {"enableGitDeployments":true}
AssertionError: promise resolved "undefined" instead of rejecting

- Expected:
Error {
  "message": "rejected promise",
}

+ Received:
undefined

 ❯ tests/unit/storefront-smoke.test.ts:361:26
    359|     process.argv[process.argv.indexOf("--tag") + 1] = "staging";
    360|     const mutations = transport("es-MX:never", { active: "dpl_previous…
    361|     await expect(deploy()).rejects.toThrow(/STAGED|autoAssignCustomDom…
       |                          ^
    362|     expect(mutations).toEqual(["/v13/deployments"]);
    363|     expect(readState("staging")?.deployment).toMatchObject({

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/12]⎯

 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects changed project settings after proving a rollback build ({"enableGitDeployments":true})
AssertionError: promise resolved "{ deploymentId: 'dpl_target', …(4) }" instead of rejecting

- Expected
+ Received

- Error {
-   "message": "rejected promise",
+ {
+   "aliases": [
+     "shop.example.com",
+   ],
+   "autoAssignCustomDomains": true,
+   "autoAssignCustomDomainsBefore": true,
+   "deploymentId": "dpl_target",
+   "sha": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  }

 ❯ tests/unit/storefront-smoke.test.ts:476:7
    474|           expectedHosts: ["shop.example.com"],
    475|         }),
    476|       ).rejects.toThrow(/no .*mutation|no rollback request/i);
       |       ^
    477|       expect(mutations).toEqual([]);
    478|       expect(calls).toEqual(["/api/health"]);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/12]⎯

 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects non-HTTPS and non-origin base URLs before any request
AssertionError: expected [Function] to throw error including 'HTTPS origin' but got 'Unexpected network destination'

Expected: "HTTPS origin"
Received: "Unexpected network destination"

 ❯ tests/unit/storefront-smoke.test.ts:517:7
    515|       process.argv[process.argv.indexOf("--base-url") + 1] = value;
    516|       await expect(smoke()).rejects.toThrow("HTTPS origin");
    517|       await expect(checkMaintenance()).rejects.toThrow("HTTPS origin");
       |       ^
    518|     }
    519|     expect(calls).toEqual([]);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/12]⎯

 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects swapped, empty, or non-rendered legal content (5)
AssertionError: promise resolved "undefined" instead of rejecting

- Expected:
Error {
  "message": "rejected promise",
}

+ Received:
undefined

 ❯ tests/unit/storefront-smoke.test.ts:645:25
    643|       },
    644|     });
    645|     await expect(smoke()).rejects.toThrow("exit:1");
       |                         ^
    646|     expect(
    647|       readState(tag)

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[7/12]⎯

 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (3)
 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (4)
 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > does not recognize a missing or inert login form (5)
AssertionError: promise resolved "undefined" instead of rejecting

- Expected:
Error {
  "message": "rejected promise",
}

+ Received:
undefined

 ❯ tests/unit/storefront-smoke.test.ts:667:25
    665|       },
    666|     });
    667|     await expect(smoke()).rejects.toThrow("exit:1");
       |                         ^
    668|     expect(
    669|       readState(tag)

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[8/12]⎯

 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > keeps automatic rollback ineligible if proof is interrupted after a build mismatch
AssertionError: expected '\n        id: rollback\n        if: s…' to contain 'steps.smoke.outputs.target_verificati…'

- Expected
+ Received

- steps.smoke.outputs.target_verification_failed == 'false'
+
+         id: rollback
+         if: steps.smoke.outcome == 'failure' && steps.smoke.outputs.target_verification_failed != 'true'
+

 ❯ tests/unit/storefront-smoke.test.ts:718:22
    716|     const workflow = readFileSync(".github/workflows/release.yml", "ut…
    717|     const rollback = workflow.split("- name: Roll back schema-compatib…
    718|     expect(rollback).toContain("steps.smoke.outputs.target_verificatio…
       |                      ^
    719|     expect(existsSync(join(root, "outputs"))).toBe(false);
    720|   });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[9/12]⎯

 FAIL  tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > reports every bad route, guard and header without following or logging the location
Error: ENOENT: no such file or directory, open '/tmp/smoke-275-hldhmk/outputs'
 ❯ tests/unit/storefront-smoke.test.ts:746:12
    744|     const result = readState(tag)?.smoke;
    745|     expect(result).toMatchObject({ passed: false, verificationFailed: …
    746|     expect(readFileSync(join(root, "outputs"), "utf8")).toContain(
       |            ^
    747|       "target_verification_failed=false",
    748|     );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯
Serialized Error: { errno: -2, code: 'ENOENT', syscall: 'open', path: '/tmp/smoke-275-hldhmk/outputs' }
⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[10/12]⎯


 Test Files  3 failed (3)
      Tests  11 failed | 110 passed (121)
   Start at  10:36:01
   Duration  4.12s (transform 756ms, setup 26ms, collect 1.70s, tests 1.95s, environment 0ms, prepare 196ms)
```

## Appended 2026-12-13T10:39:49.637Z

- **command**: `npx playwright test tests/e2e/product-image-identity.spec.ts --retries=0 -g "detach receipt" 2>&1`
- **exit**: 1

```text

Running 1 test using 1 worker

  ✘  1 [chromium] › tests/e2e/product-image-identity.spec.ts:183:1 › await a detach receipt once; do not infer success from an unrelated 200 page (6.0s)


  1) [chromium] › tests/e2e/product-image-identity.spec.ts:183:1 › await a detach receipt once; do not infer success from an unrelated 200 page

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: false

      210 |   await request;
      211 |   try {
    > 212 |     expect.soft(await remove.isDisabled()).toBe(true);
          |                                            ^
      213 |     expect.soft(await panel.locator('input[type="file"]').isDisabled()).toBe(true);
      214 |   } finally {
      215 |     release();
        at /home/user/com/tests/e2e/product-image-identity.spec.ts:212:44

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: false

      211 |   try {
      212 |     expect.soft(await remove.isDisabled()).toBe(true);
    > 213 |     expect.soft(await panel.locator('input[type="file"]').isDisabled()).toBe(true);
          |                                                                         ^
      214 |   } finally {
      215 |     release();
      216 |   }
        at /home/user/com/tests/e2e/product-image-identity.spec.ts:213:73

    Error: expect(locator).toHaveText(expected) failed

    Locator: getByTestId('product-images-panel').getByRole('alert')
    Expected: "We couldn’t confirm removal. Reload and check the gallery before trying again."
    Timeout: 5000ms
    Error: element(s) not found

    Call log:
      - Expect "toHaveText" getByTestId('product-images-panel').getByRole('alert') with timeout 5000ms
      - waiting for getByTestId('product-images-panel').getByRole('alert')


      215 |     release();
      216 |   }
    > 217 |   await expect(panel.getByRole("alert")).toHaveText(en.Admin.imageRemoveFailed);
          |                                          ^
      218 |   await expect(panel.getByTestId("image-saved")).toHaveCount(0);
      219 |   await expect(remove).toBeEnabled();
      220 |   expect(
        at /home/user/com/tests/e2e/product-image-identity.spec.ts:217:42

    attachment #1: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/product-image-identity-awa-4158d--from-an-unrelated-200-page-chromium/test-failed-1.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/product-image-identity-awa-4158d--from-an-unrelated-200-page-chromium/error-context.md

  1 failed
    [chromium] › tests/e2e/product-image-identity.spec.ts:183:1 › await a detach receipt once; do not infer success from an unrelated 200 page
```

## Appended 2026-12-13T10:56:36.890Z

- **command**: `git rev-parse HEAD && node --conditions=react-server --require tsx/cjs "$W/category.cjs" 2>&1`
- **exit**: 1

```text
421b692285c55be182171d1b993926a6fe650c8b
MED-04 {
  path: '/en/catalog?category=books%2Bart',
  featured: [ 'A book' ],
  total: 25,
  firstPageRows: 24,
  named: [],
  secondPageNames: [ 'A book' ],
  ordinaryCatalogCount: 25
}
Closed the isolated catalog fixture.
```

## Appended 2026-12-13T10:56:36.890Z

- **command**: `cat "$W/category.cjs" 2>&1`
- **exit**: 0

```text
// MED-04 / HIGH-08: does the category link lead to a readable title on page one?
const repo = (file) => require(require("node:path").resolve(file));
const { createDisposableDatabase } = repo(
  "tests/helpers/disposable-database.ts",
);
const { categories, products } = repo("src/infrastructure/db/schema.ts");
const { loadCatalogPage, loadFeaturedProducts, loadStorefrontCategories } =
  repo("src/modules/catalog/browse.ts");
const { parseCatalogFilters, catalogCategoryHref } = repo(
  "src/modules/catalog/browse-filters.ts",
);
async function run() {
  const fixture = await createDisposableDatabase();
  try {
    await fixture.migrateThrough();
    const db = fixture.connection;
    const [category] = await db
      .insert(categories)
      .values({ slug: "books+art", name: "Books" })
      .returning();
    await db
      .insert(products)
      .values([
        {
          categoryId: category.id,
          slug: "book",
          title: "A book",
          createdAt: new Date("2020-01-01"),
        },
        ...Array.from({ length: 24 }, (_, n) => ({
          categoryId: category.id,
          slug: "legacy-" + n,
          title: "\u00a0\t\ufeff",
          createdAt: new Date("2025-01-01"),
        })),
        {
          categoryId: category.id,
          slug: "archived",
          title: "Removed",
          isArchived: true,
          createdAt: new Date("2026-01-01"),
        },
      ]);
    const [promotion] = await loadStorefrontCategories(12, db);
    const path = catalogCategoryHref("en", promotion.slug);
    const query = Object.fromEntries(
      new URL(path, "https://shop.test").searchParams,
    );
    const page = await loadCatalogPage(parseCatalogFilters(query), db);
    const next = await loadCatalogPage(
      parseCatalogFilters({ ...query, page: "2" }),
      db,
    );
    const plain = await loadCatalogPage(parseCatalogFilters({}), db);
    const named = (rows) => rows.map((p) => p.title.trim()).filter(Boolean);
    const featured = named(await loadFeaturedProducts(8, db));
    console.log("MED-04", {
      path,
      featured,
      total: page.totalCount,
      firstPageRows: page.rows.length,
      named: named(page.rows),
      secondPageNames: named(next.rows),
      ordinaryCatalogCount: plain.totalCount,
    });
    if (
      featured.length !== 1 ||
      !named(page.rows).includes("A book") ||
      plain.totalCount !== 25
    )
      process.exitCode = 1;
  } finally {
    await fixture.close();
    console.log("Closed the isolated catalog fixture.");
  }
}
run().catch((e) => {
  console.error("Local experiment error", e.name);
  process.exitCode = 2;
});
```

## Appended 2026-12-13T10:59:01.264Z

- **command**: `git rev-parse HEAD && git diff --name-only HEAD 2>&1`
- **exit**: 0

```text
421b692285c55be182171d1b993926a6fe650c8b
tests/e2e/catalog-promotions.spec.ts
tests/integration/catalog-storefront.test.ts
```

## Appended 2026-12-13T10:59:01.264Z

- **command**: `npx vitest run tests/integration/catalog-storefront.test.ts -t "MED-04:" --reporter verbose 2>&1`
- **exit**: 1

```text

 RUN  v3.2.7 /home/user/com

 ↓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > excludes archived products from every query
 ↓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > searches title and description case-insensitively
 ↓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > does not treat wildcard characters in the search as wildcards
 ↓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > survives injection-shaped search input
 ↓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters by category and product type
 ↓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters by attribute facets case-insensitively and ANDs them
 ↓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters on the display variant's stock
 ↓ tests/integration/catalog-storefront.test.ts > catalog browse: sorting (ISS-190 SR-AC-04) > orders featured and newest identically, newest-first, with an id tie-break
 ↓ tests/integration/catalog-storefront.test.ts > catalog browse: sorting (ISS-190 SR-AC-04) > orders by display-variant price with a deterministic tie-break
 ↓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > partitions the full result set across pages without duplicates
 ↓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > keeps the same partition under every sort
 ↓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > reports an honest total on an out-of-range page
 ↓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > reports zero for an empty filtered result without a row query
 ↓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: inactive-first
 ↓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: all-inactive
 ↓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: variant-tie
 ↓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: no-inventory
 ↓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275: never counts inactive stock or another variant's stock for inStock=1
 ↓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275: keeps active and retired choices in one PDP read and archived products hidden
 ↓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > prefers the active variant even when an inactive one was created first
 ↓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > falls back to the first variant when every variant is inactive
 ↓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > treats a missing inventory row as zero stock
 ↓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > uses the same display variant on the home strip as in the catalog
 ↓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > loads a catalog page in a constant number of statements
 ↓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > adds no statements for filters, sorts or the stock join
 ↓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > loads the home strip in one relational read
 ↓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > keeps the statement count flat as fixture rows grow
 ↓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > reports counts for a filtered page with the stock lateral
 ↓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > excludes newer legacy blanks before the featured limit, not from the catalog
 ↓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > does not advertise or match inactive categories, but keeps their products browsable
 × tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > #275 MED-04: category counts and pages use the same title rule as the promotion 70ms
   → expected [ ' \t\ufeff', ' \t\ufeff', …(22) ] to deeply equal [ 'Book' ]
   → expected 25 to be 1 // Object.is equality
   → expected [ { …(12) } ] to deeply equal []
 ↓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > checks category eligibility before the landing limit, outside the featured window
 ↓ tests/integration/catalog-storefront.test.ts > cleanup guard > only ever wrote prefixed fixture rows

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > #275 MED-04: category counts and pages use the same title rule as the promotion
AssertionError: expected [ ' \t\ufeff', ' \t\ufeff', …(22) ] to deeply equal [ 'Book' ]

- Expected
+ Received

  [
-   "Book",
+   " 	﻿",
+   " 	﻿",
+   " 	﻿",
+   " 	﻿",
+   " 	﻿",
+   " 	﻿",
+   " 	﻿",
+   " 	﻿",
+   " 	﻿",
+   " 	﻿",
+   " 	﻿",
+   " 	﻿",
+   " 	﻿",
+   " 	﻿",
+   " 	﻿",
+   " 	﻿",
+   " 	﻿",
+   " 	﻿",
+   " 	﻿",
+   " 	﻿",
+   " 	﻿",
+   " 	﻿",
+   " 	﻿",
+   " 	﻿",
  ]

 ❯ tests/integration/catalog-storefront.test.ts:788:57
    786|       const statements = await measure(async (counted) => {
    787|         const first = await loadCatalogPage(filters({ category }), cou…
    788|         expect.soft(first.rows.map((row) => row.title)).toEqual(["Book…
       |                                                         ^
    789|         expect.soft(first.totalCount).toBe(1);
    790|       });
 ❯ measure tests/integration/catalog-storefront.test.ts:598:5
 ❯ tests/integration/catalog-storefront.test.ts:786:26

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯

 FAIL  tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > #275 MED-04: category counts and pages use the same title rule as the promotion
AssertionError: expected 25 to be 1 // Object.is equality

- Expected
+ Received

- 1
+ 25

 ❯ tests/integration/catalog-storefront.test.ts:789:39
    787|         const first = await loadCatalogPage(filters({ category }), cou…
    788|         expect.soft(first.rows.map((row) => row.title)).toEqual(["Book…
    789|         expect.soft(first.totalCount).toBe(1);
       |                                       ^
    790|       });
    791|       expect(statements).toHaveLength(3);
 ❯ measure tests/integration/catalog-storefront.test.ts:598:5
 ❯ tests/integration/catalog-storefront.test.ts:786:26

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯

 FAIL  tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > #275 MED-04: category counts and pages use the same title rule as the promotion
AssertionError: expected [ { …(12) } ] to deeply equal []

- Expected
+ Received

- []
+ [
+   {
+     "availableStock": 0,
+     "categorySlug": "books+art",
+     "compareAtPriceInCents": null,
+     "currency": "USD",
+     "description": null,
+     "displayVariantId": null,
+     "hasActiveVariant": false,
+     "id": "86cd7880-f34e-42a6-ab4d-2fef01a384e4",
+     "priceInCents": 0,
+     "productType": "physical",
+     "slug": "named-book",
+     "title": "Book",
+   },
+ ]

 ❯ tests/integration/catalog-storefront.test.ts:793:25
    791|       expect(statements).toHaveLength(3);
    792|       const next = await loadCatalogPage(filters({ category, page: "2"…
    793|       expect(next.rows).toEqual([]);
       |                         ^
    794|       expect(next.totalCount).toBe(1);
    795|     } finally {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯


 Test Files  1 failed (1)
      Tests  1 failed | 32 skipped (33)
   Start at  10:58:41
   Duration  1.52s (transform 206ms, setup 23ms, collect 633ms, tests 507ms, environment 0ms, prepare 126ms)
```

## Appended 2026-12-13T10:59:01.264Z

- **command**: `npx playwright test tests/e2e/catalog-promotions.spec.ts --retries=0 -g "past a page of legacy blanks" 2>&1`
- **exit**: 1

```text

Running 2 tests using 1 worker

  ✘  1 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › en: home and footer reach a named result past a page of legacy blanks (5.9s)
  ✘  2 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › es-MX: home and footer reach a named result past a page of legacy blanks (5.9s)


  1) [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › en: home and footer reach a named result past a page of legacy blanks

    Error: expect(locator).toBeVisible() failed

    Locator: locator('main').getByText('Tinta y papel', { exact: true })
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found

    Call log:
      - Expect "toBeVisible" locator('main').getByText('Tinta y papel', { exact: true }) with timeout 5000ms
      - waiting for locator('main').getByText('Tinta y papel', { exact: true })


      65 |         await page.waitForURL(url);
      66 |         await waitForStreamedContent(page);
    > 67 |         await expect(page.locator("main").getByText(entry.title, { exact: true })).toBeVisible();
         |                                                                                    ^
      68 |         await expect(page.getByTestId("catalog-no-results")).toHaveCount(0);
      69 |         if (!screens) await expect(page.locator("select[name=category]")).toHaveValue(entry.slug);
      70 |       }
        at follow (/home/user/com/tests/e2e/catalog-promotions.spec.ts:67:84)
        at /home/user/com/tests/e2e/catalog-promotions.spec.ts:225:7

    attachment #1: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/catalog-promotions-en-home-b9f87-ast-a-page-of-legacy-blanks-chromium/test-failed-1.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/catalog-promotions-en-home-b9f87-ast-a-page-of-legacy-blanks-chromium/error-context.md

  2) [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › es-MX: home and footer reach a named result past a page of legacy blanks

    Error: expect(locator).toBeVisible() failed

    Locator: locator('main').getByText('Tinta y papel', { exact: true })
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found

    Call log:
      - Expect "toBeVisible" locator('main').getByText('Tinta y papel', { exact: true }) with timeout 5000ms
      - waiting for locator('main').getByText('Tinta y papel', { exact: true })


      65 |         await page.waitForURL(url);
      66 |         await waitForStreamedContent(page);
    > 67 |         await expect(page.locator("main").getByText(entry.title, { exact: true })).toBeVisible();
         |                                                                                    ^
      68 |         await expect(page.getByTestId("catalog-no-results")).toHaveCount(0);
      69 |         if (!screens) await expect(page.locator("select[name=category]")).toHaveValue(entry.slug);
      70 |       }
        at follow (/home/user/com/tests/e2e/catalog-promotions.spec.ts:67:84)
        at /home/user/com/tests/e2e/catalog-promotions.spec.ts:225:7

    attachment #1: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/catalog-promotions-es-MX-h-8b447-ast-a-page-of-legacy-blanks-chromium/test-failed-1.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/catalog-promotions-es-MX-h-8b447-ast-a-page-of-legacy-blanks-chromium/error-context.md

  2 failed
    [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › en: home and footer reach a named result past a page of legacy blanks
    [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › es-MX: home and footer reach a named result past a page of legacy blanks
```
