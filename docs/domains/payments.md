# Domain: Payments & Webhook Ledger

Sources: `modules/payments/{stripe,conekta,service,checkout}.ts`, `app/actions/commerce.ts`,
`app/api/webhooks/{stripe,conekta}/route.ts`, `processed_webhook_events`, `payments` tables.

Payment-triggered emails use the shared email service: production selects Resend and local/CI uses Mailpit. See [EMAIL-PROVIDERS](../guides/EMAIL-PROVIDERS.md) for selection and fail-closed configuration.

## What is implemented

- HMAC-SHA256 signature generation/verification for Stripe and Conekta (webhook secrets from env;
  Conekta resolves `CONEKTA_WEBHOOK_SECRET` first with `CONEKTA_SECRET_KEY` as a legacy fallback,
  development defaults only when neither is set — ISS-122).
- Replay protection: each `(provider, event_id)` is recorded once in `processed_webhook_events`;
  duplicates are ignored.
- On successful payment: order status update, `payments` row update, inventory commit.
- A definitive, non-retryable failure cancels a pending order and releases its reservation. A retryable Stripe decline is recorded without cancelling; delayed failures cannot downgrade a success/refund.
- Checkout creates orders as `pending_payment`; webhooks are the source of truth and must match the immutable order amount/currency snapshot.
- Provider support is explicit: Stripe accepts USD and MXN; Conekta accepts MXN only. New checkout validates support against the currency profile locked with the order before inventory or order writes.
- A pending order is bound to one provider under its order lock before any remote session request. Retries keep that provider and provider idempotency key.
- Stripe `payment_intent.payment_failed` is validated using the attempted `amount` (not `amount_received`, which is normally zero for a decline) and is marked retryable. Successful PaymentIntents use the collected amount. Both paths must still match the order currency/amount snapshot.
- Purchase-time customizations (ISS-115): `PaymentOrderInput.items[].unitPriceInCents` comes from
  `order_items`, whose unit price is the variant base **plus server-computed option deltas**; the
  frozen per-item breakdown lives in `order_items.options_snapshot`. Providers never see raw
  client customization input.

## Authorized provider-test acceptance

The [local acceptance kit](../guides/PAYMENT-SANDBOX-ACCEPTANCE.md) prepares isolated
USD/MXN fixtures and allowlisted, read-only DB snapshots for an authorized operator.
It neither calls providers nor substitutes for real signed webhook and dashboard
evidence. The webhook-only relay preserves bytes/signatures and forwards only the
two payment webhook POST routes; application validation is unchanged. Never use
production credentials/data or a shared DB. Record actual results with the linked
worksheet; a successful snapshot is only local DB evidence, not provider acceptance.

## Outbound payment sessions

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

The result is a discriminated union:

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
  order keyed `checkout_<hash>_r_<cancelledOrderId>` (id-based, so concurrent retries converge on the
  same key and the UNIQUE constraint picks a winner).
- **Provider idempotency key**: `checkout_<orderId>`, scoped per order. Retrying a `pending_payment`
  order reuses its original Stripe session / Conekta order; a fresh order gets a fresh provider key,
  so an expired session from a cancelled order can never be replayed.

After a provider session is persisted, checkout removes only unchanged lines
captured by its cart snapshot; later additions or edits remain available in the
cart. A new attempt with no configured credentials fails before order creation
or stock reservation, leaving the cart available for retry after configuration. If a replayable pending order's bound provider is no longer configured, that
order and its reservation remain intact; checkout will not switch providers, so restore the original
provider configuration to retry it. Definitive and ambiguous provider failures also leave the cart
contents available for retry.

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

### Retry semantics

A `cancelled` order is a failed attempt, not a settled checkout. Re-submitting the same cart creates a
new order attempt and a new provider session. `paid` and later statuses are settled and never create
another session. `pending_payment` replays reuse the per-order provider key, so the provider returns
the original session instead of duplicating it.

Checkout errors use stable message keys for the UI:

- `Checkout.paymentNotConfigured`
- `Checkout.paymentFailed`
- `Checkout.paymentPending`

## Failure codes

Failures are structured `PaymentProviderError` instances carrying `provider`, `code`,
`statusCode`, `retryable`, and `cause`:

- HTTP failures use `http_<status>` (for example `http_402`, `http_503`).
- Transport failures use `timeout` or `network_error`.
- Unparseable/malformed provider payloads use `invalid_response`.
- Invalid idempotency keys use `invalid_idempotency_key`.
- Invalid Stripe session input uses `invalid_request`.
- 4xx responses are non-retryable except `429`; `5xx`, `429`, timeout, and network errors are retryable.

Fail-closed rule: if `STRIPE_SECRET_KEY` or `CONEKTA_PRIVATE_KEY` is missing, the adapter returns
`not_configured` and makes no network call. A configured provider **never** falls back to the test
provider; transport, HTTP, and response-parsing failures throw instead.

Known limitation: amounts are passed through as minor units and assume 2-decimal currencies
(USD/MXN). Zero-decimal currencies such as JPY are not handled yet.

## Headless checkout (ADR-031)

`POST /api/v1/checkout` delegates to `src/modules/checkout/service.ts`, which carries the same
ISS-105 orchestration as the storefront action (order attempt/retry keys, provider-configuration
preflight, definitive-failure compensation, ambiguous-pending retention, cart cleared only after a
provider session is persisted). If no eligible provider is configured, it returns `402
payment_not_configured` without creating an order or reserving inventory. Successful API responses
use `paymentStatus=session_created` or `already_settled`, and include only `orderNumber`,
`redirectUrl`, `paymentStatus`, `provider`, and a money-safe order summary; `payments.payload`
(client secrets/redirect internals) is never serialized. The storefront `checkoutAction` delegates
to the same service, so the orchestration exists in one place (ADR-031).

## ISS-105 status

Server half (PR #23): order → provider session → `payments.payload` → redirect/cancel URL.
Client half: a created provider session redirects the buyer to the provider `redirectUrl`;
`payment_not_configured`, `payment_failed`, and `payment_pending` re-render `/checkout` with the
translated `Checkout.payment*` banner and leave the cart available. An already-settled order routes
to its confirmation. A `session_created` result without a `redirectUrl` is never presented as a
placed order.

## Tests

`tests/unit/payments-outbound.test.ts`, `tests/unit/payments.test.ts`,
`tests/integration/payments.test.ts`, `tests/integration/webhooks.test.ts`,
`tests/integration/payments-checkout.test.ts` (checkout-persist → webhook upsert, and
cancel → fresh order retry). Integration suites run in CI Gate 4; the checkout journey runs in Gate 6.

## Legal acceptance at checkout (ISS-126)

Both `checkoutAction` and `/api/v1/checkout` now require explicit terms/privacy
acceptance; API `acceptTerms` / `acceptPrivacy` are literal true and omission is 422. The shared `createCheckoutSession` validates acceptance and the order schema,
then resolves idempotency before consulting current legal readiness. Only a new
order resolves versions/time from the uncached DB, never client version fields.
Unknown/legal-unready live state rejects new orders before provider/stock side
effects (API 503). A settled replay still returns `already_settled`; an existing
pending replay uses its original acceptance/session even after legal becomes
unready. Cancelling/retrying or changing the cart creates a new gated order. Known demo remains deterministic with `demo:`-prefixed IDs.
`orderService.checkout` writes privacy/terms version and accepted-at in the order
transaction. Existing idempotent orders retain the first snapshot; cancelled
attempts that create a new order receive the new submit's snapshot. Nullable
legacy/internal columns do not weaken the two public transport guards. Booking
variants use the same path. Pricing, provider retry/compensation and cart-clearing
rules above are unchanged. See `docs/guides/LEGAL-COMPLIANCE.md`.

Webhook signature/payload validation failures return 400; unexpected processing failures return a generic 500 so providers can retry, without exposing internal error details.
