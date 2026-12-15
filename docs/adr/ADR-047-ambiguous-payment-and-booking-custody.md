# ADR-047: Ambiguous payment attempts and booking-line custody

- **Status:** Proposed — implemented and CI-verified; owner acceptance pending
- **Date:** 2026-12-15
- **Issues:** #296 (PAY-SESSION), #292 (BOOK-CANCEL), #291 (BOOK-CUTOVER)
- **Related:** ADR-008 (cart and guest checkout), ADR-009 (order lifecycle), ADR-010 (payment provider abstraction), ADR-011 (inventory consistency), ADR-013 (background jobs), ADR-019 (evidence standards), ADR-029 (migration workflow), ADR-030 (documentation sync), ADR-031 (headless API contract), ADR-046 (localized API errors), #301/#280 (order-aware hold expiry)

## Context

Three gaps shared one root cause: **the system had no record of what it had already
asked the provider to do**, so every recovery decision was a guess.

1. **A lost reply.** Checkout created a provider session and stored it. If the process
   died, the HTTP call timed out, or the deploy restarted mid-request, the order stayed
   `pending_payment` with a live provider session, reserved stock and a held booking
   slot — and nothing distinguished "the request never left" from "the provider charged
   the customer". Retries risked a second session for the same order; a cleanup that
   assumed failure could release stock for a session that would later succeed.
2. **Cancellation raced payment.** Cancelling a booking while its order was awaiting
   payment freed a slot whose payment could still settle. Cancelling an unordered hold
   left its cart line behind, so the cart kept an unpayable line and the customer could
   not get out of the loop; deleting the booking row instead would have destroyed the
   only audit record.
3. **The cart-link cutover had no stated contract.** Migration `0028` added a nullable
   `bookings.cart_item_id` with no backfill. Lines written before it had no hold link,
   and nothing said what checkout should do with them or how a customer recovers. Issue
   #291 also referred to the migration as `0026`, which is the unrelated nullable legacy
   cart currency.

## Decision

### 1. An attempt marker is written before the network call, and it is not payment truth

`orders.metadata.paymentAttempt` carries `{status, provider, idempotencyKey,
externalId?, successUrl?, cancelUrl?, startedAt, updatedAt, lastErrorCode?}` with
statuses `dispatching` → `session_created` → `persisted`, plus the terminal
`not_sent` / `no_payment` / `settled`.

- `dispatching` is committed **before** the first network byte. If it cannot be
  committed, the request is not sent (`already_settled`, or `payment_pending`).
- Every writer locks the order row first (`order → cart → booking`), so the marker and
  the order status can never disagree inside one transaction.
- The marker is bookkeeping. Whether money moved is decided by the provider and the
  `payments` row, never by the marker.
- No new table and no migration: this is metadata on a row that is already locked by
  the flows that need it.

### 2. `dispatched` is a proof, not a guess

`PaymentProviderError.dispatched === false` is reserved for failures that provably
happened before `fetch`: request-shape validation, a blank idempotency key, a missing
required return URL. Transport errors, timeouts, 5xx responses and malformed 2xx bodies
stay `true` — a request may have been received. Only `unknown_outcome` keeps an order
pending; only a provably-never-sent request skips provider reconciliation.

### 3. Recovery replays byte-identically, then waits for definitive evidence

`reconcilePendingPaymentAttempts` runs first in `POST /api/jobs/process`:

- `dispatching` → replay with the marker's **original** idempotency key, `successUrl`,
  `cancelUrl` and item snapshot, so the provider either returns the same session or
  proves the original request never arrived. (Writers now carry those fields forward;
  a replay without them was a validation failure misclassified as "provider
  unavailable".)
- `session_created` → `retrievePaymentSession(externalId)`; the provider is asked, not
  assumed.
- A **paid** session is never released: it becomes `paid_requires_settlement` and an
  operator flag.
- `not_found` / `terminal_unpaid` release only after a 30-minute quiet window;
  a definitive replay rejection releases immediately.
- Unreachable provider or unconfigured provider is `lookup_unavailable`: operator flag
  after the run budget, never a release.
- A rejection only speaks for the request that was rejected. `requestFingerprint`
  (SHA-256 of the exact projection) is written with `dispatching`; a replay that would
  differ (an authorized rectification changed the customer name, say) is never released
  on a rejection. A 401/403 rejects the worker's _current_ credentials, not the earlier
  request, so it is `lookup_unavailable`. A marker from before the fingerprint existed
  proves nothing and is never released this way.
- Identification is not verification: a successful create replay is followed by a
  state lookup, and only proof ends recovery — `paid` becomes `paid_requires_settlement`,
  `terminal_unpaid` goes through the quiet window, an `open` session whose amount and
  currency match becomes `session_recovered`, and every other answer (unavailable,
  unknown, mismatched) keeps the attempt in the sweep.
- A quiet window counts _continuous_ terminal evidence: any non-terminal observation
  clears `firstTerminalObservedAt`. An internal sweep error consumes its run instead of
  refunding it, so a recurring fault cannot stay below the run budget forever.
- A replay has an age limit: the attempt's provider key only identifies the original
  request while the provider retains it (Stripe prunes after at least 24 h; Conekta's
  window is unestablished). Older attempts are surfaced to an operator, never replayed
  into a successor session that cannot prove anything about the original.
- A marker-less order with no provider binding is flagged for an operator by the claim
  itself, so it cannot sit at the head of the oldest-first batch forever.
- A repeat cancellation is an idempotent no-op _including its notification_: the
  `booking_cancelled` email is sent only by the call that actually transitions the row.
- A retry is not a new request: re-dispatching the same idempotency key keeps the first
  attempt's `startedAt`, `requestFingerprint` and hosted URLs, so the sweep never
  compares a replay against a snapshot the provider never received.
- A signed failure event proves the order, not the session. If the attempt records an
  `externalId` and the event carries another, the failure belongs to a superseded
  session: it is recorded as `settlementConflict = failure_for_superseded_session` and
  cancels nothing.
- Claims carry a `claimId`, and every write — including the release — is fenced on it.
  The release also re-reads the marker under the same lock that authorizes it, because a
  checkout retry can commit a new dispatch between the claim and the transaction: the
  absence of a marker is re-proven, never assumed.
- Claims are buyer-isolated (`FOR UPDATE` + a 2-minute lease) and bounded twice
  (5-minute minimum age, 6 runs, batch 10, and a 60-second wall-clock budget so the
  sweep cannot consume the cron route's remaining maintenance steps). A spent run
  budget becomes a durable `requiresOperator` flag that removes the record from the
  batch, so an interrupted final run cannot loop or silently drop out. Selection
  excludes flagged records _before_ the `limit` so they cannot starve newer payments,
  and a live lease outranks the run budget: a worker still deciding an attempt is never
  declared exhausted and its `claimId` is never cleared. Each maintenance step in
  `/api/jobs/process` is also isolated, so a rejection in one does not abort booking
  expiry, deletion, retention or the queue drain — and each candidate inside the
  payment batch is isolated too: one order's rejected result is logged and counted as
  `failed`, the pass continues, and that record's own claim/run budget bounds its retry.
- A missing marker is evidence only if markers are guaranteed to be written.
  `PAYMENT_ATTEMPT_MARKER_EPOCH` is an operational fact supplied once marker coverage
  is verified live (and never a release date); **unset means `null`**, and every
  marker-less order is then surfaced to an operator rather than auto-released. Only
  `undefined` falls back to the environment — an explicit `null` is a decision and is
  preserved.

### 4. Cancellation is fail-closed against a payable order, and keeps the audit row

`cancelBooking` is the single writer for _direct_ cancellations (customer, staff and the
collaborator assigned to the session), in the fixed lock order `order → cart → booking`:

- A booking linked to a `pending_payment` order is refused with `409
booking_payment_pending` and an actionable message; nothing changes. Freeing a slot
  whose payment may still settle is worse than a support conversation. This refusal is a
  **customer** rule: `admin`/`owner` (and `system`) may cancel such a hold deliberately,
  and the settlement path then records the divergence instead of re-confirming it.
- Two paths deliberately do not go through `cancelBooking`: the terminal payment
  outcomes call `releasePendingBookingHoldsForOrder` / `cancelPendingBookingHoldsForOrder`
  inside the payment transaction (already holding the order lock), and the 15-minute
  expiry sweep flips `status`/`updatedAt` directly. Their guarantees are the ones stated
  in `docs/domains/booking.md`; the lock order above is a property of the direct path
  only.
- An unordered hold that owns a cart line deletes **exactly that line** inside the
  status-flip transaction (the FK nulls, the cart revision bumps). Unrelated lines and
  the cart currency are untouched; a cart left empty stays an empty cart.
- The `bookings` row is never deleted. It stays as the cancelled audit record with
  `cancelledBy` and a stable `cancelReason`.
- Repeated cancellation is idempotent: same terminal state, no new revision.

### 5. Late settlement evidence is recorded, never acted on

A signed event proving funds after a release records
`orders.metadata.settlementConflict = { reason: "paid_after_cancellation" }` once, keeps
the `payments` row's money evidence, and logs an error. The order stays `cancelled`; the
hold is not re-confirmed and the slot is not re-reserved.

A different conflict covers the opposite order state: when a payment settles normally
(the order becomes `paid`) but **some** linked session could not be confirmed — one hold
was cancelled before payment landed, say, while its sibling confirmed — the same field
records `paid_without_confirmable_booking`. So operators should look for
`paid_after_cancellation` on cancelled orders and `paid_without_confirmable_booking` on
paid ones. Reconciliation is operator work in both cases.

### 6. The cart link is required at checkout, and never inferred

After `0028`, a booking-variant cart line is only payable together with the
`bookingNumber` of the hold it represents:

- The headless contract is reserve → add with `bookingNumber` → checkout. There is no
  variant-only booking line, because several holds for one variant can exist; the
  server never chooses one.
- Failures are fixed codes with one recovery: `booking_conflict` (no usable hold),
  `not_found` (unknown or foreign hold), `booking_cart_add_failed` (provisional hold was
  compensated, so re-reserve before retrying), `authentication_required`.
- Pre-`0028` lines have no link and **cannot** be recovered: matching by variant,
  timestamps or quantities would invent associations. Checkout refuses them with `409
booking_conflict` and changes nothing; the customer removes the line and repeats
  reserve → add → checkout. No backfill, no operator data patch, no drop of the columns
  on rollback.

## Consequences

- A lost reply is now a bounded, evidence-driven state instead of an unbounded leak:
  stock and a held slot are released only on provider-confirmed absence of payment, and
  a paid-but-unsettled session always reaches a human.
- Recovery can duplicate a provider session only if the provider ignores its own
  idempotency key; the replay uses the identical key and identical body.
- Two operator-visible states are new and must be watched:
  `requiresOperator` on the attempt/recovery bookkeeping and `settlementConflict` on the
  order. Neither blocks checkout, and neither is auto-cleared.
- Cancellation can now legitimately fail. Callers must present `409
booking_payment_pending` with its recovery (complete or abandon the payment), and the
  account UI must not retry it blindly.
- Pre-`0028` carts fail checkout once. That is the safe outcome and is documented for
  customers and agents rather than papered over with a backfill.
- The marker lives in `orders.metadata`, which is not indexed. Selection uses the order
  status plus age, bounded to a batch of 10 per run; no query depends on a metadata
  predicate being fast.
- Rollback: the add-only `0028` columns and the metadata keys are ignored by an older
  build. Do not run a pre-#296 build while a recovery sweep is deployed — that build
  cannot translate `booking_payment_pending` and would release holds it should keep.

## Evidence

- `tests/integration/payment-recovery.test.ts` (26) — marker before network call,
  replay with the original key (the test asserts the key, one lookup and the stored
  session; serialized bodies are not compared), heal-missing-row, unavailable lookup,
  quiet-window release with the booking hold, definitive rejection, marker-less
  pre/post epoch (and no-epoch), settlement race with a duplicate webhook, paid-session
  escalation, minimum-age gate, verification gating, quiet-window continuity,
  lease-before-budget, retry snapshot preservation, explicit-null epoch, replay-age
  bound, per-order batch isolation, marker hygiene.
- `tests/integration/booking-cancellation.test.ts` (9) — single-line removal, payable
  refusal, terminal cancellation, settlement confirmation, mixed-session settlement
  (one confirmed sibling, one cancelled → operator flag), late success, definitive
  failure, ownership isolation, and staff/assigned-collaborator authority (a
  non-customer role is not authority; staff does not edit the customer's cart).
- `tests/integration/booking-cart-cutover.test.ts` (3) and the `#291` case in
  `tests/integration/headless-api.test.ts` — unlinked legacy line, linked line, and the
  documented reserve-then-add codes over HTTP.
- `tests/unit/worker-route-step-isolation.test.ts` (3) — one failing maintenance step
  does not abort the others, and `failures` reports each one.
- `reports/gh-296/VERIFICATION.md`, `reports/gh-292/VERIFICATION.md`,
  `reports/gh-291/VERIFICATION.md`.
