# Shared storefront: execution order and handoff

Use [#275](https://github.com/jtanori/com/issues/275) for the acceptance criteria,
including the seven parent F02 checks. [#285 adds F02.8](GH-275-BATCH-A.md#cart-checks). This is an order of work, not another issue
checklist. Re-read the issue and compare the working revision with the evidence
before each batch. Keep partial PRs as **Refs #275**, not **Closes #275**.

## Current handoff

[PR #341 review and verification](GH-341-REVIEW.md) covers the fixes through
`e368abd` and the subsequent integration of `main` through `937931e`
(#340, #342 and #338). Check hosted CI and
review against the actual PR head. Before any rollout, recheck the migration
sequence and follow the [0033 cutover rules](../guides/DATABASE-MIGRATIONS.md#checkout-line-claims-0033).
Do not infer release readiness or merchant support. Keep issue references non-closing.

## Original acceptance handoff

**Verified locally — [combined acceptance on `8a76b41`](GH-275-COMBINED-ACCEPTANCE.md).**
All 20 application criteria passed together, including the six follow-ups,
the 14 earlier checks, five independent builds and local rollback smoke.
[The email teardown change](GH-275-COMBINED-ACCEPTANCE.md#email-test-isolation) fixed a
reproduced cross-file test failure. No change to runtime mail behavior.

**Next: keep external checks separate.** This is not a release or closing
instruction. Before any new integration, compare the base with the tested
revision and recheck affected paths. Use **Refs #275**. Get authorized
provider sandbox evidence for W5 before claiming account support. A change
of deployment or rollback target requires its own verified build and smoke.

**Coordination at 2026-12-13 23:34:01 UTC (runner clock).** `main` was `fd4cc07`;
[#336](https://github.com/jtanori/com/pull/336) was merged. #275 and
#285–#290 were open and unassigned. #276 was closed. No open PR was integrated.
[Portal/account #338](https://github.com/jtanori/com/pull/338) at `58b48a6`
shared 17 changed paths; its `0030` migration is not in this baseline.
[Import diagnostics #340](https://github.com/jtanori/com/pull/340) at `c28594a`
shared 7. These are overlaps, not conflicts. If either lands, recheck
profile/auth and migration coverage or catalog imports and API contracts
respectively. No push, issue edit or release during acceptance.

### Batch history

**Verified locally — [Batch A evidence](GH-275-BATCH-A.md), `afe4511`.** The
drawer now uses server lines and totals. Retirement stops new holds and
quantity increases without invalidating saved orders. See the [cart matrix](GH-275-BATCH-A.md#cart-checks)
and [database outcomes](GH-275-BATCH-A.md#retirement-races). No push or issue edits in A.

**Verified locally — [Batch B evidence](GH-275-BATCH-B.md), `f85847a`.** The
integrated #288/#289 regressions now pass. Recover an uncertain response with
the same provider, key and order. A pending dispatch claim expires; a late
caller cannot overwrite a successor or a signed settlement. No live provider
test, push or issue edits in B.

**Verified locally — [Batch C evidence](GH-275-BATCH-C.md), `c408cfc`.**
#290 now consumes the purchased unit once. A later increment has a fresh
line ID. Replacing a line or linking another booking during checkout keeps
that exact line. Confirmation refetches the current cart. #287 withholds new
quotes on replay and provider names on demo or incompatible stores. The
[combined checks](GH-275-BATCH-C.md#combined-verification) cover the final
code, both packs, five locale profiles and the independent controls. No live
provider test, push or issue edits in C.

**Before the #336 merge, 22:13 UTC (runner clock).** `main` was still `bf97400`;
#275 and all six children were open and unassigned. No new issue comments.
The open email [PR #336](https://github.com/jtanori/com/pull/336) advanced
from `04cfc6b` to `e8169a5`. Only `.env.example` overlaps this batch, in
separate sections (upstream hunk at 106, C at 156). Eight paths overlap the
whole branch, not eight conflicts. No open PR was merged for C.

**Batch B preflight.** The six children are open and unassigned at intake;
no overlapping open PR. [#280](https://github.com/jtanori/com/pull/280)
is merged (`873d4fd`) and #276 is closed. A excludes [#335](https://github.com/jtanori/com/pull/335)
(`bf97400`), now [integrated for B](BASELINE.md#275-checkout-preflight-c2650c2--bf97400).
Keep the profile → cart → booking → variant → inventory lock order and
existing provider binding. No open transaction over payment HTTP. Check a
fresh owned PostgreSQL 16 cluster on 55483 including index `0029` (30
migrations), MinIO 9002, Mailpit 8026/1026 and production Next 3000/3100
plus isolated test ports. Docker is unavailable (`setup` and `doctor` exit 1);
use the [sandbox guide](../guides/SANDBOX-TOOLCHAINS.md). No live payments.

### Implementation boundaries

**Batch A · local scope from `4608a4f`.** #285 (cart synchronization)
and #286 (retirement and booking eligibility) share one implementation. Both issues were open,
unassigned and had no conflicting open PR at intake. No tracker changes.
Keep #280's profile → sorted identity keys (creation/merge) → sorted cart rows
→ existing booking holds → sorted variant shares → ordered inventory locks
where applicable. A new slot has no cart or preexisting booking to lock.
Keep checkout's in-transaction reservation checks. Payment retry, server-side
order cleanup, API bootstrap/clear semantics and the theme slot contract are
unchanged. `?placed=1` now requests the receipt instead of erasing it locally.
See [the ownership boundary](../adr/ADR-008-cart-guest-checkout.md#session-receipts-and-concurrent-writes-285),
[the locking protocol](../domains/catalog-inventory.md#cart-writes-before-reservation)
and [booking rollback](../domains/booking.md#reservation-and-lifecycle).

`npm run setup` and `npm run doctor` could not start/diagnose the Docker stack
(no Docker or `.env.local`). Follow [sandbox instructions](../guides/SANDBOX-TOOLCHAINS.md):
leave :5433 alone; use `initdb`/`pg_ctl` on a new loopback PostgreSQL 16 :55483,
verify the owned directory and journal, migrate and seed, configure USD and
MXN explicitly in disposable fixtures. Check local capture-only Mailpit
:8026/SMTP :1026 and MinIO :9002; Playwright manages production Next :3000
(`/api/health`), isolated fixture ports and :3100 packs. Verify with
`cart-transports.test.ts`, `checkout-retirement.test.ts`, both
`cart-sync-{usd,mxn}.spec.ts` suites without retries, catalog/design checks
and `npm run verify`. No live provider requests or deliveries.

### Baseline before Batch A

**Request changes on `32e0a91`.** The [integrated review](GH-275-ACCEPTANCE-REVIEW.md#integration-baseline-32e0a91)
covers `f7ae3b0` plus [#280](https://github.com/jtanori/com/pull/280) at `873d4fd`.
The [standard verifier](../../reports/gh-275-recheck/32e0a91/GH-275-VERIFICATION.md#command-2)
passed all nine stages. [Independent checks](../../reports/gh-275-recheck/32e0a91/GH-275-REVIEW.md)
exited 1 on the same tree. **All six follow-ups have reproduced failures**;
none had an assignee at review. The [14/20 count](GH-275-ACCEPTANCE-REVIEW.md#pre-merge-recheck)
is pre-merge only. Do not close #275 or infer release readiness from the verifier.

### Combined checks: `f7ae3b0` + `873d4fd`

These were the findings and proposed changes on `32e0a91`, **before** A.
For current status see the [handoff](#current-handoff). For further changes, confirm
ownership and [lock order](GH-275-ACCEPTANCE-REVIEW.md#what-this-branch-still-owns)
before editing. Reuse the locked currency profile, shipping calculation,
provider binding, booking links and `Money` components. Do not rebuild pricing.

| Batch | Follow-up | Preserve → address next |
|---|---|---|
| A · Cart | [#285](https://github.com/jtanori/com/issues/285) · HIGH-02 / F02 | Accepted sibling edits used real UUIDs. Uppercase variant input allowed 5 against stock 4; losing an add reply then repeating left DB 2, drawer 1. Reconcile before retry. Cover [F02.1–8](GH-275-ACCEPTANCE-REVIEW.md#current-cart-checks). |
| A · Booking | [#286](https://github.com/jtanori/com/issues/286) · HIGH-06 | Retired add and new order rejected, but increase, merge and slot reservation succeeded. Direct attachment after retirement left a pending unlinked hold. Test web and API recovery separately. |
| B · Payment | [#288](https://github.com/jtanori/com/issues/288) · R-01 | [12/12 totals](GH-275-ACCEPTANCE-REVIEW.md#integrated-payment-totals) matched. A 2xx body of JSON `null` returned 500 instead of 409 `payment_pending` for both MXN providers. Keep the order, hold, cart and retry key. |
| B · Retry | [#289](https://github.com/jtanori/com/issues/289) · R-02 | The cart edit now returned 409; reduced-basket lost reply and retry kept one order and hold. Simultaneous unchanged submissions returned 200 + 500 (`23505`, `orders_idempotency_key_unique`). Require convergence or a recoverable conflict. |
| C · Cleanup | [#290](https://github.com/jtanori/com/issues/290) · R-03 | A later SKU survived. Increasing the purchased line from 1 to 2 left both units, not just the increment. Resolve the [test expectation](../../tests/integration/cart.test.ts) and refetch on authorized `placed=1` revisits: the drawer lost a later item still present in PostgreSQL and the cart page. |
| C · Claims | [#287](https://github.com/jtanori/com/issues/287) · HIGH-04 | Ordinary threshold crossings matched, but an unconfirmed edit promised free shipping before stock rejection in both languages and currencies. Use accepted totals; check both packs and alternate policies. |

See the [observations by criterion](GH-275-ACCEPTANCE-REVIEW.md#six-open-criteria)
and [replay instructions](GH-275-ACCEPTANCE-REVIEW.md#recheck-evidence).
Payment checks used actual serializers and synthetic replies on disposable
stores, not a gateway or live settlement. The remaining checkpoints below
record **earlier revisions**, not the current state of #276 or #280.

## Historical checkpoints

**Original batch tally: 14 of 20 criteria verified locally.** Steps 1–6, the [display rule](#variant-display-verification)
in step 7 and steps 11–13. This includes
[approved release and rollback smoke](#release-and-rollback-verification),
[locale URLs](#locale-verification), [checkout countries](#country-verification)
and [shared UI](#shared-ui-verification). **Six criteria still open:**
[HIGH-06 (partial)](#checkout-reservation-verification), HIGH-02/F02,
R-02, R-01, R-03 and [HIGH-04 (partial)](#public-shopping-information).
Compare the [original failures](BASELINE.md#275-commerce-baseline-2026-12-13-utc)
with the [currency checkpoint](#currency-checkpoint-after-reservation-verification)
before further changes on shared paths. No hosted CI for this branch, live
provider, release or issue closure is implied.

## Start here

1. **HIGH-05 — make the verifier trustworthy.** Record the old invocation trace
   with disposable `npm`/`npx` executables. Drive the real Bash script in a temp
   directory: test success, every command failing, and failures writing or
   publishing the report. Keep nine stages (two commands in 2c), one main
   Playwright run and both intentional pack runs inside 6b. Check the report,
   stdout, stderr and process exit separately. Reproduce repeated contact
   submissions on an isolated database, distinguish the email and IP buckets
   from delivery and consent errors, and isolate browser fixtures per attempt.
   Keep limiter behavior, timeouts, retries and success assertions intact.
2. **MED-07 — fix the title check in the same storefront spec.** Match the
   localized `Home.heroTitle` fixture, not a brand substring or a title read
   back from the page. Exercise both locales and show that a valid alternative
   passes while a wrong or absent title fails. Run the full verifier on the
   reviewed batch before relying on its reports for subsequent steps.

**Verified locally — HIGH-05, MED-07 (`f21be74`, 2026-12-12 UTC).** See the
[before-state](BASELINE.md#275-verification-baseline-0c6222f-2026-12-12) and
[command log and nine-row report](../../reports/GH-275-LOCAL-EVIDENCE.md).
`+1 dirty` was an untracked issue draft, not a source edit. On the sandbox
services below, `npm run verify 2>&1`, evidence capture and the outer process
all exited **0**. The two reports matched. All 1,851 unit tests (including 14
shell cases) and 513 integration tests passed. Chromium: 103 passed, 3 pack
cases skipped; `atelier-sample` ran the slot case (2 skips),
`editorial-reference` ran both screen cases (1 skip). Each pack ran once;
no flaky tests reported. Two design audit warnings, intentional invalid UUID
errors from `admin-list-pagination.spec.ts` and Mailpit's capture-only degraded
status are retained. Docker setup and doctor still exit 1; no CI, external
mail or payment-provider claim.

- HIGH-05: a repeated browser check also exposed two retry-only passes on
  duplicate streamed admin markup. After waiting for the stream to settle,
  `npx playwright test tests/e2e/contact-admin.spec.ts tests/e2e/storefront.spec.ts --repeat-each=3 --retries=0`
  passed **24/24**, exit 0. The local fixtures used distinct IP/email keys;
  the original buckets were not cleared. The historical failure remains
  unattributed.
- MED-07: the same runs checked the English and Spanish home titles against
  locale fixtures. A separate static HTML control accepted a non-starter title
  and rejected a layout fallback, an extra suffix and a missing title.

## Independent work while currency changes are in review

3. **HIGH-03 — settings concurrency.** Trace baseline reads through
   `SettingsForm`, action, service, cache and audit. Distinguish absence from a
   failed read; submit only deliberate edits, including supported resets. Protect
   first writes and compare edited keys inside the transaction. Race missing and
   existing rows with independent PostgreSQL sessions: one winner on conflicting
   edits, both changes on disjoint edits, no extra audit for no-ops. Exercise
   authorization, rollback, post-commit refresh failure and refresh-only recovery.
4. **HIGH-07 — image identity.** Trace every image writer, including import and
   replacement. Normalize validated product UUIDs before key generation and
   locking. Verify both row and private-prefix ownership before object access;
   never lowercase the stored object key. Race mixed-case uploads at nine images,
   then upload against removal/replacement. Check positions, exact legacy object
   reads/deletes, public URLs, external redirects, archive/auth and wrong-owner
   rejection against PostgreSQL and disposable MinIO.
5. **HIGH-08 → MED-04 — catalog eligibility.** Normalize shared title writes
   before validation and test admin forms, API, services and import preview/commit
   for no partial writes. Exclude legacy blanks before the featured query limit;
   put eight invalid rows ahead of valid ones. Apply active/category eligibility
   before limits without changing unrelated product visibility. Render both
   locales and the bundled packs on empty, all-ineligible, books-only and matching
   catalogs. Follow home and footer links to actual results; keep `LandingScreen`
   and a usable catalog link. Share these fixtures with HIGH-04.
6. **HIGH-09 — countries (R03, not R-03).** Independent of currency. Check
   shipping and supplied billing with one assigned alpha-2 validator before side
   effects. Remove truncation/defaulting in the web action. Test invalid and
   normalized inputs via API and localized web forms, unchanged cart/stock,
   zero order/payment work, safe field recovery, consent and one corrected order.
   Coordinate edits to `actions/commerce.ts` with the currency author.

### Settings verification

**Verified locally — HIGH-03 (`25e0359`).** Compare the [original failures](BASELINE.md#275-settings-baseline-2026-12-12)
with the [full run, nine-stage report and focused results](../../reports/GH-275-VERIFICATION.md).
Only the pre-existing untracked issue draft accounts for `+1 dirty`.

- The `settings-configuration` suite passed all 31 cases. On a disposable DB
  the barrier waited for two distinct blocked PostgreSQL backends. Missing and
  existing rows both yielded one save and one `conflict` for same-key edits,
  two saves for disjoint edits. Checked absence versus stored defaults and
  invalid data, stale resets, no-ops, audit counts and unrelated values.
- `npx playwright test tests/e2e/admin-configuration.spec.ts tests/e2e/admin-settings-concurrency.spec.ts --repeat-each=2 --retries=0`
  passed 22/22, exit 0. The isolated app exercised two tabs, session loss,
  field-level conflict and reset, unavailable settings and audit rollback.
  For cache faults, unit tests forced `revalidateTag` and `revalidatePath` to
  throw. The browser received a simulated refresh-pending result after a real
  commit and invoked real refresh-only recovery. Not an infrastructure outage.
- `npm run verify 2>&1`, capture and outer process exited 0. All nine stages
  ran once: 1,859 unit and 521 integration tests passed. Chromium: 109 passed,
  3 pack-specific skips; 1 passed/2 skipped for the slot pack and 2 passed/1
  skipped for screens. No flaky tests reported. Same sandbox limits as above;
  `npm run audit:settings` separately passed with the pre-existing unclassified
  variable warning. No claim about the unmerged #280 currency action, which
  at `fd168b1` is appended to the same settings actions file.

### Gallery verification

**Verified locally — HIGH-07 (`662a29b`, full rerun `5095292`).** See the
[before-state](BASELINE.md#275-image-identity-baseline-2026-12-13-utc) and
[failed run, focused checks and rerun](../../reports/GH-275-REVIEW.md).

- `npx vitest run tests/integration/product-image-contract.test.ts --reporter verbose`
  passed 14/14 (exit 0). With two waiting PostgreSQL backends and MinIO,
  both spellings at nine returned 201/422 with one upload and ranks 0–9.
  Removal/append compacted; a 10-image PATCH blocked the append (200/422);
  the earlier upload invalidated the import preview. A mismatched reference
  returned 404 without object access or DB changes. Reads and deletes used
  the exact mixed-case key; the distinct lowercase file survived.
- `npx playwright test tests/e2e/product-image-identity.spec.ts --repeat-each=2 --retries=0`
  passed twice (exit 0): multipart → admin editor → PDP OG, Twitter and
  JSON-LD → public bytes → removal. Local MinIO `products/` listed zero
  objects after the focused tests. Not evidence of cache withdrawal (#83),
  rendering every image (ISS-191) or purging objects on replacement.
- The first `npm run verify 2>&1` stopped at integration with exit 1 on a
  shared booking fixture (see baseline). The header retains this failure.
  After isolating the adjacent pair without changing the service or clearing
  prior bookings, `npx vitest run tests/integration/booking-engine.test.ts --reporter verbose`
  passed 7/7 twice (exit 0). The appended verifier, wrapper and outer process
  exited 0: all nine gates once, reports identical, 1,862 unit and 532
  integration passed; Chromium 110 passed/3 skipped, slot pack 1/2, screens
  pack 2/1. Each skipped case ran in its matching pack. No flaky passes;
  same audit warnings, negative-path logs and sandbox limitations as above.

### Catalog verification

**Verified locally — HIGH-08 and MED-04 (`261d0e8`, rerun `2ff22f5`).** See the
[regressions](BASELINE.md#275-catalog-eligibility-baseline-2026-12-13-utc) and
[appended runs and focused checks](../../reports/GH-275-VERIFICATION.md) starting
at 01:18 UTC. The header is the earlier settings run; each appended command
prints its own revision and records its own exit. Only the old issue draft was
untracked.

- HIGH-08: `npx vitest run tests/integration/catalog-titles.test.ts tests/integration/catalog-storefront.test.ts --reporter verbose`
  passed 32/32 (exit 0). Blank and overlong titles left catalog/stock unchanged;
  import rejected the file, not just one row. A padded 255-code-point title
  passed. Eight newer whitespace rows and an archive did not consume the single
  featured read's limit. `npx playwright test tests/e2e/iss-202-forms.spec.ts -g 'blank titles' --repeat-each=2 --retries=0`
  passed twice after the browser input correction in the baseline.
- MED-04: categories with valid destinations were selected before limits;
  the unfiltered catalog still included the products after deactivation/deletion.
  Verified the three-statement populated catalog loader, not a three-query page.
  Both languages followed encoded home and footer links to actual rows on the
  default, slot and full-screen storefronts. The isolated database also covered
  empty and all-blank stores. Use that worker scenario for the HIGH-04 fixtures.
- Both `npm run verify 2>&1` runs, capture and outer processes exited 0. Nine
  gates once per run, matching reports, 1,864 unit and 541 integration tests,
  114 default Chromium passes, **one retry-only pass** and 3 pack skips each.
  First: the empty-store check inherited the admin fixtures. The no-retry
  reproducer exited 1. With distinct worker fixtures, the three-case selection
  passed twice (6/6); `npx playwright test tests/e2e/admin-list-recovery.spec.ts tests/e2e/catalog-promotions.spec.ts --retries=0`
  passed 8/8. Rerun: all catalog cases passed first try; the retry was a separate
  `admin-ops.spec.ts:29` strict-locator failure on two `admin-sessions` sections.
  Both pack runs passed with no retries (slot 5/2 skipped, screen 6/1 skipped);
  every skipped case ran under its matching pack. Same two audit warnings,
  negative UUID logs and local sandbox limits as above.

### Country verification

**Verified locally — HIGH-09 (`a0d50a5`).** [Before](BASELINE.md#275-checkout-country-baseline-2026-12-13-utc)
→ [nine-stage run, report, verbose country/consent cases and Chromium results](../../reports/GH-275-VERIFICATION.md).
The working tree contained only the untracked issue draft. No pricing, currency,
shipping, provider or retry-key decisions changed.

- 52/52 focused Vitest cases: all 676 pairs against the 249-code snapshot,
  padding, case, Unicode, missing/invalid web and shipping/billing API values,
  explicit acceptance, session boundary and paid replay. With PostgreSQL,
  rejection preserved cart and inventory, created no order, never reached
  reservation, payment configuration, creation or persistence. Correction
  reserved once and wrote one order with both address snapshots. Consent still
  ran first; invalid API country after consent returned `400 validation_error`.
- Chromium 8/8 with `--retries=0`: native required, bypass, EN/ES focused
  errors, no address canary in request URLs, rejected action responses, console
  or bounded server output. The isolated app used no outbound keys. Confirmed
  one corrected order in each language, not a provider charge.
- Full verification, capture and wrapper exited 0; all nine gates once, matching
  reports, 1,895 unit and 546 integration tests, production build, 117 Chromium
  passes / 3 pack skips, slot 5/2 skipped and screens 6/1 skipped. No flaky
  tests, including admin ops after `1ab7fca`. Two size warnings and expected
  negative UUID traces as above. The same sandbox limits apply.
- On recheck #275 was unchanged, #276 open and #280 still `fd168b1` with
  changes requested. Its checkout guards, `Money` rendering and order pricing
  must be reconciled with the route and action when a final revision exists.

## Commerce checkpoint and order of work

Review [#276](https://github.com/jtanori/com/issues/276) and the
[PR #280 handoff](https://github.com/jtanori/com/pull/280#issuecomment-7661806467).
`fd168b1` and `21267ea` are comparison points, not proof of a fix. Inspect the **final SHA**,
lock order, cart response and W3–W6 results before overlapping edits. Reuse the
currency/profile, stock, shipping, provider and `Money` paths. Do not introduce
parallel locks, FX or duplicate tax/shipping lines. If the revision is not
available, continue independent work rather than assuming the merge fixes #275.

**Checkpoint at `3b76f8f`, 2026-12-13 03:24 UTC:** #275 and #276 were open.
#280 was still `fd168b12ea71e96d6e1a80016a366f81b523de72`, changes requested,
full verification failing, no final W3–W6 handoff. The [two independent local
probes](../../reports/GH-275-REVIEW.md#appended-2026-12-13t032349889z) both
exited 1: 13 service observations and six browser observations across the
seven criteria below. They are **not** results for the proposed currency code.

7. **HIGH-06 → MED-05 — eligibility and initial variant.** Coordinate ISS-192.
   Enforce activity for direct adds, increases, merge and fresh transactional
   checkout before reservation. Race deactivation both ways. Verify no side
   effects for rejected mixed carts, removal/recovery and settled replay.
   Align active-first ordering and tie-breaks across catalog, featured and PDP;
   compare price/currency/stock, all-inactive display-only state and offers. No
   PDP redesign.
8. **HIGH-02 / F02 — cart.** First verify owner isolation, one cart per owner,
   aggregate variant stock and normalized customization identity. Return safe
   server snapshots with line UUIDs; reconcile on open, edits and reload. Exercise
   **all seven F02 checks** in #275, including customized siblings, rapid edits,
   out-of-order results, localized accessible failures and navigation. Simulate
   a committed request losing its response; reconcile before retrying. Compare
   drawer, cart and checkout in both directions at 9,999 / 10,000 / 10,001
   minor units for USD and MXN fixtures. The threshold is not a new default.
9. **Order and payment boundary at this checkpoint: R-02, R-01, R-03.**
   The following are acceptance conditions for the eventual owners, not
   instructions to start parallel work on this branch. Use a single locked
   snapshot for the retry key, pricing, shipping, reservations and order or
   reject a stale attempt. Race edits and repeated web/API submits. Compare the
   serialized Stripe and Conekta requests to persisted amounts and currencies
   through rounding, options, adjustments, shipping and retries. Fail closed on
   mismatch. Delay session creation, add a line or increase an existing one,
   then prove scoped cleanup, confirmation refetch, revisit, no-provider replay
   and failure recovery preserve newer contents.
10. **HIGH-04 — promises.** Use actual checkout availability, inclusive shipping
    policy and approved facts only. Verify positive and negative cases for
    configured, disabled and unknown facts across both locales and structured
    data. Reuse MED-04 destination fixtures. Omit unsupported claims without
    changing governed legal content or removing the tests.

### Variant display verification

**MED-05 verified locally**, `6c8d55f6ed0fe706ad50b103a95c2622fed62bb8`.
[Before](BASELINE.md#275-display-variant-baseline-2026-12-13-utc) →
[full run](../../reports/GH-275-VERIFICATION.md#appended-2026-12-13t034045644z),
[nine rows](../../reports/GH-275-VERIFICATION.md#appended-2026-12-13t034046234z),
[focused reruns](../../reports/GH-275-VERIFICATION.md#appended-2026-12-13t034113976z).
Same local services, only the obsolete issue draft untracked. All times UTC.

- 2026-12-13 03:34:38–03:40:45, `npm run verify` exit 0. Each gate ran once:
  1,956 unit (155 files), 558 integration (75), production build, Chromium
  144 passed / 3 conditional skips. `atelier-sample` 8 / 2 skipped and
  `editorial-reference` 9 / 1 skipped exercised the pack-only cases. No flaky
  passes. Two design warnings, negative UUID traces and capture-only email
  degradation as above. Reports matched; existing release report restored.
- Focused 38/38 followed by both language journeys twice without retries
  (4/4). PostgreSQL reads agree on **222 USD / 6**, not 111 / 1. Equal dates
  and reverse insertion choose **250 MXN / 0** by ID, not the stocked sibling.
  Missing inventory is zero. The all-retired fixture keeps **333 USD / 2**
  as raw data, not a sale, stock match or offer. Browser checks include real
  booking lookup requests for two distinct active IDs and no picker after
  retirement; no reservation. The two journeys also passed under each pack.
- **At `6c8d55f` HIGH-06 failed at the server boundary.** Presentation alone does
  not cover stale tabs, direct requests, cart merge, orders or races. On the
  03:36 UTC recheck, #275/#276 were unchanged, #280 still `fd168b1`, failing
  full verification with changes requested. Recheck and coordinate before
  overlapping edits. Retain both this order and the currency work's handling
  of missing prices on integration. Do not infer currency from language.

### Public shopping information

**HIGH-04 remains open.** Verified locally at `3282872f35b4241c7b4d489209f962e78b3d6d35`:
[before](BASELINE.md#275-public-facts-baseline-2026-12-13-utc),
[failed verification](../../reports/GH-275-VERIFICATION.md#appended-2026-12-13t042032004z),
[failed report](../../reports/GH-275-VERIFICATION.md#appended-2026-12-13t042057836z),
[three release checks](../../reports/GH-275-VERIFICATION.md#appended-2026-12-13t042131204z),
[unchanged rerun](../../reports/GH-275-VERIFICATION.md#appended-2026-12-13t042851975z),
[nine rows](../../reports/GH-275-VERIFICATION.md#appended-2026-12-13t042852502z),
[focused reruns](../../reports/GH-275-VERIFICATION.md#appended-2026-12-13t042946300z).
Only the old issue draft was untracked. Same sandbox services and limits as above.

- On 2026-12-13 UTC, verification starting 03:55:53 exited 1 at gate 4:
  `legal-release.test.ts:222` timed out (564/565). Vitest reported 7,513 ms
  for a 90,000 ms timeout; the integration run started at 03:56:16, logged
  the next suite at 04:20:06 and reported 37.74 s overall. Vitest 3.2.7 uses
  `Date.now()` for the deadline and `performance.now()` for duration. The
  discrepancy is consistent with a clock jump; cause unconfirmed. No timeout
  or assertion changed. Three independent runs passed 7/7 each (the case
  took 5.520, 6.180 and 6.132 s).
- 04:21:31–04:28:51, `npm run verify`, capture and wrapper exited 0. Each
  gate ran once: 1,970 unit (156 files), 565 integration (76), build,
  Chromium 150 passed / 3 conditional skips, `atelier-sample` 14 / 2 skipped,
  `editorial-reference` 15 / 1 skipped. Both packs ran the six new cases.
  No flaky passes. Two design warnings, intentional UUID errors and Mailpit
  degradation as above. Both gate reports matched their respective `latest.md`;
  the original release report was restored.
- 30/30 focused Vitest cases; six journeys twice with zero retries (12/12).
  English and Spanish: disabled, reviewed live fixture and unavailable
  settings. Compared the FAQ preview, page and JSON-LD, policy destinations,
  checkout disclosure, product types, stock, metadata, contact and status.
  Adapter selection agreed with the web default for no keys, whitespace,
  Stripe, Conekta and both. HTTP was intercepted; no account capabilities,
  payment methods or charges verified. Standalone USD/MXN announcements
  used explicit inputs and inclusive wording. The fixture fee was 500/0/0
  at 9,999/10,000/10,001. Without an approved currency and policy the global
  banner stays hidden. Drawer progress, cart agreement and currency-specific
  shipping and provider support still require HIGH-02 and #276.
- At 04:20 UTC #275/#276 and #280 were unchanged (`fd168b1`, changes
  requested, full verification failing). The later checkpoint below supersedes
  that PR status.

### Checkout reservation verification

**HIGH-06, new order boundary verified locally; cart entry points still failed.**
`8dfc40215095830120b78ee2314d43e48126276d`, 2026-12-13 UTC:
[before](BASELINE.md#275-retirement-at-checkout-baseline-2026-12-13-utc),
[full run](../../reports/GH-275-VERIFICATION.md#appended-2026-12-13t044513831z),
[nine rows](../../reports/GH-275-VERIFICATION.md#appended-2026-12-13t044514397z),
[focused checks](../../reports/GH-275-VERIFICATION.md#appended-2026-12-13t044551337z),
[separate failing cart and payment checks](../../reports/GH-275-REVIEW.md#appended-2026-12-13t044607692z).
Only the old issue draft was untracked. No migrations, currency policy, payment
adapter, retry-key or cart-service changes in this batch.

- `npm run verify` 04:37:37–04:45:13, capture and wrapper exited 0. All nine
  gates once: 1,971 unit (156 files), 574 integration (77), build, Chromium
  152 passed / 3 conditional skips, `atelier-sample` 14 / 2 skipped and
  `editorial-reference` 15 / 1 skipped covering the pack-only cases. No flaky
  passes. Two design warnings, negative UUID traces, capture-only email and
  sandbox limits as above. Reports matched; restored the tracked release report.
- OpenAPI 12/12 and the nine PostgreSQL tests three times. The disposable
  database held the first writer after a retirement update or order insert.
  `pg_blocking_pids` identified the second session waiting on the ordered
  variant read. All four interleavings passed in each run: actual editor
  update and import by omission, each winning and losing to API checkout.
  Retirement first: `409 variant_inactive`, unchanged cart and stock, no new
  order or payment. Checkout first: original SKU, title and quantities,
  one reservation per variant and the same order on key replay. Separate
  cases cover missing rows, inactive-only and mixed carts, API removal,
  commit/release after retirement, paid replay and cancelled retry. The paid
  transition was local inventory/status work, not a payment event.
- Chromium 6/6 (`--repeat-each=3 --retries=0`). Retired a variant while the
  checkout form was open in each language. It announced the SKU, focused
  the cart link, kept the editable values and issued no proof. Enter and
  explicit removal led to one order with only the retained SKU. No provider
  credentials. This used the full cart, **not** drawer reconciliation.
- The separate [negative matrix](BASELINE.md#275-cart-and-payment-retry-baseline-8dfc402-2026-12-13-utc)
  exited 1. Checkout refused the retired SKU in both API probes, but add,
  increase and merge still accepted it. Twelve initial/retry serializer pairs
  on this branch still missed tax and, where applicable, shipping. To repeat,
  copy the source between the `BEGIN-post-reservation.cjs` and `END-post-reservation.cjs`
  lines to a scratch directory exported as `D`; run the recorded Node command
  from the root with the local test environment below. No provider network.

### Currency checkpoint after reservation verification

At 04:46 UTC #275 and #276 remained open. [PR #280](https://github.com/jtanori/com/pull/280)
advanced to [`21267eadc4dd15f66e508a618972216946817ee5`](https://github.com/jtanori/com/commit/21267eadc4dd15f66e508a618972216946817ee5).
Its [hosted verification](https://github.com/jtanori/com/actions/runs/49066155257/job/150928841295)
succeeded, including live integration, browser and pack steps. The review still
requested changes. No final W3–W6 response. This is **not** hosted evidence
for our branch. Compared the 135 proposed paths against `0c6222f..8dfc402`:
55 in common, not necessarily 55 conflicts. Reviewed patches only; did not
apply the PR. Before integrating, recheck its head, review and handoff.

- **HIGH-06/HIGH-02:** the proposal checks activity on add and aggregates
  sibling quantities on update. Extend its transactions, not a parallel lock
  scheme. Profile precedes cart; identity-based add also has an owner lock
  and prechecks the variant before cart creation. Check all owner paths,
  including get-or-create and merge. Keep variant locks ordered before stock
  across editor/import, new reservations, increases and merge. The proposed
  add action returns `{ ok, currency }` on success, not a safe line snapshot.
  Neither a currency response nor filtered local storage proves F02.
- **Checkout form:** both branches added `src/components/checkout/checkout-form.tsx`.
  Combine the proposed currency/shipping/provider block with our empty inputs,
  country validation, consent, retirement recovery, locale-aware links and
  formatting. Do not restore `defaultValue="MX"`, `maxLength={2}` or demo
  contact details. Rebuild the component catalog and rerun the five profiles.
- **R-02/R-01/R-03:** the proposal prices a locked cart, binds the provider
  (migration 0025 changed) and adds shipping/tax lines. Retest the retry key
  against that same cart and run the serialized matrix against saved orders.
  Its unconfigured path keeps a pending cart for same-provider retry, unlike
  this revision. Reconcile those control cases explicitly. After a persisted
  session it still calls `clearCart(cartId)`; scope cleanup to purchased lines
  and reconcile the drawer on confirmation, including revisits. Verify all
  of this on the final integrated SHA before marking any criterion complete.

## Shared UI and URL rollout

11. **HIGH-01 → MED-02 → MED-06.** Resolve the global slot preset consistently
    across server and client. Test a conflicting cookie and setter, navigation,
    reload, mode/density and unlocked/screens-only behavior. Measure 4:3 media
    and badge bounds with and without images at mobile and desktop sizes. Check
    rendered default/inverse text and focus contrast in both modes at rest,
    hover and keyboard focus; retain token tests.
12. **MED-03 — consent.** Separate privacy navigation from the toggle label in
    the shared checkbox. Test contact and newsletter with pointer and keyboard,
    both check states, accessible names/errors and server-side refusal.
13. **I18N-01 → I18N-02.** Rebuild for the bilingual default and the four
    single-language profiles. Validate config, locale, formatting and legal
    selection regardless of cookies/headers. Trace all UI, mail, auth, payment
    return, SEO and crawler URLs through one policy. Check same-origin one-hop
    redirects with query preservation and no disabled-locale links. Preserve
    API, assets, spec, maintenance and authorization. Coordinate #248/#254/#263.
    **Explicit approval received for profile-aware release and rollback smoke.**
    Retain 12 default legal URLs and both underlying compliance checks. The
    single-language checks must exercise six canonical legal pages, legacy
    redirects, disabled locales and a real admin-to-login redirect.

### Shared UI verification

**Verified locally — HIGH-01, MED-02, MED-06 and MED-03 (`0470c59`).**
See the [original failures](BASELINE.md#275-shared-ui-baseline-2026-12-13-utc)
and [both runs, reports, three gallery checks and focused Chromium results](../../reports/GH-275-VERIFICATION.md).
Only the old issue draft was untracked. With `--retries=0`, 24 focused browser
cases passed, 3 pack-specific cases skipped (exit 0).

- **HIGH-01:** the installed slot pack's preset survived a conflicting cookie,
  hydration, a provider setter, navigation and reload. Mode and density still
  changed. No pack and the screens-only pack continued to allow preset changes.
- **MED-02:** featured, catalog and detail frames measured 4:3 at 375 and
  1440px; stock badges stayed inside. The test substitutes a decoded portrait
  for the initial in the actual frames; it does not implement image sourcing
  (ISS-191).
- **MED-06:** rendered default and inverse Card content, selected and
  unselected, at rest, hover and keyboard focus, on all four bundled presets
  in light and dark. Text ≥4.5:1; interactive borders and focus ≥3:1.
- **MED-03:** both forms × both locales. Click and Enter opened the separate
  notice without toggling; label and Space toggled. Native refusal sent no
  POST; bypass sent one real refused action with accessible error, retained
  fields and no write or limiter charge. Correction stored the displayed
  version with demo prefix and timestamp. This does not prove mail locale.
- The first full run stopped at integration (exit 1, 545/546). The mixed-case
  upload vs import check reported a 20,000ms timeout with a 2,114ms duration;
  log timestamps jump from 01:52:16 to 02:09:51 UTC. Cause **not established**.
  The unchanged 14-case image suite passed three times; the race took
  128/126/128ms. No timeouts, tests or code changed for the rerun.
- Full rerun at 02:10 UTC, capture and wrapper exited 0. All nine stages ran
  once with matching reports: 1,903 unit, 546 integration, production build,
  132 Chromium passes / 3 pack skips, slot 6/2 skipped, screens 7/1 skipped.
  No flaky passes. Every skip ran under its matching pack. Same two design
  warnings, intentional negative UUID logs and local service limits as above.
  #280 remained at `fd168b1`, changes requested; no new W3–W6 evidence.

### Locale verification

**I18N-01 and I18N-02 application paths verified locally** at
`7776694a46c82848ecada32c117fd0112d900b61`. Release smoke followed separately.
See the [before cases and test corrections](BASELINE.md#275-locale-baseline-2026-12-13-utc),
[profile table](../../README.md#storefront-language-and-page-urls) and
[full run, gate report and focused captures](../../reports/GH-275-VERIFICATION.md).
Only the old issue draft was untracked in the committed runs.

- Before commit, both TS checks, lint, catalog build/check, design audit
  (two existing warnings, no new errors) and settings audit passed. The
  registry has 15 secrets, 28 config variables and 14 admin settings; the
  unclassified-read warning remains. `npm run doctor` passed the profile
  check but exited 1 for the same four Docker/container/`.env.local` failures.
  `NEXT_PUBLIC_STOREFRONT_LOCALES=en,es-MX NEXT_PUBLIC_LOCALE_PREFIX=never npm run build`
  exited 1 at configuration as required. The focused checks passed 280 unit /
  128 integration. Earlier focused integration failed 6/128 on an incorrect
  six-document expectation, then passed with explicit checks for all seven.
- Full `npm run verify` started 2026-12-13 02:36:04 UTC, exit 0. All nine gates
  once: 1,930 unit (154 files), 552 integration (75 files), production build,
  Chromium 140 passed / 3 pack skips, `atelier-sample` 6/2 skipped and
  `editorial-reference` 7/1 skipped. Each pack ran once and covered its
  corresponding skips. No flaky passes. Same design warnings, negative UUID
  traces and sandbox limits as above. Capture and wrapper exited 0; reports
  matched and the original tracked release report was restored.
- `npm run test:e2e:locales` passed before commit and again on the commit.
  Five fresh production builds, 24/24 Chromium, no retries: each English- or
  Spanish-only build (`always` and `never`) 4/4; bilingual `always` 8/8.
  Includes conflicting cookie/header, SSR and reload, desktop and mobile
  links, search, pagination, price formatting, JSON-LD, discovery files,
  six public legal pages per enabled language, duplicate query ordering,
  legacy GET/HEAD, disabled routes, CSS, API/spec, auth guards, account and
  admin navigation. Populated checkout reached a saved order with the routed
  privacy version; empty checkout redirected to the correct cart. Local Mailpit
  captured verification and newsletter links. GET did not mutate; explicit
  confirmation did. No external deliveries.
- Focused Vitest rerun 31/31: `locale-profiles` covers profile validation,
  metadata and middleware, including maintenance and headless behavior.
  `locale-payment-urls` used migrated disposable PostgreSQL, both legal bundles,
  real API orders and both adapter serializers with **intercepted outbound
  fetch**. Verified order-specific success and checkout cancel/failure URLs,
  not charges or totals (R-01). The USD fixture is not an FX or MXN test.

**Two separate checkpoints:**

1. [Approved URL smoke](../operations/DEPLOYMENT.md#storefront-language-rollout-275):
   the decision after `74fe87d` covers release and rollback checks only, not
   release authorization. Keep both legal evaluations and all other gates.
   #248, #254 and #263 remained open on recheck. For slug history expand
   locale-less paths through `localePath`, not an assumed prefix. Retain the
   eight sensitive roots and bare fallback, and derive OG alternates only
   from enabled locales. This work does not implement redirect management,
   new SEO authoring, or a Host/spec crawler decision.
2. #276 was still open, #280 at `fd168b12ea71e96d6e1a80016a366f81b523de72`
   with changes requested and no new W3–W6 evidence. Steps 7–10 (HIGH-06,
   MED-05, HIGH-02/F02, R-02/R-01/R-03, HIGH-04) remain open. In the eventual
   reconciliation preserve the currency guards and `Money` props **and**
   pass the active language. Check new admin links, checkout recovery paths,
   provider returns and both packs against the URL matrix. Re-run the races
   and amount checks on the integrated revision, not just either branch.

### Release and rollback verification

**I18N-02 verified locally** at `3b76f8f4d043d63342914b4a84301c59f40ed687`.
See the [before results and iteration failures](BASELINE.md#275-release-smoke-baseline-2026-12-13-utc),
[gate log and report](../../reports/GH-275-VERIFICATION.md#appended-2026-12-13t031820789z),
[matrix](../../reports/GH-275-VERIFICATION.md#appended-2026-12-13t032038950z)
and [rollback rehearsal](../../reports/GH-275-VERIFICATION.md#appended-2026-12-13t032102919z).
Same isolated services; only the old issue draft was untracked.

- `npm run verify` started 03:12:29 UTC on 2026-12-13. All nine stages ran
  once, exit 0: 1,955 unit (155 files), 552 integration (75 files), production
  build, Chromium 142 passes / 3 pack skips, `atelier-sample` 6 / 2 skipped,
  `editorial-reference` 7 / 1 skipped. Matching packs exercised each conditional
  skip. No flaky passes. Two design warnings, intentional invalid UUID logs and
  degraded capture-only email status remain. Reports matched; restored the
  existing tracked release report. `npm run doctor` still exited 1 on the four
  Docker/container/local-file checks; the profile passed.
- Focused Vitest 55/55 included both underlying legal evaluations and failure
  cases for deployment metadata, redirects and the login page. Then
  `npm run test:e2e:locales` built five times, **34/34** with zero retries:
  6 per single-language profile and 10 bilingual. Includes two real Next HTTP
  checks per build (release and maintenance), not 34 browser interactions.
- Two production builds of the **same SHA**, migrated disposable PostgreSQL and
  a simulated control plane: bilingual 29 checks, rollback to `es-MX:never`
  41 checks with the runner still bilingual, then Spanish maintenance 39 checks.
  Verified the tested target before and after normal smoke, 12 then 6 public
  legal URLs, aliases, disabled routes, admin 307 to the matching login page,
  cron, readiness, four headers and 23/23 migrations. No live platform calls,
  DNS/TLS test, backup, promotion, delivery-fence change or real rollback.
  HTTP responses came from local servers via a reserved HTTPS origin bridge.
- To repeat the extra rehearsal in a clean copy of the tested revision, use
  the isolated test environment below with local PostgreSQL, no provider
  credentials and an exported scratch directory `D`. Copy the text between
  the `BEGIN-`/`END-` markers in the [method capture](../../reports/GH-275-VERIFICATION.md#appended-2026-12-13t032350873z)
  to `$D/smoke-two-builds` and `$D/smoke-two-builds.cjs`. Replace the sandbox
  environment source with your verified test environment, create `$D/3b76f8f`,
  copy the unchanged tracked report to `$D/tracked-original.md`, and run
  `bash "$D/smoke-two-builds"` from the repository root. Keep `.next` exclusive.

## Evidence and next work outside #275

- Use the [service map](../guides/SANDBOX-TOOLCHAINS.md) and
  [baseline](BASELINE.md). Verify target ownership before migration/seed. Prefer
  Compose (`npm run setup`, `npm run doctor`); check PostgreSQL :5433 with
  `pg_isready` or a direct query, Mailpit :8026 `/api/v1/info` and SMTP :1026,
  MinIO :9002 `/minio/health/live`. Playwright starts production Next on :3000
  (`/api/health`); the pack script starts and stops each pack on :3100. Serialize
  these runs. For the first batch, Docker was absent. Use the sandbox guide's
  embedded PostgreSQL 16 (`commerce` database and user), isolated MinIO, and
  Chromium 158. After the baseline, Mailpit v1.31.0 built from source replaced
  the HTTP stub for verification (API and SMTP on loopback; no relay). Recheck
  availability before resuming; temporary binaries and data are not persistent.
  No customer mail, live charges or production writes; only authorized provider
  test modes establish provider behavior.
- Follow [the workflow](../agent-workflow/WORKFLOW.md) and ADR-030. Reuse the
  catalog components per design-system §4.10; update manifest/catalog for UI
  changes. Run affected unit, integration, build and browser checks first, then
  `npm run verify` once per review-clean batch. Keep per-ID before/after evidence,
  SHA, commands, exits, skips, redacted artifacts and limitations. Verify each
  criterion against code and tests; distinguish blocked evidence from defects.
- **Separate sequence:** R06 → [#83](https://github.com/jtanori/com/issues/83)
  (agree withdrawal window and invalidation, then test warm origin, optimizer
  and CDN); ISS-191 (full media rendering); C01 (remeasure after MED-04 before
  optimizing); C02 (verify consumers, slot and business parity before cleanup).
  Keep downstream selection rules, #265 and brand-specific work out of the core
  fixes. For MED-01/MED-08 or a future theme, **request missing approved visual
  references, specifications, licensed fonts, logos and imagery** before making
  design decisions. Do not invent replacements or store policies.
