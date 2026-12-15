# Headless API Guide (ISS-119 / ADR-031)

Commerce Starter exposes a versioned JSON API over the same domain services that power the
built-in storefront. External SPAs, mobile apps, and AI coding agents can use it without
Server Actions or third-party cookies.

- Contract: `GET /spec` (OpenAPI 3.1 JSON)
- Agent builder pack: `GET /spec/agent` (Markdown)
- Machine-readable error catalog: `GET /api/v1/errors`
- Decision records: `docs/adr/ADR-031-headless-api-and-spec-contract.md`,
  `docs/adr/ADR-046-localized-api-errors.md`

## Response language and errors (ISS-309 / ADR-046)

Every `/api/v1` error uses one envelope, in the caller's language:

```json
{ "error": { "code": "product_not_found", "message": "That product is no longer available." } }
```

- `code` is the contract. Branch on it, never on `message`.
- `message` is rendered from the shipped `ApiErrors` catalog; it is human text and may be
  reworded between releases.
- `details` carries allowlisted structured data (field paths, machine reasons, retry values).

**Locale precedence** — the first of these that names a shipped catalog wins:

1. `?locale=en` or `?locale=es-MX` on the request (case-insensitive, exact: `es` is not accepted
   here, because writing the parameter means choosing one catalog).
2. The `NEXT_LOCALE` cookie.
3. `Accept-Language`, negotiated with primary-subtag fallback (`es`, `es-419` → `es-MX`; `en-*` →
   `en`; `q=0` is excluded).
4. The store default (`en`).

An unsupported or malformed value is ignored, never a `400`: a typo in `locale` must not turn a
readable error into a validation failure. Language is a presentation choice for one response, so
a single-language storefront still answers both catalogs, and it never changes a status code,
machine code, field path, retry value, signed input, checkout snapshot or provider code. API
responses therefore carry `Vary: Origin, Accept-Language`.

```bash
curl -s -H 'Accept-Language: es-MX' http://localhost:3000/api/v1/catalog/products/unknown
# {"error":{"code":"product_not_found","message":"Ese producto ya no está disponible."}}
```

### Validation errors carry paths, not prose

Zod failures return `400 validation_error` with structured details:

```json
{
  "error": {
    "code": "validation_error",
    "message": "Some of the submitted fields are invalid.",
    "details": { "issues": [{ "path": "email", "code": "invalid_string" }], "fields": ["email"] }
  }
}
```

`path` and `code` are machine values; no message is returned, and the submitted value is never
echoed back. `fields` is the de-duplicated path list older clients already consume.

### Retry and consent values are unchanged

`429` still returns `details.retryAfterSeconds`, `422 consent_required` still means "no consent
recorded", and `422 consent_required` still precedes any order/inventory side effect. Localizing
a response never re-reads a body or moves work before a consent check.

### `GET /api/v1/errors`

The whole contract, from the same catalogs the routes use:

```bash
curl -s http://localhost:3000/api/v1/errors
curl -s 'http://localhost:3000/api/v1/errors?code=cart_not_found'
curl -s 'http://localhost:3000/api/v1/errors?format=flat'   # { "en": {code: message}, "es-MX": {...} }
```

```json
{
  "locales": ["en", "es-MX"],
  "codes": [{ "code": "cart_not_found", "status": 404, "messages": { "en": "…", "es-MX": "…" } }]
}
```

It is public, reflects no caller input, and is cached for 300 s (`Vary: Accept-Language`). Use it
to build client-side message tables or to assert parity in your own contract tests.

### Fixed-language protocol exceptions

These deliberately do not localize (ADR-046):

| Surface                                | Shape                                 | Why                                                                                                        |
| -------------------------------------- | ------------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Webhook and job results                | `{ error: string }`                   | Provider/scheduler contract, not human-facing.                                                             |
| Maintenance mode (`src/middleware.ts`) | `503` + static HTML                   | Rendered with no request context.                                                                          |
| `cors_origin_denied`                   | `403 { error: "cors_origin_denied" }` | Must not depend on a request header.                                                                       |
| `GET /spec`, `GET /spec/agent`         | OpenAPI JSON / Markdown               | Tooling artifacts; they point at `/api/v1/errors`.                                                         |
| Payment provider payloads              | never forwarded                       | Provider text is not translated — you get `payment_provider_error`, `payment_failed` or `payment_pending`. |
| `GET /api/health`, `GET /api/ready`    | probes                                | Machine-readable by design.                                                                                |

## Configuration

| Variable                          | Default                 | Purpose                                                                                                                                                                                                                           |
| --------------------------------- | ----------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LOCALES`                         | `en,es-MX`              | Page prefixes the storefront serves. It never narrows the message catalogs: `/api/v1` always answers `en` and `es-MX`.                                                                                                            |
| `DEFAULT_LOCALE`                  | `en`                    | Language used when a caller expresses no preference.                                                                                                                                                                              |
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
# Read/create a cart; capture data.cartId or the X-Cart-Id response header
curl -s http://localhost:3000/api/v1/cart \
  -H "Authorization: Bearer $TOKEN"

# Add an item
curl -s http://localhost:3000/api/v1/cart \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Cart-Id: $CART_ID" \
  -H 'content-type: application/json' \
  -d '{"variantId":"<variant-uuid>","quantity":1}'
```

- `PATCH /api/v1/cart` — `{ itemId, quantity }`. Requires an existing cart; a missing cart is
  `404 cart_not_found` and is never created by the mutation.
- `DELETE /api/v1/cart` — exactly one of `{ itemId }` or `{ clear: true }`. An empty body,
  `{ clear: false }`, both fields, or an unknown field is `400 validation_error`; a missing cart is
  `404 cart_not_found`. Removing one line never clears its siblings.
- `GET /api/v1/cart` keeps the documented v1 bootstrap behavior: when no cart exists it creates one
  and returns its id in `X-Cart-Id`. `POST` may also create a cart on the first add. The exception is
  limited to those two: `PATCH` and `DELETE` never initialize a cart.
- `selectedOptions` (ISS-115) accepts option-id references only; labels and price deltas are
  resolved server-side.
- Successful cart reads and mutations return the safe authoritative `data` snapshot, including a
  server-owned monotonic `revision`. When reconciling responses for the same `cartId`, clients must
  ignore any snapshot with a lower revision; `selectedOptionRefs` contains only validated edit
  references, while `selectedOptions` and all money totals are resolved by the server. The private
  guest-session cookie value is never included in the response.
- Cart line quantities are validated against aggregate stock across every customization sibling for
  that variant. Populated carts are never relabeled to a new store currency; a mismatch blocks the
  mutation and requires refreshing or explicitly clearing the incompatible cart.

## Booking: slots → hold → checkout

```bash
curl -s "http://localhost:3000/api/v1/booking/slots?variantId=<variant-uuid>&start=2026-12-10T00:00:00Z&end=2026-12-17T00:00:00Z"
curl -s http://localhost:3000/api/v1/booking/reserve \
  -H "Authorization: Bearer $TOKEN" \
  -H 'content-type: application/json' \
  -d '{"variantId":"<variant-uuid>","scheduledStartAt":"2026-12-10T15:00:00Z","scheduledEndAt":"2026-12-10T15:30:00Z"}'
```

`reserve` creates a 15-minute `pending` hold for the authenticated customer.

The hold is not a cart line yet. Adding a booking variant requires the exact
`bookingNumber` returned by `reserve`:

```bash
curl -s http://localhost:3000/api/v1/cart \
  -H "Authorization: Bearer $TOKEN" \
  -H "X-Cart-Id: $CART_ID" \
  -H 'content-type: application/json' \
  -d '{"variantId":"<variant-uuid>","quantity":1,"bookingNumber":"<bookingNumber-from-reserve>"}'
```

There is deliberately no variant-only booking line: more than one hold for one
variant can exist, so the server never picks one for you. Every failure here has a
fixed code and the same recovery — reserve a new slot, then add the new
`bookingNumber`:

| Code                      | HTTP | Meaning                                                                                                         |
| ------------------------- | ---- | --------------------------------------------------------------------------------------------------------------- |
| `booking_conflict`        | 409  | No usable hold: missing `bookingNumber`, expired, or already consumed                                           |
| `not_found`               | 404  | Unknown `bookingNumber`, or one owned by another customer                                                       |
| `booking_cart_add_failed` | 409  | The hold was valid but the line could not be written; the hold has already been released, so a bare retry fails |
| `authentication_required` | 401  | A `bookingNumber` was sent without a bearer token                                                               |

A booking line written before migration `0028_booking_cart_item_link` has no link
to any hold. Checkout refuses such a cart with `409 booking_conflict` and creates
nothing; remove the line and repeat reserve → add → checkout. See
[DATABASE-MIGRATIONS.md](./DATABASE-MIGRATIONS.md#booking-cart-link-cutover-0028).

Cancelling a hold that belongs to an order which is still awaiting payment is
refused with `409 booking_payment_pending`; terminal orders (paid, cancelled,
expired) do not block cancellation.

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
returns `already_settled` (a refunded replay returns `refunded`) even if legal later
becomes unready; pending replay keeps its original consent/session. Both literal acceptances and order-input validation
remain mandatory. Cancelled retries/changed carts creating new orders are gated.
Keep policy links outside checkbox labels so reading does not imply acceptance.

`503 legal_unavailable` means legal data is unreadable/unknown or live readiness
is blocked for a new order. It creates no order or inventory reservation. For local setup, run
`npm run db:seed:legal` after migrations: explicitly known demo remains usable,
but versions are marked `demo:` and are not reviewed live consent. See
[Legal compliance](LEGAL-COMPLIANCE.md) for owner review and production readiness.

| `paymentStatus`   | Meaning                                                                        |
| ----------------- | ------------------------------------------------------------------------------ |
| `session_created` | Provider session exists; redirect to `redirectUrl`.                            |
| `already_settled` | Order was already paid/settled.                                                |
| `refunded`        | Order was terminally refunded; do not present it as paid and do not reopen it. |

A new attempt with no configured provider returns `402 payment_not_configured` before creating an
order or reserving stock; an existing pending order remains bound to its original provider and
reservation. If configured providers cannot process the store currency, checkout returns
`422 provider_currency_unsupported`. A cart change between the initial read and locked order
snapshot returns `409 cart_changed` before order creation or reservation; refresh the cart and retry.
Definitive provider failures return `402 payment_failed` and release the order reservation, while
ambiguous failures return `409 payment_pending` and keep it. This includes successful HTTP replies
with malformed JSON, JSON `null`, invalid shapes, missing fields, or mismatched amount/currency.
No unverified payment or redirect is returned. Retry the unchanged cart with the same bound order
and provider key, or await a verified webhook; do not start another order to resolve ambiguity.
Failed attempts leave current cart
contents available. After a provider session is persisted, checkout removes only unchanged lines
captured by its snapshot; later additions or edits remain in the cart. Provider payloads/client
secrets are never returned.

## Account and admin

- Account: `GET /api/v1/account/orders`, `/account/orders/{orderNumber}`,
  `/account/bookings`, `POST .../cancel|reschedule`,
  `GET /account/deliverables/{id}/download`.
- Admin: orders list/detail/fulfill/cancel, products CRUD (DELETE = archive), inventory adjust,
  booking sessions list/status/reassign, and
  `POST /api/v1/admin/products/{id}/prompts?locale=en|es-MX` for the five deterministic ISS-116
  marketing drafts (no persistence, no LLM call).
- Catalog import: `POST /api/v1/admin/products/import/upload` returns a presigned POST policy, then
  `POST /api/v1/admin/products/import?mode=preview|commit` accepts either `{ "objectKey": ... }`
  (JSON) or a multipart `file`. See "Catalog import: diagnostics vs. failures" below.

### Catalog import: diagnostics vs. failures

A preview always writes nothing. Diagnostics (fixable rows, expected conflicts) stay `200`; only an
unexpected persistence failure is a 5xx. The upload transport does not change the status:

| Situation                                                                                                                                                                | Status | Body                                                                                 |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------ | ------------------------------------------------------------------------------------ |
| Preview read (clean or with bad rows)                                                                                                                                    | `200`  | `{ data: { ok, summary, products, deactivations, issues[] } }`                       |
| Commit applied                                                                                                                                                           | `200`  | `{ data: { ok: true, createdProducts, ..., } }`                                      |
| Retry of the same committed preview                                                                                                                                      | `200`  | same receipt with `replayed: true`; no rows are written again                        |
| Expected conflict (`preview_stale`, `deactivations_unconfirmed`, `sku_conflict`, `slug_conflict`, `stock_out_of_range`, `stock_below_reserved`, category/currency codes) | `200`  | `{ data: { ok: false, issues[] } }` with stable `code`s                              |
| Unique violation after the committed-audit check                                                                                                                         | `409`  | `{ error: { code: "import_commit_conflict", message } }`                             |
| Unexpected commit failure / missing transaction result                                                                                                                   | `500`  | `{ error: { code: "import_commit_failed" \| "import_commit_incomplete", message } }` |

A `5xx` means nothing is _reported_ as applied — the server does not claim a rollback because the
outcome is only proven by the `admin_audit_log` receipt. Re-sending the same `previewToken` after a
`5xx` is safe: the committed receipt replays once and is never written twice. Error messages never
contain SQL, raw rows, object keys, signed URLs or tokens. Validation (`objectKey`, `confirm: true`,
`previewToken`, `categoryMap`/`defaultCategoryId`) happens before any storage read or write; another
actor's key is `404 object_not_found`, and `inventory:manage` is required when the previewed plan
changes stock.

Collaborators receive assigned orders only with **no monetary fields**. Product, inventory, and
reassignment endpoints require admin capabilities and return `403` otherwise. Account resources
verify ownership and return `404` for non-owned identifiers.

`GET /api/v1/admin/orders` and `/api/v1/admin/sessions` accept `limit`/`offset`; sessions
also accept `status`, `from`, and `to`. On both the admin and collaborator branches,
`meta.count` is the total number of rows matching the filters, not the page length. The
collaborator branch always scopes to the caller and ignores a `collaboratorId` query
parameter.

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
  `Vary: Origin, Accept-Language`, `X-Cart-Id` exposed.
- Non-allowlisted origin (when an allowlist is set) → `403` with `Vary: Origin, Accept-Language`.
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

## Troubleshooting

| Symptom                       | Check                                                                                                 |
| ----------------------------- | ----------------------------------------------------------------------------------------------------- |
| Browser preflight fails       | Origin is in `CORS_ALLOWED_ORIGINS` exactly (scheme + host, no trailing slash).                       |
| `401 unauthorized`            | Bearer token expired/logged out; call `/auth/login` again.                                            |
| `404` on storefront pages     | `HEADLESS_STOREFRONT_ONLY=true`; use the admin/API/spec paths.                                        |
| `409 import_commit_conflict`  | Concurrent change during commit; nothing reported as applied, retry the same preview.                 |
| `500 import_commit_failed`    | Unexpected import write failure; check the catalog, then retry the same preview.                      |
| `402 payment_failed`          | Definitive provider rejection; the order was cancelled and stock released.                            |
| `409 cart_changed`            | Refresh the cart and retry; no new order or reservation was created.                                  |
| `409 payment_pending`         | Ambiguous provider outcome; retry or wait for the webhook.                                            |
| `422 consent_required`        | Present both legal controls and send literal true booleans after acceptance.                          |
| `503 legal_unavailable`       | Owner legal readiness/DB availability; do not bypass consent or invent demo.                          |
| `/spec` returns `401`         | `SPEC_PUBLIC_ENABLED=false`; send a staff Bearer token or a session cookie.                           |
| `/spec` returns `403`         | Signed in as a `customer` or `collaborator`; `/spec*` requires `admin`/`owner`.                       |
| Message in the wrong language | Send `?locale=es-MX`, or `Accept-Language: es-MX`. Inspect `/api/v1/errors` for the shipped catalogs. |
| Client shows an old sentence  | `message` is not the contract; branch on `code` (see `/api/v1/errors`).                               |
