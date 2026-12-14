# Headless API Guide (ISS-119 / ADR-031)

Commerce Starter exposes a versioned JSON API over the same domain services that power the
built-in storefront. External SPAs, mobile apps, and AI coding agents can use it without
Server Actions or third-party cookies.

- Contract: `GET /spec` (OpenAPI 3.1 JSON)
- Agent builder pack: `GET /spec/agent` (Markdown)
- Decision record: `docs/adr/ADR-031-headless-api-and-spec-contract.md`

## Configuration

The [page language profile](../../README.md#storefront-language-and-page-urls)
does not prefix `/api/v1`, `/spec`, `/spec/agent`, storage paths or webhooks.
Checkout, contact and newsletter clients can still pass either supported
legal locale (`en` by default, or `es-MX`). Pass the language actually shown.
Transactional page links (verification, unsubscribe and checkout returns)
use the enabled storefront language when there is only one. This does not
make a suppressed page reachable in API-only mode.

| Variable                          | Default                 | Purpose                                                                                                                                                                                                                           |
| --------------------------------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `CORS_ALLOWED_ORIGINS`            | empty                   | Comma-separated browser origins allowed to call `/api/v1` and `/spec`. Empty = **no `Origin` check at all**, not "same-origin only": no CORS headers are emitted, but sibling origins can still send state-changing requests.     |
| `COOKIE_DOMAIN`                   | unset                   | Optional shared cookie domain (e.g. `.mydomain.com`).                                                                                                                                                                             |
| `HEADLESS_STOREFRONT_ONLY`        | `false`                 | `true` serves only admin/login/API/spec; storefront pages return 404.                                                                                                                                                             |
| `SPEC_PUBLIC_ENABLED`             | `true`                  | Only the literal `false` turns on auth. `/spec*` then needs a signed-in **staff** user (admin or owner), via session cookie or Bearer token; other roles get `403`, anonymous `401`. Any other value, including blank, is public. |
| `NEXT_PUBLIC_APP_URL` / `APP_URL` | `http://localhost:3000` | Base URL used in the OpenAPI server entry and payment redirect URLs.                                                                                                                                                              |

`CORS_ALLOWED_ORIGINS` must contain absolute origins (scheme + host, optional port), no trailing
slash and no `*`. Example:

```bash
CORS_ALLOWED_ORIGINS=https://shop.example.com,https://www.example.com
```

The list is an exact, case-sensitive string match against the `Origin` header, so a
trailing slash or a different port never matches. With the list set, a mismatched
`Origin` gets `403 cors_origin_denied` on `/api/v1/*` and `/spec*`, including
`OPTIONS`. Include this deployment's own origin: same-origin `POST`s send an
`Origin` header too. A `null` origin (sandboxed iframe, `file://`) is denied. Every
preview origin must be listed separately if previews are used.

## Auth: Bearer first, cookie optional

```bash
# Register (returns a token and sets the storefront cookie)
curl -s http://localhost:3000/api/v1/auth/register \
  -H 'content-type: application/json' \
  -d '{"email":"buyer@example.com","password":"correct-horse-battery"}'

# Login (add "totpCode" when the account has MFA enabled)
curl -s http://localhost:3000/api/v1/auth/login \
  -H 'content-type: application/json' \
  -d '{"email":"buyer@example.com","password":"correct-horse-battery"}'
```

Use `Authorization: Bearer <token>` on every authenticated request. Tokens are opaque rows in
`sessions` with a 30-day expiry. `POST /api/v1/auth/logout` deletes the token.

## Cart: `X-Cart-Id`, never a required cookie

```bash
# Guest: initialize before the first write. Keep data.cartId private and send
# X-Cart-Id on subsequent guest requests, including reads after a lost reply.
curl -s http://localhost:3000/api/v1/cart

# Signed in: the authenticated user cart takes precedence over guest selectors
curl -s http://localhost:3000/api/v1/cart \
  -H "Authorization: Bearer $TOKEN"

# Add to the signed-in basket (for a guest, replace Authorization with X-Cart-Id)
curl -s http://localhost:3000/api/v1/cart \
  -H "Authorization: Bearer $TOKEN" \
  -H 'content-type: application/json' \
  -d '{"variantId":"<variant-uuid>","quantity":1}'
```

- `data.currency` is the configured store currency, or `null` on an empty cart with no
  configured profile. Never infer it from locale. Populated carts require compatible lines.
- `PATCH /api/v1/cart` — `{ itemId, quantity }`
- `DELETE /api/v1/cart` — `{ itemId }`, or `{ clear: true }`
- `selectedOptions` (ISS-115) is keyed by option ID and contains value references or free text;
  labels and price deltas are resolved server-side.

Guest precedence is `X-Cart-Id` then the guest cookie. Do not send the cookie
value as a cart ID. Neither guest selector can open a user cart. GET can create
a basket. Retain its ID; a lost first anonymous POST alone may leave you
without a handle. Send one explicit DELETE intention: legacy v1 can **clear**
the cart if the line ID is absent or `clear` is true (#304).

Successful writes return a complete receipt. Match `items[].id`, never just
`variantId`. Text is trimmed; option/value UUIDs are canonical. Each selected
option includes its resolved label and `valueId` or its text, and a signed
per-unit delta. The line total is `(unitPriceInCents + optionsDeltaInCents) × quantity`.
Different customizations share the same variant stock limit. A stale line
returns `404 cart_item_not_found`; an inactive line (`isActive: false`) can
be removed but not increased (`409 variant_inactive`). Direct adds of retired
variants return `404 not_found`. Re-read on errors, tab changes or uncertain
responses. A mutation reply describes its commit, not later writes. Never
blindly replay an add.

## Booking: slots → hold → checkout

```bash
curl -s "http://localhost:3000/api/v1/booking/slots?variantId=<variant-uuid>&start=2026-12-10T00:00:00Z&end=2026-12-17T00:00:00Z"
curl -s http://localhost:3000/api/v1/booking/reserve \
  -H "Authorization: Bearer $TOKEN" \
  -H 'content-type: application/json' \
  -d '{"variantId":"<variant-uuid>","scheduledStartAt":"2026-12-10T15:00:00Z","scheduledEndAt":"2026-12-10T15:30:00Z"}'
```

`reserve` creates a provisional `pending` hold, **not** a confirmation. Before
its 15-minute expiry, attach the returned `data.bookingNumber` as the same
signed-in customer, for the same variant and quantity **one**:

```bash
curl -s http://localhost:3000/api/v1/cart \
  -H "Authorization: Bearer $TOKEN" \
  -H 'content-type: application/json' \
  -d '{"variantId":"<variant-uuid>","quantity":1,"bookingNumber":"<booking-number>"}'
```

Keep the authenticated session for checkout. A SKU alone cannot identify a slot.
Slot lookup and new holds for retired variants return `404 not_found`. A verified
hold followed by an attachment rollback returns `409 booking_cart_add_failed`.
Only `error.details.holdReleased: true` confirms release. An expired or already
attached hold can instead produce `409 booking_conflict`. On a missing reply,
500 or unconfirmed release, check the cart and find the matching booking number
in `GET /api/v1/account/bookings` as the same customer before choosing another slot. See [booking lifecycle](../domains/booking.md).

## Checkout

```bash
curl -s http://localhost:3000/api/v1/checkout \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Cart-Id: $CART_ID" \
  -H 'content-type: application/json' \
  -d '{"shippingAddress":{"fullName":"Ada Lovelace","line1":"1 Analytical Way","city":"Austin","state":"TX","postalCode":"78701","country":"US"},"paymentProvider":"stripe","acceptTerms":true,"acceptPrivacy":true}'
```

ISS-126 intentionally adds required `acceptTerms: true` and `acceptPrivacy: true`.
Show unchecked controls and the correct locale's reviewed legal links; send the
booleans only after the customer accepts. Missing/false/nonboolean acceptance
returns `422 consent_required`. The shared server checkout resolves the current
policy versions/time only for a new order; never supply or hardcode them in the
client. Accepted product/booking orders store the snapshot. Settled replay still
returns `already_settled` even if legal later becomes unready; pending replay keeps
its original consent, not necessarily the same provider session. Both literal
acceptances and order-input validation remain mandatory. New orders after
cancellations or cart changes require current readiness.
Keep policy links outside checkbox labels so reading does not imply acceptance.

Send `shippingAddress.country` and, when providing a separate address,
`billingAddress.country`. Omit `billingAddress` to use shipping; `null` or an
incomplete object is invalid. The server trims and uppercases two ASCII letters
and checks for an assigned ISO 3166-1 alpha-2 code (` mx ` → `MX`, `US` → `US`).
Missing, blank, `M`, `MEX`, `12` and `ZZ` fail with `400 validation_error` after
consent, before cart, order or payment work. Inspect
`error.details.fieldErrors.shippingAddress` or `.billingAddress`, keep the cart
and correct the form in place. Do not infer a country, log values or put them in URLs.

`409 variant_inactive` at checkout means a variant is no longer for sale, even
if it has stock. No new order, inventory reservation or provider session was
created. Keep the existing cart ID. Read the cart and match `error.details.variantId`
to `items[].variantId`. Show the affected SKU and offer to remove each matching
line by **its own** `id` (`DELETE /api/v1/cart` with `{ "itemId": "<line-uuid>" }`).
Never send the variant ID as a line ID or omit `itemId` for a line removal.
Do not substitute a sibling, auto-clear the cart or poll for a payment.

`503 legal_unavailable` means legal data is unreadable/unknown or live readiness
is blocked for a new order. It creates no order or inventory reservation. For local setup, run
`npm run db:seed:legal` after migrations: explicitly known demo remains usable,
but versions are marked `demo:` and are not reviewed live consent. See
[Legal compliance](LEGAL-COMPLIANCE.md) for owner review and production readiness.

| `paymentStatus`   | Meaning                                             |
| ----------------- | --------------------------------------------------- |
| `session_created` | Provider session exists; redirect to `redirectUrl`. |
| `already_settled` | Order was already paid/settled.                     |

`paymentProvider` is a preference on new orders, not a way to force an unsupported
currency. Do not submit a price, currency, shipping or tax override. Stripe accepts
USD/MXN, Conekta MXN. An unconfigured profile, mixed currency or missing policy
can block checkout (`409 currency_unconfigured`, `currency_mismatch` or
`shipping_unconfigured`). Correct store configuration or the incompatible lines,
never relabel the amount.

A new attempt with no configured provider returns `402 payment_not_configured` before creating an
order or reserving stock; an existing pending order remains bound to its original provider and
reservation. If configured providers cannot process the store currency, checkout returns
`422 provider_currency_unsupported`. Losing credentials on a pending order
also returns `402 payment_not_configured` without switching providers.

| Checkout response | What to do |
| --- | --- |
| `409 cart_changed` | Re-read the cart and check the active account or guest email. A changed or emptied basket between the first read and order creation is stale. Possession of a cart does not authorize another buyer's order. |
| `409 payment_pending` | Do not clear the cart, switch providers or automatically repeat the POST. Another request may be in flight. A provider 2xx (including JSON `null`, missing ID or mismatched amount/currency) can be unusable. Persistence or cleanup might also be unconfirmed. Reconcile first. Keep the same buyer and basket for a retry on the original order and provider key. |
| `409 checkout_reconciliation_required` | A changed basket still contains lines from an earlier checkout. Stop and check that order with the store. Do not clear, rebuild or automatically retry the cart. |
| `409 payment_snapshot_conflict` | Have the operator reconcile conflicting payment records. Do not start over. |
| `402 payment_failed` | Definitive failure: the reservation is released. The next attempt must qualify for a new order. |

Concurrent submissions for the same attempt can recover the same session or
return a conflict. A disjoint basket can open another order. After session
persistence or recovery of a settled order the server subtracts at most the purchased quantity **once**
from each original line in that cart. For example, buying one and increasing
to two during checkout leaves one under a **new line ID** with the same
options. Removing and re-adding gives a different ID, so that replacement
survives in full. Other SKUs, option siblings and later bookings survive too.

On return, read `GET /api/v1/cart` with the same identity. Use the returned
line IDs for edits. Never clear the cart based on a redirect or `placed=1`.
If cleanup rolls back, the unchanged pending attempt can recover the saved
redirect. A session is not proof of payment. Provider payloads/client
secrets are never returned. See [retry semantics](../domains/payments.md#retry-semantics).

## Account and admin

- Account: `GET /api/v1/account/orders`, `/account/orders/{orderNumber}`,
  `/account/bookings`, `POST .../cancel|reschedule`,
  `GET /account/deliverables/{id}/download`.
- Admin: orders list/detail/fulfill/cancel, products CRUD (DELETE = archive), inventory adjust,
  booking sessions list/status/reassign, and
  `POST /api/v1/admin/products/{id}/prompts?locale=en|es-MX` for the five deterministic ISS-116
  marketing drafts (no persistence, no LLM call).

Collaborators receive assigned orders only with **no monetary fields**. Product, inventory, and
reassignment endpoints require admin capabilities and return `403` otherwise. Account resources
verify ownership and return `404` for non-owned identifiers.

`GET /api/v1/admin/orders` and `/api/v1/admin/sessions` accept `limit`/`offset`; sessions
also accept `status`, `from`, and `to`. On both the admin and collaborator branches,
`meta.count` is the total number of rows matching the filters, not the page length. The
collaborator branch always scopes to the caller and ignores a `collaboratorId` query
parameter.

## Product titles

Both admin product `POST` and `PATCH` require `title`, `slug`, `categoryId` and `variants`.
Supply the UUID of an active category. An omitted, null or malformed `categoryId` returns
**400** `validation_error`; a UUID for a nonexistent or inactive category returns
**422** `invalid_category`.

Leading and trailing whitespace is trimmed before enforcing 1–255 characters:
`"  Árbol  de  紙  "` becomes `"Árbol  de  紙"`. Empty or whitespace-only input,
including non-breaking spaces, returns **400** `validation_error` with a title
field error, without changing the product, variants or stock. Import preview and
commit reject the entire file if any title is invalid.

Reassign products before deactivating their category. If legacy data still references an
inactive category, the public product list and detail return `category: null`. That category
filter no longer matches, but the product is still discoverable without it. The authorized
admin endpoints still show the actual assignment.

## Product images

Use `images[].url` from the product response as returned. New uploads use a stable path
`/api/v1/products/{id}/images/{imageId}`. Resolve it against the API origin. The IDs are
hyphenated UUIDs; any letter case addresses the same row, but the returned path is lowercase.
Legacy absolute HTTP(S) URLs pass through; requesting their public path gives a 302 redirect.
Do not construct bucket keys or use the image path to infer storage topology.

- With `catalog:manage`, `GET /api/v1/admin/products/{id}/images` lists the gallery. `POST` to
  the same path with a raw PNG, JPEG, WebP or AVIF, or multipart `file` and optional `altText`.
  The file limit is 5 MiB. At ten images another upload returns `422 image_limit_reached`.
- `DELETE /api/v1/admin/products/{id}/images/{imageId}` detaches an image and compacts the gallery.
  `204` (empty body) and `202 {"data":{"status":"cleanup_pending"}}` **both** mean detached.
  On 202 the private cleanup task is pending; do not repeat the DELETE. A storage preflight
  failure (`503`) or rollback freeze (`503 image_cleanup_frozen`) leaves the gallery intact.
  Wait for recovery before retrying. If the response was lost, reload the list first.
- Product `PATCH` and import preserve images when omitted. Supplying an array of HTTP(S) image
  records replaces rows, not objects; `[]` clears all rows. `sortOrder` defaults to zero.
  Create and replacement sort by this hint, preserve input order on ties and assign consecutive
  positions from zero. Do not resubmit private upload paths.
- Malformed gallery UUIDs return `400 validation_error`. Public reads and admin detach return
  `404 image_not_found` for mismatched pairs or private keys outside the product's scope. Archived
  products are not publicly readable. An unavailable store during read, upload or detach preflight returns `503 storage_not_configured`.

## Newsletter and contact

```bash
curl -s http://localhost:3000/api/v1/newsletter \
  -H 'content-type: application/json' \
  -d '{"email":"subscriber@example.com","source":"footer"}'

curl -s http://localhost:3000/api/v1/contact \
  -H 'content-type: application/json' \
  -d '{"name":"Ada","email":"ada@example.com","message":"Hello"}'
```

Newsletter signup is idempotent: a new address returns `201 { status: "subscribed" }`, a repeat
(case-insensitive) returns `200 { status: "duplicate" }`, and invalid emails return `400`.
The optional `website` field is a honeypot dropped silently. Contact delivery is best-effort via
the configured mail transport.

## CORS behavior

- Allowlisted origin → reflected `Access-Control-Allow-Origin`, credentials allowed,
  `Vary: Origin`, `X-Cart-Id` exposed.
- Non-allowlisted origin (when an allowlist is set) → `403` with `Vary: Origin`.
- No `Origin` header (curl/server-to-server) → passes through.
- `OPTIONS` preflight → `204` with allowed methods/headers.
- `*` is never emitted with credentials.

## Headless deployment (`api.mydomain.com`)

Set:

```bash
HEADLESS_STOREFRONT_ONLY=true
SPEC_PUBLIC_ENABLED=false          # optional: require a signed-in staff user for /spec
CORS_ALLOWED_ORIGINS=https://shop.example.com
NEXT_PUBLIC_APP_URL=https://api.mydomain.com
```

The built-in admin remains available at `https://api.mydomain.com/en/admin`; storefront pages
return `404`. Point external clients at `https://api.mydomain.com/spec`.

## Deferred endpoints

None. The full ISS-119 surface is shipped, including newsletter signup and the admin product
prompt drafts.

## Checkout troubleshooting

For [checkout](#checkout), **retry means reconcile first**, never an automatic
POST. For `409 payment_pending` keep the original cart, buyer and provider.
For `409 checkout_reconciliation_required` stop and check the earlier order;
the current basket overlaps it. Do not clear or rebuild the cart.

- `402 payment_not_configured`: a pending order needs its original provider.
- `409 variant_inactive`: offer removal by saved line ID, not a payment retry.
- `422 provider_currency_unsupported`: configure a provider compatible with the store currency.

## Troubleshooting

| Symptom                   | Check                                                                           |
| ------------------------- | ------------------------------------------------------------------------------- |
| Browser preflight fails   | Origin is in `CORS_ALLOWED_ORIGINS` exactly (scheme + host, no trailing slash). |
| `401 unauthorized`        | Bearer token expired/logged out; call `/auth/login` again.                      |
| `404` on storefront pages | `HEADLESS_STOREFRONT_ONLY=true`; use the admin/API/spec paths.                  |
| `402 payment_failed`      | Definitive provider rejection; the order was cancelled and stock released.      |
| `409 cart_changed`        | Refresh the cart and retry; no new order or reservation was created.            |
| `409 payment_pending`     | Ambiguous provider outcome; retry or wait for the webhook.                      |
| `422 consent_required`    | Present both legal controls and send literal true booleans after acceptance.    |
| `503 legal_unavailable`   | Owner legal readiness/DB availability; do not bypass consent or invent demo.    |
| `/spec` returns `401`     | `SPEC_PUBLIC_ENABLED=false`; send a staff Bearer token or a session cookie.     |
| `/spec` returns `403`     | Signed in as a `customer` or `collaborator`; `/spec*` requires `admin`/`owner`. |
