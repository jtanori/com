# #293 — reconcile refund and historical payment terminal states (PAY-TERM)

Date: 2026-12-15. Branch: `arena/3c0a215d-com`.
Tested revision: `244de00c1e6de3ccb89bca79b6ae7bbaae5a127c`
(`docs(payments,reports): limit in-flight no-handoff claim to refunded orders` — comment and
report wording only, no behaviour or test change), on top of `9549b716db4ba80727ad94134ab286b58a20d17b`
(`fix(checkout,docs): address PR #354 follow-up — re-read order after failed cancel, staff-confirmed hold wording`),
on top of `1d96f43b479ba24dfea599bbc5b542f061ddfa5a`
(`fix(checkout,docs): address PR #354 round-4 review — refunded outcome on retryable errors, rollback webhook gate, staff-confirmed hold docs`),
on top of `ee8e5a63acc9570a38b41c75594cd98a41effd98`
(`test(orders): isolate order-page mocks under shared unit module registry`, a test-only
follow-up fixing a `next/headers` mock leak in `cart-quantity-action.test.ts` under the shared
`isolate: false` unit registry), `ce5f896c4bff968e44fc1dc906222a9c17818c07`
(`fix(payments,orders,docs): address PR #354 round-3 review — legacy refund-ack recovery, in-flight refund handoff, persisted-status order-page notice`),
which builds on `04772e8cfc65dfda9daa5dccdc5003f6dfa79cbe`
(`fix(payments,checkout,docs): address PR #354 re-review — refunded replay outcome, advisory-lock ordering`),
`266915e78fe7f9563d46998ffe3e26a1f8a4624f`
(`fix(payments,docs): address PR #354 review — provider-scoped aliases, transitive linked-row reconciliation`),
`67097645ff74addfd96632bb51db3ca3a97cae66` (#293),
`ab8a2a57e3cf6ceafaf05425ab62447357a7b24b` (#297) and
`b383f9b4ebfb4767b5958f7dbe94e7ce5b377221` (`main`). This revision carries the
second, third and fourth PR #354 review rounds (see "Review follow-up (round 2)",
"Review follow-up (round 3)" and "Review follow-up (round 4)" below).
Node 22.22.3, npm 10.9.8. No live provider charge, no provider sandbox call.

**Implementation: Implemented. PAY-TERM-AC-01…AC-04 local PostgreSQL regression evidence: Verified.**
**Full integration suite (observed run on this revision): 678 passed / 27 failed of 705; the 27
failures are the S3/MinIO and Mailpit stub suites (`ECONNREFUSED` on ports 9002/8026, unowned
services absent in this sandbox), identical in kind to the storage failures documented in
`reports/gh-296/VERIFICATION.md` and `reports/gh-288/VERIFICATION.md`. They are unrelated to
payments/booking.**
**Provider-sandbox acceptance: not claimed (provider hosts are outside this sandbox's network allowlist).**

## Scope and change

| File                                                                                                                                                                                                                                                    | Change                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/modules/payments/service.ts`                                                                                                                                                                                                                       | `event.status === "refunded"` on a `pending_payment` order is a terminal transition (order → `refunded`, `releaseReservation`, cancel pending linked booking holds, same tx). New `reconcileLinkedPaymentStatus` folds statuses across alias-linked payment rows; both `persistPaymentSession` and `processWebhook` reconcile linked rows to one terminal status under the order lock while preserving each row's `external_id`, amount and currency snapshot. `mergeProviderIdentifiers` sorts aliases so a replay writes a byte-identical payload. Round 2: `processWebhook` now takes `lockProviderIdentifierOwners` (provider-identifier advisory locks + owner rows) before locking the order's payment rows, matching `persistPaymentSession`'s lock order; both payment-row queries order by `payments.id`. Round 3: redelivery of a full-refund event acknowledged by a pre-#293 handler (ledger row present, order still `pending_payment`) completes the terminal transition exactly once without inserting a second ledger row; `persistPaymentSession` returns the locked `orderStatus` and does not insert a pending row for a closed order.                       |
| `src/modules/payments/checkout.ts`, `src/modules/checkout/service.ts`, `src/app/actions/commerce.ts`                                                                                                                                                    | Round 2: a `refunded` order replays as the distinct `paymentStatus=refunded` outcome (no reopen, no new attempt, never `already_settled`); `planCheckoutNavigation` routes a refunded replay to the order page without `placed=1` and with the `Checkout.paymentRefunded` notice. Round 3: the definitive-failure recovery guard also returns `refunded` when a refund closed the order during the provider request; after `persistPaymentSession` reports a `refunded` order the session is not handed off (`redirectUrl: null`, `paymentStatus: "refunded"`) and the cart is not cleared (other closed statuses keep their existing checkout path). Round 4: the provider-error catch now checks the current order status before either `payment_failed` or `payment_pending`, so a refund that commits while the provider attempt then times out (or any other retryable error) also returns `refunded` with `redirectUrl: null`; genuinely pending ambiguous attempts stay `payment_pending`. Follow-up: the order is re-read after a failed cancel, so a refund or settlement committing in that interval returns its terminal outcome; the pre-cancel read is not reused. |
| `src/app/[locale]/orders/[orderNumber]/page.tsx`, `messages/en.json`, `messages/es-MX.json`, `src/modules/api/openapi.ts`, `src/modules/api/agent-spec.ts`                                                                                              | Round 2: order page renders the `paymentRefunded` notice through the shared `Alert` component (`tone="warning"`, `live="polite"`, `data-testid="payment-refunded-notice"` — semantic tokens only, so the design-system palette allowlist is not exceeded); OpenAPI `paymentStatus` enum and agent contract document `refunded`. Round 3: the notice and a new `orders.refunded` heading are keyed on the loaded order's persisted `refunded` status rather than the `payment` query value, so a direct visit shows the refund state and a query value alone cannot present another status as refunded.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          |
| `src/modules/booking/service.ts`                                                                                                                                                                                                                        | New `releasePendingBookingHoldsForOrder(orderId, tx, cancelReason)` — cancels only `pending` bookings linked to the order (`cancelledBy: "system"`), never confirmed/completed rows. Runs inside the payment transaction that already holds the order lock, so it reuses the ADR-047 lock order (`order → cart → booking`) and does not double-cancel anything #353's `cancelPendingBookingHoldsForOrder` handles on the definitive-failure path.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `tests/fixtures/iss-156-access-inventory.ts`                                                                                                                                                                                                            | Access-inventory entries updated for the new `bookings` queries (`releasePendingBookingHoldsForOrder :: bookings×2`) and the additional `orders` update in `processWebhook`.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `tests/integration/payments-checkout.test.ts`                                                                                                                                                                                                           | 6 new/updated real-PostgreSQL signed-event tests (see table), including round 2: per-event ledger rows and post-replay inventory/booking assertions in the success-before-refund test, and the deterministic lock-order regression test (payment-row lock held externally; `pg_try_advisory_lock` proves the waiting webhook already holds the provider-identifier advisory lock). The existing "terminal negative control" now asserts the PAY-TERM-AC-01 terminal order state and reservation release instead of the old `pending_payment` expectation.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| `tests/integration/checkout-consent.test.ts`, `tests/unit/checkout-navigation.test.ts`, `tests/unit/payments-outbound.test.ts`, `tests/unit/openapi-spec.test.ts`, `tests/unit/order-page-refund-notice.test.tsx`                                       | Round 2: refunded replay integration test (web + API return `paymentStatus: "refunded"` without reopening or rewriting consent, even after legal becomes live-unready); unit tests for `planCheckoutReplay("refunded")`, refunded navigation plan, and the OpenAPI enum. Round 3: in-flight refund during provider session creation, definitive failure racing a refund (recovery guard), and order-page heading/notice keyed on persisted status (three cases: refunded, paid with the query value, pending with the query value). Round 4: retryable provider timeout racing a refund.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| `tests/unit/payments-outbound.test.ts`                                                                                                                                                                                                                  | 7 table cases for `reconcileLinkedPaymentStatus` (`pending/failed/succeeded/refunded` join, empty → null).                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| `docs/domains/payments.md`, `docs/domains/booking.md`, `docs/architecture/INTEGRATIONS.md`, `docs/domains/collaborators.md`, `docs/specs/PAGES_SPEC.md`, `docs/guides/HEADLESS-API.md`, `docs/domains/compliance.md`, `docs/guides/LEGAL-COMPLIANCE.md` | Terminal refund semantics, linked-row reconciliation (transitive), provider-scoped alias ownership, refunded replay outcome, lock order, and booking-hold release documented; ADR-030 doc-touch files updated for the booking hold/refund lifecycle. Round 2 corrected the cancellation metadata claim (`cancelledBy`/`cancelReason` are not guaranteed for customer/staff cancellations), described failed-payment hold release separately (expiry sweep, not immediate), and added `paymentStatus=refunded`. Round 3: sweep-cancelled holds documented as possibly null `cancelledBy`/`cancelReason` (sweep writes only `status`/`updatedAt`); legacy refund-acknowledgment recovery and in-flight refund handoff documented; rollback gates added for builds whose `planCheckoutReplay` predates the `refunded` outcome.                                                                                                                                                                                                                                                                                                                                                     |

Out of scope and untouched: currency conversion, provider capability policy, deleting historical
payment rows, #288 validation, new retry/shipping logic, #286. No migration or schema change.

## AC evidence

All cases are in `tests/integration/payments-checkout.test.ts` against real PostgreSQL
(`payments`, `orders`, `order_items`, `inventory_levels`, `bookings`, `processed_webhook_events`),
with signed Stripe webhook bodies generated by the app's own signature helper. No live provider
was called; the Stripe adapter is exercised for signature verification and event classification.

| Test                                                                                                      | AC         | Result |
| --------------------------------------------------------------------------------------------------------- | ---------- | ------ |
| treats a verified full refund of a pending order as terminal and releases its holds                       | 01, 02     | pass   |
| keeps a settled order and booking intact when a full refund arrives after success                         | 04         | pass   |
| reconciles a historical session row to a terminal status when session persistence links the intent        | 03         | pass   |
| reconciles historical session and intent rows to refunded when a refund lands before session persistence  | 03, 04     | pass   |
| reconciles all linked rows through shared aliases when a refund carries only the charge ID                | 03         | pass   |
| treats a full refund that lands before session persistence as terminal and reconciles on late persistence | 01, 03, 04 | pass   |
| never settles from terminal negative evidence (FE-SETTLE AC-04 terminal negative control, updated)        | 01, 02     | pass   |
| scopes alias claims to the claiming provider while keeping primary IDs global (#297 review)               | 01, 02     | pass   |
| returns a distinct refunded replay outcome without reopening the order or rewriting consent (round 2)     | 01         | pass   |
| takes provider-identifier advisory locks before payment row locks (#354 lock order, round 2)              | 01         | pass   |

Assertions per scenario (so the report matches the tests line by line):

- **terminal full refund of a pending order (AC-01/02)**: order `refunded`; payment row stays
  `refunded` with the original `external_id`, amount and currency; `inventory_levels.reserved_stock`
  −1 / `available_stock` +1 with `total_stock` unchanged; linked booking `cancelled` /
  `cancelledBy: "system"` / `cancelReason: "payment_refunded"`; no order-confirmation email. A later
  signed `payment_intent.succeeded` returns `processed` but leaves order `refunded`, payment
  `refunded`, stock and booking unchanged, and no email. A replayed refund returns
  `already_processed`; a second distinct full-refund event returns `processed`/`refunded` and does
  not release stock again; the ledger has exactly one row for each of the three distinct event IDs
  (first refund, second refund, late success), and the booking stays `cancelled`.
- **success-before-refund (AC-04)**: success `processed`/`succeeded`, booking `confirmed`, one
  confirmation email; full refund `processed`, order stays `paid`, payment `refunded`, stock and
  booking unchanged, still one email; ledger has exactly one row for each of the two event IDs; a
  replay of the earlier success event returns `already_processed` with order `paid`, payment
  `refunded`, stock and booking unchanged, no second email.
- **historical session link → succeeded (AC-03)**: a session row seeded `pending` without a
  PaymentIntent alias is linked when late session persistence supplies `payment_intent`; both rows
  become `succeeded` and keep their own `external_id`, amount and currency; each row's alias list
  contains the other's identifier; replaying the link leaves rows byte-identical and stock
  unchanged.
- **historical refund-link (AC-03/04)**: historical session row `pending` + refund event →
  order `refunded`, reservation released (`reserved_stock` −1 / `available_stock` +1, total
  unchanged), booking `cancelled` with the system reason, no email, one ledger row; after late
  session persistence links the intent, both rows are `refunded` with snapshots preserved, stock
  and booking stay terminal, no email.
- **refund before session persistence (AC-01/03/04)**: refund with no payment row creates the
  charge row `refunded` with the PaymentIntent alias and terminates the order/releases stock/cancels
  the booking; late session persistence links through the alias into one row (no duplicate pending
  row) keeping `external_id` `ch_…`, amount, currency, redirect URL and provider status; a later
  success cannot resurrect the order; ledger has one row per distinct event (refund + late
  success = 2).
- **linked rows across a charge-only refund (AC-03, review follow-up)**: settled session row linked
  to the intent via `session.payment_intent`, intent row with the charge only in its alias list;
  a signed charge-only `charge.refunded` reconciles **both** rows to `refunded` through transitive
  alias expansion and leaves the settled order `paid`.
- **provider-scoped alias claims (review follow-up)**: a Conekta order may claim alias text already
  stored on a Stripe order (alias ownership is provider-scoped) while a primary `external_id`
  owned by another order is still rejected under Conekta with `external_id_conflict`.
- **refunded replay outcome (round 2, `checkout-consent.test.ts`)**: a `refunded` order re-submitted
  through `checkoutAction` and `POST /api/v1/checkout` returns `paymentStatus: "refunded"` with
  `redirectUrl: null`, creates no new order, leaves order status `refunded`, and preserves the
  original consent snapshot — even when legal readiness is live-unready and the provider is
  unconfigured. Unit coverage: `planCheckoutReplay("refunded") === "refunded"`;
  `planCheckoutNavigation` produces `{kind: "order_confirmation", placed: false, notice: "payment_refunded"}`;
  OpenAPI `CheckoutResult.paymentStatus` enum includes `refunded`.
- **legacy refund acknowledgment (round 3, `payments-checkout.test.ts`)**: with a ledgered
  `charge.refunded` row and a `refunded` payment row but the order still `pending_payment` (the
  pre-#293 handler's outcome), redelivery returns `processed`/`refunded`, moves the order to
  `refunded`, releases the reservation (`reserved_stock` −1 / `available_stock` +1), cancels the
  linked pending booking (`cancelledBy: "system"`, `cancelReason: "payment_refunded"`), and leaves
  exactly one ledger row; a second redelivery returns `already_processed` with stock unchanged.
- **in-flight refund during provider session creation (round 3, `checkout-consent.test.ts`)**: the
  `charge.refunded` webhook commits inside the `createPaymentSession` call; the checkout returns
  `paymentStatus: "refunded"` with `redirectUrl: null`, leaves the cart item intact, stores no
  pending payment row (only the refunded one), and the order remains `refunded`.
- **definitive failure racing a refund (round 3, `checkout-consent.test.ts`)**: a non-retryable
  provider failure whose order was refunded in flight returns `paymentStatus: "refunded"` with
  `redirectUrl: null` instead of throwing `payment_failed`, and the order stays `refunded`.
- **retryable timeout racing a refund (round 4, `checkout-consent.test.ts`)**: a retryable
  `timeout` provider error whose order was refunded in flight returns `paymentStatus: "refunded"`
  with `redirectUrl: null` instead of `payment_pending`, and the order stays `refunded`.
- **refund or settlement committing during the cancellation interval (round 4 follow-up,
  `checkout-consent.test.ts`)**: a definitive provider failure whose order is transitioned to
  `refunded` or `paid` between checkout's initial order read and the failed
  `cancelPendingOrderAndReleaseStock` returns `paymentStatus: "refunded"` / `"already_settled"`
  with `redirectUrl: null` — the status is re-read after the failed cancel.
- **order-page notice keyed on persisted status (round 3, `order-page-refund-notice.test.tsx`)**:
  a `refunded` order renders `payment-refunded-notice` and the `orders.refunded` heading (not
  `orders.confirmed`); a `paid` or `pending_payment` order renders neither notice nor refund
  heading even when the URL carries `?payment=payment_refunded`.
- **lock order (round 2, `payments-checkout.test.ts`)**: an external transaction holds the payment
  row `FOR UPDATE`; a signed `payment_intent.succeeded` webhook blocks at its payment-row lock step,
  and a probe transaction's `pg_try_advisory_lock` for the provider identifier returns `false`,
  proving the webhook already holds the advisory lock while waiting on the row. After the row lock
  is released the webhook completes as `processed` and the order becomes `paid`.

Other orderings covered elsewhere in the file: partial refund stays non-terminal and a later success
can settle (existing test); delayed failure/pending cannot downgrade success or refund (existing
test); duplicate/reordered/concurrent settlement exactly-once (existing FE-SETTLE AC-04 test).

## Red / green

The #293-specific tests were written first and run against the #297 service (the pre-#293 logic
that leaves a pending order `pending_payment` after a refund and leaves a linked session row
`pending`), keeping the new test file. `tests/integration/payments-checkout.test.ts` produced
**5 failed / 28 passed (33)**; the red log is `/tmp/gh293/evidence/red-293.log` (not committed —
generated output, disposable). Failing cases:
`treats a verified full refund of a pending order as terminal…`,
`reconciles a historical session row…`,
`reconciles historical session and intent rows to refunded…`,
`treats a full refund that lands before session persistence…`,
`never settles from terminal negative evidence…` (old `pending_payment` expectation).
With the implementation restored: **33 passed (33)**, exit 0.

Review-round red (PR #354 CodeRabbit findings): the two new regression tests
(`scopes alias claims…`, `reconciles all linked rows through shared aliases…`) fail against
`6709764`'s service with **2 failed / 33 skipped** (focused `-t` filter), log
`/tmp/gh293/evidence/red-297-293-review.log`; with the review fix they pass and the whole file is
**35 passed (35)**.

Round 2 red (PR #354 CodeRabbit re-review, head `266915e`): the lock-order test fails against the
pre-fix `payments/service.ts` (**1 failed / 35 skipped**, log
`/tmp/gh293/evidence/red-lockorder.log` — the waiting webhook does not yet hold the advisory lock),
and the refunded-replay coverage fails against the pre-fix `checkout.ts`/service
(**1 failed / 81 skipped** for the integration test, `/tmp/gh293/evidence/red-refunded-replay.log`;
**2 failed / 62 passed** for the unit tests, `/tmp/gh293/evidence/red-refunded-unit.log`). With the
fixes restored: `payments-checkout.test.ts` **36 passed (36)**, `checkout-consent.test.ts`
**18 passed (18)**, and the unit files pass.

Round 3 red (PR #354 CodeRabbit re-review of `b388f4b`): each new regression test fails against the
prior implementation (source files stashed, tests kept). Legacy refund acknowledgment: **1 failed /
36 skipped** (`expected 'already_processed' to be 'processed'`, log
`/tmp/gh293/evidence/red3-legacy-ack.log`). In-flight refund during provider session creation:
**1 failed / 19 skipped** (the checkout returns `session_created` with a redirect instead of
`refunded`, `/tmp/gh293/evidence/red3-inflight.log`). Definitive failure racing a refund:
**1 failed / 19 skipped** (`Checkout.paymentFailed`, `/tmp/gh293/evidence/red3-guard.log`). Order
page: **3 failed (3)** (the notice keyed on the query value shows for paid/pending orders and the
heading stays `confirmed` for refunded orders, `/tmp/gh293/evidence/red3-orderpage.log`). With the
fixes restored: `payments-checkout.test.ts` **37 passed (37)**, `checkout-consent.test.ts`
**20 passed (20)**, `order-page-refund-notice.test.tsx` **3 passed (3)**.

Round 4 red (PR #354 CodeRabbit re-review of `91a3a34`): the retryable-timeout-racing-refund test
fails against the prior checkout service (source stashed, test kept): **1 failed / 20 passed**
(the retryable error surfaces as `payment_pending`/`payment_failed` instead of `refunded`, log
`/tmp/gh293/evidence/red4-retryable.log`). With the fix restored: `checkout-consent.test.ts`
**21 passed (21)**. Round 4 follow-up red (CodeRabbit thread on `a659504`): two cancel-interval
race tests (a `refunded` or `paid` transition committing between the initial read and the failed
cancel) fail against the pre-follow-up checkout service: **2 failed / 21 passed** (log
`/tmp/gh293/evidence/red5-cancel-race.log`). With the fix restored: `checkout-consent.test.ts`
**23 passed (23)**.

## Commands and outcomes

Run against an owned disposable PostgreSQL 16 at `localhost:5433` (migrated/seeded in this
sandbox; see `docs/guides/SANDBOX-TOOLCHAINS.md`). Test-only signing secrets from the sandbox env;
placeholders below, not credentials.

```sh
npx vitest run tests/integration/payments-checkout.test.ts
# exit 0; 37 passed (37)

npx vitest run tests/integration/checkout-consent.test.ts
# exit 0; 23 passed (23)

npx vitest run tests/unit/order-page-refund-notice.test.tsx
# exit 0; 3 passed (3)

npx vitest run tests/integration/payments-checkout.test.ts tests/integration/checkout-consent.test.ts \
  tests/integration/payments-ambiguity.test.ts tests/integration/payments.test.ts tests/integration/webhooks.test.ts \
  tests/integration/headless-api.test.ts tests/integration/booking-engine.test.ts \
  tests/integration/booking-expiry.test.ts tests/integration/booking-expiry-race.test.ts \
  tests/unit/order-page-refund-notice.test.tsx tests/unit/checkout-navigation.test.ts \
  tests/unit/payments-outbound.test.ts tests/unit/openapi-spec.test.ts \
  tests/unit/iss-156-access-inventory.test.ts tests/unit/i18n.test.ts
# exit 0; 224 passed (224) / 15 files

npx vitest run tests/unit
# exit 0; 173 files, 2,128 tests passed

npx tsc --noEmit            # exit 0
npm run lint                # exit 0
npx prettier --check <changed files>  # exit 0 ("All matched files use Prettier code style!")
git diff --check            # exit 0
npm run audit:design-system -- --error  # exit 0 (newErrors=0; the order-page notice uses Alert, not palette classes)
npm run theme:check         # exit 0
npm run audit:settings      # exit 0
npm run catalog:check       # exit 0
npx tsx scripts/check-evidence-hygiene.ts  # exit 0 (pre-existing WARN: 10 bundles without provenance header)

npx vitest run tests/integration
# exit 1; 678 passed / 27 failed of 705 across 82 files on this revision. All 27 failures are
# ECONNREFUSED against the absent MinIO (9002) or Mailpit (8026) stubs
# (storage/catalog-import-upload/ai-deliverables/deliverables/booking-email/
# booking-reminders/contact-helpdesk/email/newsletter-lifecycle/worker-route).
# Not a seeded-users failure: this observed full run includes the 5 seeded-users tests passing.
# (An earlier review-round run before seeding showed 668 passed / 32 failed of 700: the same 27
# stub failures plus 5 seeded-users cases; after running `scripts/seed.ts` and
# `src/infrastructure/db/seed-legal.ts`, seeded-users passed 5/5 separately.)
```

Typecheck, lint, formatting, the design-system/settings/catalog/theme static gates and the
access-inventory contract test all pass on the final tree. A full `npm run verify` was not run to
completion in this sandbox (the integration gate stops at the same absent MinIO/Mailpit stubs, and
this sandbox has no Docker to start them). Hosted CI (which provisions those services) was green on
`04772e8`; the round-3 revision's CI is watched after pushing `ce5f896`.

## Notes for #353 integration

#353 rewrites the same `payments/service.ts` and `booking/service.ts` surfaces. This branch is
based on `main` (`b383f9b`), not on #353's head, and must be rebased/merged before landing:

- `processWebhook` refund branch is a distinct `else if (event.status === "refunded" && order.status
=== "pending_payment")`; it coexists with #353's `settlementConflict` branches. Re-review that the
  refund branch is not dropped and that a refund on a cancelled-order settlement conflict still
  follows #353's operator-flag rules.
- Booking-hold release helper was deliberately named `releasePendingBookingHoldsForOrder` to avoid
  colliding with #353's `cancelPendingBookingHoldsForOrder` (definitive-failure path); the two share
  the same lock order.
- `reconcileLinkedPaymentStatus` and the sorted alias list are additive helpers; #353's
  `persistPaymentSession`/`storeSession(tx)` refactor must keep the linked-row status update and the
  `markPaymentAttemptPersisted` call after it.

## Tested file fingerprints (SHA-256)

```text
0c2261317c9658873369081fcd8ed5cc5971978e5ffa160a40fdcec9af633525  src/modules/payments/service.ts
f86cfda8142cc89d090a8748a2e3a194546218303b99801c178ecc59d665d113  src/modules/payments/checkout.ts
9aea59c2a2c38d55b52f047975485c001870e29f0af84acf621077f741e4dd67  src/modules/checkout/service.ts
0dbb98e4b42fa0d84e943de898d08fd1f5e0c0e1202cdcfab4bfd987887a2311  src/modules/booking/service.ts
7fadf7cd6b5c85c3fcdeaaff51b4f8b547917e1746d0cb996f462af15aa8496b  tests/integration/payments-checkout.test.ts
292900bbb017c0af113ea286f1d0504607f54ef3e8a433318c7c0e811d359d03  tests/integration/checkout-consent.test.ts
71404b9b36575504998a97d029a599b92b158465b749be5ea01322027c3aed7d  tests/unit/payments-outbound.test.ts
34a3e7e718349af867e5d9504673e51e1aad4bef2353d29964095379869c35c5  tests/unit/checkout-navigation.test.ts
8e007f876ae8190e771a3ea5fd72ff574fc01a57efd3624e962d61a4ea589bc6  tests/unit/openapi-spec.test.ts
658780dd490b594254bb05f2017733ac5e5f503c12759b400e5b93bf420cce13  tests/fixtures/iss-156-access-inventory.ts
b28b5335e3da5355aef902ed528e9429032d1ed4a36b3c55b6a2fb6f68e90806  tests/unit/order-page-refund-notice.test.tsx
180282fec1b8f04497ce39b0f229161fe2578885f127e406657758b7261d7924  src/app/[locale]/orders/[orderNumber]/page.tsx
```

## Review follow-up (PR #354, CodeRabbit)

Six inline findings were evaluated against the code; all six were valid and fixed in this revision:

| Finding (comment id)                                                                                                         | Resolution                                                                                                                                                                                                                                                                    |
| ---------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `docs/domains/booking.md:40` (4923687646) — sweep only selects no-order/`cancelled` holds; `refunded` holds are never swept  | Doc now states both selection cases and that waiting would not release a `refunded` hold.                                                                                                                                                                                     |
| `docs/domains/payments.md:237` (4923687666) — linked `failed` wording wrong (the row _is_ updated)                           | Doc now distinguishes "excluded as evidence" from "still updated when another row/event supplies the status".                                                                                                                                                                 |
| `reports/gh-293/VERIFICATION.md:56` (4923687672) — report claimed ledger/inventory/booking assertions the tests did not make | Those tests were strengthened (ledger rows for every distinct event, replay of the earlier success event, inventory + booking + ledger in the historical refund-link case), and the report now lists assertions per scenario.                                                 |
| `src/modules/booking/service.ts:507` (4923687678) — ADR-030 required `PAGES_SPEC.md` and `collaborators.md`                  | `PAGES_SPEC.md` §3.4 now describes the `pending` hold → confirmed-on-settlement → refund-release lifecycle; `collaborators.md` gained a "System-released holds and cancelled sessions" section matching `/admin/sessions` badges and `cancelledBy`/`cancelReason` API fields. |
| `src/modules/payments/service.ts:199` (4923687686) — alias claims not provider-scoped                                        | `providerIdentifierClaimCondition` now keeps primary `external_id` global and scopes payload-alias predicates to the claiming provider; advisory lock keys include the provider. Regression test added (red before fix).                                                      |
| `src/modules/payments/service.ts:551` (4923687696) — charge-only refund leaves linked rows with different statuses           | New `expandLinkedPaymentRows` expands the matched set transitively through shared explicit aliases (same helper used by session persistence and webhooks); regression test with a charge-only refund added (red before fix).                                                  |

## Review follow-up (round 2, PR #354 CodeRabbit re-review of `266915e`)

Six findings (five inline + one architecture blocker) were evaluated against the code; all were
valid and fixed in this revision:

| Finding (comment id)                                                                                                                                | Resolution                                                                                                                                                                                                                                                                                                                                                                                                  |
| --------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Architecture: checkout replay can certify a never-paid (`refunded`) order as settled (`already_settled`)                                            | `planCheckoutReplay("refunded")` returns `"refunded"`; `createCheckoutSession` returns `paymentStatus: "refunded"` (keeps the order closed, no new attempt, no reopen); `planCheckoutNavigation` routes to the order page without `placed=1` and with `Checkout.paymentRefunded`; OpenAPI enum, agent contract, messages (en/es-MX), docs, and unit/integration tests updated. Red before fix, green after. |
| `src/modules/payments/service.ts:715` (4924641339) — webhook locks payment rows before advisory locks, deadlock with a conflicting session claim    | `processWebhook` now calls `lockProviderIdentifierOwners` (advisory locks + owner rows) before locking the order's payment rows, matching `persistPaymentSession`; both payment-row queries order by `payments.id`. Deterministic regression test (`payments-checkout.test.ts`) proves the waiting webhook holds the advisory lock before the row lock (red before fix).                                    |
| `docs/domains/collaborators.md:69` (4924641322) — cancellation metadata claim wrong for customer/staff cancellations                                | Doc now says only system cancellations (refund/sweep) are documented to set `cancelledBy` / `cancelReason`; customer cancellation writes the reason to `customerNotes` and staff status updates leave those fields unchanged.                                                                                                                                                                               |
| `docs/domains/collaborators.md:69`, `docs/specs/PAGES_SPEC.md:195` (4924641322) — failed-payment hold release conflated with refund release         | Docs now describe them separately: a verified full refund cancels the pending hold immediately in the payment transaction (`cancelledBy: "system"`, `cancelReason: "payment_refunded"`); a definitive payment failure cancels the order and releases stock but leaves the pending hold for the expiry sweep (which selects no-order or `cancelled`-order holds).                                            |
| `reports/gh-293/VERIFICATION.md:12` (4924641325) — 673/700 was a derived count, not an observed full-suite result                                   | Report now states the observed full run on this revision (675 passed / 27 failed of 702, all 27 the absent MinIO/Mailpit stubs) and records the earlier 668/32 run and separate seeded-users rerun distinctly.                                                                                                                                                                                              |
| `reports/gh-293/VERIFICATION.md:66` (4924641329) — success-before-refund test did not assert per-event ledger rows or post-replay inventory/booking | Test now asserts exactly one ledger row per event ID and, after the success replay, inventory equals the post-settlement state and the booking remains `confirmed`.                                                                                                                                                                                                                                         |

## Review follow-up (round 3, PR #354 CodeRabbit re-review of `b388f4b`)

Seven findings (three inline + two architecture majors + two architecture minors) were evaluated
against the code; all were valid and fixed in this revision:

| Finding (comment id)                                                                                                                                                  | Resolution                                                                                                                                                                                                                                                                                                                                                                                                 |
| --------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Architecture (major): a fully refunded event first acknowledged by the pre-#293 handler leaves a pending order holding stock and a booking slot after upgrade         | Ledgered full-refund redelivery whose order is still `pending_payment` now completes the terminal transition exactly once (order → `refunded`, reservation released, pending holds cancelled) without a duplicate ledger row; every completed replay stays `already_processed`. Regression test `completes a refund order closed by a legacy acknowledgment exactly once` (red before fix).                |
| Architecture (major): rolling checkout back to a build whose `planCheckoutReplay` predates `refunded` makes replay answer `already_settled`                           | The base build cannot be changed, so an explicit rollback gate was added to `docs/domains/payments.md`, `docs/domains/booking.md` and `docs/architecture/INTEGRATIONS.md`: once an order is closed as `refunded`, a reader that predates the `refunded` outcome is not an eligible rollback target; roll forward or keep the refund-aware reader.                                                          |
| Architecture (minor): a checkout already in the provider-session path can return `session_created` with a redirect and clear the cart after a refund closed the order | `persistPaymentSession` returns the locked order status and does not insert a pending payment row for a closed order; `createCheckoutSession` returns `paymentStatus: "refunded"` / `redirectUrl: null` and keeps the cart when the persisted order is refunded. Regression test `reports a refund that lands while the provider session request is in flight without clearing the cart` (red before fix). |
| Architecture (minor): the order page trusted `?payment=payment_refunded` without checking the loaded order status                                                     | The `payment-refunded-notice` and a new `orders.refunded` heading (`messages/en.json`, `messages/es-MX.json`) are keyed on `order.status === "refunded"`; unit test `order-page-refund-notice.test.tsx` covers refunded, paid+query and pending+query (red before fix).                                                                                                                                    |
| `src/modules/payments/checkout.ts:101` (4925482574) — refunded orders fall through to `payment_failed` during checkout recovery                                       | The definitive-failure recovery guard now also returns `{ orderNumber, orderId, redirectUrl: null, paymentStatus: "refunded", provider }` when `planCheckoutReplay(current.status) === "refunded"`. Regression test `returns the refunded outcome when a definitive failure races a refund that closed the order` (red before fix).                                                                        |
| `src/app/[locale]/orders/[orderNumber]/page.tsx:95` (4925482565) — refunded orders still show "Order Confirmed"                                                       | New `orders.refunded` / `orders.refunded` catalog keys (`Order Refunded` / `Pedido Reembolsado`); the heading switches on the persisted `refunded` status and keeps `orders.confirmed` for every other status. Same unit test as above.                                                                                                                                                                    |
| `docs/domains/collaborators.md:69` (4925482560) — sweep cancellations have null `cancelledBy` / `cancelReason`                                                        | `collaborators.md`, `docs/domains/booking.md` and `docs/specs/PAGES_SPEC.md` now state the sweep updates only `status` / `updatedAt`, so sweep-cancelled holds may have null metadata, and API consumers must not use those columns to identify sweep-, customer- or staff-cancelled holds.                                                                                                                |

## Review follow-up (round 4, PR #354 CodeRabbit re-review of `91a3a34`)

Three findings (one major architecture gate + two inline) were evaluated against the code; all were
valid and fixed in this revision:

| Finding (comment id)                                                                                                                                                                                                                                                                                             | Resolution                                                                                                                                                                                                                                                                                                                                                                                                             |
| ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Architecture (major): the rollback gate only covers rollback after a refunded order is written; a rollback before the first refund lets the pre-#293 webhook acknowledge a refund and leave the order, reservation and hold pending, repaired only if the event is redelivered (`docs/domains/booking.md:47-49`) | `docs/domains/booking.md`, `docs/domains/payments.md` and `docs/architecture/INTEGRATIONS.md` now require keeping the refund-aware webhook active during rollback, or pausing and later replaying refund events; restoring this build alone is explicitly not a repair path for an acknowledged refund.                                                                                                                |
| `docs/domains/collaborators.md:69`, `docs/specs/PAGES_SPEC.md:195` (4925882072) — staff can confirm a pending hold through the sessions API before payment; no meeting links are created and settlement skips the already-confirmed hold (no confirmation email)                                                 | `collaborators.md` and `PAGES_SPEC.md` now document that staff can set a pending hold to `confirmed` via the sessions API before payment, that this creates no meeting links, and that settlement only confirms holds still in `pending`, so the early-confirmed hold gets no meeting links and no booking-confirmation email.                                                                                         |
| `src/modules/checkout/service.ts:301` (4925882078) — a refund that commits while the provider request then times out (retryable) surfaces `payment_pending` instead of `refunded`                                                                                                                                | The provider-error catch now reads the current order status once and returns the `refunded` outcome whenever `planCheckoutReplay(current.status) === "refunded"`, before the `cancel_and_release` and `payment_pending` branches; genuinely pending ambiguous attempts keep `payment_pending`. New test `returns the refunded outcome when a retryable provider timeout races a refund` (red before fix, green after). |

## Review follow-up (round 4 threads on `a659504`)

Two follow-up comments were evaluated against the code; both were valid and fixed:

| Finding (comment id)                                                                                                                                                                                                                      | Resolution                                                                                                                                                                                                                                                                                                                                                                                             |
| ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/modules/checkout/service.ts:301` (thread 4925882078) — the order is read before the cancellation attempt, so a refund/settlement committing before the cancel returns `false` is missed and the stale status throws `payment_failed` | The provider-error catch reads the order _after_ the failed cancel (the pre-cancel read is removed); both `settled` and `refunded` terminal outcomes use that fresh status. Two regression tests pin the interval (`refunded` → `refunded`, `paid` → `already_settled`; `vi.spyOn` on `cancelPendingOrderAndReleaseStock` commits the transition then calls the real cancel); both red before the fix. |
| `docs/domains/collaborators.md:69` (thread 4925882072) — first sentence still said a hold _only_ becomes confirmed when payment settles, contradicting the staff early-confirmation exception later in the paragraph                      | The opening sentence now says settlement confirms only holds still in `pending`, and names the staff early-confirmation path (no meeting links, no booking-confirmation email).                                                                                                                                                                                                                        |
