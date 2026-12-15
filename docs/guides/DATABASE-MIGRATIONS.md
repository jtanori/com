# Database Migrations (Neon + Drizzle)

This guide is the operational companion to ADR-003 and ADR-029. It covers the two
connection URLs, the expand/contract policy, the phase annotations enforced by the
release audit, and the maintenance-mode window.

> **ISS-123 implementation status:** §A.2 (runtime client options), §B (migration
> paths), §C (phase/destructive enforcement), §E (maintenance mode), and §F (env
> diagnostics) are implemented. Only the real Neon branch smoke (DBM-AC-10) is pending
> credentials; it is recorded as `BLOCKED` when they are unavailable.

## Two URLs, two jobs

| Purpose                                           | Environment variable    | Neon endpoint                                  |
| ------------------------------------------------- | ----------------------- | ---------------------------------------------- |
| Application traffic                               | `DATABASE_URL`          | Pooled (`-pooler`, PgBouncer transaction mode) |
| Migrations, Drizzle Kit, `pg_dump`, admin scripts | `DATABASE_URL_UNPOOLED` | Direct (no `-pooler`)                          |

Resolution order for migrations (`src/infrastructure/db/urls.ts`):

1. `DATABASE_URL_UNPOOLED`
2. `DIRECT_DATABASE_URL`
3. `POSTGRES_URL_NON_POOLING`
4. `DATABASE_URL`
5. local compose default (`postgres://commerce:commerce@localhost:5433/commerce`)

Never run a migration through the pooled endpoint. `scripts/check-migration-safety.ts`
warns when the resolved migration URL is pooled.

Local development is unchanged: `DATABASE_URL` points at the Docker database on port
5433, and `DATABASE_URL_UNPOOLED` may stay empty.

## Commands

```bash
npm run db:generate   # generate SQL + journal from schema.ts
npm run db:migrate    # apply pending migrations through the direct URL
npm run db:studio     # Drizzle Studio through the direct URL
```

`scripts/setup.sh` runs migrations only when every configured URL is the local compose
default. It refuses to migrate a remote/Neon database from local setup.

`tsx` scripts do not auto-load `.env.local`. To migrate a remote database deliberately,
export `DATABASE_URL_UNPOOLED` in the shell (or run through the release workflow).

## Expand/contract policy

1. **Expand first.** Add nullable columns, tables, indexes, and new code paths. Old code
   must keep working against the expanded schema.
2. **Dual-write during the transition.** When splitting or replacing a field, write the
   legacy and new fields until the legacy field is no longer read.
3. **Contract later.** Drop/rename/`SET NOT NULL`/type changes happen in a separate
   migration after at least one release in which the old code is gone, and after a
   backup or Neon branch exists.
4. **Never drop a field in the same migration that introduces its replacement.** Example:
   add `first_name`/`last_name`, keep and dual-write `full_name`, then remove `full_name`
   only after the new code is live and verified.
5. **Phase markers.** New migrations must carry a SQL comment:
   - `-- migration-phase: expand`
   - `-- migration-phase: contract`
6. **Rollback is forward.** Drizzle does not generate automatic down migrations.
   Rollback is redeploying the previous code against the expanded schema. A Neon
   branch/snapshot is the recovery point for data loss.

### Pending MFA enrollment rollback gate (0030–0032)

The pending-enrollment columns (`mfa_pending_secret`, `mfa_pending_expires_at`,
`mfa_pending_session`, `mfa_pending_base_hash`) are owned by the ISS-314 release.
A code-only rollback to a build that predates them leaves the columns in place;
the older code cannot read, expire, or clear them, and its account-deletion path
does not know to erase them.

Before restoring such a build:

1. **Block new enrollment** (take the account security actions out of service)
   and let already-admitted setup requests drain. `beginMfaEnrollment` writes all
   four pending columns; cleanup that races an admitted write can be repopulated.
2. Run the cleanup once against the serving database and confirm the count is
   zero:

```sql
update users
   set mfa_pending_secret = null,
       mfa_pending_expires_at = null,
       mfa_pending_session = null,
       mfa_pending_base_hash = null;
select count(*) from users where mfa_pending_secret is not null;
```

3. **Keep enrollment blocked until the older build is serving.** The previous
   release's MFA toggle does not know these columns, so it cannot clear them, and
   an admitted begin request could otherwise leave a pending key behind.

The pending key is never active and expires in ten minutes, but this sequence
keeps an anonymized row from retaining enrollment material written after the
rollback target was built. The fingerprint (`mfa_pending_base_hash`) is a SHA-256
digest, not a copy of the active seed.

### Booking cart-link cutover (0028)

`0028_booking_cart_item_link` is an **expand** change: it adds the nullable
`bookings.cart_item_id` link (and its index/FK) that ties a provisional booking hold
to the cart line which represents it. There is **no backfill and no inference**. A
pre-0028 booking line is still a valid `cart_items` row, but nothing records which
hold it belonged to — and nothing can recover that: several holds for one variant can
exist at any time, so matching on `variantId`, timestamps, or quantities would invent
associations.

Current checkout treats a booking-variant line without a live link as unavailable
(`409 booking_conflict`) and changes nothing: no order, no payment attempt, no
inventory movement, and the line stays in the cart so the customer can see it. The
documented recovery is customer-side and immediate: remove the line, reserve a new
slot, and check out again. No operator cleanup is required, and no data must be
patched before the release — the old rows simply stop being payable.

For the release order:

1. Apply `0028` before deploying the build that enforces the link. The migration is
   additive, so the previous release keeps working against the new schema.
2. Expect in-flight pre-deploy carts with booking lines to fail checkout once with
   `409 booking_conflict`. That is the intended, safe outcome; support the customer by
   pointing at the re-reserve flow rather than editing rows.
3. On rollback, the additive columns/constraints are simply ignored by the older
   build. Do not drop them while any link is in use, and do not attempt to map
   legacy lines onto holds.

Issue #291 refers to this migration as `0026_booking_cart_item_link`. The journal
number is `0028`; `0026` is the unrelated nullable legacy cart currency from the
store-currency rollout above. Use `0028` in every reference.

### Store-currency rollout (0025–0027)

Migrations `0025_store_currency_profile`, `0026_nullable_legacy_cart_currency`, and
`0027_bind_order_payment_provider` are all **expand** changes. Migration 0025 creates the
`store_currency_settings` singleton. A truly empty install receives the approved MXN default;
the pristine `{}` `owner_governance` lock row from migration 0006 does not count as application
data. If identity, commerce, legal, or other settings data exists, the profile remains null. Do
not infer a legacy store's currency from the historical USD column defaults, product prices,
locale, or address. An owner must explicitly reconcile existing prices and save the currency in
**Admin → Settings → Currency** before price-sensitive seeding/import or adding priced cart items.
The active-currency shipping policy is separately configured there and is required for checkout, but
its absence does not block go-live. An explicitly configured store currency is required before go-live.

`store_currency_settings.currency` is authoritative for new variant writes and populated carts.
Empty-cart summaries use that profile when configured and remain `null` in the current API when the
profile is unconfigured. For code-rollback compatibility, new writers persist the configured profile
currency on empty cart rows; while the profile is unconfigured, the historical USD column default is
retained only as a compatibility label, never as application currency truth. Saving an explicit
currency refreshes only empty cart rows; populated carts are never relabeled by that backfill. The
column remains nullable for legacy rows, which current readers continue to handle. Checkout reads and
locks the profile, validates provider support and PostgreSQL integer money bounds before reserving
stock, and snapshots the denomination into the order. Go-live locks the currency; a post-live change
remains owner-only and requires an audited explicit override plus price-review confirmation. No
order/payment amount is converted or rewritten. Shipping schedules remain keyed by currency.

These writes preserve the previous release's string-valued response for carts created or cleared by
this release and leave the configured denomination on an empty cart for that version to reuse. They
do not make a pre-currency build a safe target after MXN pricing is live: such a build may still
create USD-default carts or ignore the explicit profile. Before rolling back any release that may
have written `NULL` cart currencies, verify that the target has nullable-aware readers; never repair a
populated legacy cart by guessing its denomination. Cart-row compatibility also does not make a pre-0027 checkout safe for in-flight provider attempts:
that code ignores the stored provider binding and may open a second payable session. Before a code-only
rollback to any build that predates provider binding, freeze new checkout attempts and reconcile every
`pending_payment` order with the payment provider until its session is terminal and its final webhook
state is recorded. If any attempt remains ambiguous, do not roll back to that build; restore the
configured provider or keep the binding-aware release running. The database binding does not make
older checkout code safe.

The cart USD default and the legacy USD defaults on variants/orders are intentionally retained in
this expand release so still-running N-1 writers remain compatible. The former draft contract that
removed currency defaults is **not journaled in this rollout**. Default removal is optional cleanup,
not a prerequisite for correct currency safety; the provider-binding migration follows the category
and currency-profile/cart migrations in this chain. If it is still desired, do it only in a separate, owner-approved contract release after the
currency-aware writers have been deployed and every N-1 instance that can omit currency has been
drained; back up first, verify the pending plan, and use the protected contract workflow. Never add
that contract in the same release tag as this currency expand chain: preflight would block the
expand-and-deploy sequence, and keeping a compatibility default is safer than forcing the cutover.

### Booking cart link (0028)

`0028_booking_cart_item_link` is an **expand** migration. `bookings.cart_item_id` is a
nullable, unique FK to `cart_items.id`. Deleting a cart item clears the link (`ON DELETE
SET NULL`), not the booking or its order links. Existing rows are not matched by SKU.
Schema compatibility is **not** rollback safety: older expiry workers can cancel a pending
hold even while its order is payable. A build predating the linked-order exclusion is not an
eligible rollback target while booking settlement is possible; roll forward instead. In an
unavoidable emergency rollback, drain incompatible workers and reconcile outstanding holds
and payments before reverting, then **keep booking maintenance disabled until the order-aware
worker is restored**. Record the release as booking-degraded. A one-time drain does not protect
payable holds created after rollback, and restoring the safe worker does not recover holds
already released. Do not rely on the 15-minute window alone. See the
[background-jobs rollback gate](BACKGROUND-JOBS.md),
[booking lifecycle](../domains/booking.md#reservation-and-lifecycle) and rollback follow-up #301.

### Checkout line claims (0034)

`0034_checkout_line_claim` is **expand**: `cart_items.checkout_order_id`
is a nullable FK to `orders.id` (`ON DELETE SET NULL`). It does not rewrite
existing lines or change what older binaries must supply on insert. Rehearse
on a recent copy: adding the column and validating the FK require table locks.
Apply before launching new writers. Do not drop the column on code rollback.

On a database current through `0033_cart_revision`, the only
pending change here is `0034_checkout_line_claim` (journal index 34). The
private, pre-integration test run with checkout at index 30 is **not** an
upgrade source. Verify the journal and checksums against `main` before rollout;
stop on a mismatch rather than editing an applied migration or its ledger.

**Operator cutover, not a schema guarantee:** pause checkout on both transports,
drain old writers and reconcile pending attempts and interrupted cleanup with
the provider before switching versions. An old writer cannot claim a line;
the hash of an earlier basket cannot recover its UUIDs from a changed cart.
A matching old attempt can adopt surviving UUIDs only on buyer-checked replay
(pending order or a settled order with payment records). An internal manually
paid `clearCart: false` order with no payment and no claim does not consume
unclaimed lines. Never infer ownership from the SKU, price or customer alone.

Before reverting to a binary that ignores these claims, quiesce writers and
check for unconsumed lines as well as pending sessions:

```sql
select o.status, count(*) as lines
from cart_items c join orders o on o.id = c.checkout_order_id
where o.status <> 'cancelled' group by o.status;
```

If any remain or the provider outcome is uncertain, keep the compatible build
and reconcile or fix forward. The [rollback queue check](../operations/DEPLOYMENT.md#rollback-with-private-images)
does not establish payment safety. Do not clear claims manually, re-reserve or
rebuild a basket to force a retry. See [checkout recovery](../domains/payments.md#retry-semantics).

## Phase and destructive annotations

Every migration added after the frozen legacy set (`0000`–`0005`) must declare a phase.
Destructive or blocking operations additionally require the contract phase and a reason:

```sql
-- migration-phase: contract
-- allow-destructive: remove the legacy full_name column after the dual-write release
ALTER TABLE users DROP COLUMN full_name;
```

The checker flags:

- `DROP TABLE`
- `TRUNCATE`
- `DELETE FROM`
- `ALTER TABLE ... DROP COLUMN`
- `ALTER TABLE ... RENAME COLUMN`
- `ALTER TABLE ... ALTER COLUMN ... TYPE`
- `ALTER TABLE ... ALTER COLUMN ... SET NOT NULL`
- `DROP CONSTRAINT`

An expand migration with any of these fails the audit. Comments are ignored when
scanning for operations.

### Additive index build (ISS-302)

`0029_orders_assigned_created_id` adds a non-concurrent index, so it holds a write
lock on `orders` for the build. Before releasing against production-sized data,
time the build on a production-sized copy and confirm checkout inserts stay within
the request budget. If they do not, build the index concurrently before the
release:

```sql
CREATE INDEX CONCURRENTLY idx_orders_assigned_created_id
  ON orders (assigned_to_user_id, created_at, id);
```

Then confirm the index is valid (`pg_index.indisvalid`). Migration 0029 is
idempotent: when a valid index already exists it skips the build, so the release
still records 0029 as applied, and fresh databases create the index there. If a
failed concurrent build left an invalid index, 0029 raises; run `DROP INDEX
CONCURRENTLY idx_orders_assigned_created_id` outside a transaction, then rebuild
concurrently before releasing. A plain `DROP INDEX` takes an exclusive lock on
`orders` and can block checkout traffic while it waits.

### Unique-index preflight

A unique index can be an expand migration but still fail on existing data.
Migration `0021_product_variant_sku_lower_unique.sql` adds the functional unique
index used by the case-insensitive import SKU match. Before a release that
applies it, run:

```sql
select lower(sku) as sku, count(*)
from product_variants
group by 1
having count(*) > 1;

select sku
from product_variants
where sku <> btrim(sku);
```

Any first-query row is a case-only SKU collision; any second-query row has
leading/trailing whitespace that the import lookup would not match. Resolve both
before applying the migration; do not drop the index or weaken the constraint.
The migration repeats the check and fails closed if new rows slip in, then builds
the unique index. The build takes a short write lock on `product_variants`; run
it in the normal expand window for a catalog-sized table. The seed and admin
writers trim SKUs, so new rows stay compatible.

## Release sequencing

For a local phase plan, `npm run deploy:plan -- --applied <count>` classifies the
journal entries after the supplied applied-migration count. This command is a
pure journal/SQL planner: if `--applied` is omitted it assumes `0` and does not
inspect PostgreSQL. Use the migration-safety check or release preflight when you
need the live database count; those commands query the configured direct URL.

1. Preflight and audit run before any migration.
2. A backup (Neon branch or verified dump) is created and recorded.
3. **Expand** migrations run through the direct URL.
4. The applied-migration count and journal hash are checked.
5. The new code deploys.
6. **Contract** migrations run only in a separate workflow, after the compatible code is live,
   with a maintenance window and owner approval.

See `docs/adr/ADR-021-cicd-deployment.md` and ISS-128 for the full release contract.

### Booking 0021 application-first cutover

Migration `0021_booking_valid_time_range` remains an intentionally journaled contract migration. Main also contains the separate expand migration `0021_product_variant_sku_lower_unique` at journal index 21; the booking migration retains its tag and is journal entry 22. The numeric prefix in these migration tags is not the journal index. First complete an ordinary release from a product-only tag that applies the SKU expand migration, then use that successful release tag as `--previous-tag` for the booking cutover. The booking release must be based on a journal containing both entries, with the product migration already applied so booking 0021 is the **only** pending entry.

For an existing database where `0021_booking_valid_time_range` is the **only** pending journal entry, the protected Production Release workflow has a manual application-first mode: it verifies the exact pending plan, backs up, skips all migrations, deploys the exact compatible tag, and requires the app-first post-deploy smoke to pass. That smoke is the only mode that accepts a deferred contract: it requires booking 0021 to be the sole pending migration and asserts the applied count is exactly one behind the tag journal (for example `22/23 applied`). Normal smoke and contract-mode smoke remain strictly fully applied. The app-first mode remains fail-closed if the database is fresh, if the product expand or any other migration is still pending, or if booking 0021 is already applied. The ordinary release path still blocks on a pending contract migration, and `db:migrate` is not bypassed. Do not use contract catch-up as a shortcut for this sequence.

After that first release succeeds, the same workflow calls the protected contract workflow.
It waits for a second production-environment approval, verifies maintenance mode before and
immediately before migration, takes another backup, applies the contract migration, verifies
both named booking constraints and the applied journal, and runs contract-mode smoke checks.
If the app-first release or its smoke fails, the contract job does not start. Once contract
migration starts, release state records the migration as `applying`; rollbacks stay blocked
until the DB state is verified.

Production Rollback no longer trusts only the `release-evidence-<tag>` snapshot, which is
uploaded before the contract job runs. It also looks for `contract-evidence-<tag>`, validates
the artifact's tag/SHA and trusted workflow run, and merges `applying`/`applied` into the
rollback state before the delivery fence opens. Expired, mismatched, or untrusted contract
evidence fails closed. A deferred release with no contract evidence remains eligible because
the contract never started; a contract artifact written before the `applying` marker is treated
as that same pre-start state, so a failed N-1/maintenance check does not permanently disable
rollback. A later artifact that says `applying`/`applied` still upgrades and blocks. The manual `contract_applied` input is not authoritative and cannot
override evidence that says the contract started or completed.

The launcher coordinates this order but does not change production environment settings:

```bash
npm run deploy:booking-0021-cutover -- \
  --tag v0.2.0 --previous-tag v0.1.9 --base-url https://shop.example.com
# Inspect the printed plan. Only the explicit flag dispatches production work:
npm run deploy:booking-0021-cutover -- \
  --tag v0.2.0 --previous-tag v0.1.9 --base-url https://shop.example.com --execute
```

The tags must exist locally and the previous tag must be an ancestor. The script dispatches
the workflow on `main`, waits for the full release-plus-contract run, and verifies that the
storefront and readiness endpoint return to 200 after maintenance is disabled. Before
approving the contract job, an operator must set `MAINTENANCE_MODE=true` and redeploy; after
the contract workflow succeeds, set it back to `false` and redeploy. If maintenance is not
active, the workflow stops before the migration. The launcher never changes Vercel settings,
connects to the production database, or applies a migration itself.

### Fresh empty database

A genuinely new database — no `drizzle.__drizzle_migrations` journal and no
relations in the `public` schema — applies the **entire chain**, including
contract-phase migrations, as its initial schema. There is no prior data or
running code to protect. Preflight and `db:migrate` allow this only after
verifying emptiness; an existing database with a missing, partial, or ambiguous
journal still blocks.

A contract migration that cannot apply to a fresh database is invalid. Test the
full chain against a disposable empty database before adding one.

### N-1 compatibility

Before a release, the previous tag's journal must be an exact prefix of the
current journal and every migration added since must be `expand` (old code keeps
running during the soak):

```bash
npx tsx scripts/deploy/n1-check.ts --current v0.1.1 --previous v0.1.0
```

A non-expand migration fails the check; ship it through the separate contract
workflow after the expand release has soaked. The release workflow records the
result in the release state/evidence.

### Catch-up contract window (existing database far behind)

The normal order is an expand release first, then the separate contract workflow. An
existing database that missed several releases can have a contract in the middle of the
pending journal, with expand migrations on both sides. There the normal release blocks on
the pending contract and the contract preflight blocks on the pending expand migrations —
a deadlock, not a reason to bypass either gate.

The explicit catch-up exception is the `allow_expand_catchup` input on
`contract-migration.yml` (or `ALLOW_CONTRACT_EXPAND_CATCHUP=true` for a dry run):

1. Confirm maintenance mode is active, and review old-code compatibility with the contract.
2. Take the pre-contract backup.
3. Dispatch the contract workflow with `allow_expand_catchup=true` plus the normal
   `confirm_contract` and `n1_verified` approvals.
4. The workflow applies the **full pending chain** in journal order — expand, contract,
   expand — inside the same maintenance window. It then runs the insert-only legal seed and
   the strict legal compliance gate, because the expand release that normally does that is
   folded into this window. The post-contract applied-count and smoke checks require the
   whole journal, so catch-up is a single jump rather than a partial prefix.
5. Disable maintenance, then run the normal release to deploy the code at that tag.

The default stays fail-closed: without the explicit input, `pending-expand` still blocks.
Use catch-up only after confirming that the deployed older code tolerates the contract
change; maintenance mode hides the storefront but admin and readiness endpoints stay
reachable.

### Restore drill

`scripts/deploy/restore.ts` restores a recorded Neon branch or encrypted dump
into a scratch database and verifies the applied-migration count, row counts
(`orders`/`bookings`/`users` within a tolerance), and `/api/ready`. It refuses
the production endpoint (host + database) unless `--force`. See
[`OPERATIONS.md`](../operations/OPERATIONS.md) → "Backup restore and drills" for
the quarterly cadence and exact commands.

## Maintenance mode

`MAINTENANCE_MODE=true` is a storefront availability switch, never an auth bypass.

| Surface                                         | Behavior                                                       |
| ----------------------------------------------- | -------------------------------------------------------------- |
| Storefront pages (`/en`, `/es-MX/...`)          | `503` HTML, `Retry-After: 3600`, `X-Robots-Tag: noindex`       |
| `/api/v1/*`                                     | `503` JSON `maintenance_mode`                                  |
| `/api/jobs/process`                             | `503` JSON `jobs_paused`                                       |
| `/api/webhooks/stripe`, `/api/webhooks/conekta` | `503` - they are behind `/api/*`; the provider retries         |
| `/[locale]/admin`, `/[locale]/login`            | Reachable (normal auth still applies)                          |
| `/[locale]/owner-setup`, `/[locale]/status`     | Reachable (status must survive the outage it reports)          |
| `/api/health`, `/api/ready`                     | Reachable                                                      |
| `/spec*`                                        | Reachable                                                      |
| `/_next/*`, static assets                       | Reachable                                                      |
| Any path ending in a file extension             | Reachable - treated as an asset by `isMaintenanceBypassedPath` |

Admin screens that call `/api/v1` (for example a product image upload) fail during the
window even though `/admin` itself is reachable.

Only the literal lowercase `true` enables maintenance mode. The flag is read at request
time. On Vercel, changing it requires a redeploy - and because `env:push` skips empty
values, pushing a blank does **not** clear a remote `true`: set
`MAINTENANCE_MODE=false` **in the file you are pushing** and run
`npm run env:push:vercel -- --file <file> --apply --force --only MAINTENANCE_MODE`, or
remove the variable in the dashboard, then redeploy. Keep `--only`: `--force` alone
rewrites every nonempty value in the file. A `MAINTENANCE_MODE=false` shell prefix does
not work — the script reads the parsed file, not `process.env` — and the parser accepts
`export MAINTENANCE_MODE=…`, which a naive `sed 's/^MAINTENANCE_MODE=/'` misses.

### Maintenance-window runbook

1. Set `MAINTENANCE_MODE=true` and redeploy the **current** code.
2. Confirm the storefront returns 503 and `/api/ready` is still 200.
3. Take the pre-migration backup.
4. Run the expand migration.
5. Deploy the new code.
6. Run smoke checks.
7. Set `MAINTENANCE_MODE=false` and redeploy.
8. Schedule the contract migration for a later release.

Prefer expand/contract over maintenance mode. Use the window only for a breaking change
that cannot be made backward-compatible.

## Troubleshooting

- **`prepared statement already exists`**: the runtime client should set `prepare: false`
  automatically for pooled URLs (`src/infrastructure/db/client-options.ts`). If it still
  occurs, check that `DATABASE_URL` is classified as pooled and that no other client
  creates its own `postgres()` connection.
- **Migration hits the pooler**: set `DATABASE_URL_UNPOOLED` to the direct Neon URL.
- **`column ... does not exist` after deploy**: the code shipped before its expand
  migration, or the migration ran against a different database.
- **Audit says a migration is missing a phase**: add the marker and regenerate; do not
  bypass the checker.

### Legal version history (ISS-125)

Migration `0007_legal_documents.sql` is additive/expand. Its table/constraint
DDL and snapshot are generated by Drizzle; appended triggers enforce immutable
legal history (the schema DSL cannot represent triggers). A standalone
`CREATE TRIGGER ... BEFORE TRUNCATE ...` registers a guard and is not a truncate
operation. The scanner recognizes that narrow declaration, while tests verify
actual TRUNCATE commands, trailing statements and destructive function bodies
still require contract phase/annotation. Do not disable history guards in tests;
use rollback transactions for fixture cleanup.
