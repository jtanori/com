# Domain: Payments & Webhook Ledger

Sources: `modules/{orders,checkout}/service.ts`, `modules/payments/{stripe,conekta,service,checkout,types}.ts`,
`app/actions/commerce.ts`,
`app/api/webhooks/{stripe,conekta}/route.ts`, `processed_webhook_events`, `payments` tables.

Payment-triggered emails use the shared email service: production selects Resend and local/CI uses Mailpit. See [EMAIL-PROVIDERS](../guides/EMAIL-PROVIDERS.md) for selection and fail-closed configuration.

## What is implemented

- HMAC-SHA256 signature generation/verification for Stripe and Conekta over the raw body, verified
  **before** parsing. The verification secret is resolved through one fail-closed policy shared with
  the release preflight and env promotion (see [Webhook verification material](#webhook-verification-material-fail-closed)):
  in deployed environments missing, blank or development-only material refuses verification instead
  of accepting a public development default (FE-SETTLE AC-01). Conekta resolves
  `CONEKTA_WEBHOOK_SECRET` first with `CONEKTA_SECRET_KEY` as a legacy fallback (ISS-122).
- Replay protection: each `(provider, event_id)` is recorded once in `processed_webhook_events`;
  duplicates are ignored. Only fully validated events enter the ledger, so a rejected event can be
  corrected and resent without being hidden by an idempotency record.
- Settlement requires verified positive payment evidence (see
  [Settlement classification](#inbound-event-settlement-classification)): a completed hosted session
  alone never marks an order `paid` (FE-SETTLE AC-03).
- On verified settlement: order status update, `payments` row update, inventory commit, linked
  booking confirmation and order confirmation dispatch — exactly once, even under duplicate,
  reordered or concurrent deliveries (FE-SETTLE AC-04).
- A definitive, non-retryable failure cancels a pending order and releases its reservation. A retryable Stripe decline is recorded without cancelling; delayed failures cannot downgrade a success/refund.
- Checkout creates orders as `pending_payment`; webhooks are the source of truth and must match the immutable order amount/currency snapshot.
- Provider support is explicit: Stripe accepts USD and MXN; Conekta accepts MXN only. New checkout validates support against the currency profile locked with the order before inventory or order writes.
- A pending order is bound to one provider under its order lock before any remote session request. Retries keep that provider and provider idempotency key.
- Stripe `payment_intent.payment_failed` is validated using the attempted `amount` (not `amount_received`, which is normally zero for a decline) and is marked retryable. Successful PaymentIntents use the collected amount. Both paths must still match the order currency/amount snapshot.
- Purchase-time customizations (ISS-115): `PaymentOrderInput.items[].unitPriceInCents` comes from
  `order_items`, whose unit price is the variant base **plus server-computed option deltas**; the
  frozen per-item breakdown lives in `order_items.options_snapshot`. Providers never see raw
  client customization input.

## Address validation before payment (#275 HIGH-09)

After explicit consent, both checkout transports require an assigned ISO 3166-1
alpha-2 country for shipping and each supplied billing address. `CheckoutCountrySchema`
trims, checks for two ASCII letters **before** uppercasing, then requires an
assignment. It neither truncates `MEX` to `ME` nor treats a locale, currency or
example as a destination. Omitted billing uses validated shipping. The 249-code
snapshot in `modules/orders/types.ts` is not a merchant shipping policy. To update
it, review the assignment changes and recompute the independent acceptance-set
hash in `tests/unit/checkout-country.test.ts` from the cited source.

Invalid countries stop before cart resolution, order lookup, stock reservation,
provider selection or session creation, including on replay. On correction,
normal checkout rules apply. The web form retains editable fields in memory;
its error result contains only the field name. See the
[API error contract](../guides/HEADLESS-API.md#checkout).

## Retired variants before a new hold (#275 HIGH-06)

A fresh attempt, including a retry after cancellation, uses the
[transactional reservation check](catalog-inventory.md#concurrency-safe-reservations).
A retired variant rejects the whole basket before any stock transfer, order
insert or session creation. Provider configuration may already have been read;
no charge or compensating cancellation is needed. The API returns
`409 variant_inactive` with `error.details.variantId`, **not** `payment_pending`.
The web action returns `{ fieldError: "variant", sku }` without writing an order
proof. Keep the cart intact until the shopper chooses which lines to remove.

The drawer and full cart use current cart data, not the payment amount. For a
fresh, active basket the web receipt quotes standard shipping when the matching
policy is configured.
Neither a threshold message nor successful [booking attachment](booking.md#reservation-and-lifecycle)
reserves inventory. For a matching reusable order the drawer, cart and
checkout omit a fresh shipping quote. The stored attempt and provider govern
payment even after a policy change or retirement.

This check does not retroactively validate a saved order against today's
catalog. An existing key reuses the original order; settled replay still needs
valid input and the matching attempt. Commit and release of a prior reservation
remain possible. Both visit held inventory in ascending variant UUID order,
including orders with customized sibling lines. See [retry semantics](#retry-semantics).

## Public checkout identity (#275 HIGH-04)

There is no web provider picker. The server accepts a recognized preference;
new attempts use `selectConfiguredProvider` with the actual currency and
configured providers, Stripe before Conekta by default. A preference cannot
force an unavailable or incompatible adapter. Whitespace-only keys do not count.
Do not switch providers after a failure on a bound order.

`getShoppingInfo` shares the per-render profile read with the shell. It shows
at most the default provider's name, only with a matching shipping policy and
a compatible adapter for that currency. The current locale's legal bundle
must be **live** and pass every readiness check. Demo mode can permit test
checkout with drafts, but does not authorize advertising an integration or
presenting drafts as reviewed policies. No qualifying provider means **null**,
not a Stripe badge. The [integration regression](../../tests/integration/storefront-facts.test.tsx)
compares this name with the actual web action and serialized endpoint. It does
not establish account capabilities, payment methods or settlement.

## Outbound payment sessions

Success points to the canonical order path with `?placed=1`; cancel (Stripe)
or failure (Conekta) points to the canonical checkout. `localePath` uses the
requested language when enabled and the store's only language otherwise.
Neither a URL nor `placed=1` proves payment or ownership. The disposable
`locale-payment-urls.test.ts` checks both serializers at the HTTP boundary,
not settlement, amount parity or provider acceptance.

Adapters expose `createPaymentSession(order, idempotencyKey)` using native `fetch` (no provider SDKs).
The input is a database-independent projection, `PaymentOrderInput`:

| Field           | Type                            | Notes                                                                       |
| --------------- | ------------------------------- | --------------------------------------------------------------------------- |
| `id`            | `string`                        | Internal order id; sent as provider metadata.                               |
| `orderNumber`   | `string`                        | Human-readable order number; sent as provider metadata.                     |
| `totalInCents`  | `number`                        | Integer minor units.                                                        |
| `currency`      | `string`                        | ISO 4217 code.                                                              |
| `customerEmail` | `string \| null` (optional)     | Stripe `customer_email`; Conekta `customer_info.email`.                     |
| `customerName`  | `string \| null` (optional)     | Conekta `customer_info.name`; defaults to `Customer`.                       |
| `items`         | `PaymentOrderItem[]` (optional) | `{ title, unitPriceInCents, quantity }`; maps to Stripe/Conekta line items. |
| `successUrl`    | `string` (optional)             | Provider-hosted return URL; required by Stripe.                             |
| `cancelUrl`     | `string` (optional)             | Provider-hosted cancel/failure URL; required by Stripe.                     |

Checkout sends effective item prices plus **one** line each for positive saved shipping
and tax. Their sum must match the immutable total. Above Stripe's 100-line limit, merchandise
is compacted while fees remain explicit. Do not recalculate from the current catalog, infer
currency from the locale or add shipping again. The [pre-integration comparison](../planning/GH-275-ACCEPTANCE-REVIEW.md#payment-totals)
is historical, not verification of a live payment.

The **adapter** result is a discriminated union, not the public checkout response:

- `{ status: "created", provider, externalId, clientSecret, redirectUrl, amountInCents, currency, providerStatus, raw }`
- `{ status: "not_configured", provider }`

Provider-specific semantics:

| Provider | Session API                                 | `externalId`          | `clientSecret` | `redirectUrl`                        |
| -------- | ------------------------------------------- | --------------------- | -------------- | ------------------------------------ |
| Stripe   | Checkout Sessions (`/v1/checkout/sessions`) | Session id (`cs_...`) | `null`         | Hosted Checkout URL                  |
| Conekta  | Orders (`/orders`) with hosted checkout     | Order id (`ord_...`)  | `null`         | Hosted checkout URL (`checkout.url`) |

**Currency support:** Stripe supports `USD` and `MXN`; Conekta supports `MXN` only. Provider
compatibility is checked against the profile currency inside the order transaction, before stock
reservation or order insertion. Session responses must include explicit amount and currency matching
the immutable order snapshot; the system never fills missing values from the local order.

Both adapters require a non-empty idempotency key. A blank key throws a `PaymentProviderError` with
code `invalid_idempotency_key` before any network call. Both enforce a 30-second request timeout.

Checkout uses two different keys:

- **Order attempt key**: `checkout_<sha256(cartId + sorted cart item ids + quantities)>`. It identifies
  one checkout attempt. A cancelled attempt is not replayed forever: the next retry creates a fresh
  order keyed `checkout_<hash>_r_<cancelledOrderId>`. Attempts with the same
  base key and cancelled order ID derive the same key. The UNIQUE constraint
  prevents duplicate rows for that key, not for two different cart snapshots.
- **Provider idempotency key**: `checkout_<orderId>`, scoped per order.
  Any further request for that pending order sends the same key. A fresh order gets a
  fresh key. A pending order keeps the same provider; the key alone would not
  deduplicate requests sent to different providers.

## Consuming a checkout snapshot (#290)

Web and API checkout use `clearCart: false`. On a new order the service
assigns its ID to the locked cart lines (`checkout_order_id`, expand 0034)
in the same transaction as the reservation. Changing the quantity preserves
the UUID and the claim. A different basket that still includes a line claimed
by a non-cancelled order returns `409 checkout_reconciliation_required` before
a second reservation or provider call. Stop and check the earlier order; do
not reconstruct a new basket as a workaround. An exact retry still requires
the original buyer. A cancelled claim can be replaced. These claims do not
expire with the dispatch lease.

A saved redirect, a new persisted session and a verified settled replay all
use `clearCheckoutSnapshot`, including when a webhook wins during binding.
It reacquires the store profile and cart locks, **not** across provider HTTP.
In one transaction:

1. Delete matching original UUIDs **in that cart and claimed by that order**,
   returning their current quantities and selections. A missing or reassigned
   line is a no-op, even if another line has identical options.
2. For each match, keep `max(current − purchased, 0)` units. Insert any
   positive remainder with its original variant, selections and creation time
   but a **new UUID**. Buying one and increasing to two leaves one. Reducing
   two to one before the reply leaves none, not a negative quantity.
3. Repeated cleanup cannot match the increment or mistake it for the old
   attempt. A later SKU, option sibling, replacement or unrelated booking
   keeps its own identity. Removing a purchased booking line does not remove
   its [order links](booking.md#reservation-and-lifecycle).

A new remainder is unclaimed. An unconfigured attempt, a decline or an
unknown provider reply does not consume the cart. A cleanup rollback leaves
the prior lines and claims intact and reports `payment_pending`; a changed,
overlapping basket needs reconciliation, not a new order. See [retry semantics](#retry-semantics)
and [legacy order recovery](../guides/DATABASE-MIGRATIONS.md#checkout-line-claims-0034). The
separate internal `clearCart: true` path still clears in the order transaction
and rolls back with it. Explicit shopper clearing is independent of both.

A 2xx status alone is not success: malformed JSON, JSON `null`, arrays/primitives,
missing required fields, and amount/currency mismatches are retryable
`invalid_response` failures. The web action throws typed `payment_pending`; the
headless endpoint returns `409 payment_pending`. Neither redirects, persists an
unverified payment, cancels the order, nor clears the cart. Retry with the original
order/provider key; a definitive rejection remains `402 payment_failed` and
releases the pending order's reservation.

Regression evidence is separated by fidelity: `payments-ambiguity.test.ts` compares
real saved orders, serialized HTTP requests and saved payments across the 12
Stripe USD/MXN and Conekta MXN threshold/rounding cases. Replies are synthetic;
this does not prove provider acceptance. `payments-checkout.test.ts` and
`webhooks.test.ts` separately exercise signed-event settlement and late session
persistence under the existing order lock.

## Payment attempt marker and recovery sweep (#296)

A process that loses its reply — a restart, a timeout, a deploy mid-request — cannot
tell whether the provider ever received the request. Two failures follow from that
silence, and the marker exists to close both: an order that stays `pending_payment`
forever holding stock and a booking slot, and a retry that creates a _second_ provider
session for the same order.

The marker is `orders.metadata.paymentAttempt`, written by
`src/modules/payments/attempts.ts`. It is recovery bookkeeping, **never** a source of
payment truth — the provider and the `payments` row decide what happened.

| Status            | Written when                                                                               |
| ----------------- | ------------------------------------------------------------------------------------------ |
| `dispatching`     | Committed **before** the first network byte. If it cannot be committed, nothing is sent.   |
| `session_created` | The provider answered and a session id exists locally.                                     |
| `persisted`       | The session row is stored; the normal path ends here.                                      |
| `not_sent`        | The request provably never left the process (`PaymentProviderError.dispatched === false`). |
| `no_payment`      | Definitive: no funds were collected; the order may be released.                            |
| `settled`         | A signed event already settled the order. The sweep never touches it.                      |

`dispatched` is only `false` for provably pre-`fetch` failures: request-shape
validation, a blank idempotency key, a missing required return URL. Transport errors,
timeouts, 5xx responses and malformed 2xx bodies stay `true`, because a request may
have been received.

`reconcilePendingPaymentAttempts` runs first in `POST /api/jobs/process` and reports
`maintenance.paymentRecoveries`. Budgets: 5-minute minimum age, 2-minute lease — a
claim is buyer-isolated with `SELECT … FOR UPDATE` plus a lease so two processes never
work the same order — 30-minute quiet window, 6 runs, batch 10. Outcomes:

| Marker on entry   | Evidence gathered                                                                             | Outcome                                                                   |
| ----------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| `dispatching`     | Replayed with the **same** idempotency key, `successUrl`/`cancelUrl` and `requestFingerprint` | session stored, then verified (below), or `replay_rejected`               |
| `session_created` | `retrievePaymentSession(externalId)`                                                          | see the next rows                                                         |
| any               | provider says `paid`                                                                          | `paid_requires_settlement` + operator flag; **never** released            |
| any               | lookup `not_found` / `terminal_unpaid`                                                        | `awaiting_quiet_window` → released after 30 quiet minutes                 |
| any               | provider not configured, transport error                                                      | `lookup_unavailable`; operator flag after the run budget, never a release |
| any               | definitive rejection of an **identical** replay                                               | released immediately                                                      |
| any               | replay would not be identical (`requestFingerprint` mismatch, or a marker that predates it)   | `unknown_outcome` + operator flag, never a release                        |
| any               | rejection of the worker's _credentials_ (401/403)                                             | `lookup_unavailable`, never a release                                     |
| any               | order, marker, or lease changed mid-flight                                                    | `superseded`, nothing written                                             |

**A rejection only speaks for the request that was rejected.** Three things make a
replay rejection useless as evidence, and each of them stops a release:

1. `requestFingerprint` (SHA-256 of the exact projection: order id, totals, currency,
   customer email/name, line items, hosted URLs) is written with the `dispatching`
   marker. If a replay would send anything different — an authorized rectification
   changed the shipping name, for example — a rejection of that replay says nothing
   about the first dispatch, so the order goes to an operator instead.
2. A 401/403 rejects the credentials the worker uses _now_; the original request may
   have been accepted with credentials that were valid then.
3. A marker written before the fingerprint existed cannot prove equivalence, so it is
   never released on a replay rejection. It is still _replayed_ (that is how a lost reply
   is healed); only a **mismatched** fingerprint blocks the create. Key reuse therefore
   means "same request as far as we can prove", not "guaranteed replay": a buyer retry
   reuses the per-order key without the sweep's age check, so past the provider's
   idempotency retention a reuse can create a new session rather than replay the old one.

**A replay has an age limit.** Identifying the original request depends on the provider
still remembering the idempotency key. Stripe documents pruning those keys after at least
24 hours, after which the same key and body create a _new_ session — and verifying that
successor says nothing about whether the original was paid. An attempt older than
`PAYMENT_RECOVERY_MAX_REPLAY_AGE_MS` (24 h; Conekta's retention window has not been
established, so the same bound is applied conservatively) is therefore never replayed: it
ends as `unknown_outcome` with an operator flag, and no session is created on the buyer's
behalf.

**Identification is not verification.** A successful create replay proves a session
exists, not that it is still payable. The sweep therefore looks the recovered session
up, and only three answers change anything:

| Verification answer                   | Outcome                                                                      |
| ------------------------------------- | ---------------------------------------------------------------------------- |
| `paid`                                | `paid_requires_settlement` + operator flag; **never** released or settled    |
| `terminal_unpaid` (expired/cancelled) | `awaiting_quiet_window` — the same 30 quiet minutes as any terminal evidence |
| `open`, amount and currency matching  | `session_recovered`: the session is stored and the buyer can be sent to it   |

Anything else — unavailable, unknown, or an "open" session whose amount/currency do
not match this order — keeps the attempt in the sweep (`lookup_unavailable`) instead of
ending recovery on a guess. Recovery ends only on proof.

**Every write is fenced by the claim.** Claims carry a `claimId`; a worker that resumes
after its lease expired finds a different (or cleared) id and discards its result
instead of applying stale provider evidence or clearing a successor's lease. The
release itself re-reads the marker under the same lock that authorizes it, because a
checkout retry can commit a new dispatch between the claim and the transaction — the
absence of a marker is re-proven, never assumed.

**Marker-less orders never occupy the batch forever.** An order that has no marker _and_
no provider binding can be neither verified nor released, so the claim itself hands it to
an operator (`requiresOperator`) instead of skipping it every pass while it stays first in
the oldest-first batch.

**A quiet window must be continuous.** `firstTerminalObservedAt` is cleared by any
non-terminal observation (unavailable, unknown, not configured, or an exception raised
while reconciling the attempt), so the 30 minutes
always count _consecutive_ terminal evidence rather than surviving an outage that could
be hiding a payment. An internal sweep error consumes its run instead of refunding it,
so a recurring fault cannot stay below the run budget forever without an operator
handoff.

**One order cannot stop the batch.** Each candidate is processed inside its own
guard: an error raised while reconciling one order (a provider identifier already bound
to a different order, for example) is logged, counted in `maintenance.paymentRecoveries`
as `failed`, and the pass continues with the next candidate. The failing record keeps
its claim, so a later pass retries it and the run budget eventually hands it to an
operator — the alternative, aborting the sweep, delays every unrelated reservation.

**Bounded, twice.** A pass claims at most 10 orders and stops _starting_ new candidates
after a 60-second wall-clock budget (`PAYMENT_RECOVERY_BUDGET_MS`), because
`/api/jobs/process` still has to run booking maintenance, deletion and retention. The
budget is a start cutoff, not a maximum duration: a candidate claimed at second 59 can
still await its create and its verification lookup, each with its own timeout, so size
the worker against that worst case rather than against 60 s. Unclaimed orders stay eligible for
the next pass. When the run budget is spent without a terminal outcome, the record gets
a durable `requiresOperator` flag and leaves the batch entirely — a final interrupted
run cannot loop forever or silently drop out of the sweep. Selection excludes
already-flagged records _before_ the `limit`, so a set of oldest flagged orders cannot
starve newer payments out of the batch, and the lease is honoured before the run budget:
a live `claimId` is never cleared and its record is never declared exhausted while a
worker is still deciding it. Every maintenance step in `POST /api/jobs/process`
(payment recovery, booking expiry, reminders, deletion, retention, queue drain) is
isolated: a rejection in one is reported in `failures` and logged, and the others still
run.

**A retry is not a new request.** A checkout retry of the same order re-dispatches the
same per-order idempotency key, so the provider replays its original answer. The
`dispatching` marker consequently keeps the first attempt's `startedAt`,
`requestFingerprint`, `successUrl` and `cancelUrl` instead of overwriting them with
whatever the retry happens to build today; only a new idempotency key starts a new
snapshot. Likewise, a signed failure event proves the order, not the session: when the
attempt records an `externalId` and the event carries a different one, the failure is
an older session's and settles nothing — it is recorded as
`settlementConflict.reason = "failure_for_superseded_session"` and the order stays
payable on its successor session.

Conekta's `declined` order state is deliberately **not** terminal: a declined charge
attempt leaves the hosted order payable with another card, so it maps to `unknown` and
can never justify a release. Only `expired` and `canceled` are terminal there.

Known follow-up (not in this change): a session the sweep recovered is stored, but
checkout still resumes a `pending_payment` order through the same provider key rather
than handing the buyer the stored redirect directly. That keeps checkout key-idempotent
and is a product decision about resuming a possibly half-used session, not a correctness
gap in recovery.

Recovery bookkeeping lives in `orders.metadata.paymentRecovery`
(`runs`, `claimedAt`, `claimId`, `firstTerminalObservedAt`, `lastRunAt`, `outcome`,
`requiresOperator`). A release always cancels the pending order, releases stock,
cancels the linked booking hold through the same guarded path as the expiry sweep, and
writes the marker `no_payment` — all in one transaction under the order → cart →
booking lock order.

**A missing marker is evidence only if something guarantees markers get written.**
`PAYMENT_ATTEMPT_MARKER_EPOCH` is therefore an operational fact, not a release date: it
must be set (ISO-8601) only once every writer that can create a `pending_payment` order
records a dispatch marker, verified live, and every pre-marker order has had time to
reach a terminal state. **When the variable is unset the epoch is `null`** and every
marker-less order is surfaced to an operator (`requires_operator`), never
auto-released. An explicit `markerEpoch: null` on a targeted run wins over the
environment default, and the lease/quiet-window/run-budget values remain separately
overridable — a calendar constant would silently release orders created by a
pre-marker release that is still serving checkout. With the epoch set, an order created
after it and carrying no marker provably never sent a request, so it is the one release
that does **not** wait for the quiet window: the first pass cancels it, releases stock
and the hold, and records `released_no_request_sent`. (`markPaymentAttemptTerminal` is a
no-op there — an order with no marker gets no marker written into it.)

A settlement event that arrives after a release is recorded once as
`orders.metadata.settlementConflict = { reason: "paid_after_cancellation" }` with an
error log; the order stays `cancelled`, the `payments` row keeps the money evidence,
and nothing is re-confirmed or re-reserved. A paid order whose booking can no longer
be confirmed is recorded as `paid_without_confirmable_booking`. Both are operator
work, never automatic repairs.

## Webhook verification material (fail closed)

FE-SETTLE AC-01. The verification secret is resolved per request by
`src/modules/payments/webhook-verification.ts`, the single source of truth used by the adapters, the
release preflight (`scripts/check-env-contract.ts`) and env promotion (`scripts/deploy/push-env.ts`).
Resolution order per provider:

| Precedence   | Stripe                                               | Conekta                                                              |
| ------------ | ---------------------------------------------------- | -------------------------------------------------------------------- |
| 1 (explicit) | call-site `secret` argument (isolated fixtures)      | same                                                                 |
| 2            | `STRIPE_WEBHOOK_SECRET`                              | `CONEKTA_WEBHOOK_SECRET`, then legacy `CONEKTA_SECRET_KEY` (ISS-122) |
| 3            | development default (non-deployed environments only) | same                                                                 |

Rules:

- **Deployed environments (`NODE_ENV=production`)** fail closed on missing, blank or
  development-only material: verification refuses and the event is rejected with
  `WebhookValidationError` (HTTP 400). This applies whether or not the provider is otherwise
  enabled — an unconfigured provider's inbound route must not become a forgery path. A
  development-only secret passed explicitly is refused too.
- **Development-only secrets** (`STRIPE_WEBHOOK_DEV_SECRETS`, `CONEKTA_WEBHOOK_DEV_SECRETS`:
  the dev/CI fixture values) are public constants; anyone can compute a valid signature with them.
  They exist only so a fresh clone, CI hermetic tests and isolated signed-event fixtures work
  without real credentials.
- **Outside deployed environments** a missing/blank resolution falls back to the development
  default and development-only values verify as-is, keeping local fixtures and CI hermetic.
- **Explicit fixtures:** tests may pass the verification secret directly. An explicit
  non-development secret works in every environment; the adapters and routes never pass one at
  runtime.

Conekta legacy precedence (ISS-122) is preserved. **Safe migration:** provision
`CONEKTA_WEBHOOK_SECRET` first (it takes precedence at runtime, in the release checks and in
promotion), confirm webhooks still verify, then retire the legacy `CONEKTA_SECRET_KEY` value that
doubles as a webhook secret. Environment documentation for these variables is coordinated with
ISS-235.

The release preflight (block on missing/dev-default webhook secrets when the provider is enabled,
`skip` when unconfigured) is a **release gate, not the runtime control**: it cannot see a value
changed after release, so the adapters enforce the same policy on every inbound request. The
preflight asks the same pure resolver with `NODE_ENV=production`, so the gate and the runtime cannot
disagree.

## Inbound event settlement classification

FE-SETTLE AC-02/AC-03. Each supported event type is classified by explicit evidence
(`classifyStripeEvent` / `classifyConektaEvent`). Required monetary fields are validated as safe
integers and the currency as an explicit code — nothing is ever inferred from the local order or
another event type. Missing, malformed, contradictory or unknown evidence raises
`WebhookValidationError` **before any state change**, so it can neither settle an order nor suppress
a later valid event; deduplication is preserved (only validated events enter
`processed_webhook_events`).

Stripe:

| Event type                                 | Required evidence                                               | Verdict                                                                                                                                                                                      |
| ------------------------------------------ | --------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `payment_intent.succeeded`                 | positive collected funds (`amount_received`, fallback `amount`) | `succeeded` (settlement)                                                                                                                                                                     |
| `payment_intent.payment_failed`            | attempted `amount`                                              | `failed`, retryable                                                                                                                                                                          |
| `charge.failed`                            | attempted `amount`                                              | `failed`, retryable                                                                                                                                                                          |
| `charge.refunded`                          | `amount` + `amount_refunded`, consistent with `refunded` flag   | full → `refunded` (terminal); partial → non-settling (`pending`; keeps an existing settled status)                                                                                           |
| `checkout.session.completed`               | `payment_status` + `amount_total`                               | `paid` (positive funds) → `succeeded`; `unpaid` → `pending` awaiting async settlement; `no_payment_required` → `succeeded` **only** for `amount_total: 0`; missing/unknown status → rejected |
| `checkout.session.async_payment_succeeded` | `payment_status: "paid"` + positive `amount_total`              | `succeeded` (settlement)                                                                                                                                                                     |
| `checkout.session.async_payment_failed`    | `amount_total`                                                  | `failed`, definitive                                                                                                                                                                         |
| `checkout.session.expired`                 | `amount_total`                                                  | `failed`, definitive                                                                                                                                                                         |
| anything else (unsupported)                | —                                                               | `pending` at most; never settles                                                                                                                                                             |

Contradictory combinations are rejected: `paid` with zero funds, `no_payment_required` with funds,
async success without `paid`, `amount_refunded` outside `[0, amount]`, or a `refunded` flag that
disagrees with the amounts.

**No-payment-required policy:** a zero-total order needs no funds. `checkout.session.completed`
with `payment_status: "no_payment_required"` settles only when `amount_total` is `0`, and the
service still reconciles it against a matching zero-total order snapshot. A positive-amount
session can never claim `no_payment_required`.

Conekta: `order.paid` / `charge.paid` are the positive controls (`succeeded`, explicit positive
funds required); `order.canceled` / `order.expired` are definitive failures; everything else is
`pending` at most. A `paid` claim with zero funds is contradictory and rejected.

Order-level effects (mark `paid`, commit inventory, confirm linked bookings, dispatch the order
confirmation) run only on the verified `succeeded` transition of a `pending_payment` order, in the
same transaction as the event-ledger insert, and only once. A payment row that reached a terminal
negative state (`refunded`) can never settle its order, even if a valid success event arrives later.
A return URL or browser result is never treated as proof of payment.

**Full refund of a pending order is terminal (`refunded`)** (PAY-TERM-AC-01, #293). A verified full
refund (`charge.refunded` classified as `refunded`) against a `pending_payment` order moves the order
to `refunded`, releases its stock reservation back to available inventory, and cancels its pending
linked booking holds (`cancelledBy: "system"`, `cancelReason: "payment_refunded"`) in the same
transaction as the event-ledger insert. The order is never marked `paid`, never fulfils, and never
confirms a booking. A full refund against an already-settled (`paid`) order updates the payment rows
to `refunded` and leaves the settled order, committed stock, and confirmed bookings untouched —
refund handling for settled orders remains manual/operator work (#175). A later `succeeded` event for
an already-refunded payment is recorded in the ledger but cannot move the order, commit stock, or
confirm the cancelled booking; duplicate or repeated refund events stay idempotent (one release).

## Persistence contract

`payments.external_id` is UNIQUE globally, but this release does **not** enforce one payment row per
order: historical provider sessions and payment intents may already have separate rows. Checkout and
webhooks take the order lock, validate the provider and immutable amount/currency snapshot, then match
by the exact provider identifier or an explicit alias recorded in the provider session/signed event.
They never choose an unrelated row by order/provider alone. Stripe session `payment_intent` and
`latest_charge` identifiers can confirm aliases; linked historical rows are updated without deleting
them or rewriting their external IDs, amounts, or currencies. Conflicting snapshots and identifiers
owned by another order/provider are rejected. Because the current schema/service accepts valid
historical aliases, a one-row-per-order data migration is not part of this rollout.

Every supported provider identifier is an **ownership claim** (PAY-ALIAS-AC-01): not only
`payments.external_id` — which stays globally unique — but also the identifiers stored in
`payments.payload`: `externalId`, `providerSessionExternalId`,
`session.{id,payment_intent,latest_charge}`, `data.object.{id,payment_intent,latest_charge}`,
`latestWebhookEvent.data.object.{id,payment_intent,latest_charge}`, and the `externalPaymentAliases`
array. Primary `external_id` ownership is checked globally; payload-alias ownership is scoped to the
claiming provider, so a Stripe alias and a Conekta alias with the same text do not conflict. The
check runs under the order lock with a transaction-scoped advisory lock per (provider, identifier),
taken before any payment row lock in both session persistence and webhook processing, so two orders
racing to claim the same new alias serialize and exactly one succeeds (PAY-ALIAS-AC-02), and a
conflicting claim cannot deadlock a valid webhook. A conflicting session persistence raises `PaymentProviderError`
(`external_id_conflict`); a conflicting signed event raises `WebhookValidationError` (HTTP 400).
Neither error names the foreign identifier, and neither changes payment, order, inventory, booking,
or replay-ledger state. A same-order replay remains idempotent.

The checkout-created session is stored with `status = "pending"`; a later webhook updates the
matching row. A webhook that lands before session persistence wins its terminal status, and delayed
`pending`/`failed` events cannot downgrade a success or refund. `payments.payload` is the **only**
place `clientSecret` and `redirectUrl` live; it also retains provider status, raw session/webhook
bodies, and confirmed alias identifiers.

**Linked historical rows share one terminal status** (PAY-TERM-AC-03, #293). When explicit provider
aliases prove a historical session row and an intent/charge row describe the same payment (for
example, session persistence receives a session whose `payment_intent` matches an already-settled or
already-refunded row), the linked rows are reconciled to the payment's terminal status under the same
order lock instead of leaving the session row `pending`. Both rows keep their own `external_id`,
`amount_in_cents`, and `currency` snapshot; only the status and payload are updated. A replayed link
writes a byte-identical payload and status. The linked set is expanded transitively through shared
explicit aliases, so a charge-only event still reconciles every row of the same payment; unrelated
attempts on the same order are never pulled in. A linked row's `failed` status is an attempt outcome,
not proof about the payment, so it is excluded when the reconciled status is computed — but that row
is still updated to `succeeded` or `refunded` when another linked row or the verified event supplies
that status.

## Checkout failure handling

### Unconfigured environments (AC-3)

When neither provider has credentials configured, checkout throws
`CheckoutPaymentError("payment_not_configured", provider)` before creating a new order or reserving
stock. The headless API maps this to HTTP `402 payment_not_configured`; the storefront keeps the cart
and renders the translated checkout error. No provider request is made and no test-provider fallback
exists. Once an eligible provider is configured, the buyer can retry the same cart as a new attempt.
If credentials exist but no configured provider supports the store currency, checkout returns
`provider_currency_unsupported` (HTTP `422`) instead. A requested provider is only a preference for
new attempts; a compatible configured provider may be selected instead.

A replayable pending order is different: it remains bound to its original provider. If that provider
is no longer configured, checkout returns the same `payment_not_configured` error without switching
providers or releasing the existing order's reservation. Restoring its configuration allows an
idempotent retry with the original provider key.

### Configured provider failures

After an order is reserved:

- Non-retryable provider errors (definitive 4xx other than `429`) cancel the order and release the
  inventory reservation in one transaction. The conditional update only cancels a `pending_payment`
  order, so a webhook that settled the order first wins. The cart stays intact for a retry.
- Ambiguous outcomes (`timeout`, `network_error`, `5xx`, `429`, malformed/incomplete 2xx responses,
  or a session amount/currency mismatch after the provider may have created it) keep the order
  `pending_payment` and keep the reservation. Retry the same order with the same provider idempotency
  key; do not create a new attempt or release stock until the outcome is reconciled.
- The shared `readSessionResponse` requires an object before either adapter
  reads its fields. An empty body, invalid JSON, JSON `null`, arrays and other
  non-objects are **not** declines. The adapters require a nonblank ID, safe
  integer amount, explicit currency and HTTPS redirect. `createPaymentSession`
  compares provider, amount and currency with the order. An invalid success
  response yields `409 payment_pending`, no new payment row and no redirect.
- Failure to persist also reports `payment_pending`. If persistence committed
  but cart cleanup rolled back, the order already has a payment. A same-buyer
  retry with the same cart can use `savedCheckoutRedirect` without another
  provider call. This requires a configured provider, consistent binding and an
  explicitly recorded hosted session. A webhook alone is not such a session.
  A pending order can also reuse a failed Stripe session row if its signed
  failure was a retryable `payment_intent.payment_failed` or `charge.failed`
  on an alias. A delayed nonterminal event does not erase that reason. The
  payment remains failed for audit. Without evidence of a retryable decline,
  or on conflicting providers, session IDs or URLs, reconcile instead.

### Retry semantics

A `cancelled` order is a failed attempt, not a settled checkout. Re-submitting the same cart creates a
new order attempt and a new provider session. `paid` and later statuses are settled and never create
another session. `pending_payment` replays reuse the per-order provider key, so the provider returns
the original session instead of duplicating it. A `refunded` order (PAY-TERM-AC-01): replay keeps the
order closed — no new attempt, no reopened provider session — and returns the distinct
`paymentStatus=refunded` outcome, never `already_settled`, so no storefront or API client presents a
refunded order as a paid confirmation. The same outcome is returned when a full refund commits while
the checkout's provider request is in flight — whether the provider then fails definitively, times
out, or returns any other error (the order's locked status is checked before `payment_pending` or
`payment_failed`): session persistence reports the order's locked status, the session is not bound as
a new pending payment for the closed order, the buyer gets `refunded` with no `redirectUrl`, and the
cart is not cleared. Genuinely pending ambiguous attempts keep their existing `payment_pending`
path.

Redelivering a signed full-refund event that a pre-#293 handler recorded in
`processed_webhook_events` (and whose payment rows are already `refunded`) completes the terminal
transition exactly once when the order is still `pending_payment`: order → `refunded`, reservation
released, pending booking holds cancelled. A redelivery after that transition stays
`already_processed`.

1. `createCheckoutSession` derives the attempt key from the database cart UUID
   and sorted line UUIDs with quantities. Disjoint baskets can start another
   order; check [line ownership](#consuming-a-checkout-snapshot-290) on overlap. Do not edit the cart or automatically resubmit after a lost reply.
   Reconcile first. A redirect is not proof of payment.
2. A new attempt validates current consent, legal readiness and provider
   availability. `orderService.checkout` locks the currency profile then the cart.
   A separate lookup **after** waiting for the cart row sees the winning order
   at PostgreSQL READ COMMITTED, before another reservation or insert. On a
   miss, compare the original line IDs and quantities with the locked cart.
   A changed or emptied basket returns `409 cart_changed` before placing an
   order. Use locked policy, server prices and option deltas, validate booking
   holds and reserve stock in [the existing order](catalog-inventory.md#concurrency-safe-reservations).
3. Authorize a replay with `assertCheckoutBuyer`: same account or still a
   guest with the matching email. Otherwise return `cart_changed` without
   issuing an order proof. Keep the stored consent, addresses, provider and
   money. A matching settled order needs no provider. A `cancelled` order
   requires a **new** attempt using the cancelled order's ID and fresh checks.
4. `bindPaymentProvider` checks historical payments under the order lock.
   `claimCheckoutDispatch` conditionally updates a pending order's
   `metadata.checkoutDispatch` with a unique ID and a database-clock expiry.
   An overlapping submit can recover the saved result or receive
   `409 payment_pending`. No database transaction stays open over HTTP.
   The caller releases its own claim in `finally`. If a worker stops or
   release fails, the claim can be replaced after 60 seconds (twice the
   provider timeout). This is not a payment expiry or stock release. A
   superseded caller cannot persist, cancel or release the new claim. Any
   subsequent HTTP request still uses the same provider key.
5. `persistPaymentSession` checks the claim and order under the same lock
   as signed events. A prior signed expiry keeps the order cancelled and
   cart retryable. Settlement wins over a late redirect. Enrich explicitly
   linked payment rows only; never append an unrelated pending row to a
   settled order. Stock is changed by settlement or conditional cancellation,
   not by session persistence.

On authorized confirmation, `?placed=1` closes the drawer and requests the current
server receipt, including on a revisit. The URL authorizes neither reading
an order nor clearing lines. An already-settled replay does not initiate a
second checkout or clear the current basket from the confirmation page.

Checkout errors use stable message keys for the UI:

- `Checkout.paymentNotConfigured`
- `Checkout.paymentFailed`
- `Checkout.paymentPending`
- `Checkout.paymentRefunded` (order-page notice shown for a persisted `refunded` order; the page
  keys the notice and the `orders.refunded` heading on the order's stored status, never on a query
  value)

**Rollback gate:** a build whose `planCheckoutReplay` predates #293 reads a `refunded` order as
settled and would answer its checkout replay with `already_settled`. Once any order has been closed
as `refunded` by this release, rolling checkout back to such a build is not allowed; roll forward
or keep the refund-aware reader deployed. Rolling back before the first refund is written is not a
safe default either: the pre-#293 webhook acknowledges a refund event while leaving the order,
reservation and booking hold pending, and restoring this build repairs it only when the event is
redelivered, so the refund-aware webhook must stay active during rollback or refund events must be
paused and replayed afterwards. Never rely on redeploying this build alone to repair an
acknowledged refund.

## Failure codes

Classified adapter failures are `PaymentProviderError` instances carrying `provider`, `code`,
`statusCode`, `retryable`, and `cause`:

- HTTP failures use `http_<status>` (for example `http_402`, `http_503`).
- Transport failures use `timeout` or `network_error`.
- Invalid JSON and missing IDs use `invalid_response`. See the [2xx checks](#configured-provider-failures).
- Invalid idempotency keys use `invalid_idempotency_key`.
- Invalid Stripe session input uses `invalid_request`.
- 4xx responses are non-retryable except `429`; `5xx`, `429`, timeout, and network errors are retryable.

Neither adapter falls back to a test provider. See the [unconfigured path](#unconfigured-environments-ac-3)
for missing keys and the [response classification](#configured-provider-failures)
for the limits of the current checks.

Known limitation: amounts are passed through as minor units and assume 2-decimal currencies
(USD/MXN). Zero-decimal currencies such as JPY are not handled yet.

## Headless checkout (ADR-031)

`POST /api/v1/checkout` delegates to `src/modules/checkout/service.ts`, which carries the same
ISS-105 orchestration as the storefront action (order attempt/retry keys, provider-configuration
preflight, definitive-failure compensation, ambiguous-pending retention and
[scoped cart consumption](#consuming-a-checkout-snapshot-290)). With no credentials, a new attempt returns
`402 payment_not_configured` without creating an order or reserving inventory;
configured but incompatible providers yield `422 provider_currency_unsupported`. Successful responses
use `paymentStatus=session_created`, `already_settled`, or `refunded` (terminal full refund; no redirect), and include only `orderNumber`,
`redirectUrl`, `paymentStatus`, `provider`, and an order summary (or `null` if missing); `payments.payload`
(client secrets/redirect internals) is never serialized. The storefront `checkoutAction` delegates
to the same service, so the orchestration exists in one place (ADR-031).

## ISS-105 status

Server half (PR #23): order → provider session → `payments.payload` → redirect/cancel URL.
The page handles country, retired-variant, legal and known domain errors before
`planCheckoutNavigation` (`src/modules/payments/checkout.ts`).
Client half: a created provider session redirects the buyer to the provider `redirectUrl`;
`payment_not_configured`, `payment_failed`, and `payment_pending` re-render `/checkout` with the
translated `Checkout.payment*` banner and leave the cart available. An already-settled order routes
to its confirmation. A `refunded` replay routes to the order page without `placed=1`; the page shows
the `Checkout.paymentRefunded` notice and the `orders.refunded` heading whenever the loaded order
status is `refunded` (including a direct visit), and never for any other status. A
`session_created` result without a `redirectUrl` is never presented as a placed order.

## Tests

- `checkout-consumption.test.ts` covers delayed web/API replies, retries,
  replacement lines, later bookings, other carts and immediate-clear rollback.
  `checkout-confirmation.spec.ts` covers the guest and account return paths.
- `checkout-shipping.test.ts` compares the alternate MXN fee schedule with
  saved orders, payments and serialized lines for both providers.

`tests/unit/payments-outbound.test.ts`, `tests/unit/payments.test.ts` (signature, fail-closed
verification material, and the settlement classification matrix above),
`tests/unit/release-audit-checks.test.ts` (release-preflight alignment with the runtime policy),
`tests/integration/payments.test.ts`, `tests/integration/webhooks.test.ts` (route-level settlement
gating and production fail-closed), `tests/integration/conekta-webhook-secret.test.ts`,
`tests/integration/post-payment-jobs.test.ts` (confirmation eligibility),
`tests/integration/payments-checkout.test.ts` (checkout-persist → webhook upsert, cancel → fresh
order retry, and FE-SETTLE AC-04: exactly-once settlement under duplicate/reordered signed events
and concurrent session persistence, with inventory, linked-booking and confirmation checks plus a
terminal negative control; plus the #293 terminal refund/session-link orderings and the #297
alias-only ownership conflicts, same-order replay and concurrent claim). Integration suites run in
CI Gate 4; the checkout journey runs in Gate 6.
`checkout-attempts.test.ts` uses blocked PostgreSQL sessions, captures form/JSON requests after
serialization and races signed events against delayed replies. `checkout-dispatch.test.ts` covers
worker loss, rollback and late results. The disposable country, retirement and locale journeys
capture serialized HTTP locally and follow the return path with a **pending** payment. They do not
verify a provider account, payment processing or settlement.

Signed local fixtures prove application handling only; provider behavior (async payment methods,
`payment_status` values) can only be proven in authorized Stripe/Conekta test environments.

## Legal acceptance at checkout (ISS-126)

Both `checkoutAction` and `/api/v1/checkout` now require explicit terms/privacy
acceptance; API `acceptTerms` / `acceptPrivacy` are literal true and omission is 422. The shared `createCheckoutSession` validates acceptance and the order schema,
then resolves idempotency before consulting current legal readiness. Only a new
order resolves versions/time from the uncached DB, never client version fields.
Unknown/legal-unready live state rejects new orders before provider/stock side
effects (API 503). A settled replay still returns `already_settled` (a refunded replay
returns `refunded`); an existing pending replay uses its original acceptance/session
even after legal becomes unready. Cancelling/retrying or changing the cart creates a new gated order. Known demo remains deterministic with `demo:`-prefixed IDs.
`orderService.checkout` writes privacy/terms version and accepted-at in the order
transaction. Existing idempotent orders retain the first snapshot; cancelled
attempts that create a new order receive the new submit's snapshot. Nullable
legacy/internal columns do not weaken the two public transport guards. Booking
variants use the same path. Pricing, provider retry/compensation and cart-clearing
rules above are unchanged. See `docs/guides/LEGAL-COMPLIANCE.md`.

Webhook signature/payload validation failures return 400; unexpected processing failures return a generic 500 so providers can retry, without exposing internal error details.

### Saved redirect replay and attempt evidence

When checkout retries after interrupted cart consumption, a validated saved
provider redirect is reused before recording a new dispatch marker. Buyer and
checkout-dispatch ownership checks still run first. This replay leaves the
persisted payment-attempt evidence intact and sends no new provider request;
new sessions retain the marker-before-HTTP ordering.

### Checkout lease transfer and attempt evidence

Checkout supplies its dispatch ID when recording the pre-send marker, provider
session observation, or provider failure. Each writer checks that ID against the
order's current dispatch while holding the order row lock. A superseded caller
cannot authorize a new dispatch at that check or overwrite the successor's
attempt evidence. Late observations from that caller are ignored; the durable
pre-send marker remains available for recovery and signed webhooks still settle
the order. This fence cannot recall a provider request already authorized or
sent before lease transfer. Recovery callers without a checkout dispatch ID
retain their existing transaction/claim checks.

### Saved-session finalization under concurrent settlement

Reusing a redirect does not overwrite the attempt marker. Before returning that
redirect, checkout locks the order and revalidates its status, dispatch identity
and saved session. Cart consumption shares that transaction: a refund returns
`refunded` without consumption, cancellation refuses the handoff, and settlement
returns `already_settled` without a provider redirect. Conflicting saved-session
evidence returns `payment_pending`, preserving custody for reconciliation.
Legacy refunded replays do not adopt previously unclaimed cart lines; this does
not release claims that were already present before a refund.
