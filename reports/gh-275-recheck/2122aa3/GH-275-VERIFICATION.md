# command: git write-tree && git rev-parse HEAD origin/main && node -v && npm -v && cat "$PRECHECK" && set -eo pipefail; npm run verify 2>&1 | tee "$VERIFY_TRANSCRIPT" && set -e; cmp reports/FINAL_RELEASE_REPORT.md reports/latest.md; sha256sum reports/FINAL_RELEASE_REPORT.md reports/latest.md; cat reports/FINAL_RELEASE_REPORT.md && node "$CHECK_HEALTH"
# revision: b508372 (+31 dirty)
# runner: sandbox
# date: 2026-12-13T22:35:04.736Z
# exit: 0

# GH-275 — VERIFICATION

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git write-tree && git rev-parse HEAD origin/main && node -v && npm -v && cat "$PRECHECK"`
- **date**: 2026-12-13T22:35:04.736Z
- **exit**: 0

```text
2e6e88ce5acc4d3ef32bc9e234ca8a3c65509bf1
b508372e3f4f6fd1bdca252fd09c6d7e844d96a3
fd4cc07180067f73b2da8fb977b2bc8f2c7009f3
v22.22.3
10.9.8
Local owned PostgreSQL on 55483, version 16.16 migrations 30 disposable db count 0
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
- **date**: 2026-12-13T22:49:48.548Z
- **exit**: 0

```text

> commerce-starter@0.1.0 verify
> bash scripts/verify.sh

Commerce Starter verification — 2026-12-13 22:35:04 UTC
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

 ✓ tests/unit/iss-156-access-inventory.test.ts (5 tests) 1175ms
   ✓ ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class  1147ms
 ✓ tests/unit/email.test.ts (9 tests) 603ms
   ✓ Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport  490ms
 ✓ tests/unit/register-role-guard.test.ts (9 tests) 122ms
stderr | tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > checks the returned marker es-MX:never before promotion and persists the verified candidate
[release:vercel] autoAssignCustomDomains is enabled; verify Vercel production-branch auto-deploy behavior before the next production push. This workflow does not change the project setting.

 ✓ tests/unit/storefront-smoke.test.ts (65 tests) 370ms
 ✓ tests/unit/verify.test.ts (14 tests) 340ms
 ✓ tests/unit/locale-profiles.test.ts (25 tests) 309ms
 ✓ tests/unit/design-tokens.test.ts (276 tests) 246ms
 ✓ tests/unit/deliverable-download-boundaries.test.ts (4 tests) 190ms
 ✓ tests/unit/other-boundary-security.test.ts (4 tests) 156ms
 ✓ tests/unit/email-sender.test.ts (29 tests) 19ms
 ✓ tests/unit/settings-audit.test.ts (9 tests) 100ms
stderr | tests/unit/admin-list-pagination.test.tsx > admin list routes execute SQL windows (real Drizzle query builder) > sessions requests 25 rows + lookahead, with offset and deterministic order
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/unit/admin-list-pagination.test.tsx (48 tests) 95ms
 ✓ tests/unit/newsletter-welcome-fail-closed.test.ts (4 tests) 34ms
 ✓ tests/unit/surfaces/admin-contract.test.tsx (65 tests) 79ms
 ✓ tests/unit/email-scope-guards.test.ts (6 tests) 68ms
 ✓ tests/unit/storefront-facts.test.tsx (9 tests) 34ms
 ✓ tests/unit/i18n.test.ts (4 tests) 58ms
 ✓ tests/unit/ready-db-probe.test.ts (7 tests) 59ms
 ✓ tests/unit/catalog-import-parser.test.ts (14 tests) 60ms
 ✓ tests/unit/role-source-static.test.ts (6 tests) 56ms
 ✓ tests/unit/component-catalog.test.ts (9 tests) 40ms
 ✓ tests/unit/pdp-split.test.tsx (11 tests) 33ms
 ✓ tests/unit/llm-config.test.ts (22 tests) 49ms
 ✓ tests/unit/surfaces/palette-gate.test.ts (18 tests) 39ms
 ✓ tests/unit/legal-compliance.test.tsx (30 tests) 35ms
 ✓ tests/unit/settings-registry.test.ts (16 tests) 38ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx (8 tests) 29ms
 ✓ tests/unit/storefront-slot-usage.test.ts (14 tests) 25ms
 ✓ tests/unit/payments-outbound.test.ts (43 tests) 15ms
 ✓ tests/unit/empty-states/states.test.tsx (40 tests) 31ms
 ✓ tests/unit/platform-status.test.ts (11 tests) 23ms
 ✓ tests/unit/legal-review.test.tsx (9 tests) 10ms
 ✓ tests/unit/availability-time.test.ts (15 tests) 17ms
 ✓ tests/unit/components/form-controls.test.tsx (52 tests) 20ms
 ✓ tests/unit/release-audit-checks.test.ts (41 tests) 16ms
 ✓ tests/unit/ready-llm-config.test.ts (5 tests) 18ms
 ✓ tests/unit/components/display.test.tsx (43 tests) 14ms
 ✓ tests/unit/compliance-readiness.test.ts (25 tests) 11ms
stderr | tests/unit/components/button.test.tsx > Button > forwards rest props and refs to the native button
A button can only specify a formAction along with type="submit" or no type.

 ✓ tests/unit/components/button.test.tsx (33 tests) 23ms
 ✓ tests/unit/compliance-rendering.test.tsx (5 tests) 9ms
 ✓ tests/unit/push-env.test.ts (42 tests) 21ms
 ✓ tests/unit/deploy-vercel.test.ts (34 tests) 15ms
 ✓ tests/unit/components/atom-contract.test.ts (16 tests) 14ms
{"level":"warn","time":"2026-12-13T22:35:36.985Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"LLM endpoint returned HTTP 500"}
{"level":"warn","time":"2026-12-13T22:35:36.986Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T22:35:36.987Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T22:35:36.988Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider refused: cleartext_credential"}
{"level":"warn","time":"2026-12-13T22:35:36.989Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/unit/ai-deliverables-adapter-costs.test.ts (9 tests) 12ms
 ✓ tests/unit/components/structure.test.tsx (19 tests) 8ms
 ✓ tests/unit/empty-states/image-upload.test.ts (33 tests) 12ms
 ✓ tests/unit/product-create-page.test.ts (6 tests) 12ms
 ✓ tests/unit/product-create-action.test.ts (19 tests) 13ms
 ✓ tests/unit/csp-middleware.test.ts (9 tests) 13ms
 ✓ tests/unit/storage-presign.test.ts (3 tests) 9ms
 ✓ tests/unit/ai-deliverables-handler.test.ts (4 tests) 8ms
 ✓ tests/unit/surfaces/admin-nav.test.tsx (7 tests) 11ms
 ✓ tests/unit/backup-security.test.ts (5 tests) 9ms
 ✓ tests/unit/openapi-spec.test.ts (17 tests) 7ms
 ✓ tests/unit/deploy-iss159.test.ts (22 tests) 8ms
 ✓ tests/unit/commerce-screen-defaults.test.tsx (19 tests) 8ms
 ✓ tests/unit/booking-action-error-security.test.ts (1 test) 8ms
 ✓ tests/unit/ai-deliverables.test.ts (3 tests) 7ms
 ✓ tests/unit/contact-newsletter-actions.test.ts (5 tests) 10ms
 ✓ tests/unit/headless-cors.test.ts (9 tests) 7ms
 ✓ tests/unit/theme-activation.test.ts (9 tests) 7ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts (9 tests) 7ms
 ✓ tests/unit/compliance-registry.test.ts (14 tests) 8ms
 ✓ tests/unit/checkout-country.test.ts (30 tests) 6ms
 ✓ tests/unit/zod4-compat.test.ts (5 tests) 6ms
 ✓ tests/unit/rls-migration-safety.test.ts (8 tests) 6ms
 ✓ tests/unit/seo.test.ts (20 tests) 6ms
 ✓ tests/unit/email-provider.test.ts (22 tests) 5ms
 ✓ tests/unit/incident-drill.test.ts (14 tests) 4ms
 ✓ tests/unit/marketing-prompts.test.ts (10 tests) 6ms
 ✓ tests/unit/email-templates.test.ts (12 tests) 4ms
 ✓ tests/unit/ai-deliverables-cost-controls.test.ts (23 tests) 4ms
 ✓ tests/unit/evidence-hygiene.test.ts (11 tests) 6ms
 ✓ tests/unit/theming.test.ts (4 tests) 5ms
 ✓ tests/unit/unsubscribe-token.test.ts (19 tests) 5ms
 ✓ tests/unit/pg-error-unwrap.test.ts (7 tests) 4ms
 ✓ tests/unit/logger.test.ts (3 tests) 5ms
 ✓ tests/unit/catalog-browse-filters.test.ts (23 tests) 6ms
 ✓ tests/unit/no-pii-logs.test.ts (7 tests) 5ms
 ✓ tests/unit/categories.test.ts (10 tests) 5ms
 ✓ tests/unit/compliance-source-static.test.ts (9 tests) 7ms
 ✓ tests/unit/newsletter-csv.test.ts (9 tests) 6ms
 ✓ tests/unit/store-currency.test.ts (4 tests) 2ms
 ✓ tests/unit/local-provider.test.ts (53 tests) 5ms
 ✓ tests/unit/order-proof.test.ts (12 tests) 3ms
 ✓ tests/unit/rate-limit-buckets.test.ts (11 tests) 3ms
 ✓ tests/unit/cart-quantity-action.test.ts (6 tests) 6ms
 ✓ tests/unit/catalog-import-object-key.test.ts (5 tests) 3ms
 ✓ tests/unit/settings-values.test.ts (13 tests) 3ms
 ✓ tests/unit/bucket-cors.test.ts (10 tests) 3ms
 ✓ tests/unit/smoke.test.ts (21 tests) 10ms
 ✓ tests/unit/rejection-limiter.test.ts (3 tests) 3ms
 ✓ tests/unit/product-customizations.test.ts (10 tests) 3ms
 ✓ tests/unit/migration-safety.test.ts (15 tests) 3ms
 ✓ tests/unit/env-template-docs.test.ts (12 tests) 4ms
 ✓ tests/unit/deploy-preflight.test.ts (18 tests) 3ms
 ✓ tests/unit/payments.test.ts (11 tests) 3ms
 ✓ tests/unit/session-token.test.ts (10 tests) 3ms
 ✓ tests/unit/contact-inbox.test.ts (11 tests) 3ms
 ✓ tests/unit/theme-pack.test.ts (3 tests) 3ms
 ✓ tests/unit/email-transport.test.ts (10 tests) 7ms
 ✓ tests/unit/deploy-contract-evidence.test.ts (7 tests) 2ms
 ✓ tests/unit/deploy-rollback-policy.test.ts (12 tests) 4ms
 ✓ tests/unit/design-system-gate.test.ts (6 tests) 3ms
 ✓ tests/unit/csp.test.ts (8 tests) 2ms
 ✓ tests/unit/privacy-export.test.ts (4 tests) 2ms
 ✓ tests/unit/api-error-security.test.ts (6 tests) 2ms
 ✓ tests/unit/checkout-navigation.test.ts (7 tests) 1ms
 ✓ tests/unit/migrate-contract-guard.test.ts (3 tests) 2ms
 ✓ tests/unit/session-list-query.test.ts (3 tests) 2ms
 ✓ tests/unit/totp.test.ts (4 tests) 2ms
 ✓ tests/unit/pricing.test.ts (7 tests) 2ms
 ✓ tests/unit/components/cn.test.ts (8 tests) 4ms
 ✓ tests/unit/contact-reconcile-args.test.ts (8 tests) 2ms
 ✓ tests/unit/db-urls.test.ts (11 tests) 3ms
 ✓ tests/unit/i18n-scanner.test.ts (6 tests) 3ms
 ✓ tests/unit/production-guard.test.ts (7 tests) 2ms
 ✓ tests/unit/order-proof-env-guard.test.ts (6 tests) 2ms
 ✓ tests/unit/availability-windows.test.ts (10 tests) 2ms
 ✓ tests/unit/worker-route.test.ts (3 tests) 2ms
 ✓ tests/unit/cart-storage.test.ts (4 tests) 2ms
 ✓ tests/unit/order-authorization.test.ts (14 tests) 2ms
 ✓ tests/unit/privacy-response-templates.test.ts (3 tests) 1ms
 ✓ tests/unit/release-verification-bound.test.ts (6 tests) 1ms
 ✓ tests/unit/screen-props.test.ts (4 tests) 2ms
 ✓ tests/unit/deploy-ci-assert.test.ts (6 tests) 2ms
 ✓ tests/unit/owner-claim.test.ts (6 tests) 1ms
 ✓ tests/unit/csp-report.test.ts (4 tests) 1ms
 ✓ tests/unit/permissions.test.ts (5 tests) 1ms
 ✓ tests/unit/catalog-import-token.test.ts (3 tests) 1ms
 ✓ tests/unit/session-revocation-form.test.tsx (1 test) 1ms
 ✓ tests/unit/store-policy.test.ts (6 tests) 1ms
 ✓ tests/unit/setup-wizard.test.ts (7 tests) 1ms
 ✓ tests/unit/owner-governance.test.ts (7 tests) 1ms
 ✓ tests/unit/e2e-db-target.test.ts (6 tests) 1ms
 ✓ tests/unit/direct-database-url.test.ts (4 tests) 1ms
 ✓ tests/unit/contact-delivery-freeze.test.ts (5 tests) 1ms
 ✓ tests/unit/migration-phase.test.ts (5 tests) 1ms
 ✓ tests/unit/db-url-usage.test.ts (10 tests) 1ms
 ✓ tests/unit/db-client-options.test.ts (6 tests) 1ms
 ✓ tests/unit/deliverable-authorization.test.ts (4 tests) 1ms
 ✓ tests/unit/checkout-identity-source.test.ts (6 tests) 1ms
 ✓ tests/unit/cart-drawer-logic.test.ts (9 tests) 1ms
 ✓ tests/unit/privacy-deletion.test.ts (5 tests) 1ms
 ✓ tests/unit/settings-form-labels.test.tsx (5 tests) 1ms
 ✓ tests/unit/privacy-business-days.test.ts (5 tests) 2ms
 ✓ tests/unit/booking-0021-cutover.test.ts (2 tests) 1ms
 ✓ tests/unit/booking-slots.test.ts (2 tests) 1ms
 ✓ tests/unit/status-database-free-path.test.ts (4 tests) 1ms
 ✓ tests/unit/jitsi.test.ts (3 tests) 1ms
 ✓ tests/unit/deploy-state.test.ts (4 tests) 1ms
 ✓ tests/unit/postgres-js-url.test.ts (3 tests) 0ms
 ✓ tests/unit/surfaces/setup-nav-badge.test.ts (5 tests) 1ms
 ✓ tests/unit/catalog-variant-currency.test.ts (6 tests) 1ms
 ✓ tests/unit/legal-metadata.test.ts (2 tests) 1ms
 ✓ tests/unit/production-settings.test.ts (4 tests) 1ms
 ✓ tests/unit/screen-registry.test.ts (4 tests) 1ms
 ✓ tests/unit/booking-migration-phase.test.ts (1 test) 1ms
 ✓ tests/unit/privacy-requests.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-retention-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/deploy-evidence.test.ts (4 tests) 1ms
 ✓ tests/unit/booking-errors.test.ts (3 tests) 1ms
 ✓ tests/unit/legal-disclaimer.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-state-machine.test.ts (3 tests) 1ms
 ✓ tests/unit/n1-contract-check.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-rectification.test.ts (2 tests) 1ms
 ✓ tests/unit/drill-cli.test.ts (2 tests) 0ms
 ✓ tests/unit/pagination-policy.test.ts (2 tests) 0ms
 ✓ tests/unit/booking-preference.test.ts (2 tests) 1ms
 ✓ tests/unit/jobs.test.ts (1 test) 0ms
 ✓ tests/unit/storage.test.ts (1 test) 0ms

 Test Files  171 passed (171)
      Tests  2204 passed (2204)
   Start at  22:35:28
   Duration  12.19s (transform 2.84s, setup 197ms, collect 5.01s, tests 5.16s, environment 4ms, prepare 114ms)

    Unit Tests passed
--> Running Gate 4: Integration Tests...

> commerce-starter@0.1.0 test:integration
> vitest run tests/integration


 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/legal-release.test.ts (7 tests) 8412ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > exits zero for demo drafts and one for the same live fixture, with a report  819ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > blocks missing MX fields, placeholders and unreviewed publications, then passes complete reviewed live data  933ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > returns BLOCK for unreachable DB or missing settings instead of inventing demo mode  859ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > release-audit writes the legal BLOCK section and exits nonzero; existing gates still execute  5676ms
 ✓ tests/integration/checkout-attempts.test.ts (65 tests) 7354ms
 ✓ tests/integration/checkout-consumption.test.ts (35 tests) 5018ms
{"level":"warn","time":"2026-12-13T22:36:04.782Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T22:36:05.122Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T22:36:06.131Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
 ✓ tests/integration/legal-bootstrap.test.ts (4 tests) 2872ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > blocks the pending audit contract while recording the legal bootstrap deferral  897ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > makes the mandatory post-migration gate decisive: missing settings BLOCK, seeded demo WARN, live drafts BLOCK, reviewed live PASS  1647ms
 ✓ tests/integration/checkout-retirement.test.ts (15 tests) 2298ms
 ✓ tests/integration/cart-transports.test.ts (27 tests) 1956ms
 ✓ tests/integration/fresh-database.test.ts (6 tests) 1696ms
   ✓ fresh-database detection (release bootstrap) > accepts a pending contract migration in preflight only before the first migration  879ms
   ✓ fresh-database detection (release bootstrap) > defaults a pristine install with only the governance bootstrap row to MXN  320ms
   ✓ fresh-database detection (release bootstrap) > leaves a database with pre-existing settings unconfigured for owner reconciliation  320ms
 ✓ tests/integration/storefront-facts.test.tsx (7 tests) 1454ms
 ✓ tests/integration/release-audit.test.ts (4 tests) 1462ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > env-contract exits 0 on a valid production env and 1 on a missing BLOCK var  449ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > security-smoke exits 1 on a seeded secret log and 0 on a clean tree  371ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > migration-safety fixture exits 1 without an allow-destructive comment and 0 with it  314ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > verification-debt exits 1 with an open row and 0 when empty  327ms
 ✓ tests/integration/booking-engine.test.ts (15 tests) 1464ms
   ✓ Booking Engine Integration > enforces active-slot overlap exclusion at the database under concurrent inserts  1029ms
 ✓ tests/integration/product-image-contract.test.ts (22 tests) 1596ms
 ✓ tests/integration/catalog-storefront.test.ts (34 tests) 1313ms
   ✓ #275 storefront eligibility > keeps a product discoverable across category removal before the contract and backfill  357ms
 ✓ tests/integration/locale-payment-urls.test.ts (6 tests) 1411ms
 ✓ tests/integration/checkout-shipping.test.ts (10 tests) 1033ms
 ✓ tests/integration/headless-api.test.ts (13 tests) 1105ms
 ✓ tests/integration/checkout-consent.test.ts (22 tests) 969ms
{"level":"warn","time":"2026-12-13T22:36:26.347Z","scope":"checkout","msg":"Checkout dispatch release failed; waiting for expiry"}
 ✓ tests/integration/checkout-dispatch.test.ts (7 tests) 958ms
 ✓ tests/integration/product-image-cleanup.test.ts (7 tests) 640ms
 ✓ tests/integration/cart.test.ts (11 tests) 672ms
 ✓ tests/integration/settings-configuration.test.ts (31 tests) 579ms
stderr | tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > session browse moves from first 25 to remaining records
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/integration/admin-list-pagination.test.tsx (17 tests) 536ms
 ✓ tests/integration/catalog-import-upload.test.ts (7 tests) 549ms
 ✓ tests/integration/catalog-titles.test.ts (6 tests) 470ms
 ✓ tests/integration/payments-checkout.test.ts (12 tests) 506ms
 ✓ tests/integration/collaborator-query-count.test.ts (11 tests) 476ms
 ✓ tests/integration/rls-policy-enforcement.test.ts (44 tests) 434ms
 ✓ tests/integration/auth-mfa.test.ts (5 tests) 411ms
 ✓ tests/integration/session-revocation-race.test.ts (7 tests) 430ms
 ✓ tests/integration/session-revocation.test.ts (9 tests) 390ms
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

 ✓ tests/integration/contact-inbox.test.ts (19 tests) 379ms
 ✓ tests/integration/rls-context.test.ts (7 tests) 380ms
 ✓ tests/integration/audit-immutability.test.ts (4 tests) 357ms
 ✓ tests/integration/catalog-import.test.ts (22 tests) 363ms
 ✓ tests/integration/legal-documents.test.ts (8 tests) 377ms
 ✓ tests/integration/rls-context-bridge.test.ts (4 tests) 359ms
 ✓ tests/integration/database-runtime-check.test.ts (2 tests) 334ms
 ✓ tests/integration/seeded-users.test.ts (5 tests) 326ms
 ✓ tests/integration/auth.test.ts (6 tests) 320ms
 ✓ tests/integration/auth-session.test.ts (4 tests) 291ms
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

 ✓ tests/integration/catalog.test.ts (9 tests) 263ms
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

 ✓ tests/integration/booking-email.test.ts (6 tests) 313ms
 ✓ tests/integration/account-deletion.test.ts (7 tests) 257ms
 ✓ tests/integration/category-api.test.ts (3 tests) 216ms
 ✓ tests/integration/legal-admin.test.ts (15 tests) 196ms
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

 ✓ tests/integration/inventory-stock-safety.test.ts (1 test) 158ms
 ✓ tests/integration/newsletter-lifecycle.test.ts (16 tests) 145ms
 ✓ tests/integration/contact-helpdesk.test.ts (7 tests) 126ms
 ✓ tests/integration/product-customizations.test.ts (5 tests) 103ms
 ✓ tests/integration/checkout.test.ts (3 tests) 98ms
 ✓ tests/integration/payments.test.ts (5 tests) 102ms
 ✓ tests/integration/privacy-retention.test.ts (4 tests) 96ms
{"level":"warn","time":"2026-12-13T22:36:39.765Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-BUDGET-1797201399720-d4a11c-1797201399720-d4a11c","reason":"order_budget","limit":1,"used":0,"requested":281,"dailyTokensUsed":"[redacted]"}
{"level":"warn","time":"2026-12-13T22:36:39.772Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-ORDER_CAP-1797201399720-d4a11c-1797201399720-d4a11c","reason":"order_budget","limit":8000,"used":8000,"requested":2271,"dailyTokensUsed":"[redacted]"}
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts (6 tests) 77ms
 ✓ tests/integration/admin-actions.test.ts (24 tests) 103ms
 ✓ tests/integration/newsletter.test.ts (8 tests) 62ms
 ✓ tests/integration/admin-rbac.test.ts (1 test) 46ms
 ✓ tests/integration/rls-defense-prototype.test.ts (3 tests) 78ms
 ✓ tests/integration/session-signing.test.ts (6 tests) 61ms
 ✓ tests/integration/dashboard-sprint0.test.ts (8 tests) 58ms
 ✓ tests/integration/booking-preference.test.ts (4 tests) 44ms
 ✓ tests/integration/privacy-rectification.test.ts (6 tests) 49ms
 ✓ tests/integration/webhooks.test.ts (2 tests) 46ms
 ✓ tests/integration/deliverables.test.ts (1 test) 53ms
 ✓ tests/integration/privacy-requests.test.ts (7 tests) 43ms
 ✓ tests/integration/categories.test.ts (4 tests) 32ms
{"level":"warn","time":"2026-12-13T22:36:40.959Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/worker-route.test.ts (1 test) 34ms
 ✓ tests/integration/owner-governance.test.ts (6 tests) 34ms
{"level":"warn","time":"2026-12-13T22:36:41.051Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/ai-deliverables.test.ts (1 test) 31ms
 ✓ tests/integration/email-verification.test.ts (7 tests) 30ms
 ✓ tests/integration/account-export.test.ts (4 tests) 33ms
 ✓ tests/integration/storage.test.ts (2 tests) 29ms
 ✓ tests/integration/contact-rate-limit.test.ts (9 tests) 26ms
 ✓ tests/integration/booking-reminders.test.ts (1 test) 22ms
 ✓ tests/integration/collaborators.test.ts (2 tests) 22ms
 ✓ tests/integration/deliverable-download-security.test.ts (3 tests) 20ms
 ✓ tests/integration/owner-bootstrap.test.ts (5 tests) 20ms
 ✓ tests/integration/inventory.test.ts (3 tests) 23ms
 ✓ tests/integration/jobs.test.ts (2 tests) 15ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx (36 tests) 18ms
 ✓ tests/integration/maintenance-mode.test.ts (8 tests) 14ms
 ✓ tests/integration/conekta-webhook-secret.test.ts (2 tests) 10ms
 ✓ tests/integration/checkout-identity.test.ts (3 tests) 9ms
 ✓ tests/integration/email.test.ts (1 test) 9ms
 ✓ tests/integration/booking-expiry.test.ts (1 test) 7ms
 ✓ tests/integration/post-payment-jobs.test.ts (1 test) 11ms
 ✓ tests/integration/db.test.ts (4 tests) 5ms
 ✓ tests/integration/admin-product.test.ts (1 test) 5ms

 Test Files  86 passed (86)
      Tests  811 passed (811)
   Start at  22:35:41
   Duration  60.45s (transform 2.73s, setup 100ms, collect 4.20s, tests 55.20s, environment 2ms, prepare 171ms)

    Integration Tests passed
--> Running Gate 5: Next.js App Router Build...

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 52ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 3.9s
  Running TypeScript ...
  Finished TypeScript in 15.3s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 114ms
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

Running 222 tests using 1 worker

  ✓    1 [chromium] › tests/e2e/admin-arco.spec.ts:72:1 › records a rectification request and corrects an open order (2.3s)
  ✓    2 [chromium] › tests/e2e/admin-booking-preference.spec.ts:61:3 › per-user booking preference (ISS-216) › collaborator off hides My Sessions/My Calendar and the dashboard cards (3.3s)
  ✓    3 [chromium] › tests/e2e/admin-booking-preference.spec.ts:90:3 › per-user booking preference (ISS-216) › admin off hides only the personal surfaces, not admin Sessions or KPIs (2.2s)
  ✓    4 [chromium] › tests/e2e/admin-categories.spec.ts:17:3 › admin category management › creates, edits, searches, and deactivates an empty category (2.3s)
  ✓    5 [chromium] › tests/e2e/admin-categories.spec.ts:50:3 › admin category management › refuses to deactivate a category that still has products (1.8s)
  ✓    6 [chromium] › tests/e2e/admin-configuration.spec.ts:20:3 › Admin configuration E2E (ISS-182) › renders the three tiers and shows where each value comes from (1.1s)
  ✓    7 [chromium] › tests/e2e/admin-configuration.spec.ts:44:3 › Admin configuration E2E (ISS-182) › saves a budget change and applies it on the next request (2.3s)
  ✓    8 [chromium] › tests/e2e/admin-configuration.spec.ts:75:3 › Admin configuration E2E (ISS-182) › the module switch follows the stored value, not the environment (2.3s)
  ✓    9 [chromium] › tests/e2e/admin-configuration.spec.ts:111:3 › Admin configuration E2E (ISS-182) › rejects an out-of-range value and does not persist it (1.0s)
  ✓   10 [chromium] › tests/e2e/admin-configuration.spec.ts:123:3 › Admin configuration E2E (ISS-182) › the setup wizard surfaces the seeded configuration for review (1.5s)
  ✓   11 [chromium] › tests/e2e/admin-inventory.spec.ts:4:3 › Admin Backoffice Inventory Adjustment E2E › authenticates as admin, navigates to inventory, and updates stock level (930ms)
  ✓   12 [chromium] › tests/e2e/admin-list-pagination.spec.ts:67:1 › products and orders page real filtered rows; a changed filter resets the page (2.4s)
  ✓   13 [chromium] › tests/e2e/admin-list-pagination.spec.ts:100:1 › pending list query streams the loading contract on page/filter navigation (2.2s)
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
  ✓   14 [chromium] › tests/e2e/admin-list-pagination.spec.ts:136:1 › query failure renders a recoverable list error, not empty or SQL details (1.5s)
  ✓   15 [chromium] › tests/e2e/admin-ops.spec.ts:21:3 › Admin ops screens E2E (ISS-117 P2/P3) › admin sees sessions, customers, jobs, deliverables, newsletter (3.0s)
  ✓   16 [chromium] › tests/e2e/admin-ops.spec.ts:74:3 › Admin ops screens E2E (ISS-117 P2/P3) › the LLM costs page redirects anonymous visitors to login (375ms)
  ✓   17 [chromium] › tests/e2e/admin-ops.spec.ts:79:3 › Admin ops screens E2E (ISS-117 P2/P3) › collaborators are denied every ops screen (2.3s)
  ✓   18 [chromium] › tests/e2e/admin-order-detail.spec.ts:63:3 › Admin order detail E2E › finds, views, fulfills, and cancels an order (1.3s)
  ✓   19 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:21:3 › admin product import storage fallback (GH-213b) › falls back to multipart when storage returns 503 for <= 4 MB files (2.0s)
  ✓   20 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:75:3 › admin product import storage fallback (GH-213b) › refuses multipart fallback and shows storage error for > 4 MB files (2.4s)
  ✓   21 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:122:3 › admin product import storage fallback (GH-213b) › falls back to multipart when object preview returns 503 for <= 4 MB files (2.1s)
  ✓   22 [chromium] › tests/e2e/admin-product-import.spec.ts:21:3 › admin product import (ISS-213) › previews and imports a CSV catalog (1.9s)
  ✓   23 [chromium] › tests/e2e/admin-product-import.spec.ts:93:3 › admin product import (ISS-213) › requires confirmation before deactivating an omitted variant (2.4s)
  ✓   24 [chromium] › tests/e2e/admin-product-import.spec.ts:167:3 › admin product import (ISS-213) › requires an explicit default category before importing a file without one (2.0s)
  ✓   25 [chromium] › tests/e2e/admin-product-prompts.spec.ts:17:3 › Admin product edit — Prompts tab E2E › renders 5 drafts and supports copy + download (1.4s)
  ✓   26 [chromium] › tests/e2e/admin-product-prompts.spec.ts:66:3 › Admin product edit — Prompts tab E2E › denies collaborators the product edit screens (860ms)
  ✓   27 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:23:3 › sessions filter follows the URL › clearing the filter also clears the select (1.4s)
  ✓   28 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:37:3 › sessions filter follows the URL › submitting after a clear does not resurrect the old filter (2.0s)
  ✓   29 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:28:3 › admin setup reminder (ISS-216) › the owner sees a labelled setup badge, not a bare dot (667ms)
  ✓   30 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:40:3 › admin setup reminder (ISS-216) › the setup badge never claims completion when setup is unfinished (625ms)
  ✓   31 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:47:3 › admin setup reminder (ISS-216) › keeps the original data-incomplete marker on the setup link (668ms)
  ✓   32 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:54:3 › admin setup reminder (ISS-216) › the setup link still navigates and stays owner-only (1.3s)
  ✓   33 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:62:3 › admin setup reminder (ISS-216) › a non-owner never sees the setup entry at all (1.1s)
  ✓   34 [chromium] › tests/e2e/admin-sidebar.spec.ts:27:3 › admin sidebar hierarchy (ISS-215) › admin sees the ordered groups and a live active state (1.4s)
  ✓   35 [chromium] › tests/e2e/admin-sidebar.spec.ts:53:3 › admin sidebar hierarchy (ISS-215) › active state follows client-side navigation (1.2s)
  ✓   36 [chromium] › tests/e2e/admin-sidebar.spec.ts:62:3 › admin sidebar hierarchy (ISS-215) › operations is collapsed unless one of its children is active (1.3s)
  ✓   37 [chromium] › tests/e2e/admin-sidebar.spec.ts:72:3 › admin sidebar hierarchy (ISS-215) › collaborator sees only overview, sales, and account (934ms)
  ✓   38 [chromium] › tests/e2e/admin-sidebar.spec.ts:84:3 › admin sidebar hierarchy (ISS-215) › owner sees the owner secondary group and the admin groups (905ms)
  ✓   39 [chromium] › tests/e2e/admin-sidebar.spec.ts:93:3 › admin sidebar hierarchy (ISS-215) › mobile rail keeps the same groups and test ids (919ms)
  ✓   40 [chromium] › tests/e2e/admin.spec.ts:5:3 › Admin Backoffice E2E › allows admin to log in and view inventory dashboard (653ms)
  ✓   41 [chromium] › tests/e2e/admin.spec.ts:17:3 › Admin Backoffice E2E › density control applies compact mode and persists it across reloads (987ms)
  ✓   42 [chromium] › tests/e2e/auth.spec.ts:4:3 › Authentication E2E › allows customer to log in and redirects appropriately (592ms)
  ✓   43 [chromium] › tests/e2e/auth.spec.ts:16:3 › Authentication E2E › rejects unauthorized access to admin dashboard (356ms)
  ✓   44 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › minimal-mono light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   45 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › minimal-mono dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   46 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › warm-editorial light: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   47 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › warm-editorial dark: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   48 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › cyber-modern light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   49 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › cyber-modern dark: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   50 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › atelier-sample light: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   51 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › atelier-sample dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   52 [chromium] › tests/e2e/catalog-pagination.spec.ts:89:3 › Catalog pagination (ISS-190) › splits the result set into 24 + 6 with no overlap (750ms)
  ✓   53 [chromium] › tests/e2e/catalog-pagination.spec.ts:119:3 › Catalog pagination (ISS-190) › preserves the search and sort when paging (581ms)
  ✓   54 [chromium] › tests/e2e/catalog-pagination.spec.ts:143:3 › Catalog pagination (ISS-190) › applying a filter resets to page 1 (938ms)
  ✓   55 [chromium] › tests/e2e/catalog-pagination.spec.ts:158:3 › Catalog pagination (ISS-190) › shows an honest out-of-range state instead of a fake empty catalog (643ms)
  ✓   56 [chromium] › tests/e2e/catalog-pagination.spec.ts:176:3 › Catalog pagination (ISS-190) › normalizes an invalid page value to page 1 (545ms)
  ✓   57 [chromium] › tests/e2e/catalog-pagination.spec.ts:184:3 › Catalog pagination (ISS-190) › keeps the two empty states distinct (384ms)
  ✓   58 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:24:3 › Catalog sale pricing & attribute facets (ISS-113) › shows a sale badge on the discounted seeded product card (527ms)
  ✓   59 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:36:3 › Catalog sale pricing & attribute facets (ISS-113) › shows no sale badge on a product without a compare-at price (508ms)
  ✓   60 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:45:3 › Catalog sale pricing & attribute facets (ISS-113) › filters the catalog by public attribute facets (889ms)
  ✓   61 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:64:3 › Catalog sale pricing & attribute facets (ISS-113) › PDP renders the sale block and the attributes spec list (457ms)
  ✓   62 [chromium] › tests/e2e/checkout-consent.spec.ts:4:1 › checkout exposes separate consent controls and the API rejects missing consent (1.6s)
  ✓   63 [chromium] › tests/e2e/checkout-journey.spec.ts:5:3 › Checkout journey without a configured payment provider › keeps the buyer's cart when checkout is unavailable (1.4s)
  ✓   64 [chromium] › tests/e2e/checkout-payment-states.spec.ts:5:3 › Checkout payment states (ISS-105 client half) › renders payment_failed while checkout remains blocked without a provider (964ms)
  ✓   65 [chromium] › tests/e2e/checkout-payment-states.spec.ts:18:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner (997ms)
  ✓   66 [chromium] › tests/e2e/checkout-payment-states.spec.ts:28:3 › Checkout payment states (ISS-105 client half) › ignores payment params outside the allowlist (898ms)
  ✓   67 [chromium] › tests/e2e/checkout-payment-states.spec.ts:36:3 › Checkout payment states (ISS-105 client half) › unconfigured checkout shows the unavailable state and preserves the cart (1.1s)
  ✓   68 [chromium] › tests/e2e/contact-admin.spec.ts:16:3 › Contact inbox (ISS-167) › submitting the contact form persists the enquiry and it reaches the admin inbox (2.2s)
  ✓   69 [chromium] › tests/e2e/contact-admin.spec.ts:74:3 › Contact inbox (ISS-167) › admin can note, reply, assign, tag, filter and export (5.2s)
  ✓   70 [chromium] › tests/e2e/contact-admin.spec.ts:165:3 › Contact inbox (ISS-167) › honeypot submissions are dropped silently and never stored (1.4s)
  ✓   71 [chromium] › tests/e2e/iss-202-forms.spec.ts:17:1 › registration retains required fields and password validation (443ms)
  ✓   72 [chromium] › tests/e2e/iss-202-forms.spec.ts:29:1 › setup remains owner-only and renders its disclaimer (1.5s)
  ✓   73 [chromium] › tests/e2e/iss-202-forms.spec.ts:41:1 › admin creates a product with extended fields (1.2s)
  ✓   74 [chromium] › tests/e2e/iss-202-forms.spec.ts:86:1 › admin create and edit reject blank titles and store trimmed Unicode (7.2s)
  ✓   75 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six en documents with explicit draft status and footer links (1.6s)
  ✓   76 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six es-MX documents with explicit draft status and footer links (1.6s)
  ✓   77 [chromium] › tests/e2e/legal-pages.spec.ts:42:3 › Public legal documents (LEG-AC-02–05/11) › preserves cookie preferences after moving the document to server rendering (499ms)
  ✓   78 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:29:3 › Newsletter unsubscribe (ISS-127) › GET shows a masked confirmation without mutating; POST is idempotent (1.0s)
  ✓   79 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:80:3 › Newsletter unsubscribe (ISS-127) › reports an address that was never subscribed as nothing to do (674ms)
  ✓   80 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:91:3 › Newsletter unsubscribe (ISS-127) › rejects a tampered token with its own explanation (583ms)
  ✓   81 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:103:3 › Newsletter unsubscribe (ISS-127) › explains an expired link instead of failing silently (658ms)
  ✓   82 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:119:3 › Newsletter unsubscribe (ISS-127) › is not indexable (155ms)
  ✓   83 [chromium] › tests/e2e/privacy-rights.spec.ts:22:3 › Privacy rights E2E › shows the email and deletion panels (1.6s)
  ✓   84 [chromium] › tests/e2e/privacy-rights.spec.ts:28:3 › Privacy rights E2E › requests and cancels account deletion during the grace period (1.4s)
  ✓   85 [chromium] › tests/e2e/product-visibility-no-redeploy.spec.ts:32:3 › Admin-created products are visible without a redeploy › a product created in the admin appears on home, catalog page 1 and its PDP (2.2s)
  ✓   86 [chromium] › tests/e2e/seo-metadata.spec.ts:39:3 › SEO metadata, sitemap & robots (ISS-114) › serves /sitemap.xml with locale-prefixed product URLs and lastmod (83ms)
  ✓   87 [chromium] › tests/e2e/seo-metadata.spec.ts:54:3 › SEO metadata, sitemap & robots (ISS-114) › serves /robots.txt with the sensitive-route policy and sitemap reference (92ms)
  ✓   88 [chromium] › tests/e2e/seo-metadata.spec.ts:74:3 › SEO metadata, sitemap & robots (ISS-114) › marks the public API spec noindex without disallowing the crawl (90ms)
  ✓   89 [chromium] › tests/e2e/seo-metadata.spec.ts:82:3 › SEO metadata, sitemap & robots (ISS-114) › unknown and archived PDP slugs return 404 in both locales (160ms)
  ✓   90 [chromium] › tests/e2e/seo-metadata.spec.ts:91:3 › SEO metadata, sitemap & robots (ISS-114) › legal pages have document metadata and auth/cart are noindex (833ms)
  ✓   91 [chromium] › tests/e2e/seo-metadata.spec.ts:108:3 › SEO metadata, sitemap & robots (ISS-114) › PDP renders Product+Breadcrumb JSON-LD and OG/Twitter/canonical metadata (537ms)
  ✓   92 [chromium] › tests/e2e/seo-metadata.spec.ts:172:3 › SEO metadata, sitemap & robots (ISS-114) › catalog has one heading and ItemList in SSR and the settled DOM (398ms)
  ✓   93 [chromium] › tests/e2e/seo-metadata.spec.ts:188:3 › SEO metadata, sitemap & robots (ISS-114) › newsletter submit shows the success state (809ms)
[WebServer] {"level":"warn","time":"2026-12-13T22:39:13.054Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   94 [chromium] › tests/e2e/status-page.spec.ts:13:3 › Status page (ISS-164) › is public, reachable without a session, and names every component (358ms)
[WebServer] {"level":"warn","time":"2026-12-13T22:39:13.720Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   95 [chromium] › tests/e2e/status-page.spec.ts:33:3 › Status page (ISS-164) › is linked from the footer so it can be found without a URL (518ms)
[WebServer] {"level":"warn","time":"2026-12-13T22:39:14.195Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   96 [chromium] › tests/e2e/status-page.spec.ts:46:3 › Status page (ISS-164) › has a Spanish page and links it from the Spanish footer (572ms)
[WebServer] {"level":"warn","time":"2026-12-13T22:39:14.968Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   97 [chromium] › tests/e2e/status-page.spec.ts:60:3 › Status page (ISS-164) › renders for a signed-in visitor (794ms)
  ✓   98 [chromium] › tests/e2e/storefront.spec.ts:15:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders the localized home title in Spanish (408ms)
  ✓   99 [chromium] › tests/e2e/storefront.spec.ts:20:3 › Storefront Purchasing Journey & Cart Drawer E2E › accepts a custom home title but rejects a layout fallback or missing title (413ms)
  ✓  100 [chromium] › tests/e2e/storefront.spec.ts:38:3 › Storefront Purchasing Journey & Cart Drawer E2E › navigates landing page, views rich PDP, adds to cart (opening drawer), and visits cart (1.2s)
  ✓  101 [chromium] › tests/e2e/storefront.spec.ts:81:5 › Storefront Purchasing Journey & Cart Drawer E2E › closing the drawer during a recheck returns focus to Add to Cart (866ms)
  ✓  102 [chromium] › tests/e2e/storefront.spec.ts:81:5 › Storefront Purchasing Journey & Cart Drawer E2E › closing the drawer during a recheck keeps the shopper's new focus (886ms)
  ✓  103 [chromium] › tests/e2e/storefront.spec.ts:119:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders public institutional & legal pages and submits contact form (2.2s)
  ✓  104 [chromium] › tests/e2e/storefront.spec.ts:163:3 › Storefront Purchasing Journey & Cart Drawer E2E › shows the localized recovery link for an unknown storefront route (429ms)
  ✓  105 [chromium] › tests/e2e/streaming.spec.ts:5:3 › streamed-content assertion readiness › waits for a staged React segment to be removed (110ms)
  ✓  106 [chromium] › tests/e2e/streaming.spec.ts:15:3 › streamed-content assertion readiness › does not hide persistent duplicate headings or JSON-LD (308ms)
  ✓  107 [chromium] › tests/e2e/theme-fallback.spec.ts:4:3 › Theming fallback (no pack active) › renders the default hero, not a slot override (349ms)
[WebServer] {"level":"warn","time":"2026-12-13T22:39:23.371Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓  108 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (1.1s)
  -  109 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  -  110 [chromium] › tests/e2e/theme-override.spec.ts:215:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -  111 [chromium] › tests/e2e/theme-override.spec.ts:240:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back
  ✓  112 [chromium] › tests/e2e/theme-token-contract.spec.ts:46:3 › Generated theme token runtime contract › server cookies switch shell and controls across presets/modes and survive reload without style injection (803ms)
[WebServer] {"level":"warn","time":"2026-12-13T22:39:24.586Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓  113 [chromium] › tests/e2e/theme-token-contract.spec.ts:88:3 › Generated theme token runtime contract › unknown cookies fall back to the configured preset and valid mode defaults (364ms)
  ✓  114 [chromium] › tests/e2e/theme-token-contract.spec.ts:102:3 › Default storefront mode › no cookie ignores the dark OS preference and defaults to light (365ms)
  ✓  115 [chromium] › tests/e2e/theme-token-contract.spec.ts:111:3 › Default storefront mode › an explicit system mode still follows the dark OS preference (409ms)
  ✓  116 [chromium] › tests/e2e/admin-list-recovery.spec.ts:25:1 › missing admin detail records retain HTTP 404 before any fallback streams (1.8s)
  ✓  117 [chromium] › tests/e2e/admin-list-recovery.spec.ts:40:1 › existing detail records still render after the pre-stream lookup (1.3s)
  ✓  118 [chromium] › tests/e2e/admin-list-recovery.spec.ts:87:1 › retry re-runs the real server query and recovers after the database fault clears (767ms)
  ✓  119 [chromium] › tests/e2e/admin-list-recovery.spec.ts:125:1 › capability denials are HTTP redirects before list loading can stream (578ms)
  ✓  120 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:51:1 › two tabs submit only intentional edits and keep both changes on the same tier (2.2s)
  ✓  121 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:83:1 › a stale edit cannot overwrite another tab; reload before explicitly restoring defaults (2.6s)
  ✓  122 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:122:1 › a failed editor read never turns defaults into an editable baseline (888ms)
  ✓  123 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:143:1 › an audit failure rolls back the value, preserves the draft and permits one retry (846ms)
  ✓  124 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:167:1 › a session lost after load cannot save the draft (602ms)
  ✓  125 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:224:1 › a lost write acknowledgement asks the operator to reload instead of claiming success or rollback (1.1s)
  ✓  126 [chromium] › tests/e2e/legal-owner.spec.ts:58:1 › owner reviews, edits, withdraws and restores without silently republishing; shared legal DB stays untouched (8.9s)
  ✓  127 [chromium] › tests/e2e/legal-owner.spec.ts:174:3 › admin session cannot read either owner page or see owner navigation (929ms)
  ✓  128 [chromium] › tests/e2e/legal-owner.spec.ts:174:3 › customer session cannot read either owner page or see owner navigation (687ms)
  ✓  129 [chromium] › tests/e2e/legal-owner.spec.ts:174:3 › collaborator session cannot read either owner page or see owner navigation (957ms)
  ✓  130 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:182:1 › a deferred cache failure after commit allows only an authorized refresh (1.7s)
  ✓  131 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart MXN › en: lost committed add, stale storage, reload, explicit repeat and server error (3.4s)
  ✓  132 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart MXN › en: accepted sibling edits cross both ways; stock refusal never promises shipping (15.8s)
  ✓  133 [chromium] › tests/e2e/helpers/cart-sync.ts:297:7 › server cart MXN › en: a late accepted increment cannot undo another tab's removal or target a replacement (5.3s)
  ✓  134 [chromium] › tests/e2e/helpers/cart-sync.ts:392:7 › server cart MXN › en: a failed recheck blocks edits, and stale retirement remains removable on both views (2.0s)
  ✓  135 [chromium] › tests/e2e/helpers/cart-sync.ts:444:7 › server cart MXN › en: cold tabs share one cookie and recheck shipping when a policy changes (2.5s)
  ✓  136 [chromium] › tests/e2e/helpers/cart-sync.ts:506:7 › server cart MXN › en: the drawer, page and checkout reject a mixed basket without totaling or relabeling it (1.5s)
  ✓  137 [chromium] › tests/e2e/helpers/cart-sync.ts:544:7 › server cart MXN › en: real picker releases a newly refused hold but not an accepted attachment with a lost reply (3.5s)
  ✓  138 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart MXN › es-MX: lost committed add, stale storage, reload, explicit repeat and server error (2.4s)
  ✓  139 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart MXN › es-MX: accepted sibling edits cross both ways; stock refusal never promises shipping (14.2s)
  ✓  140 [chromium] › tests/e2e/helpers/cart-sync.ts:297:7 › server cart MXN › es-MX: a late accepted increment cannot undo another tab's removal or target a replacement (4.8s)
  ✓  141 [chromium] › tests/e2e/helpers/cart-sync.ts:392:7 › server cart MXN › es-MX: a failed recheck blocks edits, and stale retirement remains removable on both views (2.0s)
  ✓  142 [chromium] › tests/e2e/helpers/cart-sync.ts:444:7 › server cart MXN › es-MX: cold tabs share one cookie and recheck shipping when a policy changes (2.2s)
  ✓  143 [chromium] › tests/e2e/helpers/cart-sync.ts:506:7 › server cart MXN › es-MX: the drawer, page and checkout reject a mixed basket without totaling or relabeling it (1.3s)
  ✓  144 [chromium] › tests/e2e/helpers/cart-sync.ts:544:7 › server cart MXN › es-MX: real picker releases a newly refused hold but not an accepted attachment with a lost reply (3.3s)
  ✓  145 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart USD › en: lost committed add, stale storage, reload, explicit repeat and server error (3.2s)
  ✓  146 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart USD › en: accepted sibling edits cross both ways; stock refusal never promises shipping (14.5s)
  ✓  147 [chromium] › tests/e2e/helpers/cart-sync.ts:297:7 › server cart USD › en: a late accepted increment cannot undo another tab's removal or target a replacement (4.7s)
  ✓  148 [chromium] › tests/e2e/helpers/cart-sync.ts:392:7 › server cart USD › en: a failed recheck blocks edits, and stale retirement remains removable on both views (2.3s)
  ✓  149 [chromium] › tests/e2e/helpers/cart-sync.ts:444:7 › server cart USD › en: cold tabs share one cookie and recheck shipping when a policy changes (2.6s)
  ✓  150 [chromium] › tests/e2e/helpers/cart-sync.ts:506:7 › server cart USD › en: the drawer, page and checkout reject a mixed basket without totaling or relabeling it (1.6s)
  ✓  151 [chromium] › tests/e2e/helpers/cart-sync.ts:544:7 › server cart USD › en: real picker releases a newly refused hold but not an accepted attachment with a lost reply (3.3s)
  ✓  152 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart USD › es-MX: lost committed add, stale storage, reload, explicit repeat and server error (2.5s)
  ✓  153 [chromium] › tests/e2e/helpers/cart-sync.ts:156:7 › server cart USD › es-MX: accepted sibling edits cross both ways; stock refusal never promises shipping (14.2s)
  ✓  154 [chromium] › tests/e2e/helpers/cart-sync.ts:297:7 › server cart USD › es-MX: a late accepted increment cannot undo another tab's removal or target a replacement (4.5s)
  ✓  155 [chromium] › tests/e2e/helpers/cart-sync.ts:392:7 › server cart USD › es-MX: a failed recheck blocks edits, and stale retirement remains removable on both views (2.1s)
  ✓  156 [chromium] › tests/e2e/helpers/cart-sync.ts:444:7 › server cart USD › es-MX: cold tabs share one cookie and recheck shipping when a policy changes (2.3s)
  ✓  157 [chromium] › tests/e2e/helpers/cart-sync.ts:506:7 › server cart USD › es-MX: the drawer, page and checkout reject a mixed basket without totaling or relabeling it (1.3s)
  ✓  158 [chromium] › tests/e2e/helpers/cart-sync.ts:544:7 › server cart USD › es-MX: real picker releases a newly refused hold but not an accepted attachment with a lost reply (3.0s)
  ✓  159 [chromium] › tests/e2e/catalog-promotions.spec.ts:78:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.9s)
  ✓  160 [chromium] › tests/e2e/catalog-promotions.spec.ts:127:3 › en: follow books-only and matching category links through deactivation and deletion (7.0s)
  ✓  161 [chromium] › tests/e2e/catalog-promotions.spec.ts:201:3 › en: home and footer reach a named result past a page of legacy blanks (1.6s)
  ✓  162 [chromium] › tests/e2e/catalog-promotions.spec.ts:246:3 › en: #275 display variant, real stock and display-only fallback (4.2s)
  ✓  163 [chromium] › tests/e2e/catalog-promotions.spec.ts:78:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.3s)
  ✓  164 [chromium] › tests/e2e/catalog-promotions.spec.ts:127:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.3s)
  ✓  165 [chromium] › tests/e2e/catalog-promotions.spec.ts:201:3 › es-MX: home and footer reach a named result past a page of legacy blanks (1.6s)
  ✓  166 [chromium] › tests/e2e/catalog-promotions.spec.ts:246:3 › es-MX: #275 display variant, real stock and display-only fallback (4.7s)
  ✓  167 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › en: guest confirmation refreshes the later basket; a URL alone never grants access (5.9s)
  ✓  168 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › en: account confirmation refreshes the later basket; a URL alone never grants access (4.4s)
  ✓  169 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › es-MX: guest confirmation refreshes the later basket; a URL alone never grants access (4.9s)
  ✓  170 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › es-MX: account confirmation refreshes the later basket; a URL alone never grants access (4.5s)
  ✓  171 [chromium] › tests/e2e/checkout-country.spec.ts:25:3 › en: correct an invalid country inline and place exactly one order (3.4s)
  ✓  172 [chromium] › tests/e2e/checkout-country.spec.ts:25:3 › es-MX: correct an invalid country inline and place exactly one order (3.4s)
  ✓  173 [chromium] › tests/e2e/checkout-retirement.spec.ts:25:3 › en: retire a variant after opening checkout, remove it and order only the other line (2.5s)
  ✓  174 [chromium] › tests/e2e/checkout-retirement.spec.ts:25:3 › es-MX: retire a variant after opening checkout, remove it and order only the other line (2.6s)
  ✓  175 [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › en: announce an unknown session result, then recover the same order (4.0s)
  ✓  176 [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › es-MX: announce an unknown session result, then recover the same order (3.3s)
  ✓  177 [chromium] › tests/e2e/legal-outage.spec.ts:7:1 › cold-start legal settings failure keeps statutory disclosure visible instead of assuming MX is off (1.1s)
  ✓  178 [chromium] › tests/e2e/locale-profiles.spec.ts:82:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (5.6s)
  ✓  179 [chromium] › tests/e2e/locale-profiles.spec.ts:236:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (441ms)
  ✓  180 [chromium] › tests/e2e/locale-profiles.spec.ts:352:5 › en prefixed › keeps admin and account authorization on canonical URLs (3.8s)
  ✓  181 [chromium] › tests/e2e/locale-profiles.spec.ts:439:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.3s)
  ✓  182 [chromium] › tests/e2e/locale-profiles.spec.ts:82:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.6s)
  ✓  183 [chromium] › tests/e2e/locale-profiles.spec.ts:236:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (324ms)
  ✓  184 [chromium] › tests/e2e/locale-profiles.spec.ts:352:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (3.2s)
  ✓  185 [chromium] › tests/e2e/locale-profiles.spec.ts:439:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.2s)
  ✓  186 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › en contact: reading privacy is not consent; server rejects a missing checkbox (2.7s)
  ✓  187 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › en newsletter: reading privacy is not consent; server rejects a missing checkbox (2.6s)
  ✓  188 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › es-MX contact: reading privacy is not consent; server rejects a missing checkbox (2.5s)
  ✓  189 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › es-MX newsletter: reading privacy is not consent; server rejects a missing checkbox (2.4s)
  ✓  190 [chromium] › tests/e2e/product-image-identity.spec.ts:68:1 › a mixed-case upload has one stable URL in the editor, product metadata and JSON-LD (2.1s)
  ✓  191 [chromium] › tests/e2e/product-image-identity.spec.ts:122:3 › en editor distinguishes rollback from committed detach needing cleanup (1.4s)
  ✓  192 [chromium] › tests/e2e/product-image-identity.spec.ts:122:3 › es-MX editor distinguishes rollback from committed detach needing cleanup (1.2s)
  ✓  193 [chromium] › tests/e2e/product-image-identity.spec.ts:186:1 › await a detach receipt once; do not infer success from an unrelated 200 page (982ms)
  ✓  194 [chromium] › tests/e2e/product-media.spec.ts:68:3 › 375px: 4:3 product media and unclipped badges with initials and images (2.4s)
  ✓  195 [chromium] › tests/e2e/product-media.spec.ts:68:3 › 1440px: 4:3 product media and unclipped badges with initials and images (2.2s)
  ✓  196 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: disabled › en: shoppers and crawlers see the same facts (2.9s)
  ✓  197 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: disabled › es-MX: shoppers and crawlers see the same facts (2.2s)
  ✓  198 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: configured demo draft › en: shoppers and crawlers see the same facts (2.8s)
  ✓  199 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: configured demo draft › es-MX: shoppers and crawlers see the same facts (2.3s)
  ✓  200 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: reviewed › en: shoppers and crawlers see the same facts (4.1s)
  ✓  201 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: reviewed › en: USD shipping, drawer progress and checkout capability (4.2s)
  ✓  202 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: reviewed › en: USD free shipping needs no minimum; missing policy hides all quotes (1.2s)
  ✓  203 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: reviewed › es-MX: shoppers and crawlers see the same facts (3.3s)
  ✓  204 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: reviewed › es-MX: USD shipping, drawer progress and checkout capability (3.2s)
  ✓  205 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: reviewed › es-MX: USD free shipping needs no minimum; missing policy hides all quotes (1.5s)
  ✓  206 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: unknown › en: shoppers and crawlers see the same facts (2.9s)
  ✓  207 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: unknown › es-MX: shoppers and crawlers see the same facts (2.1s)
  ✓  208 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta MXN › en: shoppers and crawlers see the same facts (4.1s)
  ✓  209 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta MXN › en: MXN shipping, drawer progress and checkout capability (4.1s)
  ✓  210 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta MXN › en: MXN free shipping needs no minimum; missing policy hides all quotes (1.4s)
  ✓  211 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta MXN › es-MX: shoppers and crawlers see the same facts (3.2s)
  ✓  212 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta MXN › es-MX: MXN shipping, drawer progress and checkout capability (4.3s)
  ✓  213 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta MXN › es-MX: MXN free shipping needs no minimum; missing policy hides all quotes (1.4s)
  ✓  214 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta USD unsupported › en: shoppers and crawlers see the same facts (4.2s)
  ✓  215 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta USD unsupported › en: USD shipping, drawer progress and checkout capability (3.5s)
  ✓  216 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta USD unsupported › en: USD free shipping needs no minimum; missing policy hides all quotes (1.3s)
  ✓  217 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta USD unsupported › es-MX: shoppers and crawlers see the same facts (3.2s)
  ✓  218 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta USD unsupported › es-MX: USD shipping, drawer progress and checkout capability (2.7s)
  ✓  219 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta USD unsupported › es-MX: USD free shipping needs no minimum; missing policy hides all quotes (1.2s)
  ✓  220 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (52ms)
  ✓  221 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (948ms)
  ✓  222 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (453ms)

  3 skipped
  219 passed (8.8m)
    End-to-End Browser Journeys passed
--> Running Gate 6b: Themed Override E2E...

> commerce-starter@0.1.0 test:e2e:theme:screens
> bash scripts/theming/e2e-packs.sh

--> themed E2E: THEME_PACKS=atelier-sample

Running 36 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/catalog-promotions.spec.ts:78:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.6s)
  ✓   2 [chromium] › tests/e2e/catalog-promotions.spec.ts:127:3 › en: follow books-only and matching category links through deactivation and deletion (5.1s)
  ✓   3 [chromium] › tests/e2e/catalog-promotions.spec.ts:201:3 › en: home and footer reach a named result past a page of legacy blanks (1.7s)
  ✓   4 [chromium] › tests/e2e/catalog-promotions.spec.ts:246:3 › en: #275 display variant, real stock and display-only fallback (4.5s)
  ✓   5 [chromium] › tests/e2e/catalog-promotions.spec.ts:78:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.9s)
  ✓   6 [chromium] › tests/e2e/catalog-promotions.spec.ts:127:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.6s)
  ✓   7 [chromium] › tests/e2e/catalog-promotions.spec.ts:201:3 › es-MX: home and footer reach a named result past a page of legacy blanks (1.3s)
  ✓   8 [chromium] › tests/e2e/catalog-promotions.spec.ts:246:3 › es-MX: #275 display variant, real stock and display-only fallback (4.3s)
  ✓   9 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: disabled › en: shoppers and crawlers see the same facts (2.7s)
  ✓  10 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: disabled › es-MX: shoppers and crawlers see the same facts (2.4s)
  ✓  11 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: configured demo draft › en: shoppers and crawlers see the same facts (2.8s)
  ✓  12 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: configured demo draft › es-MX: shoppers and crawlers see the same facts (2.3s)
  ✓  13 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: reviewed › en: shoppers and crawlers see the same facts (4.0s)
  ✓  14 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: reviewed › en: USD shipping, drawer progress and checkout capability (3.6s)
  ✓  15 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: reviewed › en: USD free shipping needs no minimum; missing policy hides all quotes (1.3s)
  ✓  16 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: reviewed › es-MX: shoppers and crawlers see the same facts (3.5s)
  ✓  17 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: reviewed › es-MX: USD shipping, drawer progress and checkout capability (3.2s)
  ✓  18 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: reviewed › es-MX: USD free shipping needs no minimum; missing policy hides all quotes (1.5s)
  ✓  19 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: unknown › en: shoppers and crawlers see the same facts (2.8s)
  ✓  20 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: unknown › es-MX: shoppers and crawlers see the same facts (2.1s)
  ✓  21 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta MXN › en: shoppers and crawlers see the same facts (3.8s)
  ✓  22 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta MXN › en: MXN shipping, drawer progress and checkout capability (3.8s)
  ✓  23 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta MXN › en: MXN free shipping needs no minimum; missing policy hides all quotes (1.3s)
  ✓  24 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta MXN › es-MX: shoppers and crawlers see the same facts (3.0s)
  ✓  25 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta MXN › es-MX: MXN shipping, drawer progress and checkout capability (3.2s)
  ✓  26 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta MXN › es-MX: MXN free shipping needs no minimum; missing policy hides all quotes (1.3s)
  ✓  27 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta USD unsupported › en: shoppers and crawlers see the same facts (4.0s)
  ✓  28 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta USD unsupported › en: USD shipping, drawer progress and checkout capability (3.5s)
  ✓  29 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta USD unsupported › en: USD free shipping needs no minimum; missing policy hides all quotes (1.2s)
  ✓  30 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta USD unsupported › es-MX: shoppers and crawlers see the same facts (3.2s)
  ✓  31 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta USD unsupported › es-MX: USD shipping, drawer progress and checkout capability (3.1s)
  ✓  32 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta USD unsupported › es-MX: USD free shipping needs no minimum; missing policy hides all quotes (1.4s)
  ✓  33 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (2.4s)
  ✓  34 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override (447ms)
  -  35 [chromium] › tests/e2e/theme-override.spec.ts:215:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -  36 [chromium] › tests/e2e/theme-override.spec.ts:240:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back

  2 skipped
  34 passed (1.9m)
--> themed E2E: THEME_PACKS=editorial-reference

Running 36 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/catalog-promotions.spec.ts:78:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.8s)
  ✓   2 [chromium] › tests/e2e/catalog-promotions.spec.ts:127:3 › en: follow books-only and matching category links through deactivation and deletion (6.3s)
  ✓   3 [chromium] › tests/e2e/catalog-promotions.spec.ts:201:3 › en: home and footer reach a named result past a page of legacy blanks (1.3s)
  ✓   4 [chromium] › tests/e2e/catalog-promotions.spec.ts:246:3 › en: #275 display variant, real stock and display-only fallback (3.3s)
  ✓   5 [chromium] › tests/e2e/catalog-promotions.spec.ts:78:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.1s)
  ✓   6 [chromium] › tests/e2e/catalog-promotions.spec.ts:127:3 › es-MX: follow books-only and matching category links through deactivation and deletion (5.8s)
  ✓   7 [chromium] › tests/e2e/catalog-promotions.spec.ts:201:3 › es-MX: home and footer reach a named result past a page of legacy blanks (1.7s)
  ✓   8 [chromium] › tests/e2e/catalog-promotions.spec.ts:246:3 › es-MX: #275 display variant, real stock and display-only fallback (3.0s)
  ✓   9 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: disabled › en: shoppers and crawlers see the same facts (2.7s)
  ✓  10 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: disabled › es-MX: shoppers and crawlers see the same facts (2.2s)
  ✓  11 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: configured demo draft › en: shoppers and crawlers see the same facts (2.5s)
  ✓  12 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: configured demo draft › es-MX: shoppers and crawlers see the same facts (2.1s)
  ✓  13 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: reviewed › en: shoppers and crawlers see the same facts (3.9s)
  ✓  14 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: reviewed › en: USD shipping, drawer progress and checkout capability (3.5s)
  ✓  15 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: reviewed › en: USD free shipping needs no minimum; missing policy hides all quotes (1.5s)
  ✓  16 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: reviewed › es-MX: shoppers and crawlers see the same facts (2.9s)
  ✓  17 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: reviewed › es-MX: USD shipping, drawer progress and checkout capability (3.7s)
  ✓  18 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: reviewed › es-MX: USD free shipping needs no minimum; missing policy hides all quotes (1.4s)
  ✓  19 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: unknown › en: shoppers and crawlers see the same facts (2.7s)
  ✓  20 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: unknown › es-MX: shoppers and crawlers see the same facts (2.3s)
  ✓  21 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta MXN › en: shoppers and crawlers see the same facts (3.9s)
  ✓  22 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta MXN › en: MXN shipping, drawer progress and checkout capability (4.0s)
  ✓  23 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta MXN › en: MXN free shipping needs no minimum; missing policy hides all quotes (1.5s)
  ✓  24 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta MXN › es-MX: shoppers and crawlers see the same facts (3.0s)
  ✓  25 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta MXN › es-MX: MXN shipping, drawer progress and checkout capability (3.4s)
  ✓  26 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta MXN › es-MX: MXN free shipping needs no minimum; missing policy hides all quotes (1.2s)
  ✓  27 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta USD unsupported › en: shoppers and crawlers see the same facts (4.1s)
  ✓  28 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta USD unsupported › en: USD shipping, drawer progress and checkout capability (4.0s)
  ✓  29 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta USD unsupported › en: USD free shipping needs no minimum; missing policy hides all quotes (1.3s)
  ✓  30 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta USD unsupported › es-MX: shoppers and crawlers see the same facts (3.4s)
  ✓  31 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta USD unsupported › es-MX: USD shipping, drawer progress and checkout capability (2.8s)
  ✓  32 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta USD unsupported › es-MX: USD free shipping needs no minimum; missing policy hides all quotes (1.4s)
  ✓  33 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (1.9s)
  -  34 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  ✓  35 [chromium] › tests/e2e/theme-override.spec.ts:215:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window (933ms)
  ✓  36 [chromium] › tests/e2e/theme-override.spec.ts:240:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back (595ms)

  1 skipped
  35 passed (1.9m)
    Themed Override E2E passed
ALL 9 VERIFICATION STAGES PASSED! Verification written to reports/FINAL_RELEASE_REPORT.md (copied to reports/latest.md)
```

### Command 3

- **command**: `set -e; cmp reports/FINAL_RELEASE_REPORT.md reports/latest.md; sha256sum reports/FINAL_RELEASE_REPORT.md reports/latest.md; cat reports/FINAL_RELEASE_REPORT.md`
- **date**: 2026-12-13T22:49:48.558Z
- **exit**: 0

```text
8218adf50316b4efbdb2ee5ee0e660990aff173a06c0ae81e77844362dd09520  reports/FINAL_RELEASE_REPORT.md
8218adf50316b4efbdb2ee5ee0e660990aff173a06c0ae81e77844362dd09520  reports/latest.md
# Milestone Release & Verification Report

Started: 2026-12-13 22:35:04 UTC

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
```

### Command 4

- **command**: `node "$CHECK_HEALTH"`
- **date**: 2026-12-13T22:49:49.155Z
- **exit**: 0

```text
Local owned PostgreSQL on 55483, version 16.16 migrations 30 disposable db count 0
Valid 0029: orders (assigned_to_user_id, created_at, id).
8026/api/v1/info 200
9002/minio/health/live 200
SMTP 1026: 220 greeting; capture only, no submission
Test port available: 3000
Test port available: 3100
Chromium 158.0.8127.0 video disabled for sandbox: true
```
