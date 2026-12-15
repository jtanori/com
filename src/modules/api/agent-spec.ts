import { localePath, storefront } from "@/i18n/paths";

/**
 * Markdown "agent builder pack" served at `/spec/agent` (ISS-119 / ADR-031).
 * Pure string builder: no DB, no Next imports. The base URL is injected by the
 * route from the request origin or `NEXT_PUBLIC_APP_URL`.
 */
export function buildAgentSpec(baseUrl: string): string {
  const adminUrl = `${baseUrl}${localePath(storefront.defaultLocale, "/admin")}`;
  return `# Commerce Starter — Headless Agent Builder Pack

Base URL: \`${baseUrl}\`

This document is machine-oriented. It describes the shipped \`/api/v1/*\` contract and
three build recipes. Fetch \`${baseUrl}/spec\` for the full OpenAPI 3.1 document.

## Transport contract

- All responses are JSON except \`/spec/agent\` (Markdown).
- Success bodies are wrapped in \`{ "data": ... }\`; lists add \`{ "meta": ... }\`.
- Errors use \`{ "error": { "code": string, "message": string, "details"?: unknown } }\`.
  \`code\` is the contract; \`message\` is localized. Choose the language with
  \`?locale=en|es-MX\`, the \`NEXT_LOCALE\` cookie, or \`Accept-Language\` (in that order), and
  fetch \`${baseUrl}/api/v1/errors\` for every code with its status and both messages.
- Auth accepts **either** \`Authorization: Bearer <sessionToken>\` **or** the existing
  \`commerce_session_user\` cookie. Bearer is the only cross-origin-safe option.
- Guest carts accept \`X-Cart-Id: <cartUuid>\`. Cart and checkout successes return
  the \`X-Cart-Id\` header. Only cart bodies include \`data.cartId\`; keep it across errors.
  An empty cart reports the configured currency or \`null\`, never a locale default.
- No endpoint requires a cookie. External SPAs/SSR apps can operate with Bearer + \`X-Cart-Id\`.

## Authentication

### Register

\`\`\`bash
curl -s ${baseUrl}/api/v1/auth/register \\
  -H 'content-type: application/json' \\
  -d '{"email":"buyer@example.com","password":"correct-horse-battery"}'
\`\`\`

Returns \`{ data: { token, expiresAt, user } }\` and also sets the session cookie.

### Login (password + optional TOTP)

\`\`\`bash
curl -s ${baseUrl}/api/v1/auth/login \\
  -H 'content-type: application/json' \\
  -d '{"email":"buyer@example.com","password":"correct-horse-battery","totpCode":"123456"}'
\`\`\`

- Without MFA, omit \`totpCode\`.
- With MFA enabled, omitting the code returns \`401 mfa_required\`; an invalid code returns
  \`401 invalid_totp\`.
- Persist \`token\` and send it as \`Authorization: Bearer <token>\` on every authenticated call.

### Current user / logout

\`\`\`bash
curl -s ${baseUrl}/api/v1/auth/me -H "Authorization: Bearer $TOKEN"
curl -s -X POST ${baseUrl}/api/v1/auth/logout -H "Authorization: Bearer $TOKEN"
\`\`\`

Tokens are opaque rows in \`sessions\` with a 30-day expiry. Logout deletes the row.

## Browse → cart

\`\`\`bash
# 1. Browse (public)
curl -s '${baseUrl}/api/v1/catalog/products?q=hoodie&productType=physical'

# 2. Create/read a cart (no cookie needed)
curl -s ${baseUrl}/api/v1/cart -H "Authorization: Bearer $TOKEN"
# -> data.cartId + X-Cart-Id response header

# 3. Add an item (ISS-115 customizations use option-id references)
curl -s ${baseUrl}/api/v1/cart \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "X-Cart-Id: $CART_ID" \\
  -H 'content-type: application/json' \\
  -d '{"variantId":"<variant-uuid>","quantity":1,"selectedOptions":{"<option-uuid>":{"valueId":"<value-uuid>"}}}'
\`\`\`

- \`PATCH /api/v1/cart\` with \`{ itemId, quantity }\` updates a line. It requires an existing cart
  and never creates one (\`404 cart_not_found\`).
- \`DELETE /api/v1/cart\` takes exactly one intent: \`{ itemId }\` removes a line, \`{ clear: true }\`
  empties the cart. Empty, mixed, \`clear: false\`, or unknown fields are \`400 validation_error\`;
  a missing cart is \`404\`, and a delete never creates one. Removing one line preserves its siblings.
- \`GET /api/v1/cart\` still bootstraps a cart when none exists (v1 compatibility), and \`POST\` may
  create one on the first add. \`PATCH\` and \`DELETE\` never initialize a cart.
- Prices are always server-authoritative; client input never carries labels or deltas. Cart
  responses include a monotonic server-owned \`revision\`; for the same \`cartId\`, ignore a response
  whose revision is lower than the last applied one. \`selectedOptionRefs\` are validated edit
  references, and the private guest-session cookie value is never returned.
- Authenticated user first, otherwise guest header before guest cookie. Read/create the
  guest cart **before** adding. Do not discard its ID, retry a POST automatically, or
  match a deleted line by variant. Read again after an error, lost reply or tab change.
- Use the returned line UUID even when sibling customizations share a variant. Stock
  applies to their sum. Option references are normalized; text is trimmed. Show the
  returned line total, not the base price alone. An inactive line is removable by UUID.
- A retired variant returns 404 for a direct add, slot lookup or new hold. For an
  already held booking, \`409 booking_cart_add_failed\` means this attachment rolled
  back. Only \`error.details.holdReleased === true\` confirms release. Otherwise check
  the cart and the exact booking before reserving again; a timeout is not a rollback.

## Product titles

Admin product POST and PATCH require \`title\`, \`slug\` and \`vari
- Quantity checks aggregate stock across all customized sibling lines for a variant. Populated carts
  cannot be relabeled to a different store currency; refresh or explicitly clear an incompatible cart.
ants\`. Titles
are trimmed before the 1–255 length check; interior spaces are kept. A blank
title returns 400 \`validation_error\`. Import preview and commit reject a file
with an invalid title rather than applying only some products.

Public products with inactive categories have \`category: null\` but are not
archived by category deactivation. Do not link to an old category slug.

## Product images

Use the returned image \`url\` as-is: a stable public path or an existing HTTP(S)
URL, not a private object key. The public image route accepts UUIDs in either
case. A malformed UUID returns 400; an archived product, mismatched image or
unowned object returns 404. Legacy external images redirect (302).

With \`catalog:manage\`, upload to \`POST /api/v1/admin/products/{id}/images\`
(multipart \`file\` and optional \`altText\` or raw bytes; 5 MiB, 10 per product).
Use the returned image UUID to DELETE the image under that same gallery. Both 204
and 202 mean detached; 202 means file cleanup is queued. Do not repeat the DELETE.
A rollback freeze returns \`503 image_cleanup_frozen\` without detaching the image.
On product PATCH, omitting \`images\` preserves the gallery; supplying external URLs
replaces the rows. Sort order defaults to zero. Ties keep input order, then
positions are numbered from zero. Do not send an upload's public path back as a replacement URL.

## Newsletter

\`\`\`bash
curl -s ${baseUrl}/api/v1/newsletter \\
  -H 'content-type: application/json' \\
  -d '{"email":"subscriber@example.com","source":"footer"}'
\`\`\`

Returns \`201 { data: { status: "subscribed" } }\` for a new address and
\`200 { data: { status: "duplicate" } }\` for a repeat (case-insensitive). Invalid emails return
\`400 invalid_email\`. The optional \`website\` honeypot field is dropped silently.

## Booking hold → checkout

\`\`\`bash
# 1. Availability (public)
curl -s '${baseUrl}/api/v1/booking/slots?variantId=<variant-uuid>&start=2026-12-10T00:00:00Z&end=2026-12-17T00:00:00Z'

# 2. Reserve a 15-minute pending hold (authenticated customer)
curl -s ${baseUrl}/api/v1/booking/reserve \\
  -H "Authorization: Bearer $TOKEN" \\
  -H 'content-type: application/json' \\
  -d '{"variantId":"<variant-uuid>","scheduledStartAt":"2026-12-10T15:00:00Z","scheduledEndAt":"2026-12-10T15:30:00Z"}'

# 3. Add the reserved slot to this customer's cart (booking holds expire after 15 minutes)
curl -s ${baseUrl}/api/v1/cart \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "X-Cart-Id: $CART_ID" \\
  -H 'content-type: application/json' \\
  -d '{"variantId":"<variant-uuid>","quantity":1,"bookingNumber":"<bookingNumber-from-reserve>"}'

# 4. Check out before the hold expires
curl -s ${baseUrl}/api/v1/checkout \\
  -H "Authorization: Bearer $TOKEN" \\
  -H "X-Cart-Id: $CART_ID" \\
  -H 'content-type: application/json' \\
  -d '{"shippingAddress":{"fullName":"Ada Lovelace","line1":"1 Analytical Way","city":"Austin","state":"TX","postalCode":"78701","country":"US"},"paymentProvider":"stripe","acceptTerms":true,"acceptPrivacy":true}'
\`\`\`

Step 3 is mandatory and exact: a booking line is accepted **only** together with the
\`bookingNumber\` returned by step 2, owned by the bearer of the token. There is no
"variant-only" booking line — the server never pairs a line with "some" hold for the same
variant, because several holds for one variant can exist at the same time. Failures are
fixed codes you can branch on, and the recovery is the same for all of them: reserve a new
slot, then add that new \`bookingNumber\`.

| Code (step 3) | HTTP | Meaning and next action |
|---|---|---|
| \`booking_conflict\` | 409 | The line has no usable hold: no \`bookingNumber\`, the hold expired, or it was already consumed. Reserve a new slot. |
| \`not_found\` | 404 | The \`bookingNumber\` is unknown or belongs to another customer. Never retry it; reserve your own slot. |
| \`booking_cart_add_failed\` | 409 | The hold was valid but the line could not be written. The hold was already released, so a plain retry fails — reserve a new slot first. |
| \`authentication_required\` | 401 | A \`bookingNumber\` was sent without a bearer token. |

After the cutover migration \`0028_booking_cart_item_link\`, a cart line written by the older
flow carries no hold link at all. Checkout refuses it with \`409 booking_conflict\` and
changes nothing (no order, no payment, no inventory movement). The documented recovery is to
remove that line from the cart and repeat steps 2–4; never try to "repair" a line by
guessing a hold.

Checkout requires explicit \`acceptTerms: true\` and \`acceptPrivacy: true\` on every request
(ISS-126, intentional pre-launch contract change). Present locale-specific terms/privacy
links outside checkbox labels and unchecked required controls. Missing/false acceptance returns \`422 consent_required\`.
Versions and acceptance time are resolved server-side, never accepted from the client;
booking checkout uses the same path. Only new orders (including cancelled retries) resolve
current readiness/versions; settled/pending replays retain original consent even if legal
later becomes unready. Mandatory acceptance and input validation still apply to replays.
Unavailable/unknown/live-unready legal data returns \`503 legal_unavailable\` for new orders.
Demo orders use \`demo:\`-prefixed versions and are not live consent.
This consent does not opt the buyer into marketing.

Supply an assigned ISO 3166-1 alpha-2 country code on \`shippingAddress\` and
any supplied \`billingAddress\`. Omit billing to use shipping. The server trims
and uppercases (\`mx\` → \`MX\`), never truncates or guesses. Missing, blank or
invalid codes return 400 \`validation_error\` with no order or payment attempt.
Correct the field in place; never put address data in URLs or logs.

On \`409 variant_inactive\`, no new order was created. Match
\`error.details.variantId\` against the cart items. Offer removal using each
matching line's \`id\` as \`itemId\`; never substitute another variant or clear
the entire cart. This is not an ambiguous payment outcome.

Checkout semantics (ISS-105 contract):

| \`paymentStatus\` | Meaning | Client action |
|---|---|---|
| \`session_created\` | Provider session exists | Redirect to \`redirectUrl\` |
| \`already_settled\` | Order already paid/settled | Show the order confirmation |
| \`refunded\` | Order was fully refunded before settlement; terminal and never reopened | Show the order page without a placed/paid confirmation |

- Without credentials a new attempt returns \`402 payment_not_configured\` before creating an order or reserving stock. Configured but incompatible providers yield \`422 provider_currency_unsupported\`. If the bound provider loses credentials, a pending order keeps its reservation and returns \`402 payment_not_configured\`; restore the same provider.
- \`409 cart_changed\`: the basket changed before creation or the buyer does not match. Re-read the cart and check the active account or guest email. Do not switch identities to recover an order.
- \`409 checkout_reconciliation_required\`: the changed basket overlaps an earlier checkout. Stop and check the original order with the store. Do not clear and rebuild the cart or automatically retry.
- \`409 payment_pending\`: another submit is in flight or the outcome is unclear. This includes a provider 2xx with invalid JSON, JSON null, missing fields or an amount/currency mismatch. Session persistence or cleanup may also be unconfirmed. Do not assume success, cancel, clear the cart or automatically resubmit. Reconcile first. With the same buyer and cart unchanged, retrying reuses the bound provider and key. A disjoint basket can start a different order. Resolve \`409 payment_snapshot_conflict\` with the operator before continuing.
- \`402 payment_failed\`: definitive failure. The reservation is released; the next attempt requires a fresh check. A provider redirect is not evidence of settlement.

After session persistence or settled recovery checkout consumes at most the purchased quantities once, by original line ID. Later increments keep their options under a new line ID. New lines and remove/re-add replacements survive. Refetch the cart before editing it; do not clear it on return. Provider payloads (including client secrets) are never returned by this API. Cleanup consumes only unchanged lines captured by its snapshot; a refunded order is terminal and never reopens.

## Recipes

### Option 1 — Public storefront only

Build the catalog, product detail, cart, booking availability, checkout, contact, and
account pages. Staff use the built-in admin at \`${adminUrl}\`.

1. \`GET /api/v1/catalog/products\` and \`GET /api/v1/catalog/products/{slug}\`.
2. \`GET|POST|PATCH|DELETE /api/v1/cart\` with \`X-Cart-Id\`.
3. \`GET /api/v1/booking/slots\`, reserve while authenticated and attach the returned
   \`bookingNumber\` via \`POST /api/v1/cart\` before checkout.
4. \`POST /api/v1/checkout\` and handle the three \`paymentStatus\` states plus structured errors.
5. \`POST /api/v1/auth/login\` for the customer portal.
6. \`POST /api/v1/newsletter\` and \`POST /api/v1/contact\` for lead capture.

### Option 2 — Public storefront + customer portal

Everything in Option 1, plus:

- \`GET /api/v1/account/orders\` and \`/account/orders/{orderNumber}\`.
- \`GET /api/v1/account/bookings\`, \`POST .../cancel\`, \`POST .../reschedule\`.
- \`GET /api/v1/account/deliverables/{id}/download\` for presigned asset URLs.
- Admin remains the built-in UI at \`${adminUrl}\`.

### Option 3 — Full public + customer + admin UI

Everything in Option 2, plus the admin/collaborator API:

- Orders: \`GET /api/v1/admin/orders\`, \`GET /api/v1/admin/orders/{orderNumber}\`,
  \`POST .../fulfill\`, \`POST .../cancel\`.
- Products: \`GET|POST /api/v1/admin/products\`, \`POST /api/v1/admin/products/import/upload\` (presigned POST intent) + \`POST /api/v1/admin/products/import?mode=preview|commit\` (JSON \`{ objectKey }\` or multipart \`file\`; upserts by slug/SKU), \`GET|PATCH|DELETE /api/v1/admin/products/{id}\`,
  \`POST /api/v1/admin/products/{id}/prompts?locale=en|es-MX\` for the five deterministic
  marketing drafts.
- Inventory: \`POST /api/v1/admin/inventory/{variantId}/adjust\`.
- Sessions: \`GET /api/v1/admin/sessions\`, \`GET|PATCH /api/v1/admin/sessions/{bookingNumber}\`,
  \`POST .../reassign\`.

**Revenue opacity is enforced server-side.** A collaborator Bearer token calling
\`/api/v1/admin/*\` receives assigned orders only, with no \`subtotalInCents\`,
\`totalInCents\`, line-item prices, payment amounts, or revenue aggregates. Product,
inventory, and reassignment endpoints return \`403\` for collaborators.

## Error codes

| HTTP | Code | Typical cause |
|---|---|---|
| 400 | \`validation_error\` / \`invalid_json\` | Zod/shape failure |
| 401 | \`unauthorized\` / \`mfa_required\` / \`invalid_totp\` | Missing/expired token or MFA |
| 402 | \`payment_not_configured\` / \`payment_failed\` | No provider configured or definitive provider failure |
| 403 | \`forbidden\` | Missing RBAC capability |
| 404 | \`not_found\` / \`*_not_found\` | Missing or non-owned resource |
| 409 | \`cart_changed\` / \`checkout_reconciliation_required\` / \`payment_pending\` / \`insufficient_stock\` / \`booking_conflict\` / \`booking_payment_pending\` | Cart snapshot, ambiguous payment, stock, or booking conflict |
| 409 | \`currency_unconfigured\` / \`currency_mismatch\` / \`shipping_unconfigured\` | Missing store policy or incompatible cart denomination |
| 409 | \`variant_inactive\` | A selected variant was retired before a quantity increase or new order |
| 409 | \`booking_cart_add_failed\` | Verified cart rollback; inspect \`error.details.holdReleased\` |
| 422 | \`consent_required\` / \`provider_currency_unsupported\` | Acceptance missing or provider cannot process the currency |
| 502 | \`payment_provider_error\` | Provider rejected the request |
| 503 | \`legal_unavailable\` | Legal state unknown or live policies not ready |
| 410 | \`expired_token\` | Email verification/change link expired |

Every code, its canonical status and its \`en\`/\`es-MX\` text: \`GET /api/v1/errors\`
(\`?code=<code>\` narrows, \`?format=flat\` returns \`{ locale: { code: message } }\`).
Validation failures return \`400 validation_error\` with
\`details: { issues: [{ path, code }], fields: [...] }\` — no prose, no echoed input.

## CORS

Set \`CORS_ALLOWED_ORIGINS=https://app.example.com,https://www.example.com\`. Allowlisted
origins are reflected with \`Vary: Origin, Accept-Language\` and credentials; wildcard-with-credentials is never
emitted. Requests from non-allowlisted browser origins are rejected. Server-to-server calls
without an \`Origin\` header are unaffected.

## Deferred endpoints

None. The full ISS-119 surface is shipped, including newsletter signup and the admin product
prompt drafts.

## TypeScript types

\`\`\`ts
export interface ApiEnvelope<T> { data: T; meta?: Record<string, unknown> }
export interface ApiErrorBody { error: { code: string; message: string; details?: unknown } }

export interface AuthSession {
  token: string;
  expiresAt: string;
  user: { id: string; email: string; role: "customer" | "collaborator" | "admin" | "owner" };
}

export interface CartItem {
  id: string;
  isActive: boolean;
  variantId: string;
  productType: "physical" | "digital" | "booking" | "service";
  bookingNumber?: string;
  quantity: number;
  productTitle: string;
  variantName: string;
  sku: string;
  unitPriceInCents: number;
  optionsDeltaInCents: number;
  totalPriceInCents: number;
  currency: string;
  availableStock: number;
  selectedOptions: Array<{ optionId: string; optionName: string; valueType: string; valueId?: string; valueLabel?: string; text?: string; priceDeltaInCents: number }>;
  selectedOptionRefs: Record<string, { valueId: string } | { text: string }>;
}

export interface Cart {
  cartId: string;
  userId: string | null;
  revision: number;
  currency: string | null;
  itemCount: number;
  subtotalInCents: number;
  items: CartItem[];
}

export interface CheckoutResult {
  orderNumber: string;
  redirectUrl: string | null;
  paymentStatus: "session_created" | "already_settled" | "refunded";
  provider: "stripe" | "conekta";
  order: OrderSummary | null;
}

export interface OrderSummary {
  orderNumber: string;
  status: string;
  currency: string;
  customerEmail: string | null;
  assignedToUserId: string | null;
  createdAt: string;
  updatedAt: string;
  subtotalInCents?: number;
  taxInCents?: number;
  shippingInCents?: number;
  totalInCents?: number;
}

export interface OrderItem {
  id: string;
  productTitle: string;
  variantName: string;
  sku: string;
  quantity: number;
  optionsSnapshot: Array<{
    optionId: string;
    optionName: string;
    valueType: string;
    valueLabel?: string;
    text?: string;
    priceDeltaInCents: number;
  }>;
  unitPriceInCents?: number;
  totalPriceInCents?: number;
}
\`\`\`

The optional money fields on \`OrderSummary\`/\`OrderItem\` are absent for collaborator
responses by design.
`;
}
