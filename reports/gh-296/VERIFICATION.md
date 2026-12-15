# #296 — ambiguous payment sessions (PAY-SESSION)

Date: 2026-12-15. Branch: `arena/9039f3f2-com`.
Tested revision: working-tree changes on `b383f9b4ebfb4767b5958f7dbe94e7ce5b377221`.
Node 22.22.3, npm 10.9.8. No commit/push and no real provider charge was made.

**Implementation: Implemented. AC-01…AC-05 regression evidence: Verified (local, real PostgreSQL).**
**Code review (#353) follow-up: 2 major + 3 minor findings fixed, 2 documented as follow-ups.**
**Second review (#353) follow-up: 8 major + 1 minor findings fixed, each with a regression test.**
**Full-suite verification: Failed only in the S3/storage suites documented below — unrelated paths.**
**Authorized provider-sandbox acceptance: Blocked / unverified (provider hosts are outside this sandbox's allowlist).**

## Scope and change

No new table, no migration. The attempt marker is `orders.metadata.paymentAttempt`,
written by the new `src/modules/payments/attempts.ts` and read by the new
`src/modules/payments/recovery.ts`; both run inside the existing lock order
(`order → cart → booking`).

| File                                           | Change                                                                                                                                                                                                                                           |
| ---------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `src/modules/payments/attempts.ts`             | New. `beginPaymentDispatch` (marker committed before the network call), `markPaymentSessionCreated`, `markPaymentAttemptPersisted`, `markPaymentAttemptFailure`, `markPaymentAttemptTerminal`, recovery bookkeeping, `recordSettlementConflict`. |
| `src/modules/payments/recovery.ts`             | New. `reconcilePendingPaymentAttempts` sweep with lease claims, replay, provider lookup, quiet window and operator flags.                                                                                                                        |
| `src/modules/payments/types.ts`                | `PaymentProviderError.dispatched`, `PaymentSessionLookup`, `PaymentSessionPaymentState`.                                                                                                                                                         |
| `src/modules/payments/stripe.ts`, `conekta.ts` | `retrievePaymentSession` (lookup by external id); Stripe's missing-`successUrl`/`cancelUrl` validation now records `dispatched: false`.                                                                                                          |
| `src/modules/payments/checkout.ts`             | `classifyPaymentFailureEvidence`; only `unknown_outcome` keeps an order pending.                                                                                                                                                                 |
| `src/modules/payments/service.ts`              | `persistPaymentSession({…, idempotencyKey?, tx?})`, settlement-conflict guards, terminal markers, hold cancellation.                                                                                                                             |
| `src/modules/checkout/service.ts`              | `beginPaymentDispatch` before dispatch; `markPaymentAttemptFailure` in the catch; `markPaymentSessionCreated` + persist after.                                                                                                                   |
| `src/modules/orders/service.ts`                | `cancelPendingOrderAndReleaseStock(orderId, existingTx?)`; cancels the linked booking hold inside the same transaction.                                                                                                                          |
| `src/app/api/jobs/process/route.ts`            | Runs the sweep first; returns `maintenance.paymentRecoveries`.                                                                                                                                                                                   |

## AC evidence

`tests/integration/payment-recovery.test.ts` — 26 tests, real PostgreSQL, real
`checkout`/`payments` services, native `fetch` stubbed only at the provider boundary:

| AC  | Test                                                                                             | Result |
| --- | ------------------------------------------------------------------------------------------------ | ------ |
| 01  | records that a request may have left the process before the network call                         | pass   |
| 02  | replays with the original idempotency key and stores the recovered session                       | pass   |
| 02  | heals a session that was created but never stored locally                                        | pass   |
| 03  | never releases while the provider lookup is unavailable, then flags an operator                  | pass   |
| 03  | releases stock and the booking hold only after definitive terminal evidence and the quiet window | pass   |
| 03  | treats a definitive rejection of the replayed request as no payment                              | pass   |
| 04  | releases a marker-less order only when it was created after the marker shipped                   | pass   |
| 04  | does not overwrite a settled order or double-release on duplicate runs and webhooks              | pass   |
| 05  | surfaces a paid provider session instead of settling or releasing the order                      | pass   |
| 05  | leaves a fresh in-flight attempt alone until it is old enough                                    | pass   |
| 05  | keeps the attempt marker out of unrelated order metadata                                         | pass   |
| 05  | keeps sweeping when the recovered session is not provably payable                                | pass   |
| 05  | restarts the quiet window when a later observation is unavailable                                | pass   |
| 05  | does not declare exhaustion while a worker still holds the lease                                 | pass   |
| 04  | never releases a marker-less order without a proven marker rollout epoch                         | pass   |
| 02  | carries the original request snapshot through a re-dispatch of the same attempt                  | pass   |
| 04  | honours an explicit null marker epoch even when the environment sets one                         | pass   |
| 05  | keeps reconciling the batch when one order's processing throws                                   | pass   |

`npx vitest run tests/integration/payment-recovery.test.ts` → **26 passed (26)**, exit 0.
`tests/unit/worker-route-step-isolation.test.ts` → **3 passed (3)**: one failing maintenance
step is reported in `failures` and never aborts the others.
`tests/integration/payments-checkout.test.ts` gained the superseded-session failure case
(15 tests, all pass); `tests/integration/booking-cancellation.test.ts` gained the
role-escalation case (8 tests, all pass).
Every test installs a fail-loud `fetch` guard, so no fixture can reach a real provider
even on a runner that holds live credentials.
Combined with the #292/#291 files and the headless journey:
`npx vitest run tests/integration/{payment-recovery,booking-cancellation,booking-cart-cutover,headless-api}.test.ts`
→ **47 passed (47) / 4 files**, exit 0.

## Product bugs this suite found and fixed

These were real defects, not test problems; each is covered by the passing tests above.

1. **`Date` into a raw `sql` fragment.** `recovery.ts` interpolated `Date` objects into
   `sql` templates; drizzle does not type those from column metadata, so `postgres`
   bound them as text and threw `ERR_INVALID_ARG_TYPE`. Every timestamp now goes through
   `date.toISOString()::timestamptz` (3 sites). Symptom was a `Failed query … "created_at" < $2`
   error on every sweep.
2. **Replay was not byte-identical.** A replay sent no `successUrl`/`cancelUrl`, so Stripe
   threw a validation error _before_ dispatch, which was classified as
   `lookup_unavailable` — the sweep then never released anything and flagged an operator
   forever. Fixed by (a) `stripe.ts` recording `dispatched: false` for that pre-`fetch`
   validation failure, and (b) `markPaymentSessionCreated` / `markPaymentAttemptFailure`
   carrying forward `successUrl`, `cancelUrl` and `startedAt`, so the replay reproduces the
   original request exactly.
3. **Release left the marker mid-flight.** All three release paths cancelled the order but
   left the marker at `dispatching`/`session_created`, so a later sweep could try to heal or
   release an already-released order. They now write `no_payment` inside the release
   transaction, with the rejection code preserved as `lastErrorCode`.
4. **Pre-marker orders were invisible.** The unmarked-candidate query filtered on the marker
   epoch, so an order created before `PAYMENT_ATTEMPT_MARKER_EPOCH` was never selected and
   never surfaced to an operator (it would have stayed `pending_payment` with stock held
   forever). The epoch decision now lives in the per-order claim, not the query.

## Gates run

| Gate                       | Command                                  | Result                                                                 |
| -------------------------- | ---------------------------------------- | ---------------------------------------------------------------------- |
| Typecheck                  | `npx tsc --noEmit`                       | PASS (0 errors)                                                        |
| Lint                       | `npm run lint`                           | PASS                                                                   |
| Component catalog          | `npm run catalog:check`                  | PASS (`[catalog] OK`)                                                  |
| Design system              | `npm run audit:design-system -- --error` | PASS (`newErrors=0`)                                                   |
| Theme CSS                  | `npm run theme:check`                    | PASS (74,539 bytes, current)                                           |
| Formatting (touched files) | `npx prettier --check <touched files>`   | PASS                                                                   |
| Unit                       | `npx vitest run tests/unit`              | PASS — **175 files / 2,135 tests**                                     |
| Integration                | `npx vitest run tests/integration`       | **85 files / 745 tests: 726 passed, 19 failed in 6 files** (see below) |

## Integration failures (not caused by this change)

`ai-deliverables.test.ts` (1), `ai-deliverables-cost-controls.test.ts` (2),
`deliverables.test.ts` (1), `storage.test.ts` (2), `catalog-import-upload.test.ts` (12),
`worker-route.test.ts` (its single S3 deliverable test). Every failure is the AWS SDK failing to parse an S3rver response
(`UnknownError` in `S3RestXmlProtocol.handleError`). The documented sandbox stub is running
(`bash scripts/sandbox/start-s3rver-stub.sh`, port 9002, bucket `commerce-deliverables`
created with `PUT`; `GET /` returns 200), and the same limitation was already recorded for
#288. **This batch changes no storage, deliverable or import-upload code** — `git diff --stat`
lists none of those modules. Mailpit-dependent suites (`booking-email`, `booking-reminders`,
`contact-helpdesk`, newsletter, welcome email) pass once
`node scripts/sandbox/mailpit-stub.cjs` is running, and are counted in the 682.

One intermediate run showed 21 failures. The two extra were not code: aborted earlier runs
had left `pending` booking fixture rows in the shared `commerce` database, and a leftover
hold for the same collaborator at the same slot made headless-api's reassign hit the
`0021` exclusion constraint. After deleting only those fixture leftovers (24 bookings, 19
cart items, 56 orders created during this session), two consecutive full runs produced the
identical 682/701 result above. The clean-up touched no seeded demo data.

## Code review follow-up (#353)

Both blocking findings were real, and one of them was also the cause of the first CI
failure on this PR: the settlement fixture left the sweep's replay to the live network, and
a real provider rejection of that replay released the order.

| Finding                                                                     | Disposition                                                                                                                                                                                                                                        |
| --------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Major — release can race a checkout retry that commits a dispatch marker    | **Fixed.** The release re-reads `orders.metadata` under the same lock that authorizes it and aborts as `superseded` if any marker now exists (marker-less path) or its `updatedAt` changed (all paths).                                            |
| Major — any non-retryable rejection of a replay treated as proof of absence | **Fixed.** `requestFingerprint` is written at dispatch and compared before a rejection counts; 401/403 reject the worker's current credentials, so they are `lookup_unavailable`; a marker without a fingerprint is never released on a rejection. |
| Minor — recovered redirect is not resumable from checkout                   | **Documented as a follow-up** in `docs/domains/payments.md`. Checkout stays key-idempotent by design; handing a buyer a possibly half-used session is a product decision.                                                                          |
| Minor — a create replay identifies a session without verifying its state    | **Fixed.** The replay is followed by a state lookup; `paid` becomes `paid_requires_settlement` + operator.                                                                                                                                         |
| Minor — a worker resuming after lease expiry can apply stale evidence       | **Fixed.** Claims carry a `claimId`; every write, including the release, is fenced on it.                                                                                                                                                          |
| Minor — the sixth claim consumes the final run with no durable flag         | **Fixed.** A spent run budget writes `requiresOperator`, and flagged records leave the batch. A 60-second wall-clock budget also bounds the pass.                                                                                                  |
| Question — Conekta `declined` mapped to `terminal_unpaid`                   | **Changed to `unknown`.** A declined charge attempt leaves the hosted order payable with another card, so it must never justify a release. Only `expired`/`canceled` are terminal.                                                                 |
| Question — pre-marker build rollback guard                                  | **Documented.** A pre-marker build is not an eligible rollback target while booking settlement is possible (already stated for the hold sweep in `docs/domains/booking.md`); the epoch check keeps such orders operator-only.                      |
| Question — cron route duration budget                                       | **Mitigated.** `PAYMENT_RECOVERY_BUDGET_MS` (60 s) stops the pass; the remaining candidates stay eligible for the next tick.                                                                                                                       |

## Second review (#353) follow-up

| Finding                                                                 | Disposition                                                                                                                                                                                                                                   |
| ----------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Any verification outcome other than `paid` ended recovery               | **Fixed.** Only `paid` (escalate), `terminal_unpaid` (quiet window) and a matching `open` session (`session_recovered`) change state; unavailable/unknown/mismatched goes to `lookup_unavailable` and the attempt keeps being swept.          |
| `limit` applied before the operator-flag exclusion starved the batch    | **Fixed.** Both candidate queries exclude `paymentRecovery.requiresOperator` in SQL, before `limit`; flagged oldest records no longer occupy the bounded batch.                                                                               |
| One rejected step aborted the rest of the cron maintenance run          | **Fixed.** Every step in `/api/jobs/process` runs through `runStep`; failures are logged and returned in `failures`, and booking expiry, deletion, retention and the queue drain still run.                                                   |
| A staff-cancelled sibling booking was not flagged at settlement         | **Fixed.** `hasUnfulfilledLinkedBooking` is `some(status !== confirmed && status !== completed)`, so a confirmed sibling can no longer mask a cancelled one.                                                                                  |
| Storefront cancellation allowed any non-customer role and edited carts  | **Fixed.** `assertBookingOwnership` grants owner, admin/owner and the **assigned** collaborator only (otherwise `not_found`), the cart line is edited only through the same guard, and cancelling an already-cancelled booking returns early. |
| Calendar-date marker epoch assumed marker coverage                      | **Fixed.** `PAYMENT_ATTEMPT_MARKER_EPOCH` is now read at runtime by `resolvePaymentAttemptMarkerEpoch()`; **unset means `null`**, so every marker-less order is surfaced to an operator instead of auto-released.                             |
| Checkout retry overwrote the original marker/fingerprint                | **Fixed.** Re-dispatching the same idempotency key carries `startedAt`, `requestFingerprint`, `successUrl`, `cancelUrl` forward; only a new key starts a new snapshot.                                                                        |
| Quiet-window clock survived an `unknown`/unavailable observation        | **Fixed.** Every non-terminal observation clears `firstTerminalObservedAt`, and an internal sweep error consumes its run instead of refunding it (minor finding).                                                                             |
| Webhook failure not scoped to the current attempt                       | **Fixed.** A failure event carrying a different session id than the attempt's `externalId` is recorded as `settlementConflict = failure_for_superseded_session` and cancels/releases nothing.                                                 |
| Minor — internal exception refunded the run with no operator handoff    | **Fixed.** The error path now charges the run, so a recurring fault reaches `requiresOperator` instead of repeating below the limit forever.                                                                                                  |
| Inline — `recovery.ts:259` lease vs. run budget                         | **Fixed.** The lease is checked before `runs >= maxRuns`; a live `claimId` is never cleared and its record is never declared exhausted.                                                                                                       |
| Inline — `payment-recovery.test.ts` `afterAll` left the fetch guard off | **Fixed.** Settings restore runs in `try`, and `finally` restores env then re-installs the guard.                                                                                                                                             |

## Third review (#353) follow-up

| Finding                                                                   | Disposition                                                                                                                                                                                                    |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `options.markerEpoch ?? …` discarded an explicit `null`                   | **Fixed.** Only `undefined` falls back to `resolvePaymentAttemptMarkerEpoch()`; `markerEpoch: null` is preserved, so a targeted run can refuse to release marker-less orders even with the variable set.       |
| A rejected result still ended the sweep before later orders were examined | **Fixed.** Each candidate is processed inside its own guard; a throw is logged and counted as `maintenance.paymentRecoveries.failed`, the pass continues, and that record's claim/run budget bounds its retry. |
| Docs: cancellation idempotence claimed for `completed` too                | **Fixed.** Only `cancelled` is a no-op; `completed` is refused for customers (`cancel_status`) and allowed for `admin`/`owner` — the state machine's actual behaviour.                                         |
| Docs: cart-line removal did not say staff may remove it                   | **Fixed.** `mayEditCart` is owner **or** `admin`/`owner`, so an administrator removing an unordered linked hold removes the matching cart line; an assigned collaborator leaves the cart untouched.            |

## CI regression found and fixed (#353)

The second review's `afterAll` fix (restore settings in `try`, tear down in `finally`)
kept the fail-loud `fetch` guard armed after the file finished. Locally each integration
file runs in its own environment, so this was invisible; in CI the files share one, and
every later suite's storage call died with `Unexpected outbound request:
http://localhost:9002/commerce-deliverables` (run `49471274509`, 2m03s). The guard now
stays armed _during_ cleanup and the `finally` tears down both stubs instead of
re-installing it. Run `49471779851` is green (`Full System Verification` 5m07s).

## Merged with `main` (`471f73a`)

`main` advanced 18 commits (#297 alias ownership, #293 refund terminality, agent-workflow
docs) and touched two files this change rewrites. The merge (`471f73a`, not a rebase) keeps
both behaviours:

- `persistPaymentSession` returns `{ orderStatus }` (main) **and** accepts
  `idempotencyKey`/`tx` while writing the `paymentAttempt` marker (this change).
- The webhook chain keeps main's `refunded`-of-`pending_payment` terminal transition and
  this change's `paid_after_cancellation` conflict.
- Checkout writes the `session_created` marker and then reads the persisted order status,
  so a refund committing mid-flight still wins over handing off a live session.
- `booking/service.ts` exports both hold-release helpers: main's
  `releasePendingBookingHoldsForOrder` (refund path) and this change's
  `cancelPendingBookingHoldsForOrder` (cart-line removing, no-payment path).

Post-merge local gates: `tsc --noEmit` 0 errors, `npm run lint` clean, unit 175/2,135,
integration 726 passed / 19 known failures, CI run `49538527411` green
(`Full System Verification` 5m54s).

## Fourth review (#353) follow-up

| Finding                                                                | Disposition                                                                                                                                                                                                                                                                                                                  |
| ---------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A marker-less order with no provider binding was skipped forever       | **Fixed.** `claimAttempt` now writes `requiresOperator` for that shape, so it leaves the oldest-first candidate set instead of being re-scanned every pass.                                                                                                                                                                  |
| The batch-isolation test proved the wrong order                        | **Fixed.** The throwing order is created (and therefore selected) **first**, and the test asserts the healthy candidate's own persisted effect (its quiet window) plus `failed`, so the pass is proven to continue after the failure.                                                                                        |
| Replaying an arbitrarily old dispatch can create a _successor_ session | **Fixed.** `PAYMENT_RECOVERY_MAX_REPLAY_AGE_MS` (24 h) bounds replay: a `dispatching` attempt older than the provider's idempotency retention becomes `unknown_outcome` + operator flag, and no session is created. Stripe's pruning window is documented; Conekta's is recorded as unestablished (same conservative bound). |
| The quiet-window clock survived an internal exception                  | **Fixed.** The error path now clears `firstTerminalObservedAt` as well as consuming the run.                                                                                                                                                                                                                                 |
| A repeat cancellation re-sent `booking_cancelled`                      | **Fixed.** Dispatch is skipped when the booking was already `cancelled`; the test spies on `sendBookingEmail`.                                                                                                                                                                                                               |
| Docs: assigned-collaborator cancellation                               | **Fixed.** Documented that the assigned collaborator passes ownership and is then refused by the transition validator (`pending` hold), so neither the booking nor the cart changes.                                                                                                                                         |

## Fifth review (#353) follow-up

This round was documentation accuracy plus one real caller gap. The caller gap: the
settlement path only asked `hasUnfulfilledLinkedBooking` when _nothing_ could be
confirmed, so a confirmed sibling still masked a cancelled one — it now asks on every
settlement, proven by a two-hold regression in `booking-cancellation.test.ts`.

The documentation corrections (all verified against the code):

- `cancelBooking` is the writer for _direct_ cancellation only; terminal payment
  outcomes use the hold-release helpers inside the payment transaction, and the expiry
  sweep flips `status`/`updatedAt` directly. The lock order is a property of the direct
  path, not a universal deadlock guarantee.
- The `409 booking_payment_pending` refusal is a **customer** rule (`admin`/`owner` may
  cancel such a hold), and "abandon the payment" is not a release guarantee: ambiguous
  outcomes keep the hold until definitive evidence or an operator.
- `paid_after_cancellation` leaves the order `cancelled`; `paid_without_confirmable_booking`
  is recorded on a `paid` order. Operators look for them in opposite places.
- Audit reasons are listed as written: the expiry sweep leaves `cancelReason` null (it
  does not write `checkout_expired`), and the refund path writes `payment_refunded`.
- Key reuse is not a guaranteed replay: a missing fingerprint does not block the replay
  (only a mismatch does), and a buyer retry reuses the key without the sweep's 24 h age
  check.
- `PAYMENT_RECOVERY_BUDGET_MS` is a cutoff for _starting_ candidates, not a maximum
  sweep duration — a candidate claimed at second 59 still awaits its own timeouts.
- With an epoch set, a marker-less post-epoch order is released immediately as
  `released_no_request_sent` (no quiet window, no marker written).

## Known limits

- The quiet window, lease and run budget are exercised with injected clock values, not by
  waiting in real time. The wall-clock budget is exercised with `budgetMs: 0`.
- The release race is proven by re-reading under the lock plus the fenced `claimId`
  assertions; a genuinely concurrent checkout retry inside the same millisecond is not
  reproduced deterministically.
- Recovery dispatch is tested against stubbed `fetch`; provider idempotency-key behaviour is
  documented by the adapter contract, not proven by a live provider.
- `orders.metadata` is not indexed. Candidate selection is bounded by status + age + a batch
  of 10, never by a metadata predicate.
