# #296 — ambiguous payment sessions (PAY-SESSION)

Date: 2026-12-15. Branch: `arena/9039f3f2-com`.
Tested revision: working-tree changes on `b383f9b4ebfb4767b5958f7dbe94e7ce5b377221`.
Node 22.22.3, npm 10.9.8. No commit/push and no real provider charge was made.

**Implementation: Implemented. AC-01…AC-05 regression evidence: Verified (local, real PostgreSQL).**
**Code review (#353) follow-up: 2 major + 3 minor findings fixed, 2 documented as follow-ups.**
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

`tests/integration/payment-recovery.test.ts` — 17 tests, real PostgreSQL, real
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

`npx vitest run tests/integration/payment-recovery.test.ts` → **17 passed (17)**, exit 0.
Every test installs a fail-loud `fetch` guard, so no fixture can reach a real provider
even on a runner that holds live credentials.
Combined with the #292/#291 files and the headless journey:
`npx vitest run tests/integration/{payment-recovery,booking-cancellation,booking-cart-cutover,headless-api}.test.ts`
→ **35 passed (35) / 4 files**, exit 0.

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
| Unit                       | `npx vitest run tests/unit`              | PASS — **172 files / 2,115 tests**                                     |
| Integration                | `npx vitest run tests/integration`       | **85 files / 701 tests: 680 passed, 21 failed in 6 files** (see below) |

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
