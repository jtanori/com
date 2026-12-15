# command: set -e; git rev-parse HEAD HEAD^{tree} HEAD^ HEAD^^2 origin/main; git diff --exit-code "$(cat "$SOURCE_RUN/integrated/init/verified")" HEAD; git diff --check HEAD^^2 HEAD; git diff --shortstat HEAD^^2 HEAD; git diff --name-status HEAD^ HEAD; node -v; npm -v; node -p "[\"typescript\",\"playwright\",\"next\"].map(x=>x+\": \"+require(x+\"/package.json\").version).join(\", \")" && set -e; git diff --exit-code HEAD^ HEAD -- . ":(exclude)tests/unit/email.test.ts"; git diff HEAD^ HEAD -- tests/unit/email.test.ts; git hash-object tests/{unit/email,integration/email,integration/booking-email}.test.ts vitest.config.ts && set -e; for dir in integrated after; do cd "$SOURCE_RUN/$dir/init"; echo "Local cluster: $dir"; cat usd.log pre.log post.log stop.log; done && cat "$SOURCE_RUN/health.cjs" && cat "$SOURCE_RUN/currency.cjs" && set -eu; for ancestor in 873d4fd bf97400 fd4cc07; do git merge-base --is-ancestor "$ancestor" HEAD; git rev-parse "$ancestor"; done; for p in docs/adr/ADR-0{07,08,16,17,24,28,30,35}-*.md; do git cat-file -e "HEAD:$p"; echo "Contract present: $p"; done; git diff --name-only HEAD^^2 HEAD -- README.md docs/{architecture/{ARCHITECTURE,DOMAIN-MAP,INTEGRATIONS},security/SECURITY,domains/{payments,booking,catalog-inventory,identity-auth,collaborators,communications,compliance},guides/{HEADLESS-API,DESIGN-SYSTEM-CONTRIBUTING,INTEGRATION_GUIDE,BACKGROUND-JOBS},specs/{DESIGN-SYSTEM_SPEC,COMPONENT-CATALOG,THEMING_SPEC,PAGES_SPEC},planning/DESIGN-SYSTEM-AUDIT,operations/{SETTINGS-MATRIX,DEPLOYMENT}}.md docs/prompts/*.md scripts/doctor.sh .env.example .env.production.example src/components/ui/manifest.ts src/modules/api/{agent-spec,openapi}.ts
# revision: 8a76b41 (+1 dirty)
# runner: sandbox
# date: 2026-12-13T23:33:57.120Z
# exit: 0

# GH-275 — LOCAL-EVIDENCE

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `set -e; git rev-parse HEAD HEAD^{tree} HEAD^ HEAD^^2 origin/main; git diff --exit-code "$(cat "$SOURCE_RUN/integrated/init/verified")" HEAD; git diff --check HEAD^^2 HEAD; git diff --shortstat HEAD^^2 HEAD; git diff --name-status HEAD^ HEAD; node -v; npm -v; node -p "[\"typescript\",\"playwright\",\"next\"].map(x=>x+\": \"+require(x+\"/package.json\").version).join(\", \")"`
- **date**: 2026-12-13T23:33:57.120Z
- **exit**: 0

```text
8a76b41ff33e960679a60dacca4d13074870a72a
0f5831e398f88a6943a8ba27a3e4aa1047a9bb93
2122aa381dbe6240a99bfcc58dec4e4745a31496
fd4cc07180067f73b2da8fb977b2bc8f2c7009f3
fd4cc07180067f73b2da8fb977b2bc8f2c7009f3
 394 files changed, 68611 insertions(+), 4206 deletions(-)
M	tests/unit/email.test.ts
v22.22.3
10.9.8
typescript: 5.9.3, playwright: 1.65.2, next: 16.5.1
```

### Command 2

- **command**: `set -e; git diff --exit-code HEAD^ HEAD -- . ":(exclude)tests/unit/email.test.ts"; git diff HEAD^ HEAD -- tests/unit/email.test.ts; git hash-object tests/{unit/email,integration/email,integration/booking-email}.test.ts vitest.config.ts`
- **date**: 2026-12-13T23:33:57.133Z
- **exit**: 0

```text
diff --git a/tests/unit/email.test.ts b/tests/unit/email.test.ts
index 728d55c..2a68706 100644
--- a/tests/unit/email.test.ts
+++ b/tests/unit/email.test.ts
@@ -133,6 +133,8 @@ describe("Email sender resolution (ISS-182, extended by GH-311)", () => {
     vi.doUnmock("@/modules/settings/service");
     vi.doUnmock("../../src/modules/email/mailpit");
     vi.unstubAllEnvs();
+    // With isolate: false, the cached EmailService still holds the mocked transport.
+    vi.resetModules();
   });

   it("passes the sender resolved from settings through to the transport", async () => {
2a68706e10de61f0d09ed99012a319fd57c15746
508f9ae8ba5a6197ccab5c5c1a7e73128edfe902
6202506fe6119a0fc0eae54c51d6154e04cf3541
d253ab513d3b3c416e0b9d4d91336998b160c936
```

### Command 3

- **command**: `set -e; for dir in integrated after; do cd "$SOURCE_RUN/$dir/init"; echo "Local cluster: $dir"; cat usd.log pre.log post.log stop.log; done`
- **date**: 2026-12-13T23:33:57.140Z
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
- **date**: 2026-12-13T23:33:57.146Z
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
- **date**: 2026-12-13T23:33:57.151Z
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

### Command 6

- **command**: `set -eu; for ancestor in 873d4fd bf97400 fd4cc07; do git merge-base --is-ancestor "$ancestor" HEAD; git rev-parse "$ancestor"; done; for p in docs/adr/ADR-0{07,08,16,17,24,28,30,35}-*.md; do git cat-file -e "HEAD:$p"; echo "Contract present: $p"; done; git diff --name-only HEAD^^2 HEAD -- README.md docs/{architecture/{ARCHITECTURE,DOMAIN-MAP,INTEGRATIONS},security/SECURITY,domains/{payments,booking,catalog-inventory,identity-auth,collaborators,communications,compliance},guides/{HEADLESS-API,DESIGN-SYSTEM-CONTRIBUTING,INTEGRATION_GUIDE,BACKGROUND-JOBS},specs/{DESIGN-SYSTEM_SPEC,COMPONENT-CATALOG,THEMING_SPEC,PAGES_SPEC},planning/DESIGN-SYSTEM-AUDIT,operations/{SETTINGS-MATRIX,DEPLOYMENT}}.md docs/prompts/*.md scripts/doctor.sh .env.example .env.production.example src/components/ui/manifest.ts src/modules/api/{agent-spec,openapi}.ts`
- **date**: 2026-12-13T23:33:57.187Z
- **exit**: 0

```text
873d4fd125cbea1a9a09723efad260c71115bd84
bf97400ae18b5b643d25401e21bbc66c3013cc39
fd4cc07180067f73b2da8fb977b2bc8f2c7009f3
Contract present: docs/adr/ADR-007-money-pricing-representation.md
Contract present: docs/adr/ADR-008-cart-guest-checkout.md
Contract present: docs/adr/ADR-016-design-tokens-theme.md
Contract present: docs/adr/ADR-017-internationalization.md
Contract present: docs/adr/ADR-024-seo-structured-data.md
Contract present: docs/adr/ADR-028-verification-reporting-gates.md
Contract present: docs/adr/ADR-030-continuous-documentation-sync.md
Contract present: docs/adr/ADR-035-settings-classification-and-runtime-configuration.md
.env.example
.env.production.example
README.md
docs/architecture/ARCHITECTURE.md
docs/architecture/DOMAIN-MAP.md
docs/architecture/INTEGRATIONS.md
docs/domains/booking.md
docs/domains/catalog-inventory.md
docs/domains/collaborators.md
docs/domains/communications.md
docs/domains/compliance.md
docs/domains/identity-auth.md
docs/domains/payments.md
docs/guides/BACKGROUND-JOBS.md
docs/guides/DESIGN-SYSTEM-CONTRIBUTING.md
docs/guides/HEADLESS-API.md
docs/guides/INTEGRATION_GUIDE.md
docs/operations/DEPLOYMENT.md
docs/operations/SETTINGS-MATRIX.md
docs/planning/DESIGN-SYSTEM-AUDIT.md
docs/prompts/COMPONENT_BUILD_PROMPT.md
docs/prompts/DESIGN_SYSTEM_AUDIT_PROMPT.md
docs/prompts/STEP_1_GENERATE_COMMERCE_SCREENS_PROMPT.md
docs/prompts/STEP_2_INTEGRATE_WITH_COMMERCE_STARTER_PROMPT.md
docs/prompts/THEME_EXTRACTION_PROMPT.md
docs/prompts/THEME_IMPORT_PROMPT.md
docs/security/SECURITY.md
docs/specs/COMPONENT-CATALOG.md
docs/specs/DESIGN-SYSTEM_SPEC.md
docs/specs/PAGES_SPEC.md
docs/specs/THEMING_SPEC.md
scripts/doctor.sh
src/components/ui/manifest.ts
src/modules/api/agent-spec.ts
src/modules/api/openapi.ts
```
