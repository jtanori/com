# #275 · Batch A — cart synchronization and retirement

**Verified locally:** [#285](https://github.com/jtanori/com/issues/285) (HIGH-02 / F02) and
[#286](https://github.com/jtanori/com/issues/286) (HIGH-06 / A6) on `afe4511aad57bf6e7d04ae17dc41c0eb3d916f58`.
**Keep [#275](https://github.com/jtanori/com/issues/275) open.** The independent review still fails on #288, #289 and #290. The wider claims in #287 need separate checks.
This is a local check, not release approval, hosted CI, an assignment or a tracker update.
The tested `main` baseline is `873d4fd`; it excludes `bf97400` ([#335](https://github.com/jtanori/com/pull/335)), which merged during verification.

[Receipts and errors](#cart-checks) · [Booking and retirement](#retirement-and-booking) · [Gates](#verification) · [Remaining risks](#outside-batch-a) · [Reproduction](#replay)

## Cart checks

The [baseline][old] is `32e0a91` with #280 merged. `4608a4f` added review and
evidence, not runtime changes. On an archive of that parent the [selected new
regressions][red] exited **1**: 16 failed, two currency controls passed, 20
excluded by the name filter. On `afe4511` the [same two suites][cart] ran
**unfiltered**: 38/38 passed, exit 0. The [browser checks][browser] use actual production
Next actions and persisted rows, not cart data injected into the drawer.

| Criterion | Before → observations on this change |
|---|---|
| HIGH-02.1 · owner and stock | [Uppercase UUID][old-services] admitted five against four. Both spellings now reject the fifth unit, keeping one four-unit line. In USD and MXN, competing customized adds and competing increases each yield 200 + 409 and four units. POST and PATCH wait behind a stock reduction and reject 2 against 1 without changing the row. Two observed PostgreSQL waiters per owner resolve to **one** new guest or user cart. Merge, first add and user-cart creation share the canonical key. Guest tokens remain case-sensitive. |
| F02.1 · safe receipts | Replaced success-only edits with a [server projection](../../src/modules/cart/snapshot.ts). The [transport tests](../../tests/integration/cart-transports.test.ts) assert saved UUIDs, trimmed text, server option/value IDs and a 1,200 + 200 price despite a forged price: 1,400 → 2,800 → 0. No web cart, user, guest-session or private booking IDs. Signed-in web still uses the guest cookie; API user beats guest header, then guest cookie. No login merge was added. |
| F02.2 · accessible errors | [No alert after a committed add][old-ui] → localized assertive alert for an uncertain write, distinct from stock refusal. Both page and drawer announce errors. During a delayed refusal the drawer offers no new shipping benefit. A failed recheck blocks edits and submit until a read succeeds; checkout input survives. |
| F02.3 · variants and selections | UUID aliases and trimmed equivalent options merge, duplicate aliases are invalid. Different options keep different saved IDs. The sibling sequence below checks **each** surface, not just the final total. |
| F02.4 · recovery | Discard both legacy storage formats. Drop an HTTP 200 after commit: DB and reopened drawer show one unit, not zero. One explicit repeat gives two everywhere, not DB 2 / drawer 1. No automatic write retry. A deleted UUID cannot edit or remove its replacement even with identical options. |
| F02.5 · late replies | During a same-task +/−/remove burst the increment commits; conflicting actions are disabled. DB quantity 2 is durable while that reply is held. A peer removes it; DB and both drawers stay empty after the old success arrives. A subsequent add uses a new UUID. Two fresh Chromium tabs establish one cookie and finish at quantity 2. This last check uses Web Locks. |
| F02.6 · parity | [Per-step assertions](../../tests/e2e/helpers/cart-sync.ts) and [independent readings][ui] compare database rows, displayed labels, UUIDs, quantities and prices in `en` and `es-MX` on separate USD and MXN stores. Reopening picks up changes to the shipping policy and a new compatible basket in a different currency. |
| F02.7 · separate currency evidence | [Currency, shipping, Money and API unit checks][currency] and [customizations, checkout, facts and headless controls][api] ran separately from [cart synchronization][cart] on the [same revision][identity]. Mixed carts have no partial total, relabeling or ordinary edit/merge. The explicit recovery clear is separate. |
| F02.8 · test helper | [Previously][red] a synchronous throw leaked the witness, rejected BEGIN/query timed out. The [lock helper](../../tests/integration/cart.test.ts) races acquisition against transaction failure. All three failures close once, propagating the original error even when cleanup fails. Real advisory blocking is checked separately. |

### Per-step parity

Integer minor units; one base unit at 9,998, customized siblings at 1 each.
The [browser test][browser] checks each saved line on all three surfaces.
The drawer shows distance to the threshold or unlocked shipping; the two
pages show the standard charge. Both use the same 10,000 / 500 policy.

| Step | First, second | DB / drawer / cart / checkout subtotal | Drawer | Cart / checkout shipping |
|---|---|---:|---|---:|
| Add first | 1, 0 | 9,999 | 1 away | 500 |
| Add second | 1, 1 | 10,000 | Unlocked | 0 |
| Increment first | 2, 1 | 10,001 | Unlocked | 0 |
| Decrement first | 1, 1 | 10,000 | Unlocked | 0 |
| Remove first | 0, 1 | 9,999 | 1 away | 500 |
| Drop committed increment of second, then reload | 0, 2 | 10,000 | Unlocked | 0 |
| HTTP 500 before next write | 0, 2 | 10,000 | Unlocked | 0 |
| Decrement second | 0, 1 | 9,999 | 1 away | 500 |
| Refuse increase in drawer, then refuse a different increase on page | 0, 1 | 9,999 | 1 away | 500 |

## Retirement and booking

| Criterion | Evidence |
|---|---|
| HIGH-06.1 · display | [Catalog journeys](../../tests/e2e/catalog-promotions.spec.ts) keep active choices and prices, real stock and selected-variant slot lookups. All-inactive fallback: no enabled purchase action, submitted choice, picker or JSON-LD offers. The [real picker](../../tests/e2e/helpers/cart-sync.ts) needs a time and required customization, not a second ordinary add. |
| HIGH-06.2 · retired lines | [Before][old-services], increasing 1 → 2 and merging succeeded. [Now][cart], direct adds reject (`not_found`), increases reject (`variant_inactive`), a retired line on either side aborts merge. Both baskets survive. Removal by saved UUID works. A bookmarked fresh checkout blocks and links back. [Already-open forms](../../tests/e2e/checkout-retirement.spec.ts) preserve values, focus the localized recovery link, write no proof and can submit the remaining item with fresh consent. |
| HIGH-06.3 · new order versus retirement | See both PostgreSQL lock orders below. A previously saved attempt is not a fresh basket. |
| HIGH-06.4 / A6 · hold and attach | [Before][old-services], retirement allowed a new hold or stranded a verified one. [Now][cart], slot lookup changes from one result to 404, an in-flight reserve waits for retirement then creates no hold. The real picker also rejects sign-out and a retired stale selection without writing a booking. See attachment counts below. |
| HIGH-06.5 · ordering | [Shared order](../domains/catalog-inventory.md#cart-writes-before-reservation), where applicable: profile → sorted identity keys → sorted cart rows → existing holds → sorted variant shares → ordered inventory. A new slot has no existing hold or cart to lock. Add-time checks do not replace [transactional reservation](../domains/catalog-inventory.md#concurrency-safe-reservations). No new lock table or migration. |

### Retirement races

[Independent PostgreSQL sessions](../../tests/integration/checkout-retirement.test.ts)
exercise the real editor and import, observing blockers in **both** orders.
[Results][retirement] include both completed and expired session outcomes per
writer. Pairs are **kept / retired**. Counts are for the test basket; payment
and request counts are additions. No appointment rows in these physical baskets.

| State | Cart lines | Available | Reserved | Orders / payments / session requests |
|---|---:|---|---|---|
| Before (quantities 1 / 2) | 2 | 4 / 4 | 0 / 0 | 0 / 0 / 0 |
| Retirement first: 409 `variant_inactive` | 2 unchanged | 4 / 4 | 0 / 0 | 0 / 0 / 0 |
| Checkout first, then retire and replay | 0 | 3 / 2 | 1 / 2 | 1 pending / 1 pending / 1 |
| ↳ signed local completion, including duplicate | 0 | 3 / 2 | 0 / 0 | 1 paid / 1 succeeded / 1 |
| ↳ signed local expiry instead, including duplicate | 0 | 4 / 4 | 0 / 0 | 1 cancelled / 1 failed / 1 |

USD 4,676 = 3,600 merchandise + 576 tax + 500 shipping. Each event was
`processed` then `already_processed`; completion sent one confirmation to
loopback Mailpit, expiry none. These are synthetic signed Stripe payloads,
not evidence of live provider behavior or external delivery.

### Provisional bookings

- Web and API each start with one linked hold plus two unlinked pending holds.
  Retirement before attachment leaves **one unchanged line**, its linked hold,
  the unrelated pending hold and **one** cancellation (`cart_add_failed`).
  Only `holdReleased: true` asserts release. Wrong owner, expiry, a failed
  compensation and a racing successful link do not authorize cancellation.
- A web/API race on one reference gives one success, one `booking_conflict`,
  one quantity-one line. Checkout and replay keep the same order and order-item
  link. A second hold stays unlinked. Lost commit acknowledgement on either
  transport preserves the accepted hold; re-read instead of rebooking.
- In the four [browser pairs][browser], losing an attachment reply left one
  linked line with trimmed `Topic: Preview`. Retiring after a second reservation
  cancelled only that second hold. [Limits and expiry](../domains/booking.md#reservation-and-lifecycle).

## Verification

[Command 1 of the verifier][gate-tree] recorded tree `9ff286416a6b66b59b6ca970853eaed62860ff8b`,
based on `2e8dcee` with 16 staged files and an untracked planning draft
(`+17 dirty`). That is the exact [committed tree][identity] for `afe4511`.
The post-commit `+1 dirty` is the same untouched draft. The later evidence commit adds no product or test edits.

| Checks on `afe4511` | Verified locally, exit 0 |
|---|---|
| [Full verifier][gate] | All nine stages: typecheck, lint, catalog, design and theme checks, 2,123 unit tests (166 files), 681 integration tests (81 files), production Next 16.5.1 build and browser runs below. |
| [Production browser and packs][gate] | Default 195 passed / 3 skipped, `atelier-sample` 16 / 2, `editorial-reference` 17 / 1. All six skips were conditional `theme-override.spec.ts` cases. No retries. |
| [Migration, booking constraints, settings][pre] and [strict E2E types][ts] | 29 migrations and both booking constraints verified. Settings warns about unclassified environment variable names. |
| Focused [unit][unit], [cart][cart] and [retirement][retirement] | 39/39 unit, 38/38 cart and transports, 35/35 retirement, inventory and booking. |
| Independent [currency unit][currency] and [integration][api] | 54/54 unit and 81/81 integration, including headless API controls. |
| [Production Chromium][browser] and [five profiles][profiles] | 57/57 without retries, including 28 cart cases and both delayed focus checks. Four single-language profiles × 7, bilingual × 11 = 39 passed. |

Runs overlap; don't add the counts. Design audit: no new errors, two existing
size warnings (`account-sections.tsx` and `admin-nav.tsx`). The `not-a-uuid`
SQL errors belong to the [intentional pagination failure](../../tests/e2e/admin-list-pagination.spec.ts).

### How the browser checks changed

- **[First verifier][first] — failed.** On tree `7eca26a` (parent `4608a4f`),
  Chromium passed 189, failed four after retry and skipped three. Consent
  and three payment-state checks could navigate before the add completed. For
  a new shopper the first POST could just install the cookie. One retry entered checkout
  at 510 ms, before the second product POST at 566 ms, and got a 307 to the
  empty cart. Two retries also encountered duplicate headings while streaming.
  The [shared setup](../../tests/e2e/helpers/checkout-cart.ts) now waits for
  the streamed page, add POST **and** one saved line. A bogus payment parameter
  must reach checkout before checking for an absent banner. Nothing outside
  [four test files][diff] changed. All six journeys passed twice without
  retries, then [all nine stages passed][older-gate] on tree `0872384`,
  committed as `2e8dcee`.
- **[Supplemental Chromium][earlier-browser] — failed, 49 passed, one failed.**
  On that commit the Spanish USD cart intermittently showed no stock warning.
  The original run did not record the submitted value. In a [separate
  reproduction][slow], Chromium at 4× CPU slowdown reached a visible control
  before the first cart read had settled. The field was disabled and re-enabled;
  no input event arrived. Trial 23 submitted **one**, not two, against one
  available. A refusal was not due. [Waiting for the saved count][ready]
  yielded **48/48** submissions of two, localized refusals and unchanged carts.
  [The updated test][qa-diff] verifies the entered value
  and holds the real response to check the disabled field, 9,999 subtotal and
  500 shipping **before** requiring the alert and comparing all surfaces.
  The two affected journeys passed twice in all four pairs (16 passes).
- **[Quantity-only rerun][focus-retry] — exit 0 with a retry.** Tree `a0af420`
  passed all nine stages but the default browser suite reported **one flaky**
  journey (192 passed, three skipped). Escape closed the drawer without focus
  on Add. The retry passed. The first attempt's exact timing is unknown.
  [Holding a real recheck][focus-before] on the unchanged drawer
  exposed a defect: a disabled button ignores `focus()`. Escape dismissed
  the dialog but Add still lacked focus **after** re-enabling. The control
  that moved to the quantity input passed. [The fix][qa-diff] defers focus
  return, not dismissal, and respects focus on another control. The original
  journey and both new cases passed ten times each, retries disabled.

Targeted checks during development, each exit 0, no retries:

```sh
node_modules/.bin/playwright test tests/e2e/checkout-{consent,journey,payment-states}.spec.ts --retries=0 --repeat-each=2 --max-failures=2 --timeout=25000
node_modules/.bin/playwright test tests/e2e/cart-sync-{mxn,usd}.spec.ts -g 'accepted sibling|a late accepted increment' --retries=0 --repeat-each=2 --max-failures=2
node_modules/.bin/playwright test tests/e2e/storefront.spec.ts -g 'closing the drawer during a recheck|navigates landing page' --retries=0 --repeat-each=10 --max-failures=2
```

Earlier development failures included type and access-inventory drift, a
fault injector that made two requests, a time-slot selector hitting a disabled
reserve button, and an alert selector that matched Next's route announcer.
These weren't counted as product failures. The corrected lost-reply test checks
for exactly one committed unit before checking how the drawer responds.

## Outside Batch A

**Failed — [independent review][independent], exit 1.** Seven failed
observations across **three** issues. Every failure is listed below. They are
not seven distinct bugs. [The earlier diagnostic run][earlier-review] used
the same fixtures. The checks used real request serialization
and intercepted provider HTTP. They do not establish live payment behavior.

| Command | Passed / failed | Exit | What happened |
|---|---:|---:|---|
| [2 · service][service-check] | 9 / 1 | 1 | Both UUID spellings and all retired-line, merge, hold and attachment cases passed. Pre-order change rejected. **#290**: purchasing one, then increasing to two left two even after repeated cleanup. |
| [3 · serialized totals][totals] | 12 / 0 | 0 | Stripe USD, Stripe MXN and Conekta MXN: subtotals 9,999 / 10,000 / 10,001 / 10,004 produced 12,099 / 11,600 / 11,601 / 11,605 on both attempts and in saved orders and payments. |
| [4 · API][headless] | 11 / 5 | 1 | **#288**: both MXN providers returned 2xx with JSON `null`; the API gave 500 `internal_error`, not 409 `payment_pending`. One pending order, one held unit, one cart unit, no payment. Eight other ambiguous controls gave 409. **#290**: the same excess unit survived with each provider; another SKU survived as intended. **#289**: unchanged simultaneous Stripe MXN submissions gave 200 + 500. |
| [5 · checkout races][collisions] | 4 / 1 | 1 | **#289** again: two waiters, PostgreSQL `23505` on the order idempotency key, one order, hold, payment and provider call. Removing during lookup gave 409 `cart_changed`. On each provider the reduced basket and lost reply gave 409 → 200, one key, one order and one hold. |
| [6 · storefront][ui] | 22 / 0 | 0 | Accepted edits, reload, refusal, lost reply and manual repeat × four pairs. In both USD locales an authorized `?placed=1` revisit kept the later one-cent item in the DB, drawer and cart page. |

**Next: B** — [#288](https://github.com/jtanori/com/issues/288) and
[#289](https://github.com/jtanori/com/issues/289). Then **C** —
[#290](https://github.com/jtanori/com/issues/290) and
[#287](https://github.com/jtanori/com/issues/287). The drawer shipping
failure and authorized revisit no longer reproduce here. That is not acceptance
of all claims, packs, policy and provider combinations, order authorization
or exactly-once server cleanup. API bootstrap and explicit DELETE behavior
remain [#304](https://github.com/jtanori/com/issues/304), not part of A.

## Replay

Use the [sandbox service map](../guides/SANDBOX-TOOLCHAINS.md) and the
[CI seed order](../../.github/workflows/ci.yml) on **owned, disposable data** with Node 22.22.3 and npm 10.9.8.
No `.env.local` was created. `npm run setup` and `npm run doctor` exited 1
without Docker, its database container or local env file. The [preflight][pre]
used real loopback PostgreSQL 16.16 on 55483 (29 migrations, USD before demo
seed), MinIO 9002 and capture-only Mailpit 8026 / SMTP 1026. The separate
fixtures set USD and MXN explicitly. Playwright used production Next :3000,
:3100 for packs, isolated fixture ports and Chromium 158 with video off.
Serialize builds and browser runs. No live provider keys, remote base URL,
pack overrides or language overrides outside the test scripts.

1. Run `npm run verify` on `afe4511`. Re-run the individual commands in the
   [local evidence][identity] for explicit no-retry Playwright, Vitest names and
   language profiles. The separate TypeScript check in command 3 prints its
   temporary config; replace the checkout root and `$E2E_CONFIG` if needed.
   `$PRECHECK` is a summary of the local service checks, not a database URL.
2. To reproduce [the red comparison][red], extract `git archive 4608a4f` into
   an empty private `$BEFORE`, with the same dependencies. Copy the final
   `tests/integration/cart-transports.test.ts` and `cart.test.ts` there. In
   the latter restore the parent's block from `let markAcquired!` up to but
   excluding `let isReleased = false;`. This preserves the original lock
   implementation with only the connection-injection seam for the new tests.
   Command 1 identifies the parent commit and tree, the two overlay source
   hashes (from `2e8dcee`, unchanged in `afe4511`), and finally the adjusted `cart.test.ts` hash.
   The `+76 dirty` capture was launched from the in-progress checkout, but
   command 2 ran **inside the archive**. Use `$RED_TRANSCRIPT` in private
   scratch. Its filter keeps failed test names and selected assertions,
   not raw fixture values. The earlier [UI failure][old-ui] used the same
   runtime as the parent. For the first verifier attempt the [test-only diff][diff]
   identifies all four file changes between the two staged trees. The first
   tree was never committed. To reconstruct it, reverse this test diff on a
   private copy of `2e8dcee`, not on your working branch.
3. For the independent checks follow the [original replay steps][recipe], using
   `owned.cjs`, `remaining.cjs`, `totals.cjs`, `headless.cjs`, `races.cjs` unchanged.
   Replace **only** `drawer.cjs` with [command 11][source] from `2e8dcee`. It
   reads rendered UUIDs and amounts, not retired storage, and distinguishes
   mutations from session/read actions. Command 11 of the final capture records
   all six blob hashes (command 12 on `2e8dcee`).
   Keep the scripts in a private `$W`. Run [each review command][independent]
   separately from the tested root, with `U` the parent of the test cluster's
   `data` directory. Use the DB name, port and loopback settings in the recipe;
   do not circumvent the ownership checks. Check individual exits and cleanup;
   the capture tool runs all sections even when its summary line joins them with `&&`.

4. Optional slow-browser diagnosis on `2e8dcee`: copy [the monitor source][monitor]
   from the first `import` through the config export to `playwright.config.ts`;
   save the remaining imports and test as `cart-input.spec.ts` alongside it in
   a private `$MON` with access to the checkout dependencies. Replace the absolute
   root paths if necessary. After a bilingual build, export `CPU=4 TRIALS=48`
   and run commands 3 and 4 separately. Each is a single Playwright test with
   repeated cart visits. The first is timing-sensitive, not expected to fail
   on every host. Command 2 is an excerpt from the earlier diagnostic, not a
   separate assertion. `item:1` / `item:2` mark submitted quantities, `item:200`
   the HTTP status. No persisted IDs appear in the trace.
5. To reconstruct the focus regression, use the same kind of private copy of
   `2e8dcee`. [Command 1](../../reports/gh-275-recheck/2e8dcee/focus/GH-275-REVIEW.md#command-1)
   gives file hashes and both test diffs against that revision. The first diff
   alone is the quantity-only tree, `a0af420`. With both test diffs but **no**
   drawer fix, run the [two held-read cases][focus-before]. Then compare the
   same cases on `afe4511`.

The captures use the sandbox UTC clock (2026-12-13). Only trailing terminal
whitespace was normalized. The tracked release report was restored after each
run. No database migrations or new dependencies. A code rollback does not
recreate discarded browser state or restore a cancelled hold; check the actual
cart and booking before retrying.

[old]: GH-275-ACCEPTANCE-REVIEW.md#six-open-criteria
[old-services]: ../../reports/gh-275-recheck/32e0a91/GH-275-REVIEW.md#command-2
[old-ui]: ../../reports/gh-275-recheck/32e0a91/GH-275-REVIEW.md#command-6
[red]: ../../reports/gh-275-recheck/4608a4f/GH-275-REVIEW.md#command-2
[identity]: ../../reports/gh-275-recheck/afe4511/GH-275-LOCAL-EVIDENCE.md#command-1
[cart]: ../../reports/gh-275-recheck/afe4511/GH-275-LOCAL-EVIDENCE.md#command-5
[retirement]: ../../reports/gh-275-recheck/afe4511/GH-275-LOCAL-EVIDENCE.md#command-6
[currency]: ../../reports/gh-275-recheck/afe4511/GH-275-LOCAL-EVIDENCE.md#command-7
[api]: ../../reports/gh-275-recheck/afe4511/GH-275-LOCAL-EVIDENCE.md#command-8
[browser]: ../../reports/gh-275-recheck/afe4511/GH-275-LOCAL-EVIDENCE.md#command-9
[ui]: ../../reports/gh-275-recheck/afe4511/GH-275-REVIEW.md#command-6
[first]: ../../reports/gh-275-recheck/2e8dcee/first/GH-275-VERIFICATION.md#command-2
[gate]: ../../reports/gh-275-recheck/afe4511/GH-275-VERIFICATION.md#command-2
[pre]: ../../reports/gh-275-recheck/afe4511/GH-275-LOCAL-EVIDENCE.md#command-2
[ts]: ../../reports/gh-275-recheck/afe4511/GH-275-LOCAL-EVIDENCE.md#command-3
[unit]: ../../reports/gh-275-recheck/afe4511/GH-275-LOCAL-EVIDENCE.md#command-4
[profiles]: ../../reports/gh-275-recheck/afe4511/GH-275-LOCAL-EVIDENCE.md#command-10
[source]: ../../reports/gh-275-recheck/2e8dcee/GH-275-LOCAL-EVIDENCE.md#command-11
[diff]: ../../reports/gh-275-recheck/2e8dcee/GH-275-LOCAL-EVIDENCE.md#command-13
[recipe]: GH-275-ACCEPTANCE-REVIEW.md#replaying-the-integrated-checks
[independent]: ../../reports/gh-275-recheck/afe4511/GH-275-REVIEW.md
[service-check]: ../../reports/gh-275-recheck/afe4511/GH-275-REVIEW.md#command-2
[totals]: ../../reports/gh-275-recheck/afe4511/GH-275-REVIEW.md#command-3
[headless]: ../../reports/gh-275-recheck/afe4511/GH-275-REVIEW.md#command-4
[collisions]: ../../reports/gh-275-recheck/afe4511/GH-275-REVIEW.md#command-5
[gate-tree]: ../../reports/gh-275-recheck/afe4511/GH-275-VERIFICATION.md#command-1
[older-gate]: ../../reports/gh-275-recheck/2e8dcee/GH-275-VERIFICATION.md#command-2
[earlier-browser]: ../../reports/gh-275-recheck/2e8dcee/GH-275-LOCAL-EVIDENCE.md#command-9
[slow]: ../../reports/gh-275-recheck/2e8dcee/quantity/GH-275-REVIEW.md#command-3
[ready]: ../../reports/gh-275-recheck/2e8dcee/quantity/GH-275-REVIEW.md#command-4
[qa-diff]: ../../reports/gh-275-recheck/afe4511/GH-275-LOCAL-EVIDENCE.md#command-12
[earlier-review]: ../../reports/gh-275-recheck/2e8dcee/GH-275-REVIEW.md
[monitor]: ../../reports/gh-275-recheck/2e8dcee/quantity/GH-275-REVIEW.md#command-1
[focus-retry]: ../../reports/gh-275-recheck/2e8dcee/quantity/GH-275-VERIFICATION.md#command-2
[focus-before]: ../../reports/gh-275-recheck/2e8dcee/focus/GH-275-REVIEW.md#command-2
