# Operations Runbook

## Local services (docker-compose.yml)

| Service             | Host port   | Notes                                            |
| ------------------- | ----------- | ------------------------------------------------ |
| PostgreSQL 16       | 5433        | db `commerce`, user/password `commerce`          |
| MinIO API / Console | 9002 / 9003 | credentials `commerce` / `commerce-dev`          |
| Mailpit SMTP / UI   | 1026 / 8026 | captures all local mail; HTTP API `/api/v1/send` |

Ports are remapped deliberately; update compose, `.env.example`, `.env.local` and `scripts/doctor.sh` together.

## Database

- Schema source of truth: `src/infrastructure/db/schema.ts` (ADR-029).
- Migrations (journaled, additive per ISS-123/ADR-029): `0000_nervous_sally_floyd` (baseline),
  `0001_tearful_hellcat` (booking/collaborator + product/order columns), `0002_lush_scrambler`
  (booking reminder stamps), … through `0006_owner_governance` (`app_settings`, `admin_audit_log`,
  `users_role_check`, governance-row seed). The journal in `drizzle/meta/_journal.json` is the
  source of truth; numbers are assigned at merge time (ISS-112).
- Commands: `npm run db:generate` (from schema), `npm run db:migrate` (applies journal), `npm run db:studio`.
- Safety: `npx tsx scripts/check-migration-safety.ts` validates the journal and blocks
  unannotated destructive statements; `--no-db` runs the static checks only.

### Two seeders (different fixtures)

```bash
npm run db:seed            # integration fixtures: admin@commerce.local, owner@commerce.local, classic-hoodie
npx tsx scripts/seed.ts    # storefront/E2E fixtures: admin@example.com, customer/collaborator,
                           # booking + digital products
```

CI runs both. `scripts/seed.ts --clean` truncates domain data first (destructive; dev only).
Both seeders are development-only: they refuse to run when `NODE_ENV=production` or `VERCEL=1`
(`src/infrastructure/db/seed-policy.ts`) — production creates no users via seed. The dev seed
creates `owner@commerce.local` / `OwnerSecret123!` (development credentials only).

## Owner bootstrap & governance (ISS-124)

Role model: `customer | collaborator | admin | owner` (DB check constraint `users_role_check`).
`owner` = admin superset + `legal:manage` + `owners:manage`; only owners may assign/revoke owners.
The last **active** owner cannot be demoted or deactivated. Every role/active change writes an
append-only `admin_audit_log` row (actor, action, entity, before/after, timestamp); CLI and
break-glass operations record a system actor (`actor_user_id` NULL).

### Primary path: one-time in-app claim (Vercel-safe, no terminal)

1. Generate a token: `openssl rand -base64 32` (32+ random bytes).
2. Set `OWNER_SETUP_TOKEN` — and optionally `OWNER_SETUP_EMAIL` to pin the claim to one account
   (case-insensitive) — in the deployment environment; redeploy.
3. Sign in (or register) with the account that should become owner, then visit
   `/{locale}/owner-setup` (noindex, outside the admin guard) and submit the token.
4. On success you land in `/{locale}/admin` with the owner role; an `owner.bootstrap` audit row is
   written. The route returns 404 for everyone once any owner exists (the zero-owner invariant is
   re-checked inside the transaction lock, not just in the UI).
5. **Remove `OWNER_SETUP_TOKEN`/`OWNER_SETUP_EMAIL` from the environment and redeploy.** The token
   is inert after the first owner, but a live bootstrap secret is unnecessary attack surface.

The claim is rate-limited (5 failures / 15 minutes per user id and per IP) and compares tokens as
SHA-256 digests with `timingSafeEqual`. The token is never logged, persisted, or redirected in a URL.

### Secondary path: audited CLI (direct DB access)

```bash
npx tsx scripts/promote-owner.ts <email> --confirm
```

- Promotes an existing **active** user; refuses inactive or unknown targets; requires `--confirm`.
- Idempotent: re-running for an existing owner is a successful no-op (no duplicate audit row).
- Never accepts or creates a password — the user keeps existing credentials.
- Writes an `admin_audit_log` row (`owner.promote`, system actor) in one transaction that locks the
  `app_settings('owner_governance')` row, serializing with app-side owner mutations.
- Uses the direct (unpooled) URL precedence: `DATABASE_URL_UNPOOLED` → `DIRECT_DATABASE_URL` →
  `POSTGRES_URL_NON_POOLING` → `DATABASE_URL` (helper shared with ISS-123's `migrationDatabaseUrl()`).

### Break-glass: Neon SQL editor (app route and CLI both unavailable)

One transaction; locks the governance row, re-checks state, promotes, audits. Replace
`OWNER-EMAIL-HERE`; the `DO` block raises (and the transaction aborts) when the target is missing
or inactive, and is a no-op when the target is already an owner:

```sql
BEGIN;
INSERT INTO app_settings (key, value) VALUES ('owner_governance', '{}'::jsonb)
  ON CONFLICT (key) DO NOTHING;
SELECT key FROM app_settings WHERE key = 'owner_governance' FOR UPDATE;
DO $$
DECLARE
  target users%rowtype;
BEGIN
  SELECT * INTO target FROM users WHERE lower(email) = lower('OWNER-EMAIL-HERE');
  IF NOT FOUND THEN
    RAISE EXCEPTION 'target user not found';
  END IF;
  IF NOT target.is_active THEN
    RAISE EXCEPTION 'target user is inactive';
  END IF;
  IF target.role <> 'owner' THEN
    UPDATE users SET role = 'owner', updated_at = now() WHERE id = target.id;
    INSERT INTO admin_audit_log (actor_user_id, action, entity_type, entity_id, "before", "after")
    VALUES (NULL, 'owner.break_glass', 'user', target.id::text,
            jsonb_build_object('email', target.email, 'role', target.role),
            jsonb_build_object('email', target.email, 'role', 'owner'));
  END IF;
END $$;
COMMIT;
```

Demotions never go through break-glass SQL: the last-active-owner guard lives in `changeUserRole`
under the same lock. If a zero-owner state were ever reached, the claim route is live again (its
invariant is "no owner exists"), so step 3 above recovers governance without SQL.

### Verifying governance state

```sql
-- Recent administrative mutations:
SELECT action, actor_user_id, entity_id, "before", "after", created_at
FROM admin_audit_log ORDER BY created_at DESC LIMIT 20;

-- Must be >= 1 at all times:
SELECT count(*) FROM users WHERE role = 'owner' AND is_active;
```

## Background jobs

`POST /api/jobs/process` (auth: `Bearer $CRON_SECRET`, production fails closed when unset) does:

1. cancel `pending` bookings older than 15 minutes,
2. send 24h/1h booking reminders (idempotent stamps),
3. drain registered worker queues (currently `deliverables`).

Schedule externally (Vercel cron or an external pinger every 1-5 min); see `docs/guides/BACKGROUND-JOBS.md`.
A 5-minute cadence releases slots within ~20 minutes instead of 15.

## Verification

`bash scripts/verify.sh` runs 6 gates: typecheck, lint, unit, integration (live Postgres/MinIO/Mailpit),
production build, Playwright E2E. Reports go to `reports/verify-*.md` and `reports/latest.md`.
Playwright needs `npx playwright install --with-deps chromium` once per machine/CI runner.

## Headless API and spec (ISS-119 / ADR-031)

Two deployment modes share one codebase:

| Mode                          | Configuration                   | Behavior                                                                |
| ----------------------------- | ------------------------------- | ----------------------------------------------------------------------- |
| Built-in storefront + API     | defaults                        | Storefront pages render; `/api/v1/*` and `/spec*` are available.        |
| API-only (`api.mydomain.com`) | `HEADLESS_STOREFRONT_ONLY=true` | Public storefront pages return 404; admin, login, API, and spec remain. |

Headless environment variables:

| Variable                          | Default                 | Notes                                                                                                         |
| --------------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| `CORS_ALLOWED_ORIGINS`            | empty                   | Exact browser-origin allowlist for `/api/v1` and `/spec`; empty emits no browser CORS headers. Never use `*`. |
| `COOKIE_DOMAIN`                   | unset                   | Optional shared cookie domain for multi-subdomain deployments.                                                |
| `HEADLESS_STOREFRONT_ONLY`        | `false`                 | `true` enables API-only mode.                                                                                 |
| `SPEC_PUBLIC_ENABLED`             | `true`                  | **Recommended `false` in production** to require an admin Bearer token for `/spec*`.                          |
| `NEXT_PUBLIC_APP_URL` / `APP_URL` | `http://localhost:3000` | Base URL for the OpenAPI server entry and payment redirects.                                                  |

Post-deploy smoke checks:

```bash
curl -s "$NEXT_PUBLIC_APP_URL/spec" | head -c 200          # openapi: 3.1.0
curl -s "$NEXT_PUBLIC_APP_URL/spec/agent" | head -n 5      # Markdown builder pack
curl -si -X OPTIONS "$NEXT_PUBLIC_APP_URL/api/v1/cart" \
  -H "Origin: https://shop.example.com" \
  -H "Access-Control-Request-Method: POST" | head -n 20    # 204 + CORS headers
```

Use `Authorization: Bearer <token>` for clients; `X-Cart-Id` replaces third-party cookies. Full
recipes: `docs/guides/HEADLESS-API.md`.

## Production release gate (ISS-118)

`scripts/release-audit.sh` is the release gate distinct from the PR test gate. It runs the six
`verify.sh` gates (including the themed Gate 6b) plus four audit checks and writes
`reports/release-audit.md`.

```bash
# Full local audit (runs verify.sh first)
bash scripts/release-audit.sh

# Audit-only (the release workflow runs verify.sh in an earlier step of the same job)
RELEASE_AUDIT_SKIP_VERIFY=1 bash scripts/release-audit.sh
```

**Unreachable production database (review finding F8):** the `migration-applied`
check connects to `DATABASE_URL` directly, so it fails if the production database
is not reachable from the runner (private VPC, firewall). In that case run the
audit with the explicit exemption and verify applied migrations through your
normal deploy channel instead:

```bash
RELEASE_AUDIT_SKIP_VERIFY=1 RELEASE_AUDIT_SKIP_DB_CHECK=1 bash scripts/release-audit.sh
```

`RELEASE_AUDIT_SKIP_DB_CHECK=1` passes `--no-db` to `check-migration-safety.ts`,
which reports `migration-applied` as `skip` (block-severity checks only fail the
audit on `fail`). Journal/file/snapshot consistency and destructive-op scanning
still run. Do not leave this exemption enabled permanently.

### Severity matrix

**BLOCK** (any failure exits 1):

| Variable | Rule |
|---|---|
| `DATABASE_URL` | present; not localhost/127.0.0.1 |
| `NEXT_PUBLIC_APP_URL` / `APP_URL` | present; `https://`; not localhost |
| `STRIPE_WEBHOOK_SECRET` | required when `STRIPE_SECRET_KEY` is set; no dev/CI default |
| `CONEKTA_WEBHOOK_SECRET` | required when `CONEKTA_PRIVATE_KEY` is set; legacy `CONEKTA_SECRET_KEY` accepted; no dev default |
| `CRON_SECRET` | present (fail-closed worker) |
| `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` | present; not `commerce`/`commerce-dev` |
| `SMTP_HOST` | present; not localhost |

**WARN** (collected, non-fatal):

| Check | Behavior |
|---|---|
| `LLM_API_KEY` absent | AI deliverables fall back to deterministic |
| `LLM_API_KEY` set without `LLM_MODEL`/`LLM_BASE_URL` | half-configured warning |
| `SENTRY_DSN` / `ANALYTICS_ID` absent | optional monitoring warning |
| `S3_ENDPOINT` localhost | production storage endpoint warning |
| `CRON_SECRET` shorter than 16 chars | weak-secret warning |

Other audit checks: log-hygiene/OPENAI-boundary/committed-credentials/localhost-config
(`check-security-smoke.ts`), journal/file/snapshot consistency + applied migrations + destructive-op
allowlist (`check-migration-safety.ts`), and an empty `VERIFICATION-DEBT.md`
(`check-verification-debt.ts`).

### Release workflow (`.github/workflows/release.yml`)

- It is the **only** workflow permitted to use `environment: production`; any future deploy step
  must live in this job.
- The six verification gates run against ephemeral Docker services. The audit step then receives
  the production secrets (`PROD_*`) and checks the real env contract, security posture, and
  applied migrations. It never migrates or seeds production.
- Enable it after configuring the `production` environment secrets and setting the repository
  variable:

  ```bash
  gh variable set RELEASE_GATE_ENABLED --body true
  ```

- Required environment secrets: `PROD_DATABASE_URL`, `PROD_NEXT_PUBLIC_APP_URL`, `PROD_APP_URL`,
  `PROD_STRIPE_SECRET_KEY`, `PROD_STRIPE_WEBHOOK_SECRET`, `PROD_CONEKTA_PRIVATE_KEY`,
  `PROD_CONEKTA_WEBHOOK_SECRET`, `PROD_CRON_SECRET`, `PROD_S3_ENDPOINT`,
  `PROD_S3_ACCESS_KEY_ID`, `PROD_S3_SECRET_ACCESS_KEY`, `PROD_S3_BUCKET_NAME`, `PROD_SMTP_HOST`,
  `PROD_SMTP_PORT`, and optionally `PROD_LLM_API_KEY`, `PROD_LLM_MODEL`, `PROD_LLM_BASE_URL`,
  `PROD_SENTRY_DSN`, `PROD_ANALYTICS_ID`.
- `reports/release-audit.md` is uploaded as the `release-audit` artifact.

## Troubleshooting

- `CONNECT_TIMEOUT localhost:5433` at server boot is a known transient with the Docker port proxy; retry the
  request/E2E run before investigating. If it persists, check `docker compose ps` and the db healthcheck.
- `EADDRINUSE :3000` means a dev/prod server is already running; stop it before `npm run start`/Playwright.
- MinIO health: `curl http://localhost:9002/minio/health/live`; Mailpit: `curl http://localhost:8026/api/v1/info`.

## Backups (local)

PostgreSQL data lives in the `commerce-pgdata` Docker volume; MinIO in `commerce-minio`. For a portable dump:
`docker compose exec -T db pg_dump -U commerce commerce > backup.sql`. Never automate destructive resets
without an explicit development-environment guard.

## Admin commerce operations (ISS-117)

- **Low-stock threshold**: `storeConfig.inventory.lowStockThreshold`
  (`src/config/store.config.ts`, default `5`). Drives the dashboard low-stock KPI,
  the inventory-table row highlight, and the products-list stock badges. Change it
  there — it is read at render time, no migration needed.
- **Refunds**: the order detail page fulfills/cancels only; money movement back to
  the customer is manual at the payment provider (Stripe/Conekta dashboards) until
  the payout/refund integration lands (ISS-105 follow-up). Cancelling an order does
  not refund.
- **Variant retirement**: admin product edits deactivate omitted variants
  (`isActive = false`); nothing is hard-deleted, so historical order snapshots and
  in-flight carts keep resolving. To fully retire a product use the archive toggle.
- **Jobs KPI**: the dashboard counts `status = 'failed'` jobs; drain/retry via
  `/admin/jobs` (`drainJobsAction`) or the worker route.
