# Sandbox Toolchains: Chromium and PostgreSQL Without the CDN

How to get a real browser and a real database inside a network-restricted
sandbox, where `npx playwright install` and Docker are not available.

> **Why this file exists.** This setup was re-derived from scratch more than
> five times across sessions, each time costing 30–60 minutes and usually one
> wrong hypothesis ("the cookie is broken", "the app 500s") before the actual
> cause was found. Every command below was verified in this repository's
> environment, from a clean sandbox, on 2026-12-05. If you are about to
> reproduce an E2E or integration failure locally, start here instead of
> rediscovering it.
>
> **The rule this file encodes:** a failed `playwright install` or a missing
> `psql` is an _environment setup problem_, not a reason to weaken a test, skip
> a gate, or accept that a failure "only happens in CI". Install the binary.

## Mandatory sandbox tooling setup

**This guide is the single source of truth for project sandbox tooling and
services.** [Sandbox Environment](SANDBOX-ENVIRONMENT.md) covers only general
provisioning principles (channels, isolation, memory) and the verified
standalone-tool catalog; `AGENTS.md`, `README.md`, and `WORKFLOW.md` link
here and must not restate these steps. If another doc conflicts with this
section, this section wins and the other doc is wrong.

Before implementing or testing anything that needs a browser, PostgreSQL,
S3, or email in a restricted sandbox:

1. Run `npm run sandbox:probe` once per session (inventory only).
2. Provision the pinned binaries: `npm run sandbox:bootstrap -- --check`
   first (verify-only); if it exits non-zero, run
   `npm run sandbox:bootstrap`. It installs PostgreSQL 16.16
   (`@embedded-postgres/linux-x64`), Chromium 158.0.8127.0
   (`@sparticuz/chromium`), and `s3rver@3.7.1` into
   `${SANDBOX_TOOLS_DIR:-~/.cache/commerce-sandbox}`, smoke-tests each real
   binary, and writes `env.sh` plus the gitignored standalone
   `playwright.local.config.ts` (never overwriting an existing one). It
   starts no services and touches no tracked files.
3. Source the env: `. ~/.cache/commerce-sandbox/env.sh` (or
   `$SANDBOX_TOOLS_DIR/env.sh`).
4. Only then start the services the task needs (§§2, 5), prepare the database
   (§3), and assemble the CI env (§4).

Rules:

- Do not hand-roll `/tmp` installs, edit `playwright.config.ts`, or declare
  `Blocked` for a missing browser/`psql`/Docker before running the steps
  above and recording their output. The manual commands in §§1-2 are the
  reference for what the script does and a fallback only when the script
  fails — then fix the script and this guide in the same batch (§8).
- Where Docker or a real provider test service is available, prefer it
  ("Start here" step 1: `npm run setup` / `npm run doctor`). The mandatory
  bootstrap is the sandbox fallback provisioning, not a Docker replacement;
  in a sandbox without Docker it is not optional.
- The sandbox Node is used as-is: it satisfies `engines >=20.9.0` even when
  its major differs from `.nvmrc` (the bootstrap warns) — record the version
  in your evidence instead of provisioning a pinned Node.
- Evaluated and rejected (2026-12-17): vendoring `node_modules` on an orphan
  branch (the crates.io analogue — unnecessary, since `registry.npmjs.org`
  is reachable and cold `npm ci` measured ~16s/752 MB, and it would lock in
  platform-native binaries); provisioning a pinned Node (no
  `@toolchain-bin/node-*` on npm, `nodejs.org` TLS-blocked, no binary assets
  on nodejs GitHub releases).

## Start here: choose services before implementing

1. Identify the services needed by the issue and the tests that exercise them.
   Check existing processes, ports, environment and test configuration first;
   coordinate before changing shared resources. Prefer a working local/Docker
   stack or a real provider's test environment. For the standard stack follow
   [Quick Start](../../README.md#quick-start): `npm run setup` and
   `npm run doctor`. Doctor checks Compose, so its failures remain meaningful
   even if alternative services are running.
2. If Docker, a local browser/database, or the necessary service is unavailable,
   run the mandatory setup above first, then use the relevant fallback sections
   below. Install only what is needed. Record
   actual services, ports, commands, results and limitations in the issue evidence;
   request real-service/CI verification when a fallback cannot establish it.
3. Check the target before any migration or seed: use only an explicitly owned,
   disposable test database and test credentials; never point these recipes at
   production or shared data. Do not overwrite `.env.local`. Check port ownership
   before starting anything; stop only processes you started. Compose volumes and
   `/tmp` test data persist until removed/reset: do not delete shared volumes or
   data as a cleanup shortcut.

### Service map

| Need                                  | Preferred local/test setup and check                                                                                                                                                | Fallback when unavailable / evidence                                                                                                                                               |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Test website                          | `npm run dev` for development; for E2E `npm run build` then `npm run test:e2e` (Playwright starts `npm run start`). Check `http://localhost:3000/api/health`.                       | Section 4 covers a manually started production build and its Playwright configuration. Rebuild after changes.                                                                      |
| Browser                               | Install Playwright Chromium normally (`npx playwright install chromium`); run `npm run test:e2e`.                                                                                   | Section 1 uses an npm-distributed Chromium and a local config when the normal download is blocked; record the browser/version and differences from CI.                             |
| PostgreSQL                            | Compose `db` on host port 5433; `docker compose exec -T db pg_isready -U commerce -d commerce`. Setup runs migrations/seeds only against its guarded local target.                  | Sections 2–3 run real embedded PostgreSQL and prepare a disposable database. Migrate/seed only after verifying the URL and ownership.                                              |
| Email                                 | Compose Mailpit HTTP UI/API on 8026 and SMTP capture on 1026; check `curl -fsS http://localhost:8026/api/v1/info`. The app's non-production mail path uses HTTP, not SMTP.          | Section 5's HTTP-only stub supports a limited API; it does **not** test Mailpit or SMTP delivery. Production provider behavior requires a suitable real provider test environment. |
| Object storage                        | Compose MinIO S3 API on 9002, console on 9003; check `curl -fsS http://localhost:9002/minio/health/live`.                                                                           | Section 5's s3rver is S3-compatible for exercised paths, not MinIO or cloud-provider parity.                                                                                       |
| Jobs, webhooks and external providers | Inspect the issue, tests, `.env.example`, and relevant integration/operations docs for prerequisites, credentials and safe provider test modes; run only authorized test workflows. | No general substitute is promised here. Record missing coverage and obtain real integration or CI evidence rather than treating mocks as provider proof.                           |

`npm run test:unit`, `npm run test:integration`, and `npm run test:e2e` have
different prerequisites; consult the tests and `scripts/verify.sh` before
selecting a gate. The full verification and evidence requirements remain in
[VERIFICATION-STANDARD.md](../agent-workflow/VERIFICATION-STANDARD.md).

## 0. What the sandbox actually allows

Run `bash scripts/sandbox/probe-environment.sh` for local inventory. See
[Sandbox Environment](SANDBOX-ENVIRONMENT.md) for allowed hosts, npm and PyPI
provisioning, shared libraries, memory budgeting and verified standalone tools.

| Need                                    | Blocked?                             | Working route                           |
| --------------------------------------- | ------------------------------------ | --------------------------------------- |
| Chromium for Playwright                 | `cdn.playwright.dev` → `ECONNRESET`  | `@sparticuz/chromium` from npm          |
| PostgreSQL server                       | Docker unavailable                   | `@embedded-postgres/linux-x64` from npm |
| `psql` / `createdb`                     | **not shipped** by embedded-postgres | `postgres` (the JS client)              |
| Pinned tool binaries, per session       | Re-derived by hand each session      | `scripts/sandbox/bootstrap-tools.sh`    |
| `gh run view --log`, artifact downloads | `*.blob.core.windows.net` TLS-closed | read the run page in a browser          |

Two consequences worth internalising:

1. **Prefer bundled binaries.** Registry access does not guarantee a compatible
   executable or access to secondary downloads. Smoke-test the required behavior.
2. **Neither `/tmp` nor the tools dir survives a sandbox reset.** Re-run the
   mandatory setup after every reset; never store anything in either place
   that you would need to re-derive. This guide lives in the repo for exactly
   that reason.

## 1. Chromium via `@sparticuz/chromium`

`npx playwright install chromium` fails here:

```
Downloading Chrome for Testing 159.0.8154.6 from
  https://cdn.playwright.dev/builds/cft/159.0.8154.6/linux64/chrome-linux64.zip
  code: 'ECONNRESET', host: 'cdn.playwright.dev'
```

`@sparticuz/chromium` ships the same unbundled Chromium **inside the npm
tarball**, so no CDN is involved. Verified version: **158.0.0**, which extracts
to **Chromium 158.0.8127.0** (Playwright `^1.65.1` drives it fine — the version
does not need to match exactly, only be recent enough).
`bootstrap-tools.sh` automates the extraction, library decompression, and
local Playwright config below into the tools dir; the manual `/tmp` steps
remain as reference.

```bash
mkdir -p /tmp/chrom && cd /tmp/chrom && npm init -y && npm i @sparticuz/chromium@158.0.0
```

### Extract the binary

```bash
cd /tmp/chrom && node -e '
(async () => {
  const mod = require("@sparticuz/chromium");
  const Chromium = mod.default ?? mod;   // NOTE: .default is required
  console.log(await Chromium.executablePath());
})();
'
# -> /tmp/chromium
```

**API gotchas, both of which cost time:**

- `require("@sparticuz/chromium").default` — the export is wrapped. Without
  `.default` you get `undefined`.
- `executablePath` is a **static on the default export**, not an instance
  method. `const c = new Chromium(); c.executablePath()` does not exist.
- `require("@sparticuz/chromium/package.json")` throws
  `ERR_PACKAGE_PATH_NOT_EXPORTED` — read the version with
  `grep -m1 '"version"' node_modules/@sparticuz/chromium/package.json`.

### Supply the missing shared libraries

The extracted binary needs NSS/NSPR, which this sandbox does not have:

```
/tmp/chromium: error while loading shared libraries: libnspr4.so:
  cannot open shared object file: No such file or directory
```

The libraries are in the same npm package, brotli-compressed. Decompress them
once:

```bash
cd /tmp/chrom && node -e '
const fs = require("fs"), zlib = require("zlib");
fs.writeFileSync(
  "/tmp/al2023.tar",
  zlib.brotliDecompressSync(
    fs.readFileSync("node_modules/@sparticuz/chromium/bin/al2023.tar.br"),
  ),
);
'
mkdir -p /tmp/libs && tar -xf /tmp/al2023.tar -C /tmp/libs
# -> /tmp/libs/lib (12 files: libnspr4, libnss3, libnssutil3, libfreebl3, …)
```

Then **every** invocation needs the library path:

```bash
LD_LIBRARY_PATH=/tmp/libs/lib /tmp/chromium --version
# -> Chromium 158.0.8127.0
```

### Point Playwright at it

Do not edit `playwright.config.ts` for a sandbox. Use a local, uncommitted
config. Make it **standalone**, not a spread of the real one:

```ts
// playwright.local.config.ts  — GITIGNORED, never commit
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  timeout: 60_000,
  fullyParallel: false,
  retries: 0,
  workers: 1,
  reporter: [["list"]],
  use: {
    baseURL: "http://localhost:3000",
    trace: "off",
    screenshot: "off",
    video: "off", // @sparticuz/chromium ships no ffmpeg binary
    launchOptions: {
      executablePath: "/tmp/chromium",
      args: ["--no-sandbox", "--disable-dev-shm-usage", "--disable-gpu"],
    },
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
```

Spreading `playwright.config.ts` (`{ ...base, use: { ...base.use, … } }`) also
inherits its `webServer` block, and that changes what the config does — see
§4 for why. The standalone form above is the one this guide's recipes assume.

```bash
LD_LIBRARY_PATH=/tmp/libs/lib npx playwright test --config=playwright.local.config.ts
```

> **Never add `--single-process` or `--no-zygote`.** They were tried to reduce
> memory once and turned a clean 37-test suite into 18 failures with
> `Target page, context or browser has been closed` — a harness crash that
> looks exactly like an app bug. Leave them out.

> **Keep `playwright.local.config.ts` out of commits.** `git add -A` will take
> it; `git rm --cached playwright.local.config.ts` if it slips in.

## 2. PostgreSQL via `@embedded-postgres/linux-x64`

No Docker, so the repo's `docker compose` services are unavailable. The npm
package ships the real binaries. Verified versions: **19.0.0-beta.20** (PostgreSQL 19.0) and **16.16.0-beta.19** (PostgreSQL 16.16, matching the CI major). Pin the latter when CI-major parity matters.
`bootstrap-tools.sh` installs the same pin into the tools dir and runs the
package's `hydrate-symlinks.js` postinstall explicitly (it creates the
`libicui18n.so.60`-style SONAME symlinks; an `--ignore-scripts` install
without it fails to load shared libraries). The manual `npm i` recipe below
runs that postinstall automatically.

```bash
mkdir -p /tmp/pgtest && cd /tmp/pgtest && npm init -y \
  && npm i @embedded-postgres/linux-x64@16.16.0-beta.19
```

### It ships three binaries, and that is all

```
node_modules/@embedded-postgres/linux-x64/native/bin/
  initdb  pg_ctl  postgres
```

**There is no `psql` and no `createdb`.** Any instructions using them will fail.
Use the `postgres` JS client instead (below).

### Initialise and start

```bash
export PGBIN=/tmp/pgtest/node_modules/@embedded-postgres/linux-x64/native/bin

$PGBIN/initdb -D /tmp/pgdata -U commerce --auth=trust --encoding=UTF8
$PGBIN/pg_ctl -D /tmp/pgdata \
  -o "-p 5433 -k /tmp" -l /tmp/pg.log start
$PGBIN/pg_ctl -D /tmp/pgdata status     # confirm it is up
```

`-k /tmp` sets the unix-socket directory; `-p 5433` matches the port the repo
already uses for Postgres, so existing `DATABASE_URL` values keep working.

### Create the database without `psql`

```bash
cd /tmp/pgtest && npm i postgres && node -e '
(async () => {
  const mod = require("postgres");
  const sql = (mod.default ?? mod)("postgres://commerce@localhost:5433/postgres");
  await sql.unsafe("CREATE DATABASE commerce").catch(() => {});
  const r = await sql.unsafe("SELECT version()");
  console.log(r[0].version.split(",")[0]);   // PostgreSQL 19.0 on x86_64…
  await sql.end();
})();
'
```

`require("postgres")` needs the same `.default` unwrap as the Chromium package
in a CJS context.

### Environment for the app

```bash
export DATABASE_URL=postgres://commerce@localhost:5433/commerce
export DATABASE_URL_UNPOOLED=$DATABASE_URL
export BETTER_AUTH_SECRET=local-dev-secret-for-e2e-verification-only
```

## 3. Migrations and seeds (the part that actually bites)

`scripts/migrate-16a.ts` **fails on a fresh database** with `42P01`. Use the
migration runner directly instead:

```bash
cd <repo> && npx tsx -e '
import { runMigrations } from "./src/infrastructure/db/migrate";
runMigrations();
'
```

Seed order matters. `runSeeds()` needs the React Server Component condition:

```bash
npx tsx --conditions=react-server -e '
import { runSeeds } from "./src/infrastructure/db/seed";
runSeeds();
'
npx tsx scripts/seed.ts
npx tsx src/infrastructure/db/seed-legal.ts    # REQUIRED for checkout E2E
```

**Skipping `seed-legal.ts` is the single most common false failure.** Without
it, checkout redirects to `/en/checkout?consent=legal_unavailable` and the E2E
times out waiting for `/orders/ORD-`, which reads like an authorization bug and
is not one.

## 4. Running the E2E suite against the real production build

Use a production build for Gate 6-like E2E coverage. The fallback browser and
service substitutes can differ from CI, so a local pass does not establish CI parity:

```bash
npm run build
npx next start -p 3000        # production build, NODE_ENV=production

LD_LIBRARY_PATH=/tmp/libs/lib npx playwright test \
  --config=playwright.local.config.ts
```

**The local config starts no server.** `playwright.local.config.ts` has no
`webServer` block — it only supplies `launchOptions` (the extracted Chromium)
and turns off video/trace/screenshots. So with the standalone config you must
start the app yourself, always, regardless of `CI`:

```bash
npm run build
npx next start -p 3000
LD_LIBRARY_PATH=/tmp/libs/lib npx playwright test --config=playwright.local.config.ts
```

This is the difference between the two configs, and it is why the recipe above
is standalone. `webServer` — and therefore `reuseExistingServer: !process.env.CI`
— exists only in the repo's `playwright.config.ts`. A spread of it inherits
`webServer`, so a config built that way behaves like the base one: if `CI=true`
and your hand-started app answers the health URL, Playwright rejects it. If you
run the base config against a server you started by hand, `CI` must be unset or
the run aborts immediately:

```
Error: http://localhost:3000/api/health is already used, make sure that
       nothing is running on the port/url or set reuseExistingServer:true
```

**`baseURL` defaults to port 3000 in both configs** (`PLAYWRIGHT_TEST_BASE_URL`
overrides it). The local config hardcodes it, so on any other port pass the
variable — there is no readiness probe to fight with, but the tests would
otherwise drive the wrong server:

```bash
npx next start -p 3004
PLAYWRIGHT_TEST_BASE_URL=http://localhost:3004 \
LD_LIBRARY_PATH=/tmp/libs/lib npx playwright test --config=playwright.local.config.ts
```

If you move the app off 3000, `NEXT_PUBLIC_APP_URL` must move with it, and it
has to be set **before `npm run build`** — it is inlined into the build.

### Put the CI env in one file you can re-source

Every command below needs the `env:` block from `ci.yml`. Write it once to
`/tmp/ci-env.sh`; because `/tmp` does not survive a reset (§0), recreate it at
the start of any session where it is missing:

```bash
cat > /tmp/ci-env.sh <<'SH'
export DATABASE_URL=postgres://commerce@localhost:5433/commerce
export DATABASE_URL_UNPOOLED=$DATABASE_URL
export S3_ENDPOINT=http://127.0.0.1:9002
export S3_REGION=us-east-1
export S3_ACCESS_KEY_ID=S3RVER            # s3rver's default; CI uses MinIO creds
export S3_SECRET_ACCESS_KEY=S3RVER
export S3_BUCKET_NAME=commerce-deliverables
export SMTP_HOST=localhost
export SMTP_PORT=1026
export MAILPIT_URL=http://127.0.0.1:8026
export EMAIL_PROVIDER=mailpit
export STRIPE_WEBHOOK_SECRET=whsec_test_ci_secret
export CONEKTA_WEBHOOK_SECRET=whsec_conekta_ci_secret
export ORDER_PROOF_SECRET=ci-only-order-proof-secret-not-a-production-value
export BETTER_AUTH_SECRET=ci-only-session-signing-secret-not-a-production-value
export NEXT_PUBLIC_APP_URL=http://localhost:3000
export UNSUBSCRIBE_SECRET=ci-only-unsubscribe-secret-not-a-production-value
export CONTACT_EMAIL=support@commerce.test
SH
```

`UNSUBSCRIBE_SECRET` is required for the newsletter-unsubscribe flow (and in
production the token verifier fails closed when it is missing) — omitting it
makes the unsubscribe E2E/page render "unavailable". Keep this file aligned with
the `env:` block in `.github/workflows/ci.yml`.

Verify the file exists before sourcing it — `. /tmp/ci-env.sh` on a missing
file fails the whole command chain and the build then runs with no env at all,
which is the failure mode described below.

### Rebuild after every source change, with the same env

`next start` serves the **compiled** `.next` output, so an edit to `src/` is
invisible until `npm run build` runs again. Worse, a build made **without** the
`env:` block from `ci.yml` bakes in missing secrets and produces a wave of
failures that look like regressions but are the environment:

```bash
# every time, or the run lies to you
# PORT must match NEXT_PUBLIC_APP_URL (set in the script above) and the
# PLAYWRIGHT_TEST_BASE_URL you pass to the tests.
test -f /tmp/ci-env.sh || echo "MISSING /tmp/ci-env.sh — recreate it above"
PORT=3000
test -f /tmp/ci-env.sh && . /tmp/ci-env.sh \
  && NEXT_PUBLIC_APP_URL="http://localhost:$PORT" npm run build \
  && npx next start -p "$PORT"
```

If a suite that was passing suddenly fails broadly after a small source change,
check the build env before reading a single assertion.

### Reproduce CI's environment literally

Gate 6 runs the **production** build, so anything the production path refuses to
do without configuration will fail there and not in unit or integration tests.
The clearest example: `ORDER_PROOF_SECRET`, which deliberately throws in
production rather than fall back to a forgeable constant. When CI did not
provide it, checkout threw while issuing the guest order proof and Playwright
reported only:

```
TimeoutError: page.waitForURL: Timeout 20000ms exceeded
```

A navigation timeout, for a missing environment variable. When an E2E fails in
BOTH CI and locally, and the local server log shows a thrown error, read the
server log before reading the test:

```bash
npx next start -p 3000 2>&1 | tee /tmp/server.log   # then grep for "⨯ Error"
```

Also check for a stale `.env.local` before concluding anything — it will supply
variables CI does not have and hide the difference you are chasing. Copy the
job's `env:` block from `.github/workflows/ci.yml` and run with `env -u`:

```bash
env -u BETTER_AUTH_SECRET ORDER_PROOF_SECRET=<ci-value> \
  DATABASE_URL=… npx next start -p 3000
```

## 5. Local Mailpit HTTP and S3-compatible test stubs

Docker is unavailable here, but the focused integration and E2E paths can use
small local substitutes. These are **test stubs**, not full Mailpit or MinIO
instances and not production-service validation.

### Start the stubs

Run each in its own terminal and leave both running while tests execute:

```bash
# Terminal 1: in-memory HTTP API for the Mailpit endpoints used by the app
node scripts/sandbox/mailpit-stub.cjs

# Terminal 2: reuses the bootstrap-tools s3rver install in the tools dir
# (installs s3rver@3.7.1 there on first run), then starts it
scripts/sandbox/start-s3rver-stub.sh
```

Defaults bind only to loopback: Mailpit HTTP at `127.0.0.1:8026` and the
S3-compatible API at `127.0.0.1:9002`. Override ports/paths with
`MAILPIT_STUB_PORT`, `S3_STUB_PORT`, `S3_STUB_ROOT`, or `S3_STUB_DATA_DIR` if
needed. Mail is held in memory and disappears when the process stops. S3
objects live under `${SANDBOX_TOOLS_DIR:-~/.cache/commerce-sandbox}/s3-stub/data` by default and are kept between
runs. Both processes stop with Ctrl-C.

The Mailpit stub implements only `POST /api/v1/send`, `GET /api/v1/messages`,
`GET /api/v1/message/:id`, and a basic health response. It does **not** provide
SMTP. The app's non-production email service uses the Mailpit HTTP API; setting
`SMTP_HOST`/`SMTP_PORT` is not needed for these tests. The stub preserves `ReplyTo` for the exercised API path, but does not prove
actual Mailpit header delivery; run that assertion against real Mailpit.

The S3 stub is `s3rver`, not MinIO. Its default test credentials are `S3RVER` /
`S3RVER`; the storage integration test verified bucket creation, object
write/read, metadata inspection, presigned read URL, and delete behavior.
Deliverable workflows also exercised listing objects. Note that `s3rver@3.7.1`
does not replicate full MinIO/S3 presigned POST policy enforcement (such as
`content-length-range`, `eq $Content-Type`, or bucket `POST` CORS headers) or
24-hour lifecycle expiration; run `tests/integration/catalog-import-upload.test.ts`
and `tests/e2e/admin-product-import.spec.ts` against real MinIO (or CI) to prove
presigned POST policy enforcement and CORS behavior.

**Bucket CORS for the browser upload path.** Out of the box s3rver sends no
`Access-Control-Allow-Origin`, so the wizard's direct browser `POST` fails and
silently takes the multipart fallback — `admin-product-import.spec.ts` then fails
on `content-type: application/json` while every other import test passes, which
reads like an app regression and is not one. Give the bucket a CORS config and
pass it with `--configure-bucket` (this is a local-only launch, not a repo
script change):

```bash
S3_STUB_ROOT="${SANDBOX_TOOLS_DIR:-$HOME/.cache/commerce-sandbox}/s3-stub"
mkdir -p "$S3_STUB_ROOT/config"
cat > "$S3_STUB_ROOT/config/cors.xml" <<'XML'
<CORSConfiguration>
    <CORSRule>
        <AllowedOrigin>http://localhost:3000</AllowedOrigin>
        <AllowedMethod>POST</AllowedMethod>
        <AllowedMethod>GET</AllowedMethod>
        <AllowedMethod>HEAD</AllowedMethod>
        <AllowedMethod>DELETE</AllowedMethod>
        <AllowedHeader>*</AllowedHeader>
        <ExposeHeader>ETag</ExposeHeader>
    </CORSRule>
</CORSConfiguration>
XML

"$S3_STUB_ROOT/node_modules/.bin/s3rver" \
  --directory "$S3_STUB_ROOT/data" --address 127.0.0.1 --port 9002 \
  --no-vhost-buckets --silent \
  --configure-bucket commerce-deliverables "$S3_STUB_ROOT/config/cors.xml"
```

Verified 2026-12-13: with this config the presigned browser path works and
`tests/e2e/admin-product-import.spec.ts` + `admin-product-import-fallback.spec.ts`
pass 7/7 locally. Policy enforcement (oversize and wrong-type rejection) still
requires real MinIO/CI.

**Three traps this guide's own recipes hit.** Reset the database between full
integration runs: repeated runs accumulate `catalog-import` fixtures until the
category list exceeds the 20 it prints in an unknown-category message, and
`catalog-import.test.ts` then fails on a missing `available-<stamp>` entry.
A CSV `stock` column on a _new_ variant is its initial stock, so it reports
`Stock changes 0`, not a stock adjustment.

And **every Playwright launch must source `/tmp/ci-env.sh`**. Spec modules read
`process.env.DATABASE_URL` at import time; without the block it falls back to
port 5432 and fails `beforeAll` with a bare `AggregateError` whose cause is
`ECONNREFUSED ::1:5432` — which reads like a database outage rather than a
missing variable:

```bash
. /tmp/ci-env.sh && LD_LIBRARY_PATH=/tmp/libs/lib npx playwright test \
  --config=playwright.local.config.ts
```

The **contact form is rate-limited in the database** (5 submissions / 10 min per
fingerprint, ISS-127), so a third or fourth full E2E run makes
`storefront.spec.ts` "submits contact form" fail with "Too many messages" —
a testing artifact, not a regression. Clear it between runs:

There is no `psql` here (§"It ships three binaries"), so clear it with the JS
client the rest of this guide uses. Run it **from the repository root**, where
`postgres` resolves (a bare `node -e` in `/tmp` fails with `MODULE_NOT_FOUND`):

```bash
node -e '
(async () => {
  const mod = require("postgres");
  const sql = (mod.default ?? mod)(process.env.DATABASE_URL);
  await sql`delete from rate_limit_buckets where key like ${"%contact%"}`;
  await sql.end();
})();
'
```

The block also needs `EMAIL_ALLOW_MAILPIT_IN_PRODUCTION=true`. `next start` runs
with `NODE_ENV=production`, where `EMAIL_PROVIDER=mailpit` is blocked by design
(ADR-036 / ISS-127) unless the staging escape hatch is set. Without it the app
reports `email: degraded` and `contact-admin.spec.ts` fails on "Reply sent and
logged." — the code is correct; the capture transport was refused.

### Point tests at the stubs

Keep the database variables from section 2, and export the service settings:

```bash
export MAILPIT_URL=http://127.0.0.1:8026
export S3_ENDPOINT=http://127.0.0.1:9002
export S3_REGION=us-east-1
export S3_ACCESS_KEY_ID=S3RVER
export S3_SECRET_ACCESS_KEY=S3RVER
export S3_BUCKET_NAME=commerce-deliverables

npx vitest run tests/integration/email.test.ts tests/integration/storage.test.ts
```

Then run the broader gates with these service variables plus the application
and test variables required by the suite (including the database settings above):

```bash
npm run test:integration
LD_LIBRARY_PATH=/tmp/libs/lib npx playwright test \
  --config=playwright.local.config.ts --retries=0
```

### Verified coverage and limits

With these stubs, the full local production-build E2E run passed **47 tests**
and skipped **1** (`theme-override`, which requires `THEME_PACKS`; that test
passes separately with `THEME_PACKS=atelier-sample`). The contact notification
flow that previously failed without Mailpit now passes. Integration coverage
reaches **213/213 tests across 46/46 files**; storage, email, booking-email,
booking-reminder, deliverable, and worker-storage tests pass. The legal-documents
parent-delete assertion that used to fail here was a real portability bug, now
fixed: PostgreSQL 18 changed the SQLSTATE for a violated `ON DELETE RESTRICT`
foreign key from 23503 (`foreign_key_violation`) to 23001
(`restrict_violation`), so the test pinned one major's spelling. It now asserts
the condition via `isReferencedRowViolation` in `tests/helpers/postgres-error.ts`.
That historical run used PostgreSQL 19.0 beta, not CI's PostgreSQL 16, so it is
not a claim of full CI parity. Even when using the pinned PostgreSQL 16 binary,
the service stubs remain different from CI. `npm run verify` remains a separate required gate.

These results show the stubs unblock the exercised local test paths; they do
not emulate all Mailpit/MinIO behavior, SMTP, or cloud-provider semantics.
Use real CI services for release evidence and compare failures against CI before
attributing them to a code change.

## 6. What still cannot be done from here

- **CI logs and artifacts.** `gh run view --log` and artifact downloads resolve
  to `*.blob.core.windows.net`, which TLS-closes. Only
  `gh api repos/…/check-runs/<id>/annotations` works. Ask the user to read the
  run page, or run the failing gate locally with the recipe above.

## 7. Cheat sheet

```bash
# Mandatory sandbox setup (canonical steps: "Mandatory sandbox tooling setup" above)
npm run sandbox:probe
npm run sandbox:bootstrap -- --check || npm run sandbox:bootstrap
. ~/.cache/commerce-sandbox/env.sh    # PGBIN, SANDBOX_CHROMIUM_BIN/LIBS, DATABASE_URL

# Postgres (§2 — disposable data dir; stop with pg_ctl when done)
"$PGBIN/initdb" -D /tmp/pgdata -U commerce --auth=trust
"$PGBIN/pg_ctl" -D /tmp/pgdata -o "-p 5433 -k /tmp" -l /tmp/pg.log start

# E2E (§4: production build + server first; LD_LIBRARY_PATH comes from env.sh / generated config)
npx playwright test --config=playwright.local.config.ts

# Fallback only if bootstrap-tools.sh fails — manual equivalents in §§1-2:
#   Chromium: npm i @sparticuz/chromium@158.0.0, extract executablePath(), decompress bin/al2023.tar.br
#   Postgres: npm i @embedded-postgres/linux-x64@16.16.0-beta.19 (run its hydrate-symlinks postinstall)
```

## 8. When this guide is wrong

Package layouts change. Verify rather than assume, and fix this file in the
same commit that proves it wrong:

```bash
ls node_modules/@embedded-postgres/linux-x64/native/bin/   # psql present?
ls node_modules/@sparticuz/chromium/bin/                   # *.br names changed?
grep -m1 '"version"' node_modules/@sparticuz/chromium/package.json
```
