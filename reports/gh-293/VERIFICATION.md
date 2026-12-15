# #293 — reconcile refund and historical payment terminal states (PAY-TERM)

Date: 2026-12-15. Branch: `arena/3c0a215d-com`.
Tested revision: working-tree changes on `67097645ff74addfd96632bb51db3ca3a97cae66`
(`fix(payments): make full refund of a pending order terminal and reconcile linked rows (#293)`),
which builds on `ab8a2a57e3cf6ceafaf05425ab62447357a7b24b` (#297) and
`b383f9b4ebfb4767b5958f7dbe94e7ce5b377221` (`main`). This revision additionally carries the
PR #354 review round (see "Review follow-up" below).
Node 22.22.3, npm 10.9.8. No live provider charge, no provider sandbox call.

**Implementation: Implemented. PAY-TERM-AC-01…AC-04 local PostgreSQL regression evidence: Verified.**
**Full integration suite: 673/700 tests pass; the 27 failures are the S3/MinIO and Mailpit stub
suites (`ECONNREFUSED` on ports 9002/8026, unowned services absent in this sandbox), identical in
kind to the storage failures documented in `reports/gh-296/VERIFICATION.md` and `reports/gh-288/VERIFICATION.md`. They are unrelated to payments/booking.**
**Provider-sandbox acceptance: not claimed (provider hosts are outside this sandbox's network allowlist).**

## Scope and change

| File                                                                                                                                                    | Change                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/modules/payments/service.ts`                                                                                                                       | `event.status === "refunded"` on a `pending_payment` order is a terminal transition (order → `refunded`, `releaseReservation`, cancel pending linked booking holds, same tx). New `reconcileLinkedPaymentStatus` folds statuses across alias-linked payment rows; both `persistPaymentSession` and `processWebhook` reconcile linked rows to one terminal status under the order lock while preserving each row's `external_id`, amount and currency snapshot. `mergeProviderIdentifiers` sorts aliases so a replay writes a byte-identical payload. |
| `src/modules/booking/service.ts`                                                                                                                        | New `releasePendingBookingHoldsForOrder(orderId, tx, cancelReason)` — cancels only `pending` bookings linked to the order (`cancelledBy: "system"`), never confirmed/completed rows. Runs inside the payment transaction that already holds the order lock, so it reuses the ADR-047 lock order (`order → cart → booking`) and does not double-cancel anything #353's `cancelPendingBookingHoldsForOrder` handles on the definitive-failure path.                                                                                                    |
| `tests/fixtures/iss-156-access-inventory.ts`                                                                                                            | Access-inventory entries updated for the new `bookings` queries (`releasePendingBookingHoldsForOrder :: bookings×2`) and the additional `orders` update in `processWebhook`.                                                                                                                                                                                                                                                                                                                                                                         |
| `tests/integration/payments-checkout.test.ts`                                                                                                           | 5 new/updated real-PostgreSQL signed-event tests (see table). The existing "terminal negative control" now asserts the PAY-TERM-AC-01 terminal order state and reservation release instead of the old `pending_payment` expectation.                                                                                                                                                                                                                                                                                                                 |
| `tests/unit/payments-outbound.test.ts`                                                                                                                  | 7 table cases for `reconcileLinkedPaymentStatus` (`pending/failed/succeeded/refunded` join, empty → null).                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `docs/domains/payments.md`, `docs/domains/booking.md`, `docs/architecture/INTEGRATIONS.md`, `docs/domains/collaborators.md`, `docs/specs/PAGES_SPEC.md` | Terminal refund semantics, linked-row reconciliation (transitive), provider-scoped alias ownership, and booking-hold release documented; ADR-030 doc-touch files updated for the booking hold/refund lifecycle.                                                                                                                                                                                                                                                                                                                                      |

Out of scope and untouched: currency conversion, provider capability policy, deleting historical
payment rows, #288 validation, new retry/shipping logic, #286. No migration or schema change.
The checkout `replayAction === "settled"` path already treats `refunded` as non-payable
(`planCheckoutReplay`), so no checkout change was needed.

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

## Commands and outcomes

Run against an owned disposable PostgreSQL 16 at `localhost:5433` (migrated/seeded in this
sandbox; see `docs/guides/SANDBOX-TOOLCHAINS.md`). Test-only signing secrets from the sandbox env;
placeholders below, not credentials.

```sh
npx vitest run tests/integration/payments-checkout.test.ts
# exit 0; 35 passed (35)

npx vitest run tests/integration/payments-checkout.test.ts tests/integration/payments.test.ts \
  tests/integration/webhooks.test.ts tests/integration/payments-ambiguity.test.ts \
  tests/integration/checkout.test.ts tests/unit/payments.test.ts \
  tests/unit/payments-outbound.test.ts tests/unit/iss-156-access-inventory.test.ts
# exit 0; 183 passed (183) / 8 files

npx vitest run tests/unit
# exit 0; 172 files, 2,124 tests passed

npx tsc --noEmit            # exit 0
npm run lint                # exit 0
npx prettier --check <changed files>  # exit 0 ("All matched files use Prettier code style!")
git diff --check            # exit 0

npx vitest run tests/integration/booking-engine.test.ts tests/integration/booking-expiry.test.ts \
  tests/integration/booking-expiry-race.test.ts
# exit 0; 19 passed (19) / 3 files

npx vitest run tests/integration
# exit 1; 668 passed / 32 failed of 700 across 82 files on the review-round rerun — 27 failures
# are ECONNREFUSED against the absent MinIO (9002) or Mailpit (8026) stubs
# (storage/catalog-import-upload/ai-deliverables/deliverables/booking-email/
# booking-reminders/contact-helpdesk/email/newsletter-lifecycle/worker-route), identical to the
# pre-review run (671/698); the other 5 were seeded-users cases failing because the rebuilt
# sandbox DB had not run `scripts/seed.ts`. After running `scripts/seed.ts` and
# `src/infrastructure/db/seed-legal.ts`, seeded-users passes 5/5 — leaving 673 passed / 27
# failed of 700 (the first full run showed the same 27 stub failures: 671/698).
```

Typecheck, lint, formatting and the access-inventory contract test all pass on the final tree.
A full `npm run verify` was not run to completion (the integration gate stops at the same absent
MinIO/Mailpit stubs, and this sandbox has no Docker to start them); no hosted CI result is claimed.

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
d2af07a4100855890bafc1dbf490a8a9d925d48637961f3373e83f9b48fa157d  src/modules/payments/service.ts
0dbb98e4b42fa0d84e943de898d08fd1f5e0c0e1202cdcfab4bfd987887a2311  src/modules/booking/service.ts
6c5844b6dbcc6ec6420a22ea8c6de609cccebe21910389c5bf1ddbbcecb11f85  tests/integration/payments-checkout.test.ts
391e2c7bba6dd8c04516b75fe166f0d569097b3df4f588bd8a3f7a1d30352abf  tests/unit/payments-outbound.test.ts
658780dd490b594254bb05f2017733ac5e5f503c12759b400e5b93bf420cce13  tests/fixtures/iss-156-access-inventory.ts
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
