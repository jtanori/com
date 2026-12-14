# command: git write-tree && git rev-parse HEAD origin/main && node -v && npm -v && cat "$PRECHECK" && set -eo pipefail; npm run verify 2>&1 | tee "$VERIFY_TRANSCRIPT" && set -e; cmp reports/FINAL_RELEASE_REPORT.md reports/latest.md; sha256sum reports/FINAL_RELEASE_REPORT.md reports/latest.md; cat reports/FINAL_RELEASE_REPORT.md && node "$CHECK_HEALTH"
# revision: 7c55faa (+104 dirty)
# runner: sandbox
# date: 2026-12-14T00:50:02.029Z
# exit: 1

# GH-341 — VERIFICATION

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git write-tree && git rev-parse HEAD origin/main && node -v && npm -v && cat "$PRECHECK"`
- **date**: 2026-12-14T00:50:02.029Z
- **exit**: 0

```text
3580b87fcfe43aeb6d6a03e748cd11e8bc05315c
7c55faa78b6663a6f06d0eeb750c8f65a079c51a
fd4cc07180067f73b2da8fb977b2bc8f2c7009f3
v22.22.3
10.9.8
Local owned PostgreSQL on 55483, version 16.16 migrations 31 disposable db count 0
Valid 0030: nullable checkout order claim FK, on delete set null.
Valid 0029: orders (assigned_to_user_id, created_at, id).
8026/api/v1/info 200
9002/minio/health/live 200
SMTP 1026: 220 greeting; capture only, no submission
Test port available: 3000
Test port available: 3100
Chromium 158.0.8127.0 video disabled for sandbox: true
```

### Command 2

- **command**: `set -eo pipefail; npm run verify 2>&1 | tee "$VERIFY_TRANSCRIPT"`
- **date**: 2026-12-14T01:01:02.248Z
- **exit**: 1

```text

> commerce-starter@0.1.0 verify
> bash scripts/verify.sh

Commerce Starter verification — 2026-12-14 00:50:02 UTC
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

[design-system] palette: 14 finding(s)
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

 ✓ tests/unit/iss-156-access-inventory.test.ts (5 tests) 1190ms
   ✓ ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class  1163ms
 ✓ tests/unit/other-boundary-security.test.ts (4 tests) 666ms
   ✓ unexpected error boundaries > does not disclose a worker exception  633ms
stderr | tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > checks the returned marker es-MX:never before promotion and persists the verified candidate
[release:vercel] autoAssignCustomDomains is enabled; verify Vercel production-branch auto-deploy behavior before the next production push. This workflow does not change the project setting.

 ✓ tests/unit/storefront-smoke.test.ts (66 tests) 584ms
 ✓ tests/unit/verify.test.ts (16 tests) 378ms
 ✓ tests/unit/locale-profiles.test.ts (25 tests) 306ms
 ✓ tests/unit/design-tokens.test.ts (276 tests) 266ms
 ✓ tests/unit/deliverable-download-boundaries.test.ts (4 tests) 196ms
 ✓ tests/unit/register-role-guard.test.ts (9 tests) 170ms
 ✓ tests/unit/email.test.ts (9 tests) 112ms
 ✓ tests/unit/settings-audit.test.ts (9 tests) 103ms
stderr | tests/unit/admin-list-pagination.test.tsx > admin list routes execute SQL windows (real Drizzle query builder) > sessions requests 25 rows + lookahead, with offset and deterministic order
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/unit/admin-list-pagination.test.tsx (48 tests) 96ms
 ✓ tests/unit/surfaces/admin-contract.test.tsx (65 tests) 82ms
 ✓ tests/unit/email-scope-guards.test.ts (6 tests) 72ms
 ✓ tests/unit/i18n.test.ts (4 tests) 58ms
 ✓ tests/unit/ready-db-probe.test.ts (7 tests) 103ms
 ✓ tests/unit/role-source-static.test.ts (6 tests) 46ms
 ✓ tests/unit/catalog-import-parser.test.ts (14 tests) 53ms
 ✓ tests/unit/surfaces/palette-gate.test.ts (18 tests) 39ms
 ✓ tests/unit/storefront-facts.test.tsx (9 tests) 33ms
 ✓ tests/unit/pdp-split.test.tsx (11 tests) 37ms
 ✓ tests/unit/component-catalog.test.ts (9 tests) 39ms
 ✓ tests/unit/legal-compliance.test.tsx (30 tests) 37ms
 ✓ tests/unit/newsletter-welcome-fail-closed.test.ts (4 tests) 51ms
 ✓ tests/unit/settings-registry.test.ts (16 tests) 26ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx (8 tests) 28ms
 ✓ tests/unit/empty-states/states.test.tsx (40 tests) 25ms
 ✓ tests/unit/components/form-controls.test.tsx (52 tests) 23ms
 ✓ tests/unit/storefront-slot-usage.test.ts (14 tests) 24ms
 ✓ tests/unit/platform-status.test.ts (11 tests) 23ms
 ✓ tests/unit/release-audit-checks.test.ts (41 tests) 15ms
 ✓ tests/unit/deploy-vercel.test.ts (34 tests) 16ms
 ✓ tests/unit/ready-llm-config.test.ts (5 tests) 18ms
 ✓ tests/unit/availability-time.test.ts (15 tests) 21ms
 ✓ tests/unit/compliance-rendering.test.tsx (5 tests) 16ms
 ✓ tests/unit/payments-outbound.test.ts (43 tests) 15ms
 ✓ tests/unit/push-env.test.ts (42 tests) 15ms
 ✓ tests/unit/components/display.test.tsx (43 tests) 22ms
{"level":"warn","time":"2026-12-14T00:50:30.327Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"LLM endpoint returned HTTP 500"}
{"level":"warn","time":"2026-12-14T00:50:30.329Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-14T00:50:30.330Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-14T00:50:30.331Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider refused: cleartext_credential"}
{"level":"warn","time":"2026-12-14T00:50:30.332Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/unit/ai-deliverables-adapter-costs.test.ts (9 tests) 14ms
 ✓ tests/unit/components/atom-contract.test.ts (16 tests) 14ms
stderr | tests/unit/components/button.test.tsx > Button > forwards rest props and refs to the native button
A button can only specify a formAction along with type="submit" or no type.

 ✓ tests/unit/components/button.test.tsx (33 tests) 13ms
 ✓ tests/unit/openapi-spec.test.ts (17 tests) 8ms
 ✓ tests/unit/product-create-action.test.ts (19 tests) 12ms
 ✓ tests/unit/empty-states/image-upload.test.ts (33 tests) 13ms
 ✓ tests/unit/product-create-page.test.ts (6 tests) 11ms
 ✓ tests/unit/surfaces/admin-nav.test.tsx (7 tests) 9ms
 ✓ tests/unit/llm-config.test.ts (22 tests) 27ms
 ✓ tests/unit/csp-middleware.test.ts (9 tests) 11ms
 ✓ tests/unit/legal-review.test.tsx (9 tests) 21ms
 ✓ tests/unit/components/structure.test.tsx (19 tests) 10ms
 ✓ tests/unit/compliance-readiness.test.ts (25 tests) 7ms
 ✓ tests/unit/storage-presign.test.ts (3 tests) 10ms
 ✓ tests/unit/backup-security.test.ts (5 tests) 9ms
 ✓ tests/unit/ai-deliverables.test.ts (3 tests) 8ms
 ✓ tests/unit/compliance-registry.test.ts (14 tests) 6ms
 ✓ tests/unit/contact-newsletter-actions.test.ts (5 tests) 9ms
 ✓ tests/unit/catalog-browse-filters.test.ts (23 tests) 5ms
 ✓ tests/unit/deploy-iss159.test.ts (22 tests) 8ms
 ✓ tests/unit/theme-activation.test.ts (9 tests) 7ms
 ✓ tests/unit/headless-cors.test.ts (9 tests) 7ms
 ✓ tests/unit/ai-deliverables-handler.test.ts (4 tests) 8ms
 ✓ tests/unit/commerce-screen-defaults.test.tsx (19 tests) 8ms
 ✓ tests/unit/email-provider.test.ts (22 tests) 6ms
 ✓ tests/unit/booking-action-error-security.test.ts (1 test) 8ms
 ✓ tests/unit/zod4-compat.test.ts (5 tests) 6ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts (10 tests) 8ms
 ✓ tests/unit/email-sender.test.ts (29 tests) 4ms
 ✓ tests/unit/email-templates.test.ts (12 tests) 3ms
 ✓ tests/unit/unsubscribe-token.test.ts (19 tests) 5ms
 ✓ tests/unit/checkout-country.test.ts (30 tests) 6ms
 ✓ tests/unit/theming.test.ts (4 tests) 5ms
 ✓ tests/unit/rls-migration-safety.test.ts (8 tests) 6ms
 ✓ tests/unit/marketing-prompts.test.ts (10 tests) 6ms
 ✓ tests/unit/seo.test.ts (20 tests) 6ms
 ✓ tests/unit/local-provider.test.ts (53 tests) 4ms
 ✓ tests/unit/evidence-hygiene.test.ts (11 tests) 5ms
 ✓ tests/unit/ai-deliverables-cost-controls.test.ts (23 tests) 4ms
 ✓ tests/unit/compliance-source-static.test.ts (9 tests) 4ms
 ✓ tests/unit/payments.test.ts (11 tests) 3ms
 ✓ tests/unit/logger.test.ts (3 tests) 5ms
 ✓ tests/unit/pg-error-unwrap.test.ts (7 tests) 6ms
 ✓ tests/unit/categories.test.ts (10 tests) 5ms
 ✓ tests/unit/incident-drill.test.ts (14 tests) 5ms
 ✓ tests/unit/privacy-export.test.ts (4 tests) 2ms
 ✓ tests/unit/no-pii-logs.test.ts (7 tests) 7ms
 ✓ tests/unit/cart-quantity-action.test.ts (6 tests) 4ms
 ✓ tests/unit/newsletter-csv.test.ts (9 tests) 4ms
 ✓ tests/unit/smoke.test.ts (21 tests) 3ms
 ✓ tests/unit/order-proof.test.ts (12 tests) 4ms
 ✓ tests/unit/checkout-identity-source.test.ts (6 tests) 1ms
 ✓ tests/unit/catalog-import-object-key.test.ts (5 tests) 3ms
 ✓ tests/unit/components/cn.test.ts (8 tests) 4ms
 ✓ tests/unit/deploy-preflight.test.ts (18 tests) 3ms
 ✓ tests/unit/bucket-cors.test.ts (10 tests) 3ms
 ✓ tests/unit/product-customizations.test.ts (10 tests) 3ms
 ✓ tests/unit/migration-safety.test.ts (15 tests) 3ms
 ✓ tests/unit/rate-limit-buckets.test.ts (11 tests) 3ms
 ✓ tests/unit/rejection-limiter.test.ts (3 tests) 3ms
 ✓ tests/unit/theme-pack.test.ts (3 tests) 3ms
 ✓ tests/unit/env-template-docs.test.ts (12 tests) 2ms
 ✓ tests/unit/settings-values.test.ts (13 tests) 3ms
 ✓ tests/unit/contact-inbox.test.ts (11 tests) 3ms
 ✓ tests/unit/deploy-rollback-policy.test.ts (12 tests) 3ms
 ✓ tests/unit/session-token.test.ts (10 tests) 3ms
 ✓ tests/unit/csp.test.ts (8 tests) 2ms
 ✓ tests/unit/design-system-gate.test.ts (6 tests) 2ms
 ✓ tests/unit/email-transport.test.ts (10 tests) 2ms
 ✓ tests/unit/store-currency.test.ts (4 tests) 2ms
 ✓ tests/unit/deploy-contract-evidence.test.ts (7 tests) 4ms
 ✓ tests/unit/api-error-security.test.ts (6 tests) 2ms
 ✓ tests/unit/totp.test.ts (4 tests) 2ms
 ✓ tests/unit/migrate-contract-guard.test.ts (3 tests) 2ms
 ✓ tests/unit/contact-reconcile-args.test.ts (8 tests) 7ms
 ✓ tests/unit/db-urls.test.ts (11 tests) 2ms
 ✓ tests/unit/session-list-query.test.ts (3 tests) 2ms
 ✓ tests/unit/i18n-scanner.test.ts (6 tests) 2ms
 ✓ tests/unit/worker-route.test.ts (3 tests) 2ms
 ✓ tests/unit/production-guard.test.ts (7 tests) 2ms
 ✓ tests/unit/cart-storage.test.ts (4 tests) 2ms
 ✓ tests/unit/pricing.test.ts (7 tests) 2ms
 ✓ tests/unit/order-proof-env-guard.test.ts (6 tests) 1ms
 ✓ tests/unit/availability-windows.test.ts (10 tests) 2ms
 ✓ tests/unit/order-authorization.test.ts (14 tests) 2ms
 ✓ tests/unit/release-verification-bound.test.ts (6 tests) 2ms
 ✓ tests/unit/deploy-ci-assert.test.ts (6 tests) 1ms
 ✓ tests/unit/owner-claim.test.ts (6 tests) 1ms
 ✓ tests/unit/csp-report.test.ts (4 tests) 1ms
 ✓ tests/unit/privacy-response-templates.test.ts (3 tests) 1ms
 ✓ tests/unit/checkout-navigation.test.ts (7 tests) 1ms
 ✓ tests/unit/screen-props.test.ts (4 tests) 2ms
 ✓ tests/unit/permissions.test.ts (5 tests) 1ms
 ✓ tests/unit/owner-governance.test.ts (7 tests) 1ms
 ✓ tests/unit/setup-wizard.test.ts (7 tests) 2ms
 ✓ tests/unit/session-revocation-form.test.tsx (1 test) 1ms
 ✓ tests/unit/catalog-import-token.test.ts (3 tests) 1ms
 ✓ tests/unit/migration-phase.test.ts (5 tests) 1ms
 ✓ tests/unit/e2e-db-target.test.ts (6 tests) 1ms
 ✓ tests/unit/contact-delivery-freeze.test.ts (5 tests) 1ms
 ✓ tests/unit/direct-database-url.test.ts (4 tests) 3ms
 ✓ tests/unit/db-client-options.test.ts (6 tests) 1ms
 ✓ tests/unit/deliverable-authorization.test.ts (4 tests) 1ms
 ✓ tests/unit/surfaces/setup-nav-badge.test.ts (5 tests) 1ms
 ✓ tests/unit/settings-form-labels.test.tsx (5 tests) 1ms
 ✓ tests/unit/store-policy.test.ts (6 tests) 4ms
 ✓ tests/unit/db-url-usage.test.ts (10 tests) 1ms
 ✓ tests/unit/privacy-business-days.test.ts (5 tests) 1ms
 ✓ tests/unit/privacy-deletion.test.ts (5 tests) 1ms
 ✓ tests/unit/cart-drawer-logic.test.ts (9 tests) 1ms
 ✓ tests/unit/jitsi.test.ts (3 tests) 1ms
 ✓ tests/unit/production-settings.test.ts (4 tests) 1ms
 ✓ tests/unit/legal-metadata.test.ts (2 tests) 1ms
 ✓ tests/unit/booking-slots.test.ts (2 tests) 1ms
 ✓ tests/unit/screen-registry.test.ts (4 tests) 1ms
 ✓ tests/unit/status-database-free-path.test.ts (4 tests) 1ms
 ✓ tests/unit/booking-0021-cutover.test.ts (2 tests) 1ms
 ✓ tests/unit/deploy-state.test.ts (4 tests) 1ms
 ✓ tests/unit/pagination-policy.test.ts (2 tests) 0ms
 ✓ tests/unit/catalog-variant-currency.test.ts (6 tests) 1ms
 ✓ tests/unit/booking-state-machine.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-migration-phase.test.ts (1 test) 1ms
 ✓ tests/unit/postgres-js-url.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-requests.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-retention-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/n1-contract-check.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-rectification.test.ts (2 tests) 1ms
 ✓ tests/unit/booking-errors.test.ts (3 tests) 1ms
 ✓ tests/unit/deploy-evidence.test.ts (4 tests) 1ms
 ✓ tests/unit/legal-disclaimer.test.ts (3 tests) 1ms
 ✓ tests/unit/drill-cli.test.ts (2 tests) 1ms
 ✓ tests/unit/booking-preference.test.ts (2 tests) 0ms
 ✓ tests/unit/storage.test.ts (1 test) 0ms
 ✓ tests/unit/jobs.test.ts (1 test) 0ms

 Test Files  171 passed (171)
      Tests  2208 passed (2208)
   Start at  00:50:21
   Duration  12.73s (transform 2.84s, setup 165ms, collect 5.21s, tests 5.53s, environment 4ms, prepare 198ms)

    Unit Tests passed
--> Running Gate 4: Integration Tests...

> commerce-starter@0.1.0 test:integration
> vitest run tests/integration


 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/legal-release.test.ts (7 tests) 8321ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > exits zero for demo drafts and one for the same live fixture, with a report  846ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > blocks missing MX fields, placeholders and unreviewed publications, then passes complete reviewed live data  995ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > returns BLOCK for unreachable DB or missing settings instead of inventing demo mode  821ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > release-audit writes the legal BLOCK section and exits nonzero; existing gates still execute  5523ms
 ✓ tests/integration/checkout-attempts.test.ts (65 tests) 7158ms
 ✓ tests/integration/checkout-consumption.test.ts (35 tests) 5006ms
 ✓ tests/integration/checkout-retirement.test.ts (15 tests) 2282ms
{"level":"warn","time":"2026-12-14T00:51:00.603Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-14T00:51:00.938Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-14T00:51:01.915Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
 ✓ tests/integration/legal-bootstrap.test.ts (4 tests) 2884ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > blocks the pending audit contract while recording the legal bootstrap deferral  1000ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > makes the mandatory post-migration gate decisive: missing settings BLOCK, seeded demo WARN, live drafts BLOCK, reviewed live PASS  1568ms
 ✓ tests/integration/product-image-cleanup.test.ts (9 tests) 2706ms
   ✓ refuses manual and auto rollback until the compatible worker has drained the image queue  1705ms
{"level":"warn","time":"2026-12-14T00:51:06.045Z","scope":"checkout","msg":"Checkout dispatch release failed; waiting for expiry"}
 ✓ tests/integration/checkout-dispatch.test.ts (15 tests) 1845ms
 ✓ tests/integration/cart-transports.test.ts (27 tests) 1920ms
 ✓ tests/integration/product-image-contract.test.ts (22 tests) 1549ms
 ✓ tests/integration/fresh-database.test.ts (6 tests) 1892ms
   ✓ fresh-database detection (release bootstrap) > accepts a pending contract migration in preflight only before the first migration  992ms
   ✓ fresh-database detection (release bootstrap) > defaults a pristine install with only the governance bootstrap row to MXN  365ms
   ✓ fresh-database detection (release bootstrap) > leaves a database with pre-existing settings unconfigured for owner reconciliation  349ms
 ✓ tests/integration/release-audit.test.ts (4 tests) 1620ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > env-contract exits 0 on a valid production env and 1 on a missing BLOCK var  498ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > security-smoke exits 1 on a seeded secret log and 0 on a clean tree  408ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > migration-safety fixture exits 1 without an allow-destructive comment and 0 with it  330ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > verification-debt exits 1 with an open row and 0 when empty  381ms
 ✓ tests/integration/storefront-facts.test.tsx (7 tests) 1459ms
 ✓ tests/integration/catalog-import-upload.test.ts (7 tests) 543ms
 ✓ tests/integration/booking-engine.test.ts (15 tests) 1500ms
   ✓ Booking Engine Integration > enforces active-slot overlap exclusion at the database under concurrent inserts  1023ms
 ✓ tests/integration/catalog-storefront.test.ts (34 tests) 1402ms
   ✓ #275 storefront eligibility > keeps a product discoverable across category removal before the contract and backfill  390ms
 ✓ tests/integration/locale-payment-urls.test.ts (6 tests) 1426ms
 ✓ tests/integration/checkout-shipping.test.ts (10 tests) 1065ms
 ✓ tests/integration/headless-api.test.ts (13 tests) 1135ms
 ✓ tests/integration/checkout-consent.test.ts (22 tests) 982ms
 ✓ tests/integration/catalog-titles.test.ts (6 tests) 429ms
 ✓ tests/integration/catalog-import.test.ts (22 tests) 324ms
 ✓ tests/integration/settings-configuration.test.ts (31 tests) 510ms
 ✓ tests/integration/cart.test.ts (11 tests) 572ms
stderr | tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > session browse moves from first 25 to remaining records
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/integration/admin-list-pagination.test.tsx (17 tests) 509ms
 ✓ tests/integration/payments-checkout.test.ts (12 tests) 514ms
 ✓ tests/integration/collaborator-query-count.test.ts (11 tests) 470ms
 ✓ tests/integration/legal-documents.test.ts (8 tests) 367ms
 ✓ tests/integration/rls-policy-enforcement.test.ts (44 tests) 445ms
 ✓ tests/integration/auth-mfa.test.ts (5 tests) 418ms
 ✓ tests/integration/session-revocation-race.test.ts (7 tests) 414ms
 ✓ tests/integration/rls-context.test.ts (7 tests) 378ms
 ✓ tests/integration/session-revocation.test.ts (9 tests) 437ms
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

 ✓ tests/integration/contact-inbox.test.ts (19 tests) 474ms
 ✓ tests/integration/audit-immutability.test.ts (4 tests) 452ms
 ✓ tests/integration/database-runtime-check.test.ts (2 tests) 361ms
 ✓ tests/integration/rls-context-bridge.test.ts (4 tests) 349ms
 ✓ tests/integration/seeded-users.test.ts (5 tests) 336ms
 ✓ tests/integration/auth.test.ts (6 tests) 336ms
 ✓ tests/integration/auth-session.test.ts (4 tests) 316ms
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

stdout | tests/integration/catalog.test.ts > Integration: Catalog Module
[db:seed] seeding demo prices in USD...
[db:seed] seeding initial users...

stdout | tests/integration/catalog.test.ts > Integration: Catalog Module
[db:seed] seeding categories...

stdout | tests/integration/catalog.test.ts > Integration: Catalog Module
[db:seed] seeding products & variants...

stdout | tests/integration/catalog.test.ts > Integration: Catalog Module
[db:seed] seeding inventory levels...

stdout | tests/integration/catalog.test.ts > Integration: Catalog Module
[db:seed] database seeded successfully

 ✓ tests/integration/catalog.test.ts (9 tests) 277ms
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

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding demo prices in USD...
[db:seed] seeding initial users...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding categories...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding products & variants...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding inventory levels...

stdout | tests/integration/booking-email.test.ts
[db:seed] database seeded successfully

 ✓ tests/integration/booking-email.test.ts (6 tests) 268ms
 ✓ tests/integration/account-deletion.test.ts (7 tests) 238ms
 ✓ tests/integration/category-api.test.ts (3 tests) 210ms
 ✓ tests/integration/legal-admin.test.ts (15 tests) 207ms
 ✓ tests/integration/contact-helpdesk.test.ts (7 tests) 134ms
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

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:seed] seeding demo prices in USD...
[db:seed] seeding initial users...

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:seed] seeding categories...

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:seed] seeding products & variants...

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:seed] seeding inventory levels...

stdout | tests/integration/inventory-stock-safety.test.ts > Integration: inventory stock safety (ISS-213a)
[db:seed] database seeded successfully

 ✓ tests/integration/inventory-stock-safety.test.ts (1 test) 169ms
{"level":"warn","time":"2026-12-14T00:51:35.851Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-FRESH-module_disabled-1797209495831-58a08e","reason":"disabled"}
{"level":"warn","time":"2026-12-14T00:51:35.858Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-FRESH-order_budget-1797209495831-58a08e","reason":"order_budget","limit":1,"used":0,"requested":2268,"dailyTokensUsed":"[redacted]"}
{"level":"warn","time":"2026-12-14T00:51:35.961Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-BUDGET-1797209495831-58a08e-1797209495831-58a08e","reason":"order_budget","limit":1,"used":0,"requested":281,"dailyTokensUsed":"[redacted]"}
{"level":"warn","time":"2026-12-14T00:51:35.967Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-ORDER_CAP-1797209495831-58a08e-1797209495831-58a08e","reason":"order_budget","limit":8000,"used":8000,"requested":2271,"dailyTokensUsed":"[redacted]"}
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts (9 tests) 170ms
 ✓ tests/integration/newsletter-lifecycle.test.ts (16 tests) 159ms
 ✓ tests/integration/checkout.test.ts (3 tests) 114ms
 ✓ tests/integration/product-customizations.test.ts (5 tests) 109ms
 ✓ tests/integration/admin-actions.test.ts (24 tests) 90ms
 ✓ tests/integration/privacy-retention.test.ts (4 tests) 98ms
 ✓ tests/integration/payments.test.ts (5 tests) 97ms
 ✓ tests/integration/rls-defense-prototype.test.ts (3 tests) 74ms
 ✓ tests/integration/newsletter.test.ts (8 tests) 59ms
 ✓ tests/integration/session-signing.test.ts (6 tests) 61ms
 ✓ tests/integration/privacy-rectification.test.ts (6 tests) 49ms
 ✓ tests/integration/admin-rbac.test.ts (1 test) 47ms
 ✓ tests/integration/dashboard-sprint0.test.ts (8 tests) 51ms
 ✓ tests/integration/categories.test.ts (4 tests) 33ms
 ✓ tests/integration/owner-governance.test.ts (6 tests) 33ms
 ✓ tests/integration/booking-preference.test.ts (4 tests) 44ms
 ✓ tests/integration/webhooks.test.ts (2 tests) 52ms
 ✓ tests/integration/deliverables.test.ts (1 test) 44ms
 ✓ tests/integration/privacy-requests.test.ts (7 tests) 37ms
{"level":"warn","time":"2026-12-14T00:51:37.875Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/ai-deliverables.test.ts (1 test) 31ms
 ✓ tests/integration/account-export.test.ts (4 tests) 58ms
{"level":"warn","time":"2026-12-14T00:51:38.042Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/worker-route.test.ts (1 test) 33ms
 ✓ tests/integration/email-verification.test.ts (7 tests) 36ms
 ✓ tests/integration/contact-rate-limit.test.ts (9 tests) 30ms
 ✓ tests/integration/storage.test.ts (2 tests) 31ms
 ✓ tests/integration/booking-reminders.test.ts (1 test) 23ms
 ✓ tests/integration/deliverable-download-security.test.ts (3 tests) 25ms
 ✓ tests/integration/collaborators.test.ts (2 tests) 27ms
 ✓ tests/integration/owner-bootstrap.test.ts (5 tests) 17ms
 ✓ tests/integration/checkout-identity.test.ts (3 tests) 9ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx (36 tests) 17ms
 ✓ tests/integration/inventory.test.ts (3 tests) 18ms
 ✓ tests/integration/conekta-webhook-secret.test.ts (2 tests) 10ms
 ✓ tests/integration/maintenance-mode.test.ts (8 tests) 13ms
 ✓ tests/integration/jobs.test.ts (2 tests) 14ms
 ✓ tests/integration/email.test.ts (1 test) 11ms
 ✓ tests/integration/booking-expiry.test.ts (1 test) 8ms
 ✓ tests/integration/post-payment-jobs.test.ts (1 test) 9ms
 ✓ tests/integration/db.test.ts (4 tests) 5ms
 ✓ tests/integration/admin-product.test.ts (1 test) 4ms

 Test Files  86 passed (86)
      Tests  824 passed (824)
   Start at  00:50:34
   Duration  63.88s (transform 2.78s, setup 118ms, collect 4.27s, tests 58.45s, environment 2ms, prepare 90ms)

    Integration Tests passed
--> Running Gate 5: Next.js App Router Build...

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 60ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 273ms
  Running TypeScript ...
  Finished TypeScript in 10.0s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 123ms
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
├ ƒ /[locale]/admin/categories
├ ƒ /[locale]/admin/categories/[id]/edit
├ ƒ /[locale]/admin/categories/new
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
├ ƒ /[locale]/admin/settings/currency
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
├ ƒ /api/v1/admin/categories
├ ƒ /api/v1/admin/categories/[id]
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

Running 230 tests using 1 worker

  ✓    1 [chromium] › tests/e2e/admin-arco.spec.ts:72:1 › records a rectification request and corrects an open order (2.4s)
  ✓    2 [chromium] › tests/e2e/admin-booking-preference.spec.ts:61:3 › per-user booking preference (ISS-216) › collaborator off hides My Sessions/My Calendar and the dashboard cards (3.2s)
  ✓    3 [chromium] › tests/e2e/admin-booking-preference.spec.ts:90:3 › per-user booking preference (ISS-216) › admin off hides only the personal surfaces, not admin Sessions or KPIs (2.2s)
  ✓    4 [chromium] › tests/e2e/admin-categories.spec.ts:17:3 › admin category management › creates, edits, searches, and deactivates an empty category (2.6s)
  ✓    5 [chromium] › tests/e2e/admin-categories.spec.ts:50:3 › admin category management › refuses to deactivate a category that still has products (1.9s)
  ✓    6 [chromium] › tests/e2e/admin-configuration.spec.ts:20:3 › Admin configuration E2E (ISS-182) › renders the three tiers and shows where each value comes from (1.1s)
  ✓    7 [chromium] › tests/e2e/admin-configuration.spec.ts:44:3 › Admin configuration E2E (ISS-182) › saves a budget change and applies it on the next request (2.1s)
  ✓    8 [chromium] › tests/e2e/admin-configuration.spec.ts:75:3 › Admin configuration E2E (ISS-182) › the module switch follows the stored value, not the environment (2.3s)
  ✓    9 [chromium] › tests/e2e/admin-configuration.spec.ts:111:3 › Admin configuration E2E (ISS-182) › rejects an out-of-range value and does not persist it (1.2s)
  ✓   10 [chromium] › tests/e2e/admin-configuration.spec.ts:123:3 › Admin configuration E2E (ISS-182) › the setup wizard surfaces the seeded configuration for review (1.7s)
  ✓   11 [chromium] › tests/e2e/admin-inventory.spec.ts:4:3 › Admin Backoffice Inventory Adjustment E2E › authenticates as admin, navigates to inventory, and updates stock level (1.1s)
  ✓   12 [chromium] › tests/e2e/admin-list-pagination.spec.ts:67:1 › products and orders page real filtered rows; a changed filter resets the page (2.6s)
  ✓   13 [chromium] › tests/e2e/admin-list-pagination.spec.ts:100:1 › pending list query streams the loading contract on page/filter navigation (2.0s)
[WebServer] ⨯ a [Error]: Failed query: select "bookings"."id", "bookings"."booking_number", "bookings"."order_id", "bookings"."order_item_id", "bookings"."cart_item_id", "bookings"."variant_id", "bookings"."user_id", "bookings"."customer_email", "bookings"."customer_name", "bookings"."collaborator_id", "bookings"."scheduled_start_at", "bookings"."scheduled_end_at", "bookings"."duration_minutes", "bookings"."status", "bookings"."meeting_provider", "bookings"."meeting_room_name", "bookings"."meeting_url", "bookings"."voice_only_url", "bookings"."customer_notes", "bookings"."collaborator_notes", "bookings"."cancelled_by", "bookings"."cancel_reason", "bookings"."rescheduled_from_id", "bookings"."reminder_24h_sent_at", "bookings"."reminder_1h_sent_at", "bookings"."created_at", "bookings"."updated_at", "users"."email" from "bookings" left join "users" on "bookings"."collaborator_id" = "users"."id" where "bookings"."collaborator_id" = $1 order by "bookings"."scheduled_start_at" desc, "bookings"."id" asc limit $2
[WebServer] params: not-a-uuid,26
[WebServer]     at ao.queryWithCache (/home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:33434)
[WebServer]     at process.processTicksAndRejections (node:internal/process/task_queues:103:5)
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:35967
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/src_app_[locale]_admin_sessions_18n_ljnc82w7w._.js:1:4920 {
[WebServer]   query: 'select "bookings"."id", "bookings"."booking_number", "bookings"."order_id", "bookings"."order_item_id", "bookings"."cart_item_id", "bookings"."variant_id", "bookings"."user_id", "bookings"."customer_email", "bookings"."customer_name", "bookings"."collaborator_id", "bookings"."scheduled_start_at", "bookings"."scheduled_end_at", "bookings"."duration_minutes", "bookings"."status", "bookings"."meeting_provider", "bookings"."meeting_room_name", "bookings"."meeting_url", "bookings"."voice_only_url", "bookings"."customer_notes", "bookings"."collaborator_notes", "bookings"."cancelled_by", "bookings"."cancel_reason", "bookings"."rescheduled_from_id", "bookings"."reminder_24h_sent_at", "bookings"."reminder_1h_sent_at", "bookings"."created_at", "bookings"."updated_at", "users"."email" from "bookings" left join "users" on "bookings"."collaborator_id" = "users"."id" where "bookings"."collaborator_id" = $1 order by "bookings"."scheduled_start_at" desc, "bookings"."id" asc limit $2',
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
[WebServer]   digest: '2638590167'
[WebServer] }
[WebServer] ⨯ a [Error]: Failed query: select "bookings"."id", "bookings"."booking_number", "bookings"."order_id", "bookings"."order_item_id", "bookings"."cart_item_id", "bookings"."variant_id", "bookings"."user_id", "bookings"."customer_email", "bookings"."customer_name", "bookings"."collaborator_id", "bookings"."scheduled_start_at", "bookings"."scheduled_end_at", "bookings"."duration_minutes", "bookings"."status", "bookings"."meeting_provider", "bookings"."meeting_room_name", "bookings"."meeting_url", "bookings"."voice_only_url", "bookings"."customer_notes", "bookings"."collaborator_notes", "bookings"."cancelled_by", "bookings"."cancel_reason", "bookings"."rescheduled_from_id", "bookings"."reminder_24h_sent_at", "bookings"."reminder_1h_sent_at", "bookings"."created_at", "bookings"."updated_at", "users"."email" from "bookings" left join "users" on "bookings"."collaborator_id" = "users"."id" where "bookings"."collaborator_id" = $1 order by "bookings"."scheduled_start_at" desc, "bookings"."id" asc limit $2
[WebServer] params: not-a-uuid,26
[WebServer]     at ao.queryWithCache (/home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:33434)
[WebServer]     at process.processTicksAndRejections (node:internal/process/task_queues:103:5)
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:35967
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/src_app_[locale]_admin_sessions_18n_ljnc82w7w._.js:1:4920 {
[WebServer]   query: 'select "bookings"."id", "bookings"."booking_number", "bookings"."order_id", "bookings"."order_item_id", "bookings"."cart_item_id", "bookings"."variant_id", "bookings"."user_id", "bookings"."customer_email", "bookings"."customer_name", "bookings"."collaborator_id", "bookings"."scheduled_start_at", "bookings"."scheduled_end_at", "bookings"."duration_minutes", "bookings"."status", "bookings"."meeting_provider", "bookings"."meeting_room_name", "bookings"."meeting_url", "bookings"."voice_only_url", "bookings"."customer_notes", "bookings"."collaborator_notes", "bookings"."cancelled_by", "bookings"."cancel_reason", "bookings"."rescheduled_from_id", "bookings"."reminder_24h_sent_at", "bookings"."reminder_1h_sent_at", "bookings"."created_at", "bookings"."updated_at", "users"."email" from "bookings" left join "users" on "bookings"."collaborator_id" = "users"."id" where "bookings"."collaborator_id" = $1 order by "bookings"."scheduled_start_at" desc, "bookings"."id" asc limit $2',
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
[WebServer]   digest: '2638590167'
[WebServer] }
  ✓   14 [chromium] › tests/e2e/admin-list-pagination.spec.ts:136:1 › query failure renders a recoverable list error, not empty or SQL details (1.4s)
  ✓   15 [chromium] › tests/e2e/admin-ops.spec.ts:21:3 › Admin ops screens E2E (ISS-117 P2/P3) › admin sees sessions, customers, jobs, deliverables, newsletter (3.1s)
  ✓   16 [chromium] › tests/e2e/admin-ops.spec.ts:74:3 › Admin ops screens E2E (ISS-117 P2/P3) › the LLM costs page redirects anonymous visitors to login (362ms)
  ✓   17 [chromium] › tests/e2e/admin-ops.spec.ts:79:3 › Admin ops screens E2E (ISS-117 P2/P3) › collaborators are denied every ops screen (2.4s)
  ✓   18 [chromium] › tests/e2e/admin-order-detail.spec.ts:63:3 › Admin order detail E2E › finds, views, fulfills, and cancels an order (1.4s)
  ✓   19 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:21:3 › admin product import storage fallback (GH-213b) › falls back to multipart when storage returns 503 for <= 4 MB files (2.1s)
  ✓   20 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:75:3 › admin product import storage fallback (GH-213b) › refuses multipart fallback and shows storage error for > 4 MB files (2.4s)
  ✓   21 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:122:3 › admin product import storage fallback (GH-213b) › falls back to multipart when object preview returns 503 for <= 4 MB files (1.9s)
  ✓   22 [chromium] › tests/e2e/admin-product-import.spec.ts:21:3 › admin product import (ISS-213) › previews and imports a CSV catalog (1.9s)
  ✓   23 [chromium] › tests/e2e/admin-product-import.spec.ts:93:3 › admin product import (ISS-213) › requires confirmation before deactivating an omitted variant (2.1s)
  ✓   24 [chromium] › tests/e2e/admin-product-import.spec.ts:167:3 › admin product import (ISS-213) › requires an explicit default category before importing a file without one (1.9s)
  ✓   25 [chromium] › tests/e2e/admin-product-prompts.spec.ts:17:3 › Admin product edit — Prompts tab E2E › renders 5 drafts and supports copy + download (1.3s)
  ✓   26 [chromium] › tests/e2e/admin-product-prompts.spec.ts:66:3 › Admin product edit — Prompts tab E2E › denies collaborators the product edit screens (872ms)
  ✓   27 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:23:3 › sessions filter follows the URL › clearing the filter also clears the select (1.3s)
  ✓   28 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:37:3 › sessions filter follows the URL › submitting after a clear does not resurrect the old filter (2.0s)
  ✓   29 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:28:3 › admin setup reminder (ISS-216) › the owner sees a labelled setup badge, not a bare dot (628ms)
  ✓   30 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:40:3 › admin setup reminder (ISS-216) › the setup badge never claims completion when setup is unfinished (638ms)
  ✓   31 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:47:3 › admin setup reminder (ISS-216) › keeps the original data-incomplete marker on the setup link (637ms)
  ✓   32 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:54:3 › admin setup reminder (ISS-216) › the setup link still navigates and stays owner-only (1.2s)
  ✓   33 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:62:3 › admin setup reminder (ISS-216) › a non-owner never sees the setup entry at all (1.0s)
  ✓   34 [chromium] › tests/e2e/admin-sidebar.spec.ts:27:3 › admin sidebar hierarchy (ISS-215) › admin sees the ordered groups and a live active state (1.5s)
  ✓   35 [chromium] › tests/e2e/admin-sidebar.spec.ts:53:3 › admin sidebar hierarchy (ISS-215) › active state follows client-side navigation (1.1s)
  ✓   36 [chromium] › tests/e2e/admin-sidebar.spec.ts:62:3 › admin sidebar hierarchy (ISS-215) › operations is collapsed unless one of its children is active (1.3s)
  ✓   37 [chromium] › tests/e2e/admin-sidebar.spec.ts:72:3 › admin sidebar hierarchy (ISS-215) › collaborator sees only overview, sales, and account (906ms)
  ✓   38 [chromium] › tests/e2e/admin-sidebar.spec.ts:84:3 › admin sidebar hierarchy (ISS-215) › owner sees the owner secondary group and the admin groups (929ms)
  ✓   39 [chromium] › tests/e2e/admin-sidebar.spec.ts:93:3 › admin sidebar hierarchy (ISS-215) › mobile rail keeps the same groups and test ids (958ms)
  ✓   40 [chromium] › tests/e2e/admin.spec.ts:5:3 › Admin Backoffice E2E › allows admin to log in and view inventory dashboard (724ms)
  ✓   41 [chromium] › tests/e2e/admin.spec.ts:17:3 › Admin Backoffice E2E › density control applies compact mode and persists it across reloads (1.1s)
  ✓   42 [chromium] › tests/e2e/auth.spec.ts:4:3 › Authentication E2E › allows customer to log in and redirects appropriately (941ms)
  ✓   43 [chromium] › tests/e2e/auth.spec.ts:16:3 › Authentication E2E › rejects unauthorized access to admin dashboard (630ms)
  ✓   44 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › minimal-mono light: interactive Card text and focus contrast on default and inverse surfaces (1.8s)
  ✓   45 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › minimal-mono dark: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   46 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › warm-editorial light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   47 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › warm-editorial dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   48 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › cyber-modern light: interactive Card text and focus contrast on default and inverse surfaces (1.7s)
  ✓   49 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › cyber-modern dark: interactive Card text and focus contrast on default and inverse surfaces (1.8s)
  ✓   50 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › atelier-sample light: interactive Card text and focus contrast on default and inverse surfaces (1.7s)
  ✓   51 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › atelier-sample dark: interactive Card text and focus contrast on default and inverse surfaces (1.7s)
  ✓   52 [chromium] › tests/e2e/catalog-pagination.spec.ts:89:3 › Catalog pagination (ISS-190) › splits the result set into 24 + 6 with no overlap (1.2s)
  ✓   53 [chromium] › tests/e2e/catalog-pagination.spec.ts:119:3 › Catalog pagination (ISS-190) › preserves the search and sort when paging (1.1s)
  ✓   54 [chromium] › tests/e2e/catalog-pagination.spec.ts:143:3 › Catalog pagination (ISS-190) › applying a filter resets to page 1 (1.4s)
  ✓   55 [chromium] › tests/e2e/catalog-pagination.spec.ts:158:3 › Catalog pagination (ISS-190) › shows an honest out-of-range state instead of a fake empty catalog (1.4s)
  ✓   56 [chromium] › tests/e2e/catalog-pagination.spec.ts:176:3 › Catalog pagination (ISS-190) › normalizes an invalid page value to page 1 (757ms)
  ✓   57 [chromium] › tests/e2e/catalog-pagination.spec.ts:184:3 › Catalog pagination (ISS-190) › keeps the two empty states distinct (837ms)
  ✓   58 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:24:3 › Catalog sale pricing & attribute facets (ISS-113) › shows a sale badge on the discounted seeded product card (766ms)
  ✓   59 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:36:3 › Catalog sale pricing & attribute facets (ISS-113) › shows no sale badge on a product without a compare-at price (616ms)
  ✓   60 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:45:3 › Catalog sale pricing & attribute facets (ISS-113) › filters the catalog by public attribute facets (1.4s)
  ✓   61 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:64:3 › Catalog sale pricing & attribute facets (ISS-113) › PDP renders the sale block and the attributes spec list (697ms)
  ✓   62 [chromium] › tests/e2e/checkout-consent.spec.ts:4:1 › checkout exposes separate consent controls and the API rejects missing consent (2.5s)
  ✓   63 [chromium] › tests/e2e/checkout-journey.spec.ts:5:3 › Checkout journey without a configured payment provider › keeps the buyer's cart when checkout is unavailable (2.6s)
  ✓   64 [chromium] › tests/e2e/checkout-payment-states.spec.ts:5:3 › Checkout payment states (ISS-105 client half) › renders payment_failed while checkout remains blocked without a provider (1.6s)
  ✘   65 [chromium] › tests/e2e/checkout-payment-states.spec.ts:18:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner (6.7s)
  ✘   66 [chromium] › tests/e2e/checkout-payment-states.spec.ts:18:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner (retry #1) (7.2s)
  ✓   67 [chromium] › tests/e2e/checkout-payment-states.spec.ts:28:3 › Checkout payment states (ISS-105 client half) › ignores payment params outside the allowlist (2.0s)
  ✓   68 [chromium] › tests/e2e/checkout-payment-states.spec.ts:36:3 › Checkout payment states (ISS-105 client half) › unconfigured checkout shows the unavailable state and preserves the cart (1.7s)
  ✓   69 [chromium] › tests/e2e/contact-admin.spec.ts:16:3 › Contact inbox (ISS-167) › submitting the contact form persists the enquiry and it reaches the admin inbox (3.0s)
  ✓   70 [chromium] › tests/e2e/contact-admin.spec.ts:74:3 › Contact inbox (ISS-167) › admin can note, reply, assign, tag, filter and export (6.9s)
  ✓   71 [chromium] › tests/e2e/contact-admin.spec.ts:165:3 › Contact inbox (ISS-167) › honeypot submissions are dropped silently and never stored (1.4s)
  ✓   72 [chromium] › tests/e2e/iss-202-forms.spec.ts:17:1 › registration retains required fields and password validation (418ms)
  ✓   73 [chromium] › tests/e2e/iss-202-forms.spec.ts:29:1 › setup remains owner-only and renders its disclaimer (1.4s)
  ✓   74 [chromium] › tests/e2e/iss-202-forms.spec.ts:41:1 › admin creates a product with extended fields (1.3s)
  ✓   75 [chromium] › tests/e2e/iss-202-forms.spec.ts:86:1 › admin create and edit reject blank titles and store trimmed Unicode (7.3s)
  ✓   76 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six en documents with explicit draft status and footer links (1.5s)
  ✓   77 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six es-MX documents with explicit draft status and footer links (1.6s)
  ✓   78 [chromium] › tests/e2e/legal-pages.spec.ts:42:3 › Public legal documents (LEG-AC-02–05/11) › preserves cookie preferences after moving the document to server rendering (488ms)
  ✓   79 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:29:3 › Newsletter unsubscribe (ISS-127) › GET shows a masked confirmation without mutating; POST is idempotent (1.0s)
  ✓   80 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:80:3 › Newsletter unsubscribe (ISS-127) › reports an address that was never subscribed as nothing to do (528ms)
  ✓   81 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:91:3 › Newsletter unsubscribe (ISS-127) › rejects a tampered token with its own explanation (367ms)
  ✓   82 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:103:3 › Newsletter unsubscribe (ISS-127) › explains an expired link instead of failing silently (352ms)
  ✓   83 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:119:3 › Newsletter unsubscribe (ISS-127) › is not indexable (111ms)
  ✓   84 [chromium] › tests/e2e/privacy-rights.spec.ts:22:3 › Privacy rights E2E › shows the email and deletion panels (813ms)
  ✓   85 [chromium] › tests/e2e/privacy-rights.spec.ts:28:3 › Privacy rights E2E › requests and cancels account deletion during the grace period (1.2s)
  ✓   86 [chromium] › tests/e2e/product-visibility-no-redeploy.spec.ts:32:3 › Admin-created products are visible without a redeploy › a product created in the admin appears on home, catalog page 1 and its PDP (2.2s)
  ✓   87 [chromium] › tests/e2e/seo-metadata.spec.ts:39:3 › SEO metadata, sitemap & robots (ISS-114) › serves /sitemap.xml with locale-prefixed product URLs and lastmod (108ms)
  ✓   88 [chromium] › tests/e2e/seo-metadata.spec.ts:54:3 › SEO metadata, sitemap & robots (ISS-114) › serves /robots.txt with the sensitive-route policy and sitemap reference (99ms)
  ✓   89 [chromium] › tests/e2e/seo-metadata.spec.ts:74:3 › SEO metadata, sitemap & robots (ISS-114) › marks the public API spec noindex without disallowing the crawl (114ms)
  ✓   90 [chromium] › tests/e2e/seo-metadata.spec.ts:82:3 › SEO metadata, sitemap & robots (ISS-114) › unknown and archived PDP slugs return 404 in both locales (211ms)
  ✓   91 [chromium] › tests/e2e/seo-metadata.spec.ts:91:3 › SEO metadata, sitemap & robots (ISS-114) › legal pages have document metadata and auth/cart are noindex (980ms)
  ✓   92 [chromium] › tests/e2e/seo-metadata.spec.ts:108:3 › SEO metadata, sitemap & robots (ISS-114) › PDP renders Product+Breadcrumb JSON-LD and OG/Twitter/canonical metadata (466ms)
  ✓   93 [chromium] › tests/e2e/seo-metadata.spec.ts:172:3 › SEO metadata, sitemap & robots (ISS-114) › catalog has one heading and ItemList in SSR and the settled DOM (514ms)
  ✓   94 [chromium] › tests/e2e/seo-metadata.spec.ts:188:3 › SEO metadata, sitemap & robots (ISS-114) › newsletter submit shows the success state (696ms)
[WebServer] {"level":"warn","time":"2026-12-14T00:54:27.913Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   95 [chromium] › tests/e2e/status-page.spec.ts:13:3 › Status page (ISS-164) › is public, reachable without a session, and names every component (379ms)
[WebServer] {"level":"warn","time":"2026-12-14T00:54:28.616Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   96 [chromium] › tests/e2e/status-page.spec.ts:33:3 › Status page (ISS-164) › is linked from the footer so it can be found without a URL (521ms)
[WebServer] {"level":"warn","time":"2026-12-14T00:54:29.109Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   97 [chromium] › tests/e2e/status-page.spec.ts:46:3 › Status page (ISS-164) › has a Spanish page and links it from the Spanish footer (582ms)
[WebServer] {"level":"warn","time":"2026-12-14T00:54:29.930Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   98 [chromium] › tests/e2e/status-page.spec.ts:60:3 › Status page (ISS-164) › renders for a signed-in visitor (818ms)
  ✓   99 [chromium] › tests/e2e/storefront.spec.ts:15:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders the localized home title in Spanish (414ms)
  ✓  100 [chromium] › tests/e2e/storefront.spec.ts:20:3 › Storefront Purchasing Journey & Cart Drawer E2E › accepts a custom home title but rejects a layout fallback or missing title (434ms)
  ✓  101 [chromium] › tests/e2e/storefront.spec.ts:38:3 › Storefront Purchasing Journey & Cart Drawer E2E › navigates landing page, views rich PDP, adds to cart (opening drawer), and visits cart (1.2s)
  ✓  102 [chromium] › tests/e2e/storefront.spec.ts:81:5 › Storefront Purchasing Journey & Cart Drawer E2E › closing the drawer during a recheck returns focus to Add to Cart (883ms)
  ✓  103 [chromium] › tests/e2e/storefront.spec.ts:81:5 › Storefront Purchasing Journey & Cart Drawer E2E › closing the drawer during a recheck keeps the shopper's new focus (907ms)
  ✓  104 [chromium] › tests/e2e/storefront.spec.ts:119:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders public institutional & legal pages and submits contact form (2.4s)
  ✓  105 [chromium] › tests/e2e/storefront.spec.ts:163:3 › Storefront Purchasing Journey & Cart Drawer E2E › shows the localized recovery link for an unknown storefront route (430ms)
  ✓  106 [chromium] › tests/e2e/streaming.spec.ts:5:3 › streamed-content assertion readiness › waits for a staged React segment to be removed (114ms)
  ✓  107 [chromium] › tests/e2e/streaming.spec.ts:15:3 › streamed-content assertion readiness › does not hide persistent duplicate headings or JSON-LD (307ms)
  ✓  108 [chromium] › tests/e2e/theme-fallback.spec.ts:4:3 › Theming fallback (no pack active) › renders the default hero, not a slot override (339ms)
[WebServer] {"level":"warn","time":"2026-12-14T00:54:38.577Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓  109 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (1.2s)
  -  110 [chromium] › tests/e2e/theme-override.spec.ts:162:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  -  111 [chromium] › tests/e2e/theme-override.spec.ts:225:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -  112 [chromium] › tests/e2e/theme-override.spec.ts:250:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back
  ✓  113 [chromium] › tests/e2e/theme-token-contract.spec.ts:46:3 › Generated theme token runtime contract › server cookies switch shell and controls across presets/modes and survive reload without style injection (926ms)
[WebServer] {"level":"warn","time":"2026-12-14T00:54:39.932Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓  114 [chromium] › tests/e2e/theme-token-contract.spec.ts:88:3 › Generated theme token runtime contract › unknown cookies fall back to the configured preset and valid mode defaults (388ms)
  ✓  115 [chromium] › tests/e2e/theme-token-contract.spec.ts:102:3 › Default storefront mode › no cookie ignores the dark OS preference and defaults to light (364ms)
  ✓  116 [chromium] › tests/e2e/theme-token-contract.spec.ts:111:3 › Default storefront mode › an explicit system mode still follows the dark OS preference (369ms)
  ✓  117 [chromium] › tests/e2e/admin-list-recovery.spec.ts:25:1 › missing admin detail records retain HTTP 404 before any fallback streams (1.8s)
  ✓  118 [chromium] › tests/e2e/admin-list-recovery.spec.ts:40:1 › existing detail records still render after the pre-stream lookup (1.5s)
  ✓  119 [chromium] › tests/e2e/admin-list-recovery.spec.ts:87:1 › retry re-runs the real server query and recovers after the database fault clears (895ms)
  ✓  120 [chromium] › tests/e2e/admin-list-recovery.spec.ts:125:1 › capability denials are HTTP redirects before list loading can stream (609ms)
  ✓  121 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:51:1 › two tabs submit only intentional edits and keep both changes on the same tier (2.2s)
  ✓  122 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:83:1 › a stale edit cannot overwrite another tab; reload before explicitly restoring defaults (2.8s)
  ✓  123 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:122:1 › a failed editor read never turns defaults into an editable baseline (1.1s)
  ✓  124 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:143:1 › an audit failure rolls back the value, preserves the draft and permits one retry (1.0s)
  ✓  125 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:167:1 › a session lost after load cannot save the draft (663ms)
  ✓  126 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:224:1 › a lost write acknowledgement asks the operator to reload instead of claiming success or rollback (1.0s)
  ✓  127 [chromium] › tests/e2e/legal-owner.spec.ts:58:1 › owner reviews, edits, withdraws and restores without silently republishing; shared legal DB stays untouched (8.5s)
  ✓  128 [chromium] › tests/e2e/legal-owner.spec.ts:174:3 › admin session cannot read either owner page or see owner navigation (1.5s)
  ✓  129 [chromium] › tests/e2e/legal-owner.spec.ts:174:3 › customer session cannot read either owner page or see owner navigation (813ms)
  ✓  130 [chromium] › tests/e2e/legal-owner.spec.ts:174:3 › collaborator session cannot read either owner page or see owner navigation (877ms)
  ✓  131 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:182:1 › a deferred cache failure after commit allows only an authorized refresh (2.1s)
  ✓  132 [chromium] › tests/e2e/helpers/cart-sync.ts:127:7 › server cart MXN › en: leaving status in the same layout loads the cart without a status read (1.3s)
  ✓  133 [chromium] › tests/e2e/helpers/cart-sync.ts:160:7 › server cart MXN › en: a successful drawer write clears the progressive cart refusal (1.7s)
  ✓  134 [chromium] › tests/e2e/helpers/cart-sync.ts:179:7 › server cart MXN › en: lost committed add, stale storage, reload, explicit repeat and server error (2.6s)
  ✓  135 [chromium] › tests/e2e/helpers/cart-sync.ts:240:7 › server cart MXN › en: accepted sibling edits cross both ways; stock refusal never promises shipping (13.5s)
  ✓  136 [chromium] › tests/e2e/helpers/cart-sync.ts:381:7 › server cart MXN › en: a late accepted increment cannot undo another tab's removal or target a replacement (3.9s)
  ✓  137 [chromium] › tests/e2e/helpers/cart-sync.ts:529:7 › server cart MXN › en: a failed recheck blocks edits, and stale retirement remains removable on both views (1.8s)
  ✓  138 [chromium] › tests/e2e/helpers/cart-sync.ts:581:7 › server cart MXN › en: cold tabs share one cookie and recheck shipping when a policy changes (2.2s)
  ✓  139 [chromium] › tests/e2e/helpers/cart-sync.ts:688:7 › server cart MXN › en: the drawer, page and checkout reject a mixed basket without totaling or relabeling it (1.3s)
  ✓  140 [chromium] › tests/e2e/helpers/cart-sync.ts:726:7 › server cart MXN › en: real picker releases a newly refused hold but not an accepted attachment with a lost reply (4.3s)
  ✓  141 [chromium] › tests/e2e/helpers/cart-sync.ts:127:7 › server cart MXN › es-MX: leaving status in the same layout loads the cart without a status read (908ms)
  ✓  142 [chromium] › tests/e2e/helpers/cart-sync.ts:160:7 › server cart MXN › es-MX: a successful drawer write clears the progressive cart refusal (932ms)
  ✓  143 [chromium] › tests/e2e/helpers/cart-sync.ts:179:7 › server cart MXN › es-MX: lost committed add, stale storage, reload, explicit repeat and server error (2.2s)
  ✓  144 [chromium] › tests/e2e/helpers/cart-sync.ts:240:7 › server cart MXN › es-MX: accepted sibling edits cross both ways; stock refusal never promises shipping (13.0s)
  ✓  145 [chromium] › tests/e2e/helpers/cart-sync.ts:381:7 › server cart MXN › es-MX: a late accepted increment cannot undo another tab's removal or target a replacement (3.9s)
  ✓  146 [chromium] › tests/e2e/helpers/cart-sync.ts:529:7 › server cart MXN › es-MX: a failed recheck blocks edits, and stale retirement remains removable on both views (1.9s)
  ✓  147 [chromium] › tests/e2e/helpers/cart-sync.ts:581:7 › server cart MXN › es-MX: cold tabs share one cookie and recheck shipping when a policy changes (2.0s)
  ✓  148 [chromium] › tests/e2e/helpers/cart-sync.ts:688:7 › server cart MXN › es-MX: the drawer, page and checkout reject a mixed basket without totaling or relabeling it (1.3s)
  ✓  149 [chromium] › tests/e2e/helpers/cart-sync.ts:726:7 › server cart MXN › es-MX: real picker releases a newly refused hold but not an accepted attachment with a lost reply (3.9s)
  ✓  150 [chromium] › tests/e2e/helpers/cart-sync.ts:127:7 › server cart USD › en: leaving status in the same layout loads the cart without a status read (1.1s)
  ✓  151 [chromium] › tests/e2e/helpers/cart-sync.ts:160:7 › server cart USD › en: a successful drawer write clears the progressive cart refusal (1.6s)
  ✓  152 [chromium] › tests/e2e/helpers/cart-sync.ts:179:7 › server cart USD › en: lost committed add, stale storage, reload, explicit repeat and server error (2.4s)
  ✓  153 [chromium] › tests/e2e/helpers/cart-sync.ts:240:7 › server cart USD › en: accepted sibling edits cross both ways; stock refusal never promises shipping (13.2s)
  ✓  154 [chromium] › tests/e2e/helpers/cart-sync.ts:381:7 › server cart USD › en: a late accepted increment cannot undo another tab's removal or target a replacement (4.5s)
  ✓  155 [chromium] › tests/e2e/helpers/cart-sync.ts:529:7 › server cart USD › en: a failed recheck blocks edits, and stale retirement remains removable on both views (1.9s)
  ✓  156 [chromium] › tests/e2e/helpers/cart-sync.ts:581:7 › server cart USD › en: cold tabs share one cookie and recheck shipping when a policy changes (2.2s)
  ✓  157 [chromium] › tests/e2e/helpers/cart-sync.ts:688:7 › server cart USD › en: the drawer, page and checkout reject a mixed basket without totaling or relabeling it (1.2s)
  ✓  158 [chromium] › tests/e2e/helpers/cart-sync.ts:726:7 › server cart USD › en: real picker releases a newly refused hold but not an accepted attachment with a lost reply (4.2s)
  ✓  159 [chromium] › tests/e2e/helpers/cart-sync.ts:127:7 › server cart USD › es-MX: leaving status in the same layout loads the cart without a status read (823ms)
  ✓  160 [chromium] › tests/e2e/helpers/cart-sync.ts:160:7 › server cart USD › es-MX: a successful drawer write clears the progressive cart refusal (903ms)
  ✓  161 [chromium] › tests/e2e/helpers/cart-sync.ts:179:7 › server cart USD › es-MX: lost committed add, stale storage, reload, explicit repeat and server error (2.3s)
  ✓  162 [chromium] › tests/e2e/helpers/cart-sync.ts:240:7 › server cart USD › es-MX: accepted sibling edits cross both ways; stock refusal never promises shipping (13.6s)
  ✓  163 [chromium] › tests/e2e/helpers/cart-sync.ts:381:7 › server cart USD › es-MX: a late accepted increment cannot undo another tab's removal or target a replacement (4.3s)
  ✓  164 [chromium] › tests/e2e/helpers/cart-sync.ts:529:7 › server cart USD › es-MX: a failed recheck blocks edits, and stale retirement remains removable on both views (2.0s)
  ✓  165 [chromium] › tests/e2e/helpers/cart-sync.ts:581:7 › server cart USD › es-MX: cold tabs share one cookie and recheck shipping when a policy changes (2.4s)
  ✓  166 [chromium] › tests/e2e/helpers/cart-sync.ts:688:7 › server cart USD › es-MX: the drawer, page and checkout reject a mixed basket without totaling or relabeling it (1.3s)
  ✓  167 [chromium] › tests/e2e/helpers/cart-sync.ts:726:7 › server cart USD › es-MX: real picker releases a newly refused hold but not an accepted attachment with a lost reply (4.2s)
  ✓  168 [chromium] › tests/e2e/catalog-promotions.spec.ts:78:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (2.0s)
  ✓  169 [chromium] › tests/e2e/catalog-promotions.spec.ts:127:3 › en: follow books-only and matching category links through deactivation and deletion (6.5s)
  ✓  170 [chromium] › tests/e2e/catalog-promotions.spec.ts:201:3 › en: home and footer reach a named result past a page of legacy blanks (1.5s)
  ✓  171 [chromium] › tests/e2e/catalog-promotions.spec.ts:246:3 › en: #275 display variant, real stock and display-only fallback (4.8s)
  ✓  172 [chromium] › tests/e2e/catalog-promotions.spec.ts:78:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.5s)
  ✓  173 [chromium] › tests/e2e/catalog-promotions.spec.ts:127:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.4s)
  ✓  174 [chromium] › tests/e2e/catalog-promotions.spec.ts:201:3 › es-MX: home and footer reach a named result past a page of legacy blanks (1.5s)
  ✓  175 [chromium] › tests/e2e/catalog-promotions.spec.ts:246:3 › es-MX: #275 display variant, real stock and display-only fallback (4.6s)
  ✓  176 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › en: guest confirmation refreshes the later basket; a URL alone never grants access (4.8s)
  ✓  177 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › en: account confirmation refreshes the later basket; a URL alone never grants access (3.6s)
  ✓  178 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › es-MX: guest confirmation refreshes the later basket; a URL alone never grants access (4.0s)
  ✓  179 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › es-MX: account confirmation refreshes the later basket; a URL alone never grants access (3.6s)
  ✓  180 [chromium] › tests/e2e/checkout-country.spec.ts:25:3 › en: correct an invalid country inline and place exactly one order (2.5s)
  ✓  181 [chromium] › tests/e2e/checkout-country.spec.ts:25:3 › es-MX: correct an invalid country inline and place exactly one order (2.6s)
  ✓  182 [chromium] › tests/e2e/checkout-retirement.spec.ts:25:3 › en: retire a variant after opening checkout, remove it and order only the other line (1.8s)
  ✓  183 [chromium] › tests/e2e/checkout-retirement.spec.ts:25:3 › es-MX: retire a variant after opening checkout, remove it and order only the other line (2.0s)
  ✓  184 [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › en: announce an unknown session result, then recover the same order (4.8s)
  ✓  185 [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › es-MX: announce an unknown session result, then recover the same order (4.0s)
  ✓  186 [chromium] › tests/e2e/legal-outage.spec.ts:7:1 › cold-start legal settings failure keeps statutory disclosure visible instead of assuming MX is off (948ms)
  ✓  187 [chromium] › tests/e2e/locale-profiles.spec.ts:83:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.6s)
  ✓  188 [chromium] › tests/e2e/locale-profiles.spec.ts:247:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (356ms)
  ✓  189 [chromium] › tests/e2e/locale-profiles.spec.ts:363:5 › en prefixed › keeps admin and account authorization on canonical URLs (2.8s)
  ✓  190 [chromium] › tests/e2e/locale-profiles.spec.ts:455:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓  191 [chromium] › tests/e2e/locale-profiles.spec.ts:83:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (3.9s)
  ✓  192 [chromium] › tests/e2e/locale-profiles.spec.ts:247:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (336ms)
  ✓  193 [chromium] › tests/e2e/locale-profiles.spec.ts:363:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (2.5s)
  ✓  194 [chromium] › tests/e2e/locale-profiles.spec.ts:455:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.0s)
  ✓  195 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › en contact: reading privacy is not consent; server rejects a missing checkbox (2.5s)
  ✓  196 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › en newsletter: reading privacy is not consent; server rejects a missing checkbox (2.1s)
  ✓  197 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › es-MX contact: reading privacy is not consent; server rejects a missing checkbox (2.0s)
  ✓  198 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › es-MX newsletter: reading privacy is not consent; server rejects a missing checkbox (2.0s)
  ✓  199 [chromium] › tests/e2e/product-image-identity.spec.ts:99:1 › a mixed-case upload has one stable URL in the editor, product metadata and JSON-LD (1.8s)
  ✓  200 [chromium] › tests/e2e/product-image-identity.spec.ts:153:3 › en editor distinguishes rollback from committed detach needing cleanup (1.1s)
  ✓  201 [chromium] › tests/e2e/product-image-identity.spec.ts:153:3 › es-MX editor distinguishes rollback from committed detach needing cleanup (1.0s)
  ✓  202 [chromium] › tests/e2e/product-image-identity.spec.ts:217:1 › await a detach receipt once; do not infer success from an unrelated 200 page (956ms)
  ✓  203 [chromium] › tests/e2e/product-media.spec.ts:68:3 › 375px: 4:3 product media and unclipped badges with initials and images (2.5s)
  ✓  204 [chromium] › tests/e2e/product-media.spec.ts:68:3 › 1440px: 4:3 product media and unclipped badges with initials and images (2.4s)
  ✓  205 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: disabled › en: shoppers and crawlers see the same facts (2.9s)
  ✓  206 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: disabled › es-MX: shoppers and crawlers see the same facts (2.5s)
  ✓  207 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: configured demo draft › en: shoppers and crawlers see the same facts (2.9s)
  ✓  208 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: configured demo draft › es-MX: shoppers and crawlers see the same facts (2.4s)
  ✓  209 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: reviewed › en: shoppers and crawlers see the same facts (4.2s)
  ✓  210 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: reviewed › en: USD shipping, drawer progress and checkout capability (3.8s)
  ✓  211 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: reviewed › en: USD free shipping needs no minimum; missing policy hides all quotes (1.3s)
  ✓  212 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: reviewed › es-MX: shoppers and crawlers see the same facts (3.5s)
  ✓  213 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: reviewed › es-MX: USD shipping, drawer progress and checkout capability (3.5s)
  ✓  214 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: reviewed › es-MX: USD free shipping needs no minimum; missing policy hides all quotes (1.4s)
  ✓  215 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: unknown › en: shoppers and crawlers see the same facts (3.1s)
  ✓  216 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: unknown › es-MX: shoppers and crawlers see the same facts (2.3s)
  ✓  217 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta MXN › en: shoppers and crawlers see the same facts (4.5s)
  ✓  218 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta MXN › en: MXN shipping, drawer progress and checkout capability (4.2s)
  ✓  219 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta MXN › en: MXN free shipping needs no minimum; missing policy hides all quotes (1.6s)
  ✓  220 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta MXN › es-MX: shoppers and crawlers see the same facts (3.2s)
  ✓  221 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta MXN › es-MX: MXN shipping, drawer progress and checkout capability (3.9s)
  ✓  222 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta MXN › es-MX: MXN free shipping needs no minimum; missing policy hides all quotes (1.2s)
  ✓  223 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta USD unsupported › en: shoppers and crawlers see the same facts (4.2s)
  ✓  224 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta USD unsupported › en: USD shipping, drawer progress and checkout capability (3.5s)
  ✓  225 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta USD unsupported › en: USD free shipping needs no minimum; missing policy hides all quotes (1.9s)
  ✓  226 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta USD unsupported › es-MX: shoppers and crawlers see the same facts (3.3s)
  ✓  227 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta USD unsupported › es-MX: USD shipping, drawer progress and checkout capability (3.3s)
  ✓  228 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta USD unsupported › es-MX: USD free shipping needs no minimum; missing policy hides all quotes (1.3s)
  ✓  229 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (157ms)
  ✓  230 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (1.4s)
  ✓  231 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (569ms)


  1) [chromium] › tests/e2e/checkout-payment-states.spec.ts:18:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner

    Error: expect(locator).toContainText(expected) failed

    Locator: getByTestId('payment-error')
    Expected substring: "confirm the payment yet"
    Received string:    "We couldn’t confirm payment. Check your order status before retrying with the original cart."
    Timeout: 5000ms

    Call log:
      - Expect "toContainText" getByTestId('payment-error') with timeout 5000ms
      - waiting for getByTestId('payment-error')
        14 × locator resolved to <div role="alert" data-slot="alert" data-tone="warning" data-state="default" aria-live="assertive" data-testid="payment-error" data-code="payment_pending" class="flex gap-inline rounded-card border-control p-card text-sm border-status-warning-border bg-status-warning-bg text-status-warning-fg">…</div>
           - unexpected value "We couldn’t confirm payment. Check your order status before retrying with the original cart."


      23 |     await expect(banner).toBeVisible();
      24 |     await expect(banner).toHaveAttribute("data-code", "payment_pending");
    > 25 |     await expect(banner).toContainText("confirm the payment yet");
         |                          ^
      26 |   });
      27 |
      28 |   test("ignores payment params outside the allowlist", async ({ page }) => {
        at /home/user/com/tests/e2e/checkout-payment-states.spec.ts:25:26

    attachment #1: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/checkout-payment-states-Ch-acd47-ated-payment-pending-banner-chromium/test-failed-1.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/checkout-payment-states-Ch-acd47-ated-payment-pending-banner-chromium/error-context.md

    Retry #1 ───────────────────────────────────────────────────────────────────────────────────────

    Error: expect(locator).toContainText(expected) failed

    Locator: getByTestId('payment-error')
    Expected substring: "confirm the payment yet"
    Received string:    "We couldn’t confirm payment. Check your order status before retrying with the original cart."
    Timeout: 5000ms

    Call log:
      - Expect "toContainText" getByTestId('payment-error') with timeout 5000ms
      - waiting for getByTestId('payment-error')
        14 × locator resolved to <div role="alert" data-slot="alert" data-tone="warning" data-state="default" aria-live="assertive" data-testid="payment-error" data-code="payment_pending" class="flex gap-inline rounded-card border-control p-card text-sm border-status-warning-border bg-status-warning-bg text-status-warning-fg">…</div>
           - unexpected value "We couldn’t confirm payment. Check your order status before retrying with the original cart."


      23 |     await expect(banner).toBeVisible();
      24 |     await expect(banner).toHaveAttribute("data-code", "payment_pending");
    > 25 |     await expect(banner).toContainText("confirm the payment yet");
         |                          ^
      26 |   });
      27 |
      28 |   test("ignores payment params outside the allowlist", async ({ page }) => {
        at /home/user/com/tests/e2e/checkout-payment-states.spec.ts:25:26

    attachment #1: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/checkout-payment-states-Ch-acd47-ated-payment-pending-banner-chromium-retry1/test-failed-1.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/checkout-payment-states-Ch-acd47-ated-payment-pending-banner-chromium-retry1/error-context.md

    attachment #3: trace (application/zip) ─────────────────────────────────────────────────────────
    test-results/checkout-payment-states-Ch-acd47-ated-payment-pending-banner-chromium-retry1/trace.zip
    Usage:

        npx playwright show-trace test-results/checkout-payment-states-Ch-acd47-ated-payment-pending-banner-chromium-retry1/trace.zip

    ────────────────────────────────────────────────────────────────────────────────────────────────

  1 failed
    [chromium] › tests/e2e/checkout-payment-states.spec.ts:18:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner
  3 skipped
  226 passed (9.2m)
Gate 6: End-to-End Browser Journeys — FAIL (exit 1)
```

### Command 3

- **command**: `set -e; cmp reports/FINAL_RELEASE_REPORT.md reports/latest.md; sha256sum reports/FINAL_RELEASE_REPORT.md reports/latest.md; cat reports/FINAL_RELEASE_REPORT.md`
- **date**: 2026-12-14T01:01:02.260Z
- **exit**: 0

```text
cf2de7f584d933cf76726d5635406ad6f54b2f7f00040cab31668d7508568b90  reports/FINAL_RELEASE_REPORT.md
cf2de7f584d933cf76726d5635406ad6f54b2f7f00040cab31668d7508568b90  reports/latest.md
# Milestone Release & Verification Report

Started: 2026-12-14 00:50:02 UTC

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
| 6. End-to-End Browser Journeys | E2E | `npx playwright test` | FAIL (exit 1) |
```

### Command 4

- **command**: `node "$CHECK_HEALTH"`
- **date**: 2026-12-14T01:01:02.953Z
- **exit**: 0

```text
Local owned PostgreSQL on 55483, version 16.16 migrations 31 disposable db count 0
Valid 0030: nullable checkout order claim FK, on delete set null.
Valid 0029: orders (assigned_to_user_id, created_at, id).
8026/api/v1/info 200
9002/minio/health/live 200
SMTP 1026: 220 greeting; capture only, no submission
Test port available: 3000
Test port available: 3100
Chromium 158.0.8127.0 video disabled for sandbox: true
```
