# command: set -e; git rev-parse HEAD HEAD^{tree} HEAD^ HEAD^2 origin/main; git diff --exit-code "$(cat "$SOURCE_RUN/integrated/init/verified")" HEAD; git diff --check HEAD^2 HEAD; git diff --shortstat HEAD^2 HEAD; git diff --name-status HEAD^ HEAD; node -v; npm -v; node -p "[\"typescript\",\"playwright\",\"next\"].map(x=>x+\": \"+require(x+\"/package.json\").version).join(\", \")" && set -e; echo "Prior Docker preflight on first parent (log replay, not a second setup):"; for cmd in setup doctor; do echo "npm run $cmd exit $(cat "$SOURCE_RUN/$cmd.exit")"; cat "$SOURCE_RUN/$cmd.log"; done && set -e; for dir in integrated after; do cd "$SOURCE_RUN/$dir/init"; echo "Local cluster: $dir"; cat usd.log pre.log post.log stop.log; done && cat "$SOURCE_RUN/health.cjs" && cat "$SOURCE_RUN/currency.cjs"
# revision: 2122aa3 (+1 dirty)
# runner: sandbox
# date: 2026-12-13T23:01:47.745Z
# exit: 0

# GH-275 — LOCAL-EVIDENCE

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `set -e; git rev-parse HEAD HEAD^{tree} HEAD^ HEAD^2 origin/main; git diff --exit-code "$(cat "$SOURCE_RUN/integrated/init/verified")" HEAD; git diff --check HEAD^2 HEAD; git diff --shortstat HEAD^2 HEAD; git diff --name-status HEAD^ HEAD; node -v; npm -v; node -p "[\"typescript\",\"playwright\",\"next\"].map(x=>x+\": \"+require(x+\"/package.json\").version).join(\", \")"`
- **date**: 2026-12-13T23:01:47.745Z
- **exit**: 0

```text
2122aa381dbe6240a99bfcc58dec4e4745a31496
2e6e88ce5acc4d3ef32bc9e234ca8a3c65509bf1
b508372e3f4f6fd1bdca252fd09c6d7e844d96a3
fd4cc07180067f73b2da8fb977b2bc8f2c7009f3
fd4cc07180067f73b2da8fb977b2bc8f2c7009f3
 393 files changed, 68609 insertions(+), 4206 deletions(-)
M	.env.example
M	.env.production.example
M	docs/adr/ADR-036-email-transport-selection.md
M	docs/architecture/DOMAIN-MAP.md
M	docs/domains/communications.md
M	docs/guides/EMAIL-PROVIDERS.md
M	docs/operations/SETTINGS-MATRIX.md
A	docs/planning/issues/GH-311-API-MAIL-plan.md
M	messages/en.json
M	messages/es-MX.json
A	reports/ISS-311-LOCAL-EVIDENCE.md
M	src/modules/booking/email.ts
M	src/modules/contact/service.ts
M	src/modules/email/mailpit.ts
M	src/modules/email/resend.ts
A	src/modules/email/sender.ts
M	src/modules/email/service.ts
A	src/modules/email/templates/booking-lifecycle.ts
A	src/modules/email/templates/contact-acknowledgment.ts
A	src/modules/email/templates/contact-notification.ts
A	src/modules/email/templates/contact-reply.ts
M	src/modules/email/templates/email-verification.ts
A	src/modules/email/templates/html.ts
M	src/modules/email/templates/newsletter-welcome.ts
M	src/modules/email/templates/order-confirmation.ts
M	src/modules/settings/registry.ts
M	tests/unit/email-scope-guards.test.ts
A	tests/unit/email-sender.test.ts
A	tests/unit/email-templates.test.ts
M	tests/unit/email.test.ts
v22.22.3
10.9.8
typescript: 5.9.3, playwright: 1.65.2, next: 16.5.1
```

### Command 2

- **command**: `set -e; echo "Prior Docker preflight on first parent (log replay, not a second setup):"; for cmd in setup doctor; do echo "npm run $cmd exit $(cat "$SOURCE_RUN/$cmd.exit")"; cat "$SOURCE_RUN/$cmd.log"; done`
- **date**: 2026-12-13T23:01:47.757Z
- **exit**: 0

```text
Prior Docker preflight on first parent (log replay, not a second setup):
npm run setup exit 1

> commerce-starter@0.1.0 setup
> bash scripts/setup.sh

[setup] docker not found; for restricted environments see docs/guides/SANDBOX-TOOLCHAINS.md
npm run doctor exit 1

> commerce-starter@0.1.0 doctor
> bash scripts/doctor.sh

== doctor: service setup guidance ==
  Prefer existing local/Docker or provider test services. If unavailable, see docs/guides/SANDBOX-TOOLCHAINS.md.
  This doctor checks Docker/Compose services; it does not certify sandbox stubs.
== doctor: toolchain ==
  PASS node 22.22.3
  PASS npm 10.9.8
  FAIL docker not installed
== doctor: docker ==
  FAIL docker daemon not running
== doctor: environment ==
  FAIL .env.local missing (run scripts/setup.sh)
== doctor: storefront URLs (rebuild after changing NEXT_PUBLIC_*) ==
  languages: en,es-MX prefix: always
  PASS storefront locale profile (configured; check x-commerce-storefront on /api/health after building)
  Local settings only. Match build, start and PROD_ copies; test:e2e:locales also checks rollback URL drift.
  Storefront: optional support hours are per language in src/config/brand.ts.
  Currency and shipping are DB-backed. Check Admin > Settings > Currency before checkout.
  Public provider name: live, ready legal content and a compatible checkout with shipping.
  Check payment methods with the provider; key presence is not capability verification.
== doctor: headless api ==
== doctor: legal content ==
  SKIP legal identity is DB-backed; local: db:migrate then db:seed:legal; production: workflow backup first; check-legal-compliance.ts needs an explicit direct URL
== doctor: production setup ==
  PASS .env.production.example present (committed template)
  SKIP .env.production missing - copy .env.production.example and follow docs/operations/DEPLOYMENT.md
== doctor: connectivity ==
  FAIL postgres not accepting connections (container)
  PASS postgres reachable on host port 5433
  PASS mailpit reachable (http://localhost:8026)
  PASS minio reachable (http://localhost:9002)
== doctor: application (informational) ==
  SKIP app not running (start with: npm run dev)

doctor: 4 failure(s)
```

### Command 3

- **command**: `set -e; for dir in integrated after; do cd "$SOURCE_RUN/$dir/init"; echo "Local cluster: $dir"; cat usd.log pre.log post.log stop.log; done`
- **date**: 2026-12-13T23:01:47.766Z
- **exit**: 0

```text
Local cluster: integrated
Clean migrations: 30 new store currency: MXN configured policies: [ 'USD' ]
Using USD for isolated CI fixtures per .github/workflows/ci.yml.
Local owned PostgreSQL on 55483, version 16.16 migrations 30 disposable db count 0
Valid 0029: orders (assigned_to_user_id, created_at, id).
8026/api/v1/info 200
9002/minio/health/live 200
SMTP 1026: 220 greeting; capture only, no submission
Test port available: 3000
Test port available: 3100
Chromium 158.0.8127.0 video disabled for sandbox: true
Local owned PostgreSQL on 55483, version 16.16 migrations 30 disposable db count 0
Valid 0029: orders (assigned_to_user_id, created_at, id).
8026/api/v1/info 200
9002/minio/health/live 200
SMTP 1026: 220 greeting; capture only, no submission
Test port available: 3000
Test port available: 3100
Chromium 158.0.8127.0 video disabled for sandbox: true
waiting for server to shut down.... done
server stopped
Local cluster: after
Clean migrations: 30 new store currency: MXN configured policies: [ 'USD' ]
Using USD for isolated CI fixtures per .github/workflows/ci.yml.
Local owned PostgreSQL on 55483, version 16.16 migrations 30 disposable db count 0
Valid 0029: orders (assigned_to_user_id, created_at, id).
8026/api/v1/info 200
9002/minio/health/live 200
SMTP 1026: 220 greeting; capture only, no submission
Test port available: 3000
Test port available: 3100
Chromium 158.0.8127.0 video disabled for sandbox: true
Local owned PostgreSQL on 55483, version 16.16 migrations 30 disposable db count 0
Valid 0029: orders (assigned_to_user_id, created_at, id).
8026/api/v1/info 200
9002/minio/health/live 200
SMTP 1026: 220 greeting; capture only, no submission
Test port available: 3000
Test port available: 3100
Chromium 158.0.8127.0 video disabled for sandbox: true
waiting for server to shut down.... done
server stopped
```

### Command 4

- **command**: `cat "$SOURCE_RUN/health.cjs"`
- **date**: 2026-12-13T23:01:47.771Z
- **exit**: 0

```text
const assert = require('node:assert/strict');
const net = require('node:net');
const path = require('node:path');
const {once} = require('node:events');
const repo = p => require(path.resolve(p));
async function health(){
  assert.notEqual(process.env.NODE_ENV,'production');
  for(const [name,port] of Object.entries({DATABASE_URL:55483,DATABASE_URL_UNPOOLED:55483,S3_ENDPOINT:9002,MAILPIT_URL:8026,NEXT_PUBLIC_APP_URL:3000})){
    const u=new URL(process.env[name]);assert.ok(['127.0.0.1','localhost'].includes(u.hostname));assert.equal(u.port,String(port));
    if(name.startsWith('DATABASE_'))assert.equal(u.pathname,'/commerce');
  }
  assert.equal(process.env.EMAIL_PROVIDER,'mailpit');
  for (const k of ['STRIPE_SECRET_KEY','CONEKTA_PRIVATE_KEY','RESEND_API_KEY','VERCEL_TOKEN','PLAYWRIGHT_TEST_BASE_URL','THEME_PACKS','NEXT_PUBLIC_STOREFRONT_LOCALES','NEXT_PUBLIC_LOCALE_PREFIX']) assert.ok(!process.env[k]);
  const sql=repo('node_modules/postgres')(process.env.DATABASE_URL_UNPOOLED,{max:1,connect_timeout:3});
  try {
    const [info]=await sql`select current_setting('server_version') as version, current_database() as db, current_setting('data_directory') as location, (select count(*)::int from drizzle.__drizzle_migrations) as migrations, (select count(*)::int from pg_database where datname like 'iss126_test_%') as test_dbs`;
    assert.equal(info.db,'commerce');assert.equal(info.migrations,30);assert.equal(info.location,path.join(process.env.U,'data'));
    console.log('Local owned PostgreSQL on 55483, version',info.version,'migrations',info.migrations,'disposable db count',info.test_dbs);
    assert.equal(info.test_dbs,0);
    const [idx]=await sql`select i.indisvalid, i.indisready, pg_get_indexdef(i.indexrelid) as definition from pg_index i where i.indexrelid='public.idx_orders_assigned_created_id'::regclass`;
    assert.equal(idx.indisvalid,true);assert.equal(idx.indisready,true);assert.match(idx.definition,/ ON public.orders USING btree \(assigned_to_user_id, created_at, id\)/);
    console.log('Valid 0029: orders (assigned_to_user_id, created_at, id).');
  } finally {await sql.end()}
  for(const endpoint of ['8026/api/v1/info','9002/minio/health/live']) {
    const res=await fetch('http://127.0.0.1:'+endpoint,{redirect:'manual',signal:AbortSignal.timeout(3500)});
    console.log(endpoint,res.status);assert.equal(res.status,200);await res.text();
  }
  const socket=net.createConnection(1026,'127.0.0.1');socket.setTimeout(3000,()=>socket.destroy(new Error('SMTP timeout')));
  try {const [intro]=await once(socket,'data');assert.match(String(intro),/^220/);console.log('SMTP 1026: 220 greeting; capture only, no submission');}finally{socket.destroy()}
  for(const port of [3000,3100]){
    const server=net.createServer().listen(port,'0.0.0.0');await once(server,'listening');await new Promise(resolve=>server.close(resolve));console.log('Test port available:',port);
  }
  const browser=await repo('node_modules/playwright').chromium.launch();
  try{console.log('Chromium',browser.version(),'video disabled for sandbox:',process.env.PLAYWRIGHT_DISABLE_VIDEO==='1')}finally{await browser.close()}
}
health().catch(e=>{console.error('Local environment precondition failed:',e.name,e.code??'');process.exitCode=1});
```

### Command 5

- **command**: `cat "$SOURCE_RUN/currency.cjs"`
- **date**: 2026-12-13T23:01:47.777Z
- **exit**: 0

```text
const path=require('node:path'),assert=require('node:assert/strict');
const p=process.env, db=new URL(p.DATABASE_URL_UNPOOLED);assert.equal(db.hostname,'127.0.0.1');assert.equal(db.port,'55483');assert.equal(db.pathname,'/commerce');assert.notEqual(p.NODE_ENV,'production');
const sql=require(path.resolve('node_modules/postgres'))(db.href,{max:1,connect_timeout:5});
(async()=>{
 const [s]=await sql`select current_setting('data_directory') as d, (select count(*)::int from drizzle.__drizzle_migrations) as n, (select count(*)::int from products) as products`;
 assert.equal(s.d,p.U+'/data');assert.equal(s.n,30);assert.equal(s.products,0);
 const [profile]=await sql`select currency, shipping_policies from store_currency_settings where id=1`;
 console.log('Clean migrations:',s.n,'new store currency:',profile.currency,'configured policies:',Object.keys(profile.shipping_policies));
 assert.equal(profile.currency,'MXN'); assert.equal(profile.shipping_policies.USD.freeThresholdInCents,10000);assert.equal(profile.shipping_policies.USD.standardInCents,500);
 const xs=await sql`update store_currency_settings set currency = 'USD' where id = 1 and currency = 'MXN' returning currency`;assert.equal(xs[0].currency,'USD');console.log('Using USD for isolated CI fixtures per .github/workflows/ci.yml.');
})().catch(e=>{console.error(e.name,e.code);process.exitCode=1}).finally(()=>sql.end());
```
