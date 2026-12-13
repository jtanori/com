# command: git rev-parse HEAD && git status --porcelain && git rev-parse origin/main && git diff --check origin/main...HEAD && git diff --shortstat origin/main...HEAD && git diff --stat fb3e086..HEAD 2>&1 && cat "$W/health.cjs" && node "$W/health.cjs" 2>&1 && npm run verify 2>&1 && date -u && cat reports/FINAL_RELEASE_REPORT.md && cmp reports/FINAL_RELEASE_REPORT.md reports/latest.md && sha256sum reports/FINAL_RELEASE_REPORT.md reports/latest.md && git diff --name-only HEAD 2>&1 && node "$W/health.cjs" 2>&1
# revision: 6c1b19b (+1 dirty)
# runner: sandbox
# date: 2026-12-13T11:12:07.518Z
# exit: 0

# GH-275 — VERIFICATION

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD && git status --porcelain && git rev-parse origin/main && git diff --check origin/main...HEAD && git diff --shortstat origin/main...HEAD && git diff --stat fb3e086..HEAD 2>&1`
- **date**: 2026-12-13T11:12:07.518Z
- **exit**: 0

```text
6c1b19bc8830ec72c469e088100d0bf33a62fc8c
?? docs/planning/issues/GH-275-shared-storefront.md
f600c192f461841cb853dea78d0773b8c4db25c8
 279 files changed, 30860 insertions(+), 2367 deletions(-)
 docs/domains/catalog-inventory.md        | 10 ++++++---
 tests/unit/product-create-action.test.ts | 35 ++++++++++++++++++++++++++++++--
 2 files changed, 40 insertions(+), 5 deletions(-)
```

### Command 2

- **command**: `cat "$W/health.cjs" && node "$W/health.cjs" 2>&1`
- **date**: 2026-12-13T11:12:08.025Z
- **exit**: 0

```text
const assert = require('node:assert/strict');
const net = require('node:net');
const path = require('node:path');
const {once} = require('node:events');
const repo = p => require(path.resolve(p));
async function health(){
  assert.notEqual(process.env.NODE_ENV,'production');
  for(const [name,port] of Object.entries({DATABASE_URL:5433,DATABASE_URL_UNPOOLED:5433,S3_ENDPOINT:9002,MAILPIT_URL:8026,NEXT_PUBLIC_APP_URL:3000})){
    const u=new URL(process.env[name]);assert.ok(['127.0.0.1','localhost'].includes(u.hostname));assert.equal(u.port,String(port));
    if(name.startsWith('DATABASE_'))assert.equal(u.pathname,'/commerce');
  }
  assert.equal(process.env.EMAIL_PROVIDER,'mailpit');
  for (const k of ['STRIPE_SECRET_KEY','CONEKTA_PRIVATE_KEY','RESEND_API_KEY','VERCEL_TOKEN','PLAYWRIGHT_TEST_BASE_URL','THEME_PACKS','NEXT_PUBLIC_STOREFRONT_LOCALES','NEXT_PUBLIC_LOCALE_PREFIX']) assert.ok(!process.env[k]);
  const sql=repo('node_modules/postgres')(process.env.DATABASE_URL_UNPOOLED,{max:1,connect_timeout:3});
  try {
    const [info]=await sql`select current_setting('server_version') as version, current_database() as db, current_setting('data_directory') as location, (select count(*)::int from drizzle.__drizzle_migrations) as migrations, (select count(*)::int from pg_database where datname like 'iss126_test_%') as test_dbs`;
    assert.equal(info.db,'commerce');assert.equal(info.migrations,23);assert.equal(info.location,path.join(process.env.D,'data'));
    console.log('Local owned PostgreSQL on 5433, version',info.version,'migrations',info.migrations,'disposable db count',info.test_dbs);
    assert.equal(info.test_dbs,0);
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
Local owned PostgreSQL on 5433, version 16.16 migrations 23 disposable db count 0
8026/api/v1/info 200
9002/minio/health/live 200
SMTP 1026: 220 greeting; capture only, no submission
Test port available: 3000
Test port available: 3100
Chromium 158.0.8127.0 video disabled for sandbox: true
```

### Command 3

- **command**: `npm run verify 2>&1`
- **date**: 2026-12-13T11:20:12.132Z
- **exit**: 0

```text

> commerce-starter@0.1.0 verify
> bash scripts/verify.sh

Commerce Starter verification — 2026-12-13 11:12:08 UTC
--> Running Gate 1: Static Typing...

> commerce-starter@0.1.0 typecheck
> tsc --noEmit

    Static Typing passed
--> Running Gate 2: Code Quality...

> commerce-starter@0.1.0 lint
> bash scripts/lint.sh

    Code Quality passed
--> Running Gate 2b: Component Catalog...

> commerce-starter@0.1.0 catalog:check
> tsx scripts/generate-component-catalog.ts --check

[catalog] OK
    Component Catalog passed
--> Running Gate 2c: Design System...

> commerce-starter@0.1.0 audit:design-system
> tsx scripts/audit/design-system.ts --error

[design-system] palette: 16 finding(s)
[design-system] inline-style: 3 finding(s)
[design-system] raw-element: 23 finding(s)
[design-system] surface-size: 3 finding(s)
[design-system] mode=error newErrors=0 warnings=2 report=reports/design-system-audit.md

> commerce-starter@0.1.0 theme:check
> tsx scripts/generate-theme-css.ts --check

Theme CSS is current (75439 bytes; 8106 bytes gzip).
    Design System passed
--> Running Gate 3: Unit Tests...

> commerce-starter@0.1.0 test:unit
> vitest run tests/unit


 RUN  v3.2.7 /home/user/com

 ✓ tests/unit/iss-156-access-inventory.test.ts (5 tests) 1156ms
   ✓ ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class  1130ms
 ✓ tests/unit/register-role-guard.test.ts (9 tests) 591ms
   ✓ registerUser role guard > exposes an explicit allowlist that excludes owner and collaborator  500ms
stderr | tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > checks the returned marker es-MX:never before promotion and persists the verified candidate
[release:vercel] autoAssignCustomDomains is enabled; verify Vercel production-branch auto-deploy behavior before the next production push. This workflow does not change the project setting.

 ✓ tests/unit/storefront-smoke.test.ts (65 tests) 389ms
 ✓ tests/unit/verify.test.ts (14 tests) 363ms
 ✓ tests/unit/locale-profiles.test.ts (25 tests) 344ms
 ✓ tests/unit/design-tokens.test.ts (276 tests) 277ms
 ✓ tests/unit/deliverable-download-boundaries.test.ts (4 tests) 225ms
 ✓ tests/unit/email.test.ts (6 tests) 147ms
 ✓ tests/unit/settings-audit.test.ts (9 tests) 103ms
stderr | tests/unit/admin-list-pagination.test.tsx > admin list routes execute SQL windows (real Drizzle query builder) > sessions requests 25 rows + lookahead, with offset and deterministic order
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/unit/admin-list-pagination.test.tsx (48 tests) 147ms
 ✓ tests/unit/other-boundary-security.test.ts (4 tests) 102ms
 ✓ tests/unit/surfaces/admin-contract.test.tsx (65 tests) 83ms
 ✓ tests/unit/email-scope-guards.test.ts (6 tests) 70ms
 ✓ tests/unit/i18n.test.ts (4 tests) 54ms
 ✓ tests/unit/llm-config.test.ts (22 tests) 46ms
 ✓ tests/unit/role-source-static.test.ts (6 tests) 44ms
 ✓ tests/unit/catalog-import-parser.test.ts (14 tests) 44ms
 ✓ tests/unit/surfaces/palette-gate.test.ts (18 tests) 44ms
 ✓ tests/unit/legal-compliance.test.tsx (30 tests) 56ms
 ✓ tests/unit/component-catalog.test.ts (9 tests) 37ms
 ✓ tests/unit/pdp-split.test.tsx (11 tests) 43ms
 ✓ tests/unit/newsletter-welcome-fail-closed.test.ts (4 tests) 35ms
 ✓ tests/unit/empty-states/states.test.tsx (40 tests) 25ms
 ✓ tests/unit/storefront-facts.test.tsx (9 tests) 34ms
 ✓ tests/unit/settings-registry.test.ts (16 tests) 38ms
 ✓ tests/unit/availability-time.test.ts (15 tests) 24ms
 ✓ tests/unit/components/form-controls.test.tsx (52 tests) 23ms
 ✓ tests/unit/platform-status.test.ts (11 tests) 25ms
 ✓ tests/unit/storefront-slot-usage.test.ts (14 tests) 31ms
 ✓ tests/unit/legal-review.test.tsx (9 tests) 15ms
 ✓ tests/unit/components/display.test.tsx (43 tests) 18ms
 ✓ tests/unit/push-env.test.ts (42 tests) 17ms
 ✓ tests/unit/deploy-vercel.test.ts (34 tests) 16ms
{"level":"warn","time":"2026-12-13T11:12:30.560Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"LLM endpoint returned HTTP 500"}
{"level":"warn","time":"2026-12-13T11:12:30.563Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T11:12:30.564Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T11:12:30.565Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider refused: cleartext_credential"}
{"level":"warn","time":"2026-12-13T11:12:30.566Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/unit/ai-deliverables-adapter-costs.test.ts (9 tests) 18ms
 ✓ tests/unit/components/atom-contract.test.ts (16 tests) 19ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx (5 tests) 16ms
 ✓ tests/unit/release-audit-checks.test.ts (38 tests) 14ms
 ✓ tests/unit/empty-states/image-upload.test.ts (33 tests) 14ms
stderr | tests/unit/components/button.test.tsx > Button > forwards rest props and refs to the native button
A button can only specify a formAction along with type="submit" or no type.

 ✓ tests/unit/components/button.test.tsx (33 tests) 13ms
 ✓ tests/unit/ready-llm-config.test.ts (5 tests) 13ms
 ✓ tests/unit/csp-middleware.test.ts (9 tests) 10ms
 ✓ tests/unit/product-create-action.test.ts (19 tests) 13ms
 ✓ tests/unit/compliance-rendering.test.tsx (5 tests) 12ms
 ✓ tests/unit/backup-security.test.ts (5 tests) 9ms
 ✓ tests/unit/surfaces/admin-nav.test.tsx (7 tests) 12ms
 ✓ tests/unit/storage-presign.test.ts (3 tests) 10ms
 ✓ tests/unit/headless-cors.test.ts (9 tests) 9ms
 ✓ tests/unit/ai-deliverables-handler.test.ts (4 tests) 10ms
 ✓ tests/unit/components/structure.test.tsx (19 tests) 13ms
 ✓ tests/unit/compliance-registry.test.ts (14 tests) 10ms
 ✓ tests/unit/booking-action-error-security.test.ts (1 test) 16ms
 ✓ tests/unit/deploy-iss159.test.ts (22 tests) 8ms
 ✓ tests/unit/zod4-compat.test.ts (4 tests) 4ms
 ✓ tests/unit/commerce-screen-defaults.test.tsx (19 tests) 8ms
 ✓ tests/unit/ai-deliverables.test.ts (3 tests) 31ms
 ✓ tests/unit/compliance-readiness.test.ts (25 tests) 8ms
 ✓ tests/unit/payments-outbound.test.ts (19 tests) 8ms
 ✓ tests/unit/theme-activation.test.ts (9 tests) 7ms
 ✓ tests/unit/openapi-spec.test.ts (12 tests) 6ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts (9 tests) 11ms
 ✓ tests/unit/contact-newsletter-actions.test.ts (5 tests) 10ms
 ✓ tests/unit/unsubscribe-token.test.ts (19 tests) 5ms
 ✓ tests/unit/checkout-country.test.ts (30 tests) 8ms
 ✓ tests/unit/product-create-page.test.ts (2 tests) 7ms
 ✓ tests/unit/marketing-prompts.test.ts (10 tests) 7ms
 ✓ tests/unit/rls-migration-safety.test.ts (8 tests) 6ms
 ✓ tests/unit/rejection-limiter.test.ts (3 tests) 7ms
 ✓ tests/unit/deploy-preflight.test.ts (18 tests) 3ms
 ✓ tests/unit/theming.test.ts (4 tests) 6ms
 ✓ tests/unit/email-provider.test.ts (22 tests) 6ms
 ✓ tests/unit/pg-error-unwrap.test.ts (7 tests) 8ms
 ✓ tests/unit/seo.test.ts (18 tests) 5ms
 ✓ tests/unit/logger.test.ts (3 tests) 5ms
 ✓ tests/unit/catalog-browse-filters.test.ts (23 tests) 9ms
 ✓ tests/unit/evidence-hygiene.test.ts (11 tests) 5ms
 ✓ tests/unit/product-customizations.test.ts (10 tests) 7ms
 ✓ tests/unit/compliance-source-static.test.ts (9 tests) 4ms
 ✓ tests/unit/local-provider.test.ts (53 tests) 11ms
 ✓ tests/unit/no-pii-logs.test.ts (7 tests) 4ms
 ✓ tests/unit/ai-deliverables-cost-controls.test.ts (23 tests) 4ms
 ✓ tests/unit/smoke.test.ts (21 tests) 4ms
 ✓ tests/unit/newsletter-csv.test.ts (9 tests) 4ms
 ✓ tests/unit/catalog-import-object-key.test.ts (5 tests) 3ms
 ✓ tests/unit/incident-drill.test.ts (14 tests) 7ms
 ✓ tests/unit/contact-inbox.test.ts (11 tests) 3ms
 ✓ tests/unit/order-proof.test.ts (12 tests) 4ms
 ✓ tests/unit/theme-pack.test.ts (3 tests) 2ms
 ✓ tests/unit/migration-safety.test.ts (15 tests) 3ms
 ✓ tests/unit/bucket-cors.test.ts (10 tests) 3ms
 ✓ tests/unit/payments.test.ts (9 tests) 3ms
 ✓ tests/unit/settings-values.test.ts (13 tests) 3ms
 ✓ tests/unit/privacy-retention-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/csp.test.ts (8 tests) 2ms
 ✓ tests/unit/env-template-docs.test.ts (12 tests) 3ms
 ✓ tests/unit/rate-limit-buckets.test.ts (11 tests) 3ms
 ✓ tests/unit/session-token.test.ts (10 tests) 2ms
 ✓ tests/unit/email-transport.test.ts (10 tests) 6ms
 ✓ tests/unit/design-system-gate.test.ts (6 tests) 2ms
 ✓ tests/unit/deploy-rollback-policy.test.ts (12 tests) 2ms
 ✓ tests/unit/privacy-export.test.ts (4 tests) 2ms
 ✓ tests/unit/owner-governance.test.ts (7 tests) 1ms
 ✓ tests/unit/api-error-security.test.ts (6 tests) 2ms
 ✓ tests/unit/contact-reconcile-args.test.ts (8 tests) 2ms
 ✓ tests/unit/components/cn.test.ts (8 tests) 2ms
 ✓ tests/unit/totp.test.ts (4 tests) 2ms
 ✓ tests/unit/i18n-scanner.test.ts (6 tests) 2ms
 ✓ tests/unit/availability-windows.test.ts (10 tests) 2ms
 ✓ tests/unit/setup-wizard.test.ts (7 tests) 1ms
 ✓ tests/unit/migrate-contract-guard.test.ts (3 tests) 2ms
 ✓ tests/unit/production-guard.test.ts (7 tests) 2ms
 ✓ tests/unit/owner-claim.test.ts (6 tests) 2ms
 ✓ tests/unit/pricing.test.ts (7 tests) 3ms
 ✓ tests/unit/jitsi.test.ts (3 tests) 2ms
 ✓ tests/unit/worker-route.test.ts (3 tests) 3ms
 ✓ tests/unit/session-revocation-form.test.tsx (1 test) 1ms
 ✓ tests/unit/csp-report.test.ts (4 tests) 1ms
 ✓ tests/unit/deploy-ci-assert.test.ts (6 tests) 2ms
 ✓ tests/unit/order-authorization.test.ts (14 tests) 2ms
 ✓ tests/unit/order-proof-env-guard.test.ts (6 tests) 1ms
 ✓ tests/unit/privacy-response-templates.test.ts (3 tests) 1ms
 ✓ tests/unit/e2e-db-target.test.ts (6 tests) 1ms
 ✓ tests/unit/checkout-navigation.test.ts (8 tests) 1ms
 ✓ tests/unit/catalog-import-token.test.ts (3 tests) 1ms
 ✓ tests/unit/screen-props.test.ts (4 tests) 1ms
 ✓ tests/unit/db-urls.test.ts (8 tests) 1ms
 ✓ tests/unit/permissions.test.ts (5 tests) 1ms
 ✓ tests/unit/direct-database-url.test.ts (4 tests) 1ms
 ✓ tests/unit/privacy-business-days.test.ts (5 tests) 3ms
 ✓ tests/unit/migration-phase.test.ts (5 tests) 1ms
 ✓ tests/unit/deliverable-authorization.test.ts (4 tests) 1ms
 ✓ tests/unit/privacy-deletion.test.ts (5 tests) 1ms
 ✓ tests/unit/checkout-identity-source.test.ts (6 tests) 1ms
 ✓ tests/unit/contact-delivery-freeze.test.ts (5 tests) 1ms
 ✓ tests/unit/settings-form-labels.test.tsx (5 tests) 1ms
 ✓ tests/unit/status-database-free-path.test.ts (4 tests) 1ms
 ✓ tests/unit/screen-registry.test.ts (4 tests) 1ms
 ✓ tests/unit/booking-slots.test.ts (2 tests) 1ms
 ✓ tests/unit/db-url-usage.test.ts (8 tests) 1ms
 ✓ tests/unit/privacy-requests.test.ts (3 tests) 1ms
 ✓ tests/unit/surfaces/setup-nav-badge.test.ts (5 tests) 1ms
 ✓ tests/unit/postgres-js-url.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-migration-phase.test.ts (1 test) 1ms
 ✓ tests/unit/deploy-state.test.ts (4 tests) 1ms
 ✓ tests/unit/booking-0021-cutover.test.ts (2 tests) 1ms
 ✓ tests/unit/n1-contract-check.test.ts (3 tests) 1ms
 ✓ tests/unit/deploy-evidence.test.ts (4 tests) 1ms
 ✓ tests/unit/production-settings.test.ts (4 tests) 1ms
 ✓ tests/unit/booking-errors.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-state-machine.test.ts (3 tests) 1ms
 ✓ tests/unit/store-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/db-client-options.test.ts (3 tests) 1ms
 ✓ tests/unit/legal-disclaimer.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-rectification.test.ts (2 tests) 1ms
 ✓ tests/unit/booking-preference.test.ts (2 tests) 0ms
 ✓ tests/unit/drill-cli.test.ts (2 tests) 1ms
 ✓ tests/unit/pagination-policy.test.ts (2 tests) 1ms
 ✓ tests/unit/storage.test.ts (1 test) 0ms
 ✓ tests/unit/jobs.test.ts (1 test) 0ms

 Test Files  158 passed (158)
      Tests  2042 passed (2042)
   Start at  11:12:22
   Duration  12.46s (transform 2.91s, setup 212ms, collect 5.22s, tests 5.25s, environment 4ms, prepare 124ms)

    Unit Tests passed
--> Running Gate 4: Integration Tests...

> commerce-starter@0.1.0 test:integration
> vitest run tests/integration


 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/legal-release.test.ts (7 tests) 8486ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > exits zero for demo drafts and one for the same live fixture, with a report  947ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > blocks missing MX fields, placeholders and unreviewed publications, then passes complete reviewed live data  1065ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > returns BLOCK for unreachable DB or missing settings instead of inventing demo mode  822ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > release-audit writes the legal BLOCK section and exits nonzero; existing gates still execute  5518ms
{"level":"warn","time":"2026-12-13T11:12:46.150Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T11:12:46.500Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T11:12:47.510Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
 ✓ tests/integration/legal-bootstrap.test.ts (4 tests) 2815ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > blocks the pending audit contract while recording the legal bootstrap deferral  888ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > makes the mandatory post-migration gate decisive: missing settings BLOCK, seeded demo WARN, live drafts BLOCK, reviewed live PASS  1596ms
 ✓ tests/integration/checkout-retirement.test.ts (13 tests) 1953ms
   ✓ rejects an inactive selection before payment (mixed cart: false); removal works  407ms
 ✓ tests/integration/product-image-contract.test.ts (22 tests) 1527ms
 ✓ tests/integration/release-audit.test.ts (4 tests) 1502ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > env-contract exits 0 on a valid production env and 1 on a missing BLOCK var  453ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > security-smoke exits 1 on a seeded secret log and 0 on a clean tree  375ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > migration-safety fixture exits 1 without an allow-destructive comment and 0 with it  325ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > verification-debt exits 1 with an open row and 0 when empty  347ms
 ✓ tests/integration/checkout-consent.test.ts (22 tests) 878ms
 ✓ tests/integration/headless-api.test.ts (12 tests) 1105ms
 ✓ tests/integration/fresh-database.test.ts (4 tests) 1150ms
   ✓ fresh-database detection (release bootstrap) > accepts a pending contract migration in preflight only before the first migration  937ms
 ✓ tests/integration/locale-payment-urls.test.ts (6 tests) 1301ms
 ✓ tests/integration/catalog-storefront.test.ts (33 tests) 901ms
 ✓ tests/integration/product-image-cleanup.test.ts (7 tests) 692ms
stderr | tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > session browse moves from first 25 to remaining records
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/integration/admin-list-pagination.test.tsx (17 tests) 751ms
 ✓ tests/integration/storefront-facts.test.tsx (7 tests) 669ms
 ✓ tests/integration/settings-configuration.test.ts (31 tests) 568ms
 ✓ tests/integration/catalog-import-upload.test.ts (7 tests) 511ms
 ✓ tests/integration/catalog-titles.test.ts (6 tests) 444ms
 ✓ tests/integration/rls-policy-enforcement.test.ts (44 tests) 484ms
 ✓ tests/integration/auth-mfa.test.ts (5 tests) 456ms
 ✓ tests/integration/legal-documents.test.ts (8 tests) 418ms
   ✓ Integration: legal documents (LEG-AC-01/07/08/09) > falls back on a real unavailable database without presenting it as release-ready  326ms
stdout | tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > returns uncertain when retry finalization fails after the provider accepts
{
  severity_local: 'NOTICE',
  severity: 'NOTICE',
  code: '00000',
  message: 'trigger "test_fail_retry_audit" for relation "admin_audit_log" does not exist, skipping',
  file: 'dropcmds.c',
  line: '528',
  routine: 'does_not_exist_skipping'
}

stdout | tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > returns uncertain when retry finalization fails after the provider accepts
{
  severity_local: 'NOTICE',
  severity: 'NOTICE',
  code: '00000',
  message: 'function test_fail_retry_audit() does not exist, skipping',
  file: 'dropcmds.c',
  line: '528',
  routine: 'does_not_exist_skipping'
}

 ✓ tests/integration/contact-inbox.test.ts (19 tests) 431ms
 ✓ tests/integration/session-revocation-race.test.ts (7 tests) 430ms
 ✓ tests/integration/rls-context.test.ts (7 tests) 386ms
 ✓ tests/integration/session-revocation.test.ts (9 tests) 412ms
 ✓ tests/integration/audit-immutability.test.ts (4 tests) 379ms
 ✓ tests/integration/rls-context-bridge.test.ts (4 tests) 339ms
 ✓ tests/integration/seeded-users.test.ts (5 tests) 334ms
 ✓ tests/integration/database-runtime-check.test.ts (2 tests) 331ms
stdout | tests/integration/booking-email.test.ts
[db:migrate] connecting to database...

stdout | tests/integration/booking-email.test.ts
[db:migrate] advisory lock acquired

stdout | tests/integration/booking-email.test.ts
[db:migrate] applying pending drizzle migrations...

stdout | tests/integration/booking-email.test.ts
[db:migrate] migrations applied successfully

stdout | tests/integration/booking-email.test.ts
[db:seed] connecting to database...
[db:seed] seeding initial users...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding categories...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding products & variants...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding inventory levels...

stdout | tests/integration/booking-email.test.ts
[db:seed] database seeded successfully

 ✓ tests/integration/booking-email.test.ts (6 tests) 287ms
 ✓ tests/integration/catalog-import.test.ts (16 tests) 278ms
 ✓ tests/integration/account-deletion.test.ts (7 tests) 246ms
 ✓ tests/integration/booking-engine.test.ts (7 tests) 1242ms
   ✓ Booking Engine Integration > enforces active-slot overlap exclusion at the database under concurrent inserts  1048ms
 ✓ tests/integration/newsletter-lifecycle.test.ts (16 tests) 164ms
 ✓ tests/integration/auth.test.ts (5 tests) 254ms
 ✓ tests/integration/auth-session.test.ts (3 tests) 194ms
stdout | tests/integration/catalog.test.ts > Integration: Catalog Module
[db:migrate] connecting to database...

stdout | tests/integration/catalog.test.ts > Integration: Catalog Module
[db:migrate] advisory lock acquired

stdout | tests/integration/catalog.test.ts > Integration: Catalog Module
[db:migrate] applying pending drizzle migrations...

stdout | tests/integration/catalog.test.ts > Integration: Catalog Module
[db:migrate] migrations applied successfully

stdout | tests/integration/catalog.test.ts > Integration: Catalog Module
[db:seed] connecting to database...
[db:seed] seeding initial users...

stdout | tests/integration/catalog.test.ts > Integration: Catalog Module
[db:seed] seeding categories...

stdout | tests/integration/catalog.test.ts > Integration: Catalog Module
[db:seed] seeding products & variants...

stdout | tests/integration/catalog.test.ts > Integration: Catalog Module
[db:seed] seeding inventory levels...

stdout | tests/integration/catalog.test.ts > Integration: Catalog Module
[db:seed] database seeded successfully

 ✓ tests/integration/catalog.test.ts (6 tests) 199ms
stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:migrate] connecting to database...

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:migrate] advisory lock acquired

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:migrate] applying pending drizzle migrations...

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:migrate] migrations applied successfully

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:seed] connecting to database...
[db:seed] seeding initial users...

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:seed] seeding categories...

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:seed] seeding products & variants...

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:seed] seeding inventory levels...

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:seed] database seeded successfully

 ✓ tests/integration/inventory-stock-safety.test.ts (1 test) 168ms
 ✓ tests/integration/contact-helpdesk.test.ts (7 tests) 194ms
 ✓ tests/integration/legal-admin.test.ts (9 tests) 200ms
 ✓ tests/integration/privacy-retention.test.ts (4 tests) 109ms
 ✓ tests/integration/admin-actions.test.ts (24 tests) 89ms
{"level":"warn","time":"2026-12-13T11:13:12.705Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-BUDGET-1797160392651-ba938c-1797160392651-ba938c","reason":"order_budget","limit":1,"used":0,"requested":281,"dailyTokensUsed":"[redacted]"}
{"level":"warn","time":"2026-12-13T11:13:12.713Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-ORDER_CAP-1797160392651-ba938c-1797160392651-ba938c","reason":"order_budget","limit":8000,"used":8000,"requested":2271,"dailyTokensUsed":"[redacted]"}
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts (6 tests) 97ms
 ✓ tests/integration/product-customizations.test.ts (5 tests) 72ms
 ✓ tests/integration/rls-defense-prototype.test.ts (3 tests) 80ms
 ✓ tests/integration/cart.test.ts (2 tests) 86ms
 ✓ tests/integration/booking-preference.test.ts (4 tests) 76ms
 ✓ tests/integration/newsletter.test.ts (8 tests) 90ms
 ✓ tests/integration/payments-checkout.test.ts (2 tests) 68ms
 ✓ tests/integration/dashboard-sprint0.test.ts (8 tests) 47ms
 ✓ tests/integration/session-signing.test.ts (6 tests) 68ms
{"level":"warn","time":"2026-12-13T11:13:13.635Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
{"level":"warn","time":"2026-12-13T11:13:13.651Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/worker-route.test.ts (1 test) 52ms
 ✓ tests/integration/payments.test.ts (2 tests) 55ms
 ✓ tests/integration/privacy-rectification.test.ts (6 tests) 53ms
 ✓ tests/integration/webhooks.test.ts (2 tests) 55ms
 ✓ tests/integration/admin-rbac.test.ts (1 test) 53ms
 ✓ tests/integration/conekta-webhook-secret.test.ts (2 tests) 49ms
 ✓ tests/integration/owner-governance.test.ts (6 tests) 42ms
 ✓ tests/integration/privacy-requests.test.ts (7 tests) 44ms
{"level":"warn","time":"2026-12-13T11:13:14.232Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/ai-deliverables.test.ts (1 test) 32ms
 ✓ tests/integration/deliverables.test.ts (1 test) 36ms
 ✓ tests/integration/email-verification.test.ts (7 tests) 40ms
 ✓ tests/integration/account-export.test.ts (4 tests) 41ms
 ✓ tests/integration/storage.test.ts (2 tests) 30ms
 ✓ tests/integration/contact-rate-limit.test.ts (9 tests) 34ms
 ✓ tests/integration/inventory.test.ts (3 tests) 16ms
 ✓ tests/integration/checkout.test.ts (1 test) 29ms
 ✓ tests/integration/booking-reminders.test.ts (1 test) 30ms
 ✓ tests/integration/owner-bootstrap.test.ts (5 tests) 24ms
 ✓ tests/integration/collaborators.test.ts (2 tests) 28ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx (36 tests) 18ms
 ✓ tests/integration/deliverable-download-security.test.ts (3 tests) 23ms
 ✓ tests/integration/jobs.test.ts (2 tests) 14ms
 ✓ tests/integration/maintenance-mode.test.ts (8 tests) 16ms
 ✓ tests/integration/checkout-identity.test.ts (3 tests) 10ms
 ✓ tests/integration/email.test.ts (1 test) 8ms
 ✓ tests/integration/post-payment-jobs.test.ts (1 test) 8ms
 ✓ tests/integration/booking-expiry.test.ts (1 test) 13ms
 ✓ tests/integration/db.test.ts (4 tests) 6ms
 ✓ tests/integration/admin-product.test.ts (1 test) 4ms

 Test Files  78 passed (78)
      Tests  594 passed (594)
   Start at  11:12:35
   Duration  39.98s (transform 2.55s, setup 121ms, collect 4.04s, tests 34.82s, environment 2ms, prepare 96ms)

    Integration Tests passed
--> Running Gate 5: Next.js App Router Build...

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 57ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 328ms
  Running TypeScript ...
  Finished TypeScript in 5.0s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 130ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /_not-found
├ ƒ /[locale]
├ ƒ /[locale]/about
├ ƒ /[locale]/accessibility
├ ƒ /[locale]/account
├ ƒ /[locale]/account/verify-email
├ ƒ /[locale]/admin
├ ƒ /[locale]/admin/arco
├ ƒ /[locale]/admin/arco/[id]/rectify
├ ƒ /[locale]/admin/arco/templates
├ ƒ /[locale]/admin/bookings
├ ƒ /[locale]/admin/compliance
├ ƒ /[locale]/admin/contact
├ ƒ /[locale]/admin/contact/[id]
├ ƒ /[locale]/admin/contact/export
├ ƒ /[locale]/admin/customers
├ ƒ /[locale]/admin/customers/[id]
├ ƒ /[locale]/admin/deliverables
├ ƒ /[locale]/admin/inventory
├ ƒ /[locale]/admin/jobs
├ ƒ /[locale]/admin/llm-costs
├ ƒ /[locale]/admin/my-calendar
├ ƒ /[locale]/admin/my-orders
├ ƒ /[locale]/admin/my-profile
├ ƒ /[locale]/admin/my-sessions
├ ƒ /[locale]/admin/newsletter
├ ƒ /[locale]/admin/newsletter/export
├ ƒ /[locale]/admin/orders
├ ƒ /[locale]/admin/orders/[orderNumber]
├ ƒ /[locale]/admin/products
├ ƒ /[locale]/admin/products/[id]/edit
├ ƒ /[locale]/admin/products/import
├ ƒ /[locale]/admin/products/new
├ ƒ /[locale]/admin/sessions
├ ƒ /[locale]/admin/settings/configuration
├ ƒ /[locale]/admin/settings/legal
├ ƒ /[locale]/admin/setup
├ ƒ /[locale]/admin/users
├ ƒ /[locale]/cart
├ ƒ /[locale]/catalog
├ ƒ /[locale]/checkout
├ ƒ /[locale]/contact
├ ƒ /[locale]/cookies
├ ƒ /[locale]/faq
├ ƒ /[locale]/login
├ ƒ /[locale]/orders/[orderNumber]
├ ƒ /[locale]/owner-setup
├ ƒ /[locale]/privacy
├ ƒ /[locale]/products/[slug]
├ ƒ /[locale]/refunds
├ ƒ /[locale]/register
├ ƒ /[locale]/shipping
├ ƒ /[locale]/status
├ ƒ /[locale]/terms
├ ƒ /[locale]/unsubscribe
├ ƒ /api/csp-report
├ ƒ /api/health
├ ƒ /api/jobs/process
├ ƒ /api/ready
├ ƒ /api/v1/account/bookings
├ ƒ /api/v1/account/bookings/[bookingNumber]/cancel
├ ƒ /api/v1/account/bookings/[bookingNumber]/reschedule
├ ƒ /api/v1/account/deletion
├ ƒ /api/v1/account/deliverables/[id]/download
├ ƒ /api/v1/account/email
├ ƒ /api/v1/account/email-verification
├ ƒ /api/v1/account/email-verification/confirm
├ ƒ /api/v1/account/export
├ ƒ /api/v1/account/orders
├ ƒ /api/v1/account/orders/[orderNumber]
├ ƒ /api/v1/account/privacy-requests
├ ƒ /api/v1/admin/inventory/[variantId]/adjust
├ ƒ /api/v1/admin/orders
├ ƒ /api/v1/admin/orders/[orderNumber]
├ ƒ /api/v1/admin/orders/[orderNumber]/cancel
├ ƒ /api/v1/admin/orders/[orderNumber]/fulfill
├ ƒ /api/v1/admin/products
├ ƒ /api/v1/admin/products/[id]
├ ƒ /api/v1/admin/products/[id]/images
├ ƒ /api/v1/admin/products/[id]/images/[imageId]
├ ƒ /api/v1/admin/products/[id]/prompts
├ ƒ /api/v1/admin/products/import
├ ƒ /api/v1/admin/products/import/upload
├ ƒ /api/v1/admin/sessions
├ ƒ /api/v1/admin/sessions/[bookingNumber]
├ ƒ /api/v1/admin/sessions/[bookingNumber]/reassign
├ ƒ /api/v1/auth/login
├ ƒ /api/v1/auth/logout
├ ƒ /api/v1/auth/me
├ ƒ /api/v1/auth/register
├ ƒ /api/v1/booking/reserve
├ ƒ /api/v1/booking/slots
├ ƒ /api/v1/cart
├ ƒ /api/v1/catalog/products
├ ƒ /api/v1/catalog/products/[slug]
├ ƒ /api/v1/checkout
├ ƒ /api/v1/contact
├ ƒ /api/v1/newsletter
├ ƒ /api/v1/newsletter/unsubscribe
├ ƒ /api/v1/products/[id]/images/[imageId]
├ ƒ /api/webhooks/conekta
├ ƒ /api/webhooks/stripe
├ ○ /robots.txt
├ ƒ /sitemap.xml
├ ƒ /spec
└ ƒ /spec/agent


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand

    Next.js App Router Build passed
--> Running Gate 6: End-to-End Browser Journeys...

Running 162 tests using 1 worker

  ✓    1 [chromium] › tests/e2e/admin-arco.spec.ts:72:1 › records a rectification request and corrects an open order (2.5s)
  ✓    2 [chromium] › tests/e2e/admin-booking-preference.spec.ts:61:3 › per-user booking preference (ISS-216) › collaborator off hides My Sessions/My Calendar and the dashboard cards (3.2s)
  ✓    3 [chromium] › tests/e2e/admin-booking-preference.spec.ts:90:3 › per-user booking preference (ISS-216) › admin off hides only the personal surfaces, not admin Sessions or KPIs (2.3s)
  ✓    4 [chromium] › tests/e2e/admin-configuration.spec.ts:20:3 › Admin configuration E2E (ISS-182) › renders the three tiers and shows where each value comes from (1.2s)
  ✓    5 [chromium] › tests/e2e/admin-configuration.spec.ts:44:3 › Admin configuration E2E (ISS-182) › saves a budget change and applies it on the next request (2.2s)
  ✓    6 [chromium] › tests/e2e/admin-configuration.spec.ts:75:3 › Admin configuration E2E (ISS-182) › the module switch follows the stored value, not the environment (2.4s)
  ✓    7 [chromium] › tests/e2e/admin-configuration.spec.ts:111:3 › Admin configuration E2E (ISS-182) › rejects an out-of-range value and does not persist it (1.1s)
  ✓    8 [chromium] › tests/e2e/admin-configuration.spec.ts:123:3 › Admin configuration E2E (ISS-182) › the setup wizard surfaces the seeded configuration for review (1.5s)
  ✓    9 [chromium] › tests/e2e/admin-inventory.spec.ts:4:3 › Admin Backoffice Inventory Adjustment E2E › authenticates as admin, navigates to inventory, and updates stock level (1.0s)
  ✓   10 [chromium] › tests/e2e/admin-list-pagination.spec.ts:51:1 › products and orders page real filtered rows; a changed filter resets the page (4.0s)
  ✓   11 [chromium] › tests/e2e/admin-list-pagination.spec.ts:84:1 › pending list query streams the loading contract on page/filter navigation (2.2s)
[WebServer] ⨯ a [Error]: Failed query: select "bookings"."id", "bookings"."booking_number", "bookings"."order_id", "bookings"."order_item_id", "bookings"."variant_id", "bookings"."user_id", "bookings"."customer_email", "bookings"."customer_name", "bookings"."collaborator_id", "bookings"."scheduled_start_at", "bookings"."scheduled_end_at", "bookings"."duration_minutes", "bookings"."status", "bookings"."meeting_provider", "bookings"."meeting_room_name", "bookings"."meeting_url", "bookings"."voice_only_url", "bookings"."customer_notes", "bookings"."collaborator_notes", "bookings"."cancelled_by", "bookings"."cancel_reason", "bookings"."rescheduled_from_id", "bookings"."reminder_24h_sent_at", "bookings"."reminder_1h_sent_at", "bookings"."created_at", "bookings"."updated_at", "users"."email" from "bookings" left join "users" on "bookings"."collaborator_id" = "users"."id" where "bookings"."collaborator_id" = $1 order by "bookings"."scheduled_start_at" desc, "bookings"."id" asc limit $2
[WebServer] params: not-a-uuid,26
[WebServer]     at ao.queryWithCache (/home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:33434)
[WebServer]     at process.processTicksAndRejections (node:internal/process/task_queues:103:5)
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:35967
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/src_app_[locale]_admin_sessions_18n_ljnc82w7w._.js:1:4920 {
[WebServer]   query: 'select "bookings"."id", "bookings"."booking_number", "bookings"."order_id", "bookings"."order_item_id", "bookings"."variant_id", "bookings"."user_id", "bookings"."customer_email", "bookings"."customer_name", "bookings"."collaborator_id", "bookings"."scheduled_start_at", "bookings"."scheduled_end_at", "bookings"."duration_minutes", "bookings"."status", "bookings"."meeting_provider", "bookings"."meeting_room_name", "bookings"."meeting_url", "bookings"."voice_only_url", "bookings"."customer_notes", "bookings"."collaborator_notes", "bookings"."cancelled_by", "bookings"."cancel_reason", "bookings"."rescheduled_from_id", "bookings"."reminder_24h_sent_at", "bookings"."reminder_1h_sent_at", "bookings"."created_at", "bookings"."updated_at", "users"."email" from "bookings" left join "users" on "bookings"."collaborator_id" = "users"."id" where "bookings"."collaborator_id" = $1 order by "bookings"."scheduled_start_at" desc, "bookings"."id" asc limit $2',
[WebServer]   params: [ 'not-a-uuid', 26 ],
[WebServer]   cause: i: invalid input syntax for type uuid: "not-a-uuid"
[WebServer]       at ad (/home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:18:3998)
[WebServer]       at /home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:18:5180
[WebServer]       at Socket.aQ (/home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:18:5184)
[WebServer]       at Socket.emit (node:events:519:28)
[WebServer]       at addChunk (node:internal/streams/readable:561:12)
[WebServer]       at readableAddChunkPushByteMode (node:internal/streams/readable:512:3)
[WebServer]       at Readable.push (node:internal/streams/readable:392:5)
[WebServer]       at TCP.onStreamRead (node:internal/stream_base_commons:189:23)
[WebServer]       at TCP.callbackTrampoline (node:internal/async_hooks:130:17) {
[WebServer]     severity_local: 'ERROR',
[WebServer]     severity: 'ERROR',
[WebServer]     code: '22P02',
[WebServer]     where: "unnamed portal parameter $1 = '...'",
[WebServer]     file: 'uuid.c',
[WebServer]     line: '136',
[WebServer]     routine: 'string_to_uuid'
[WebServer]   },
[WebServer]   digest: '3584889911'
[WebServer] }
[WebServer] ⨯ a [Error]: Failed query: select "bookings"."id", "bookings"."booking_number", "bookings"."order_id", "bookings"."order_item_id", "bookings"."variant_id", "bookings"."user_id", "bookings"."customer_email", "bookings"."customer_name", "bookings"."collaborator_id", "bookings"."scheduled_start_at", "bookings"."scheduled_end_at", "bookings"."duration_minutes", "bookings"."status", "bookings"."meeting_provider", "bookings"."meeting_room_name", "bookings"."meeting_url", "bookings"."voice_only_url", "bookings"."customer_notes", "bookings"."collaborator_notes", "bookings"."cancelled_by", "bookings"."cancel_reason", "bookings"."rescheduled_from_id", "bookings"."reminder_24h_sent_at", "bookings"."reminder_1h_sent_at", "bookings"."created_at", "bookings"."updated_at", "users"."email" from "bookings" left join "users" on "bookings"."collaborator_id" = "users"."id" where "bookings"."collaborator_id" = $1 order by "bookings"."scheduled_start_at" desc, "bookings"."id" asc limit $2
[WebServer] params: not-a-uuid,26
[WebServer]     at ao.queryWithCache (/home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:33434)
[WebServer]     at process.processTicksAndRejections (node:internal/process/task_queues:103:5)
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:35967
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/src_app_[locale]_admin_sessions_18n_ljnc82w7w._.js:1:4920 {
[WebServer]   query: 'select "bookings"."id", "bookings"."booking_number", "bookings"."order_id", "bookings"."order_item_id", "bookings"."variant_id", "bookings"."user_id", "bookings"."customer_email", "bookings"."customer_name", "bookings"."collaborator_id", "bookings"."scheduled_start_at", "bookings"."scheduled_end_at", "bookings"."duration_minutes", "bookings"."status", "bookings"."meeting_provider", "bookings"."meeting_room_name", "bookings"."meeting_url", "bookings"."voice_only_url", "bookings"."customer_notes", "bookings"."collaborator_notes", "bookings"."cancelled_by", "bookings"."cancel_reason", "bookings"."rescheduled_from_id", "bookings"."reminder_24h_sent_at", "bookings"."reminder_1h_sent_at", "bookings"."created_at", "bookings"."updated_at", "users"."email" from "bookings" left join "users" on "bookings"."collaborator_id" = "users"."id" where "bookings"."collaborator_id" = $1 order by "bookings"."scheduled_start_at" desc, "bookings"."id" asc limit $2',
[WebServer]   params: [ 'not-a-uuid', 26 ],
[WebServer]   cause: i: invalid input syntax for type uuid: "not-a-uuid"
[WebServer]       at ad (/home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:18:3998)
[WebServer]       at /home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:18:5180
[WebServer]       at Socket.aQ (/home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:18:5184)
[WebServer]       at Socket.emit (node:events:519:28)
[WebServer]       at addChunk (node:internal/streams/readable:561:12)
[WebServer]       at readableAddChunkPushByteMode (node:internal/streams/readable:512:3)
[WebServer]       at Readable.push (node:internal/streams/readable:392:5)
[WebServer]       at TCP.onStreamRead (node:internal/stream_base_commons:189:23)
[WebServer]       at TCP.callbackTrampoline (node:internal/async_hooks:130:17) {
[WebServer]     severity_local: 'ERROR',
[WebServer]     severity: 'ERROR',
[WebServer]     code: '22P02',
[WebServer]     where: "unnamed portal parameter $1 = '...'",
[WebServer]     file: 'uuid.c',
[WebServer]     line: '136',
[WebServer]     routine: 'string_to_uuid'
[WebServer]   },
[WebServer]   digest: '3584889911'
[WebServer] }
  ✓   12 [chromium] › tests/e2e/admin-list-pagination.spec.ts:120:1 › query failure renders a recoverable list error, not empty or SQL details (1.8s)
  ✓   13 [chromium] › tests/e2e/admin-ops.spec.ts:21:3 › Admin ops screens E2E (ISS-117 P2/P3) › admin sees sessions, customers, jobs, deliverables, newsletter (3.3s)
  ✓   14 [chromium] › tests/e2e/admin-ops.spec.ts:74:3 › Admin ops screens E2E (ISS-117 P2/P3) › the LLM costs page redirects anonymous visitors to login (343ms)
  ✓   15 [chromium] › tests/e2e/admin-ops.spec.ts:79:3 › Admin ops screens E2E (ISS-117 P2/P3) › collaborators are denied every ops screen (2.5s)
  ✓   16 [chromium] › tests/e2e/admin-order-detail.spec.ts:63:3 › Admin order detail E2E › finds, views, fulfills, and cancels an order (1.4s)
  ✓   17 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:21:3 › admin product import storage fallback (GH-213b) › falls back to multipart when storage returns 503 for <= 4 MB files (2.1s)
  ✓   18 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:75:3 › admin product import storage fallback (GH-213b) › refuses multipart fallback and shows storage error for > 4 MB files (2.5s)
  ✓   19 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:122:3 › admin product import storage fallback (GH-213b) › falls back to multipart when object preview returns 503 for <= 4 MB files (2.1s)
  ✓   20 [chromium] › tests/e2e/admin-product-import.spec.ts:21:3 › admin product import (ISS-213) › previews and imports a CSV catalog (2.0s)
  ✓   21 [chromium] › tests/e2e/admin-product-import.spec.ts:93:3 › admin product import (ISS-213) › requires confirmation before deactivating an omitted variant (2.3s)
  ✓   22 [chromium] › tests/e2e/admin-product-prompts.spec.ts:17:3 › Admin product edit — Prompts tab E2E › renders 5 drafts and supports copy + download (1.4s)
  ✓   23 [chromium] › tests/e2e/admin-product-prompts.spec.ts:66:3 › Admin product edit — Prompts tab E2E › denies collaborators the product edit screens (912ms)
  ✓   24 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:23:3 › sessions filter follows the URL › clearing the filter also clears the select (1.9s)
  ✓   25 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:37:3 › sessions filter follows the URL › submitting after a clear does not resurrect the old filter (1.8s)
  ✓   26 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:28:3 › admin setup reminder (ISS-216) › the owner sees a labelled setup badge, not a bare dot (731ms)
  ✓   27 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:40:3 › admin setup reminder (ISS-216) › the setup badge never claims completion when setup is unfinished (736ms)
  ✓   28 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:47:3 › admin setup reminder (ISS-216) › keeps the original data-incomplete marker on the setup link (755ms)
  ✓   29 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:54:3 › admin setup reminder (ISS-216) › the setup link still navigates and stays owner-only (1.2s)
  ✓   30 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:62:3 › admin setup reminder (ISS-216) › a non-owner never sees the setup entry at all (1.1s)
  ✓   31 [chromium] › tests/e2e/admin-sidebar.spec.ts:27:3 › admin sidebar hierarchy (ISS-215) › admin sees the ordered groups and a live active state (1.5s)
  ✓   32 [chromium] › tests/e2e/admin-sidebar.spec.ts:53:3 › admin sidebar hierarchy (ISS-215) › active state follows client-side navigation (1.1s)
  ✓   33 [chromium] › tests/e2e/admin-sidebar.spec.ts:62:3 › admin sidebar hierarchy (ISS-215) › operations is collapsed unless one of its children is active (1.2s)
  ✓   34 [chromium] › tests/e2e/admin-sidebar.spec.ts:72:3 › admin sidebar hierarchy (ISS-215) › collaborator sees only overview, sales, and account (885ms)
  ✓   35 [chromium] › tests/e2e/admin-sidebar.spec.ts:84:3 › admin sidebar hierarchy (ISS-215) › owner sees the owner secondary group and the admin groups (1.0s)
  ✓   36 [chromium] › tests/e2e/admin-sidebar.spec.ts:93:3 › admin sidebar hierarchy (ISS-215) › mobile rail keeps the same groups and test ids (955ms)
  ✓   37 [chromium] › tests/e2e/admin.spec.ts:5:3 › Admin Backoffice E2E › allows admin to log in and view inventory dashboard (679ms)
  ✓   38 [chromium] › tests/e2e/admin.spec.ts:17:3 › Admin Backoffice E2E › density control applies compact mode and persists it across reloads (986ms)
  ✓   39 [chromium] › tests/e2e/auth.spec.ts:4:3 › Authentication E2E › allows customer to log in and redirects appropriately (705ms)
  ✓   40 [chromium] › tests/e2e/auth.spec.ts:16:3 › Authentication E2E › rejects unauthorized access to admin dashboard (343ms)
  ✓   41 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › minimal-mono light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   42 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › minimal-mono dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   43 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › warm-editorial light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   44 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › warm-editorial dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   45 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › cyber-modern light: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   46 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › cyber-modern dark: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   47 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › atelier-sample light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   48 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › atelier-sample dark: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   49 [chromium] › tests/e2e/catalog-pagination.spec.ts:81:3 › Catalog pagination (ISS-190) › splits the result set into 24 + 6 with no overlap (709ms)
  ✓   50 [chromium] › tests/e2e/catalog-pagination.spec.ts:111:3 › Catalog pagination (ISS-190) › preserves the search and sort when paging (614ms)
  ✓   51 [chromium] › tests/e2e/catalog-pagination.spec.ts:135:3 › Catalog pagination (ISS-190) › applying a filter resets to page 1 (823ms)
  ✓   52 [chromium] › tests/e2e/catalog-pagination.spec.ts:150:3 › Catalog pagination (ISS-190) › shows an honest out-of-range state instead of a fake empty catalog (635ms)
  ✓   53 [chromium] › tests/e2e/catalog-pagination.spec.ts:168:3 › Catalog pagination (ISS-190) › normalizes an invalid page value to page 1 (472ms)
  ✓   54 [chromium] › tests/e2e/catalog-pagination.spec.ts:176:3 › Catalog pagination (ISS-190) › keeps the two empty states distinct (368ms)
  ✓   55 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:24:3 › Catalog sale pricing & attribute facets (ISS-113) › shows a sale badge on the discounted seeded product card (519ms)
  ✓   56 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:36:3 › Catalog sale pricing & attribute facets (ISS-113) › shows no sale badge on a product without a compare-at price (386ms)
  ✓   57 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:45:3 › Catalog sale pricing & attribute facets (ISS-113) › filters the catalog by public attribute facets (940ms)
  ✓   58 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:64:3 › Catalog sale pricing & attribute facets (ISS-113) › PDP renders the sale block and the attributes spec list (428ms)
  ✓   59 [chromium] › tests/e2e/checkout-consent.spec.ts:3:1 › checkout rejects missing consent even after browser validation is bypassed (1.5s)
  ✓   60 [chromium] › tests/e2e/checkout-journey.spec.ts:4:3 › Full Checkout & Order Confirmation E2E › completes end-to-end checkout and lands on order confirmation (1.2s)
  ✓   61 [chromium] › tests/e2e/checkout-payment-states.spec.ts:27:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_failed banner and keeps the form retryable (837ms)
  ✓   62 [chromium] › tests/e2e/checkout-payment-states.spec.ts:41:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner (708ms)
  ✓   63 [chromium] › tests/e2e/checkout-payment-states.spec.ts:51:3 › Checkout payment states (ISS-105 client half) › ignores payment params outside the allowlist (737ms)
  ✓   64 [chromium] › tests/e2e/checkout-payment-states.spec.ts:57:3 › Checkout payment states (ISS-105 client half) › unconfigured checkout lands on confirmation with the not-configured notice (1.1s)
  ✓   65 [chromium] › tests/e2e/contact-admin.spec.ts:16:3 › Contact inbox (ISS-167) › submitting the contact form persists the enquiry and it reaches the admin inbox (2.1s)
  ✓   66 [chromium] › tests/e2e/contact-admin.spec.ts:74:3 › Contact inbox (ISS-167) › admin can note, reply, assign, tag, filter and export (5.3s)
  ✓   67 [chromium] › tests/e2e/contact-admin.spec.ts:165:3 › Contact inbox (ISS-167) › honeypot submissions are dropped silently and never stored (1.4s)
  ✓   68 [chromium] › tests/e2e/iss-202-forms.spec.ts:17:1 › registration retains required fields and password validation (475ms)
  ✓   69 [chromium] › tests/e2e/iss-202-forms.spec.ts:29:1 › setup remains owner-only and renders its disclaimer (1.5s)
  ✓   70 [chromium] › tests/e2e/iss-202-forms.spec.ts:41:1 › admin creates a product with extended fields (1.3s)
  ✓   71 [chromium] › tests/e2e/iss-202-forms.spec.ts:85:1 › admin create and edit reject blank titles and store trimmed Unicode (7.0s)
  ✓   72 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six en documents with explicit draft status and footer links (1.7s)
  ✓   73 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six es-MX documents with explicit draft status and footer links (1.8s)
  ✓   74 [chromium] › tests/e2e/legal-pages.spec.ts:42:3 › Public legal documents (LEG-AC-02–05/11) › preserves cookie preferences after moving the document to server rendering (592ms)
  ✓   75 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:29:3 › Newsletter unsubscribe (ISS-127) › GET shows a masked confirmation without mutating; POST is idempotent (1.1s)
  ✓   76 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:80:3 › Newsletter unsubscribe (ISS-127) › reports an address that was never subscribed as nothing to do (539ms)
  ✓   77 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:91:3 › Newsletter unsubscribe (ISS-127) › rejects a tampered token with its own explanation (409ms)
  ✓   78 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:103:3 › Newsletter unsubscribe (ISS-127) › explains an expired link instead of failing silently (430ms)
  ✓   79 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:119:3 › Newsletter unsubscribe (ISS-127) › is not indexable (118ms)
  ✓   80 [chromium] › tests/e2e/privacy-rights.spec.ts:22:3 › Privacy rights E2E › shows the email and deletion panels (854ms)
  ✓   81 [chromium] › tests/e2e/privacy-rights.spec.ts:28:3 › Privacy rights E2E › requests and cancels account deletion during the grace period (1.4s)
  ✓   82 [chromium] › tests/e2e/product-visibility-no-redeploy.spec.ts:32:3 › Admin-created products are visible without a redeploy › a product created in the admin appears on home, catalog page 1 and its PDP (2.2s)
  ✓   83 [chromium] › tests/e2e/seo-metadata.spec.ts:10:3 › SEO metadata, sitemap & robots (ISS-114) › serves /sitemap.xml with locale-prefixed product URLs and lastmod (99ms)
  ✓   84 [chromium] › tests/e2e/seo-metadata.spec.ts:25:3 › SEO metadata, sitemap & robots (ISS-114) › serves /robots.txt with the sensitive-route policy and sitemap reference (94ms)
  ✓   85 [chromium] › tests/e2e/seo-metadata.spec.ts:43:3 › SEO metadata, sitemap & robots (ISS-114) › PDP renders Product+Breadcrumb JSON-LD and OG/Twitter/canonical metadata (565ms)
  ✓   86 [chromium] › tests/e2e/seo-metadata.spec.ts:103:3 › SEO metadata, sitemap & robots (ISS-114) › catalog has one heading and ItemList in SSR and the settled DOM (524ms)
  ✓   87 [chromium] › tests/e2e/seo-metadata.spec.ts:119:3 › SEO metadata, sitemap & robots (ISS-114) › newsletter submit shows the success state (740ms)
[WebServer] {"level":"warn","time":"2026-12-13T11:15:26.877Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   88 [chromium] › tests/e2e/status-page.spec.ts:13:3 › Status page (ISS-164) › is public, reachable without a session, and names every component (530ms)
[WebServer] {"level":"warn","time":"2026-12-13T11:15:27.708Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   89 [chromium] › tests/e2e/status-page.spec.ts:33:3 › Status page (ISS-164) › is linked from the footer so it can be found without a URL (525ms)
[WebServer] {"level":"warn","time":"2026-12-13T11:15:28.196Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   90 [chromium] › tests/e2e/status-page.spec.ts:46:3 › Status page (ISS-164) › has a Spanish page and links it from the Spanish footer (676ms)
[WebServer] {"level":"warn","time":"2026-12-13T11:15:29.126Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   91 [chromium] › tests/e2e/status-page.spec.ts:60:3 › Status page (ISS-164) › renders for a signed-in visitor (812ms)
  ✓   92 [chromium] › tests/e2e/storefront.spec.ts:14:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders the localized home title in Spanish (380ms)
  ✓   93 [chromium] › tests/e2e/storefront.spec.ts:19:3 › Storefront Purchasing Journey & Cart Drawer E2E › accepts a custom home title but rejects a layout fallback or missing title (440ms)
  ✓   94 [chromium] › tests/e2e/storefront.spec.ts:37:3 › Storefront Purchasing Journey & Cart Drawer E2E › navigates landing page, views rich PDP, adds to cart (opening drawer), and visits cart (978ms)
  ✓   95 [chromium] › tests/e2e/storefront.spec.ts:78:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders public institutional & legal pages and submits contact form (2.6s)
  ✓   96 [chromium] › tests/e2e/storefront.spec.ts:122:3 › Storefront Purchasing Journey & Cart Drawer E2E › shows the localized recovery link for an unknown storefront route (419ms)
  ✓   97 [chromium] › tests/e2e/streaming.spec.ts:5:3 › streamed-content assertion readiness › waits for a staged React segment to be removed (102ms)
  ✓   98 [chromium] › tests/e2e/streaming.spec.ts:15:3 › streamed-content assertion readiness › does not hide persistent duplicate headings or JSON-LD (307ms)
  ✓   99 [chromium] › tests/e2e/theme-fallback.spec.ts:4:3 › Theming fallback (no pack active) › renders the default hero, not a slot override (415ms)
[WebServer] {"level":"warn","time":"2026-12-13T11:15:35.992Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓  100 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (1.2s)
  -  101 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  -  102 [chromium] › tests/e2e/theme-override.spec.ts:207:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -  103 [chromium] › tests/e2e/theme-override.spec.ts:232:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back
  ✓  104 [chromium] › tests/e2e/theme-token-contract.spec.ts:46:3 › Generated theme token runtime contract › server cookies switch shell and controls across presets/modes and survive reload without style injection (999ms)
[WebServer] {"level":"warn","time":"2026-12-13T11:15:37.407Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓  105 [chromium] › tests/e2e/theme-token-contract.spec.ts:88:3 › Generated theme token runtime contract › unknown cookies fall back to the configured preset and valid mode defaults (370ms)
  ✓  106 [chromium] › tests/e2e/theme-token-contract.spec.ts:102:3 › Default storefront mode › no cookie ignores the dark OS preference and defaults to light (455ms)
  ✓  107 [chromium] › tests/e2e/theme-token-contract.spec.ts:111:3 › Default storefront mode › an explicit system mode still follows the dark OS preference (466ms)
  ✓  108 [chromium] › tests/e2e/admin-list-recovery.spec.ts:23:1 › missing admin detail records retain HTTP 404 before any fallback streams (2.1s)
  ✓  109 [chromium] › tests/e2e/admin-list-recovery.spec.ts:38:1 › existing detail records still render after the pre-stream lookup (1.4s)
  ✓  110 [chromium] › tests/e2e/admin-list-recovery.spec.ts:73:1 › retry re-runs the real server query and recovers after the database fault clears (933ms)
  ✓  111 [chromium] › tests/e2e/admin-list-recovery.spec.ts:111:1 › capability denials are HTTP redirects before list loading can stream (512ms)
  ✓  112 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:51:1 › two tabs submit only intentional edits and keep both changes on the same tier (2.6s)
  ✓  113 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:83:1 › a stale edit cannot overwrite another tab; reload before explicitly restoring defaults (3.0s)
  ✓  114 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:122:1 › a failed editor read never turns defaults into an editable baseline (1.2s)
  ✓  115 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:143:1 › an audit failure rolls back the value, preserves the draft and permits one retry (1.2s)
  ✓  116 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:167:1 › a session lost after load cannot save the draft (679ms)
  ✓  117 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:224:1 › a lost write acknowledgement asks the operator to reload instead of claiming success or rollback (1.3s)
  ✓  118 [chromium] › tests/e2e/legal-owner.spec.ts:59:1 › owner reviews, edits, withdraws and restores without silently republishing; shared legal DB stays untouched (9.8s)
  ✓  119 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › admin session cannot read either owner page or see owner navigation (1.1s)
  ✓  120 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › customer session cannot read either owner page or see owner navigation (882ms)
  ✓  121 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › collaborator session cannot read either owner page or see owner navigation (996ms)
  ✓  122 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:182:1 › a deferred cache failure after commit allows only an authorized refresh (2.0s)
  ✓  123 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (2.2s)
  ✓  124 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › en: follow books-only and matching category links through deactivation and deletion (7.2s)
  ✓  125 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › en: home and footer reach a named result past a page of legacy blanks (1.4s)
  ✓  126 [chromium] › tests/e2e/catalog-promotions.spec.ts:232:3 › en: #275 display variant, real stock and display-only fallback (3.0s)
  ✓  127 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.8s)
  ✓  128 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.3s)
  ✓  129 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › es-MX: home and footer reach a named result past a page of legacy blanks (1.8s)
  ✓  130 [chromium] › tests/e2e/catalog-promotions.spec.ts:232:3 › es-MX: #275 display variant, real stock and display-only fallback (3.3s)
  ✓  131 [chromium] › tests/e2e/checkout-country.spec.ts:24:3 › en: correct an invalid country inline and place exactly one order (3.6s)
  ✓  132 [chromium] › tests/e2e/checkout-country.spec.ts:24:3 › es-MX: correct an invalid country inline and place exactly one order (2.8s)
  ✓  133 [chromium] › tests/e2e/checkout-retirement.spec.ts:24:3 › en: retire a variant after opening checkout, remove it and order only the other line (1.8s)
  ✓  134 [chromium] › tests/e2e/checkout-retirement.spec.ts:24:3 › es-MX: retire a variant after opening checkout, remove it and order only the other line (1.6s)
  ✓  135 [chromium] › tests/e2e/legal-outage.spec.ts:7:1 › cold-start legal settings failure keeps statutory disclosure visible instead of assuming MX is off (1.2s)
  ✓  136 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.9s)
  ✓  137 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (362ms)
  ✓  138 [chromium] › tests/e2e/locale-profiles.spec.ts:347:5 › en prefixed › keeps admin and account authorization on canonical URLs (2.9s)
  ✓  139 [chromium] › tests/e2e/locale-profiles.spec.ts:428:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.2s)
  ✓  140 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (3.6s)
  ✓  141 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (275ms)
  ✓  142 [chromium] › tests/e2e/locale-profiles.spec.ts:347:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (2.7s)
  ✓  143 [chromium] › tests/e2e/locale-profiles.spec.ts:428:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.3s)
  ✓  144 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › en contact: reading privacy is not consent; server rejects a missing checkbox (2.9s)
  ✓  145 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › en newsletter: reading privacy is not consent; server rejects a missing checkbox (2.3s)
  ✓  146 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › es-MX contact: reading privacy is not consent; server rejects a missing checkbox (2.2s)
  ✓  147 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › es-MX newsletter: reading privacy is not consent; server rejects a missing checkbox (2.2s)
  ✓  148 [chromium] › tests/e2e/product-image-identity.spec.ts:65:1 › a mixed-case upload has one stable URL in the editor, product metadata and JSON-LD (2.0s)
  ✓  149 [chromium] › tests/e2e/product-image-identity.spec.ts:119:3 › en editor distinguishes rollback from committed detach needing cleanup (1.4s)
  ✓  150 [chromium] › tests/e2e/product-image-identity.spec.ts:119:3 › es-MX editor distinguishes rollback from committed detach needing cleanup (1.1s)
  ✓  151 [chromium] › tests/e2e/product-image-identity.spec.ts:183:1 › await a detach receipt once; do not infer success from an unrelated 200 page (858ms)
  ✓  152 [chromium] › tests/e2e/product-media.spec.ts:67:3 › 375px: 4:3 product media and unclipped badges with initials and images (2.2s)
  ✓  153 [chromium] › tests/e2e/product-media.spec.ts:67:3 › 1440px: 4:3 product media and unclipped badges with initials and images (2.0s)
  ✓  154 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: disabled › en: shoppers and crawlers see the same facts (2.3s)
  ✓  155 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: disabled › es-MX: shoppers and crawlers see the same facts (2.0s)
  ✓  156 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: reviewed › en: shoppers and crawlers see the same facts (3.4s)
  ✓  157 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: reviewed › es-MX: shoppers and crawlers see the same facts (2.7s)
  ✓  158 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: unknown › en: shoppers and crawlers see the same facts (2.5s)
  ✓  159 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: unknown › es-MX: shoppers and crawlers see the same facts (1.9s)
  ✓  160 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (53ms)
  ✓  161 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (982ms)
  ✓  162 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (471ms)

  3 skipped
  159 passed (4.9m)
    End-to-End Browser Journeys passed
--> Running Gate 6b: Themed Override E2E...

> commerce-starter@0.1.0 test:e2e:theme:screens
> bash scripts/theming/e2e-packs.sh

--> themed E2E: THEME_PACKS=atelier-sample

Running 18 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (2.0s)
  ✓   2 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › en: follow books-only and matching category links through deactivation and deletion (6.4s)
  ✓   3 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › en: home and footer reach a named result past a page of legacy blanks (1.3s)
  ✓   4 [chromium] › tests/e2e/catalog-promotions.spec.ts:232:3 › en: #275 display variant, real stock and display-only fallback (3.3s)
  ✓   5 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.5s)
  ✓   6 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.3s)
  ✓   7 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › es-MX: home and footer reach a named result past a page of legacy blanks (1.7s)
  ✓   8 [chromium] › tests/e2e/catalog-promotions.spec.ts:232:3 › es-MX: #275 display variant, real stock and display-only fallback (2.9s)
  ✓   9 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: disabled › en: shoppers and crawlers see the same facts (2.6s)
  ✓  10 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: disabled › es-MX: shoppers and crawlers see the same facts (2.2s)
  ✓  11 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: reviewed › en: shoppers and crawlers see the same facts (3.9s)
  ✓  12 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: reviewed › es-MX: shoppers and crawlers see the same facts (3.2s)
  ✓  13 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: unknown › en: shoppers and crawlers see the same facts (2.7s)
  ✓  14 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: unknown › es-MX: shoppers and crawlers see the same facts (2.4s)
  ✓  15 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (2.2s)
  ✓  16 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override (432ms)
  -  17 [chromium] › tests/e2e/theme-override.spec.ts:207:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -  18 [chromium] › tests/e2e/theme-override.spec.ts:232:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back

  2 skipped
  16 passed (56.6s)
--> themed E2E: THEME_PACKS=editorial-reference

Running 18 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.9s)
  ✓   2 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › en: follow books-only and matching category links through deactivation and deletion (6.3s)
  ✓   3 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › en: home and footer reach a named result past a page of legacy blanks (1.6s)
  ✓   4 [chromium] › tests/e2e/catalog-promotions.spec.ts:232:3 › en: #275 display variant, real stock and display-only fallback (3.2s)
  ✓   5 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.4s)
  ✓   6 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.0s)
  ✓   7 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › es-MX: home and footer reach a named result past a page of legacy blanks (1.7s)
  ✓   8 [chromium] › tests/e2e/catalog-promotions.spec.ts:232:3 › es-MX: #275 display variant, real stock and display-only fallback (2.8s)
  ✓   9 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: disabled › en: shoppers and crawlers see the same facts (2.6s)
  ✓  10 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: disabled › es-MX: shoppers and crawlers see the same facts (2.0s)
  ✓  11 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: reviewed › en: shoppers and crawlers see the same facts (3.9s)
  ✓  12 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: reviewed › es-MX: shoppers and crawlers see the same facts (3.1s)
  ✓  13 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: unknown › en: shoppers and crawlers see the same facts (2.7s)
  ✓  14 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: unknown › es-MX: shoppers and crawlers see the same facts (2.1s)
  ✓  15 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (1.9s)
  -  16 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  ✓  17 [chromium] › tests/e2e/theme-override.spec.ts:207:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window (847ms)
  ✓  18 [chromium] › tests/e2e/theme-override.spec.ts:232:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back (585ms)

  1 skipped
  17 passed (56.6s)
    Themed Override E2E passed
ALL 9 VERIFICATION STAGES PASSED! Verification written to reports/FINAL_RELEASE_REPORT.md (copied to reports/latest.md)
```

### Command 4

- **command**: `date -u && cat reports/FINAL_RELEASE_REPORT.md && cmp reports/FINAL_RELEASE_REPORT.md reports/latest.md && sha256sum reports/FINAL_RELEASE_REPORT.md reports/latest.md && git diff --name-only HEAD 2>&1`
- **date**: 2026-12-13T11:20:12.146Z
- **exit**: 0

```text
Sun Dec 13 11:20:12 UTC 2026
# Milestone Release & Verification Report

Started: 2026-12-13 11:12:08 UTC

Results reflect command exits. See the run log for skipped tests and service coverage.

| Gate | Verification Level | Command | Result |
|---|---|---|---|
| 1. Static Typing | Static | `npm run typecheck` | PASS |
| 2. Code Quality | Static | `npm run lint` | PASS |
| 2b. Component Catalog | Static | `npm run catalog:check` | PASS |
| 2c. Design System | Static | `npm run audit:design-system -- --error` + `npm run theme:check` | PASS |
| 3. Unit Tests | Unit | `npm run test:unit` | PASS |
| 4. Integration Tests | Integration | `npm run test:integration` | PASS |
| 5. Next.js App Router Build | Operational | `npm run build` | PASS |
| 6. End-to-End Browser Journeys | E2E | `npx playwright test` | PASS |
| 6b. Themed Override E2E | E2E | `npm run test:e2e:theme:screens` | PASS |
964e85628c8da5587a8e5c0780488308bf7644c3a3637f68a864a41eb2fd19a2  reports/FINAL_RELEASE_REPORT.md
964e85628c8da5587a8e5c0780488308bf7644c3a3637f68a864a41eb2fd19a2  reports/latest.md
reports/FINAL_RELEASE_REPORT.md
```

### Command 5

- **command**: `node "$W/health.cjs" 2>&1`
- **date**: 2026-12-13T11:20:12.686Z
- **exit**: 0

```text
Local owned PostgreSQL on 5433, version 16.16 migrations 23 disposable db count 0
8026/api/v1/info 200
9002/minio/health/live 200
SMTP 1026: 220 greeting; capture only, no submission
Test port available: 3000
Test port available: 3100
Chromium 158.0.8127.0 video disabled for sandbox: true
```
