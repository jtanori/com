/**
 * Markdown "agent builder pack" served at `/spec/agent` (ISS-119 / ADR-031).
 * Pure string builder: no DB, no Next imports. The base URL is injected by the
 * route from the request origin or `NEXT_PUBLIC_APP_URL`.
 */
export function buildAgentSpec(baseUrl: string): string {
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
- Carts accept \`X-Cart-Id: <cartUuid>\`. Every cart/checkout response returns the
  current cart id in the body and in the \`X-Cart-Id\` response header.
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
- Quantity checks aggregate stock across all customized sibling lines for a variant. Populated carts
  cannot be relabeled to a different store currency; refresh or explicitly clear an incompatible cart.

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

Checkout semantics (ISS-105 contract):

| \`paymentStatus\` | Meaning | Client action |
|---|---|---|
| \`session_created\` | Provider session exists | Redirect to \`redirectUrl\` |
| \`already_settled\` | Order already paid/settled | Show the order confirmation |
| \`refunded\` | Order was fully refunded before settlement; terminal and never reopened | Show the order page without a placed/paid confirmation |

When no provider is configured, checkout returns \`402 payment_not_configured\` before creating an order or reserving stock; the cart remains unchanged. If configured providers cannot process the store currency, the response is \`422 provider_currency_unsupported\`. A definitive provider failure also returns \`402 payment_failed\` and releases the order reservation. A cart change between the initial read and locked order snapshot returns HTTP 409 cart_changed before order or reservation creation; refresh and retry. An ambiguous failure (including malformed JSON, JSON null, invalid shapes, missing fields or amount/currency mismatch in a provider 2xx reply) returns no unverified payment or redirect. Retry the unchanged cart with the original bound order/provider key, not a new order. It keeps the order \`pending_payment\` and returns \`409 payment_pending\`. After a provider session is persisted, checkout removes only unchanged lines captured by its snapshot; later additions or edits remain in the cart. Provider payloads (including client secrets) are never returned by this API.

## Recipes

### Option 1 — Public storefront only

Build the catalog, product detail, cart, booking availability, checkout, contact, and
account pages. Staff use the built-in admin at \`${baseUrl}/en/admin\`.

1. \`GET /api/v1/catalog/products\` and \`GET /api/v1/catalog/products/{slug}\`.
2. \`GET|POST|PATCH|DELETE /api/v1/cart\` with \`X-Cart-Id\`.
3. \`GET /api/v1/booking/slots\`, then \`POST /api/v1/booking/reserve\` when authenticated.
4. \`POST /api/v1/checkout\` and handle the three \`paymentStatus\` states plus structured errors.
5. \`POST /api/v1/auth/login\` for the customer portal.
6. \`POST /api/v1/newsletter\` and \`POST /api/v1/contact\` for lead capture.

### Option 2 — Public storefront + customer portal

Everything in Option 1, plus:

- \`GET /api/v1/account/orders\` and \`/account/orders/{orderNumber}\`.
- \`GET /api/v1/account/bookings\`, \`POST .../cancel\`, \`POST .../reschedule\`.
- \`GET /api/v1/account/deliverables/{id}/download\` for presigned asset URLs.
- Admin remains the built-in UI at \`${baseUrl}/en/admin\`.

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
| 409 | cart_changed / \`payment_pending\` / \`insufficient_stock\` / \`booking_conflict\` / \`booking_cart_add_failed\` / \`booking_payment_pending\` | Cart snapshot, ambiguous payment, stock, or booking conflict |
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
  selectedOptions: Array<{ optionId: string; optionName: string; valueType: string; valueLabel?: string; text?: string; priceDeltaInCents: number }>;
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
