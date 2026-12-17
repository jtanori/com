# Integrations Registry & State Machine

## Integration States

Every external integration must report one of three explicit states:

1. `ok`: Configured, authenticated, and operational.
2. `not_configured`: Required environment variables are empty or missing.
3. `fail`: Configured credentials failed authentication or network error.

---

## Service Registry

| Provider               | Purpose                                  | Local Adapter               | Production Target      | Environment Variables                                                                                                                                                                                                                                                                                                                     |
| ---------------------- | ---------------------------------------- | --------------------------- | ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **PostgreSQL**         | Primary Database                         | Docker (`localhost:5433`)   | Neon PostgreSQL        | `DATABASE_URL` (pooled runtime), `DATABASE_URL_UNPOOLED` (direct migrations/admin)                                                                                                                                                                                                                                                        |
| **Mailpit / Resend**   | Transactional email, newsletter, contact | Docker Mailpit (HTTP)       | Resend (HTTPS)         | `EMAIL_PROVIDER` selects (`resend` \| `mailpit`; `smtp` is a legacy alias for Mailpit). `RESEND_API_KEY`, `EMAIL_FROM`, `EMAIL_REPLY_TO`, `MAILPIT_URL`, `EMAIL_ALLOW_MAILPIT_IN_PRODUCTION`, `CONTACT_EMAIL`, `UNSUBSCRIBE_SECRET`. `SMTP_*` are inert (ISS-211, ISS-127, ADR-036). See [email providers](../guides/EMAIL-PROVIDERS.md). |
| **MinIO / S3**         | Object Storage                           | Docker (`localhost:9002`)   | AWS S3 / Cloudflare R2 | `S3_ENDPOINT`, `S3_BUCKET_NAME`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`                                                                                                                                                                                                                                                               |
| **Stripe**             | Payment Processor                        | Mock / Sandbox              | Stripe Production      | `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`                                                                                                                                                                                                                                                                                              |
| **Conekta**            | Payment Processor                        | Mock / Sandbox              | Conekta Production     | `CONEKTA_PRIVATE_KEY`, `CONEKTA_WEBHOOK_SECRET` (legacy fallback: `CONEKTA_SECRET_KEY`)                                                                                                                                                                                                                                                   |
| **OpenAI / Anthropic** | AI Deliverables                          | Deterministic Test Provider | Real LLM Provider      | `LLM_PROVIDER`, `LLM_API_KEY`, `LLM_MODEL`                                                                                                                                                                                                                                                                                                |

**Neon endpoints (ISS-123):** the runtime uses the pooled `-pooler` URL. Migrations,
Drizzle Kit, and admin scripts resolve `DATABASE_URL_UNPOOLED` (fallbacks
`DIRECT_DATABASE_URL`, `POSTGRES_URL_NON_POOLING`, then `DATABASE_URL`). A pooled URL used
for migrations is a configuration error; the migration-safety audit warns. See
`docs/guides/DATABASE-MIGRATIONS.md`.

**Deployment path (ISS-128):** production deploys only from a `v*` release or manual
dispatch. The release workflow asserts CI for the exact SHA, creates a Neon branch (or
verified encrypted dump), applies expand migrations through the direct URL, creates a
Vercel deployment for that SHA through the API, polls to `READY`, smokes the production
URL, and records evidence. Contract migrations use a separate manual workflow. Runtime
variables live in Vercel; deploy/migration credentials live in the protected GitHub
`production` environment.

---

## Outbound Payment Endpoints

Payment adapters create payment sessions server-side with native `fetch`; no provider SDKs are
installed.

| Provider    | Endpoint                                           | Request encoding                    | Auth / required headers                                                              | Idempotency       | Required env var      |
| ----------- | -------------------------------------------------- | ----------------------------------- | ------------------------------------------------------------------------------------ | ----------------- | --------------------- |
| **Stripe**  | `POST https://api.stripe.com/v1/checkout/sessions` | `application/x-www-form-urlencoded` | `Authorization: Bearer <secret>`                                                     | `Idempotency-Key` | `STRIPE_SECRET_KEY`   |
| **Conekta** | `POST https://api.conekta.io/orders`               | `application/json`                  | `Authorization: Bearer <private key>`, `Accept: application/vnd.conekta-v2.1.0+json` | `Idempotency-Key` | `CONEKTA_PRIVATE_KEY` |

Both adapters use a 30-second timeout and require a non-empty idempotency key. A missing key in
`.env.local` returns `{ status: "not_configured" }` without making a request. A configured provider
fails closed with a structured `PaymentProviderError`; it never falls back to the test provider.

A request that may have left the process without a stored session is reconciled by the recovery
sweep: it replays with the original `Idempotency-Key` and the identical body (same `success_url`,
`cancel_url` and line items) or retrieves the session by id. A provider answer of "paid" is never
released — it is escalated to an operator (`docs/domains/payments.md`, ADR-047).

Stripe uses hosted Checkout Sessions with `success_url` / `cancel_url` built from `APP_URL` (with
`NEXT_PUBLIC_APP_URL` accepted as a fallback), locale, and the order number. Conekta uses its hosted
checkout URL. Stripe supports `USD` and `MXN`; Conekta supports `MXN` only. Checkout validates the
selected provider against the store currency profile locked in the order transaction before it
writes the order or reserves stock. An order is bound to that provider before the remote request; a
retry cannot switch provider midway through a pending attempt.

Guest-cart session preparation is a first-party cookie-only action; it does not call a payment
provider, create an order, or reserve stock. It is separate from checkout/provider idempotency.

A new checkout with no configured provider fails before creating an order or reserving stock.
An existing pending order whose bound provider becomes unconfigured retains its reservation and
original provider/key for recovery; it cannot switch providers. The cart is cleared only after a
verified session is persisted. Local development and CI therefore need no fake provider keys.

Provider idempotency is scoped per order (`checkout_<orderId>`). A definitive failure cancels the
order and releases stock, and the next submit creates a fresh order attempt and provider key.
Ambiguous failures—including timeout/network/5xx/429, incomplete 2xx responses (including malformed JSON, JSON `null`, arrays or primitives), or a response whose
amount/currency cannot be reconciled—keep the order pending and reservation intact; retry with the
same order and key rather than creating another session or releasing stock. The web action emits
typed `payment_pending`; the headless endpoint maps it to HTTP 409 without creating an unverified
payment row or returning a redirect.
Serialization regressions use intercepted HTTP with real PostgreSQL; signed webhook regressions and
authorized provider sandbox acceptance are separate evidence, not implied by a synthetic 2xx.

Checkout and webhooks lock the order and validate provider plus amount/currency against its immutable
snapshot. `payments.external_id` is unique globally; historical orders may retain separate rows for
related provider identifiers. The service links only explicit identifiers/aliases from the signed
Stripe session/event (session, PaymentIntent, or charge) and never chooses an unrelated row by
order/provider alone. Every primary identifier and every payload alias is an ownership claim: primary
`external_id` ownership is global, payload-alias ownership is scoped to the claiming provider; claiming
another order's identifier raises `external_id_conflict` (session persistence) or a 400
`WebhookValidationError` (signed event) before any state change, serialized per (provider, identifier)
under the order lock with the advisory lock taken before any payment row lock in both entry points
(#297). It preserves external IDs and money snapshots, rejects conflicting rows,
and does not require a one-row-per-order migration in this rollout. The created session and verified
aliases live in `payments.payload`; that is also the only home for `clientSecret` / `redirectUrl`.
A verified full refund of a `pending_payment` order is terminal: the order becomes `refunded`, its
reservation is released, and its pending booking holds are cancelled in the same transaction; linked
historical session/intent rows are reconciled transitively to one terminal status when aliases prove
they are the same payment (#293). Checkout replay of a `refunded` order keeps it closed and returns
the distinct `paymentStatus=refunded` outcome instead of `already_settled`; a refund that commits
while a checkout's provider request is in flight yields the same outcome without binding the session
or clearing the cart — whether the provider call then fails definitively, times out, or returns
another error — and redelivery of a refund event acknowledged by a pre-#293 handler completes the
terminal transition once. Readers that predate the `refunded` replay outcome are not eligible
rollback targets once an order is closed this way; if a rollback happens before the first refund, the
refund-aware webhook must stay active (or refund events must be paused and replayed) because the old
handler acknowledges a refund without closing the order and redeploying this build only repairs that
state if the event is redelivered.

Inbound webhooks verify the raw body with HMAC-SHA256 before parsing. The verification secret is
resolved per request by `src/modules/payments/webhook-verification.ts` — one fail-closed policy
shared with the release preflight and env promotion: in deployed environments missing, blank or
development-only material refuses verification (FE-SETTLE AC-01), with the documented Conekta
legacy precedence `CONEKTA_WEBHOOK_SECRET` → `CONEKTA_SECRET_KEY` retained (ISS-122). Settlement
requires verified positive payment evidence per event type; a completed hosted session alone never
marks an order paid (FE-SETTLE AC-03), and missing/malformed/contradictory evidence is rejected
before any state change so it cannot suppress a later valid event (FE-SETTLE AC-02). See
[the payments domain doc](../domains/payments.md) for the classification matrix and the
zero-total `no_payment_required` policy.

**Implemented:** locked order → provider binding → remote session → `payments.payload` →
redirect/cancel URL, with definitive failures cancelling/releasing stock and ambiguous failures
keeping the reservation. The webhook snapshot gate rejects mismatched money before recording the
event. The checkout page consumes `redirectUrl` (ISS-105 client half; PR #34).

## Headless API Transport (ADR-031)

`/api/v1/*` and `/spec*` are first-party HTTP surfaces, not external integrations. They reuse the
existing domain services (no second commerce implementation) and add:

| Concern         | Contract                                                                                                                              |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Auth            | `Authorization: Bearer <sessions.token>` first, existing cookie as fallback.                                                          |
| Cart            | `X-Cart-Id` header (cookie-free); every cart/checkout response returns the id.                                                        |
| CORS            | `CORS_ALLOWED_ORIGINS` allowlist; reflected origin + `Vary: Origin` + credentials; no wildcard-with-credentials; `OPTIONS` preflight. |
| Spec            | `GET /spec` (OpenAPI 3.1 JSON) and `GET /spec/agent` (Markdown recipes). `SPEC_PUBLIC_ENABLED=false` requires an admin Bearer token.  |
| API-only mode   | `HEADLESS_STOREFRONT_ONLY=true` 404s public storefront pages, keeps admin/login/API/spec.                                             |
| Revenue opacity | Collaborator `/api/v1/admin/*` responses omit all monetary fields; provider payloads are never exposed.                               |

All scoped endpoints are shipped: newsletter signup uses the ISS-114 backend, and the admin
product prompt drafts use the ISS-116 deterministic builder. See `docs/guides/HEADLESS-API.md`.

## Production release audit (ISS-118)

`scripts/release-audit.sh` validates the production env contract for every integration above:
database/URL/https, Stripe/Conekta webhook secrets when enabled (evaluated with the same fail-closed
policy the adapters enforce per request — the preflight is a release gate, not the runtime control),
cron secret, S3 credentials
(no dev defaults), an email transport that can actually deliver (ISS-211), and optional
LLM/analytics warnings. It also checks log hygiene,
committed credentials, the `OPENAI_*` boundary, migration journal/applied state, destructive-op
annotations, and an empty `VERIFICATION-DEBT.md`. `.github/workflows/release.yml` is the sole
`environment: production` path and uploads `reports/release-audit.md`.

## Legal readiness and checkout (ISS-126)

Compliance is an internal DB-backed domain, **not** an external legal service or
certification. Owner dashboard and `check-legal-compliance.ts` use the same pure
both-locale evaluator. The CLI uses an explicit direct URL, fails unknown mode
closed, and is required by release audit/preflight plus the post-migration gate.
No new provider, secret, SDK or legal-mode environment variable is introduced.

Web/API checkout requires terms/privacy acceptance and resolves current versions
on the server for new orders before order/provider work (API missing acceptance
422; live-unready or unavailable state 503). Existing settled/pending replays
retain the original acceptance and do not consult today's legal readiness;
literal acceptance and input validation still apply. Cancelled retries creating
new orders must pass current readiness. Orders store immutable acceptance snapshots; demo IDs
are explicitly prefixed. This is an intentional pre-launch API contract change;
OpenAPI and the agent builder pack document it. Contact/newsletter integrations
and marketing consent remain ISS-127.

Payment webhook routes distinguish typed validation errors from unexpected processing failures; the latter return a generic 500 without internal details.

## Direct-to-storage presigned catalog import uploads (ADR-045)

`POST /api/v1/admin/products/import/upload` (`catalog:manage`) issues a 10-minute
presigned S3/MinIO POST policy (`@aws-sdk/s3-presigned-post`) scoped to
`imports/<actorUserId>/<uuid>/<sanitized-filename>`, enforcing `1..10_000_000`
bytes (`content-length-range`) and a server-canonicalized `Content-Type` on the
private bucket (`S3_BUCKET_NAME`, never public read/list).

The browser uploads directly to S3/MinIO (requiring bucket `POST` CORS and a
matching `connect-src` CSP origin via `S3_ENDPOINT` + `S3_FORCE_PATH_STYLE`),
then passes `{ objectKey }` to `POST /api/v1/admin/products/import`. The server
validates key ownership, checks `HeadObject` (`getObjectInfo`) and a bounded
stream download (`downloadFileBounded`, max 10 MB), deletes the temporary object
best-effort after a successful commit, and relies on an `imports/` lifecycle
expiration rule (`Days: 1`, `NoncurrentVersionExpiration: 1`) to clean up
abandoned uploads. S3 rounds expiration to the next midnight UTC and applies it
asynchronously, so an abandoned upload can remain for roughly 24 to 48 hours.
The `multipart/form-data`
path remains active for direct API clients and for automatic fallback on files
`<= 4_000_000` bytes when storage is unavailable. Browser presigned `POST`
uploads require AWS S3 or MinIO (Cloudflare R2 `PUT` support is tracked in
`#244`).
