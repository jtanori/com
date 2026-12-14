# Domain: Payments & Webhook Ledger

Sources: `modules/{orders,checkout}/service.ts`, `modules/payments/{stripe,conekta,service,checkout,types}.ts`,
`app/actions/commerce.ts`,
`app/api/webhooks/{stripe,conekta}/route.ts`, `processed_webhook_events`, `payments` tables.

Payment-triggered emails use the shared email service: production selects Resend and local/CI uses Mailpit. See [EMAIL-PROVIDERS](../guides/EMAIL-PROVIDERS.md) for selection and fail-closed configuration.

## What is implemented

- HMAC-SHA256 signature generation/verification for Stripe and Conekta (webhook secrets from env;
  Conekta resolves `CONEKTA_WEBHOOK_SECRET` first with `CONEKTA_SECRET_KEY` as a legacy fallback,
  then a development default — ISS-122). Configure explicit webhook secrets;
  outbound key checks do not disable webhook routes or prove signature readiness.
- Replay protection: each `(provider, event_id)` is recorded once in `processed_webhook_events`;
  duplicates are ignored.
- On settlement: order status update, `payments` row update, inventory commit and
  [confirmation of linked pending bookings](booking.md#reservation-and-lifecycle).
  This is the local settlement path, not proof that every provider event indicates paid funds.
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
assigns its ID to the locked cart lines (`checkout_order_id`, expand 0033)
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
and [legacy order recovery](../guides/DATABASE-MIGRATIONS.md#checkout-line-claims-0033). The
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

The checkout-created session is stored with `status = "pending"`; a later webhook updates the
matching row. A webhook that lands before session persistence wins its terminal status, and delayed
`pending`/`failed` events cannot downgrade a success or refund. `payments.payload` is the **only**
place `clientSecret` and `redirectUrl` live; it also retains provider status, raw session/webhook
bodies, and confirmed alias identifiers.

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
use `paymentStatus=session_created` or `already_settled`, and include only `orderNumber`,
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
to its confirmation. A `session_created` result without a `redirectUrl` is never presented as a
placed order.

## Tests

- `checkout-consumption.test.ts` covers delayed web/API replies, retries,
  replacement lines, later bookings, other carts and immediate-clear rollback.
  `checkout-confirmation.spec.ts` covers the guest and account return paths.
- `checkout-shipping.test.ts` compares the alternate MXN fee schedule with
  saved orders, payments and serialized lines for both providers.

`tests/unit/payments-outbound.test.ts`, `tests/unit/payments.test.ts`,
`tests/integration/payments.test.ts`, `tests/integration/webhooks.test.ts`,
`tests/integration/payments-checkout.test.ts` (checkout-persist → webhook upsert, and
cancel → fresh order retry). `checkout-attempts.test.ts` uses blocked PostgreSQL
sessions, captures form/JSON requests after serialization and races signed
events against delayed replies. `checkout-dispatch.test.ts` covers worker loss,
rollback and late results. Gate 6 checks blocked checkout on the unconfigured
app and `checkout-retry.spec.ts` checks both locales with a local Stripe reply.
The disposable country, retirement and locale journeys capture serialized HTTP locally
and follow the return path with a **pending** payment. They do not verify a provider
account, payment processing or settlement.

## Legal acceptance at checkout (ISS-126)

Both `checkoutAction` and `/api/v1/checkout` now require explicit terms/privacy
acceptance; API `acceptTerms` / `acceptPrivacy` are literal true and omission is 422. The shared `createCheckoutSession` validates acceptance and the order schema,
then resolves idempotency before consulting current legal readiness. Only a new
order resolves versions/time from the uncached DB, never client version fields.
Unknown/legal-unready live state rejects new orders before provider/stock side
effects (API 503). Matching settled and pending orders retain the original
acceptance even after legal becomes unready. Settled replay returns
`already_settled`. A pending replay can send another session request; see
[retry semantics](#retry-semantics). New orders after cancellations or cart
changes still require current readiness. Known demo uses `demo:`-prefixed IDs.
`orderService.checkout` writes privacy/terms version and accepted-at in the order
transaction. Existing idempotent orders retain the first snapshot; cancelled
attempts that create a new order receive the new submit's snapshot. Nullable
legacy/internal columns do not weaken the two public transport guards. Booking
variants use the same path. Pricing, provider retry/compensation and cart-clearing
rules above are unchanged. See `docs/guides/LEGAL-COMPLIANCE.md`.

Webhook signature/payload validation failures return 400; unexpected processing failures return a generic 500 so providers can retry, without exposing internal error details.
