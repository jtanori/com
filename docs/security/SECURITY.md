# Security Posture

Scope: authentication, authorization, input validation, payments, background endpoints, secrets handling.
Evidence lives in the referenced modules and their tests; this document records controls and known risks.

## Authentication and sessions

- scrypt password hashing (`scrypt:salt:key`, 16-byte salt, 64-byte key), timing-safe comparison,
  legacy 2-part hash compatibility in `identity/auth-session.ts`.
- Session cookie `commerce_session_user`: opaque, DB-backed session token — the cookie carries no
  identity or role fields. `httpOnly`, `sameSite=lax`, 30-day expiry (`SESSION_TTL_MS` in
  `modules/identity/service.ts`; `Secure` in production). `getCurrentUser()` re-resolves the token
  through `sessions` + `users` on every request and rejects expired, missing, or inactive users.
- **Auth authority invariant (ISS-124):** the actor's identity and role are always resolved
  server-side from the authenticated session joined to `users` — never from a request body, form
  field, cookie payload, header, JWT claim, `NEXT_PUBLIC_*` value, or client state. The only
  role-like value accepted from a form is the *target* role in user management, validated against
  an allowlist (`isUserRole`) and the actor's capabilities inside `changeUserRole`.
  (Earlier revisions of this document described a cookie-JSON trusted-claim risk in the admin
  layout; that model no longer exists — sessions are opaque tokens and the layout calls
  `getCurrentUser()`, which re-checks the database. Static guard:
  `tests/unit/role-source-static.test.ts`.)

## MFA

- TOTP (RFC 6238, 30s step, 6 digits) with +/-1 step drift tolerance and constant-time comparison.
- Enforced in `loginAction` when `users.mfa_enabled` is true.
- No replay cache: a code remains valid for its whole window (~90s with drift).
- No forced enrolment for privileged roles yet.

## Authorization (RBAC)

- Explicit capability matrix per role (`modules/auth/permissions.ts`); server actions call `assertCan`.
- Roles: `customer`, `collaborator`, `admin`, `owner`. `owner` is the admin superset plus
  `legal:manage` and `owners:manage`; `isStaff`/`assertStaff` express "administrative staff"
  (admin | owner) and replaced the former hard-coded `role === "admin"` checks. A
  `users_role_check` database constraint rejects any role value outside the four.
- Collaborators receive **operational-only** data scoped to assigned orders/bookings; no financial
  totals. Financial visibility is keyed to `orders:view_all` (admin + owner) — never to `isStaff` —
  so collaborator revenue opacity is preserved by construction.
- Admin routes are guarded by `src/app/[locale]/admin/layout.tsx` (staff check) and re-checked in
  every server action/route handler; UI hiding is convenience only.

## Owner governance (ISS-124)

- Only an actor with `owners:manage` may assign or revoke `owner`, or modify an owner row in any
  way (role change, deactivation included). An admin with `users:manage` manages customers,
  collaborators, and admins — never owner rows, through any action path.
- The last **active** owner cannot be demoted or deactivated. Owner mutations run in a transaction
  that locks `app_settings('owner_governance')` with `SELECT ... FOR UPDATE` and re-checks the
  owner count **inside** the lock, so concurrent demotions cannot reach zero owners
  (`tests/integration/admin-rbac.test.ts` proves one-succeeds-one-rejects under contention).
- Every role/active change writes an append-only `admin_audit_log` row (actor, action, entity,
  before/after, timestamp) in the same transaction; the application exposes no update/delete path.
  CLI and break-glass operations record a system actor (`actor_user_id` NULL). Database-level
  UPDATE/DELETE trigger hardening is a recorded follow-up.
- **Bootstrap:** one-time in-app claim at `/{locale}/owner-setup` (noindex, outside the admin
  guard) gated by `OWNER_SETUP_TOKEN` — compared as SHA-256 digests with `timingSafeEqual`, never
  `===`, never logged — rate-limited per user id and IP (5 failures / 15 min), with optional
  `OWNER_SETUP_EMAIL` case-insensitive allowlist. The zero-owner invariant is re-checked inside
  the transaction lock, and the route 404s once any owner exists (token inert; operators remove
  the env var and redeploy). The audited CLI `scripts/promote-owner.ts <email> --confirm` is the
  secondary path (idempotent, refuses inactive/unknown targets, never accepts or creates a
  password); break-glass SQL runbook: `docs/operations/OPERATIONS.md`.
- Development seed only: `npm run db:seed` creates `owner@commerce.local` (dev credentials).
  Both seeders refuse to run when `NODE_ENV=production` or `VERCEL=1` — production creates no
  users via seed (`seed-policy.ts`, unit-tested).

## Input validation

- Zod schemas for checkout, product creation, cart input, and AI job payloads.
- Integer minor units for all money; no floating-point currency math.

## Payments

- Stripe and Conekta webhooks verified with HMAC-SHA256 over the raw body.
- Replay protection ledger `processed_webhook_events(unique provider,event_id)`.
- **Known risk:** webhook secret defaults exist for development; production must set
  `STRIPE_WEBHOOK_SECRET` / `CONEKYA_WEBHOOK_SECRET` (fail-closed guard is recommended when unset).
- Checkout currently creates `pending_payment` orders; outbound intents are pending ISS-105.

## Background endpoints

- `/api/jobs/process` requires `Authorization: Bearer $CRON_SECRET` and returns **503 in production**
  when the secret is unset (fail closed). It performs booking expiry/reminders and queue draining.

## Storage

- Presigned download URLs (default 1h TTL) via `@aws-sdk/s3-request-presigner`; the storage client never
  exposes credentials to the browser. Local MinIO credentials are development-only.

## Secrets and logging

- `.env.local` is gitignored; `.env.example` documents required variables with empty values.
- LLM fallback warnings log `{provider, model, baseUrl, reason}` and never the API key.
- Dependency audit baseline (12 findings: 7 moderate, 3 high, 2 critical) is recorded in
  `docs/planning/BASELINE.md`; remediation is tracked, not silently ignored.

## Release audit (ISS-118)

`scripts/release-audit.sh` enforces the production safety contract at release time (ADR-030
docs in `OPERATIONS.md`):

- **Env contract:** BLOCK on a missing/localhost `DATABASE_URL`, non-HTTPS/localhost public URL,
  missing or dev-default Stripe/Conekta webhook secrets when the provider is enabled, missing
  `CRON_SECRET`, dev-default S3 credentials, and localhost SMTP. Optional LLM/analytics gaps are
  warnings.
- **Log hygiene:** `check-security-smoke.ts` fails any `console.*` line referencing a
  secret/password/API-key/token variable outside tests. `OPENAI_*` env access is confined to
  `src/modules/ai-deliverables/llm-config.ts` (ISS-108 boundary).
- **Committed credentials:** tracked `.env`, `.env.local`, `.env.production`, `*.pem`, `*.key`,
  `id_rsa`, `id_ed25519`, and `credentials.json` fail the audit; `.env.example` is allowed.
- **Config hygiene:** `src/config/**` must not hardcode localhost service URLs.
- **Migration safety:** every `drizzle` journal entry must have its SQL + snapshot, no SQL file
  may be orphaned, every journaled migration must be applied in the target database (read-only
  count query), and `DROP TABLE`/`TRUNCATE`/`DELETE FROM` require an
  `allow-destructive: <reason>` comment.
- **Verification debt:** `docs/planning/VERIFICATION-DEBT.md` must have no open rows before the
  final release gate.
- **Sole deploy path:** `.github/workflows/release.yml` is the only workflow allowed to use
  `environment: production`; it reads production secrets only in the audit step and uploads
  `reports/release-audit.md`.

## Session tokens

The `commerce_session_user` cookie contains an opaque random token (`sessions.token`),
never user identity fields. Validation joins `sessions` to `users`, rejects expired
rows, and rejects `users.is_active = false`. Login rotates the token; logout deletes
the row. TTL is 30 days for both the row and the cookie; the cookie is HTTP-only,
SameSite=Lax, and `Secure` in production. Authorization is always re-checked
server-side per page/action (`can(...)`), independent of layout guards.

## Commerce dashboard RBAC (ISS-117)

The admin portal re-checks capabilities **per page and per action**, independent of
the layout guard (ADR-005):

- Pages: `/admin/orders*` and `/admin/products*` require `orders:view_all` /
  `catalog:manage`; `/admin/sessions` requires `bookings:manage_all`;
  `/admin/customers*` and `/admin/newsletter` require `users:manage`;
  `/admin/jobs` requires `jobs:manage`; `/admin/deliverables` requires
  `orders:view_all` (its retry control additionally requires `jobs:manage`).
  Unauthenticated visitors are redirected to `/login`, authenticated users
  without the capability are redirected to `/admin`.
- Actions: `updateProductAction` / `archiveProductAction` throw
  `Forbidden: catalog:manage required` before any database access;
  `assignBookingAction` (target must be an active collaborator),
  `retryJobAction` (failed jobs only), and `getDeliverableDownloadUrlAction`
  enforce their capabilities before any mutation or presign; the
  assign/status actions keep their existing `orders:assign` /
  `orders:update_assigned` guards. The newsletter CSV export route returns a
  bare `403` (it is a route handler, not a page).
- Collaborator money separation is enforced at the query level:
  `OperationalAssignedOrder` (collaborator order views) selects operational
  columns only — `totalInCents`/`subtotalInCents` never leave the database layer
  (ISS-117 DASH-P1-AC-05). The Phase 2/3 surfaces extend this by construction:
  the sessions list joins no monetary columns (the `bookings` table has none),
  the customers list/detail and jobs/deliverables/newsletter screens select no
  totals for non-admin viewers, and every one of those routes redirects
  collaborators before rendering (DASH-P23-AC-04, integration- and E2E-proven).
  Monetary amounts appear only on admin-gated pages (`/admin/orders*`,
  `/admin/customers/[id]`).
- Product edits never hard-delete variants or options that orders, carts, or
  bookings reference; omitted variants are deactivated instead, preserving
  referential integrity of immutable snapshots.
- Regression guard: `tests/integration/admin-actions.test.ts` (collaborator and
  anonymous denials + real-DB update/retry/assign/CSV flows). E2E:
  `tests/e2e/admin-product-prompts.spec.ts`, `tests/e2e/admin-ops.spec.ts`.

## Headless API (ADR-031)

- **Dual auth:** `/api/v1/*` accepts `Authorization: Bearer <sessions.token>` and falls back to
  the session cookie. Bearer validation uses the same expiry/active-user query as the cookie.
  The API reads the cookie from the request object (not `next/headers`), so external clients
  need no cookies and handlers remain directly testable.
- **CORS allowlist:** `CORS_ALLOWED_ORIGINS` is exact-match (scheme + host + optional port).
  Allowlisted origins are reflected with `Vary: Origin` and credentials; a wildcard is never
  combined with credentials. With an allowlist configured, non-allowlisted browser origins get
  `403`. Server-to-server requests without `Origin` pass.
- **Cart possession:** `X-Cart-Id` is an unguessable UUID; guests authenticate carts by
  possession, the same model as the existing cookie. Authenticated callers always resolve to
  their own user cart.
- **Revenue opacity:** collaborator `/api/v1/admin/orders*` responses are built from
  `collaboratorService.getAssignedOrdersForCollaborator()` and contain no subtotal/total/
  line-price/payment-amount/revenue keys. Product, inventory, and reassignment endpoints require
  admin capabilities (`403` otherwise).
- **Ownership checks:** account order/booking/deliverable routes verify the resource belongs to
  the caller (or an admin) and return `404` for non-owned identifiers to prevent probing.
- **No secret exposure:** `payments.payload` (client secrets/redirect internals) is never
  serialized. Error responses use stable codes and do not include provider raw bodies.
- **Spec visibility:** `/spec` and `/spec/agent` are public by default; production deployments
  can set `SPEC_PUBLIC_ENABLED=false` to require an admin Bearer token.
- **API-only mode:** `HEADLESS_STOREFRONT_ONLY=true` 404s public storefront pages while keeping
  `/{locale}/admin`, `/{locale}/login`, `/api/*`, and `/spec*` available.
