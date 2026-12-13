# command: git rev-parse HEAD && git status --porcelain && git rev-parse origin/main && git diff --check origin/main...HEAD && git diff --shortstat origin/main...HEAD 2>&1 && cat "$W/health.cjs" && node "$W/health.cjs" 2>&1 && npm run verify 2>&1 && date -u && cat reports/FINAL_RELEASE_REPORT.md && cmp reports/FINAL_RELEASE_REPORT.md reports/latest.md && sha256sum reports/FINAL_RELEASE_REPORT.md reports/latest.md && git diff --name-only HEAD 2>&1 && node "$W/health.cjs" 2>&1
# revision: fb3e086 (+1 dirty)
# runner: sandbox
# date: 2026-12-13T11:07:16.177Z
# exit: 1

# GH-275 — VERIFICATION

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD && git status --porcelain && git rev-parse origin/main && git diff --check origin/main...HEAD && git diff --shortstat origin/main...HEAD 2>&1`
- **date**: 2026-12-13T11:07:16.177Z
- **exit**: 0

```text
fb3e086232d7159e4037880fdf7b34ac60c36ed9
?? docs/planning/issues/GH-275-shared-storefront.md
f600c192f461841cb853dea78d0773b8c4db25c8
 278 files changed, 30820 insertions(+), 2362 deletions(-)
```

### Command 2

- **command**: `cat "$W/health.cjs" && node "$W/health.cjs" 2>&1`
- **date**: 2026-12-13T11:07:16.698Z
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
- **date**: 2026-12-13T11:07:47.518Z
- **exit**: 1

```text

> commerce-starter@0.1.0 verify
> bash scripts/verify.sh

Commerce Starter verification — 2026-12-13 11:07:16 UTC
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

 ✓ tests/unit/iss-156-access-inventory.test.ts (5 tests) 1126ms
   ✓ ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class  1100ms
 ✓ tests/unit/register-role-guard.test.ts (9 tests) 581ms
   ✓ registerUser role guard > exposes an explicit allowlist that excludes owner and collaborator  488ms
stderr | tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > checks the returned marker es-MX:never before promotion and persists the verified candidate
[release:vercel] autoAssignCustomDomains is enabled; verify Vercel production-branch auto-deploy behavior before the next production push. This workflow does not change the project setting.

 ✓ tests/unit/storefront-smoke.test.ts (65 tests) 390ms
 ✓ tests/unit/verify.test.ts (14 tests) 355ms
 ✓ tests/unit/locale-profiles.test.ts (25 tests) 330ms
 ✓ tests/unit/design-tokens.test.ts (276 tests) 269ms
 ✓ tests/unit/deliverable-download-boundaries.test.ts (4 tests) 199ms
 ✓ tests/unit/settings-audit.test.ts (9 tests) 101ms
stderr | tests/unit/admin-list-pagination.test.tsx > admin list routes execute SQL windows (real Drizzle query builder) > sessions requests 25 rows + lookahead, with offset and deterministic order
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/unit/admin-list-pagination.test.tsx (48 tests) 98ms
 ✓ tests/unit/surfaces/admin-contract.test.tsx (65 tests) 79ms
 ✓ tests/unit/email.test.ts (6 tests) 104ms
 ✓ tests/unit/email-scope-guards.test.ts (6 tests) 70ms
 ✓ tests/unit/i18n.test.ts (4 tests) 50ms
 ✓ tests/unit/other-boundary-security.test.ts (4 tests) 85ms
 ✓ tests/unit/catalog-import-parser.test.ts (14 tests) 42ms
 ✓ tests/unit/role-source-static.test.ts (6 tests) 43ms
 ✓ tests/unit/llm-config.test.ts (22 tests) 45ms
 ✓ tests/unit/legal-compliance.test.tsx (30 tests) 35ms
 ✓ tests/unit/component-catalog.test.ts (9 tests) 34ms
 ✓ tests/unit/storefront-facts.test.tsx (9 tests) 32ms
 ✓ tests/unit/surfaces/palette-gate.test.ts (18 tests) 35ms
 ✓ tests/unit/pdp-split.test.tsx (11 tests) 33ms
 ✓ tests/unit/newsletter-welcome-fail-closed.test.ts (4 tests) 32ms
 ✓ tests/unit/components/form-controls.test.tsx (52 tests) 24ms
 ✓ tests/unit/settings-registry.test.ts (16 tests) 26ms
 ✓ tests/unit/platform-status.test.ts (11 tests) 23ms
 ✓ tests/unit/storefront-slot-usage.test.ts (14 tests) 23ms
 ✓ tests/unit/empty-states/states.test.tsx (40 tests) 32ms
 ✓ tests/unit/deploy-vercel.test.ts (34 tests) 16ms
 ✓ tests/unit/availability-time.test.ts (15 tests) 26ms
 ✓ tests/unit/legal-review.test.tsx (9 tests) 19ms
 ✓ tests/unit/push-env.test.ts (42 tests) 16ms
{"level":"warn","time":"2026-12-13T11:07:43.405Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"LLM endpoint returned HTTP 500"}
{"level":"warn","time":"2026-12-13T11:07:43.407Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T11:07:43.409Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T11:07:43.410Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider refused: cleartext_credential"}
{"level":"warn","time":"2026-12-13T11:07:43.410Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/unit/ai-deliverables-adapter-costs.test.ts (9 tests) 15ms
 ✓ tests/unit/release-audit-checks.test.ts (38 tests) 14ms
 ✓ tests/unit/surfaces/admin-nav.test.tsx (7 tests) 10ms
 ✓ tests/unit/components/display.test.tsx (43 tests) 18ms
stderr | tests/unit/components/button.test.tsx > Button > forwards rest props and refs to the native button
A button can only specify a formAction along with type="submit" or no type.

 ✓ tests/unit/components/button.test.tsx (33 tests) 12ms
 ✓ tests/unit/components/atom-contract.test.ts (16 tests) 15ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx (5 tests) 14ms
 ✓ tests/unit/booking-action-error-security.test.ts (1 test) 9ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts (9 tests) 7ms
 ❯ tests/unit/product-create-action.test.ts (16 tests | 1 failed) 20ms
   × ISS-170 create product action > sends all extended fields through schema validation to the service 14ms
     → expected { title: 'A product', …(9) } to match object { productType: 'digital', …(6) }
(3 matching properties omitted from actual)
   ✓ ISS-170 create product action > preserves defaults for old clients 1ms
   ✓ ISS-170 create product action > rejects invalid productAttributes without writing 1ms
   ✓ ISS-170 create product action > rejects invalid productAttributes without writing 0ms
   ✓ ISS-170 create product action > rejects invalid metadata without writing 0ms
   ✓ ISS-170 create product action > rejects invalid images without writing 0ms
   ✓ ISS-170 create product action > rejects invalid images without writing 0ms
   ✓ ISS-170 create product action > rejects invalid options without writing 1ms
   ✓ ISS-170 create product action > rejects invalid categoryId without writing 1ms
   ✓ ISS-170 create product action > rejects invalid productType without writing 0ms
   ✓ ISS-170 create product action > denies callers without catalog:manage 0ms
   ✓ ISS-170 create product action > denies callers without catalog:manage 0ms
   ✓ ISS-170 create product action > retains the duplicate redirect 0ms
   ✓ ISS-117 update product action error classification > maps a typed unique violation (unwrapped from a cause) to slug_taken 0ms
   ✓ ISS-117 update product action error classification > does not classify an unexpected error by its message text 0ms
   ✓ ISS-117 update product action error classification > redirects to the saved state on success 0ms
 ✓ tests/unit/compliance-registry.test.ts (14 tests) 9ms
 ✓ tests/unit/compliance-rendering.test.tsx (5 tests) 11ms
 ✓ tests/unit/ready-llm-config.test.ts (5 tests) 11ms
 ✓ tests/unit/headless-cors.test.ts (9 tests) 10ms
 ✓ tests/unit/ai-deliverables-handler.test.ts (4 tests) 10ms
 ✓ tests/unit/compliance-readiness.test.ts (25 tests) 8ms
 ✓ tests/unit/deploy-iss159.test.ts (22 tests) 8ms
 ✓ tests/unit/csp-middleware.test.ts (9 tests) 11ms
 ✓ tests/unit/components/structure.test.tsx (19 tests) 10ms
 ✓ tests/unit/commerce-screen-defaults.test.tsx (19 tests) 8ms
 ✓ tests/unit/backup-security.test.ts (5 tests) 10ms
 ✓ tests/unit/storage-presign.test.ts (3 tests) 10ms
 ✓ tests/unit/payments-outbound.test.ts (19 tests) 7ms
 ✓ tests/unit/ai-deliverables.test.ts (3 tests) 8ms
 ✓ tests/unit/product-create-page.test.ts (2 tests) 6ms
 ✓ tests/unit/contact-newsletter-actions.test.ts (5 tests) 7ms
 ✓ tests/unit/theme-activation.test.ts (9 tests) 7ms
 ✓ tests/unit/checkout-country.test.ts (30 tests) 7ms
 ✓ tests/unit/openapi-spec.test.ts (12 tests) 7ms
 ✓ tests/unit/empty-states/image-upload.test.ts (33 tests) 13ms
 ✓ tests/unit/csp.test.ts (8 tests) 3ms
 ✓ tests/unit/marketing-prompts.test.ts (10 tests) 6ms
 ✓ tests/unit/catalog-browse-filters.test.ts (23 tests) 5ms
 ✓ tests/unit/email-provider.test.ts (22 tests) 5ms
 ✓ tests/unit/rls-migration-safety.test.ts (8 tests) 6ms
 ✓ tests/unit/theming.test.ts (4 tests) 5ms
 ✓ tests/unit/rejection-limiter.test.ts (3 tests) 5ms
 ✓ tests/unit/zod4-compat.test.ts (4 tests) 8ms
 ✓ tests/unit/seo.test.ts (18 tests) 5ms
 ✓ tests/unit/unsubscribe-token.test.ts (19 tests) 7ms
 ✓ tests/unit/incident-drill.test.ts (14 tests) 4ms
 ✓ tests/unit/evidence-hygiene.test.ts (11 tests) 5ms
 ✓ tests/unit/compliance-source-static.test.ts (9 tests) 4ms
 ✓ tests/unit/ai-deliverables-cost-controls.test.ts (23 tests) 4ms
 ✓ tests/unit/no-pii-logs.test.ts (7 tests) 4ms
 ✓ tests/unit/local-provider.test.ts (53 tests) 4ms
 ✓ tests/unit/newsletter-csv.test.ts (9 tests) 4ms
 ✓ tests/unit/pg-error-unwrap.test.ts (7 tests) 5ms
 ✓ tests/unit/contact-delivery-freeze.test.ts (5 tests) 1ms
 ✓ tests/unit/order-proof.test.ts (12 tests) 3ms
 ✓ tests/unit/logger.test.ts (3 tests) 5ms
 ✓ tests/unit/deploy-preflight.test.ts (18 tests) 5ms
 ✓ tests/unit/smoke.test.ts (21 tests) 4ms
 ✓ tests/unit/catalog-import-object-key.test.ts (5 tests) 4ms
 ✓ tests/unit/bucket-cors.test.ts (10 tests) 3ms
 ✓ tests/unit/settings-values.test.ts (13 tests) 3ms
 ✓ tests/unit/email-transport.test.ts (10 tests) 3ms
 ✓ tests/unit/payments.test.ts (9 tests) 3ms
 ✓ tests/unit/product-customizations.test.ts (10 tests) 5ms
 ✓ tests/unit/deploy-rollback-policy.test.ts (12 tests) 2ms
 ✓ tests/unit/migration-safety.test.ts (15 tests) 3ms
 ✓ tests/unit/contact-inbox.test.ts (11 tests) 3ms
 ✓ tests/unit/theme-pack.test.ts (3 tests) 3ms
 ✓ tests/unit/rate-limit-buckets.test.ts (11 tests) 3ms
 ✓ tests/unit/env-template-docs.test.ts (12 tests) 3ms
 ✓ tests/unit/api-error-security.test.ts (6 tests) 2ms
 ✓ tests/unit/privacy-export.test.ts (4 tests) 2ms
 ✓ tests/unit/session-token.test.ts (10 tests) 3ms
 ✓ tests/unit/design-system-gate.test.ts (6 tests) 3ms
 ✓ tests/unit/contact-reconcile-args.test.ts (8 tests) 2ms
 ✓ tests/unit/components/cn.test.ts (8 tests) 2ms
 ✓ tests/unit/migrate-contract-guard.test.ts (3 tests) 2ms
 ✓ tests/unit/i18n-scanner.test.ts (6 tests) 2ms
 ✓ tests/unit/totp.test.ts (4 tests) 2ms
 ✓ tests/unit/production-guard.test.ts (7 tests) 2ms
 ✓ tests/unit/availability-windows.test.ts (10 tests) 2ms
 ✓ tests/unit/pricing.test.ts (7 tests) 2ms
 ✓ tests/unit/settings-form-labels.test.tsx (5 tests) 1ms
 ✓ tests/unit/worker-route.test.ts (3 tests) 2ms
 ✓ tests/unit/order-authorization.test.ts (14 tests) 2ms
 ✓ tests/unit/order-proof-env-guard.test.ts (6 tests) 1ms
 ✓ tests/unit/checkout-navigation.test.ts (8 tests) 1ms
 ✓ tests/unit/csp-report.test.ts (4 tests) 2ms
 ✓ tests/unit/db-urls.test.ts (8 tests) 1ms
 ✓ tests/unit/privacy-response-templates.test.ts (3 tests) 1ms
 ✓ tests/unit/deploy-ci-assert.test.ts (6 tests) 2ms
 ✓ tests/unit/screen-props.test.ts (4 tests) 1ms
 ✓ tests/unit/owner-claim.test.ts (6 tests) 2ms
 ✓ tests/unit/setup-wizard.test.ts (7 tests) 2ms
 ✓ tests/unit/catalog-import-token.test.ts (3 tests) 1ms
 ✓ tests/unit/permissions.test.ts (5 tests) 1ms
 ✓ tests/unit/migration-phase.test.ts (5 tests) 1ms
 ✓ tests/unit/status-database-free-path.test.ts (4 tests) 1ms
 ✓ tests/unit/owner-governance.test.ts (7 tests) 2ms
 ✓ tests/unit/e2e-db-target.test.ts (6 tests) 1ms
 ✓ tests/unit/session-revocation-form.test.tsx (1 test) 2ms
 ✓ tests/unit/direct-database-url.test.ts (4 tests) 1ms
 ✓ tests/unit/deliverable-authorization.test.ts (4 tests) 1ms
 ✓ tests/unit/checkout-identity-source.test.ts (6 tests) 1ms
 ✓ tests/unit/privacy-business-days.test.ts (5 tests) 1ms
 ✓ tests/unit/jitsi.test.ts (3 tests) 2ms
 ✓ tests/unit/db-url-usage.test.ts (8 tests) 1ms
 ✓ tests/unit/booking-slots.test.ts (2 tests) 1ms
 ✓ tests/unit/privacy-deletion.test.ts (5 tests) 1ms
 ✓ tests/unit/db-client-options.test.ts (3 tests) 1ms
 ✓ tests/unit/deploy-state.test.ts (4 tests) 1ms
 ✓ tests/unit/booking-0021-cutover.test.ts (2 tests) 1ms
 ✓ tests/unit/screen-registry.test.ts (4 tests) 1ms
 ✓ tests/unit/surfaces/setup-nav-badge.test.ts (5 tests) 1ms
 ✓ tests/unit/production-settings.test.ts (4 tests) 1ms
 ✓ tests/unit/store-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-errors.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-migration-phase.test.ts (1 test) 1ms
 ✓ tests/unit/privacy-retention-policy.test.ts (3 tests) 3ms
 ✓ tests/unit/privacy-rectification.test.ts (2 tests) 0ms
 ✓ tests/unit/deploy-evidence.test.ts (4 tests) 1ms
 ✓ tests/unit/n1-contract-check.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-requests.test.ts (3 tests) 1ms
 ✓ tests/unit/postgres-js-url.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-preference.test.ts (2 tests) 0ms
 ✓ tests/unit/booking-state-machine.test.ts (3 tests) 1ms
 ✓ tests/unit/legal-disclaimer.test.ts (3 tests) 1ms
 ✓ tests/unit/pagination-policy.test.ts (2 tests) 0ms
 ✓ tests/unit/drill-cli.test.ts (2 tests) 0ms
 ✓ tests/unit/jobs.test.ts (1 test) 0ms
 ✓ tests/unit/storage.test.ts (1 test) 0ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/product-create-action.test.ts > ISS-170 create product action > sends all extended fields through schema validation to the service
AssertionError: expected { title: 'A product', …(9) } to match object { productType: 'digital', …(6) }
(3 matching properties omitted from actual)

- Expected
+ Received

@@ -4,11 +4,11 @@
    },
    "categoryId": "11111111-1111-4111-8111-111111111111",
    "images": [
      {
        "altText": "Product",
-       "sortOrder": 2,
+       "sortOrder": 0,
        "url": "https://example.com/product.jpg",
      },
    ],
    "metadata": {
      "featured": true,

 ❯ tests/unit/product-create-action.test.ts:65:44
     63|     ).rejects.toThrow("REDIRECT:/en/admin/products/created-id/edit?suc…
     64|     expect(mocks.create).toHaveBeenCalledOnce();
     65|     expect(mocks.create.mock.calls[0]![0]).toMatchObject({
       |                                            ^
     66|       productType: "digital",
     67|       categoryId,

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 157 passed (158)
      Tests  1 failed | 2038 passed (2039)
   Start at  11:07:35
   Duration  12.09s (transform 2.86s, setup 175ms, collect 5.27s, tests 4.91s, environment 4ms, prepare 122ms)

Gate 3: Unit Tests — FAIL (exit 1)
```

### Command 4

- **command**: `date -u && cat reports/FINAL_RELEASE_REPORT.md && cmp reports/FINAL_RELEASE_REPORT.md reports/latest.md && sha256sum reports/FINAL_RELEASE_REPORT.md reports/latest.md && git diff --name-only HEAD 2>&1`
- **date**: 2026-12-13T11:07:47.533Z
- **exit**: 0

```text
Sun Dec 13 11:07:47 UTC 2026
# Milestone Release & Verification Report

Started: 2026-12-13 11:07:16 UTC

Results reflect command exits. See the run log for skipped tests and service coverage.

| Gate | Verification Level | Command | Result |
|---|---|---|---|
| 1. Static Typing | Static | `npm run typecheck` | PASS |
| 2. Code Quality | Static | `npm run lint` | PASS |
| 2b. Component Catalog | Static | `npm run catalog:check` | PASS |
| 2c. Design System | Static | `npm run audit:design-system -- --error` + `npm run theme:check` | PASS |
| 3. Unit Tests | Unit | `npm run test:unit` | FAIL (exit 1) |
37ab1be824cb4aae3b9b37aa25f8f11bf463a5e492d060cdf1b97c1c0fe78397  reports/FINAL_RELEASE_REPORT.md
37ab1be824cb4aae3b9b37aa25f8f11bf463a5e492d060cdf1b97c1c0fe78397  reports/latest.md
reports/FINAL_RELEASE_REPORT.md
```

### Command 5

- **command**: `node "$W/health.cjs" 2>&1`
- **date**: 2026-12-13T11:07:48.016Z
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
