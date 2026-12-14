# Payment sandbox acceptance — operator handoff (#288)

This kit prepares the remaining **authorized provider-test acceptance** after
PR #344. It does not run a charge, contact a provider, load your credentials, or
claim acceptance by itself. You run the real provider steps on your own machine.
No production accounts, production databases, customer data or real payment
instruments. Keep #288 open until the evidence is reviewed; #275 remains separate.

## What is ready

- `scripts/payments/acceptance.ts prepare`: creates the 12-case matrix across
  **two new local databases**, USD (4 Stripe cases) and MXN (4 Stripe + 4 Conekta).
- `snapshot`: read-only, allowlisted order/payment/stock evidence. No emails,
  addresses, order/cart/provider IDs, keys, redirect URLs or raw provider payloads.
  Exit 0 means **local DB checks passed**, not that provider acceptance is proven.
- `scripts/payments/webhook-relay.mjs`: forwards only POSTs on the two exact
  webhook paths, preserving raw body/signatures. It exposes no admin/storefront
  route, logs no payload, and leaves signature verification in the application.
- [Evidence worksheet](../operations/PAYMENT-SANDBOX-EVIDENCE-TEMPLATE.md).

The fixture runner refuses remote/non-loopback or production-mode targets, requires
explicit confirmation and a currency-specific DB name, refuses populated/edited
DBs, and has **no reset/delete mode**. It makes no migration calls. A fresh
migration's MXN default is explicitly configured while the database is empty;
existing prices are never relabelled. Currency, policy and demo legal fixtures
are committed together in a transaction. Every case has independent inventory.

## 1. Prerequisites and services

Use Node >=20.9 (Node 22 recommended), npm, Docker Compose, curl, a browser, and
an authorized test account for each provider. Test credentials remain local; do
not paste them into chat, an issue, screenshots or Git. Use each provider's
**current official test-payment instructions** from its dashboard; no live cards.

Read [SANDBOX-TOOLCHAINS](SANDBOX-TOOLCHAINS.md) if a service is missing.
Prefer real Docker services. PostgreSQL :5433, Mailpit HTTP :8026 / capture SMTP
:1026, MinIO :9002 support the normal stack. App :3000 and webhook relay :3101
are local-only. An operator-managed HTTPS tunnel forwards to :3101, NOT :3000.
No storage upload is required by this payment matrix; full-suite storage evidence
still requires real MinIO, not s3rver's incomplete presigned-policy emulation.

```sh
npm ci
# First check existing containers/ports/ownership; never reset shared volumes.
docker compose up -d db mailpit minio minio-init
docker compose exec -T db pg_isready -U commerce -d commerce
curl -fsS http://localhost:8026/api/v1/info
curl -fsS http://localhost:9002/minio/health/live
npm run doctor
```

Doctor may flag a missing `.env.local`; do not create/overwrite your usual
configuration merely to silence it. This run uses a distinct ignored file below.
`npm run setup` is the normal stack setup but also seeds the normal `commerce`
DB; do **not** use it to initialize these dedicated acceptance databases.

Before migrations, confirm the Postgres container is your own disposable/local
instance. Create **new** databases; an "already exists" error is a STOP, not
permission to drop or reuse them:

```sh
docker compose exec -T db createdb -U commerce commerce_payment_acceptance_usd
docker compose exec -T db createdb -U commerce commerce_payment_acceptance_mxn
```

Keep the app and all workers stopped against these databases until fixture preparation
is complete; do not run concurrent writers during the fresh-database check.

No general demo/catalog seed is needed: the fixture command supplies exactly
what is required. Do not run `scripts/seed.ts` or `db:seed` on these databases.

## 2. Separate private environment, then prepare both currencies

Create a **new** ignored `.env.payment-acceptance.local` locally, permissions 600.
Do not overwrite `.env.local`. Use the editor/secret manager you trust; do not
put keys in shell arguments/history. Start a new shell so inherited production
settings cannot accidentally carry over. The file uses shell-compatible
`NAME='value'` assignments (it will be sourced):

```dotenv
NODE_ENV=development
DATABASE_URL='postgres://commerce:commerce@localhost:5433/commerce_payment_acceptance_usd'
APP_URL='http://localhost:3000'
NEXT_PUBLIC_APP_URL='http://localhost:3000'
EMAIL_PROVIDER=mailpit
MAILPIT_URL='http://localhost:8026'
STRIPE_SECRET_KEY=''
STRIPE_WEBHOOK_SECRET=''
CONEKTA_PRIVATE_KEY=''
CONEKTA_WEBHOOK_SECRET=''
CONEKTA_SECRET_KEY=''
# Generate fresh random local values for both; do not use these comments as values.
ORDER_PROOF_SECRET=''
UNSUBSCRIBE_SECRET=''
```

For example generate each local signing secret using
`node -e 'console.log(require("node:crypto").randomBytes(32).toString("hex"))'`.
The provider keys can remain empty during fixture preparation. Empty assignments
for inactive providers are intentional: environment defaults must not enable a
live or alternative provider from your usual `.env.local`.

```sh
umask 077
set -a
. ./.env.payment-acceptance.local
set +a
# Eliminate migration URL overrides; migrate MUST use the verified local DB.
unset DATABASE_URL_UNPOOLED DIRECT_DATABASE_URL POSTGRES_URL_NON_POOLING POSTGRES_URL

export DATABASE_URL='postgres://commerce:commerce@localhost:5433/commerce_payment_acceptance_usd'
npm run db:migrate
npx tsx scripts/payments/acceptance.ts prepare --currency USD \
  --out .cache/payment-acceptance/USD --confirm-disposable

export DATABASE_URL='postgres://commerce:commerce@localhost:5433/commerce_payment_acceptance_mxn'
npm run db:migrate
npx tsx scripts/payments/acceptance.ts prepare --currency MXN \
  --out .cache/payment-acceptance/MXN --confirm-disposable
```

Expected: 4 USD and 8 MXN cases. The output directories must not already exist;
previous results are never overwritten. If a command fails, check exit status
and the target before proceeding. If the DB committed but manifest writing failed,
stop and investigate locally; do not reset/reseed or reconstruct orders blindly.
The `--confirm-disposable` flag is your explicit assertion of database ownership,
not an automatic proof that your local Postgres is disposable.

**Keep `.cache/payment-acceptance/` private.** Manifests contain cart possession
credentials and internal references; checkout responses contain provider redirect
URLs. Git ignores this directory. Do not attach it to #288 or upload raw logs.

## 3. Webhooks and test-key configuration

For each group below, stop the app, select its DB, configure **only that provider's
test key and real test webhook signing secret**, blank the other provider's keys,
then restart. An explicit provider preference can fall back if unavailable;
configuring only the intended provider avoids inadvertently testing another one.

| Group       | Database suffix | Provider keys enabled | Case labels                                      |
| ----------- | --------------- | --------------------- | ------------------------------------------------ |
| Stripe USD  | `_usd`          | Stripe test only      | `stripe-usd-9999`, `-10000`, `-10001`, `-10004`  |
| Stripe MXN  | `_mxn`          | Stripe test only      | `stripe-mxn-9999`, `-10000`, `-10001`, `-10004`  |
| Conekta MXN | `_mxn`          | Conekta test only     | `conekta-mxn-9999`, `-10000`, `-10001`, `-10004` |

For Stripe check that the secret is a **test** key, not `sk_live_*`, and verify
the selected test/sandbox account in the dashboard. Do not infer Conekta key mode
from its spelling: confirm it was issued in the authorized test environment.
Keep private API keys and webhook signing secrets distinct.

Start app in the same shell with explicit test environment and selected DB:

```sh
npm run dev -- --hostname 127.0.0.1
# In a second local terminal:
node scripts/payments/webhook-relay.mjs
# In a third terminal: your approved HTTPS tunnel, targeting 127.0.0.1:3101.
# Example, if ngrok is already installed/authorized locally:
ngrok http http://127.0.0.1:3101
```

Register these HTTPS URLs in the providers' **test** webhook settings:

```text
https://<your-tunnel-host>/api/webhooks/stripe
https://<your-tunnel-host>/api/webhooks/conekta
```

Set the endpoint's signing secret in the app shell/private file and restart app.
If your tunnel URL changes, update the registered endpoint. Do not configure a
production provider endpoint or point the tunnel at your normal application.
The browser/curl uses localhost; public webhook delivery uses the relay.

Subscribe only to supported events needed for this exercise:

- Stripe: `checkout.session.completed` (synchronous card test), optionally
  `checkout.session.async_payment_succeeded`, `payment_intent.succeeded`, and
  `payment_intent.payment_failed` if testing those specific flows. For clean
  one-event replay evidence, start with `checkout.session.completed` only.
- Conekta: start with `order.paid`. Other implemented mappings include
  `charge.paid`, `order.canceled` and `order.expired`, but do not use a charge-level
  event to stand in for a verified order-level payment.

**Compatibility is under test, not presumed.** Current Conekta adapter expects
hex HMAC-SHA256 in `x-conekta-signature` or `digest` and order metadata/amount in
`data.object`. Confirm the real test delivery matches. A 400 from signature or
payload verification is a finding, not permission to forge signatures, manually
mark paid, rewrite the body, or disable validation. Stripe timestamp validation
also needs a correctly synchronized local clock. Synthetic dashboard "send test
webhook" events without this checkout's metadata are not settlement evidence.

The relay forwards the app HTTP status with an empty response body and strips
cookies/authorization. It limits bodies to 1 MiB and returns 502 on upstream
failure. Inspect app/provider status locally when diagnosing; never publish raw
request bodies or signing headers. Provider retry/resend must provide a fresh,
valid signature; do not replay an old Stripe signature after its tolerance window.

## 4. Execute one case at a time

Example: Stripe USD subtotal 9,999. Check active DB/provider group first:

```sh
export DIR='.cache/payment-acceptance/USD'
export CASE='stripe-usd-9999'
export CART_ID="$(node -e '
const fs = require("node:fs");
const m = JSON.parse(fs.readFileSync(process.argv[1], "utf8"));
const c = m.cases.find(c => c.label === process.argv[2]);
if (!c) process.exit(1); console.log(c.cartId);
' "$DIR/manifest.json" "$CASE")"
# No Authorization or cookies: these are synthetic possession-scoped guest carts.
curl -sS --max-time 45 --output "$DIR/$CASE.checkout.json" \
  --write-out 'HTTP %{http_code}\n' \
  'http://localhost:3000/api/v1/checkout' \
  -H 'content-type: application/json' -H "X-Cart-Id: $CART_ID" \
  --data-binary "@$DIR/$CASE.request.json"
```

The generated request contains synthetic contact/address data and explicit test
consent. These are not customer consent records or reviewed production legal
copy. The two product lines charge `(4,450 + 500) × 2` plus a remainder line.

### Before paying

1. Require HTTP 200 and `data.paymentStatus=session_created`. Read the private
   response locally and open `data.redirectUrl` in your browser. Never post it.
2. In the provider's **test** dashboard, locate this session/order using its
   private metadata or local response. Confirm test mode, currency and total.
   Do not mistake the checkout redirect/return page for proof of payment.
3. Capture the local pending snapshot (same DB exported as app):

```sh
npx tsx scripts/payments/acceptance.ts snapshot --manifest "$DIR/manifest.json" \
  --case "$CASE" --stage session --confirm-disposable \
  > "$DIR/$CASE.session.json"
# Require exit 0. If payment already settled, session-stage check correctly fails.
```

4. Complete the **provider-hosted test checkout** with the provider's sanctioned
   successful test method. For this matrix prefer synchronous test cards. Do not
   pay a real OXXO voucher/bank transfer; asynchronous methods require separate
   documented sandbox simulation and settlement evidence.

### After paying and after duplicate delivery

Wait for the genuine signed delivery to return 2xx. Then:

```sh
npx tsx scripts/payments/acceptance.ts snapshot --manifest "$DIR/manifest.json" \
  --case "$CASE" --stage paid --confirm-disposable > "$DIR/$CASE.paid.json"
# Require exit 0: one matching succeeded payment, paid order, cleared cart,
# custom stock 18 / remainder stock 19, zero reservations.
```

Use the provider dashboard's **resend/redeliver of the SAME real event** to this
registered test endpoint. Do not create a new event or fake a signature. Require
2xx again, then:

```sh
npx tsx scripts/payments/acceptance.ts snapshot --manifest "$DIR/manifest.json" \
  --case "$CASE" --stage paid --confirm-disposable > "$DIR/$CASE.replayed.json"
cmp "$DIR/$CASE.paid.json" "$DIR/$CASE.replayed.json"
```

Require both commands exit 0 and no additional stock/payment mutation. Snapshot
reports intentionally contain no changing timestamp, so byte comparison is
meaningful. Record timestamps/commit SHA in the worksheet, not in the comparison.
Repeat for each case in the group, then stop/reconfigure/restart the app for the
next group. Do not change already-seeded fixture prices/currencies or reuse a
completed cart for another test. A changed cart is a different order attempt.

| Subtotal | Tax (16%, rounded once) | Shipping | Expected provider/payment total |
| -------: | ----------------------: | -------: | ------------------------------: |
|    9,999 |                   1,600 |      500 |                          12,099 |
|   10,000 |                   1,600 |        0 |                          11,600 |
|   10,001 |                   1,600 |        0 |                          11,601 |
|   10,004 |                   1,601 |        0 |                          11,605 |

## 5. Failure handling / scope limits

- **409 `payment_pending`, timeout or ambiguous response:** stop the case; retain
  the cart, order, reservation and original key. Do not edit/reseed/replace it.
  Check the provider dashboard privately. Before a session has been persisted,
  retry the exact same request/cart only after investigating (save any new response
  under a new private filename rather than overwriting the first); existing checkout
  reuses the order/provider key. After persistence the cart is cleared, so this
  curl is not a general-purpose session recovery command.
- **402 `payment_failed`:** definitive request rejection cancels/releases the
  pending order. Stop and record; do not silently auto-retry (a retry would create
  another attempt). A card decline _inside_ hosted checkout is not necessarily
  the same as a definitive session-creation failure.
- **402 `payment_not_configured`, 422 currency error, 503 legal error:** inspect
  environment/selected DB/demo fixture readiness first. Never fall back to live
  credentials or bypass guards. HTTP 500/relay 502 is a failure, not acceptance.
- Provider totals differing from the table, signature rejection, missing metadata,
  or stock duplication are blockers. Save sanitized observations, not raw payloads.
- Unsupported currencies, malformed/null/mismatched replies, same-key recovery
  and the early-webhook/session race have separate automated serialization/DB
  evidence in `reports/gh-288/VERIFICATION.md` and the regression suites. Do not
  intentionally inject malformed replies into real provider connections here.
- A local DB snapshot cannot independently authenticate a dashboard observation,
  inspect the exact remote wire request or prove provider mode. The operator must
  supply the test-dashboard totals + real signed-delivery/replay evidence. This
  kit supplements, not replaces, the earlier 12-case serialization proof.

## 6. Evidence and cleanup

Copy the worksheet, record `git rev-parse HEAD`, date, operator, each command's exit
and redacted observations. Only sanitized allowlisted snapshots and cropped,
redacted dashboard delivery/total observations may be shared. Do not upload
manifests, checkout JSON, env files, HARs, full logs, signatures, provider IDs or
personal data. Check `git status --short` before committing anything.

After review: stop app, relay and tunnel; disable/remove the **test** webhook
endpoint and remove test credentials from the temporary shell. Keep or delete
the dedicated databases only after explicitly confirming their names/ownership
and preserving the approved evidence. No automatic destructive cleanup is provided.
Do not run `docker compose down -v` against shared volumes. Demo legal settings
and synthetic fixtures must never be deployed as a real merchant configuration.
