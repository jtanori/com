# Domain: Identity & Authentication

Source of truth: `src/infrastructure/db/schema.ts` (`users`, `sessions`), `src/modules/identity/`,
`src/modules/auth/service.ts`, `src/app/actions/auth.ts`.

## Responsibilities

Registration, credential login, session cookie issuance/validation, MFA settings and sign-in enforcement.

## Tables

- `users(id uuid pk, email unique, password_hash, role, is_active, mfa_secret, mfa_enabled, mfa_pending_secret, mfa_pending_expires_at, mfa_pending_session, mfa_pending_base_hash, timestamps)`
  - `role` is constrained to `customer`, `collaborator`, `admin`, `owner`.
- `sessions(id uuid pk, user_id -> users cascade, token unique, expires_at, created_at)`
- `app_settings(key varchar pk, value jsonb, updated_at)` — `owner_governance` is the lock row
  for owner mutations.
- `admin_audit_log(id uuid pk, actor_user_id -> users set null, action, entity_type, entity_id, before, after, created_at)` — append-only role/owner audit trail.

## Password hashing

- Canonical format: `scrypt:<salt hex>:<derived key hex>` (`modules/identity/password.ts`; 16-byte salt, 64-byte key).
- `modules/identity/auth-session.ts` accepts the canonical 3-part form and the legacy 2-part `salt:key` form,
  so accounts created by earlier seeds keep working; comparisons use `timingSafeEqual`.

## Sessions

- Cookie `commerce_session_user` (`SESSION_COOKIE_NAME`): opaque DB-backed token (no identity
  fields), `httpOnly`, `sameSite=lax`, 30-day expiry (`Secure` in production).
- `getCurrentUser()` resolves the token through `sessions` + `users` and rejects inactive/missing
  users and expired rows.
- Session issuance is one `INSERT … SELECT` gated on `users.is_active = true` (ISS-305).
  A deactivation committed before issuance cannot be overtaken by a concurrent login, and an
  inactive account never gets a row. Credential verification also rejects inactive accounts,
  after the password check so the work is indistinguishable from a bad password; both login
  surfaces answer with the generic `invalid_credentials` result. A deactivation committed
  *after* issuance leaves a row that validation rejects immediately.
- Administrators with `users:manage` can revoke a user's sessions or all sessions
  on the users page. Global revocation includes the acting administrator. Each
  deletion and `sessions` audit event (actor and deleted count) commit together.
  Revocation does not change user or owner roles and does not rotate the signing key.
  It deletes rows present at that point; a sign-in already in progress can issue
  a new session afterward. During incident response, contain credential access
  and repeat revocation as needed; this is not an issuance barrier.
- Revocation actions are linearized against containment. Inside a
  transaction-scoped auth-containment advisory lock, the action re-verifies the
  presented cookie token, re-reads the current `users` role and `isActive`, and
  checks `sessions.expiresAt`; deletion and the audit row then commit together.
  If containment (global/per-user revocation, role change/demotion, deactivation,
  or expiry) commits first, the stale action throws `Forbidden` and writes no
  success audit. If the action commits first, its count and audit are the
  linearization point. Owner-governance role changes take the owner lock before
  the auth lock; revocation takes only the auth lock. Signing-key rotation is
  re-verified in-process by the token check, but a request already admitted in an
  old process that still holds the old key is not fenced by the database lock;
  rotate through a DB-backed containment epoch if that guarantee is required.
  Revocation still deletes rows only: a later successful sign-in can create a
  new session. Deactivation is different — issuance is gated on
  `users.is_active`, so an inactive account cannot obtain a session at all (see
  above).
  See [ADR-038](../adr/ADR-038-auth-containment-linearization.md).
- `inspectSessionToken` distinguishes a missing credential, `unknown` (no active
  matching row, including expired, inactive, or deleted sessions), and
  `revoked_or_rotated` (unverifiable credential, including forged or old signatures).
  Those categories cannot prove why a credential failed. A missing cookie is silent;
  rejected credentials produce at most one `security.session_rejected` audit row
  per hour per category across the database. Non-blocking transaction-scoped
  advisory locks prevent concurrent duplicate writes without queueing on the lock.
  If the lock holder fails, attempts skipped while it held the lock are lost; a
  later rejection can retry. The signal stores only the category, never the token;
  audit failures are logged without credentials and do not authenticate the request.
  A process-local guard allows one outstanding audit operation per reason, waits
  at most 250 ms for it, and backs off for 60 seconds after success or 5 seconds
  after failure/lock contention; a hung operation retains its slot until it ends.
  Other instances have their own guard and the database still enforces the global
  hourly cap. Unknown-token session lookups still require the database. This is
  best-effort telemetry: it does not count attempts or identify affected users.
- The cookie contains no identity fields and no role. `getCurrentUser()` is the only authority;
  the admin layout calls it and rejects inactive/expired sessions. There is no trusted cookie JSON.
- Portal pages call `requirePortalUser()` / `requirePortalPage()` (`modules/auth/page-guard.ts`)
  rather than trusting the layout: the guard resolves the live session and the page's capability on
  every request, before any read or write. `notFound()` is the denial response for an authenticated
  actor; a missing/inactive session redirects to the canonical login page. Page
  guards and account security actions follow the [storefront URL profile](../../README.md#storefront-language-and-page-urls).
  An absent, disabled or invalid form locale falls back to the deployment default.
  This affects navigation only; a locale never determines the actor or permissions.
- The actor's role is never read from a request body, form field, header, JWT claim, or client
  state. The only form-supplied role is the target role in user management, validated against
  `ASSIGNABLE_ROLES` and the actor's capabilities.

## Checkout replay (#289)

The [web session cart and the API cart](../adr/ADR-008-cart-guest-checkout.md#session-receipts-and-concurrent-writes-285)
can resolve differently. Cart possession and the attempt key do not authorize
access to an order. `assertCheckoutBuyer` requires the original account ID
for an owned order; a matching contact address cannot replace it. Guest
replay requires an anonymous caller and the original guest address (matching
case-insensitively). This is not verification of an email address. There is no
staff override for checkout replay. A mismatch returns `cart_changed`, not an
order number, redirect or signed proof. This does not alter order-page access.

## Roles and owner governance (ISS-124)

- `customer` → no portal capabilities.
- `collaborator` → assigned orders/bookings only; no financial totals.
- `admin` → store operations, including `users:manage`, `contact:manage`, and `privacy:manage`; cannot touch owner rows.
- `owner` → every admin capability plus `legal:manage` and `owners:manage`.
- Only `owners:manage` may assign/revoke owner or modify an owner row. The last active owner
  cannot be demoted or deactivated. Mutations lock `app_settings('owner_governance')` with
  `SELECT ... FOR UPDATE`, re-check the owner count, and write `admin_audit_log`.
- The first owner is established by the one-time `/[locale]/owner-setup` claim
  (`OWNER_SETUP_TOKEN`, optional `OWNER_SETUP_EMAIL`) or the `scripts/promote-owner.ts`
  break-glass CLI. Public registration always creates `customer`.

## Email ownership (ISS-163)

Verification and email-change links use the canonical origin and the active
page profile (`/account/verify-email` when the prefix is omitted). Following
the link does not consume the token; the confirmation action redirects to the
canonical account or login page. Only a valid session and server-side
capability checks grant access, never a locale or a language cookie.

- `users.email_verified_at` is set only by confirming a single-use token sent to
  the address; registration and ordinary sign-in do not set it.
- `email_verification_tokens` stores a SHA-256 hash, purpose (`verify` /
  `change_email`), 24-hour expiry, and consumption timestamp. A new token for the
  same user+purpose consumes the previous one.
- Changing the email requires password (and TOTP when enabled) re-authentication,
  sends the confirmation to the **new** address, and only then swaps the address,
  revokes every session, and audits `identity.email_changed`.
- The account security tab exposes verification and change; the email link lands
  on `/[locale]/account/verify-email`, which confirms with a POST (mail scanners
  prefetching a GET do not mutate the account).

## MFA (TOTP)

- `modules/identity/totp.ts`: RFC 6238 HMAC-SHA1, 30-second step, 6 digits. New
  enrolments generate 20 random bytes encoded as base32 for the setup link; the
  confirmed factor is stored as **hex** of the same bytes, the format the
  previous release's verifier reads (rollback-safe). Unprefixed hex rows from
  before ISS-314 still verify. `buildOtpAuthUri()` produces the `otpauth://`
  link shown during setup.
- Verification accepts the current counter +/-1 step (ISS-109), constant-time compare.
- **Two-step enrolment (ISS-314).** `beginMfaSetupAction` requires the current
  password (and the current factor when one is active) before writing a *pending*
  secret with a 10-minute expiry, bound to the session that supplied the proof
  and to the active factor it started from (a SHA-256 fingerprint, never a copy
  of the active seed). A code-only rollback clears the pending columns before
  restoring the older build; see `docs/guides/DATABASE-MIGRATIONS.md`.
  `confirmMfaSetupAction` requires the same session, an unchanged factor and a
  valid code, then moves the decoded key into `mfa_secret` with a conditional
  update, so a replay, a different session, a stale factor (including one changed
  by a code-only rollback) or a concurrent confirmation cannot enable twice.
  Cancel names the enrollment it was rendered for, so a late cancel cannot clear
  a newer setup; expiry and the next confirmation clear the pending pair.
  Replacing a factor leaves the old one active until confirmed, and enrollment
  writes require an active account so an in-flight setup cannot repopulate a row
  after account deletion has anonymized it.
- The account route projects only verification state and the *pending* secret. The
  active `mfa_secret` is never selected into props or rendered.
- **Fresh proof for sensitive changes.** Password changes, disabling and replacing
  a factor require the current password plus a current code when a factor is
  enabled (`verifyCurrentCredentials`, which shares the sign-in verifier so a
  legacy hash can still re-authenticate). The credential write and the other
  session revocation commit in one transaction; disable is conditional on the
  same factor the caller proved.
- Enforcement: `loginAction` requires a valid `totp` field when enabled; the login page exposes it (`Auth.totpLabel`).

## Known limitations

- No password reset flow, no login rate limiting, no TOTP replay cache (a code is valid for its window).
- MFA enrolment is not forced for admins or owners yet (recommended follow-up).
- The owner-claim rate limiter is per serverless instance; the 32+ byte token and zero-owner
  invariant are the primary controls.

## Tests

`tests/integration/auth.test.ts` (5), `tests/integration/auth-session.test.ts` (4),
`tests/integration/auth-mfa.test.ts` (5), `tests/integration/account-mfa.test.tsx` (10),
`tests/integration/admin-page-guards.test.tsx` (5),
`tests/unit/totp.test.ts` (8).

## Session transport

Login and registration issue a DB-backed session token (`modules/identity/service.ts`)
and store only that token in the `commerce_session_user` cookie. `getCurrentUser()`
resolves the token through `sessions` + `users`, enforcing expiry and `is_active`.
Forged legacy JSON cookies no longer authenticate. `logoutAction` invalidates the row
before clearing the cookie.

### Headless API (ADR-031)

`/api/v1/auth/register|login|logout|me` issue and validate the **same** `sessions` rows. API
routes check `Authorization: Bearer <token>` first and fall back to the cookie, then resolve via
`getUserForSessionToken()` (expiry + active user). `login` supports `totpCode` and returns
`{ token, expiresAt, user }`; `logout` deletes the token and clears the cookie. `COOKIE_DOMAIN`
is honored when setting the cookie for multi-subdomain deployments. No parallel auth system is
introduced.

### Legal owner surfaces (ISS-126)

`legal:manage` now gates `/[locale]/admin/settings/legal`, `/admin/compliance`
and all `actions/legal.ts` mutations, independently of layout/navigation.
Inactive/expired/demoted owners are resolved from the live session and rejected.
No form-supplied actor/role authorizes an edit. Identity, mode/pack and document
changes are transactionally audited; these controls do not change owner bootstrap
or last-active-owner governance. Real-session access tests live in
`legal-admin.test.ts`, `checkout-consent.test.ts` and `legal-owner.spec.ts`.

Session-rejection audit write failures use a fixed log message without serializing exception details.
