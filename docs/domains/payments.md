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
- On failed payment: order cancelled and reserved stock released.
- Checkout creates orders as `pending_payment`; webhooks are the source of truth.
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

This check does not retroactively validate a saved order against today's
catalog. An existing key reuses the original order; settled replay still needs
valid input and the matching attempt. Commit and release of a prior reservation
remain possible. Both visit held inventory in ascending variant UUID order,
including orders with customized sibling lines. The retry-key snapshot (R-02)
and scope of later cleanup (R-03) are still **TBD**.

**Release limitation (#275 R-01):** the current Stripe and Conekta line
payloads can omit saved tax and shipping. Do not infer amount agreement
from a successful session response. [The isolated comparison](../planning/GH-275-ACCEPTANCE-REVIEW.md#payment-totals)
verified a proposed calculation, not this checkout or a real charge.

## Public checkout identity (#275 HIGH-04)

The web form has no provider picker. The action forwards only a recognized
explicit request. Without one, the web and API call the same
`configuredCheckoutProvider()` in `modules/checkout/service.ts` (Stripe first,
then Conekta, using each adapter's `isConfigured()` check). Whitespace-only
keys do not count. Neither configured means **null**, not a public Stripe
badge. The order path retains the internal `stripe` fallback for `not_configured`.
Explicit selections never authorize switching to a different provider on failure.

`shopping-info.ts` exposes only the configured default name when the current
legal evaluation allows checkout. It does not inspect account methods, show
card networks, promise acceptance, or infer settlement from a key. The
[integration regression](../../tests/integration/storefront-facts.test.tsx)
compares this name with actual web action selection and the outgoing endpoint
using intercepted HTTP. It cannot establish live account capabilities or R-01.
Intersect this default with the final currency/capability decision from #276
when integrating that work. Do not copy a provider matrix into a component.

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

The result is a discriminated union:

- `{ status: "created", provider, externalId, clientSecret, redirectUrl, amountInCents, currency, providerStatus, raw }`
- `{ status: "not_configured", provider }`

Provider-specific semantics:

| Provider | Session API                                 | `externalId`          | `clientSecret` | `redirectUrl`                        |
| -------- | ------------------------------------------- | --------------------- | -------------- | ------------------------------------ |
| Stripe   | Checkout Sessions (`/v1/checkout/sessions`) | Session id (`cs_...`) | `null`         | Hosted Checkout URL                  |
| Conekta  | Orders (`/orders`) with hosted checkout     | Order id (`ord_...`)  | `null`         | Hosted checkout URL (`checkout.url`) |

Both adapters check configuration first. When configured, they require a
non-empty idempotency key (`invalid_idempotency_key` before sending for a blank
key) and enforce a 30-second request timeout.

Checkout uses two different keys:

- **Order attempt key**: `checkout_<sha256(cartId + sorted cart item ids + quantities)>`. It identifies
  one checkout attempt. A cancelled attempt is not replayed forever: the next retry creates a fresh
  order keyed `checkout_<hash>_r_<cancelledOrderId>`. Attempts with the same
  base key and cancelled order ID derive the same key. The UNIQUE constraint
  prevents duplicate rows for that key, not for two different cart snapshots.
- **Provider idempotency key**: `checkout_<orderId>`, scoped per order.
  A retry of the same pending order sends the same key. A fresh order gets a
  fresh key. This branch does not bind the provider choice to the attempt;
  a key sent to another provider does not deduplicate the first request.

`createCheckoutSession` passes `clearCart: false` to `orderService.checkout`, then
calls `cartService.clearCart` after persisting a session or completing the
unconfigured flow. A rejected session request does not take that path. The
deferred clear affects **every current line**, not just the lines in the order.
A later addition or increase can be lost. The separate internal `clearCart: true`
path calls the cart service outside the order transaction; a commit failure can
roll the order back without restoring its cart. See the [A8 rollback control](../../reports/gh-275-recheck/fb3e086/GH-275-REVIEW.md#command-6).

## Persistence contract

`payments.external_id` is UNIQUE. Checkout and webhooks share one **update-or-insert by external_id**
path; neither performs a blind insert. The checkout-created session is stored with `status = "pending"`;
a later webhook updates the same row to `succeeded`, `failed`, or `refunded`. If a webhook lands before
checkout persistence, a later checkout write must not downgrade a terminal status.

`payments.payload` is the **only** place `clientSecret` and `redirectUrl` live. No schema columns are
added. The payload also keeps the provider status and raw session/webhook body.

## Checkout failure handling

### Unconfigured environments (AC-3)

For a new order, if the selected provider has no usable API key, checkout
reserves stock and creates a `pending_payment` order. It makes **no provider
request**, clears the cart and returns `paymentStatus: "not_configured"` with
`redirectUrl: null`. This applies even when the other provider is configured.
The same unconfigured path can clear the cart on replay of a pending order.
It says nothing about an earlier request's outcome. Never treat it as payment
confirmation. This deterministic path exists for local development,
`scripts/verify.sh` and CI E2E. Production requires the selected provider's
`STRIPE_SECRET_KEY` or `CONEKTA_PRIVATE_KEY` for an actual session request.

### Configured provider failures

After an order is reserved:

- Errors classified as non-retryable (including 4xx other than `429`) trigger
  cancellation and release in one transaction. The conditional update only
  cancels a `pending_payment` order, so a webhook that settled the order first
  wins. This failure path leaves the cart intact.
- Errors classified as retryable (`timeout`, `network_error`, `5xx`, `429`)
  keep the order `pending_payment` and retain the reservation.

**Open #275 A7:** not every ambiguous response gets that classification.
In `stripe.ts` and `conekta.ts`, a 2xx with invalid JSON or no ID throws
`invalid_response`, currently non-retryable. Checkout can therefore cancel
and release stock even though the remote outcome is unknown. JSON `null`
instead causes an untyped exception (API 500). A wrong amount or currency can
still be persisted as a created session. These are [local handler results](../../reports/gh-275-recheck/fb3e086/GH-275-REVIEW.md#command-6)
with intercepted HTTP, not evidence of real provider responses. Reconcile the
order and provider outcome before retrying; do not treat a status code alone
as evidence that no session exists.

### Retry semantics

A `cancelled` order is a failed attempt, not a settled checkout. A retry of
that cart must qualify for a new order before requesting another session.
For a matching key, `paid` and later statuses are settled and do not create
another session. A replay that finds the same `pending_payment` order reuses its
provider key. This is **not** a guarantee of one order per submit. On this
branch `createCheckoutSession` computes the attempt key and shipping before
`orderService.checkout` rereads the cart. An intervening edit can produce an
order for the new lines with the old fee and key. A retry can then create a
second order with a different provider key (R-02, **TBD**).

Checkout errors use stable message keys for the UI:

- `Checkout.paymentNotConfigured`
- `Checkout.paymentFailed`
- `Checkout.paymentPending`

## Failure codes

Classified adapter failures are `PaymentProviderError` instances carrying `provider`, `code`,
`statusCode`, `retryable`, and `cause`:

- HTTP failures use `http_<status>` (for example `http_402`, `http_503`).
- Transport failures use `timeout` or `network_error`.
- Invalid JSON and missing IDs use `invalid_response`. See the [2xx limitations](#configured-provider-failures).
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
ISS-105 orchestration as the storefront action (order attempt/retry keys, deterministic
`not_configured` flow, compensation or pending retention according to the
[error classification](#configured-provider-failures), deferred cart clearing).
On success the API returns `orderNumber`, `redirectUrl`, `paymentStatus`,
`provider` and the order summary, or `order: null` if the lookup returns no
order. It does not serialize `payments.payload` or client secrets.

## ISS-105 status

Server half (PR #23): order → provider session → `payments.payload` → redirect/cancel URL.
The checkout page handles country, retirement and legal errors before
`planCheckoutNavigation` (`src/modules/payments/checkout.ts`). For a created
session with a `redirectUrl`, the page redirects to that URL.
`payment_failed` / `payment_pending` re-render
`/checkout` with the translated `Checkout.payment*` banner; the unconfigured deterministic flow
lands on the order confirmation with `?placed=1&payment=payment_not_configured` and renders the
`Checkout.paymentNotConfigured` notice. A `session_created` result without a `redirectUrl` is never
presented as a placed order.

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
