# command: git rev-parse HEAD HEAD^{tree} HEAD^ HEAD^2 && node -v && npm -v && git diff --stat HEAD^2 -- drizzle && npm run doctor && cat "$USD_SOURCE" && cat "$CHECK_HEALTH" && node_modules/.bin/tsx scripts/migrations/plan.ts --json && node_modules/.bin/tsx scripts/migrations/plan.ts --json --applied 33 && npm run audit:settings && npm run db:generate -- --name ci-drift-check && git diff --exit-code -- drizzle && test -z "$(git ls-files --others --exclude-standard -- drizzle)"
# revision: be142c9 (+1 dirty)
# runner: sandbox
# date: 2026-12-14T01:53:19.298Z
# exit: 1

# GH-341 — LOCAL-EVIDENCE

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD HEAD^{tree} HEAD^ HEAD^2 && node -v && npm -v && git diff --stat HEAD^2 -- drizzle`
- **date**: 2026-12-14T01:53:19.298Z
- **exit**: 0

```text
be142c9f20ab833047f535218bbaaa8bcd665791
2aa43d1c6381bcf824782f50c6c7ec9adf5f58d0
50afaf693f33554970ce1094a6da9c1806ae94d0
937931e49d07869972011d68de711f7dc39e9968
v22.22.3
10.9.8
 drizzle/0034_checkout_line_claim.sql |    4 +
 drizzle/meta/0033_snapshot.json      | 5290 ++++++++++++++++++++++++++++++++++
 drizzle/meta/_journal.json           |    7 +
 3 files changed, 5301 insertions(+)
```

### Command 2

- **command**: `npm run doctor`
- **date**: 2026-12-14T01:53:19.851Z
- **exit**: 1

```text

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
  languages: en,es-MX prefix: always default: en
  PASS storefront locale profile (configured; check x-commerce-storefront on /api/health after building)
  Local settings only. Match build, start and PROD_ copies; test:e2e:locales also checks rollback URL drift.
  Storefront: optional support hours are per language in src/config/brand.ts.
  Currency and shipping are DB-backed. Check Admin > Settings > Currency before checkout.
  Public provider name: live, ready legal content and a compatible checkout with shipping.
  Check payment methods with the provider; key presence is not capability verification.
  Generated deliverables: check Admin > Settings > Configuration. Enqueue and execution read DB policy.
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

- **command**: `cat "$USD_SOURCE"`
- **date**: 2026-12-14T01:53:19.857Z
- **exit**: 0

```text
const path=require('node:path'),assert=require('node:assert/strict');
const p=process.env, db=new URL(p.DATABASE_URL_UNPOOLED);assert.equal(db.hostname,'127.0.0.1');assert.equal(db.port,'55483');assert.equal(db.pathname,'/commerce');assert.notEqual(p.NODE_ENV,'production');
const sql=require(path.resolve('node_modules/postgres'))(db.href,{max:1,connect_timeout:5});
(async()=>{
 const [s]=await sql`select current_setting('data_directory') as d, (select count(*)::int from drizzle.__drizzle_migrations) as n, (select count(*)::int from products) as products`;
 assert.equal(s.d,p.U+'/data');assert.equal(s.n,34);assert.equal(s.products,0);
 const [profile]=await sql`select currency, shipping_policies from store_currency_settings where id=1`;
 console.log('Clean migrations:',s.n,'new store currency:',profile.currency,'configured policies:',Object.keys(profile.shipping_policies));
 assert.equal(profile.currency,'MXN'); assert.equal(profile.shipping_policies.USD.freeThresholdInCents,10000);assert.equal(profile.shipping_policies.USD.standardInCents,500);
 const xs=await sql`update store_currency_settings set currency = 'USD' where id = 1 and currency = 'MXN' returning currency`;assert.equal(xs[0].currency,'USD');console.log('Using USD for isolated CI fixtures per .github/workflows/ci.yml.');
})().catch(e=>{console.error(e.name,e.code);process.exitCode=1}).finally(()=>sql.end());
```

### Command 4

- **command**: `cat "$CHECK_HEALTH"`
- **date**: 2026-12-14T01:53:19.862Z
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
    assert.equal(info.db,'commerce');assert.equal(info.migrations,34);assert.equal(info.location,path.join(process.env.U,'data'));
    console.log('Local owned PostgreSQL on 55483, version',info.version,'migrations',info.migrations,'disposable db count',info.test_dbs);
    assert.equal(info.test_dbs,0);
    const {createHash}=require('node:crypto');const {readFileSync}=require('node:fs');
    const journal=JSON.parse(readFileSync('drizzle/meta/_journal.json','utf8')).entries;
    const applied=await sql`select hash, created_at from drizzle.__drizzle_migrations order by id`;
    assert.equal(journal.length,applied.length);
    for(const [i,{idx,when,tag}] of journal.entries()){
      assert.equal(idx,i);assert.equal(+applied[i].created_at,when);
      assert.equal(applied[i].hash,createHash('sha256').update(readFileSync('drizzle/'+tag+'.sql')).digest('hex'));
    }
    console.log('All',journal.length,'ordered migration timestamps and SQL checksums match.');
    const [{count}]=await sql`select count(*)::int as count from information_schema.columns where table_schema='public' and table_name='users' and column_name in ('mfa_pending_secret','mfa_pending_expires_at','mfa_pending_session','mfa_pending_base_hash') and is_nullable='YES'`;
    assert.equal(count,4);console.log('Valid 0030–0032: four nullable pending MFA columns.');
    const [idx]=await sql`select i.indisvalid, i.indisready, pg_get_indexdef(i.indexrelid) as definition from pg_index i where i.indexrelid='public.idx_orders_assigned_created_id'::regclass`;
    assert.equal(idx.indisvalid,true);assert.equal(idx.indisready,true);assert.match(idx.definition,/ ON public.orders USING btree \(assigned_to_user_id, created_at, id\)/);
    const [claim]=await sql`select a.attnotnull as required,c.convalidated as valid,c.confdeltype as ondelete from pg_attribute a join pg_constraint c on c.conrelid=a.attrelid and a.attnum=any(c.conkey) where a.attrelid='public.cart_items'::regclass and a.attname='checkout_order_id' and c.contype='f' and c.confrelid='public.orders'::regclass`;
    assert.equal(claim?.required,false);assert.equal(claim.valid,true);assert.equal(claim.ondelete,'n');console.log('Valid 0033: nullable checkout order claim FK, on delete set null.');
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

- **command**: `node_modules/.bin/tsx scripts/migrations/plan.ts --json && node_modules/.bin/tsx scripts/migrations/plan.ts --json --applied 33`
- **date**: 2026-12-14T01:53:20.263Z
- **exit**: 0

```text
{
  "applied": 0,
  "journalCount": 34,
  "pending": [
    "0000_nervous_sally_floyd",
    "0001_tearful_hellcat",
    "0002_lush_scrambler",
    "0003_minor_micromax",
    "0004_legal_alex_power",
    "0005_stormy_loa",
    "0006_owner_governance",
    "0007_legal_documents",
    "0008_legal_owner_consent",
    "0009_salty_moon_knight",
    "0010_contact_inbox",
    "0011_keen_proudstar",
    "0012_iss127_newsletter_lifecycle",
    "0013_audit_immutability",
    "0014_privacy_foundation",
    "0015_account_deletion",
    "0016_email_verification",
    "0017_privacy_rectification",
    "0018_rls_role_and_helpers",
    "0019_contact_delivery_claim",
    "0020_contact_helpdesk_core",
    "0021_product_variant_sku_lower_unique",
    "0021_booking_valid_time_range",
    "0023_categories_translations_tokens",
    "0024_require_product_category",
    "0025_store_currency_profile",
    "0026_nullable_legacy_cart_currency",
    "0027_bind_order_payment_provider",
    "0028_booking_cart_item_link",
    "0029_orders_assigned_created_id",
    "0030_user_mfa_enrollment",
    "0031_user_mfa_pending_session",
    "0032_user_mfa_pending_base_hash",
    "0034_checkout_line_claim"
  ],
  "expand": [
    "0000_nervous_sally_floyd",
    "0001_tearful_hellcat",
    "0002_lush_scrambler",
    "0003_minor_micromax",
    "0004_legal_alex_power",
    "0005_stormy_loa",
    "0006_owner_governance",
    "0007_legal_documents",
    "0008_legal_owner_consent",
    "0009_salty_moon_knight",
    "0010_contact_inbox",
    "0011_keen_proudstar",
    "0012_iss127_newsletter_lifecycle",
    "0014_privacy_foundation",
    "0015_account_deletion",
    "0016_email_verification",
    "0017_privacy_rectification",
    "0018_rls_role_and_helpers",
    "0019_contact_delivery_claim",
    "0020_contact_helpdesk_core",
    "0021_product_variant_sku_lower_unique",
    "0023_categories_translations_tokens",
    "0025_store_currency_profile",
    "0026_nullable_legacy_cart_currency",
    "0027_bind_order_payment_provider",
    "0028_booking_cart_item_link",
    "0029_orders_assigned_created_id",
    "0030_user_mfa_enrollment",
    "0031_user_mfa_pending_session",
    "0032_user_mfa_pending_base_hash",
    "0034_checkout_line_claim"
  ],
  "contract": [
    "0013_audit_immutability",
    "0021_booking_valid_time_range",
    "0024_require_product_category"
  ],
  "missingPhase": []
}
{
  "applied": 33,
  "journalCount": 34,
  "pending": [
    "0034_checkout_line_claim"
  ],
  "expand": [
    "0034_checkout_line_claim"
  ],
  "contract": [],
  "missingPhase": []
}
```

### Command 6

- **command**: `npm run audit:settings`
- **date**: 2026-12-14T01:53:20.800Z
- **exit**: 0

```text

> commerce-starter@0.1.0 audit:settings
> tsx scripts/check-settings-audit.ts

[PASS] settings-documented (block): all 59 registry variables are declared in an env template
[WARN] settings-classified (warn): read but unclassified (classify in registry.ts or move to scripts/): ALLOW_DEMO_SEED, CONEKTA_SECRET_KEY, CSP_REPORT_ONLY, CSP_REPORT_URI, DATABASE_URL_UNPOOLED, DIRECT_DATABASE_URL, LOG_LEVEL, POSTGRES_URL, POSTGRES_URL_NON_POOLING, THEME_PACKS
[PASS] settings-no-dead-vars (block): 8 known-unread variables are recorded in SETTINGS-MATRIX §6; no new ones
[PASS] settings-no-ambient-admin-reads (block): no admin setting is read straight from process.env in src/
[PASS] settings-copy-translated (block): all 14 admin settings have labels and help text in messages/en.json + messages/es-MX.json
[PASS] settings-secrets-unrendered (block): 15 secrets carry no UI copy and cannot be rendered
[PASS] settings-module-default-off (block): generated deliverables default off and no source or migration seeds it on
[PASS] settings-classification (warn): 15 secret / 30 config var / 14 admin setting — record of truth: docs/operations/SETTINGS-MATRIX.md
Settings audit (category 13): passed
```

### Command 7

- **command**: `npm run db:generate -- --name ci-drift-check && git diff --exit-code -- drizzle && test -z "$(git ls-files --others --exclude-standard -- drizzle)"`
- **date**: 2026-12-14T01:53:21.807Z
- **exit**: 0

```text

> commerce-starter@0.1.0 db:generate
> drizzle-kit generate --name ci-drift-check

No config path provided, using default 'drizzle.config.ts'
Reading config file '/home/user/com/drizzle.config.ts'
38 tables
account_deletion_requests 11 columns 2 indexes 2 fks
admin_audit_log 8 columns 3 indexes 1 fks
app_settings 3 columns 0 indexes 0 fks
availability_exceptions 7 columns 1 indexes 1 fks
booking_configs 11 columns 1 indexes 2 fks
bookings 27 columns 6 indexes 6 fks
cart_items 8 columns 2 indexes 3 fks
carts 6 columns 2 indexes 1 fks
categories 11 columns 3 indexes 1 fks
collaborator_availability 7 columns 1 indexes 1 fks
collaborator_profiles 8 columns 1 indexes 1 fks
contact_message_replies 8 columns 2 indexes 2 fks
contact_message_tags 3 columns 1 indexes 1 fks
contact_messages 23 columns 4 indexes 2 fks
deliverables 9 columns 3 indexes 2 fks
email_verification_tokens 8 columns 2 indexes 1 fks
inventory_levels 5 columns 1 indexes 1 fks
jobs 13 columns 3 indexes 0 fks
legal_document_versions 11 columns 0 indexes 1 fks
legal_documents 15 columns 0 indexes 2 fks
legal_settings 22 columns 0 indexes 1 fks
newsletter_subscribers 9 columns 3 indexes 0 fks
order_addresses 11 columns 1 indexes 1 fks
order_items 10 columns 1 indexes 2 fks
orders 19 columns 5 indexes 2 fks
payments 9 columns 1 indexes 1 fks
privacy_legal_holds 7 columns 2 indexes 1 fks
privacy_requests 19 columns 3 indexes 2 fks
processed_webhook_events 6 columns 1 indexes 0 fks
product_images 6 columns 1 indexes 1 fks
product_option_values 7 columns 1 indexes 1 fks
product_options 8 columns 1 indexes 1 fks
product_variants 13 columns 4 indexes 1 fks
products 11 columns 4 indexes 1 fks
rate_limit_buckets 5 columns 2 indexes 0 fks
sessions 5 columns 1 indexes 1 fks
store_currency_settings 7 columns 0 indexes 1 fks
users 14 columns 2 indexes 0 fks

No schema changes, nothing to migrate 😴
```
