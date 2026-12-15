# command: node_modules/.bin/playwright test --reporter=list --workers=1 --retries=0 tests/e2e/cart-sync-usd.spec.ts tests/e2e/checkout-retry.spec.ts --grep en:\ \(leaving\ status\|a\ successful\ drawer\|lost\ committed\ add\|a\ late\ accepted\|cold\ tabs\|real\ picker\|announce\ an\ unknown\) && node_modules/.bin/vitest run tests/integration/product-image-cleanup.test.ts -t rollback\ until\|queued\ behind\ promotion --reporter=verbose && node_modules/.bin/playwright test --reporter=list --workers=1 --retries=0 tests/e2e/theme-override.spec.ts --grep HIGH-01 && node_modules/.bin/vitest run tests/integration/product-image-cleanup.test.ts tests/integration/product-image-contract.test.ts tests/integration/contact-inbox.test.ts tests/integration/checkout-dispatch.test.ts tests/integration/ai-deliverables-cost-controls.test.ts tests/unit/deploy-rollback-policy.test.ts tests/unit/contact-delivery-freeze.test.ts tests/unit/iss-156-access-inventory.test.ts --reporter=verbose && node_modules/.bin/vitest run tests/integration/checkout-dispatch.test.ts tests/unit/openapi-spec.test.ts --reporter=verbose
# revision: 7c55faa (dirty: in-progress changes, not the final tree; see the PR review record)
# runner: sandbox
# date: 2026-12-14T00:14:54.000Z
# exit: 1

# GH-341 — REVIEW

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `node_modules/.bin/playwright test --reporter=list --workers=1 --retries=0 tests/e2e/cart-sync-usd.spec.ts tests/e2e/checkout-retry.spec.ts --grep en:\ \(leaving\ status\|a\ successful\ drawer\|lost\ committed\ add\|a\ late\ accepted\|cold\ tabs\|real\ picker\|announce\ an\ unknown\)`
- **date**: 2026-12-14T00:14:54.000Z
- **exit**: 1

```text

Running 7 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/helpers/cart-sync.ts:121:7 › server cart USD › en: leaving status in the same layout loads the cart without a status read (1.2s)
  ✓  2 [chromium] › tests/e2e/helpers/cart-sync.ts:140:7 › server cart USD › en: a successful drawer write clears the progressive cart refusal (1.5s)
  ✓  3 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart USD › en: lost committed add, stale storage, reload, explicit repeat and server error (2.4s)
  ✓  4 [chromium] › tests/e2e/helpers/cart-sync.ts:358:7 › server cart USD › en: a late accepted increment cannot undo another tab's removal or target a replacement (4.6s)
  ✘  5 [chromium] › tests/e2e/helpers/cart-sync.ts:536:7 › server cart USD › en: cold tabs share one cookie and recheck shipping when a policy changes (1.2s)
  ✓  6 [chromium] › tests/e2e/helpers/cart-sync.ts:671:7 › server cart USD › en: real picker releases a newly refused hold but not an accepted attachment with a lost reply (5.9s)
  ✓  7 [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › en: announce an unknown session result, then recover the same order (6.2s)


  1) [chromium] › tests/e2e/helpers/cart-sync.ts:536:7 › server cart USD › en: cold tabs share one cookie and recheck shipping when a policy changes

    Error: route.fulfill: Route is already handled!

      565 |             captured();
      566 |             await wait;
    > 567 |             await route.fulfill({ response });
          |                         ^
      568 |           });
      569 |         };
      570 |         await context.route("**/*", holdPreparation);
        at /home/user/com/tests/e2e/helpers/cart-sync.ts:567:25
        at isolatedReply (/home/user/com/tests/e2e/helpers/cart-sync.ts:52:5)
        at holdPreparation (/home/user/com/tests/e2e/helpers/cart-sync.ts:564:11)

    Error: expect(locator).toHaveText(expected) failed

    Locator: getByTestId('cart-drawer').getByTestId('cart-subtotal')
    Expected: "$199.96"
    Error: element(s) not found

    Call log:
      - Expect "toHaveText" getByTestId('cart-drawer').getByTestId('cart-subtotal') with timeout 5000ms
      - waiting for getByTestId('cart-drawer').getByTestId('cart-subtotal')
      - Test ended.


      585 |         }
      586 |         for (const tab of tabs) {
    > 587 |           await expect(drawer(tab).getByTestId("cart-subtotal")).toHaveText(money(19996));
          |                                                                  ^
      588 |           await expect(drawer(tab)).toContainText(t.unlockedFreeShipping);
      589 |         }
      590 |         const lines = () => db.select().from(cartItems).where(eq(cartItems.variantId, base));
        at /home/user/com/tests/e2e/helpers/cart-sync.ts:587:66

    attachment #1: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/cart-sync-usd-server-cart--52117-pping-when-a-policy-changes-chromium/test-failed-2.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    attachment #2: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/cart-sync-usd-server-cart--52117-pping-when-a-policy-changes-chromium/test-failed-1.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/cart-sync-usd-server-cart--52117-pping-when-a-policy-changes-chromium/error-context.md

  1 failed
    [chromium] › tests/e2e/helpers/cart-sync.ts:536:7 › server cart USD › en: cold tabs share one cookie and recheck shipping when a policy changes
  6 passed (32.1s)
```

### Command 2

- **command**: `node_modules/.bin/vitest run tests/integration/product-image-cleanup.test.ts -t rollback\ until\|queued\ behind\ promotion --reporter=verbose`
- **date**: 2026-12-14T00:30:51.697Z
- **exit**: 1

```text

 RUN  v3.2.7 /home/user/com

 ↓ tests/integration/product-image-cleanup.test.ts > #275 A10: a deferred SQL failure preserves both the gallery and the exact private object
 ↓ tests/integration/product-image-cleanup.test.ts > an unavailable store before detach leaves the row and bytes in place
 ↓ tests/integration/product-image-cleanup.test.ts > a failed post-commit deletion is explicit and the normal worker can finish it
 × tests/integration/product-image-cleanup.test.ts > refuses manual and auto rollback until the compatible worker has drained the image queue 948ms
   → expected +0 to be 1 // Object.is equality
 × tests/integration/product-image-cleanup.test.ts > a writer queued behind promotion sees the committed freeze and keeps the gallery and bytes 3020ms
   → expected +0 to be 1 // Object.is equality
 ↓ tests/integration/product-image-cleanup.test.ts > never deletes an exact legacy key still used by another gallery row
 ↓ tests/integration/product-image-cleanup.test.ts > a worker cannot claim an overdue task in the middle of the request's deletion
 ↓ tests/integration/product-image-cleanup.test.ts > a worker replay rechecks references after reattachment
 ↓ tests/integration/product-image-cleanup.test.ts > terminally rejects mismatched owners, buckets, external URLs and tasks before deleting

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/product-image-cleanup.test.ts > refuses manual and auto rollback until the compatible worker has drained the image queue
AssertionError: expected +0 to be 1 // Object.is equality

- Expected
+ Received

- 1
+ 0

 ❯ tests/integration/product-image-cleanup.test.ts:177:29
    175|       const result = rollback(...(status === "processing" ? ["--auto"]…
    176|       expect(result.error).toBeUndefined();
    177|       expect(result.status).toBe(1);
       |                             ^
    178|       expect(result.stderr).toContain(queue);
    179|       expect(result.stdout).not.toContain("would promote");

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/integration/product-image-cleanup.test.ts > a writer queued behind promotion sees the committed freeze and keeps the gallery and bytes
AssertionError: expected +0 to be 1 // Object.is equality

- Expected
+ Received

- 1
+ 0

 ❯ vi.waitFor.timeout tests/integration/product-image-cleanup.test.ts:207:24
    205|           where datname=current_database() and pg_backend_pid()=any(pg…
    206|             and wait_event='advisory'`;
    207|         expect(row?.n).toBe(1);
       |                        ^
    208|       }, {timeout: 3000});
    209|       await promotion`insert into app_settings(key,value) values ('con…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  1 failed (1)
      Tests  2 failed | 7 skipped (9)
   Start at  00:30:52
   Duration  5.64s (transform 497ms, setup 22ms, collect 653ms, tests 4.57s, environment 0ms, prepare 72ms)
```

### Command 3

- **command**: `node_modules/.bin/playwright test --reporter=list --workers=1 --retries=0 tests/e2e/theme-override.spec.ts --grep HIGH-01`
- **date**: 2026-12-14T00:31:02.717Z
- **exit**: 1

```text

Running 1 test using 1 worker

  ✘  1 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (781ms)


  1) [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled

    Error: server HTML before hydration

    expect(received).toContain(expected) // indexOf

    Expected substring: "data-theme=\"atelier-sample\""
    Received string:    "<html lang=\"en\" data-theme=\"minimal-mono\" data-mode=\"dark\" data-density=\"compact\" class=\"h-full antialiased\">"

      78 |       const root = html.match(/<html\b[^>]*>/)?.[0];
      79 |       for (const [key, value] of Object.entries({ theme, mode, density })) {
    > 80 |         expect(root, "server HTML before hydration").toContain(`data-${key}="${value}"`);
         |                                                      ^
      81 |       }
      82 |       if (atelier && !screen) expect(html).toContain('data-slot="hero"');
      83 |     }
        at check (/home/user/com/tests/e2e/theme-override.spec.ts:80:54)
        at /home/user/com/tests/e2e/theme-override.spec.ts:118:3

    attachment #1: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/theme-override-HIGH-01-a-d-8324f-one-leave-switching-enabled-chromium/test-failed-1.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/theme-override-HIGH-01-a-d-8324f-one-leave-switching-enabled-chromium/error-context.md

  1 failed
    [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled
```

### Command 4

- **command**: `node_modules/.bin/vitest run tests/integration/product-image-cleanup.test.ts tests/integration/product-image-contract.test.ts tests/integration/contact-inbox.test.ts tests/integration/checkout-dispatch.test.ts tests/integration/ai-deliverables-cost-controls.test.ts tests/unit/deploy-rollback-policy.test.ts tests/unit/contact-delivery-freeze.test.ts tests/unit/iss-156-access-inventory.test.ts --reporter=verbose`
- **date**: 2026-12-14T00:31:46.541Z
- **exit**: 1

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/product-image-cleanup.test.ts > #275 A10: a deferred SQL failure preserves both the gallery and the exact private object 271ms
 ✓ tests/integration/product-image-cleanup.test.ts > an unavailable store before detach leaves the row and bytes in place 27ms
 ✓ tests/integration/product-image-cleanup.test.ts > a failed post-commit deletion is explicit and the normal worker can finish it 224ms
 ✓ tests/integration/product-image-cleanup.test.ts > refuses manual and auto rollback until the compatible worker has drained the image queue 2673ms
 × tests/integration/product-image-cleanup.test.ts > a writer queued behind promotion sees the committed freeze and keeps the gallery and bytes 3070ms
   → expected +0 to be 1 // Object.is equality
 ✓ tests/integration/product-image-cleanup.test.ts > never deletes an exact legacy key still used by another gallery row 98ms
 ✓ tests/integration/product-image-cleanup.test.ts > a worker cannot claim an overdue task in the middle of the request's deletion 48ms
 ✓ tests/integration/product-image-cleanup.test.ts > a worker replay rechecks references after reattachment 90ms
 ✓ tests/integration/product-image-cleanup.test.ts > terminally rejects mismatched owners, buckets, external URLs and tasks before deleting 106ms
 ✓ tests/integration/checkout-dispatch.test.ts > does not open a session when cancellation wins just before dispatch 252ms
 ✓ tests/integration/checkout-dispatch.test.ts > fences a late success after dispatch ownership changes 309ms
 ✓ tests/integration/checkout-dispatch.test.ts > fences a late decline after dispatch ownership changes 227ms
{"level":"warn","time":"2026-12-14T00:31:57.845Z","scope":"checkout","msg":"Checkout dispatch release failed; waiting for expiry"}
 ✓ tests/integration/checkout-dispatch.test.ts > rejects a second purchase sharing a changed line before two snapshots can consume it 280ms
 ✓ tests/integration/checkout-dispatch.test.ts > keeps a committed redirect even if releasing the dispatch lease fails 115ms
 ✓ tests/integration/checkout-dispatch.test.ts > rolls back line consumption if the increment cannot be saved after session persistence 229ms
 ✓ tests/integration/checkout-dispatch.test.ts > cancellation permits a changed order; a late cleanup cannot take its claim 426ms
 ✓ tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: before lookup 227ms
 ✓ tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: during binding 187ms
 ✓ tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: retryable decline 164ms
 ✓ tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: legacy paid 206ms
 ✓ tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: legacy pending 231ms
 ✓ tests/integration/checkout-dispatch.test.ts > projects only a replay hint for a pending web basket after retirement and policy removal 272ms
 ✓ tests/integration/checkout-dispatch.test.ts > does not append an unrelated pending session to an already settled intent 121ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class 2249ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > counts protected tables from named and namespace imports 1ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > counts parenthesized table arguments and relational queries on member receivers 0ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > has no unclassified raw-SQL references to the protected tables 23ms
 ✓ tests/unit/iss-156-access-inventory.test.ts > ISS-156 protected-table access inventory > keeps every access class and protected-table name within the documented vocabulary 16ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > lower UUIDs: upload, gallery, API, PDP metadata and private bytes agree 83ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > upper UUIDs: upload, gallery, API, PDP metadata and private bytes agree 60ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > mixed UUIDs: upload, gallery, API, PDP metadata and private bytes agree 45ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > compares UUIDs, not object keys: reads and detaches the exact legacy object and compacts 61ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > rejects a wrong pair and a matching row with another product's key without object access or writes 33ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > a private object is not read for an archived product, but an admin can still detach it 36ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > preserves external redirects and detach, while denying archived public reads 19ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > checks authorization before validating UUIDs; malformed paths never reach storage 41ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > admin create compacts omitted ranks in input order 50ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > import create compacts omitted ranks in input order 39ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > orders legacy ties by UUID for gallery, PDP and metadata before an append compacts them 52ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > patch persists dense stable positions without a later append 65ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > import persists dense stable positions without a later append 53ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > a replacement queued behind an upload is compact even when it commits last 104ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > checks the cap when import commits before an upload 139ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes same-case uploads at nine: one 201, one 422, positions 0–9 119ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case uploads at nine: one 201, one 422, positions 0–9 123ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case removal then append, with no gap or duplicate 128ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an append follows the normalized positions of a tied and sparse replacement 128ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > checks the cap after a mixed-case PATCH replaces the gallery 117ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > never switches galleries if a slug is reassigned while import waits for its lock 63ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an earlier mixed-case upload makes the import preview stale under the shared lock 120ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > persists the message first and records a failed notification without losing it 21ms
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

 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > retries a persisted failed notification and audits the outcome 58ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > serializes concurrent retries and records one successful send 16ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > releases the database while sending and fences a late retry finalization 38ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > returns uncertain when retry finalization fails after the provider accepts 30ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > reconciles a legacy pre-consent pending acknowledgment without an outcome 28ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > reconciles one delivery at a time and leaves the other claim fenced 26ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > stores a submission without claims while the rollback freeze is active 8ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > clears the claim on a confirmed pre-send retry rejection 8ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > rejects deletion while delivery is pending and rolls back deletion if audit fails 18ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > allows deletion of a legacy row with the migration-default pending acknowledgement 4ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > rejects an invalid submission before writing anything 2ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > drops honeypot submissions without writing a row 2ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > rate limits a flood so spam cannot reach the admin list 96ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > limits independently by IP and normalized email 108ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > does not consume an email bucket when the IP is already limited 70ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > keeps spam out of the default list and counts it separately 35ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > enforces the state machine, writes an audit row, and refuses illegal jumps 31ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > is reachable through the server action and reports the real outcome (not always success) 76ms
{"level":"warn","time":"2026-12-14T00:32:06.332Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-FRESH-module_disabled-1797208326285-380e65","reason":"disabled"}
{"level":"warn","time":"2026-12-14T00:32:06.355Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-FRESH-order_budget-1797208326285-380e65","reason":"order_budget","limit":1,"used":0,"requested":2268,"dailyTokensUsed":"[redacted]"}
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > executes with the committed module.generatedDeliverables even without the browser refresh 25ms
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > executes with the committed llm.maxTokensPerOrder even without the browser refresh 24ms
{"level":"warn","time":"2026-12-14T00:32:06.481Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-BUDGET-1797208326285-380e65-1797208326285-380e65","reason":"order_budget","limit":1,"used":0,"requested":281,"dailyTokensUsed":"[redacted]"}
{"level":"warn","time":"2026-12-14T00:32:06.509Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-ORDER_CAP-1797208326285-380e65-1797208326285-380e65","reason":"order_budget","limit":8000,"used":8000,"requested":2271,"dailyTokensUsed":"[redacted]"}
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > records token usage, cost and generator metadata for a successful generation 65ms
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > drops an injection-shaped note, audits it, and still produces a labelled deliverable 41ms
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > refuses an over-budget generation before the provider, recording skipped_budget 25ms
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > marks a budget refusal thrown by the production handler as terminal 23ms
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > aggregates the admin spend summary from stored metadata 21ms
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > is idempotent: an order with a deliverable never enqueues a second job 6ms
 ✓ tests/unit/deploy-rollback-policy.test.ts > Unit: rollback eligibility (REL2-AC-09) > rejects rollback to the expected active deployment before opening the delivery fence 1ms
 ✓ tests/unit/deploy-rollback-policy.test.ts > Unit: rollback eligibility (REL2-AC-09) > trusts only completed release runs or default-branch manual dispatches for rollback evidence 0ms
 ✓ tests/unit/deploy-rollback-policy.test.ts > Unit: rollback eligibility (REL2-AC-09) > allows auto-rollback for a schema-compatible smoke failure 0ms
 ✓ tests/unit/deploy-rollback-policy.test.ts > Unit: rollback eligibility (REL2-AC-09) > blocks auto-rollback when a contract migration was applied 0ms
 ✓ tests/unit/deploy-rollback-policy.test.ts > Unit: rollback eligibility (REL2-AC-09) > requires reconciliation instead of auto rollback when target verification failed 7ms
 ✓ tests/unit/deploy-rollback-policy.test.ts > Unit: rollback eligibility (REL2-AC-09) > blocks auto-rollback for a database outage 0ms
 ✓ tests/unit/deploy-rollback-policy.test.ts > Unit: rollback eligibility (REL2-AC-09) > blocks auto-rollback when the migration failed 0ms
 ✓ tests/unit/deploy-rollback-policy.test.ts > Unit: rollback eligibility (REL2-AC-09) > does not auto-rollback without a smoke failure 0ms
 ✓ tests/unit/deploy-rollback-policy.test.ts > Unit: rollback eligibility (REL2-AC-09) > requires an explicit target for promotion-unverified manual recovery 1ms
 ✓ tests/unit/deploy-rollback-policy.test.ts > Unit: rollback eligibility (REL2-AC-09) > allows a manual rollback for a healthy expand-only release 0ms
 ✓ tests/unit/deploy-rollback-policy.test.ts > Unit: rollback eligibility (REL2-AC-09) > blocks manual rollback for contract releases and DB outages 0ms
 ✓ tests/unit/deploy-rollback-policy.test.ts > Unit: rollback eligibility (REL2-AC-09) > blocks rollback while a retained delivery claim exists 0ms
 ✓ tests/unit/contact-delivery-freeze.test.ts > Unit: delivery freeze thaw guard > reads the stored freeze, generation, target and status 0ms
 ✓ tests/unit/contact-delivery-freeze.test.ts > Unit: delivery freeze thaw guard > refuses a thaw with no freeze or no generation 0ms
 ✓ tests/unit/contact-delivery-freeze.test.ts > Unit: delivery freeze thaw guard > refuses a stale generation after a newer rollback 0ms
 ✓ tests/unit/contact-delivery-freeze.test.ts > Unit: delivery freeze thaw guard > refuses an unknown outcome until a recovery attestation is given 0ms
 ✓ tests/unit/contact-delivery-freeze.test.ts > Unit: delivery freeze thaw guard > refuses a repeat rollback while the prior outcome is unknown 0ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/product-image-cleanup.test.ts > a writer queued behind promotion sees the committed freeze and keeps the gallery and bytes
AssertionError: expected +0 to be 1 // Object.is equality

- Expected
+ Received

- 1
+ 0

 ❯ vi.waitFor.timeout tests/integration/product-image-cleanup.test.ts:218:26
    216|           where datname=current_database() and pg_backend_pid()=any(pg…
    217|             and wait_event='advisory'`;
    218|           expect(row?.n).toBe(1);
       |                          ^
    219|         },
    220|         { timeout: 3000 },

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 7 passed (8)
      Tests  1 failed | 93 passed (94)
   Start at  00:31:46
   Duration  19.88s (transform 1.70s, setup 35ms, collect 2.47s, tests 16.89s, environment 2ms, prepare 146ms)
```

### Command 5

- **command**: `node_modules/.bin/vitest run tests/integration/checkout-dispatch.test.ts tests/unit/openapi-spec.test.ts --reporter=verbose`
- **date**: 2026-12-14T00:41:07.863Z
- **exit**: 1

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/checkout-dispatch.test.ts > does not open a session when cancellation wins just before dispatch 125ms
 ✓ tests/integration/checkout-dispatch.test.ts > fences a late success after dispatch ownership changes 161ms
 ✓ tests/integration/checkout-dispatch.test.ts > fences a late decline after dispatch ownership changes 192ms
{"level":"warn","time":"2026-12-14T00:41:11.200Z","scope":"checkout","msg":"Checkout dispatch release failed; waiting for expiry"}
 ✓ tests/integration/checkout-dispatch.test.ts > rejects a second purchase sharing a changed line before two snapshots can consume it 217ms
 ✓ tests/integration/checkout-dispatch.test.ts > keeps a committed redirect even if releasing the dispatch lease fails 95ms
 ✓ tests/integration/checkout-dispatch.test.ts > rolls back line consumption if the increment cannot be saved after session persistence 155ms
 ✓ tests/integration/checkout-dispatch.test.ts > cancellation permits a changed order; a late cleanup cannot take its claim 194ms
 ✓ tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: before lookup 158ms
 ✓ tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: during binding 104ms
 ✓ tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: retryable decline 108ms
 × tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: charge decline then delayed event 107ms
   → expected { code: 'payment_pending' } to deeply equal { code: 'session_created', …(1) }
 ✓ tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: legacy paid 118ms
 ✓ tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: legacy pending 85ms
 ✓ tests/integration/checkout-dispatch.test.ts > projects only readiness flags for a pending web basket after retirement and policy removal 117ms
 ✓ tests/integration/checkout-dispatch.test.ts > does not append an unrelated pending session to an already settled intent 79ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > is a valid OpenAPI 3.1.0 document with a dynamic server URL 1ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > documents every shipped /api/v1 route file 3ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > declares Bearer and cookie security schemes 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > requires the shared nonblank title and category UUID on both admin product operations 2ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > documents gallery UUIDs, ownership failures, the cap and legacy redirects 2ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > models the ISS-115 customization contracts 1ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > documents country validation on shipping and optional billing 1ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > distinguishes retired variants, currency, cart and pending payment conflicts at checkout 1ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > tells both API audiences to reconcile an ambiguous 2xx rather than start over 1ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > allows an unconfigured empty cart to expose a null currency without a fallback 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > keeps shipping and tax out of the checkout request contract (F1) 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > documents booking cart links and provider-not-configured checkout errors 1ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > requires explicit consent and documents 422/503 without client version inputs (ISS-126) 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > documents booking-cart authentication errors and the stock-based quantity range 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > describes the safe cart receipt, retirement and ambiguous booking recovery 1ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > documents the complete surface with no deferred endpoints 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > builds an agent pack with the dynamic base URL and all three recipes 1ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: charge decline then delayed event
AssertionError: expected { code: 'payment_pending' } to deeply equal { code: 'session_created', …(1) }

- Expected
+ Received

  {
-   "code": "session_created",
-   "redirectUrl": "https://checkout.example.test/session",
+   "code": "payment_pending",
  }

 ❯ tests/integration/checkout-dispatch.test.ts:367:38
    365|       expect(await shop.lines()).toMatchObject([{ checkoutOrderId: ord…
    366|     }
    367|     expect(await shop.submit("api")).toEqual(
       |                                      ^
    368|       replay ? created : { code: "already_settled", redirectUrl: null …
    369|     );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 1 passed (2)
      Tests  1 failed | 31 passed (32)
   Start at  00:41:08
   Duration  4.37s (transform 708ms, setup 26ms, collect 867ms, tests 3.07s, environment 0ms, prepare 84ms)
```
