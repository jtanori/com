# command: npm run verify 2>&1
# revision: 25e0359 (+1 dirty)
# runner: sandbox
# date: 2026-12-13T00:03:36.944Z
# exit: 0

# GH-275 — VERIFICATION

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

## Command

- **command**: `npm run verify 2>&1`
- **date**: 2026-12-13T00:03:36.944Z
- **exit**: 0

```text

> commerce-starter@0.1.0 verify
> bash scripts/verify.sh

Commerce Starter verification — 2026-12-13 00:00:04 UTC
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

[design-system] palette: 20 finding(s)
[design-system] inline-style: 3 finding(s)
[design-system] raw-element: 24 finding(s)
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

 ✓ tests/unit/iss-156-access-inventory.test.ts (5 tests) 1136ms
   ✓ ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class  1107ms
 ✓ tests/unit/register-role-guard.test.ts (9 tests) 571ms
   ✓ registerUser role guard > exposes an explicit allowlist that excludes owner and collaborator  481ms
 ✓ tests/unit/verify.test.ts (14 tests) 338ms
 ✓ tests/unit/design-tokens.test.ts (276 tests) 262ms
 ✓ tests/unit/other-boundary-security.test.ts (4 tests) 233ms
 ✓ tests/unit/deliverable-download-boundaries.test.ts (4 tests) 208ms
 ✓ tests/unit/settings-audit.test.ts (9 tests) 94ms
stderr | tests/unit/admin-list-pagination.test.tsx > admin list routes execute SQL windows (real Drizzle query builder) > sessions requests 25 rows + lookahead, with offset and deterministic order
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/unit/admin-list-pagination.test.tsx (48 tests) 100ms
 ✓ tests/unit/surfaces/admin-contract.test.tsx (65 tests) 79ms
 ✓ tests/unit/email-scope-guards.test.ts (6 tests) 62ms
 ✓ tests/unit/email.test.ts (6 tests) 64ms
 ✓ tests/unit/i18n.test.ts (4 tests) 50ms
 ✓ tests/unit/component-catalog.test.ts (9 tests) 37ms
 ✓ tests/unit/llm-config.test.ts (22 tests) 36ms
 ✓ tests/unit/role-source-static.test.ts (6 tests) 40ms
 ✓ tests/unit/catalog-import-parser.test.ts (14 tests) 37ms
 ✓ tests/unit/newsletter-welcome-fail-closed.test.ts (4 tests) 42ms
 ✓ tests/unit/surfaces/palette-gate.test.ts (18 tests) 36ms
 ✓ tests/unit/legal-compliance.test.tsx (30 tests) 36ms
 ✓ tests/unit/settings-registry.test.ts (16 tests) 25ms
 ✓ tests/unit/booking-action-error-security.test.ts (1 test) 8ms
 ✓ tests/unit/empty-states/states.test.tsx (40 tests) 24ms
 ✓ tests/unit/platform-status.test.ts (11 tests) 23ms
 ✓ tests/unit/storefront-slot-usage.test.ts (14 tests) 23ms
 ✓ tests/unit/components/form-controls.test.tsx (50 tests) 20ms
 ✓ tests/unit/release-audit-checks.test.ts (37 tests) 18ms
 ✓ tests/unit/availability-time.test.ts (15 tests) 18ms
 ✓ tests/unit/csp-middleware.test.ts (9 tests) 17ms
 ✓ tests/unit/components/display.test.tsx (43 tests) 19ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx (5 tests) 15ms
 ✓ tests/unit/push-env.test.ts (41 tests) 15ms
 ✓ tests/unit/empty-states/image-upload.test.ts (31 tests) 13ms
 ✓ tests/unit/components/atom-contract.test.ts (16 tests) 14ms
 ✓ tests/unit/deploy-vercel.test.ts (26 tests) 14ms
stderr | tests/unit/components/button.test.tsx > Button > forwards rest props and refs to the native button
A button can only specify a formAction along with type="submit" or no type.

 ✓ tests/unit/components/button.test.tsx (33 tests) 14ms
 ✓ tests/unit/legal-review.test.tsx (9 tests) 13ms
 ✓ tests/unit/compliance-rendering.test.tsx (5 tests) 11ms
 ✓ tests/unit/surfaces/admin-nav.test.tsx (7 tests) 9ms
 ✓ tests/unit/product-create-action.test.ts (16 tests) 11ms
{"level":"warn","time":"2026-12-13T00:00:25.218Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"LLM endpoint returned HTTP 500"}
{"level":"warn","time":"2026-12-13T00:00:25.223Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T00:00:25.224Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T00:00:25.224Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider refused: cleartext_credential"}
{"level":"warn","time":"2026-12-13T00:00:25.225Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/unit/ai-deliverables-adapter-costs.test.ts (9 tests) 17ms
 ✓ tests/unit/pdp-split.test.tsx (5 tests) 10ms
 ✓ tests/unit/ready-llm-config.test.ts (5 tests) 9ms
 ✓ tests/unit/ai-deliverables-handler.test.ts (4 tests) 8ms
 ✓ tests/unit/components/structure.test.tsx (19 tests) 9ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts (9 tests) 6ms
 ✓ tests/unit/compliance-registry.test.ts (14 tests) 12ms
 ✓ tests/unit/commerce-screen-defaults.test.tsx (19 tests) 10ms
 ✓ tests/unit/contact-newsletter-actions.test.ts (5 tests) 6ms
 ✓ tests/unit/headless-cors.test.ts (9 tests) 8ms
 ✓ tests/unit/payments-outbound.test.ts (19 tests) 8ms
 ✓ tests/unit/storage-presign.test.ts (3 tests) 8ms
 ✓ tests/unit/backup-security.test.ts (5 tests) 7ms
 ✓ tests/unit/deploy-iss159.test.ts (22 tests) 8ms
 ✓ tests/unit/ai-deliverables.test.ts (3 tests) 7ms
 ✓ tests/unit/compliance-readiness.test.ts (25 tests) 8ms
 ✓ tests/unit/product-create-page.test.ts (2 tests) 6ms
 ✓ tests/unit/zod4-compat.test.ts (4 tests) 4ms
 ✓ tests/unit/rejection-limiter.test.ts (3 tests) 5ms
 ✓ tests/unit/email-provider.test.ts (22 tests) 5ms
 ✓ tests/unit/marketing-prompts.test.ts (10 tests) 6ms
 ✓ tests/unit/rls-migration-safety.test.ts (8 tests) 6ms
 ✓ tests/unit/theming.test.ts (4 tests) 5ms
 ✓ tests/unit/catalog-import-object-key.test.ts (5 tests) 3ms
 ✓ tests/unit/unsubscribe-token.test.ts (19 tests) 5ms
 ✓ tests/unit/evidence-hygiene.test.ts (11 tests) 4ms
 ✓ tests/unit/theme-pack.test.ts (3 tests) 4ms
 ✓ tests/unit/seo.test.ts (18 tests) 5ms
 ✓ tests/unit/catalog-browse-filters.test.ts (22 tests) 4ms
 ✓ tests/unit/pg-error-unwrap.test.ts (7 tests) 5ms
 ✓ tests/unit/local-provider.test.ts (53 tests) 4ms
 ✓ tests/unit/settings-values.test.ts (13 tests) 3ms
 ✓ tests/unit/no-pii-logs.test.ts (7 tests) 4ms
 ✓ tests/unit/compliance-source-static.test.ts (9 tests) 4ms
 ✓ tests/unit/ai-deliverables-cost-controls.test.ts (23 tests) 4ms
 ✓ tests/unit/logger.test.ts (3 tests) 3ms
 ✓ tests/unit/newsletter-csv.test.ts (9 tests) 4ms
 ✓ tests/unit/order-proof.test.ts (12 tests) 4ms
 ✓ tests/unit/migration-safety.test.ts (15 tests) 3ms
 ✓ tests/unit/incident-drill.test.ts (12 tests) 3ms
 ✓ tests/unit/openapi-spec.test.ts (8 tests) 3ms
 ✓ tests/unit/product-customizations.test.ts (10 tests) 3ms
 ✓ tests/unit/env-template-docs.test.ts (12 tests) 3ms
 ✓ tests/unit/csp.test.ts (8 tests) 2ms
 ✓ tests/unit/payments.test.ts (9 tests) 3ms
 ✓ tests/unit/smoke.test.ts (17 tests) 3ms
 ✓ tests/unit/api-error-security.test.ts (6 tests) 2ms
 ✓ tests/unit/deploy-preflight.test.ts (18 tests) 3ms
 ✓ tests/unit/deploy-rollback-policy.test.ts (12 tests) 2ms
 ✓ tests/unit/rate-limit-buckets.test.ts (11 tests) 2ms
 ✓ tests/unit/contact-inbox.test.ts (11 tests) 3ms
 ✓ tests/unit/email-transport.test.ts (10 tests) 2ms
 ✓ tests/unit/privacy-export.test.ts (4 tests) 2ms
 ✓ tests/unit/design-system-gate.test.ts (6 tests) 3ms
 ✓ tests/unit/session-token.test.ts (10 tests) 2ms
 ✓ tests/unit/production-guard.test.ts (7 tests) 2ms
 ✓ tests/unit/components/cn.test.ts (8 tests) 3ms
 ✓ tests/unit/availability-windows.test.ts (10 tests) 2ms
 ✓ tests/unit/catalog-import-token.test.ts (3 tests) 1ms
 ✓ tests/unit/contact-reconcile-args.test.ts (8 tests) 2ms
 ✓ tests/unit/totp.test.ts (4 tests) 2ms
 ✓ tests/unit/worker-route.test.ts (3 tests) 2ms
 ✓ tests/unit/migrate-contract-guard.test.ts (3 tests) 2ms
 ✓ tests/unit/theme-activation.test.ts (3 tests) 2ms
 ✓ tests/unit/direct-database-url.test.ts (4 tests) 1ms
 ✓ tests/unit/pricing.test.ts (7 tests) 2ms
 ✓ tests/unit/order-authorization.test.ts (14 tests) 2ms
 ✓ tests/unit/e2e-db-target.test.ts (6 tests) 1ms
 ✓ tests/unit/order-proof-env-guard.test.ts (6 tests) 5ms
 ✓ tests/unit/i18n-scanner.test.ts (6 tests) 2ms
 ✓ tests/unit/privacy-response-templates.test.ts (3 tests) 1ms
 ✓ tests/unit/csp-report.test.ts (4 tests) 1ms
 ✓ tests/unit/deploy-ci-assert.test.ts (6 tests) 3ms
 ✓ tests/unit/db-urls.test.ts (8 tests) 1ms
 ✓ tests/unit/checkout-navigation.test.ts (8 tests) 1ms
 ✓ tests/unit/owner-governance.test.ts (7 tests) 1ms
 ✓ tests/unit/owner-claim.test.ts (6 tests) 1ms
 ✓ tests/unit/screen-props.test.ts (4 tests) 1ms
 ✓ tests/unit/setup-wizard.test.ts (7 tests) 1ms
 ✓ tests/unit/permissions.test.ts (5 tests) 1ms
 ✓ tests/unit/settings-form-labels.test.tsx (5 tests) 1ms
 ✓ tests/unit/migration-phase.test.ts (5 tests) 1ms
 ✓ tests/unit/session-revocation-form.test.tsx (1 test) 1ms
 ✓ tests/unit/checkout-identity-source.test.ts (6 tests) 1ms
 ✓ tests/unit/contact-delivery-freeze.test.ts (5 tests) 1ms
 ✓ tests/unit/deliverable-authorization.test.ts (4 tests) 1ms
 ✓ tests/unit/privacy-business-days.test.ts (5 tests) 1ms
 ✓ tests/unit/screen-registry.test.ts (4 tests) 1ms
 ✓ tests/unit/jitsi.test.ts (3 tests) 1ms
 ✓ tests/unit/status-database-free-path.test.ts (4 tests) 1ms
 ✓ tests/unit/db-url-usage.test.ts (8 tests) 1ms
 ✓ tests/unit/privacy-requests.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-slots.test.ts (2 tests) 1ms
 ✓ tests/unit/privacy-deletion.test.ts (5 tests) 1ms
 ✓ tests/unit/deploy-state.test.ts (4 tests) 1ms
 ✓ tests/unit/surfaces/setup-nav-badge.test.ts (5 tests) 1ms
 ✓ tests/unit/n1-contract-check.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-0021-cutover.test.ts (2 tests) 1ms
 ✓ tests/unit/booking-migration-phase.test.ts (1 test) 1ms
 ✓ tests/unit/privacy-retention-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/store-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-state-machine.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-errors.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-rectification.test.ts (2 tests) 1ms
 ✓ tests/unit/postgres-js-url.test.ts (3 tests) 1ms
 ✓ tests/unit/deploy-evidence.test.ts (4 tests) 1ms
 ✓ tests/unit/legal-disclaimer.test.ts (3 tests) 0ms
 ✓ tests/unit/db-client-options.test.ts (3 tests) 1ms
 ✓ tests/unit/drill-cli.test.ts (2 tests) 0ms
 ✓ tests/unit/pagination-policy.test.ts (2 tests) 0ms
 ✓ tests/unit/booking-preference.test.ts (2 tests) 0ms
 ✓ tests/unit/storage.test.ts (1 test) 0ms
 ✓ tests/unit/jobs.test.ts (1 test) 0ms

 Test Files  152 passed (152)
      Tests  1859 passed (1859)
   Start at  00:00:17
   Duration  10.18s (transform 2.43s, setup 161ms, collect 4.48s, tests 4.13s, environment 3ms, prepare 238ms)

    Unit Tests passed
--> Running Gate 4: Integration Tests...

> commerce-starter@0.1.0 test:integration
> vitest run tests/integration


 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/legal-release.test.ts (7 tests) 8049ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > exits zero for demo drafts and one for the same live fixture, with a report  821ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > blocks missing MX fields, placeholders and unreviewed publications, then passes complete reviewed live data  932ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > returns BLOCK for unreachable DB or missing settings instead of inventing demo mode  749ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > release-audit writes the legal BLOCK section and exits nonzero; existing gates still execute  5414ms
{"level":"warn","time":"2026-12-13T00:00:38.960Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T00:00:39.292Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T00:00:40.289Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
 ✓ tests/integration/legal-bootstrap.test.ts (4 tests) 2826ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > blocks the pending audit contract while recording the legal bootstrap deferral  902ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > makes the mandatory post-migration gate decisive: missing settings BLOCK, seeded demo WARN, live drafts BLOCK, reviewed live PASS  1594ms
 ✓ tests/integration/release-audit.test.ts (4 tests) 1611ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > env-contract exits 0 on a valid production env and 1 on a missing BLOCK var  445ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > security-smoke exits 1 on a seeded secret log and 0 on a clean tree  375ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > migration-safety fixture exits 1 without an allow-destructive comment and 0 with it  448ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > verification-debt exits 1 with an open row and 0 when empty  342ms
 ✓ tests/integration/headless-api.test.ts (12 tests) 1137ms
 ✓ tests/integration/booking-engine.test.ts (7 tests) 1120ms
   ✓ Booking Engine Integration > enforces active-slot overlap exclusion at the database under concurrent inserts  1023ms
 ✓ tests/integration/fresh-database.test.ts (4 tests) 1085ms
   ✓ fresh-database detection (release bootstrap) > accepts a pending contract migration in preflight only before the first migration  892ms
 ✓ tests/integration/catalog-storefront.test.ts (23 tests) 725ms
 ✓ tests/integration/settings-configuration.test.ts (31 tests) 572ms
stderr | tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > session browse moves from first 25 to remaining records
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/integration/admin-list-pagination.test.tsx (17 tests) 671ms
 ✓ tests/integration/catalog-import-upload.test.ts (7 tests) 555ms
 ✓ tests/integration/checkout-consent.test.ts (17 tests) 573ms
 ✓ tests/integration/rls-policy-enforcement.test.ts (44 tests) 459ms
 ✓ tests/integration/session-revocation-race.test.ts (7 tests) 479ms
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

 ✓ tests/integration/contact-inbox.test.ts (19 tests) 434ms
 ✓ tests/integration/legal-documents.test.ts (8 tests) 378ms
 ✓ tests/integration/auth-mfa.test.ts (5 tests) 487ms
 ✓ tests/integration/session-revocation.test.ts (9 tests) 467ms
 ✓ tests/integration/rls-context.test.ts (7 tests) 393ms
 ✓ tests/integration/audit-immutability.test.ts (4 tests) 369ms
 ✓ tests/integration/rls-context-bridge.test.ts (4 tests) 364ms
 ✓ tests/integration/seeded-users.test.ts (5 tests) 321ms
 ✓ tests/integration/database-runtime-check.test.ts (2 tests) 357ms
 ✓ tests/integration/catalog-import.test.ts (16 tests) 270ms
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

 ✓ tests/integration/booking-email.test.ts (6 tests) 248ms
 ✓ tests/integration/account-deletion.test.ts (7 tests) 225ms
 ✓ tests/integration/auth.test.ts (5 tests) 216ms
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

 ✓ tests/integration/catalog.test.ts (6 tests) 187ms
 ✓ tests/integration/auth-session.test.ts (3 tests) 167ms
 ✓ tests/integration/legal-admin.test.ts (9 tests) 162ms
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

 ✓ tests/integration/inventory-stock-safety.test.ts (1 test) 166ms
 ✓ tests/integration/newsletter-lifecycle.test.ts (16 tests) 160ms
 ✓ tests/integration/contact-helpdesk.test.ts (7 tests) 149ms
 ✓ tests/integration/privacy-retention.test.ts (4 tests) 110ms
 ✓ tests/integration/payments-checkout.test.ts (2 tests) 102ms
 ✓ tests/integration/admin-actions.test.ts (24 tests) 86ms
{"level":"warn","time":"2026-12-13T00:00:58.157Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-BUDGET-1797120058104-b89bd6-1797120058104-b89bd6","reason":"order_budget","limit":1,"used":0,"requested":281,"dailyTokensUsed":"[redacted]"}
{"level":"warn","time":"2026-12-13T00:00:58.164Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-ORDER_CAP-1797120058104-b89bd6-1797120058104-b89bd6","reason":"order_budget","limit":8000,"used":8000,"requested":2271,"dailyTokensUsed":"[redacted]"}
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts (6 tests) 91ms
 ✓ tests/integration/rls-defense-prototype.test.ts (3 tests) 77ms
 ✓ tests/integration/newsletter.test.ts (8 tests) 79ms
 ✓ tests/integration/cart.test.ts (2 tests) 74ms
 ✓ tests/integration/session-signing.test.ts (6 tests) 66ms
 ✓ tests/integration/product-customizations.test.ts (5 tests) 67ms
 ✓ tests/integration/payments.test.ts (2 tests) 76ms
 ✓ tests/integration/privacy-rectification.test.ts (6 tests) 59ms
 ✓ tests/integration/webhooks.test.ts (2 tests) 48ms
 ✓ tests/integration/admin-rbac.test.ts (1 test) 49ms
 ✓ tests/integration/storage.test.ts (2 tests) 34ms
 ✓ tests/integration/privacy-requests.test.ts (7 tests) 46ms
 ✓ tests/integration/booking-preference.test.ts (4 tests) 47ms
 ✓ tests/integration/dashboard-sprint0.test.ts (8 tests) 43ms
 ✓ tests/integration/conekta-webhook-secret.test.ts (2 tests) 44ms
{"level":"warn","time":"2026-12-13T00:00:59.415Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/ai-deliverables.test.ts (1 test) 37ms
 ✓ tests/integration/email-verification.test.ts (7 tests) 34ms
 ✓ tests/integration/account-export.test.ts (4 tests) 35ms
 ✓ tests/integration/owner-governance.test.ts (6 tests) 40ms
 ✓ tests/integration/deliverables.test.ts (1 test) 30ms
 ✓ tests/integration/checkout.test.ts (1 test) 30ms
 ✓ tests/integration/contact-rate-limit.test.ts (9 tests) 30ms
{"level":"warn","time":"2026-12-13T00:00:59.834Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/worker-route.test.ts (1 test) 36ms
 ✓ tests/integration/booking-reminders.test.ts (1 test) 25ms
 ✓ tests/integration/product-image-contract.test.ts (3 tests) 25ms
 ✓ tests/integration/collaborators.test.ts (2 tests) 21ms
 ✓ tests/integration/deliverable-download-security.test.ts (3 tests) 21ms
 ✓ tests/integration/owner-bootstrap.test.ts (5 tests) 21ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx (36 tests) 17ms
 ✓ tests/integration/inventory.test.ts (3 tests) 16ms
 ✓ tests/integration/jobs.test.ts (2 tests) 20ms
 ✓ tests/integration/maintenance-mode.test.ts (8 tests) 13ms
 ✓ tests/integration/checkout-identity.test.ts (3 tests) 10ms
 ✓ tests/integration/post-payment-jobs.test.ts (1 test) 7ms
 ✓ tests/integration/email.test.ts (1 test) 9ms
 ✓ tests/integration/booking-expiry.test.ts (1 test) 6ms
 ✓ tests/integration/db.test.ts (4 tests) 5ms
 ✓ tests/integration/admin-product.test.ts (1 test) 4ms

 Test Files  73 passed (73)
      Tests  521 passed (521)
   Start at  00:00:28
   Duration  31.79s (transform 2.06s, setup 93ms, collect 3.78s, tests 27.07s, environment 2ms, prepare 159ms)

    Integration Tests passed
--> Running Gate 5: Next.js App Router Build...

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 63ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 2.0s
  Running TypeScript ...
  Finished TypeScript in 4.8s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 125ms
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

Running 112 tests using 1 worker

  ✓    1 [chromium] › tests/e2e/admin-arco.spec.ts:72:1 › records a rectification request and corrects an open order (2.2s)
  ✓    2 [chromium] › tests/e2e/admin-booking-preference.spec.ts:61:3 › per-user booking preference (ISS-216) › collaborator off hides My Sessions/My Calendar and the dashboard cards (2.9s)
  ✓    3 [chromium] › tests/e2e/admin-booking-preference.spec.ts:90:3 › per-user booking preference (ISS-216) › admin off hides only the personal surfaces, not admin Sessions or KPIs (2.2s)
  ✓    4 [chromium] › tests/e2e/admin-configuration.spec.ts:20:3 › Admin configuration E2E (ISS-182) › renders the three tiers and shows where each value comes from (1.1s)
  ✓    5 [chromium] › tests/e2e/admin-configuration.spec.ts:44:3 › Admin configuration E2E (ISS-182) › saves a budget change and applies it on the next request (2.3s)
  ✓    6 [chromium] › tests/e2e/admin-configuration.spec.ts:75:3 › Admin configuration E2E (ISS-182) › the module switch follows the stored value, not the environment (2.2s)
  ✓    7 [chromium] › tests/e2e/admin-configuration.spec.ts:111:3 › Admin configuration E2E (ISS-182) › rejects an out-of-range value and does not persist it (1.1s)
  ✓    8 [chromium] › tests/e2e/admin-configuration.spec.ts:123:3 › Admin configuration E2E (ISS-182) › the setup wizard surfaces the seeded configuration for review (1.3s)
  ✓    9 [chromium] › tests/e2e/admin-inventory.spec.ts:4:3 › Admin Backoffice Inventory Adjustment E2E › authenticates as admin, navigates to inventory, and updates stock level (858ms)
  ✓   10 [chromium] › tests/e2e/admin-list-pagination.spec.ts:51:1 › products and orders page real filtered rows; a changed filter resets the page (3.3s)
  ✓   11 [chromium] › tests/e2e/admin-list-pagination.spec.ts:84:1 › pending list query streams the loading contract on page/filter navigation (2.1s)
[WebServer] ⨯ a [Error]: Failed query: select "bookings"."id", "bookings"."booking_number", "bookings"."order_id", "bookings"."order_item_id", "bookings"."variant_id", "bookings"."user_id", "bookings"."customer_email", "bookings"."customer_name", "bookings"."collaborator_id", "bookings"."scheduled_start_at", "bookings"."scheduled_end_at", "bookings"."duration_minutes", "bookings"."status", "bookings"."meeting_provider", "bookings"."meeting_room_name", "bookings"."meeting_url", "bookings"."voice_only_url", "bookings"."customer_notes", "bookings"."collaborator_notes", "bookings"."cancelled_by", "bookings"."cancel_reason", "bookings"."rescheduled_from_id", "bookings"."reminder_24h_sent_at", "bookings"."reminder_1h_sent_at", "bookings"."created_at", "bookings"."updated_at", "users"."email" from "bookings" left join "users" on "bookings"."collaborator_id" = "users"."id" where "bookings"."collaborator_id" = $1 order by "bookings"."scheduled_start_at" desc, "bookings"."id" asc limit $2
[WebServer] params: not-a-uuid,26
[WebServer]     at ao.queryWithCache (/home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:33434)
[WebServer]     at process.processTicksAndRejections (node:internal/process/task_queues:103:5)
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:35967
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/src_app_[locale]_admin_sessions_18n_ljnc82w7w._.js:1:4907 {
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
[WebServer]   digest: '598039442'
[WebServer] }
[WebServer] ⨯ a [Error]: Failed query: select "bookings"."id", "bookings"."booking_number", "bookings"."order_id", "bookings"."order_item_id", "bookings"."variant_id", "bookings"."user_id", "bookings"."customer_email", "bookings"."customer_name", "bookings"."collaborator_id", "bookings"."scheduled_start_at", "bookings"."scheduled_end_at", "bookings"."duration_minutes", "bookings"."status", "bookings"."meeting_provider", "bookings"."meeting_room_name", "bookings"."meeting_url", "bookings"."voice_only_url", "bookings"."customer_notes", "bookings"."collaborator_notes", "bookings"."cancelled_by", "bookings"."cancel_reason", "bookings"."rescheduled_from_id", "bookings"."reminder_24h_sent_at", "bookings"."reminder_1h_sent_at", "bookings"."created_at", "bookings"."updated_at", "users"."email" from "bookings" left join "users" on "bookings"."collaborator_id" = "users"."id" where "bookings"."collaborator_id" = $1 order by "bookings"."scheduled_start_at" desc, "bookings"."id" asc limit $2
[WebServer] params: not-a-uuid,26
[WebServer]     at ao.queryWithCache (/home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:33434)
[WebServer]     at process.processTicksAndRejections (node:internal/process/task_queues:103:5)
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:35967
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/src_app_[locale]_admin_sessions_18n_ljnc82w7w._.js:1:4907 {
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
[WebServer]   digest: '598039442'
[WebServer] }
  ✓   12 [chromium] › tests/e2e/admin-list-pagination.spec.ts:120:1 › query failure renders a recoverable list error, not empty or SQL details (1.4s)
  ✓   13 [chromium] › tests/e2e/admin-ops.spec.ts:20:3 › Admin ops screens E2E (ISS-117 P2/P3) › admin sees sessions, customers, jobs, deliverables, newsletter (2.5s)
  ✓   14 [chromium] › tests/e2e/admin-ops.spec.ts:67:3 › Admin ops screens E2E (ISS-117 P2/P3) › the LLM costs page redirects anonymous visitors to login (344ms)
  ✓   15 [chromium] › tests/e2e/admin-ops.spec.ts:72:3 › Admin ops screens E2E (ISS-117 P2/P3) › collaborators are denied every ops screen (2.5s)
  ✓   16 [chromium] › tests/e2e/admin-order-detail.spec.ts:63:3 › Admin order detail E2E › finds, views, fulfills, and cancels an order (1.3s)
  ✓   17 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:21:3 › admin product import storage fallback (GH-213b) › falls back to multipart when storage returns 503 for <= 4 MB files (2.0s)
  ✓   18 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:75:3 › admin product import storage fallback (GH-213b) › refuses multipart fallback and shows storage error for > 4 MB files (2.4s)
  ✓   19 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:122:3 › admin product import storage fallback (GH-213b) › falls back to multipart when object preview returns 503 for <= 4 MB files (2.0s)
  ✓   20 [chromium] › tests/e2e/admin-product-import.spec.ts:21:3 › admin product import (ISS-213) › previews and imports a CSV catalog (1.9s)
  ✓   21 [chromium] › tests/e2e/admin-product-import.spec.ts:93:3 › admin product import (ISS-213) › requires confirmation before deactivating an omitted variant (2.2s)
  ✓   22 [chromium] › tests/e2e/admin-product-prompts.spec.ts:17:3 › Admin product edit — Prompts tab E2E › renders 5 drafts and supports copy + download (1.4s)
  ✓   23 [chromium] › tests/e2e/admin-product-prompts.spec.ts:66:3 › Admin product edit — Prompts tab E2E › denies collaborators the product edit screens (859ms)
  ✓   24 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:23:3 › sessions filter follows the URL › clearing the filter also clears the select (1.4s)
  ✓   25 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:37:3 › sessions filter follows the URL › submitting after a clear does not resurrect the old filter (1.6s)
  ✓   26 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:28:3 › admin setup reminder (ISS-216) › the owner sees a labelled setup badge, not a bare dot (698ms)
  ✓   27 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:40:3 › admin setup reminder (ISS-216) › the setup badge never claims completion when setup is unfinished (615ms)
  ✓   28 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:47:3 › admin setup reminder (ISS-216) › keeps the original data-incomplete marker on the setup link (641ms)
  ✓   29 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:54:3 › admin setup reminder (ISS-216) › the setup link still navigates and stays owner-only (1.2s)
  ✓   30 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:62:3 › admin setup reminder (ISS-216) › a non-owner never sees the setup entry at all (1.1s)
  ✓   31 [chromium] › tests/e2e/admin-sidebar.spec.ts:27:3 › admin sidebar hierarchy (ISS-215) › admin sees the ordered groups and a live active state (1.4s)
  ✓   32 [chromium] › tests/e2e/admin-sidebar.spec.ts:53:3 › admin sidebar hierarchy (ISS-215) › active state follows client-side navigation (1.1s)
  ✓   33 [chromium] › tests/e2e/admin-sidebar.spec.ts:62:3 › admin sidebar hierarchy (ISS-215) › operations is collapsed unless one of its children is active (1.2s)
  ✓   34 [chromium] › tests/e2e/admin-sidebar.spec.ts:72:3 › admin sidebar hierarchy (ISS-215) › collaborator sees only overview, sales, and account (789ms)
  ✓   35 [chromium] › tests/e2e/admin-sidebar.spec.ts:84:3 › admin sidebar hierarchy (ISS-215) › owner sees the owner secondary group and the admin groups (846ms)
  ✓   36 [chromium] › tests/e2e/admin-sidebar.spec.ts:93:3 › admin sidebar hierarchy (ISS-215) › mobile rail keeps the same groups and test ids (850ms)
  ✓   37 [chromium] › tests/e2e/admin.spec.ts:5:3 › Admin Backoffice E2E › allows admin to log in and view inventory dashboard (613ms)
  ✓   38 [chromium] › tests/e2e/admin.spec.ts:17:3 › Admin Backoffice E2E › density control applies compact mode and persists it across reloads (964ms)
  ✓   39 [chromium] › tests/e2e/auth.spec.ts:4:3 › Authentication E2E › allows customer to log in and redirects appropriately (634ms)
  ✓   40 [chromium] › tests/e2e/auth.spec.ts:16:3 › Authentication E2E › rejects unauthorized access to admin dashboard (291ms)
  ✓   41 [chromium] › tests/e2e/catalog-pagination.spec.ts:81:3 › Catalog pagination (ISS-190) › splits the result set into 24 + 6 with no overlap (620ms)
  ✓   42 [chromium] › tests/e2e/catalog-pagination.spec.ts:111:3 › Catalog pagination (ISS-190) › preserves the search and sort when paging (735ms)
  ✓   43 [chromium] › tests/e2e/catalog-pagination.spec.ts:135:3 › Catalog pagination (ISS-190) › applying a filter resets to page 1 (898ms)
  ✓   44 [chromium] › tests/e2e/catalog-pagination.spec.ts:150:3 › Catalog pagination (ISS-190) › shows an honest out-of-range state instead of a fake empty catalog (736ms)
  ✓   45 [chromium] › tests/e2e/catalog-pagination.spec.ts:168:3 › Catalog pagination (ISS-190) › normalizes an invalid page value to page 1 (572ms)
  ✓   46 [chromium] › tests/e2e/catalog-pagination.spec.ts:176:3 › Catalog pagination (ISS-190) › keeps the two empty states distinct (492ms)
  ✓   47 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:24:3 › Catalog sale pricing & attribute facets (ISS-113) › shows a sale badge on the discounted seeded product card (550ms)
  ✓   48 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:36:3 › Catalog sale pricing & attribute facets (ISS-113) › shows no sale badge on a product without a compare-at price (352ms)
  ✓   49 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:45:3 › Catalog sale pricing & attribute facets (ISS-113) › filters the catalog by public attribute facets (1.2s)
  ✓   50 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:64:3 › Catalog sale pricing & attribute facets (ISS-113) › PDP renders the sale block and the attributes spec list (377ms)
  ✓   51 [chromium] › tests/e2e/checkout-consent.spec.ts:3:1 › checkout rejects missing consent even after browser validation is bypassed (1.5s)
  ✓   52 [chromium] › tests/e2e/checkout-journey.spec.ts:4:3 › Full Checkout & Order Confirmation E2E › completes end-to-end checkout and lands on order confirmation (1.1s)
  ✓   53 [chromium] › tests/e2e/checkout-payment-states.spec.ts:27:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_failed banner and keeps the form retryable (797ms)
  ✓   54 [chromium] › tests/e2e/checkout-payment-states.spec.ts:41:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner (742ms)
  ✓   55 [chromium] › tests/e2e/checkout-payment-states.spec.ts:51:3 › Checkout payment states (ISS-105 client half) › ignores payment params outside the allowlist (706ms)
  ✓   56 [chromium] › tests/e2e/checkout-payment-states.spec.ts:57:3 › Checkout payment states (ISS-105 client half) › unconfigured checkout lands on confirmation with the not-configured notice (1.1s)
  ✓   57 [chromium] › tests/e2e/contact-admin.spec.ts:16:3 › Contact inbox (ISS-167) › submitting the contact form persists the enquiry and it reaches the admin inbox (2.1s)
  ✓   58 [chromium] › tests/e2e/contact-admin.spec.ts:74:3 › Contact inbox (ISS-167) › admin can note, reply, assign, tag, filter and export (5.1s)
  ✓   59 [chromium] › tests/e2e/contact-admin.spec.ts:165:3 › Contact inbox (ISS-167) › honeypot submissions are dropped silently and never stored (1.3s)
  ✓   60 [chromium] › tests/e2e/iss-202-forms.spec.ts:13:1 › registration retains required fields and password validation (462ms)
  ✓   61 [chromium] › tests/e2e/iss-202-forms.spec.ts:25:1 › setup remains owner-only and renders its disclaimer (1.5s)
  ✓   62 [chromium] › tests/e2e/iss-202-forms.spec.ts:37:1 › admin creates a product with extended fields (1.4s)
  ✓   63 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six en documents with explicit draft status and footer links (1.5s)
  ✓   64 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six es-MX documents with explicit draft status and footer links (1.6s)
  ✓   65 [chromium] › tests/e2e/legal-pages.spec.ts:42:3 › Public legal documents (LEG-AC-02–05/11) › preserves cookie preferences after moving the document to server rendering (509ms)
  ✓   66 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:29:3 › Newsletter unsubscribe (ISS-127) › GET shows a masked confirmation without mutating; POST is idempotent (998ms)
  ✓   67 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:80:3 › Newsletter unsubscribe (ISS-127) › reports an address that was never subscribed as nothing to do (522ms)
  ✓   68 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:91:3 › Newsletter unsubscribe (ISS-127) › rejects a tampered token with its own explanation (338ms)
  ✓   69 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:103:3 › Newsletter unsubscribe (ISS-127) › explains an expired link instead of failing silently (359ms)
  ✓   70 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:119:3 › Newsletter unsubscribe (ISS-127) › is not indexable (128ms)
  ✓   71 [chromium] › tests/e2e/privacy-rights.spec.ts:22:3 › Privacy rights E2E › shows the email and deletion panels (779ms)
  ✓   72 [chromium] › tests/e2e/privacy-rights.spec.ts:28:3 › Privacy rights E2E › requests and cancels account deletion during the grace period (1.4s)
  ✓   73 [chromium] › tests/e2e/product-visibility-no-redeploy.spec.ts:32:3 › Admin-created products are visible without a redeploy › a product created in the admin appears on home, catalog page 1 and its PDP (2.0s)
  ✓   74 [chromium] › tests/e2e/seo-metadata.spec.ts:10:3 › SEO metadata, sitemap & robots (ISS-114) › serves /sitemap.xml with locale-prefixed product URLs and lastmod (97ms)
  ✓   75 [chromium] › tests/e2e/seo-metadata.spec.ts:25:3 › SEO metadata, sitemap & robots (ISS-114) › serves /robots.txt with the sensitive-route policy and sitemap reference (92ms)
  ✓   76 [chromium] › tests/e2e/seo-metadata.spec.ts:43:3 › SEO metadata, sitemap & robots (ISS-114) › PDP renders Product+Breadcrumb JSON-LD and OG/Twitter/canonical metadata (443ms)
  ✓   77 [chromium] › tests/e2e/seo-metadata.spec.ts:103:3 › SEO metadata, sitemap & robots (ISS-114) › catalog has one heading and ItemList in SSR and the settled DOM (477ms)
  ✓   78 [chromium] › tests/e2e/seo-metadata.spec.ts:119:3 › SEO metadata, sitemap & robots (ISS-114) › newsletter submit shows the success state (848ms)
[WebServer] {"level":"warn","time":"2026-12-13T00:02:47.997Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   79 [chromium] › tests/e2e/status-page.spec.ts:13:3 › Status page (ISS-164) › is public, reachable without a session, and names every component (398ms)
[WebServer] {"level":"warn","time":"2026-12-13T00:02:48.726Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   80 [chromium] › tests/e2e/status-page.spec.ts:33:3 › Status page (ISS-164) › is linked from the footer so it can be found without a URL (576ms)
[WebServer] {"level":"warn","time":"2026-12-13T00:02:49.248Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   81 [chromium] › tests/e2e/status-page.spec.ts:46:3 › Status page (ISS-164) › has a Spanish page and links it from the Spanish footer (557ms)
[WebServer] {"level":"warn","time":"2026-12-13T00:02:50.032Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   82 [chromium] › tests/e2e/status-page.spec.ts:60:3 › Status page (ISS-164) › renders for a signed-in visitor (806ms)
  ✓   83 [chromium] › tests/e2e/storefront.spec.ts:14:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders the localized home title in Spanish (366ms)
  ✓   84 [chromium] › tests/e2e/storefront.spec.ts:19:3 › Storefront Purchasing Journey & Cart Drawer E2E › accepts a custom home title but rejects a layout fallback or missing title (427ms)
  ✓   85 [chromium] › tests/e2e/storefront.spec.ts:37:3 › Storefront Purchasing Journey & Cart Drawer E2E › navigates landing page, views rich PDP, adds to cart (opening drawer), and visits cart (1.2s)
  ✓   86 [chromium] › tests/e2e/storefront.spec.ts:78:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders public institutional & legal pages and submits contact form (2.1s)
  ✓   87 [chromium] › tests/e2e/storefront.spec.ts:122:3 › Storefront Purchasing Journey & Cart Drawer E2E › shows the localized recovery link for an unknown storefront route (543ms)
  ✓   88 [chromium] › tests/e2e/streaming.spec.ts:5:3 › streamed-content assertion readiness › waits for a staged React segment to be removed (106ms)
  ✓   89 [chromium] › tests/e2e/streaming.spec.ts:15:3 › streamed-content assertion readiness › does not hide persistent duplicate headings or JSON-LD (302ms)
  ✓   90 [chromium] › tests/e2e/theme-fallback.spec.ts:4:3 › Theming fallback (no pack active) › renders the default hero, not a slot override (367ms)
  -   91 [chromium] › tests/e2e/theme-override.spec.ts:19:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  -   92 [chromium] › tests/e2e/theme-override.spec.ts:73:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -   93 [chromium] › tests/e2e/theme-override.spec.ts:98:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back
  ✓   94 [chromium] › tests/e2e/theme-token-contract.spec.ts:46:3 › Generated theme token runtime contract › server cookies switch shell and controls across presets/modes and survive reload without style injection (871ms)
[WebServer] {"level":"warn","time":"2026-12-13T00:02:56.745Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓   95 [chromium] › tests/e2e/theme-token-contract.spec.ts:88:3 › Generated theme token runtime contract › unknown cookies fall back to the configured preset and valid mode defaults (456ms)
  ✓   96 [chromium] › tests/e2e/theme-token-contract.spec.ts:102:3 › Default storefront mode › no cookie ignores the dark OS preference and defaults to light (449ms)
  ✓   97 [chromium] › tests/e2e/theme-token-contract.spec.ts:111:3 › Default storefront mode › an explicit system mode still follows the dark OS preference (411ms)
  ✓   98 [chromium] › tests/e2e/admin-list-recovery.spec.ts:23:1 › missing admin detail records retain HTTP 404 before any fallback streams (1.9s)
  ✓   99 [chromium] › tests/e2e/admin-list-recovery.spec.ts:38:1 › existing detail records still render after the pre-stream lookup (1.4s)
  ✓  100 [chromium] › tests/e2e/admin-list-recovery.spec.ts:73:1 › retry re-runs the real server query and recovers after the database fault clears (783ms)
  ✓  101 [chromium] › tests/e2e/admin-list-recovery.spec.ts:111:1 › capability denials are HTTP redirects before list loading can stream (547ms)
  ✓  102 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:51:1 › two tabs submit only intentional edits and keep both changes on the same tier (2.2s)
  ✓  103 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:83:1 › a stale edit cannot overwrite another tab; reload before explicitly restoring defaults (2.7s)
  ✓  104 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:122:1 › a failed editor read never turns defaults into an editable baseline (1.1s)
  ✓  105 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:143:1 › an audit failure rolls back the value, preserves the draft and permits one retry (842ms)
  ✓  106 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:167:1 › a session lost after load cannot save the draft (684ms)
  ✓  107 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:180:1 › a simulated refresh-pending result offers refresh only after a real commit (932ms)
  ✓  108 [chromium] › tests/e2e/legal-owner.spec.ts:59:1 › owner reviews, edits, withdraws and restores without silently republishing; shared legal DB stays untouched (7.9s)
  ✓  109 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › admin session cannot read either owner page or see owner navigation (902ms)
  ✓  110 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › customer session cannot read either owner page or see owner navigation (631ms)
  ✓  111 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › collaborator session cannot read either owner page or see owner navigation (920ms)
  ✓  112 [chromium] › tests/e2e/legal-outage.spec.ts:7:1 › cold-start legal settings failure keeps statutory disclosure visible instead of assuming MX is off (1.0s)

  3 skipped
  109 passed (2.3m)
    End-to-End Browser Journeys passed
--> Running Gate 6b: Themed Override E2E...

> commerce-starter@0.1.0 test:e2e:theme:screens
> bash scripts/theming/e2e-packs.sh

--> themed E2E: THEME_PACKS=atelier-sample

Running 3 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/theme-override.spec.ts:19:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override (682ms)
  -  2 [chromium] › tests/e2e/theme-override.spec.ts:73:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -  3 [chromium] › tests/e2e/theme-override.spec.ts:98:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back

  2 skipped
  1 passed (2.2s)
--> themed E2E: THEME_PACKS=editorial-reference

Running 3 tests using 1 worker

  -  1 [chromium] › tests/e2e/theme-override.spec.ts:19:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  ✓  2 [chromium] › tests/e2e/theme-override.spec.ts:73:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window (952ms)
  ✓  3 [chromium] › tests/e2e/theme-override.spec.ts:98:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back (616ms)

  1 skipped
  2 passed (3.5s)
    Themed Override E2E passed
ALL 9 VERIFICATION STAGES PASSED! Verification written to reports/FINAL_RELEASE_REPORT.md (copied to reports/latest.md)
```

## Appended 2026-12-13T00:04:01.874Z

- **command**: `cat reports/latest.md`
- **exit**: 0

```text
# Milestone Release & Verification Report

Started: 2026-12-13 00:00:04 UTC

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

## Appended 2026-12-13T00:04:01.874Z

- **command**: `npm run audit:settings 2>&1`
- **exit**: 0

```text

> commerce-starter@0.1.0 audit:settings
> tsx scripts/check-settings-audit.ts

[PASS] settings-documented (block): all 55 registry variables are declared in an env template
[WARN] settings-classified (warn): read but unclassified (classify in registry.ts or move to scripts/): ALLOW_DEMO_SEED, CONEKTA_SECRET_KEY, CSP_REPORT_ONLY, CSP_REPORT_URI, DATABASE_URL_UNPOOLED, DIRECT_DATABASE_URL, LOG_LEVEL, POSTGRES_URL, POSTGRES_URL_NON_POOLING, THEME_PACKS
[PASS] settings-no-dead-vars (block): 8 known-unread variables are recorded in SETTINGS-MATRIX §6; no new ones
[PASS] settings-no-ambient-admin-reads (block): no admin setting is read straight from process.env in src/
[PASS] settings-copy-translated (block): all 14 admin settings have labels and help text in messages/en.json + messages/es-MX.json
[PASS] settings-secrets-unrendered (block): 15 secrets carry no UI copy and cannot be rendered
[PASS] settings-module-default-off (block): generated deliverables default off and no source or migration seeds it on
[PASS] settings-classification (warn): 15 secret / 26 config var / 14 admin setting — record of truth: docs/operations/SETTINGS-MATRIX.md
Settings audit (category 13): passed
```

## Appended 2026-12-13T00:04:01.874Z

- **command**: `npx vitest run tests/integration/settings-configuration.test.ts tests/unit/upgrade-cache-invalidation.test.ts --reporter verbose 2>&1`
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > reads environment values as defaults when nothing is stored 5ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > persists an admin change and makes it win over a contradictory env value 14ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > writes one audit row per changed key with before and after 10ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > does not write an audit row when a value is unchanged 9ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > requires a matching version for every edit, including absence, without materializing no-ops 8ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > distinguishes absence, invalid stored null and an explicit override matching the env 13ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > rejects a stale reset atomically and audits a fresh reset only once 17ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > does not let an unreadable configuration object serve as an edit baseline 7ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > preserves unrelated keys when saving a subset 10ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > rejects an invalid value without writing anything 3ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > rejects an unknown setting key 2ms
 ✓ tests/integration/settings-configuration.test.ts > settings service against PostgreSQL (ISS-182) > refuses a non-admin actor 1ms
 ✓ tests/integration/settings-configuration.test.ts > LLM runtime bridge honours admin overrides (ISS-182) > applies a stored budget over the environment 6ms
 ✓ tests/integration/settings-configuration.test.ts > LLM runtime bridge honours admin overrides (ISS-182) > passes administrator-set model and base URL through to the provider config 20ms
 ✓ tests/integration/settings-configuration.test.ts > LLM runtime bridge honours admin overrides (ISS-182) > never leaks the API key into the synthesized env map from the database 2ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > is off by default with no stored configuration 2ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > is on once an admin enables it and a key is present 6ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > reports missing_provider_key instead of pretending the module works 7ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > allows a local base URL without a key 7ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for http://localhost:11434/v1 without a key 7ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for http://127.0.0.1:11434/v1 without a key 7ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for http://host.docker.internal:11434/v1 without a key 6ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for http://[::1]:11434/v1 without a key 6ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for https://api.openai.com/v1 without a key 6ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > agrees with the adapter for https://localhost.evil.example.com/v1 without a key 10ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > accepts the legacy OPENAI_API_KEY alias for a remote provider 6ms
 ✓ tests/integration/settings-configuration.test.ts > module policy gate (ISS-182) > reports a switched-off module as disabled, never as missing a key 6ms
 ✓ tests/integration/settings-configuration.test.ts > settings concurrency (#275 HIGH-03) > 'missing' row, 'same' keys: serialize writes in independent sessions 81ms
 ✓ tests/integration/settings-configuration.test.ts > settings concurrency (#275 HIGH-03) > 'missing' row, 'disjoint' keys: serialize writes in independent sessions 66ms
 ✓ tests/integration/settings-configuration.test.ts > settings concurrency (#275 HIGH-03) > 'existing' row, 'same' keys: serialize writes in independent sessions 11ms
 ✓ tests/integration/settings-configuration.test.ts > settings concurrency (#275 HIGH-03) > 'existing' row, 'disjoint' keys: serialize writes in independent sessions 11ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts > Next 16 cache invalidation after a successful mutation > expires the legal cache immediately 2ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts > Next 16 cache invalidation after a successful mutation > expires the settings cache immediately 2ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts > Next 16 cache invalidation after a successful mutation > a failed tag refresh after commit never replays the write 1ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts > Next 16 cache invalidation after a successful mutation > a failed path refresh after commit never replays the write 1ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts > Next 16 cache invalidation after a successful mutation > does not invalidate or leak database errors when a write fails 0ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts > Next 16 cache invalidation after a successful mutation > does not authorize null for either endpoint 0ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts > Next 16 cache invalidation after a successful mutation > does not authorize {"role":"customer"} for either endpoint 0ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts > Next 16 cache invalidation after a successful mutation > does not authorize {"role":"collaborator"} for either endpoint 0ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts > Next 16 cache invalidation after a successful mutation > does not accept actor or database overrides in a patch 0ms

 Test Files  2 passed (2)
      Tests  40 passed (40)
   Start at  00:03:59
   Duration  2.00s (transform 321ms, setup 24ms, collect 864ms, tests 739ms, environment 0ms, prepare 107ms)
```

## Appended 2026-12-13T01:18:27.892Z

- **command**: `git rev-parse HEAD && git status --porcelain && npm run verify 2>&1`
- **exit**: 0

```text
261d0e894812e4f45c133643ce774ef23212dc2e
?? docs/planning/issues/GH-275-shared-storefront.md

> commerce-starter@0.1.0 verify
> bash scripts/verify.sh

Commerce Starter verification — 2026-12-13 01:13:36 UTC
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

[design-system] palette: 20 finding(s)
[design-system] inline-style: 3 finding(s)
[design-system] raw-element: 24 finding(s)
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

 ✓ tests/unit/iss-156-access-inventory.test.ts (5 tests) 1150ms
   ✓ ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class  1123ms
 ✓ tests/unit/register-role-guard.test.ts (9 tests) 571ms
   ✓ registerUser role guard > exposes an explicit allowlist that excludes owner and collaborator  476ms
 ✓ tests/unit/verify.test.ts (14 tests) 399ms
 ✓ tests/unit/design-tokens.test.ts (276 tests) 280ms
 ✓ tests/unit/other-boundary-security.test.ts (4 tests) 258ms
 ✓ tests/unit/deliverable-download-boundaries.test.ts (4 tests) 239ms
stderr | tests/unit/admin-list-pagination.test.tsx > admin list routes execute SQL windows (real Drizzle query builder) > sessions requests 25 rows + lookahead, with offset and deterministic order
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/unit/admin-list-pagination.test.tsx (48 tests) 110ms
 ✓ tests/unit/surfaces/admin-contract.test.tsx (65 tests) 85ms
 ✓ tests/unit/settings-audit.test.ts (9 tests) 97ms
 ✓ tests/unit/email.test.ts (6 tests) 68ms
 ✓ tests/unit/i18n.test.ts (4 tests) 45ms
 ✓ tests/unit/email-scope-guards.test.ts (6 tests) 65ms
 ✓ tests/unit/component-catalog.test.ts (9 tests) 34ms
 ✓ tests/unit/surfaces/palette-gate.test.ts (18 tests) 35ms
 ✓ tests/unit/catalog-import-parser.test.ts (14 tests) 42ms
 ✓ tests/unit/empty-states/states.test.tsx (40 tests) 25ms
 ✓ tests/unit/role-source-static.test.ts (6 tests) 45ms
 ✓ tests/unit/legal-compliance.test.tsx (30 tests) 37ms
 ✓ tests/unit/newsletter-welcome-fail-closed.test.ts (4 tests) 38ms
 ✓ tests/unit/llm-config.test.ts (22 tests) 42ms
 ✓ tests/unit/settings-registry.test.ts (16 tests) 30ms
 ✓ tests/unit/ai-deliverables-handler.test.ts (4 tests) 8ms
 ✓ tests/unit/storefront-slot-usage.test.ts (14 tests) 41ms
 ✓ tests/unit/platform-status.test.ts (11 tests) 23ms
 ✓ tests/unit/components/form-controls.test.tsx (50 tests) 23ms
 ✓ tests/unit/release-audit-checks.test.ts (37 tests) 18ms
 ✓ tests/unit/legal-review.test.tsx (9 tests) 13ms
 ✓ tests/unit/availability-time.test.ts (15 tests) 18ms
 ✓ tests/unit/surfaces/admin-nav.test.tsx (7 tests) 14ms
 ✓ tests/unit/product-create-action.test.ts (16 tests) 11ms
 ✓ tests/unit/csp-middleware.test.ts (9 tests) 17ms
stderr | tests/unit/components/button.test.tsx > Button > forwards rest props and refs to the native button
A button can only specify a formAction along with type="submit" or no type.

 ✓ tests/unit/components/button.test.tsx (33 tests) 15ms
 ✓ tests/unit/compliance-rendering.test.tsx (5 tests) 13ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx (5 tests) 20ms
 ✓ tests/unit/components/display.test.tsx (43 tests) 23ms
 ✓ tests/unit/push-env.test.ts (41 tests) 14ms
 ✓ tests/unit/components/structure.test.tsx (19 tests) 9ms
 ✓ tests/unit/deploy-vercel.test.ts (26 tests) 14ms
 ✓ tests/unit/components/atom-contract.test.ts (16 tests) 14ms
 ✓ tests/unit/empty-states/image-upload.test.ts (33 tests) 14ms
 ✓ tests/unit/catalog-browse-filters.test.ts (23 tests) 5ms
 ✓ tests/unit/product-create-page.test.ts (2 tests) 26ms
 ✓ tests/unit/pdp-split.test.tsx (5 tests) 10ms
{"level":"warn","time":"2026-12-13T01:13:59.684Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"LLM endpoint returned HTTP 500"}
{"level":"warn","time":"2026-12-13T01:13:59.686Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T01:13:59.687Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T01:13:59.688Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider refused: cleartext_credential"}
{"level":"warn","time":"2026-12-13T01:13:59.688Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/unit/ai-deliverables-adapter-costs.test.ts (9 tests) 12ms
 ✓ tests/unit/ready-llm-config.test.ts (5 tests) 9ms
 ✓ tests/unit/deliverable-authorization.test.ts (4 tests) 2ms
 ✓ tests/unit/order-proof.test.ts (12 tests) 3ms
 ✓ tests/unit/ai-deliverables.test.ts (3 tests) 7ms
 ✓ tests/unit/headless-cors.test.ts (9 tests) 8ms
 ✓ tests/unit/payments-outbound.test.ts (19 tests) 8ms
 ✓ tests/unit/booking-action-error-security.test.ts (1 test) 8ms
 ✓ tests/unit/commerce-screen-defaults.test.tsx (19 tests) 8ms
 ✓ tests/unit/deploy-iss159.test.ts (22 tests) 7ms
 ✓ tests/unit/backup-security.test.ts (5 tests) 8ms
 ✓ tests/unit/storage-presign.test.ts (3 tests) 7ms
 ✓ tests/unit/compliance-readiness.test.ts (25 tests) 12ms
 ✓ tests/unit/deploy-rollback-policy.test.ts (12 tests) 2ms
 ✓ tests/unit/compliance-registry.test.ts (14 tests) 7ms
 ✓ tests/unit/marketing-prompts.test.ts (10 tests) 8ms
 ✓ tests/unit/openapi-spec.test.ts (10 tests) 5ms
 ✓ tests/unit/contact-newsletter-actions.test.ts (5 tests) 6ms
 ✓ tests/unit/theming.test.ts (4 tests) 5ms
 ✓ tests/unit/rls-migration-safety.test.ts (8 tests) 6ms
 ✓ tests/unit/email-provider.test.ts (22 tests) 6ms
 ✓ tests/unit/zod4-compat.test.ts (4 tests) 6ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts (9 tests) 9ms
 ✓ tests/unit/theme-pack.test.ts (3 tests) 4ms
 ✓ tests/unit/rejection-limiter.test.ts (3 tests) 5ms
 ✓ tests/unit/seo.test.ts (18 tests) 5ms
 ✓ tests/unit/unsubscribe-token.test.ts (19 tests) 5ms
 ✓ tests/unit/evidence-hygiene.test.ts (11 tests) 5ms
 ✓ tests/unit/incident-drill.test.ts (12 tests) 3ms
 ✓ tests/unit/local-provider.test.ts (53 tests) 4ms
 ✓ tests/unit/no-pii-logs.test.ts (7 tests) 4ms
 ✓ tests/unit/compliance-source-static.test.ts (9 tests) 4ms
 ✓ tests/unit/ai-deliverables-cost-controls.test.ts (23 tests) 4ms
 ✓ tests/unit/pg-error-unwrap.test.ts (7 tests) 7ms
 ✓ tests/unit/newsletter-csv.test.ts (9 tests) 4ms
 ✓ tests/unit/deploy-preflight.test.ts (18 tests) 3ms
 ✓ tests/unit/catalog-import-object-key.test.ts (5 tests) 3ms
 ✓ tests/unit/payments.test.ts (9 tests) 3ms
 ✓ tests/unit/logger.test.ts (3 tests) 3ms
 ✓ tests/unit/migration-safety.test.ts (15 tests) 4ms
 ✓ tests/unit/theme-activation.test.ts (3 tests) 2ms
 ✓ tests/unit/env-template-docs.test.ts (12 tests) 3ms
 ✓ tests/unit/product-customizations.test.ts (10 tests) 3ms
 ✓ tests/unit/settings-values.test.ts (13 tests) 3ms
 ✓ tests/unit/smoke.test.ts (17 tests) 3ms
 ✓ tests/unit/rate-limit-buckets.test.ts (11 tests) 3ms
 ✓ tests/unit/email-transport.test.ts (10 tests) 3ms
 ✓ tests/unit/session-token.test.ts (10 tests) 2ms
 ✓ tests/unit/contact-inbox.test.ts (11 tests) 3ms
 ✓ tests/unit/csp.test.ts (8 tests) 2ms
 ✓ tests/unit/design-system-gate.test.ts (6 tests) 2ms
 ✓ tests/unit/privacy-export.test.ts (4 tests) 2ms
 ✓ tests/unit/components/cn.test.ts (8 tests) 7ms
 ✓ tests/unit/api-error-security.test.ts (6 tests) 2ms
 ✓ tests/unit/totp.test.ts (4 tests) 2ms
 ✓ tests/unit/migrate-contract-guard.test.ts (3 tests) 2ms
 ✓ tests/unit/i18n-scanner.test.ts (6 tests) 2ms
 ✓ tests/unit/order-authorization.test.ts (14 tests) 2ms
 ✓ tests/unit/pricing.test.ts (7 tests) 3ms
 ✓ tests/unit/order-proof-env-guard.test.ts (6 tests) 2ms
 ✓ tests/unit/availability-windows.test.ts (10 tests) 2ms
 ✓ tests/unit/contact-reconcile-args.test.ts (8 tests) 2ms
 ✓ tests/unit/production-guard.test.ts (7 tests) 2ms
 ✓ tests/unit/worker-route.test.ts (3 tests) 2ms
 ✓ tests/unit/checkout-navigation.test.ts (8 tests) 1ms
 ✓ tests/unit/screen-props.test.ts (4 tests) 1ms
 ✓ tests/unit/deploy-ci-assert.test.ts (6 tests) 1ms
 ✓ tests/unit/db-urls.test.ts (8 tests) 1ms
 ✓ tests/unit/owner-claim.test.ts (6 tests) 1ms
 ✓ tests/unit/owner-governance.test.ts (7 tests) 1ms
 ✓ tests/unit/setup-wizard.test.ts (7 tests) 1ms
 ✓ tests/unit/catalog-import-token.test.ts (3 tests) 1ms
 ✓ tests/unit/permissions.test.ts (5 tests) 1ms
 ✓ tests/unit/privacy-response-templates.test.ts (3 tests) 1ms
 ✓ tests/unit/csp-report.test.ts (4 tests) 1ms
 ✓ tests/unit/settings-form-labels.test.tsx (5 tests) 1ms
 ✓ tests/unit/e2e-db-target.test.ts (6 tests) 1ms
 ✓ tests/unit/status-database-free-path.test.ts (4 tests) 1ms
 ✓ tests/unit/checkout-identity-source.test.ts (6 tests) 1ms
 ✓ tests/unit/direct-database-url.test.ts (4 tests) 1ms
 ✓ tests/unit/contact-delivery-freeze.test.ts (5 tests) 1ms
 ✓ tests/unit/session-revocation-form.test.tsx (1 test) 1ms
 ✓ tests/unit/jitsi.test.ts (3 tests) 1ms
 ✓ tests/unit/migration-phase.test.ts (5 tests) 1ms
 ✓ tests/unit/privacy-deletion.test.ts (5 tests) 1ms
 ✓ tests/unit/db-url-usage.test.ts (8 tests) 1ms
 ✓ tests/unit/privacy-business-days.test.ts (5 tests) 1ms
 ✓ tests/unit/deploy-state.test.ts (4 tests) 1ms
 ✓ tests/unit/screen-registry.test.ts (4 tests) 1ms
 ✓ tests/unit/booking-0021-cutover.test.ts (2 tests) 1ms
 ✓ tests/unit/surfaces/setup-nav-badge.test.ts (5 tests) 1ms
 ✓ tests/unit/booking-slots.test.ts (2 tests) 1ms
 ✓ tests/unit/booking-migration-phase.test.ts (1 test) 1ms
 ✓ tests/unit/privacy-retention-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/db-client-options.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-errors.test.ts (3 tests) 1ms
 ✓ tests/unit/store-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-state-machine.test.ts (3 tests) 1ms
 ✓ tests/unit/n1-contract-check.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-requests.test.ts (3 tests) 1ms
 ✓ tests/unit/postgres-js-url.test.ts (3 tests) 1ms
 ✓ tests/unit/deploy-evidence.test.ts (4 tests) 1ms
 ✓ tests/unit/legal-disclaimer.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-rectification.test.ts (2 tests) 1ms
 ✓ tests/unit/pagination-policy.test.ts (2 tests) 0ms
 ✓ tests/unit/drill-cli.test.ts (2 tests) 0ms
 ✓ tests/unit/booking-preference.test.ts (2 tests) 0ms
 ✓ tests/unit/storage.test.ts (1 test) 0ms
 ✓ tests/unit/jobs.test.ts (1 test) 0ms

 Test Files  152 passed (152)
      Tests  1864 passed (1864)
   Start at  01:13:51
   Duration  10.93s (transform 2.64s, setup 177ms, collect 4.73s, tests 4.39s, environment 4ms, prepare 115ms)

    Unit Tests passed
--> Running Gate 4: Integration Tests...

> commerce-starter@0.1.0 test:integration
> vitest run tests/integration


 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/legal-release.test.ts (7 tests) 8510ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > exits zero for demo drafts and one for the same live fixture, with a report  860ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > blocks missing MX fields, placeholders and unreviewed publications, then passes complete reviewed live data  965ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > returns BLOCK for unreachable DB or missing settings instead of inventing demo mode  755ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > release-audit writes the legal BLOCK section and exits nonzero; existing gates still execute  5802ms
{"level":"warn","time":"2026-12-13T01:14:14.094Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T01:14:14.470Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T01:14:15.495Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
 ✓ tests/integration/legal-bootstrap.test.ts (4 tests) 2896ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > blocks the pending audit contract while recording the legal bootstrap deferral  922ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > makes the mandatory post-migration gate decisive: missing settings BLOCK, seeded demo WARN, live drafts BLOCK, reviewed live PASS  1624ms
 ✓ tests/integration/release-audit.test.ts (4 tests) 1652ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > env-contract exits 0 on a valid production env and 1 on a missing BLOCK var  462ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > security-smoke exits 1 on a seeded secret log and 0 on a clean tree  376ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > migration-safety fixture exits 1 without an allow-destructive comment and 0 with it  464ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > verification-debt exits 1 with an open row and 0 when empty  348ms
 ✓ tests/integration/headless-api.test.ts (12 tests) 1224ms
 ✓ tests/integration/fresh-database.test.ts (4 tests) 1083ms
   ✓ fresh-database detection (release bootstrap) > accepts a pending contract migration in preflight only before the first migration  899ms
 ✓ tests/integration/product-image-contract.test.ts (14 tests) 1007ms
 ✓ tests/integration/catalog-storefront.test.ts (26 tests) 854ms
stderr | tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > session browse moves from first 25 to remaining records
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/integration/admin-list-pagination.test.tsx (17 tests) 645ms
 ✓ tests/integration/catalog-import-upload.test.ts (7 tests) 555ms
 ✓ tests/integration/checkout-consent.test.ts (17 tests) 538ms
 ✓ tests/integration/settings-configuration.test.ts (31 tests) 551ms
 ✓ tests/integration/catalog-titles.test.ts (6 tests) 422ms
 ✓ tests/integration/rls-policy-enforcement.test.ts (44 tests) 461ms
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

 ✓ tests/integration/contact-inbox.test.ts (19 tests) 421ms
 ✓ tests/integration/auth-mfa.test.ts (5 tests) 449ms
 ✓ tests/integration/legal-documents.test.ts (8 tests) 404ms
 ✓ tests/integration/session-revocation-race.test.ts (7 tests) 470ms
 ✓ tests/integration/session-revocation.test.ts (9 tests) 454ms
 ✓ tests/integration/rls-context.test.ts (7 tests) 390ms
 ✓ tests/integration/audit-immutability.test.ts (4 tests) 388ms
 ✓ tests/integration/rls-context-bridge.test.ts (4 tests) 362ms
 ✓ tests/integration/database-runtime-check.test.ts (2 tests) 342ms
 ✓ tests/integration/seeded-users.test.ts (5 tests) 323ms
 ✓ tests/integration/catalog-import.test.ts (16 tests) 261ms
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

 ✓ tests/integration/booking-email.test.ts (6 tests) 298ms
 ✓ tests/integration/account-deletion.test.ts (7 tests) 248ms
 ✓ tests/integration/auth.test.ts (5 tests) 241ms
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

 ✓ tests/integration/catalog.test.ts (6 tests) 195ms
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

 ✓ tests/integration/inventory-stock-safety.test.ts (1 test) 166ms
 ✓ tests/integration/auth-session.test.ts (3 tests) 182ms
 ✓ tests/integration/legal-admin.test.ts (9 tests) 168ms
 ✓ tests/integration/contact-helpdesk.test.ts (7 tests) 146ms
 ✓ tests/integration/newsletter-lifecycle.test.ts (16 tests) 157ms
 ✓ tests/integration/privacy-retention.test.ts (4 tests) 110ms
 ✓ tests/integration/cart.test.ts (2 tests) 116ms
 ✓ tests/integration/admin-actions.test.ts (24 tests) 95ms
 ✓ tests/integration/booking-engine.test.ts (7 tests) 153ms
 ✓ tests/integration/payments-checkout.test.ts (2 tests) 75ms
{"level":"warn","time":"2026-12-13T01:14:34.526Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-BUDGET-1797124474467-6b19ae-1797124474467-6b19ae","reason":"order_budget","limit":1,"used":0,"requested":281,"dailyTokensUsed":"[redacted]"}
{"level":"warn","time":"2026-12-13T01:14:34.534Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-ORDER_CAP-1797124474467-6b19ae-1797124474467-6b19ae","reason":"order_budget","limit":8000,"used":8000,"requested":2271,"dailyTokensUsed":"[redacted]"}
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts (6 tests) 98ms
 ✓ tests/integration/rls-defense-prototype.test.ts (3 tests) 93ms
 ✓ tests/integration/admin-rbac.test.ts (1 test) 52ms
 ✓ tests/integration/newsletter.test.ts (8 tests) 75ms
 ✓ tests/integration/session-signing.test.ts (6 tests) 67ms
 ✓ tests/integration/product-customizations.test.ts (5 tests) 68ms
 ✓ tests/integration/payments.test.ts (2 tests) 58ms
 ✓ tests/integration/webhooks.test.ts (2 tests) 54ms
 ✓ tests/integration/privacy-rectification.test.ts (6 tests) 58ms
 ✓ tests/integration/dashboard-sprint0.test.ts (8 tests) 49ms
 ✓ tests/integration/privacy-requests.test.ts (7 tests) 44ms
 ✓ tests/integration/booking-preference.test.ts (4 tests) 58ms
 ✓ tests/integration/conekta-webhook-secret.test.ts (2 tests) 69ms
{"level":"warn","time":"2026-12-13T01:14:35.715Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/ai-deliverables.test.ts (1 test) 37ms
 ✓ tests/integration/owner-governance.test.ts (6 tests) 40ms
 ✓ tests/integration/account-export.test.ts (4 tests) 40ms
{"level":"warn","time":"2026-12-13T01:14:35.940Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/worker-route.test.ts (1 test) 47ms
 ✓ tests/integration/deliverables.test.ts (1 test) 39ms
 ✓ tests/integration/email-verification.test.ts (7 tests) 37ms
 ✓ tests/integration/contact-rate-limit.test.ts (9 tests) 29ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx (36 tests) 21ms
 ✓ tests/integration/checkout.test.ts (1 test) 30ms
 ✓ tests/integration/storage.test.ts (2 tests) 30ms
 ✓ tests/integration/booking-reminders.test.ts (1 test) 27ms
 ✓ tests/integration/collaborators.test.ts (2 tests) 27ms
 ✓ tests/integration/owner-bootstrap.test.ts (5 tests) 20ms
 ✓ tests/integration/inventory.test.ts (3 tests) 17ms
 ✓ tests/integration/deliverable-download-security.test.ts (3 tests) 19ms
 ✓ tests/integration/jobs.test.ts (2 tests) 18ms
 ✓ tests/integration/maintenance-mode.test.ts (8 tests) 13ms
 ✓ tests/integration/email.test.ts (1 test) 9ms
 ✓ tests/integration/checkout-identity.test.ts (3 tests) 11ms
 ✓ tests/integration/post-payment-jobs.test.ts (1 test) 8ms
 ✓ tests/integration/booking-expiry.test.ts (1 test) 7ms
 ✓ tests/integration/db.test.ts (4 tests) 6ms
 ✓ tests/integration/admin-product.test.ts (1 test) 5ms

 Test Files  74 passed (74)
      Tests  541 passed (541)
   Start at  01:14:03
   Duration  33.56s (transform 2.32s, setup 126ms, collect 4.14s, tests 28.39s, environment 2ms, prepare 206ms)

    Integration Tests passed
--> Running Gate 5: Next.js App Router Build...

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 54ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 2.1s
  Running TypeScript ...
  Finished TypeScript in 6.7s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 120ms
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

Running 118 tests using 1 worker

  ✓    1 [chromium] › tests/e2e/admin-arco.spec.ts:72:1 › records a rectification request and corrects an open order (2.2s)
  ✓    2 [chromium] › tests/e2e/admin-booking-preference.spec.ts:61:3 › per-user booking preference (ISS-216) › collaborator off hides My Sessions/My Calendar and the dashboard cards (3.1s)
  ✓    3 [chromium] › tests/e2e/admin-booking-preference.spec.ts:90:3 › per-user booking preference (ISS-216) › admin off hides only the personal surfaces, not admin Sessions or KPIs (2.3s)
  ✓    4 [chromium] › tests/e2e/admin-configuration.spec.ts:20:3 › Admin configuration E2E (ISS-182) › renders the three tiers and shows where each value comes from (1.1s)
  ✓    5 [chromium] › tests/e2e/admin-configuration.spec.ts:44:3 › Admin configuration E2E (ISS-182) › saves a budget change and applies it on the next request (2.3s)
  ✓    6 [chromium] › tests/e2e/admin-configuration.spec.ts:75:3 › Admin configuration E2E (ISS-182) › the module switch follows the stored value, not the environment (2.4s)
  ✓    7 [chromium] › tests/e2e/admin-configuration.spec.ts:111:3 › Admin configuration E2E (ISS-182) › rejects an out-of-range value and does not persist it (1.2s)
  ✓    8 [chromium] › tests/e2e/admin-configuration.spec.ts:123:3 › Admin configuration E2E (ISS-182) › the setup wizard surfaces the seeded configuration for review (1.4s)
  ✓    9 [chromium] › tests/e2e/admin-inventory.spec.ts:4:3 › Admin Backoffice Inventory Adjustment E2E › authenticates as admin, navigates to inventory, and updates stock level (916ms)
  ✓   10 [chromium] › tests/e2e/admin-list-pagination.spec.ts:51:1 › products and orders page real filtered rows; a changed filter resets the page (2.5s)
  ✓   11 [chromium] › tests/e2e/admin-list-pagination.spec.ts:84:1 › pending list query streams the loading contract on page/filter navigation (2.1s)
[WebServer] ⨯ a [Error]: Failed query: select "bookings"."id", "bookings"."booking_number", "bookings"."order_id", "bookings"."order_item_id", "bookings"."variant_id", "bookings"."user_id", "bookings"."customer_email", "bookings"."customer_name", "bookings"."collaborator_id", "bookings"."scheduled_start_at", "bookings"."scheduled_end_at", "bookings"."duration_minutes", "bookings"."status", "bookings"."meeting_provider", "bookings"."meeting_room_name", "bookings"."meeting_url", "bookings"."voice_only_url", "bookings"."customer_notes", "bookings"."collaborator_notes", "bookings"."cancelled_by", "bookings"."cancel_reason", "bookings"."rescheduled_from_id", "bookings"."reminder_24h_sent_at", "bookings"."reminder_1h_sent_at", "bookings"."created_at", "bookings"."updated_at", "users"."email" from "bookings" left join "users" on "bookings"."collaborator_id" = "users"."id" where "bookings"."collaborator_id" = $1 order by "bookings"."scheduled_start_at" desc, "bookings"."id" asc limit $2
[WebServer] params: not-a-uuid,26
[WebServer]     at ao.queryWithCache (/home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:33434)
[WebServer]     at process.processTicksAndRejections (node:internal/process/task_queues:103:5)
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:35967
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/src_app_[locale]_admin_sessions_18n_ljnc82w7w._.js:1:4907 {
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
[WebServer]   digest: '598039442'
[WebServer] }
[WebServer] ⨯ a [Error]: Failed query: select "bookings"."id", "bookings"."booking_number", "bookings"."order_id", "bookings"."order_item_id", "bookings"."variant_id", "bookings"."user_id", "bookings"."customer_email", "bookings"."customer_name", "bookings"."collaborator_id", "bookings"."scheduled_start_at", "bookings"."scheduled_end_at", "bookings"."duration_minutes", "bookings"."status", "bookings"."meeting_provider", "bookings"."meeting_room_name", "bookings"."meeting_url", "bookings"."voice_only_url", "bookings"."customer_notes", "bookings"."collaborator_notes", "bookings"."cancelled_by", "bookings"."cancel_reason", "bookings"."rescheduled_from_id", "bookings"."reminder_24h_sent_at", "bookings"."reminder_1h_sent_at", "bookings"."created_at", "bookings"."updated_at", "users"."email" from "bookings" left join "users" on "bookings"."collaborator_id" = "users"."id" where "bookings"."collaborator_id" = $1 order by "bookings"."scheduled_start_at" desc, "bookings"."id" asc limit $2
[WebServer] params: not-a-uuid,26
[WebServer]     at ao.queryWithCache (/home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:33434)
[WebServer]     at process.processTicksAndRejections (node:internal/process/task_queues:103:5)
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:35967
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/src_app_[locale]_admin_sessions_18n_ljnc82w7w._.js:1:4907 {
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
[WebServer]   digest: '598039442'
[WebServer] }
  ✓   12 [chromium] › tests/e2e/admin-list-pagination.spec.ts:120:1 › query failure renders a recoverable list error, not empty or SQL details (1.6s)
  ✓   13 [chromium] › tests/e2e/admin-ops.spec.ts:20:3 › Admin ops screens E2E (ISS-117 P2/P3) › admin sees sessions, customers, jobs, deliverables, newsletter (2.5s)
  ✓   14 [chromium] › tests/e2e/admin-ops.spec.ts:67:3 › Admin ops screens E2E (ISS-117 P2/P3) › the LLM costs page redirects anonymous visitors to login (376ms)
  ✓   15 [chromium] › tests/e2e/admin-ops.spec.ts:72:3 › Admin ops screens E2E (ISS-117 P2/P3) › collaborators are denied every ops screen (2.4s)
  ✓   16 [chromium] › tests/e2e/admin-order-detail.spec.ts:63:3 › Admin order detail E2E › finds, views, fulfills, and cancels an order (1.3s)
  ✓   17 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:21:3 › admin product import storage fallback (GH-213b) › falls back to multipart when storage returns 503 for <= 4 MB files (2.0s)
  ✓   18 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:75:3 › admin product import storage fallback (GH-213b) › refuses multipart fallback and shows storage error for > 4 MB files (2.4s)
  ✓   19 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:122:3 › admin product import storage fallback (GH-213b) › falls back to multipart when object preview returns 503 for <= 4 MB files (2.1s)
  ✓   20 [chromium] › tests/e2e/admin-product-import.spec.ts:21:3 › admin product import (ISS-213) › previews and imports a CSV catalog (2.0s)
  ✓   21 [chromium] › tests/e2e/admin-product-import.spec.ts:93:3 › admin product import (ISS-213) › requires confirmation before deactivating an omitted variant (2.2s)
  ✓   22 [chromium] › tests/e2e/admin-product-prompts.spec.ts:17:3 › Admin product edit — Prompts tab E2E › renders 5 drafts and supports copy + download (1.3s)
  ✓   23 [chromium] › tests/e2e/admin-product-prompts.spec.ts:66:3 › Admin product edit — Prompts tab E2E › denies collaborators the product edit screens (869ms)
  ✓   24 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:23:3 › sessions filter follows the URL › clearing the filter also clears the select (1.5s)
  ✓   25 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:37:3 › sessions filter follows the URL › submitting after a clear does not resurrect the old filter (2.2s)
  ✓   26 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:28:3 › admin setup reminder (ISS-216) › the owner sees a labelled setup badge, not a bare dot (672ms)
  ✓   27 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:40:3 › admin setup reminder (ISS-216) › the setup badge never claims completion when setup is unfinished (683ms)
  ✓   28 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:47:3 › admin setup reminder (ISS-216) › keeps the original data-incomplete marker on the setup link (650ms)
  ✓   29 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:54:3 › admin setup reminder (ISS-216) › the setup link still navigates and stays owner-only (1.3s)
  ✓   30 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:62:3 › admin setup reminder (ISS-216) › a non-owner never sees the setup entry at all (1.1s)
  ✓   31 [chromium] › tests/e2e/admin-sidebar.spec.ts:27:3 › admin sidebar hierarchy (ISS-215) › admin sees the ordered groups and a live active state (1.5s)
  ✓   32 [chromium] › tests/e2e/admin-sidebar.spec.ts:53:3 › admin sidebar hierarchy (ISS-215) › active state follows client-side navigation (1.2s)
  ✓   33 [chromium] › tests/e2e/admin-sidebar.spec.ts:62:3 › admin sidebar hierarchy (ISS-215) › operations is collapsed unless one of its children is active (1.3s)
  ✓   34 [chromium] › tests/e2e/admin-sidebar.spec.ts:72:3 › admin sidebar hierarchy (ISS-215) › collaborator sees only overview, sales, and account (900ms)
  ✓   35 [chromium] › tests/e2e/admin-sidebar.spec.ts:84:3 › admin sidebar hierarchy (ISS-215) › owner sees the owner secondary group and the admin groups (912ms)
  ✓   36 [chromium] › tests/e2e/admin-sidebar.spec.ts:93:3 › admin sidebar hierarchy (ISS-215) › mobile rail keeps the same groups and test ids (911ms)
  ✓   37 [chromium] › tests/e2e/admin.spec.ts:5:3 › Admin Backoffice E2E › allows admin to log in and view inventory dashboard (638ms)
  ✓   38 [chromium] › tests/e2e/admin.spec.ts:17:3 › Admin Backoffice E2E › density control applies compact mode and persists it across reloads (956ms)
  ✓   39 [chromium] › tests/e2e/auth.spec.ts:4:3 › Authentication E2E › allows customer to log in and redirects appropriately (628ms)
  ✓   40 [chromium] › tests/e2e/auth.spec.ts:16:3 › Authentication E2E › rejects unauthorized access to admin dashboard (329ms)
  ✓   41 [chromium] › tests/e2e/catalog-pagination.spec.ts:81:3 › Catalog pagination (ISS-190) › splits the result set into 24 + 6 with no overlap (812ms)
  ✓   42 [chromium] › tests/e2e/catalog-pagination.spec.ts:111:3 › Catalog pagination (ISS-190) › preserves the search and sort when paging (629ms)
  ✓   43 [chromium] › tests/e2e/catalog-pagination.spec.ts:135:3 › Catalog pagination (ISS-190) › applying a filter resets to page 1 (851ms)
  ✓   44 [chromium] › tests/e2e/catalog-pagination.spec.ts:150:3 › Catalog pagination (ISS-190) › shows an honest out-of-range state instead of a fake empty catalog (722ms)
  ✓   45 [chromium] › tests/e2e/catalog-pagination.spec.ts:168:3 › Catalog pagination (ISS-190) › normalizes an invalid page value to page 1 (528ms)
  ✓   46 [chromium] › tests/e2e/catalog-pagination.spec.ts:176:3 › Catalog pagination (ISS-190) › keeps the two empty states distinct (406ms)
  ✓   47 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:24:3 › Catalog sale pricing & attribute facets (ISS-113) › shows a sale badge on the discounted seeded product card (408ms)
  ✓   48 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:36:3 › Catalog sale pricing & attribute facets (ISS-113) › shows no sale badge on a product without a compare-at price (519ms)
  ✓   49 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:45:3 › Catalog sale pricing & attribute facets (ISS-113) › filters the catalog by public attribute facets (978ms)
  ✓   50 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:64:3 › Catalog sale pricing & attribute facets (ISS-113) › PDP renders the sale block and the attributes spec list (528ms)
  ✓   51 [chromium] › tests/e2e/checkout-consent.spec.ts:3:1 › checkout rejects missing consent even after browser validation is bypassed (1.5s)
  ✓   52 [chromium] › tests/e2e/checkout-journey.spec.ts:4:3 › Full Checkout & Order Confirmation E2E › completes end-to-end checkout and lands on order confirmation (1.3s)
  ✓   53 [chromium] › tests/e2e/checkout-payment-states.spec.ts:27:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_failed banner and keeps the form retryable (932ms)
  ✓   54 [chromium] › tests/e2e/checkout-payment-states.spec.ts:41:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner (769ms)
  ✓   55 [chromium] › tests/e2e/checkout-payment-states.spec.ts:51:3 › Checkout payment states (ISS-105 client half) › ignores payment params outside the allowlist (794ms)
  ✓   56 [chromium] › tests/e2e/checkout-payment-states.spec.ts:57:3 › Checkout payment states (ISS-105 client half) › unconfigured checkout lands on confirmation with the not-configured notice (1.1s)
  ✓   57 [chromium] › tests/e2e/contact-admin.spec.ts:16:3 › Contact inbox (ISS-167) › submitting the contact form persists the enquiry and it reaches the admin inbox (1.9s)
  ✓   58 [chromium] › tests/e2e/contact-admin.spec.ts:74:3 › Contact inbox (ISS-167) › admin can note, reply, assign, tag, filter and export (4.7s)
  ✓   59 [chromium] › tests/e2e/contact-admin.spec.ts:165:3 › Contact inbox (ISS-167) › honeypot submissions are dropped silently and never stored (1.5s)
  ✓   60 [chromium] › tests/e2e/iss-202-forms.spec.ts:17:1 › registration retains required fields and password validation (520ms)
  ✓   61 [chromium] › tests/e2e/iss-202-forms.spec.ts:29:1 › setup remains owner-only and renders its disclaimer (1.6s)
  ✓   62 [chromium] › tests/e2e/iss-202-forms.spec.ts:41:1 › admin creates a product with extended fields (1.3s)
  ✓   63 [chromium] › tests/e2e/iss-202-forms.spec.ts:85:1 › admin create and edit reject blank titles and store trimmed Unicode (7.8s)
  ✓   64 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six en documents with explicit draft status and footer links (1.7s)
  ✓   65 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six es-MX documents with explicit draft status and footer links (1.7s)
  ✓   66 [chromium] › tests/e2e/legal-pages.spec.ts:42:3 › Public legal documents (LEG-AC-02–05/11) › preserves cookie preferences after moving the document to server rendering (593ms)
  ✓   67 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:29:3 › Newsletter unsubscribe (ISS-127) › GET shows a masked confirmation without mutating; POST is idempotent (1.1s)
  ✓   68 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:80:3 › Newsletter unsubscribe (ISS-127) › reports an address that was never subscribed as nothing to do (496ms)
  ✓   69 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:91:3 › Newsletter unsubscribe (ISS-127) › rejects a tampered token with its own explanation (432ms)
  ✓   70 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:103:3 › Newsletter unsubscribe (ISS-127) › explains an expired link instead of failing silently (415ms)
  ✓   71 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:119:3 › Newsletter unsubscribe (ISS-127) › is not indexable (99ms)
  ✓   72 [chromium] › tests/e2e/privacy-rights.spec.ts:22:3 › Privacy rights E2E › shows the email and deletion panels (867ms)
  ✓   73 [chromium] › tests/e2e/privacy-rights.spec.ts:28:3 › Privacy rights E2E › requests and cancels account deletion during the grace period (1.3s)
  ✓   74 [chromium] › tests/e2e/product-visibility-no-redeploy.spec.ts:32:3 › Admin-created products are visible without a redeploy › a product created in the admin appears on home, catalog page 1 and its PDP (2.3s)
  ✓   75 [chromium] › tests/e2e/seo-metadata.spec.ts:10:3 › SEO metadata, sitemap & robots (ISS-114) › serves /sitemap.xml with locale-prefixed product URLs and lastmod (156ms)
  ✓   76 [chromium] › tests/e2e/seo-metadata.spec.ts:25:3 › SEO metadata, sitemap & robots (ISS-114) › serves /robots.txt with the sensitive-route policy and sitemap reference (93ms)
  ✓   77 [chromium] › tests/e2e/seo-metadata.spec.ts:43:3 › SEO metadata, sitemap & robots (ISS-114) › PDP renders Product+Breadcrumb JSON-LD and OG/Twitter/canonical metadata (444ms)
  ✓   78 [chromium] › tests/e2e/seo-metadata.spec.ts:103:3 › SEO metadata, sitemap & robots (ISS-114) › catalog has one heading and ItemList in SSR and the settled DOM (572ms)
  ✓   79 [chromium] › tests/e2e/seo-metadata.spec.ts:119:3 › SEO metadata, sitemap & robots (ISS-114) › newsletter submit shows the success state (798ms)
[WebServer] {"level":"warn","time":"2026-12-13T01:16:36.599Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   80 [chromium] › tests/e2e/status-page.spec.ts:13:3 › Status page (ISS-164) › is public, reachable without a session, and names every component (388ms)
[WebServer] {"level":"warn","time":"2026-12-13T01:16:37.413Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   81 [chromium] › tests/e2e/status-page.spec.ts:33:3 › Status page (ISS-164) › is linked from the footer so it can be found without a URL (604ms)
[WebServer] {"level":"warn","time":"2026-12-13T01:16:37.871Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   82 [chromium] › tests/e2e/status-page.spec.ts:46:3 › Status page (ISS-164) › has a Spanish page and links it from the Spanish footer (581ms)
[WebServer] {"level":"warn","time":"2026-12-13T01:16:38.737Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   83 [chromium] › tests/e2e/status-page.spec.ts:60:3 › Status page (ISS-164) › renders for a signed-in visitor (850ms)
  ✓   84 [chromium] › tests/e2e/storefront.spec.ts:14:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders the localized home title in Spanish (394ms)
  ✓   85 [chromium] › tests/e2e/storefront.spec.ts:19:3 › Storefront Purchasing Journey & Cart Drawer E2E › accepts a custom home title but rejects a layout fallback or missing title (484ms)
  ✓   86 [chromium] › tests/e2e/storefront.spec.ts:37:3 › Storefront Purchasing Journey & Cart Drawer E2E › navigates landing page, views rich PDP, adds to cart (opening drawer), and visits cart (1.0s)
  ✓   87 [chromium] › tests/e2e/storefront.spec.ts:78:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders public institutional & legal pages and submits contact form (2.4s)
  ✓   88 [chromium] › tests/e2e/storefront.spec.ts:122:3 › Storefront Purchasing Journey & Cart Drawer E2E › shows the localized recovery link for an unknown storefront route (485ms)
  ✓   89 [chromium] › tests/e2e/streaming.spec.ts:5:3 › streamed-content assertion readiness › waits for a staged React segment to be removed (108ms)
  ✓   90 [chromium] › tests/e2e/streaming.spec.ts:15:3 › streamed-content assertion readiness › does not hide persistent duplicate headings or JSON-LD (302ms)
  ✓   91 [chromium] › tests/e2e/theme-fallback.spec.ts:4:3 › Theming fallback (no pack active) › renders the default hero, not a slot override (424ms)
  -   92 [chromium] › tests/e2e/theme-override.spec.ts:19:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  -   93 [chromium] › tests/e2e/theme-override.spec.ts:73:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -   94 [chromium] › tests/e2e/theme-override.spec.ts:98:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back
  ✓   95 [chromium] › tests/e2e/theme-token-contract.spec.ts:46:3 › Generated theme token runtime contract › server cookies switch shell and controls across presets/modes and survive reload without style injection (845ms)
[WebServer] {"level":"warn","time":"2026-12-13T01:16:45.633Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓   96 [chromium] › tests/e2e/theme-token-contract.spec.ts:88:3 › Generated theme token runtime contract › unknown cookies fall back to the configured preset and valid mode defaults (415ms)
  ✓   97 [chromium] › tests/e2e/theme-token-contract.spec.ts:102:3 › Default storefront mode › no cookie ignores the dark OS preference and defaults to light (377ms)
  ✓   98 [chromium] › tests/e2e/theme-token-contract.spec.ts:111:3 › Default storefront mode › an explicit system mode still follows the dark OS preference (412ms)
  ✓   99 [chromium] › tests/e2e/admin-list-recovery.spec.ts:23:1 › missing admin detail records retain HTTP 404 before any fallback streams (2.0s)
  ✓  100 [chromium] › tests/e2e/admin-list-recovery.spec.ts:38:1 › existing detail records still render after the pre-stream lookup (1.4s)
  ✓  101 [chromium] › tests/e2e/admin-list-recovery.spec.ts:73:1 › retry re-runs the real server query and recovers after the database fault clears (981ms)
  ✓  102 [chromium] › tests/e2e/admin-list-recovery.spec.ts:111:1 › capability denials are HTTP redirects before list loading can stream (607ms)
  ✓  103 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:51:1 › two tabs submit only intentional edits and keep both changes on the same tier (2.6s)
  ✓  104 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:83:1 › a stale edit cannot overwrite another tab; reload before explicitly restoring defaults (2.9s)
  ✓  105 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:122:1 › a failed editor read never turns defaults into an editable baseline (1.1s)
  ✓  106 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:143:1 › an audit failure rolls back the value, preserves the draft and permits one retry (968ms)
  ✓  107 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:167:1 › a session lost after load cannot save the draft (634ms)
  ✓  108 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:180:1 › a simulated refresh-pending result offers refresh only after a real commit (982ms)
  ✘  109 [chromium] › tests/e2e/catalog-promotions.spec.ts:64:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (5.4s)
  ✓  110 [chromium] › tests/e2e/catalog-promotions.spec.ts:64:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (retry #1) (2.4s)
  ✓  111 [chromium] › tests/e2e/catalog-promotions.spec.ts:113:3 › en: follow books-only and matching category links through deactivation and deletion (6.8s)
  ✓  112 [chromium] › tests/e2e/catalog-promotions.spec.ts:64:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.6s)
  ✓  113 [chromium] › tests/e2e/catalog-promotions.spec.ts:113:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.2s)
  ✓  114 [chromium] › tests/e2e/legal-owner.spec.ts:59:1 › owner reviews, edits, withdraws and restores without silently republishing; shared legal DB stays untouched (8.5s)
  ✓  115 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › admin session cannot read either owner page or see owner navigation (879ms)
  ✓  116 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › customer session cannot read either owner page or see owner navigation (687ms)
  ✓  117 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › collaborator session cannot read either owner page or see owner navigation (903ms)
  ✓  118 [chromium] › tests/e2e/product-image-identity.spec.ts:22:1 › a mixed-case upload has one stable URL in the editor, product metadata and JSON-LD (1.2s)
  ✓  119 [chromium] › tests/e2e/legal-outage.spec.ts:7:1 › cold-start legal settings failure keeps statutory disclosure visible instead of assuming MX is off (1.0s)


  1) [chromium] › tests/e2e/catalog-promotions.spec.ts:64:3 › en: empty and all-blank catalogs keep the catalog link without false promotions

    Error: expect(locator).toContainText(expected) failed

    Locator: getByTestId('featured-grid-empty')
    Expected substring: "No featured products right now"
    Timeout: 5000ms
    Error: element(s) not found

    Call log:
      - Expect "toContainText" getByTestId('featured-grid-empty') with timeout 5000ms
      - waiting for getByTestId('featured-grid-empty')


      83 |         await expect(promotions(page, "footer")).toHaveCount(0);
      84 |         const empty = page.getByTestId("featured-grid-empty");
    > 85 |         await expect(empty).toContainText(messages.Home.featuredEmptyTitle);
         |                             ^
      86 |         await expect(empty).toContainText(messages.Home.featuredEmptyHint);
      87 |         await expect(empty).not.toContainText(
      88 |           /no products are published|no hay productos publicados|category below|categoría abajo/i,
        at /home/user/com/tests/e2e/catalog-promotions.spec.ts:85:29

    attachment #1: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/catalog-promotions-en-empt-ca231-nk-without-false-promotions-chromium/test-failed-1.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/catalog-promotions-en-empt-ca231-nk-without-false-promotions-chromium/error-context.md

  1 flaky
    [chromium] › tests/e2e/catalog-promotions.spec.ts:64:3 › en: empty and all-blank catalogs keep the catalog link without false promotions
  3 skipped
  114 passed (2.9m)
    End-to-End Browser Journeys passed
--> Running Gate 6b: Themed Override E2E...

> commerce-starter@0.1.0 test:e2e:theme:screens
> bash scripts/theming/e2e-packs.sh

--> themed E2E: THEME_PACKS=atelier-sample

Running 7 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/catalog-promotions.spec.ts:64:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.8s)
  ✓  2 [chromium] › tests/e2e/catalog-promotions.spec.ts:113:3 › en: follow books-only and matching category links through deactivation and deletion (5.9s)
  ✓  3 [chromium] › tests/e2e/catalog-promotions.spec.ts:64:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.6s)
  ✓  4 [chromium] › tests/e2e/catalog-promotions.spec.ts:113:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.1s)
  ✓  5 [chromium] › tests/e2e/theme-override.spec.ts:19:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override (716ms)
  -  6 [chromium] › tests/e2e/theme-override.spec.ts:73:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -  7 [chromium] › tests/e2e/theme-override.spec.ts:98:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back

  2 skipped
  5 passed (20.2s)
--> themed E2E: THEME_PACKS=editorial-reference

Running 7 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/catalog-promotions.spec.ts:64:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.5s)
  ✓  2 [chromium] › tests/e2e/catalog-promotions.spec.ts:113:3 › en: follow books-only and matching category links through deactivation and deletion (6.2s)
  ✓  3 [chromium] › tests/e2e/catalog-promotions.spec.ts:64:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.4s)
  ✓  4 [chromium] › tests/e2e/catalog-promotions.spec.ts:113:3 › es-MX: follow books-only and matching category links through deactivation and deletion (5.0s)
  -  5 [chromium] › tests/e2e/theme-override.spec.ts:19:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  ✓  6 [chromium] › tests/e2e/theme-override.spec.ts:73:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window (1.1s)
  ✓  7 [chromium] › tests/e2e/theme-override.spec.ts:98:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back (735ms)

  1 skipped
  6 passed (20.1s)
    Themed Override E2E passed
ALL 9 VERIFICATION STAGES PASSED! Verification written to reports/FINAL_RELEASE_REPORT.md (copied to reports/latest.md)
```

## Appended 2026-12-13T01:18:28.418Z

- **command**: `cat reports/latest.md`
- **exit**: 0

```text
# Milestone Release & Verification Report

Started: 2026-12-13 01:13:36 UTC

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

## Appended 2026-12-13T01:19:10.075Z

- **command**: `git rev-parse HEAD && npx playwright test tests/e2e/admin-list-recovery.spec.ts tests/e2e/catalog-promotions.spec.ts -g "existing detail records|retry re-runs|en: empty" --retries=0 2>&1`
- **exit**: 1

```text
261d0e894812e4f45c133643ce774ef23212dc2e

Running 3 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/admin-list-recovery.spec.ts:38:1 › existing detail records still render after the pre-stream lookup (1.9s)
  ✓  2 [chromium] › tests/e2e/admin-list-recovery.spec.ts:73:1 › retry re-runs the real server query and recovers after the database fault clears (935ms)
  ✘  3 [chromium] › tests/e2e/catalog-promotions.spec.ts:64:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (5.4s)


  1) [chromium] › tests/e2e/catalog-promotions.spec.ts:64:3 › en: empty and all-blank catalogs keep the catalog link without false promotions

    Error: expect(locator).toContainText(expected) failed

    Locator: getByTestId('featured-grid-empty')
    Expected substring: "No featured products right now"
    Timeout: 5000ms
    Error: element(s) not found

    Call log:
      - Expect "toContainText" getByTestId('featured-grid-empty') with timeout 5000ms
      - waiting for getByTestId('featured-grid-empty')


      83 |         await expect(promotions(page, "footer")).toHaveCount(0);
      84 |         const empty = page.getByTestId("featured-grid-empty");
    > 85 |         await expect(empty).toContainText(messages.Home.featuredEmptyTitle);
         |                             ^
      86 |         await expect(empty).toContainText(messages.Home.featuredEmptyHint);
      87 |         await expect(empty).not.toContainText(
      88 |           /no products are published|no hay productos publicados|category below|categoría abajo/i,
        at /home/user/com/tests/e2e/catalog-promotions.spec.ts:85:29

    attachment #1: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/catalog-promotions-en-empt-ca231-nk-without-false-promotions-chromium/test-failed-1.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/catalog-promotions-en-empt-ca231-nk-without-false-promotions-chromium/error-context.md

  1 failed
    [chromium] › tests/e2e/catalog-promotions.spec.ts:64:3 › en: empty and all-blank catalogs keep the catalog link without false promotions
  2 passed (11.5s)
```

## Appended 2026-12-13T01:24:49.555Z

- **command**: `git rev-parse HEAD && git status --porcelain && npm run verify 2>&1`
- **exit**: 0

```text
2ff22f5a0f8b1e934246b9a8b15d5e7bc2dd4b7f
?? docs/planning/issues/GH-275-shared-storefront.md

> commerce-starter@0.1.0 verify
> bash scripts/verify.sh

Commerce Starter verification — 2026-12-13 01:20:04 UTC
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

[design-system] palette: 20 finding(s)
[design-system] inline-style: 3 finding(s)
[design-system] raw-element: 24 finding(s)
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

 ✓ tests/unit/iss-156-access-inventory.test.ts (5 tests) 1092ms
   ✓ ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class  1052ms
 ✓ tests/unit/register-role-guard.test.ts (9 tests) 552ms
   ✓ registerUser role guard > exposes an explicit allowlist that excludes owner and collaborator  466ms
 ✓ tests/unit/verify.test.ts (14 tests) 333ms
 ✓ tests/unit/design-tokens.test.ts (276 tests) 260ms
 ✓ tests/unit/other-boundary-security.test.ts (4 tests) 231ms
 ✓ tests/unit/deliverable-download-boundaries.test.ts (4 tests) 187ms
stderr | tests/unit/admin-list-pagination.test.tsx > admin list routes execute SQL windows (real Drizzle query builder) > sessions requests 25 rows + lookahead, with offset and deterministic order
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/unit/admin-list-pagination.test.tsx (48 tests) 110ms
 ✓ tests/unit/settings-audit.test.ts (9 tests) 92ms
 ✓ tests/unit/surfaces/admin-contract.test.tsx (65 tests) 77ms
 ✓ tests/unit/email.test.ts (6 tests) 67ms
 ✓ tests/unit/email-scope-guards.test.ts (6 tests) 68ms
 ✓ tests/unit/i18n.test.ts (4 tests) 44ms
 ✓ tests/unit/role-source-static.test.ts (6 tests) 41ms
 ✓ tests/unit/llm-config.test.ts (22 tests) 47ms
 ✓ tests/unit/catalog-import-parser.test.ts (14 tests) 37ms
 ✓ tests/unit/storefront-slot-usage.test.ts (14 tests) 22ms
 ✓ tests/unit/newsletter-welcome-fail-closed.test.ts (4 tests) 61ms
 ✓ tests/unit/legal-compliance.test.tsx (30 tests) 38ms
 ✓ tests/unit/surfaces/palette-gate.test.ts (18 tests) 37ms
 ✓ tests/unit/component-catalog.test.ts (9 tests) 34ms
 ✓ tests/unit/settings-registry.test.ts (16 tests) 26ms
 ✓ tests/unit/product-create-page.test.ts (2 tests) 10ms
 ✓ tests/unit/empty-states/states.test.tsx (40 tests) 25ms
 ✓ tests/unit/platform-status.test.ts (11 tests) 24ms
 ✓ tests/unit/components/display.test.tsx (43 tests) 17ms
 ✓ tests/unit/components/form-controls.test.tsx (50 tests) 20ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx (5 tests) 15ms
 ✓ tests/unit/release-audit-checks.test.ts (37 tests) 19ms
 ✓ tests/unit/availability-time.test.ts (15 tests) 17ms
 ✓ tests/unit/csp-middleware.test.ts (9 tests) 17ms
stderr | tests/unit/components/button.test.tsx > Button > forwards rest props and refs to the native button
A button can only specify a formAction along with type="submit" or no type.

 ✓ tests/unit/components/button.test.tsx (33 tests) 15ms
 ✓ tests/unit/components/atom-contract.test.ts (16 tests) 15ms
 ✓ tests/unit/push-env.test.ts (41 tests) 14ms
 ✓ tests/unit/deploy-vercel.test.ts (26 tests) 15ms
 ✓ tests/unit/surfaces/admin-nav.test.tsx (7 tests) 11ms
 ✓ tests/unit/empty-states/image-upload.test.ts (33 tests) 14ms
 ✓ tests/unit/legal-review.test.tsx (9 tests) 12ms
 ✓ tests/unit/compliance-rendering.test.tsx (5 tests) 10ms
{"level":"warn","time":"2026-12-13T01:20:25.884Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"LLM endpoint returned HTTP 500"}
{"level":"warn","time":"2026-12-13T01:20:25.887Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T01:20:25.893Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T01:20:25.894Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider refused: cleartext_credential"}
{"level":"warn","time":"2026-12-13T01:20:25.895Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/unit/ai-deliverables-adapter-costs.test.ts (9 tests) 20ms
 ✓ tests/unit/compliance-readiness.test.ts (25 tests) 8ms
 ✓ tests/unit/product-create-action.test.ts (16 tests) 11ms
 ✓ tests/unit/pdp-split.test.tsx (5 tests) 10ms
 ✓ tests/unit/ready-llm-config.test.ts (5 tests) 10ms
 ✓ tests/unit/components/structure.test.tsx (19 tests) 10ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts (9 tests) 6ms
 ✓ tests/unit/booking-action-error-security.test.ts (1 test) 8ms
 ✓ tests/unit/commerce-screen-defaults.test.tsx (19 tests) 10ms
 ✓ tests/unit/ai-deliverables-handler.test.ts (4 tests) 9ms
 ✓ tests/unit/backup-security.test.ts (5 tests) 9ms
 ✓ tests/unit/payments-outbound.test.ts (19 tests) 10ms
 ✓ tests/unit/headless-cors.test.ts (9 tests) 9ms
 ✓ tests/unit/marketing-prompts.test.ts (10 tests) 7ms
 ✓ tests/unit/storage-presign.test.ts (3 tests) 13ms
 ✓ tests/unit/deploy-iss159.test.ts (22 tests) 8ms
 ✓ tests/unit/ai-deliverables.test.ts (3 tests) 10ms
 ✓ tests/unit/pg-error-unwrap.test.ts (7 tests) 7ms
 ✓ tests/unit/compliance-registry.test.ts (14 tests) 14ms
 ✓ tests/unit/components/cn.test.ts (8 tests) 7ms
 ✓ tests/unit/contact-newsletter-actions.test.ts (5 tests) 8ms
 ✓ tests/unit/email-provider.test.ts (22 tests) 12ms
 ✓ tests/unit/zod4-compat.test.ts (4 tests) 6ms
 ✓ tests/unit/rls-migration-safety.test.ts (8 tests) 6ms
 ✓ tests/unit/theming.test.ts (4 tests) 6ms
 ✓ tests/unit/rejection-limiter.test.ts (3 tests) 9ms
 ✓ tests/unit/seo.test.ts (18 tests) 5ms
 ✓ tests/unit/unsubscribe-token.test.ts (19 tests) 5ms
 ✓ tests/unit/evidence-hygiene.test.ts (11 tests) 4ms
 ✓ tests/unit/catalog-browse-filters.test.ts (23 tests) 4ms
 ✓ tests/unit/openapi-spec.test.ts (10 tests) 4ms
 ✓ tests/unit/newsletter-csv.test.ts (9 tests) 3ms
 ✓ tests/unit/local-provider.test.ts (53 tests) 4ms
 ✓ tests/unit/no-pii-logs.test.ts (7 tests) 4ms
 ✓ tests/unit/compliance-source-static.test.ts (9 tests) 4ms
 ✓ tests/unit/theme-pack.test.ts (3 tests) 4ms
 ✓ tests/unit/migration-safety.test.ts (15 tests) 2ms
 ✓ tests/unit/ai-deliverables-cost-controls.test.ts (23 tests) 4ms
 ✓ tests/unit/logger.test.ts (3 tests) 3ms
 ✓ tests/unit/catalog-import-object-key.test.ts (5 tests) 3ms
 ✓ tests/unit/order-proof.test.ts (12 tests) 4ms
 ✓ tests/unit/product-customizations.test.ts (10 tests) 3ms
 ✓ tests/unit/payments.test.ts (9 tests) 3ms
 ✓ tests/unit/env-template-docs.test.ts (12 tests) 3ms
 ✓ tests/unit/settings-values.test.ts (13 tests) 5ms
 ✓ tests/unit/incident-drill.test.ts (12 tests) 3ms
 ✓ tests/unit/smoke.test.ts (17 tests) 3ms
 ✓ tests/unit/pricing.test.ts (7 tests) 2ms
 ✓ tests/unit/deploy-preflight.test.ts (18 tests) 3ms
 ✓ tests/unit/rate-limit-buckets.test.ts (11 tests) 3ms
 ✓ tests/unit/contact-inbox.test.ts (11 tests) 3ms
 ✓ tests/unit/email-transport.test.ts (10 tests) 3ms
 ✓ tests/unit/api-error-security.test.ts (6 tests) 3ms
 ✓ tests/unit/session-token.test.ts (10 tests) 3ms
 ✓ tests/unit/design-system-gate.test.ts (6 tests) 2ms
 ✓ tests/unit/csp.test.ts (8 tests) 3ms
 ✓ tests/unit/privacy-export.test.ts (4 tests) 3ms
 ✓ tests/unit/deploy-rollback-policy.test.ts (12 tests) 2ms
 ✓ tests/unit/totp.test.ts (4 tests) 2ms
 ✓ tests/unit/theme-activation.test.ts (3 tests) 2ms
 ✓ tests/unit/contact-reconcile-args.test.ts (8 tests) 2ms
 ✓ tests/unit/worker-route.test.ts (3 tests) 2ms
 ✓ tests/unit/availability-windows.test.ts (10 tests) 1ms
 ✓ tests/unit/order-proof-env-guard.test.ts (6 tests) 1ms
 ✓ tests/unit/production-guard.test.ts (7 tests) 2ms
 ✓ tests/unit/i18n-scanner.test.ts (6 tests) 2ms
 ✓ tests/unit/migrate-contract-guard.test.ts (3 tests) 2ms
 ✓ tests/unit/order-authorization.test.ts (14 tests) 2ms
 ✓ tests/unit/deliverable-authorization.test.ts (4 tests) 1ms
 ✓ tests/unit/db-urls.test.ts (8 tests) 1ms
 ✓ tests/unit/owner-claim.test.ts (6 tests) 1ms
 ✓ tests/unit/checkout-navigation.test.ts (8 tests) 1ms
 ✓ tests/unit/privacy-response-templates.test.ts (3 tests) 1ms
 ✓ tests/unit/deploy-ci-assert.test.ts (6 tests) 1ms
 ✓ tests/unit/e2e-db-target.test.ts (6 tests) 1ms
 ✓ tests/unit/csp-report.test.ts (4 tests) 1ms
 ✓ tests/unit/catalog-import-token.test.ts (3 tests) 1ms
 ✓ tests/unit/screen-props.test.ts (4 tests) 1ms
 ✓ tests/unit/owner-governance.test.ts (7 tests) 1ms
 ✓ tests/unit/permissions.test.ts (5 tests) 1ms
 ✓ tests/unit/setup-wizard.test.ts (7 tests) 1ms
 ✓ tests/unit/direct-database-url.test.ts (4 tests) 1ms
 ✓ tests/unit/checkout-identity-source.test.ts (6 tests) 1ms
 ✓ tests/unit/migration-phase.test.ts (5 tests) 1ms
 ✓ tests/unit/contact-delivery-freeze.test.ts (5 tests) 1ms
 ✓ tests/unit/session-revocation-form.test.tsx (1 test) 1ms
 ✓ tests/unit/settings-form-labels.test.tsx (5 tests) 1ms
 ✓ tests/unit/privacy-business-days.test.ts (5 tests) 1ms
 ✓ tests/unit/privacy-deletion.test.ts (5 tests) 1ms
 ✓ tests/unit/jitsi.test.ts (3 tests) 1ms
 ✓ tests/unit/store-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/surfaces/setup-nav-badge.test.ts (5 tests) 1ms
 ✓ tests/unit/booking-slots.test.ts (2 tests) 1ms
 ✓ tests/unit/screen-registry.test.ts (4 tests) 1ms
 ✓ tests/unit/status-database-free-path.test.ts (4 tests) 1ms
 ✓ tests/unit/db-url-usage.test.ts (8 tests) 1ms
 ✓ tests/unit/booking-0021-cutover.test.ts (2 tests) 1ms
 ✓ tests/unit/n1-contract-check.test.ts (3 tests) 1ms
 ✓ tests/unit/deploy-state.test.ts (4 tests) 1ms
 ✓ tests/unit/booking-migration-phase.test.ts (1 test) 1ms
 ✓ tests/unit/privacy-retention-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-requests.test.ts (3 tests) 1ms
 ✓ tests/unit/postgres-js-url.test.ts (3 tests) 0ms
 ✓ tests/unit/booking-errors.test.ts (3 tests) 1ms
 ✓ tests/unit/deploy-evidence.test.ts (4 tests) 1ms
 ✓ tests/unit/legal-disclaimer.test.ts (3 tests) 0ms
 ✓ tests/unit/privacy-rectification.test.ts (2 tests) 0ms
 ✓ tests/unit/booking-state-machine.test.ts (3 tests) 0ms
 ✓ tests/unit/db-client-options.test.ts (3 tests) 0ms
 ✓ tests/unit/pagination-policy.test.ts (2 tests) 0ms
 ✓ tests/unit/drill-cli.test.ts (2 tests) 0ms
 ✓ tests/unit/booking-preference.test.ts (2 tests) 0ms
 ✓ tests/unit/jobs.test.ts (1 test) 0ms
 ✓ tests/unit/storage.test.ts (1 test) 0ms

 Test Files  152 passed (152)
      Tests  1864 passed (1864)
   Start at  01:20:18
   Duration  10.37s (transform 2.56s, setup 164ms, collect 4.55s, tests 4.13s, environment 4ms, prepare 106ms)

    Unit Tests passed
--> Running Gate 4: Integration Tests...

> commerce-starter@0.1.0 test:integration
> vitest run tests/integration


 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/legal-release.test.ts (7 tests) 8262ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > exits zero for demo drafts and one for the same live fixture, with a report  816ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > blocks missing MX fields, placeholders and unreviewed publications, then passes complete reviewed live data  935ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > returns BLOCK for unreachable DB or missing settings instead of inventing demo mode  740ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > release-audit writes the legal BLOCK section and exits nonzero; existing gates still execute  5644ms
{"level":"warn","time":"2026-12-13T01:20:40.107Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T01:20:40.427Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T01:20:41.385Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
 ✓ tests/integration/legal-bootstrap.test.ts (4 tests) 2706ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > blocks the pending audit contract while recording the legal bootstrap deferral  851ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > makes the mandatory post-migration gate decisive: missing settings BLOCK, seeded demo WARN, live drafts BLOCK, reviewed live PASS  1526ms
 ✓ tests/integration/release-audit.test.ts (4 tests) 1674ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > env-contract exits 0 on a valid production env and 1 on a missing BLOCK var  474ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > security-smoke exits 1 on a seeded secret log and 0 on a clean tree  398ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > migration-safety fixture exits 1 without an allow-destructive comment and 0 with it  464ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > verification-debt exits 1 with an open row and 0 when empty  337ms
 ✓ tests/integration/headless-api.test.ts (12 tests) 1116ms
 ✓ tests/integration/fresh-database.test.ts (4 tests) 1002ms
   ✓ fresh-database detection (release bootstrap) > accepts a pending contract migration in preflight only before the first migration  833ms
 ✓ tests/integration/product-image-contract.test.ts (14 tests) 982ms
 ✓ tests/integration/catalog-storefront.test.ts (26 tests) 800ms
stderr | tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > session browse moves from first 25 to remaining records
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/integration/admin-list-pagination.test.tsx (17 tests) 636ms
 ✓ tests/integration/catalog-import-upload.test.ts (7 tests) 519ms
 ✓ tests/integration/settings-configuration.test.ts (31 tests) 536ms
 ✓ tests/integration/checkout-consent.test.ts (17 tests) 523ms
 ✓ tests/integration/session-revocation-race.test.ts (7 tests) 390ms
 ✓ tests/integration/rls-policy-enforcement.test.ts (44 tests) 440ms
 ✓ tests/integration/session-revocation.test.ts (9 tests) 383ms
 ✓ tests/integration/auth-mfa.test.ts (5 tests) 418ms
 ✓ tests/integration/catalog-titles.test.ts (6 tests) 429ms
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

 ✓ tests/integration/contact-inbox.test.ts (19 tests) 396ms
 ✓ tests/integration/legal-documents.test.ts (8 tests) 425ms
   ✓ Integration: legal documents (LEG-AC-01/07/08/09) > falls back on a real unavailable database without presenting it as release-ready  340ms
 ✓ tests/integration/rls-context.test.ts (7 tests) 423ms
 ✓ tests/integration/audit-immutability.test.ts (4 tests) 363ms
 ✓ tests/integration/rls-context-bridge.test.ts (4 tests) 338ms
 ✓ tests/integration/database-runtime-check.test.ts (2 tests) 320ms
 ✓ tests/integration/seeded-users.test.ts (5 tests) 311ms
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

 ✓ tests/integration/booking-email.test.ts (6 tests) 273ms
 ✓ tests/integration/catalog-import.test.ts (16 tests) 244ms
 ✓ tests/integration/account-deletion.test.ts (7 tests) 219ms
 ✓ tests/integration/auth.test.ts (5 tests) 218ms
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

 ✓ tests/integration/catalog.test.ts (6 tests) 185ms
 ✓ tests/integration/auth-session.test.ts (3 tests) 170ms
 ✓ tests/integration/legal-admin.test.ts (9 tests) 160ms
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

 ✓ tests/integration/inventory-stock-safety.test.ts (1 test) 158ms
 ✓ tests/integration/newsletter-lifecycle.test.ts (16 tests) 164ms
 ✓ tests/integration/booking-engine.test.ts (7 tests) 1176ms
   ✓ Booking Engine Integration > enforces active-slot overlap exclusion at the database under concurrent inserts  1043ms
 ✓ tests/integration/contact-helpdesk.test.ts (7 tests) 150ms
 ✓ tests/integration/cart.test.ts (2 tests) 70ms
 ✓ tests/integration/privacy-retention.test.ts (4 tests) 97ms
{"level":"warn","time":"2026-12-13T01:21:00.261Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-BUDGET-1797124860211-1dbadc-1797124860211-1dbadc","reason":"order_budget","limit":1,"used":0,"requested":281,"dailyTokensUsed":"[redacted]"}
{"level":"warn","time":"2026-12-13T01:21:00.268Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-ORDER_CAP-1797124860211-1dbadc-1797124860211-1dbadc","reason":"order_budget","limit":8000,"used":8000,"requested":2271,"dailyTokensUsed":"[redacted]"}
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts (6 tests) 84ms
 ✓ tests/integration/admin-actions.test.ts (24 tests) 101ms
 ✓ tests/integration/rls-defense-prototype.test.ts (3 tests) 72ms
 ✓ tests/integration/payments-checkout.test.ts (2 tests) 66ms
 ✓ tests/integration/newsletter.test.ts (8 tests) 75ms
 ✓ tests/integration/conekta-webhook-secret.test.ts (2 tests) 47ms
 ✓ tests/integration/product-customizations.test.ts (5 tests) 57ms
 ✓ tests/integration/session-signing.test.ts (6 tests) 62ms
 ✓ tests/integration/privacy-rectification.test.ts (6 tests) 49ms
 ✓ tests/integration/booking-preference.test.ts (4 tests) 48ms
 ✓ tests/integration/payments.test.ts (2 tests) 53ms
 ✓ tests/integration/webhooks.test.ts (2 tests) 48ms
 ✓ tests/integration/admin-rbac.test.ts (1 test) 48ms
 ✓ tests/integration/dashboard-sprint0.test.ts (8 tests) 44ms
{"level":"warn","time":"2026-12-13T01:21:01.534Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
{"level":"warn","time":"2026-12-13T01:21:01.549Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/worker-route.test.ts (1 test) 44ms
 ✓ tests/integration/privacy-requests.test.ts (7 tests) 39ms
 ✓ tests/integration/account-export.test.ts (4 tests) 34ms
 ✓ tests/integration/owner-governance.test.ts (6 tests) 36ms
 ✓ tests/integration/deliverables.test.ts (1 test) 29ms
{"level":"warn","time":"2026-12-13T01:21:01.827Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/ai-deliverables.test.ts (1 test) 32ms
 ✓ tests/integration/email-verification.test.ts (7 tests) 36ms
 ✓ tests/integration/checkout.test.ts (1 test) 28ms
 ✓ tests/integration/storage.test.ts (2 tests) 27ms
 ✓ tests/integration/contact-rate-limit.test.ts (9 tests) 27ms
 ✓ tests/integration/booking-reminders.test.ts (1 test) 24ms
 ✓ tests/integration/collaborators.test.ts (2 tests) 20ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx (36 tests) 17ms
 ✓ tests/integration/owner-bootstrap.test.ts (5 tests) 19ms
 ✓ tests/integration/deliverable-download-security.test.ts (3 tests) 18ms
 ✓ tests/integration/jobs.test.ts (2 tests) 13ms
 ✓ tests/integration/inventory.test.ts (3 tests) 14ms
 ✓ tests/integration/maintenance-mode.test.ts (8 tests) 13ms
 ✓ tests/integration/checkout-identity.test.ts (3 tests) 9ms
 ✓ tests/integration/email.test.ts (1 test) 8ms
 ✓ tests/integration/post-payment-jobs.test.ts (1 test) 7ms
 ✓ tests/integration/booking-expiry.test.ts (1 test) 5ms
 ✓ tests/integration/db.test.ts (4 tests) 4ms
 ✓ tests/integration/admin-product.test.ts (1 test) 3ms

 Test Files  74 passed (74)
      Tests  541 passed (541)
   Start at  01:20:29
   Duration  32.99s (transform 2.16s, setup 90ms, collect 4.01s, tests 28.04s, environment 2ms, prepare 94ms)

    Integration Tests passed
--> Running Gate 5: Next.js App Router Build...

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 50ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 259ms
  Running TypeScript ...
  Finished TypeScript in 5.9s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 123ms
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

Running 118 tests using 1 worker

  ✓    1 [chromium] › tests/e2e/admin-arco.spec.ts:72:1 › records a rectification request and corrects an open order (2.3s)
  ✓    2 [chromium] › tests/e2e/admin-booking-preference.spec.ts:61:3 › per-user booking preference (ISS-216) › collaborator off hides My Sessions/My Calendar and the dashboard cards (3.1s)
  ✓    3 [chromium] › tests/e2e/admin-booking-preference.spec.ts:90:3 › per-user booking preference (ISS-216) › admin off hides only the personal surfaces, not admin Sessions or KPIs (2.3s)
  ✓    4 [chromium] › tests/e2e/admin-configuration.spec.ts:20:3 › Admin configuration E2E (ISS-182) › renders the three tiers and shows where each value comes from (1.1s)
  ✓    5 [chromium] › tests/e2e/admin-configuration.spec.ts:44:3 › Admin configuration E2E (ISS-182) › saves a budget change and applies it on the next request (2.1s)
  ✓    6 [chromium] › tests/e2e/admin-configuration.spec.ts:75:3 › Admin configuration E2E (ISS-182) › the module switch follows the stored value, not the environment (2.3s)
  ✓    7 [chromium] › tests/e2e/admin-configuration.spec.ts:111:3 › Admin configuration E2E (ISS-182) › rejects an out-of-range value and does not persist it (1.1s)
  ✓    8 [chromium] › tests/e2e/admin-configuration.spec.ts:123:3 › Admin configuration E2E (ISS-182) › the setup wizard surfaces the seeded configuration for review (1.4s)
  ✓    9 [chromium] › tests/e2e/admin-inventory.spec.ts:4:3 › Admin Backoffice Inventory Adjustment E2E › authenticates as admin, navigates to inventory, and updates stock level (922ms)
  ✓   10 [chromium] › tests/e2e/admin-list-pagination.spec.ts:51:1 › products and orders page real filtered rows; a changed filter resets the page (2.7s)
  ✓   11 [chromium] › tests/e2e/admin-list-pagination.spec.ts:84:1 › pending list query streams the loading contract on page/filter navigation (2.2s)
[WebServer] ⨯ a [Error]: Failed query: select "bookings"."id", "bookings"."booking_number", "bookings"."order_id", "bookings"."order_item_id", "bookings"."variant_id", "bookings"."user_id", "bookings"."customer_email", "bookings"."customer_name", "bookings"."collaborator_id", "bookings"."scheduled_start_at", "bookings"."scheduled_end_at", "bookings"."duration_minutes", "bookings"."status", "bookings"."meeting_provider", "bookings"."meeting_room_name", "bookings"."meeting_url", "bookings"."voice_only_url", "bookings"."customer_notes", "bookings"."collaborator_notes", "bookings"."cancelled_by", "bookings"."cancel_reason", "bookings"."rescheduled_from_id", "bookings"."reminder_24h_sent_at", "bookings"."reminder_1h_sent_at", "bookings"."created_at", "bookings"."updated_at", "users"."email" from "bookings" left join "users" on "bookings"."collaborator_id" = "users"."id" where "bookings"."collaborator_id" = $1 order by "bookings"."scheduled_start_at" desc, "bookings"."id" asc limit $2
[WebServer] params: not-a-uuid,26
[WebServer]     at ao.queryWithCache (/home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:33434)
[WebServer]     at process.processTicksAndRejections (node:internal/process/task_queues:103:5)
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:35967
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/src_app_[locale]_admin_sessions_18n_ljnc82w7w._.js:1:4907 {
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
[WebServer]   digest: '598039442'
[WebServer] }
[WebServer] ⨯ a [Error]: Failed query: select "bookings"."id", "bookings"."booking_number", "bookings"."order_id", "bookings"."order_item_id", "bookings"."variant_id", "bookings"."user_id", "bookings"."customer_email", "bookings"."customer_name", "bookings"."collaborator_id", "bookings"."scheduled_start_at", "bookings"."scheduled_end_at", "bookings"."duration_minutes", "bookings"."status", "bookings"."meeting_provider", "bookings"."meeting_room_name", "bookings"."meeting_url", "bookings"."voice_only_url", "bookings"."customer_notes", "bookings"."collaborator_notes", "bookings"."cancelled_by", "bookings"."cancel_reason", "bookings"."rescheduled_from_id", "bookings"."reminder_24h_sent_at", "bookings"."reminder_1h_sent_at", "bookings"."created_at", "bookings"."updated_at", "users"."email" from "bookings" left join "users" on "bookings"."collaborator_id" = "users"."id" where "bookings"."collaborator_id" = $1 order by "bookings"."scheduled_start_at" desc, "bookings"."id" asc limit $2
[WebServer] params: not-a-uuid,26
[WebServer]     at ao.queryWithCache (/home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:33434)
[WebServer]     at process.processTicksAndRejections (node:internal/process/task_queues:103:5)
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:35967
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/src_app_[locale]_admin_sessions_18n_ljnc82w7w._.js:1:4907 {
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
[WebServer]   digest: '598039442'
[WebServer] }
  ✓   12 [chromium] › tests/e2e/admin-list-pagination.spec.ts:120:1 › query failure renders a recoverable list error, not empty or SQL details (1.8s)
  ✘   13 [chromium] › tests/e2e/admin-ops.spec.ts:20:3 › Admin ops screens E2E (ISS-117 P2/P3) › admin sees sessions, customers, jobs, deliverables, newsletter (1.4s)
  ✓   14 [chromium] › tests/e2e/admin-ops.spec.ts:20:3 › Admin ops screens E2E (ISS-117 P2/P3) › admin sees sessions, customers, jobs, deliverables, newsletter (retry #1) (4.6s)
  ✓   15 [chromium] › tests/e2e/admin-ops.spec.ts:67:3 › Admin ops screens E2E (ISS-117 P2/P3) › the LLM costs page redirects anonymous visitors to login (325ms)
  ✓   16 [chromium] › tests/e2e/admin-ops.spec.ts:72:3 › Admin ops screens E2E (ISS-117 P2/P3) › collaborators are denied every ops screen (2.5s)
  ✓   17 [chromium] › tests/e2e/admin-order-detail.spec.ts:63:3 › Admin order detail E2E › finds, views, fulfills, and cancels an order (1.3s)
  ✓   18 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:21:3 › admin product import storage fallback (GH-213b) › falls back to multipart when storage returns 503 for <= 4 MB files (2.0s)
  ✓   19 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:75:3 › admin product import storage fallback (GH-213b) › refuses multipart fallback and shows storage error for > 4 MB files (2.5s)
  ✓   20 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:122:3 › admin product import storage fallback (GH-213b) › falls back to multipart when object preview returns 503 for <= 4 MB files (2.2s)
  ✓   21 [chromium] › tests/e2e/admin-product-import.spec.ts:21:3 › admin product import (ISS-213) › previews and imports a CSV catalog (1.9s)
  ✓   22 [chromium] › tests/e2e/admin-product-import.spec.ts:93:3 › admin product import (ISS-213) › requires confirmation before deactivating an omitted variant (2.2s)
  ✓   23 [chromium] › tests/e2e/admin-product-prompts.spec.ts:17:3 › Admin product edit — Prompts tab E2E › renders 5 drafts and supports copy + download (1.4s)
  ✓   24 [chromium] › tests/e2e/admin-product-prompts.spec.ts:66:3 › Admin product edit — Prompts tab E2E › denies collaborators the product edit screens (830ms)
  ✓   25 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:23:3 › sessions filter follows the URL › clearing the filter also clears the select (1.4s)
  ✓   26 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:37:3 › sessions filter follows the URL › submitting after a clear does not resurrect the old filter (1.6s)
  ✓   27 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:28:3 › admin setup reminder (ISS-216) › the owner sees a labelled setup badge, not a bare dot (647ms)
  ✓   28 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:40:3 › admin setup reminder (ISS-216) › the setup badge never claims completion when setup is unfinished (688ms)
  ✓   29 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:47:3 › admin setup reminder (ISS-216) › keeps the original data-incomplete marker on the setup link (624ms)
  ✓   30 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:54:3 › admin setup reminder (ISS-216) › the setup link still navigates and stays owner-only (1.3s)
  ✓   31 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:62:3 › admin setup reminder (ISS-216) › a non-owner never sees the setup entry at all (1.1s)
  ✓   32 [chromium] › tests/e2e/admin-sidebar.spec.ts:27:3 › admin sidebar hierarchy (ISS-215) › admin sees the ordered groups and a live active state (1.5s)
  ✓   33 [chromium] › tests/e2e/admin-sidebar.spec.ts:53:3 › admin sidebar hierarchy (ISS-215) › active state follows client-side navigation (1.1s)
  ✓   34 [chromium] › tests/e2e/admin-sidebar.spec.ts:62:3 › admin sidebar hierarchy (ISS-215) › operations is collapsed unless one of its children is active (1.4s)
  ✓   35 [chromium] › tests/e2e/admin-sidebar.spec.ts:72:3 › admin sidebar hierarchy (ISS-215) › collaborator sees only overview, sales, and account (803ms)
  ✓   36 [chromium] › tests/e2e/admin-sidebar.spec.ts:84:3 › admin sidebar hierarchy (ISS-215) › owner sees the owner secondary group and the admin groups (935ms)
  ✓   37 [chromium] › tests/e2e/admin-sidebar.spec.ts:93:3 › admin sidebar hierarchy (ISS-215) › mobile rail keeps the same groups and test ids (919ms)
  ✓   38 [chromium] › tests/e2e/admin.spec.ts:5:3 › Admin Backoffice E2E › allows admin to log in and view inventory dashboard (706ms)
  ✓   39 [chromium] › tests/e2e/admin.spec.ts:17:3 › Admin Backoffice E2E › density control applies compact mode and persists it across reloads (1.1s)
  ✓   40 [chromium] › tests/e2e/auth.spec.ts:4:3 › Authentication E2E › allows customer to log in and redirects appropriately (707ms)
  ✓   41 [chromium] › tests/e2e/auth.spec.ts:16:3 › Authentication E2E › rejects unauthorized access to admin dashboard (372ms)
  ✓   42 [chromium] › tests/e2e/catalog-pagination.spec.ts:81:3 › Catalog pagination (ISS-190) › splits the result set into 24 + 6 with no overlap (772ms)
  ✓   43 [chromium] › tests/e2e/catalog-pagination.spec.ts:111:3 › Catalog pagination (ISS-190) › preserves the search and sort when paging (624ms)
  ✓   44 [chromium] › tests/e2e/catalog-pagination.spec.ts:135:3 › Catalog pagination (ISS-190) › applying a filter resets to page 1 (978ms)
  ✓   45 [chromium] › tests/e2e/catalog-pagination.spec.ts:150:3 › Catalog pagination (ISS-190) › shows an honest out-of-range state instead of a fake empty catalog (697ms)
  ✓   46 [chromium] › tests/e2e/catalog-pagination.spec.ts:168:3 › Catalog pagination (ISS-190) › normalizes an invalid page value to page 1 (539ms)
  ✓   47 [chromium] › tests/e2e/catalog-pagination.spec.ts:176:3 › Catalog pagination (ISS-190) › keeps the two empty states distinct (521ms)
  ✓   48 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:24:3 › Catalog sale pricing & attribute facets (ISS-113) › shows a sale badge on the discounted seeded product card (415ms)
  ✓   49 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:36:3 › Catalog sale pricing & attribute facets (ISS-113) › shows no sale badge on a product without a compare-at price (496ms)
  ✓   50 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:45:3 › Catalog sale pricing & attribute facets (ISS-113) › filters the catalog by public attribute facets (1.1s)
  ✓   51 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:64:3 › Catalog sale pricing & attribute facets (ISS-113) › PDP renders the sale block and the attributes spec list (598ms)
  ✓   52 [chromium] › tests/e2e/checkout-consent.spec.ts:3:1 › checkout rejects missing consent even after browser validation is bypassed (1.4s)
  ✓   53 [chromium] › tests/e2e/checkout-journey.spec.ts:4:3 › Full Checkout & Order Confirmation E2E › completes end-to-end checkout and lands on order confirmation (1.2s)
  ✓   54 [chromium] › tests/e2e/checkout-payment-states.spec.ts:27:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_failed banner and keeps the form retryable (756ms)
  ✓   55 [chromium] › tests/e2e/checkout-payment-states.spec.ts:41:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner (733ms)
  ✓   56 [chromium] › tests/e2e/checkout-payment-states.spec.ts:51:3 › Checkout payment states (ISS-105 client half) › ignores payment params outside the allowlist (730ms)
  ✓   57 [chromium] › tests/e2e/checkout-payment-states.spec.ts:57:3 › Checkout payment states (ISS-105 client half) › unconfigured checkout lands on confirmation with the not-configured notice (1.1s)
  ✓   58 [chromium] › tests/e2e/contact-admin.spec.ts:16:3 › Contact inbox (ISS-167) › submitting the contact form persists the enquiry and it reaches the admin inbox (2.1s)
  ✓   59 [chromium] › tests/e2e/contact-admin.spec.ts:74:3 › Contact inbox (ISS-167) › admin can note, reply, assign, tag, filter and export (6.2s)
  ✓   60 [chromium] › tests/e2e/contact-admin.spec.ts:165:3 › Contact inbox (ISS-167) › honeypot submissions are dropped silently and never stored (1.4s)
  ✓   61 [chromium] › tests/e2e/iss-202-forms.spec.ts:17:1 › registration retains required fields and password validation (498ms)
  ✓   62 [chromium] › tests/e2e/iss-202-forms.spec.ts:29:1 › setup remains owner-only and renders its disclaimer (1.6s)
  ✓   63 [chromium] › tests/e2e/iss-202-forms.spec.ts:41:1 › admin creates a product with extended fields (1.4s)
  ✓   64 [chromium] › tests/e2e/iss-202-forms.spec.ts:85:1 › admin create and edit reject blank titles and store trimmed Unicode (7.8s)
  ✓   65 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six en documents with explicit draft status and footer links (1.6s)
  ✓   66 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six es-MX documents with explicit draft status and footer links (1.6s)
  ✓   67 [chromium] › tests/e2e/legal-pages.spec.ts:42:3 › Public legal documents (LEG-AC-02–05/11) › preserves cookie preferences after moving the document to server rendering (555ms)
  ✓   68 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:29:3 › Newsletter unsubscribe (ISS-127) › GET shows a masked confirmation without mutating; POST is idempotent (1.0s)
  ✓   69 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:80:3 › Newsletter unsubscribe (ISS-127) › reports an address that was never subscribed as nothing to do (641ms)
  ✓   70 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:91:3 › Newsletter unsubscribe (ISS-127) › rejects a tampered token with its own explanation (343ms)
  ✓   71 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:103:3 › Newsletter unsubscribe (ISS-127) › explains an expired link instead of failing silently (391ms)
  ✓   72 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:119:3 › Newsletter unsubscribe (ISS-127) › is not indexable (143ms)
  ✓   73 [chromium] › tests/e2e/privacy-rights.spec.ts:22:3 › Privacy rights E2E › shows the email and deletion panels (820ms)
  ✓   74 [chromium] › tests/e2e/privacy-rights.spec.ts:28:3 › Privacy rights E2E › requests and cancels account deletion during the grace period (1.2s)
  ✓   75 [chromium] › tests/e2e/product-visibility-no-redeploy.spec.ts:32:3 › Admin-created products are visible without a redeploy › a product created in the admin appears on home, catalog page 1 and its PDP (1.9s)
  ✓   76 [chromium] › tests/e2e/seo-metadata.spec.ts:10:3 › SEO metadata, sitemap & robots (ISS-114) › serves /sitemap.xml with locale-prefixed product URLs and lastmod (102ms)
  ✓   77 [chromium] › tests/e2e/seo-metadata.spec.ts:25:3 › SEO metadata, sitemap & robots (ISS-114) › serves /robots.txt with the sensitive-route policy and sitemap reference (74ms)
  ✓   78 [chromium] › tests/e2e/seo-metadata.spec.ts:43:3 › SEO metadata, sitemap & robots (ISS-114) › PDP renders Product+Breadcrumb JSON-LD and OG/Twitter/canonical metadata (388ms)
  ✓   79 [chromium] › tests/e2e/seo-metadata.spec.ts:103:3 › SEO metadata, sitemap & robots (ISS-114) › catalog has one heading and ItemList in SSR and the settled DOM (540ms)
  ✓   80 [chromium] › tests/e2e/seo-metadata.spec.ts:119:3 › SEO metadata, sitemap & robots (ISS-114) › newsletter submit shows the success state (673ms)
[WebServer] {"level":"warn","time":"2026-12-13T01:23:04.512Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   81 [chromium] › tests/e2e/status-page.spec.ts:13:3 › Status page (ISS-164) › is public, reachable without a session, and names every component (365ms)
[WebServer] {"level":"warn","time":"2026-12-13T01:23:05.213Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   82 [chromium] › tests/e2e/status-page.spec.ts:33:3 › Status page (ISS-164) › is linked from the footer so it can be found without a URL (541ms)
[WebServer] {"level":"warn","time":"2026-12-13T01:23:05.676Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   83 [chromium] › tests/e2e/status-page.spec.ts:46:3 › Status page (ISS-164) › has a Spanish page and links it from the Spanish footer (614ms)
[WebServer] {"level":"warn","time":"2026-12-13T01:23:06.601Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   84 [chromium] › tests/e2e/status-page.spec.ts:60:3 › Status page (ISS-164) › renders for a signed-in visitor (837ms)
  ✓   85 [chromium] › tests/e2e/storefront.spec.ts:14:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders the localized home title in Spanish (382ms)
  ✓   86 [chromium] › tests/e2e/storefront.spec.ts:19:3 › Storefront Purchasing Journey & Cart Drawer E2E › accepts a custom home title but rejects a layout fallback or missing title (449ms)
  ✓   87 [chromium] › tests/e2e/storefront.spec.ts:37:3 › Storefront Purchasing Journey & Cart Drawer E2E › navigates landing page, views rich PDP, adds to cart (opening drawer), and visits cart (1.3s)
  ✓   88 [chromium] › tests/e2e/storefront.spec.ts:78:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders public institutional & legal pages and submits contact form (2.1s)
  ✓   89 [chromium] › tests/e2e/storefront.spec.ts:122:3 › Storefront Purchasing Journey & Cart Drawer E2E › shows the localized recovery link for an unknown storefront route (506ms)
  ✓   90 [chromium] › tests/e2e/streaming.spec.ts:5:3 › streamed-content assertion readiness › waits for a staged React segment to be removed (98ms)
  ✓   91 [chromium] › tests/e2e/streaming.spec.ts:15:3 › streamed-content assertion readiness › does not hide persistent duplicate headings or JSON-LD (291ms)
  ✓   92 [chromium] › tests/e2e/theme-fallback.spec.ts:4:3 › Theming fallback (no pack active) › renders the default hero, not a slot override (395ms)
  -   93 [chromium] › tests/e2e/theme-override.spec.ts:19:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  -   94 [chromium] › tests/e2e/theme-override.spec.ts:73:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -   95 [chromium] › tests/e2e/theme-override.spec.ts:98:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back
  ✓   96 [chromium] › tests/e2e/theme-token-contract.spec.ts:46:3 › Generated theme token runtime contract › server cookies switch shell and controls across presets/modes and survive reload without style injection (867ms)
[WebServer] {"level":"warn","time":"2026-12-13T01:23:13.419Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓   97 [chromium] › tests/e2e/theme-token-contract.spec.ts:88:3 › Generated theme token runtime contract › unknown cookies fall back to the configured preset and valid mode defaults (387ms)
  ✓   98 [chromium] › tests/e2e/theme-token-contract.spec.ts:102:3 › Default storefront mode › no cookie ignores the dark OS preference and defaults to light (422ms)
  ✓   99 [chromium] › tests/e2e/theme-token-contract.spec.ts:111:3 › Default storefront mode › an explicit system mode still follows the dark OS preference (398ms)
  ✓  100 [chromium] › tests/e2e/admin-list-recovery.spec.ts:23:1 › missing admin detail records retain HTTP 404 before any fallback streams (1.9s)
  ✓  101 [chromium] › tests/e2e/admin-list-recovery.spec.ts:38:1 › existing detail records still render after the pre-stream lookup (1.4s)
  ✓  102 [chromium] › tests/e2e/admin-list-recovery.spec.ts:73:1 › retry re-runs the real server query and recovers after the database fault clears (853ms)
  ✓  103 [chromium] › tests/e2e/admin-list-recovery.spec.ts:111:1 › capability denials are HTTP redirects before list loading can stream (597ms)
  ✓  104 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:51:1 › two tabs submit only intentional edits and keep both changes on the same tier (2.3s)
  ✓  105 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:83:1 › a stale edit cannot overwrite another tab; reload before explicitly restoring defaults (2.7s)
  ✓  106 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:122:1 › a failed editor read never turns defaults into an editable baseline (1.1s)
  ✓  107 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:143:1 › an audit failure rolls back the value, preserves the draft and permits one retry (963ms)
  ✓  108 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:167:1 › a session lost after load cannot save the draft (591ms)
  ✓  109 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:180:1 › a simulated refresh-pending result offers refresh only after a real commit (1.0s)
  ✓  110 [chromium] › tests/e2e/legal-owner.spec.ts:59:1 › owner reviews, edits, withdraws and restores without silently republishing; shared legal DB stays untouched (8.1s)
  ✓  111 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › admin session cannot read either owner page or see owner navigation (911ms)
  ✓  112 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › customer session cannot read either owner page or see owner navigation (768ms)
  ✓  113 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › collaborator session cannot read either owner page or see owner navigation (875ms)
  ✓  114 [chromium] › tests/e2e/product-image-identity.spec.ts:22:1 › a mixed-case upload has one stable URL in the editor, product metadata and JSON-LD (1.1s)
  ✓  115 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.8s)
  ✓  116 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › en: follow books-only and matching category links through deactivation and deletion (7.2s)
  ✓  117 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.6s)
  ✓  118 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.2s)
  ✓  119 [chromium] › tests/e2e/legal-outage.spec.ts:7:1 › cold-start legal settings failure keeps statutory disclosure visible instead of assuming MX is off (1.1s)


  1) [chromium] › tests/e2e/admin-ops.spec.ts:20:3 › Admin ops screens E2E (ISS-117 P2/P3) › admin sees sessions, customers, jobs, deliverables, newsletter

    Error: expect(locator).toBeVisible() failed

    Locator: locator('[data-testid="admin-sessions"]')
    Expected: visible
    Error: strict mode violation: locator('[data-testid="admin-sessions"]') resolved to 2 elements:
        1) <section data-state="ready" data-testid="admin-sessions" data-surface="admin-template" class="mx-auto flex w-full max-w-content flex-col gap-4">…</section> aka locator('#admin-content').getByTestId('admin-sessions')
        2) <section data-state="ready" data-testid="admin-sessions" data-surface="admin-template" class="mx-auto flex w-full max-w-content flex-col gap-4">…</section> aka getByTestId('admin-sessions').nth(1)

    Call log:
      - Expect "toBeVisible" locator('[data-testid="admin-sessions"]') with timeout 5000ms
      - waiting for locator('[data-testid="admin-sessions"]')
        - locator resolved to <section data-state="ready" data-testid="admin-sessions" data-surface="admin-template" class="mx-auto flex w-full max-w-content flex-col gap-4">…</section>
        - unexpected value "hidden"


      27 |     // Sessions (DASH-P2-AC-01)
      28 |     await page.goto("/en/admin/sessions", { waitUntil: "domcontentloaded" });
    > 29 |     await expect(page.locator('[data-testid="admin-sessions"]')).toBeVisible();
         |                                                                  ^
      30 |     await expect(page.locator('[data-testid="sessions-filter"]')).toBeVisible();
      31 |     await expect(page.locator('[data-testid="sessions-tab-upcoming"]')).toBeVisible();
      32 |     await expect(page.locator('[data-testid="sessions-tab-past"]')).toBeVisible();
        at /home/user/com/tests/e2e/admin-ops.spec.ts:29:66

    attachment #1: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/admin-ops-Admin-ops-screen-4c586-obs-deliverables-newsletter-chromium/test-failed-1.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/admin-ops-Admin-ops-screen-4c586-obs-deliverables-newsletter-chromium/error-context.md

  1 flaky
    [chromium] › tests/e2e/admin-ops.spec.ts:20:3 › Admin ops screens E2E (ISS-117 P2/P3) › admin sees sessions, customers, jobs, deliverables, newsletter
  3 skipped
  114 passed (2.9m)
    End-to-End Browser Journeys passed
--> Running Gate 6b: Themed Override E2E...

> commerce-starter@0.1.0 test:e2e:theme:screens
> bash scripts/theming/e2e-packs.sh

--> themed E2E: THEME_PACKS=atelier-sample

Running 7 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.8s)
  ✓  2 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › en: follow books-only and matching category links through deactivation and deletion (6.1s)
  ✓  3 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.3s)
  ✓  4 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › es-MX: follow books-only and matching category links through deactivation and deletion (5.9s)
  ✓  5 [chromium] › tests/e2e/theme-override.spec.ts:19:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override (735ms)
  -  6 [chromium] › tests/e2e/theme-override.spec.ts:73:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -  7 [chromium] › tests/e2e/theme-override.spec.ts:98:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back

  2 skipped
  5 passed (19.9s)
--> themed E2E: THEME_PACKS=editorial-reference

Running 7 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.6s)
  ✓  2 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › en: follow books-only and matching category links through deactivation and deletion (6.3s)
  ✓  3 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.4s)
  ✓  4 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › es-MX: follow books-only and matching category links through deactivation and deletion (5.8s)
  -  5 [chromium] › tests/e2e/theme-override.spec.ts:19:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  ✓  6 [chromium] › tests/e2e/theme-override.spec.ts:73:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window (937ms)
  ✓  7 [chromium] › tests/e2e/theme-override.spec.ts:98:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back (651ms)

  1 skipped
  6 passed (20.7s)
    Themed Override E2E passed
ALL 9 VERIFICATION STAGES PASSED! Verification written to reports/FINAL_RELEASE_REPORT.md (copied to reports/latest.md)
```

## Appended 2026-12-13T01:24:50.063Z

- **command**: `cat reports/latest.md`
- **exit**: 0

```text
# Milestone Release & Verification Report

Started: 2026-12-13 01:20:04 UTC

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

## Appended 2026-12-13T01:25:37.794Z

- **command**: `git rev-parse HEAD && npx vitest run tests/integration/catalog-titles.test.ts tests/integration/catalog-storefront.test.ts --reporter verbose 2>&1`
- **exit**: 0

```text
2ff22f5a0f8b1e934246b9a8b15d5e7bc2dd4b7f

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > excludes archived products from every query 27ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > searches title and description case-insensitively 10ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > does not treat wildcard characters in the search as wildcards 16ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > survives injection-shaped search input 8ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters by category and product type 15ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters by attribute facets case-insensitively and ANDs them 6ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters on the display variant's stock 16ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: sorting (ISS-190 SR-AC-04) > orders featured and newest identically, newest-first, with an id tie-break 9ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: sorting (ISS-190 SR-AC-04) > orders by display-variant price with a deterministic tie-break 11ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > partitions the full result set across pages without duplicates 13ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > keeps the same partition under every sort 26ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > reports an honest total on an out-of-range page 4ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > reports zero for an empty filtered result without a row query 1ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > prefers the active variant even when an inactive one was created first 7ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > falls back to the first variant when every variant is inactive 5ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > treats a missing inventory row as zero stock 3ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > uses the same display variant on the home strip as in the catalog 9ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > loads a catalog page in a constant number of statements 40ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > adds no statements for filters, sorts or the stock join 105ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > loads the home strip in one relational read 10ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > keeps the statement count flat as fixture rows grow 28ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > reports counts for a filtered page with the stock lateral 13ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > excludes newer legacy blanks before the featured limit, not from the catalog 28ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > does not advertise or match inactive categories, but keeps their products browsable 11ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > checks category eligibility before the landing limit, outside the featured window 24ms
 ✓ tests/integration/catalog-storefront.test.ts > cleanup guard > only ever wrote prefixed fixture rows 1ms
 ✓ tests/integration/catalog-titles.test.ts > #275 HIGH-08 shared title writes > trims both service inputs before measuring length and rejects blanks without touching stock 71ms
 ✓ tests/integration/catalog-titles.test.ts > #275 HIGH-08 shared title writes > admin POST rejects a blank title with 400 and stores trimmed Unicode 45ms
 ✓ tests/integration/catalog-titles.test.ts > #275 HIGH-08 shared title writes > admin PATCH rejects a blank title with 400 and stores trimmed Unicode 41ms
 ✓ tests/integration/catalog-titles.test.ts > #275 HIGH-08 shared title writes > json preview and commit reject the entire file, then trim both creates and updates 203ms
 ✓ tests/integration/catalog-titles.test.ts > #275 HIGH-08 shared title writes > csv preview and commit reject the entire file, then trim both creates and updates 151ms
 ✓ tests/integration/catalog-titles.test.ts > #275 MED-04 keeps a named product but not its inactive category on public API cards 26ms

 Test Files  2 passed (2)
      Tests  32 passed (32)
   Start at  01:25:06
   Duration  2.89s (transform 417ms, setup 23ms, collect 1.04s, tests 1.44s, environment 0ms, prepare 72ms)
```

## Appended 2026-12-13T01:25:37.794Z

- **command**: `git rev-parse HEAD && npx playwright test tests/e2e/admin-list-recovery.spec.ts tests/e2e/catalog-promotions.spec.ts --retries=0 2>&1`
- **exit**: 0

```text
2ff22f5a0f8b1e934246b9a8b15d5e7bc2dd4b7f

Running 8 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/admin-list-recovery.spec.ts:23:1 › missing admin detail records retain HTTP 404 before any fallback streams (2.0s)
  ✓  2 [chromium] › tests/e2e/admin-list-recovery.spec.ts:38:1 › existing detail records still render after the pre-stream lookup (1.5s)
  ✓  3 [chromium] › tests/e2e/admin-list-recovery.spec.ts:73:1 › retry re-runs the real server query and recovers after the database fault clears (893ms)
  ✓  4 [chromium] › tests/e2e/admin-list-recovery.spec.ts:111:1 › capability denials are HTTP redirects before list loading can stream (638ms)
  ✓  5 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.9s)
  ✓  6 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › en: follow books-only and matching category links through deactivation and deletion (6.6s)
  ✓  7 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.6s)
  ✓  8 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.2s)

  8 passed (27.2s)
```

## Appended 2026-12-13T01:36:11.880Z

- **command**: `git rev-parse HEAD && git status --porcelain && npm run verify 2>&1`
- **exit**: 0

```text
a0d50a5fc5073fa0a45d23ff56d70298678d46b7
?? docs/planning/issues/GH-275-shared-storefront.md

> commerce-starter@0.1.0 verify
> bash scripts/verify.sh

Commerce Starter verification — 2026-12-13 01:31:28 UTC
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

[design-system] palette: 19 finding(s)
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

 ✓ tests/unit/iss-156-access-inventory.test.ts (5 tests) 1152ms
   ✓ ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class  1127ms
 ✓ tests/unit/register-role-guard.test.ts (9 tests) 558ms
   ✓ registerUser role guard > exposes an explicit allowlist that excludes owner and collaborator  470ms
 ✓ tests/unit/verify.test.ts (14 tests) 354ms
 ✓ tests/unit/design-tokens.test.ts (276 tests) 276ms
 ✓ tests/unit/other-boundary-security.test.ts (4 tests) 241ms
 ✓ tests/unit/deliverable-download-boundaries.test.ts (4 tests) 226ms
stderr | tests/unit/admin-list-pagination.test.tsx > admin list routes execute SQL windows (real Drizzle query builder) > sessions requests 25 rows + lookahead, with offset and deterministic order
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/unit/admin-list-pagination.test.tsx (48 tests) 102ms
 ✓ tests/unit/settings-audit.test.ts (9 tests) 93ms
 ✓ tests/unit/surfaces/admin-contract.test.tsx (65 tests) 75ms
 ✓ tests/unit/email-scope-guards.test.ts (6 tests) 61ms
 ✓ tests/unit/email.test.ts (6 tests) 66ms
 ✓ tests/unit/newsletter-welcome-fail-closed.test.ts (4 tests) 44ms
 ✓ tests/unit/i18n.test.ts (4 tests) 48ms
 ✓ tests/unit/component-catalog.test.ts (9 tests) 36ms
 ✓ tests/unit/llm-config.test.ts (22 tests) 45ms
 ✓ tests/unit/role-source-static.test.ts (6 tests) 40ms
 ✓ tests/unit/legal-compliance.test.tsx (30 tests) 36ms
 ✓ tests/unit/catalog-import-parser.test.ts (14 tests) 45ms
 ✓ tests/unit/surfaces/palette-gate.test.ts (18 tests) 36ms
 ✓ tests/unit/settings-registry.test.ts (16 tests) 23ms
 ✓ tests/unit/empty-states/states.test.tsx (40 tests) 24ms
 ✓ tests/unit/platform-status.test.ts (11 tests) 23ms
 ✓ tests/unit/storefront-slot-usage.test.ts (14 tests) 23ms
 ✓ tests/unit/components/form-controls.test.tsx (50 tests) 32ms
{"level":"warn","time":"2026-12-13T01:31:50.042Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"LLM endpoint returned HTTP 500"}
{"level":"warn","time":"2026-12-13T01:31:50.043Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T01:31:50.044Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T01:31:50.045Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider refused: cleartext_credential"}
{"level":"warn","time":"2026-12-13T01:31:50.045Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/unit/ai-deliverables-adapter-costs.test.ts (9 tests) 10ms
 ✓ tests/unit/release-audit-checks.test.ts (37 tests) 24ms
 ✓ tests/unit/components/display.test.tsx (43 tests) 20ms
 ✓ tests/unit/csp-middleware.test.ts (9 tests) 15ms
 ✓ tests/unit/availability-time.test.ts (15 tests) 17ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx (5 tests) 15ms
 ✓ tests/unit/deploy-vercel.test.ts (26 tests) 14ms
 ✓ tests/unit/components/atom-contract.test.ts (16 tests) 14ms
stderr | tests/unit/components/button.test.tsx > Button > forwards rest props and refs to the native button
A button can only specify a formAction along with type="submit" or no type.

 ✓ tests/unit/components/button.test.tsx (33 tests) 13ms
 ✓ tests/unit/compliance-registry.test.ts (14 tests) 8ms
 ✓ tests/unit/checkout-country.test.ts (30 tests) 6ms
 ✓ tests/unit/empty-states/image-upload.test.ts (33 tests) 14ms
 ✓ tests/unit/push-env.test.ts (41 tests) 13ms
 ✓ tests/unit/storage-presign.test.ts (3 tests) 11ms
 ✓ tests/unit/legal-review.test.tsx (9 tests) 12ms
 ✓ tests/unit/email-provider.test.ts (22 tests) 6ms
 ✓ tests/unit/surfaces/admin-nav.test.tsx (7 tests) 20ms
 ✓ tests/unit/product-create-action.test.ts (16 tests) 10ms
 ✓ tests/unit/payments-outbound.test.ts (19 tests) 8ms
 ✓ tests/unit/compliance-rendering.test.tsx (5 tests) 11ms
 ✓ tests/unit/pdp-split.test.tsx (5 tests) 11ms
 ✓ tests/unit/ai-deliverables.test.ts (3 tests) 6ms
 ✓ tests/unit/ready-llm-config.test.ts (5 tests) 10ms
 ✓ tests/unit/components/structure.test.tsx (19 tests) 9ms
 ✓ tests/unit/product-create-page.test.ts (2 tests) 9ms
 ✓ tests/unit/commerce-screen-defaults.test.tsx (19 tests) 13ms
 ✓ tests/unit/backup-security.test.ts (5 tests) 8ms
 ✓ tests/unit/ai-deliverables-handler.test.ts (4 tests) 8ms
 ✓ tests/unit/rejection-limiter.test.ts (3 tests) 5ms
 ✓ tests/unit/headless-cors.test.ts (9 tests) 7ms
 ✓ tests/unit/compliance-readiness.test.ts (25 tests) 13ms
 ✓ tests/unit/booking-action-error-security.test.ts (1 test) 11ms
 ✓ tests/unit/deploy-iss159.test.ts (22 tests) 7ms
 ✓ tests/unit/contact-newsletter-actions.test.ts (5 tests) 7ms
 ✓ tests/unit/components/cn.test.ts (8 tests) 4ms
 ✓ tests/unit/marketing-prompts.test.ts (10 tests) 6ms
 ✓ tests/unit/pg-error-unwrap.test.ts (7 tests) 4ms
 ✓ tests/unit/rls-migration-safety.test.ts (8 tests) 5ms
 ✓ tests/unit/api-error-security.test.ts (6 tests) 2ms
 ✓ tests/unit/theming.test.ts (4 tests) 6ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts (9 tests) 5ms
 ✓ tests/unit/openapi-spec.test.ts (11 tests) 5ms
 ✓ tests/unit/zod4-compat.test.ts (4 tests) 25ms
 ✓ tests/unit/unsubscribe-token.test.ts (19 tests) 5ms
 ✓ tests/unit/settings-values.test.ts (13 tests) 3ms
 ✓ tests/unit/seo.test.ts (18 tests) 5ms
 ✓ tests/unit/order-proof.test.ts (12 tests) 3ms
 ✓ tests/unit/evidence-hygiene.test.ts (11 tests) 4ms
 ✓ tests/unit/catalog-browse-filters.test.ts (23 tests) 4ms
 ✓ tests/unit/no-pii-logs.test.ts (7 tests) 4ms
 ✓ tests/unit/local-provider.test.ts (53 tests) 4ms
 ✓ tests/unit/theme-pack.test.ts (3 tests) 4ms
 ✓ tests/unit/ai-deliverables-cost-controls.test.ts (23 tests) 4ms
 ✓ tests/unit/compliance-source-static.test.ts (9 tests) 4ms
 ✓ tests/unit/catalog-import-object-key.test.ts (5 tests) 3ms
 ✓ tests/unit/contact-inbox.test.ts (11 tests) 2ms
 ✓ tests/unit/newsletter-csv.test.ts (9 tests) 3ms
 ✓ tests/unit/session-token.test.ts (10 tests) 2ms
 ✓ tests/unit/email-transport.test.ts (10 tests) 2ms
 ✓ tests/unit/logger.test.ts (3 tests) 4ms
 ✓ tests/unit/deploy-preflight.test.ts (18 tests) 6ms
 ✓ tests/unit/incident-drill.test.ts (12 tests) 7ms
 ✓ tests/unit/payments.test.ts (9 tests) 3ms
 ✓ tests/unit/product-customizations.test.ts (10 tests) 5ms
 ✓ tests/unit/csp.test.ts (8 tests) 2ms
 ✓ tests/unit/design-system-gate.test.ts (6 tests) 2ms
 ✓ tests/unit/rate-limit-buckets.test.ts (11 tests) 2ms
 ✓ tests/unit/smoke.test.ts (17 tests) 2ms
 ✓ tests/unit/env-template-docs.test.ts (12 tests) 3ms
 ✓ tests/unit/privacy-export.test.ts (4 tests) 2ms
 ✓ tests/unit/deploy-rollback-policy.test.ts (12 tests) 2ms
 ✓ tests/unit/totp.test.ts (4 tests) 2ms
 ✓ tests/unit/migration-safety.test.ts (15 tests) 3ms
 ✓ tests/unit/production-guard.test.ts (7 tests) 2ms
 ✓ tests/unit/theme-activation.test.ts (3 tests) 2ms
 ✓ tests/unit/migrate-contract-guard.test.ts (3 tests) 2ms
 ✓ tests/unit/contact-reconcile-args.test.ts (8 tests) 2ms
 ✓ tests/unit/pricing.test.ts (7 tests) 2ms
 ✓ tests/unit/order-authorization.test.ts (14 tests) 2ms
 ✓ tests/unit/worker-route.test.ts (3 tests) 2ms
 ✓ tests/unit/checkout-navigation.test.ts (8 tests) 1ms
 ✓ tests/unit/availability-windows.test.ts (10 tests) 2ms
 ✓ tests/unit/order-proof-env-guard.test.ts (6 tests) 1ms
 ✓ tests/unit/screen-props.test.ts (4 tests) 1ms
 ✓ tests/unit/privacy-response-templates.test.ts (3 tests) 1ms
 ✓ tests/unit/db-urls.test.ts (8 tests) 1ms
 ✓ tests/unit/owner-claim.test.ts (6 tests) 2ms
 ✓ tests/unit/checkout-identity-source.test.ts (6 tests) 1ms
 ✓ tests/unit/deploy-ci-assert.test.ts (6 tests) 1ms
 ✓ tests/unit/i18n-scanner.test.ts (6 tests) 2ms
 ✓ tests/unit/setup-wizard.test.ts (7 tests) 1ms
 ✓ tests/unit/csp-report.test.ts (4 tests) 1ms
 ✓ tests/unit/owner-governance.test.ts (7 tests) 1ms
 ✓ tests/unit/catalog-import-token.test.ts (3 tests) 1ms
 ✓ tests/unit/permissions.test.ts (5 tests) 1ms
 ✓ tests/unit/migration-phase.test.ts (5 tests) 1ms
 ✓ tests/unit/contact-delivery-freeze.test.ts (5 tests) 1ms
 ✓ tests/unit/deliverable-authorization.test.ts (4 tests) 1ms
 ✓ tests/unit/e2e-db-target.test.ts (6 tests) 1ms
 ✓ tests/unit/direct-database-url.test.ts (4 tests) 2ms
 ✓ tests/unit/session-revocation-form.test.tsx (1 test) 1ms
 ✓ tests/unit/booking-migration-phase.test.ts (1 test) 1ms
 ✓ tests/unit/booking-slots.test.ts (2 tests) 1ms
 ✓ tests/unit/privacy-business-days.test.ts (5 tests) 1ms
 ✓ tests/unit/privacy-deletion.test.ts (5 tests) 1ms
 ✓ tests/unit/db-url-usage.test.ts (8 tests) 1ms
 ✓ tests/unit/settings-form-labels.test.tsx (5 tests) 1ms
 ✓ tests/unit/screen-registry.test.ts (4 tests) 1ms
 ✓ tests/unit/status-database-free-path.test.ts (4 tests) 1ms
 ✓ tests/unit/surfaces/setup-nav-badge.test.ts (5 tests) 1ms
 ✓ tests/unit/deploy-state.test.ts (4 tests) 1ms
 ✓ tests/unit/jitsi.test.ts (3 tests) 1ms
 ✓ tests/unit/store-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-0021-cutover.test.ts (2 tests) 1ms
 ✓ tests/unit/deploy-evidence.test.ts (4 tests) 1ms
 ✓ tests/unit/privacy-retention-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-errors.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-requests.test.ts (3 tests) 1ms
 ✓ tests/unit/n1-contract-check.test.ts (3 tests) 1ms
 ✓ tests/unit/postgres-js-url.test.ts (3 tests) 1ms
 ✓ tests/unit/db-client-options.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-state-machine.test.ts (3 tests) 0ms
 ✓ tests/unit/legal-disclaimer.test.ts (3 tests) 0ms
 ✓ tests/unit/privacy-rectification.test.ts (2 tests) 1ms
 ✓ tests/unit/pagination-policy.test.ts (2 tests) 0ms
 ✓ tests/unit/drill-cli.test.ts (2 tests) 0ms
 ✓ tests/unit/storage.test.ts (1 test) 0ms
 ✓ tests/unit/booking-preference.test.ts (2 tests) 0ms
 ✓ tests/unit/jobs.test.ts (1 test) 0ms

 Test Files  153 passed (153)
      Tests  1895 passed (1895)
   Start at  01:31:43
   Duration  10.18s (transform 2.40s, setup 158ms, collect 4.33s, tests 4.27s, environment 3ms, prepare 235ms)

    Unit Tests passed
--> Running Gate 4: Integration Tests...

> commerce-starter@0.1.0 test:integration
> vitest run tests/integration


 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/legal-release.test.ts (7 tests) 8163ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > exits zero for demo drafts and one for the same live fixture, with a report  829ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > blocks missing MX fields, placeholders and unreviewed publications, then passes complete reviewed live data  943ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > returns BLOCK for unreachable DB or missing settings instead of inventing demo mode  748ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > release-audit writes the legal BLOCK section and exits nonzero; existing gates still execute  5511ms
{"level":"warn","time":"2026-12-13T01:32:04.836Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T01:32:05.138Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T01:32:06.106Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
 ✓ tests/integration/legal-bootstrap.test.ts (4 tests) 2729ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > blocks the pending audit contract while recording the legal bootstrap deferral  892ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > makes the mandatory post-migration gate decisive: missing settings BLOCK, seeded demo WARN, live drafts BLOCK, reviewed live PASS  1520ms
 ✓ tests/integration/release-audit.test.ts (4 tests) 1594ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > env-contract exits 0 on a valid production env and 1 on a missing BLOCK var  455ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > security-smoke exits 1 on a seeded secret log and 0 on a clean tree  376ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > migration-safety fixture exits 1 without an allow-destructive comment and 0 with it  430ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > verification-debt exits 1 with an open row and 0 when empty  332ms
 ✓ tests/integration/checkout-consent.test.ts (22 tests) 1310ms
 ✓ tests/integration/booking-engine.test.ts (7 tests) 1195ms
   ✓ Booking Engine Integration > enforces active-slot overlap exclusion at the database under concurrent inserts  1029ms
 ✓ tests/integration/headless-api.test.ts (12 tests) 1028ms
 ✓ tests/integration/fresh-database.test.ts (4 tests) 1005ms
   ✓ fresh-database detection (release bootstrap) > accepts a pending contract migration in preflight only before the first migration  834ms
 ✓ tests/integration/product-image-contract.test.ts (14 tests) 930ms
 ✓ tests/integration/catalog-storefront.test.ts (26 tests) 775ms
stderr | tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > session browse moves from first 25 to remaining records
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/integration/admin-list-pagination.test.tsx (17 tests) 650ms
 ✓ tests/integration/catalog-titles.test.ts (6 tests) 417ms
 ✓ tests/integration/settings-configuration.test.ts (31 tests) 663ms
 ✓ tests/integration/catalog-import-upload.test.ts (7 tests) 505ms
 ✓ tests/integration/rls-policy-enforcement.test.ts (44 tests) 458ms
 ✓ tests/integration/legal-documents.test.ts (8 tests) 419ms
   ✓ Integration: legal documents (LEG-AC-01/07/08/09) > falls back on a real unavailable database without presenting it as release-ready  323ms
 ✓ tests/integration/rls-context.test.ts (7 tests) 385ms
 ✓ tests/integration/auth-mfa.test.ts (5 tests) 429ms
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

 ✓ tests/integration/contact-inbox.test.ts (19 tests) 419ms
 ✓ tests/integration/session-revocation-race.test.ts (7 tests) 429ms
 ✓ tests/integration/session-revocation.test.ts (9 tests) 431ms
 ✓ tests/integration/audit-immutability.test.ts (4 tests) 344ms
 ✓ tests/integration/rls-context-bridge.test.ts (4 tests) 325ms
 ✓ tests/integration/database-runtime-check.test.ts (2 tests) 319ms
 ✓ tests/integration/seeded-users.test.ts (5 tests) 316ms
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

 ✓ tests/integration/booking-email.test.ts (6 tests) 305ms
 ✓ tests/integration/catalog-import.test.ts (16 tests) 318ms
 ✓ tests/integration/account-deletion.test.ts (7 tests) 236ms
 ✓ tests/integration/auth.test.ts (5 tests) 220ms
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

 ✓ tests/integration/catalog.test.ts (6 tests) 188ms
 ✓ tests/integration/auth-session.test.ts (3 tests) 175ms
 ✓ tests/integration/newsletter-lifecycle.test.ts (16 tests) 156ms
 ✓ tests/integration/legal-admin.test.ts (9 tests) 151ms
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

 ✓ tests/integration/inventory-stock-safety.test.ts (1 test) 157ms
 ✓ tests/integration/contact-helpdesk.test.ts (7 tests) 141ms
 ✓ tests/integration/admin-actions.test.ts (24 tests) 86ms
 ✓ tests/integration/privacy-retention.test.ts (4 tests) 102ms
{"level":"warn","time":"2026-12-13T01:32:25.453Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-BUDGET-1797125545403-29da13-1797125545403-29da13","reason":"order_budget","limit":1,"used":0,"requested":281,"dailyTokensUsed":"[redacted]"}
{"level":"warn","time":"2026-12-13T01:32:25.460Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-ORDER_CAP-1797125545403-29da13-1797125545403-29da13","reason":"order_budget","limit":8000,"used":8000,"requested":2271,"dailyTokensUsed":"[redacted]"}
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts (6 tests) 84ms
 ✓ tests/integration/payments-checkout.test.ts (2 tests) 67ms
 ✓ tests/integration/newsletter.test.ts (8 tests) 58ms
 ✓ tests/integration/rls-defense-prototype.test.ts (3 tests) 74ms
 ✓ tests/integration/cart.test.ts (2 tests) 68ms
 ✓ tests/integration/session-signing.test.ts (6 tests) 59ms
 ✓ tests/integration/product-customizations.test.ts (5 tests) 58ms
 ✓ tests/integration/payments.test.ts (2 tests) 50ms
 ✓ tests/integration/privacy-rectification.test.ts (6 tests) 43ms
 ✓ tests/integration/webhooks.test.ts (2 tests) 47ms
 ✓ tests/integration/admin-rbac.test.ts (1 test) 46ms
 ✓ tests/integration/booking-preference.test.ts (4 tests) 57ms
 ✓ tests/integration/conekta-webhook-secret.test.ts (2 tests) 45ms
 ✓ tests/integration/dashboard-sprint0.test.ts (8 tests) 39ms
{"level":"warn","time":"2026-12-13T01:32:26.572Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
{"level":"warn","time":"2026-12-13T01:32:26.586Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/worker-route.test.ts (1 test) 46ms
 ✓ tests/integration/privacy-requests.test.ts (7 tests) 41ms
 ✓ tests/integration/owner-governance.test.ts (6 tests) 37ms
 ✓ tests/integration/email-verification.test.ts (7 tests) 31ms
 ✓ tests/integration/checkout.test.ts (1 test) 28ms
 ✓ tests/integration/account-export.test.ts (4 tests) 32ms
{"level":"warn","time":"2026-12-13T01:32:26.911Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/ai-deliverables.test.ts (1 test) 27ms
 ✓ tests/integration/deliverables.test.ts (1 test) 31ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx (36 tests) 16ms
 ✓ tests/integration/contact-rate-limit.test.ts (9 tests) 27ms
 ✓ tests/integration/storage.test.ts (2 tests) 29ms
 ✓ tests/integration/booking-reminders.test.ts (1 test) 23ms
 ✓ tests/integration/collaborators.test.ts (2 tests) 22ms
 ✓ tests/integration/owner-bootstrap.test.ts (5 tests) 18ms
 ✓ tests/integration/deliverable-download-security.test.ts (3 tests) 18ms
 ✓ tests/integration/inventory.test.ts (3 tests) 14ms
 ✓ tests/integration/jobs.test.ts (2 tests) 14ms
 ✓ tests/integration/maintenance-mode.test.ts (8 tests) 13ms
 ✓ tests/integration/checkout-identity.test.ts (3 tests) 10ms
 ✓ tests/integration/email.test.ts (1 test) 8ms
 ✓ tests/integration/post-payment-jobs.test.ts (1 test) 10ms
 ✓ tests/integration/booking-expiry.test.ts (1 test) 6ms
 ✓ tests/integration/db.test.ts (4 tests) 5ms
 ✓ tests/integration/admin-product.test.ts (1 test) 3ms

 Test Files  74 passed (74)
      Tests  546 passed (546)
   Start at  01:31:54
   Duration  33.16s (transform 2.11s, setup 100ms, collect 3.47s, tests 28.78s, environment 2ms, prepare 90ms)

    Integration Tests passed
--> Running Gate 5: Next.js App Router Build...

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 50ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 292ms
  Running TypeScript ...
  Finished TypeScript in 6.5s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 115ms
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

Running 120 tests using 1 worker

  ✓    1 [chromium] › tests/e2e/admin-arco.spec.ts:72:1 › records a rectification request and corrects an open order (2.2s)
  ✓    2 [chromium] › tests/e2e/admin-booking-preference.spec.ts:61:3 › per-user booking preference (ISS-216) › collaborator off hides My Sessions/My Calendar and the dashboard cards (2.9s)
  ✓    3 [chromium] › tests/e2e/admin-booking-preference.spec.ts:90:3 › per-user booking preference (ISS-216) › admin off hides only the personal surfaces, not admin Sessions or KPIs (2.1s)
  ✓    4 [chromium] › tests/e2e/admin-configuration.spec.ts:20:3 › Admin configuration E2E (ISS-182) › renders the three tiers and shows where each value comes from (1.0s)
  ✓    5 [chromium] › tests/e2e/admin-configuration.spec.ts:44:3 › Admin configuration E2E (ISS-182) › saves a budget change and applies it on the next request (2.2s)
  ✓    6 [chromium] › tests/e2e/admin-configuration.spec.ts:75:3 › Admin configuration E2E (ISS-182) › the module switch follows the stored value, not the environment (2.0s)
  ✓    7 [chromium] › tests/e2e/admin-configuration.spec.ts:111:3 › Admin configuration E2E (ISS-182) › rejects an out-of-range value and does not persist it (1.0s)
  ✓    8 [chromium] › tests/e2e/admin-configuration.spec.ts:123:3 › Admin configuration E2E (ISS-182) › the setup wizard surfaces the seeded configuration for review (1.4s)
  ✓    9 [chromium] › tests/e2e/admin-inventory.spec.ts:4:3 › Admin Backoffice Inventory Adjustment E2E › authenticates as admin, navigates to inventory, and updates stock level (887ms)
  ✓   10 [chromium] › tests/e2e/admin-list-pagination.spec.ts:51:1 › products and orders page real filtered rows; a changed filter resets the page (2.8s)
  ✓   11 [chromium] › tests/e2e/admin-list-pagination.spec.ts:84:1 › pending list query streams the loading contract on page/filter navigation (2.1s)
[WebServer] ⨯ a [Error]: Failed query: select "bookings"."id", "bookings"."booking_number", "bookings"."order_id", "bookings"."order_item_id", "bookings"."variant_id", "bookings"."user_id", "bookings"."customer_email", "bookings"."customer_name", "bookings"."collaborator_id", "bookings"."scheduled_start_at", "bookings"."scheduled_end_at", "bookings"."duration_minutes", "bookings"."status", "bookings"."meeting_provider", "bookings"."meeting_room_name", "bookings"."meeting_url", "bookings"."voice_only_url", "bookings"."customer_notes", "bookings"."collaborator_notes", "bookings"."cancelled_by", "bookings"."cancel_reason", "bookings"."rescheduled_from_id", "bookings"."reminder_24h_sent_at", "bookings"."reminder_1h_sent_at", "bookings"."created_at", "bookings"."updated_at", "users"."email" from "bookings" left join "users" on "bookings"."collaborator_id" = "users"."id" where "bookings"."collaborator_id" = $1 order by "bookings"."scheduled_start_at" desc, "bookings"."id" asc limit $2
[WebServer] params: not-a-uuid,26
[WebServer]     at ao.queryWithCache (/home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:33434)
[WebServer]     at process.processTicksAndRejections (node:internal/process/task_queues:103:5)
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:35967
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/src_app_[locale]_admin_sessions_18n_ljnc82w7w._.js:1:4907 {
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
[WebServer]   digest: '598039442'
[WebServer] }
[WebServer] ⨯ a [Error]: Failed query: select "bookings"."id", "bookings"."booking_number", "bookings"."order_id", "bookings"."order_item_id", "bookings"."variant_id", "bookings"."user_id", "bookings"."customer_email", "bookings"."customer_name", "bookings"."collaborator_id", "bookings"."scheduled_start_at", "bookings"."scheduled_end_at", "bookings"."duration_minutes", "bookings"."status", "bookings"."meeting_provider", "bookings"."meeting_room_name", "bookings"."meeting_url", "bookings"."voice_only_url", "bookings"."customer_notes", "bookings"."collaborator_notes", "bookings"."cancelled_by", "bookings"."cancel_reason", "bookings"."rescheduled_from_id", "bookings"."reminder_24h_sent_at", "bookings"."reminder_1h_sent_at", "bookings"."created_at", "bookings"."updated_at", "users"."email" from "bookings" left join "users" on "bookings"."collaborator_id" = "users"."id" where "bookings"."collaborator_id" = $1 order by "bookings"."scheduled_start_at" desc, "bookings"."id" asc limit $2
[WebServer] params: not-a-uuid,26
[WebServer]     at ao.queryWithCache (/home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:33434)
[WebServer]     at process.processTicksAndRejections (node:internal/process/task_queues:103:5)
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:35967
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/src_app_[locale]_admin_sessions_18n_ljnc82w7w._.js:1:4907 {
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
[WebServer]   digest: '598039442'
[WebServer] }
  ✓   12 [chromium] › tests/e2e/admin-list-pagination.spec.ts:120:1 › query failure renders a recoverable list error, not empty or SQL details (1.4s)
  ✓   13 [chromium] › tests/e2e/admin-ops.spec.ts:21:3 › Admin ops screens E2E (ISS-117 P2/P3) › admin sees sessions, customers, jobs, deliverables, newsletter (2.9s)
  ✓   14 [chromium] › tests/e2e/admin-ops.spec.ts:74:3 › Admin ops screens E2E (ISS-117 P2/P3) › the LLM costs page redirects anonymous visitors to login (327ms)
  ✓   15 [chromium] › tests/e2e/admin-ops.spec.ts:79:3 › Admin ops screens E2E (ISS-117 P2/P3) › collaborators are denied every ops screen (2.5s)
  ✓   16 [chromium] › tests/e2e/admin-order-detail.spec.ts:63:3 › Admin order detail E2E › finds, views, fulfills, and cancels an order (1.3s)
  ✓   17 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:21:3 › admin product import storage fallback (GH-213b) › falls back to multipart when storage returns 503 for <= 4 MB files (2.0s)
  ✓   18 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:75:3 › admin product import storage fallback (GH-213b) › refuses multipart fallback and shows storage error for > 4 MB files (2.4s)
  ✓   19 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:122:3 › admin product import storage fallback (GH-213b) › falls back to multipart when object preview returns 503 for <= 4 MB files (2.0s)
  ✓   20 [chromium] › tests/e2e/admin-product-import.spec.ts:21:3 › admin product import (ISS-213) › previews and imports a CSV catalog (1.9s)
  ✓   21 [chromium] › tests/e2e/admin-product-import.spec.ts:93:3 › admin product import (ISS-213) › requires confirmation before deactivating an omitted variant (2.1s)
  ✓   22 [chromium] › tests/e2e/admin-product-prompts.spec.ts:17:3 › Admin product edit — Prompts tab E2E › renders 5 drafts and supports copy + download (1.3s)
  ✓   23 [chromium] › tests/e2e/admin-product-prompts.spec.ts:66:3 › Admin product edit — Prompts tab E2E › denies collaborators the product edit screens (827ms)
  ✓   24 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:23:3 › sessions filter follows the URL › clearing the filter also clears the select (1.3s)
  ✓   25 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:37:3 › sessions filter follows the URL › submitting after a clear does not resurrect the old filter (2.1s)
  ✓   26 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:28:3 › admin setup reminder (ISS-216) › the owner sees a labelled setup badge, not a bare dot (618ms)
  ✓   27 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:40:3 › admin setup reminder (ISS-216) › the setup badge never claims completion when setup is unfinished (617ms)
  ✓   28 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:47:3 › admin setup reminder (ISS-216) › keeps the original data-incomplete marker on the setup link (612ms)
  ✓   29 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:54:3 › admin setup reminder (ISS-216) › the setup link still navigates and stays owner-only (1.3s)
  ✓   30 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:62:3 › admin setup reminder (ISS-216) › a non-owner never sees the setup entry at all (1.0s)
  ✓   31 [chromium] › tests/e2e/admin-sidebar.spec.ts:27:3 › admin sidebar hierarchy (ISS-215) › admin sees the ordered groups and a live active state (1.5s)
  ✓   32 [chromium] › tests/e2e/admin-sidebar.spec.ts:53:3 › admin sidebar hierarchy (ISS-215) › active state follows client-side navigation (993ms)
  ✓   33 [chromium] › tests/e2e/admin-sidebar.spec.ts:62:3 › admin sidebar hierarchy (ISS-215) › operations is collapsed unless one of its children is active (1.1s)
  ✓   34 [chromium] › tests/e2e/admin-sidebar.spec.ts:72:3 › admin sidebar hierarchy (ISS-215) › collaborator sees only overview, sales, and account (766ms)
  ✓   35 [chromium] › tests/e2e/admin-sidebar.spec.ts:84:3 › admin sidebar hierarchy (ISS-215) › owner sees the owner secondary group and the admin groups (866ms)
  ✓   36 [chromium] › tests/e2e/admin-sidebar.spec.ts:93:3 › admin sidebar hierarchy (ISS-215) › mobile rail keeps the same groups and test ids (847ms)
  ✓   37 [chromium] › tests/e2e/admin.spec.ts:5:3 › Admin Backoffice E2E › allows admin to log in and view inventory dashboard (642ms)
  ✓   38 [chromium] › tests/e2e/admin.spec.ts:17:3 › Admin Backoffice E2E › density control applies compact mode and persists it across reloads (926ms)
  ✓   39 [chromium] › tests/e2e/auth.spec.ts:4:3 › Authentication E2E › allows customer to log in and redirects appropriately (569ms)
  ✓   40 [chromium] › tests/e2e/auth.spec.ts:16:3 › Authentication E2E › rejects unauthorized access to admin dashboard (306ms)
  ✓   41 [chromium] › tests/e2e/catalog-pagination.spec.ts:81:3 › Catalog pagination (ISS-190) › splits the result set into 24 + 6 with no overlap (730ms)
  ✓   42 [chromium] › tests/e2e/catalog-pagination.spec.ts:111:3 › Catalog pagination (ISS-190) › preserves the search and sort when paging (548ms)
  ✓   43 [chromium] › tests/e2e/catalog-pagination.spec.ts:135:3 › Catalog pagination (ISS-190) › applying a filter resets to page 1 (852ms)
  ✓   44 [chromium] › tests/e2e/catalog-pagination.spec.ts:150:3 › Catalog pagination (ISS-190) › shows an honest out-of-range state instead of a fake empty catalog (533ms)
  ✓   45 [chromium] › tests/e2e/catalog-pagination.spec.ts:168:3 › Catalog pagination (ISS-190) › normalizes an invalid page value to page 1 (508ms)
  ✓   46 [chromium] › tests/e2e/catalog-pagination.spec.ts:176:3 › Catalog pagination (ISS-190) › keeps the two empty states distinct (502ms)
  ✓   47 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:24:3 › Catalog sale pricing & attribute facets (ISS-113) › shows a sale badge on the discounted seeded product card (415ms)
  ✓   48 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:36:3 › Catalog sale pricing & attribute facets (ISS-113) › shows no sale badge on a product without a compare-at price (377ms)
  ✓   49 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:45:3 › Catalog sale pricing & attribute facets (ISS-113) › filters the catalog by public attribute facets (789ms)
  ✓   50 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:64:3 › Catalog sale pricing & attribute facets (ISS-113) › PDP renders the sale block and the attributes spec list (512ms)
  ✓   51 [chromium] › tests/e2e/checkout-consent.spec.ts:3:1 › checkout rejects missing consent even after browser validation is bypassed (1.4s)
  ✓   52 [chromium] › tests/e2e/checkout-journey.spec.ts:4:3 › Full Checkout & Order Confirmation E2E › completes end-to-end checkout and lands on order confirmation (1.2s)
  ✓   53 [chromium] › tests/e2e/checkout-payment-states.spec.ts:27:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_failed banner and keeps the form retryable (690ms)
  ✓   54 [chromium] › tests/e2e/checkout-payment-states.spec.ts:41:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner (695ms)
  ✓   55 [chromium] › tests/e2e/checkout-payment-states.spec.ts:51:3 › Checkout payment states (ISS-105 client half) › ignores payment params outside the allowlist (781ms)
  ✓   56 [chromium] › tests/e2e/checkout-payment-states.spec.ts:57:3 › Checkout payment states (ISS-105 client half) › unconfigured checkout lands on confirmation with the not-configured notice (1.1s)
  ✓   57 [chromium] › tests/e2e/contact-admin.spec.ts:16:3 › Contact inbox (ISS-167) › submitting the contact form persists the enquiry and it reaches the admin inbox (1.9s)
  ✓   58 [chromium] › tests/e2e/contact-admin.spec.ts:74:3 › Contact inbox (ISS-167) › admin can note, reply, assign, tag, filter and export (5.4s)
  ✓   59 [chromium] › tests/e2e/contact-admin.spec.ts:165:3 › Contact inbox (ISS-167) › honeypot submissions are dropped silently and never stored (2.0s)
  ✓   60 [chromium] › tests/e2e/iss-202-forms.spec.ts:17:1 › registration retains required fields and password validation (474ms)
  ✓   61 [chromium] › tests/e2e/iss-202-forms.spec.ts:29:1 › setup remains owner-only and renders its disclaimer (1.6s)
  ✓   62 [chromium] › tests/e2e/iss-202-forms.spec.ts:41:1 › admin creates a product with extended fields (1.3s)
  ✓   63 [chromium] › tests/e2e/iss-202-forms.spec.ts:85:1 › admin create and edit reject blank titles and store trimmed Unicode (6.8s)
  ✓   64 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six en documents with explicit draft status and footer links (1.5s)
  ✓   65 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six es-MX documents with explicit draft status and footer links (1.5s)
  ✓   66 [chromium] › tests/e2e/legal-pages.spec.ts:42:3 › Public legal documents (LEG-AC-02–05/11) › preserves cookie preferences after moving the document to server rendering (472ms)
  ✓   67 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:29:3 › Newsletter unsubscribe (ISS-127) › GET shows a masked confirmation without mutating; POST is idempotent (1.0s)
  ✓   68 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:80:3 › Newsletter unsubscribe (ISS-127) › reports an address that was never subscribed as nothing to do (559ms)
  ✓   69 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:91:3 › Newsletter unsubscribe (ISS-127) › rejects a tampered token with its own explanation (397ms)
  ✓   70 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:103:3 › Newsletter unsubscribe (ISS-127) › explains an expired link instead of failing silently (398ms)
  ✓   71 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:119:3 › Newsletter unsubscribe (ISS-127) › is not indexable (111ms)
  ✓   72 [chromium] › tests/e2e/privacy-rights.spec.ts:22:3 › Privacy rights E2E › shows the email and deletion panels (907ms)
  ✓   73 [chromium] › tests/e2e/privacy-rights.spec.ts:28:3 › Privacy rights E2E › requests and cancels account deletion during the grace period (1.1s)
  ✓   74 [chromium] › tests/e2e/product-visibility-no-redeploy.spec.ts:32:3 › Admin-created products are visible without a redeploy › a product created in the admin appears on home, catalog page 1 and its PDP (2.1s)
  ✓   75 [chromium] › tests/e2e/seo-metadata.spec.ts:10:3 › SEO metadata, sitemap & robots (ISS-114) › serves /sitemap.xml with locale-prefixed product URLs and lastmod (93ms)
  ✓   76 [chromium] › tests/e2e/seo-metadata.spec.ts:25:3 › SEO metadata, sitemap & robots (ISS-114) › serves /robots.txt with the sensitive-route policy and sitemap reference (93ms)
  ✓   77 [chromium] › tests/e2e/seo-metadata.spec.ts:43:3 › SEO metadata, sitemap & robots (ISS-114) › PDP renders Product+Breadcrumb JSON-LD and OG/Twitter/canonical metadata (561ms)
  ✓   78 [chromium] › tests/e2e/seo-metadata.spec.ts:103:3 › SEO metadata, sitemap & robots (ISS-114) › catalog has one heading and ItemList in SSR and the settled DOM (455ms)
  ✓   79 [chromium] › tests/e2e/seo-metadata.spec.ts:119:3 › SEO metadata, sitemap & robots (ISS-114) › newsletter submit shows the success state (718ms)
[WebServer] {"level":"warn","time":"2026-12-13T01:34:21.014Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   80 [chromium] › tests/e2e/status-page.spec.ts:13:3 › Status page (ISS-164) › is public, reachable without a session, and names every component (411ms)
[WebServer] {"level":"warn","time":"2026-12-13T01:34:21.757Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   81 [chromium] › tests/e2e/status-page.spec.ts:33:3 › Status page (ISS-164) › is linked from the footer so it can be found without a URL (534ms)
[WebServer] {"level":"warn","time":"2026-12-13T01:34:22.247Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   82 [chromium] › tests/e2e/status-page.spec.ts:46:3 › Status page (ISS-164) › has a Spanish page and links it from the Spanish footer (665ms)
[WebServer] {"level":"warn","time":"2026-12-13T01:34:23.140Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   83 [chromium] › tests/e2e/status-page.spec.ts:60:3 › Status page (ISS-164) › renders for a signed-in visitor (782ms)
  ✓   84 [chromium] › tests/e2e/storefront.spec.ts:14:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders the localized home title in Spanish (388ms)
  ✓   85 [chromium] › tests/e2e/storefront.spec.ts:19:3 › Storefront Purchasing Journey & Cart Drawer E2E › accepts a custom home title but rejects a layout fallback or missing title (416ms)
  ✓   86 [chromium] › tests/e2e/storefront.spec.ts:37:3 › Storefront Purchasing Journey & Cart Drawer E2E › navigates landing page, views rich PDP, adds to cart (opening drawer), and visits cart (967ms)
  ✓   87 [chromium] › tests/e2e/storefront.spec.ts:78:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders public institutional & legal pages and submits contact form (2.2s)
  ✓   88 [chromium] › tests/e2e/storefront.spec.ts:122:3 › Storefront Purchasing Journey & Cart Drawer E2E › shows the localized recovery link for an unknown storefront route (520ms)
  ✓   89 [chromium] › tests/e2e/streaming.spec.ts:5:3 › streamed-content assertion readiness › waits for a staged React segment to be removed (101ms)
  ✓   90 [chromium] › tests/e2e/streaming.spec.ts:15:3 › streamed-content assertion readiness › does not hide persistent duplicate headings or JSON-LD (300ms)
  ✓   91 [chromium] › tests/e2e/theme-fallback.spec.ts:4:3 › Theming fallback (no pack active) › renders the default hero, not a slot override (358ms)
  -   92 [chromium] › tests/e2e/theme-override.spec.ts:19:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  -   93 [chromium] › tests/e2e/theme-override.spec.ts:73:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -   94 [chromium] › tests/e2e/theme-override.spec.ts:98:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back
  ✓   95 [chromium] › tests/e2e/theme-token-contract.spec.ts:46:3 › Generated theme token runtime contract › server cookies switch shell and controls across presets/modes and survive reload without style injection (822ms)
[WebServer] {"level":"warn","time":"2026-12-13T01:34:29.662Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓   96 [chromium] › tests/e2e/theme-token-contract.spec.ts:88:3 › Generated theme token runtime contract › unknown cookies fall back to the configured preset and valid mode defaults (334ms)
  ✓   97 [chromium] › tests/e2e/theme-token-contract.spec.ts:102:3 › Default storefront mode › no cookie ignores the dark OS preference and defaults to light (409ms)
  ✓   98 [chromium] › tests/e2e/theme-token-contract.spec.ts:111:3 › Default storefront mode › an explicit system mode still follows the dark OS preference (375ms)
  ✓   99 [chromium] › tests/e2e/admin-list-recovery.spec.ts:23:1 › missing admin detail records retain HTTP 404 before any fallback streams (1.9s)
  ✓  100 [chromium] › tests/e2e/admin-list-recovery.spec.ts:38:1 › existing detail records still render after the pre-stream lookup (1.4s)
  ✓  101 [chromium] › tests/e2e/admin-list-recovery.spec.ts:73:1 › retry re-runs the real server query and recovers after the database fault clears (826ms)
  ✓  102 [chromium] › tests/e2e/admin-list-recovery.spec.ts:111:1 › capability denials are HTTP redirects before list loading can stream (534ms)
  ✓  103 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:51:1 › two tabs submit only intentional edits and keep both changes on the same tier (2.3s)
  ✓  104 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:83:1 › a stale edit cannot overwrite another tab; reload before explicitly restoring defaults (2.5s)
  ✓  105 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:122:1 › a failed editor read never turns defaults into an editable baseline (921ms)
  ✓  106 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:143:1 › an audit failure rolls back the value, preserves the draft and permits one retry (1.0s)
  ✓  107 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:167:1 › a session lost after load cannot save the draft (686ms)
  ✓  108 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:180:1 › a simulated refresh-pending result offers refresh only after a real commit (1.0s)
  ✓  109 [chromium] › tests/e2e/legal-owner.spec.ts:59:1 › owner reviews, edits, withdraws and restores without silently republishing; shared legal DB stays untouched (7.7s)
  ✓  110 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › admin session cannot read either owner page or see owner navigation (924ms)
  ✓  111 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › customer session cannot read either owner page or see owner navigation (700ms)
  ✓  112 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › collaborator session cannot read either owner page or see owner navigation (884ms)
  ✓  113 [chromium] › tests/e2e/product-image-identity.spec.ts:22:1 › a mixed-case upload has one stable URL in the editor, product metadata and JSON-LD (1.1s)
  ✓  114 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.7s)
  ✓  115 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › en: follow books-only and matching category links through deactivation and deletion (6.5s)
  ✓  116 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.5s)
  ✓  117 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.9s)
  ✓  118 [chromium] › tests/e2e/checkout-country.spec.ts:24:3 › en: correct an invalid country inline and place exactly one order (2.9s)
  ✓  119 [chromium] › tests/e2e/checkout-country.spec.ts:24:3 › es-MX: correct an invalid country inline and place exactly one order (2.3s)
  ✓  120 [chromium] › tests/e2e/legal-outage.spec.ts:7:1 › cold-start legal settings failure keeps statutory disclosure visible instead of assuming MX is off (1.0s)

  3 skipped
  117 passed (2.8m)
    End-to-End Browser Journeys passed
--> Running Gate 6b: Themed Override E2E...

> commerce-starter@0.1.0 test:e2e:theme:screens
> bash scripts/theming/e2e-packs.sh

--> themed E2E: THEME_PACKS=atelier-sample

Running 7 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.7s)
  ✓  2 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › en: follow books-only and matching category links through deactivation and deletion (6.6s)
  ✓  3 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.6s)
  ✓  4 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › es-MX: follow books-only and matching category links through deactivation and deletion (5.4s)
  ✓  5 [chromium] › tests/e2e/theme-override.spec.ts:19:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override (700ms)
  -  6 [chromium] › tests/e2e/theme-override.spec.ts:73:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -  7 [chromium] › tests/e2e/theme-override.spec.ts:98:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back

  2 skipped
  5 passed (20.0s)
--> themed E2E: THEME_PACKS=editorial-reference

Running 7 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.6s)
  ✓  2 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › en: follow books-only and matching category links through deactivation and deletion (5.7s)
  ✓  3 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.5s)
  ✓  4 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › es-MX: follow books-only and matching category links through deactivation and deletion (5.6s)
  -  5 [chromium] › tests/e2e/theme-override.spec.ts:19:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  ✓  6 [chromium] › tests/e2e/theme-override.spec.ts:73:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window (1.1s)
  ✓  7 [chromium] › tests/e2e/theme-override.spec.ts:98:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back (619ms)

  1 skipped
  6 passed (20.4s)
    Themed Override E2E passed
ALL 9 VERIFICATION STAGES PASSED! Verification written to reports/FINAL_RELEASE_REPORT.md (copied to reports/latest.md)
```

## Appended 2026-12-13T01:36:12.392Z

- **command**: `cat reports/latest.md`
- **exit**: 0

```text
# Milestone Release & Verification Report

Started: 2026-12-13 01:31:28 UTC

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

## Appended 2026-12-13T01:36:43.798Z

- **command**: `npx vitest run tests/unit/checkout-country.test.ts tests/integration/checkout-consent.test.ts --reporter verbose`
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > requires consent first and rejects ambiguous web values before creating a cart 9ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > validates supplied addresses at the session boundary even without a cart 4ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > web: no cart, stock, order or payment changes before one corrected checkout 96ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > shippingAddress: no cart, stock, order or payment changes before one corrected checkout 93ms
 ✓ tests/integration/checkout-consent.test.ts > #275 HIGH-09 country rejection and recovery > billingAddress: no cart, stock, order or payment changes before one corrected checkout 86ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > web action rejects absent/partial consent before cart mutation 17ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {} 1ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":true} 1ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":true,"acceptPrivacy":false} 1ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API rejects invalid consent with 422, even without a cart: {"acceptTerms":"true","acceptPrivacy":"true"} 0ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > web acceptance writes current locale versions and server time, ignoring forged versions 34ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API persists the same consent for product/booking variant 0 30ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > API persists the same consent for product/booking variant 1 30ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > live drafts fail closed in both transports without creating an order 35ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > handles paid replay after legal becomes live-unready without rewriting consent 93ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > handles cancelled replay after legal becomes live-unready without rewriting consent 47ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 web/API consent persistence on real PostgreSQL > idempotent order replays never rewrite acceptance; legacy/internal rows remain nullable 28ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects admin on owner pages and actions, including forged actor fields 295ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects customer on owner pages and actions, including forged actor fields 9ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects collaborator on owner pages and actions, including forged actor fields 8ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > rejects anonymous on owner pages and actions, including forged actor fields 4ms
 ✓ tests/integration/checkout-consent.test.ts > ISS-126 real-session server action/page boundaries > owner identity action reads its real session, persists and invalidates legal cache; stale edits are rejected 10ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > normalizes "mx" to MX 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > normalizes "\t mx  " to MX 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > normalizes "US" to US 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > normalizes "Us" to US 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > normalizes "me" to ME 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > normalizes "gb" to GB 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > normalizes "ss" to SS 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > normalizes "ax" to AX 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects undefined without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects null without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects 12 without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "   " without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "\t \n" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "M" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "MEX" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "12" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "ZZ" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "AA" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "UK" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "EU" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "XK" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "XX" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "AN" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "M X" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "ß" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "ıd" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "uſ" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > rejects "ＭＸ" without guessing a country 0ms
 ✓ tests/unit/checkout-country.test.ts > checkout countries (HIGH-09) > accepts exactly the assigned ISO 3166-1 set, in either case 7ms

 Test Files  2 passed (2)
      Tests  52 passed (52)
   Start at  01:36:22
   Duration  2.69s (transform 676ms, setup 25ms, collect 774ms, tests 1.51s, environment 0ms, prepare 106ms)
```

## Appended 2026-12-13T01:36:43.798Z

- **command**: `npx playwright test tests/e2e/checkout-country.spec.ts tests/e2e/checkout-consent.spec.ts tests/e2e/checkout-journey.spec.ts tests/e2e/checkout-payment-states.spec.ts --retries=0`
- **exit**: 0

```text

Running 8 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/checkout-consent.spec.ts:3:1 › checkout rejects missing consent even after browser validation is bypassed (2.2s)
  ✓  2 [chromium] › tests/e2e/checkout-journey.spec.ts:4:3 › Full Checkout & Order Confirmation E2E › completes end-to-end checkout and lands on order confirmation (1.6s)
  ✓  3 [chromium] › tests/e2e/checkout-payment-states.spec.ts:27:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_failed banner and keeps the form retryable (832ms)
  ✓  4 [chromium] › tests/e2e/checkout-payment-states.spec.ts:41:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner (834ms)
  ✓  5 [chromium] › tests/e2e/checkout-payment-states.spec.ts:51:3 › Checkout payment states (ISS-105 client half) › ignores payment params outside the allowlist (845ms)
  ✓  6 [chromium] › tests/e2e/checkout-payment-states.spec.ts:57:3 › Checkout payment states (ISS-105 client half) › unconfigured checkout lands on confirmation with the not-configured notice (1.3s)
  ✓  7 [chromium] › tests/e2e/checkout-country.spec.ts:24:3 › en: correct an invalid country inline and place exactly one order (3.2s)
  ✓  8 [chromium] › tests/e2e/checkout-country.spec.ts:24:3 › es-MX: correct an invalid country inline and place exactly one order (2.5s)

  8 passed (17.3s)
```

## Appended 2026-12-13T02:09:53.541Z

- **command**: `git rev-parse HEAD && git status --porcelain && npm run verify 2>&1`
- **exit**: 1

```text
0470c59be3e5ff35729a49daeb5e7a961b20b018
?? docs/planning/issues/GH-275-shared-storefront.md

> commerce-starter@0.1.0 verify
> bash scripts/verify.sh

Commerce Starter verification — 2026-12-13 01:51:35 UTC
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

[design-system] palette: 18 finding(s)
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

 ✓ tests/unit/iss-156-access-inventory.test.ts (5 tests) 1066ms
   ✓ ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class  1040ms
 ✓ tests/unit/register-role-guard.test.ts (9 tests) 579ms
   ✓ registerUser role guard > exposes an explicit allowlist that excludes owner and collaborator  485ms
 ✓ tests/unit/verify.test.ts (14 tests) 369ms
 ✓ tests/unit/design-tokens.test.ts (276 tests) 267ms
 ✓ tests/unit/other-boundary-security.test.ts (4 tests) 241ms
 ✓ tests/unit/deliverable-download-boundaries.test.ts (4 tests) 210ms
stderr | tests/unit/admin-list-pagination.test.tsx > admin list routes execute SQL windows (real Drizzle query builder) > sessions requests 25 rows + lookahead, with offset and deterministic order
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/unit/admin-list-pagination.test.tsx (48 tests) 108ms
 ✓ tests/unit/settings-audit.test.ts (9 tests) 100ms
 ✓ tests/unit/i18n.test.ts (4 tests) 47ms
 ✓ tests/unit/surfaces/admin-contract.test.tsx (65 tests) 74ms
 ✓ tests/unit/email.test.ts (6 tests) 74ms
 ✓ tests/unit/email-scope-guards.test.ts (6 tests) 68ms
 ✓ tests/unit/catalog-import-parser.test.ts (14 tests) 46ms
 ✓ tests/unit/llm-config.test.ts (22 tests) 34ms
 ✓ tests/unit/newsletter-welcome-fail-closed.test.ts (4 tests) 40ms
 ✓ tests/unit/component-catalog.test.ts (9 tests) 35ms
 ✓ tests/unit/role-source-static.test.ts (6 tests) 42ms
 ✓ tests/unit/legal-compliance.test.tsx (30 tests) 36ms
 ✓ tests/unit/surfaces/palette-gate.test.ts (18 tests) 38ms
 ✓ tests/unit/components/form-controls.test.tsx (52 tests) 24ms
 ✓ tests/unit/components/display.test.tsx (43 tests) 16ms
 ✓ tests/unit/zod4-compat.test.ts (4 tests) 4ms
 ✓ tests/unit/storefront-slot-usage.test.ts (14 tests) 23ms
 ✓ tests/unit/empty-states/states.test.tsx (40 tests) 25ms
 ✓ tests/unit/release-audit-checks.test.ts (37 tests) 19ms
 ✓ tests/unit/settings-registry.test.ts (16 tests) 29ms
 ✓ tests/unit/platform-status.test.ts (11 tests) 24ms
 ✓ tests/unit/surfaces/admin-nav.test.tsx (7 tests) 9ms
stderr | tests/unit/components/button.test.tsx > Button > forwards rest props and refs to the native button
A button can only specify a formAction along with type="submit" or no type.

 ✓ tests/unit/components/button.test.tsx (33 tests) 13ms
 ✓ tests/unit/availability-time.test.ts (15 tests) 19ms
 ✓ tests/unit/csp-middleware.test.ts (9 tests) 16ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx (5 tests) 18ms
 ✓ tests/unit/components/atom-contract.test.ts (16 tests) 14ms
 ✓ tests/unit/empty-states/image-upload.test.ts (33 tests) 14ms
 ✓ tests/unit/deploy-vercel.test.ts (26 tests) 14ms
 ✓ tests/unit/push-env.test.ts (41 tests) 14ms
 ✓ tests/unit/pdp-split.test.tsx (5 tests) 17ms
 ✓ tests/unit/compliance-readiness.test.ts (25 tests) 9ms
 ✓ tests/unit/legal-review.test.tsx (9 tests) 10ms
 ✓ tests/unit/storage-presign.test.ts (3 tests) 8ms
 ✓ tests/unit/compliance-rendering.test.tsx (5 tests) 10ms
 ✓ tests/unit/booking-action-error-security.test.ts (1 test) 10ms
 ✓ tests/unit/ready-llm-config.test.ts (5 tests) 11ms
{"level":"warn","time":"2026-12-13T01:52:00.612Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"LLM endpoint returned HTTP 500"}
{"level":"warn","time":"2026-12-13T01:52:00.614Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T01:52:00.615Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T01:52:00.616Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider refused: cleartext_credential"}
{"level":"warn","time":"2026-12-13T01:52:00.616Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/unit/ai-deliverables-adapter-costs.test.ts (9 tests) 11ms
 ✓ tests/unit/product-create-action.test.ts (16 tests) 10ms
 ✓ tests/unit/components/structure.test.tsx (19 tests) 16ms
 ✓ tests/unit/product-create-page.test.ts (2 tests) 7ms
 ✓ tests/unit/contact-newsletter-actions.test.ts (5 tests) 7ms
 ✓ tests/unit/checkout-country.test.ts (30 tests) 7ms
 ✓ tests/unit/compliance-registry.test.ts (14 tests) 11ms
 ✓ tests/unit/commerce-screen-defaults.test.tsx (19 tests) 13ms
 ✓ tests/unit/ai-deliverables-handler.test.ts (4 tests) 9ms
 ✓ tests/unit/backup-security.test.ts (5 tests) 8ms
 ✓ tests/unit/payments-outbound.test.ts (19 tests) 8ms
 ✓ tests/unit/deploy-iss159.test.ts (22 tests) 8ms
 ✓ tests/unit/headless-cors.test.ts (9 tests) 8ms
 ✓ tests/unit/incident-drill.test.ts (12 tests) 4ms
 ✓ tests/unit/ai-deliverables.test.ts (3 tests) 8ms
 ✓ tests/unit/deploy-preflight.test.ts (18 tests) 3ms
 ✓ tests/unit/marketing-prompts.test.ts (10 tests) 6ms
 ✓ tests/unit/theming.test.ts (4 tests) 5ms
 ✓ tests/unit/theme-activation.test.ts (9 tests) 7ms
 ✓ tests/unit/email-provider.test.ts (22 tests) 6ms
 ✓ tests/unit/rls-migration-safety.test.ts (8 tests) 6ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts (9 tests) 6ms
 ✓ tests/unit/seo.test.ts (18 tests) 5ms
 ✓ tests/unit/unsubscribe-token.test.ts (19 tests) 5ms
 ✓ tests/unit/product-customizations.test.ts (10 tests) 3ms
 ✓ tests/unit/rejection-limiter.test.ts (3 tests) 6ms
 ✓ tests/unit/openapi-spec.test.ts (11 tests) 5ms
 ✓ tests/unit/evidence-hygiene.test.ts (11 tests) 5ms
 ✓ tests/unit/catalog-browse-filters.test.ts (23 tests) 5ms
 ✓ tests/unit/no-pii-logs.test.ts (7 tests) 5ms
 ✓ tests/unit/local-provider.test.ts (53 tests) 6ms
 ✓ tests/unit/compliance-source-static.test.ts (9 tests) 4ms
 ✓ tests/unit/logger.test.ts (3 tests) 5ms
 ✓ tests/unit/pg-error-unwrap.test.ts (7 tests) 5ms
 ✓ tests/unit/ai-deliverables-cost-controls.test.ts (23 tests) 10ms
 ✓ tests/unit/catalog-import-object-key.test.ts (5 tests) 3ms
 ✓ tests/unit/newsletter-csv.test.ts (9 tests) 4ms
 ✓ tests/unit/order-proof.test.ts (12 tests) 4ms
 ✓ tests/unit/migration-safety.test.ts (15 tests) 6ms
 ✓ tests/unit/payments.test.ts (9 tests) 3ms
 ✓ tests/unit/env-template-docs.test.ts (12 tests) 3ms
 ✓ tests/unit/settings-values.test.ts (13 tests) 3ms
 ✓ tests/unit/contact-inbox.test.ts (11 tests) 4ms
 ✓ tests/unit/design-system-gate.test.ts (6 tests) 2ms
 ✓ tests/unit/smoke.test.ts (17 tests) 3ms
 ✓ tests/unit/privacy-export.test.ts (4 tests) 2ms
 ✓ tests/unit/rate-limit-buckets.test.ts (11 tests) 3ms
 ✓ tests/unit/csp.test.ts (8 tests) 3ms
 ✓ tests/unit/email-transport.test.ts (10 tests) 2ms
 ✓ tests/unit/deploy-rollback-policy.test.ts (12 tests) 3ms
 ✓ tests/unit/session-token.test.ts (10 tests) 3ms
 ✓ tests/unit/totp.test.ts (4 tests) 3ms
 ✓ tests/unit/api-error-security.test.ts (6 tests) 3ms
 ✓ tests/unit/theme-pack.test.ts (3 tests) 2ms
 ✓ tests/unit/components/cn.test.ts (8 tests) 4ms
 ✓ tests/unit/contact-reconcile-args.test.ts (8 tests) 2ms
 ✓ tests/unit/availability-windows.test.ts (10 tests) 2ms
 ✓ tests/unit/order-authorization.test.ts (14 tests) 2ms
 ✓ tests/unit/migrate-contract-guard.test.ts (3 tests) 2ms
 ✓ tests/unit/worker-route.test.ts (3 tests) 2ms
 ✓ tests/unit/pricing.test.ts (7 tests) 2ms
 ✓ tests/unit/i18n-scanner.test.ts (6 tests) 2ms
 ✓ tests/unit/owner-claim.test.ts (6 tests) 1ms
 ✓ tests/unit/screen-props.test.ts (4 tests) 1ms
 ✓ tests/unit/production-guard.test.ts (7 tests) 2ms
 ✓ tests/unit/direct-database-url.test.ts (4 tests) 1ms
 ✓ tests/unit/checkout-navigation.test.ts (8 tests) 2ms
 ✓ tests/unit/db-urls.test.ts (8 tests) 1ms
 ✓ tests/unit/order-proof-env-guard.test.ts (6 tests) 2ms
 ✓ tests/unit/owner-governance.test.ts (7 tests) 1ms
 ✓ tests/unit/csp-report.test.ts (4 tests) 1ms
 ✓ tests/unit/e2e-db-target.test.ts (6 tests) 1ms
 ✓ tests/unit/privacy-response-templates.test.ts (3 tests) 1ms
 ✓ tests/unit/permissions.test.ts (5 tests) 1ms
 ✓ tests/unit/deploy-ci-assert.test.ts (6 tests) 1ms
 ✓ tests/unit/setup-wizard.test.ts (7 tests) 1ms
 ✓ tests/unit/catalog-import-token.test.ts (3 tests) 1ms
 ✓ tests/unit/session-revocation-form.test.tsx (1 test) 1ms
 ✓ tests/unit/deliverable-authorization.test.ts (4 tests) 1ms
 ✓ tests/unit/migration-phase.test.ts (5 tests) 1ms
 ✓ tests/unit/privacy-business-days.test.ts (5 tests) 1ms
 ✓ tests/unit/checkout-identity-source.test.ts (6 tests) 1ms
 ✓ tests/unit/contact-delivery-freeze.test.ts (5 tests) 1ms
 ✓ tests/unit/privacy-deletion.test.ts (5 tests) 1ms
 ✓ tests/unit/settings-form-labels.test.tsx (5 tests) 1ms
 ✓ tests/unit/booking-slots.test.ts (2 tests) 1ms
 ✓ tests/unit/db-url-usage.test.ts (8 tests) 1ms
 ✓ tests/unit/jitsi.test.ts (3 tests) 1ms
 ✓ tests/unit/screen-registry.test.ts (4 tests) 1ms
 ✓ tests/unit/booking-0021-cutover.test.ts (2 tests) 1ms
 ✓ tests/unit/status-database-free-path.test.ts (4 tests) 1ms
 ✓ tests/unit/deploy-state.test.ts (4 tests) 1ms
 ✓ tests/unit/surfaces/setup-nav-badge.test.ts (5 tests) 1ms
 ✓ tests/unit/n1-contract-check.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-retention-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/deploy-evidence.test.ts (4 tests) 1ms
 ✓ tests/unit/booking-migration-phase.test.ts (1 test) 1ms
 ✓ tests/unit/privacy-requests.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-errors.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-rectification.test.ts (2 tests) 1ms
 ✓ tests/unit/db-client-options.test.ts (3 tests) 1ms
 ✓ tests/unit/store-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/postgres-js-url.test.ts (3 tests) 1ms
 ✓ tests/unit/pagination-policy.test.ts (2 tests) 0ms
 ✓ tests/unit/booking-state-machine.test.ts (3 tests) 1ms
 ✓ tests/unit/drill-cli.test.ts (2 tests) 1ms
 ✓ tests/unit/legal-disclaimer.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-preference.test.ts (2 tests) 0ms
 ✓ tests/unit/storage.test.ts (1 test) 0ms
 ✓ tests/unit/jobs.test.ts (1 test) 0ms

 Test Files  153 passed (153)
      Tests  1903 passed (1903)
   Start at  01:51:52
   Duration  10.91s (transform 2.73s, setup 179ms, collect 4.92s, tests 4.21s, environment 4ms, prepare 237ms)

    Unit Tests passed
--> Running Gate 4: Integration Tests...

> commerce-starter@0.1.0 test:integration
> vitest run tests/integration


 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/legal-release.test.ts (7 tests) 8464ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > exits zero for demo drafts and one for the same live fixture, with a report  874ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > blocks missing MX fields, placeholders and unreviewed publications, then passes complete reviewed live data  968ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > returns BLOCK for unreachable DB or missing settings instead of inventing demo mode  794ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > release-audit writes the legal BLOCK section and exits nonzero; existing gates still execute  5695ms
{"level":"warn","time":"2026-12-13T01:52:15.403Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T01:52:15.772Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T01:52:16.820Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
 ✓ tests/integration/legal-bootstrap.test.ts (4 tests) 3067ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > blocks the pending audit contract while recording the legal bootstrap deferral  1022ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > makes the mandatory post-migration gate decisive: missing settings BLOCK, seeded demo WARN, live drafts BLOCK, reviewed live PASS  1683ms
 ✓ tests/integration/release-audit.test.ts (4 tests) 1579ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > env-contract exits 0 on a valid production env and 1 on a missing BLOCK var  435ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > security-smoke exits 1 on a seeded secret log and 0 on a clean tree  375ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > migration-safety fixture exits 1 without an allow-destructive comment and 0 with it  435ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > verification-debt exits 1 with an open row and 0 when empty  332ms
 ✓ tests/integration/checkout-consent.test.ts (22 tests) 1308ms
 ✓ tests/integration/booking-engine.test.ts (7 tests) 1214ms
   ✓ Booking Engine Integration > enforces active-slot overlap exclusion at the database under concurrent inserts  1036ms
 ✓ tests/integration/headless-api.test.ts (12 tests) 1020ms
 ✓ tests/integration/fresh-database.test.ts (4 tests) 1040ms
   ✓ fresh-database detection (release bootstrap) > accepts a pending contract migration in preflight only before the first migration  873ms
 ❯ tests/integration/product-image-contract.test.ts (14 tests | 1 failed) 2937ms
   ✓ ISS-218 product image contract / #275 HIGH-07 > lower UUIDs: upload, gallery, API, PDP metadata and private bytes agree 85ms
   ✓ ISS-218 product image contract / #275 HIGH-07 > upper UUIDs: upload, gallery, API, PDP metadata and private bytes agree 47ms
   ✓ ISS-218 product image contract / #275 HIGH-07 > mixed UUIDs: upload, gallery, API, PDP metadata and private bytes agree 39ms
   ✓ ISS-218 product image contract / #275 HIGH-07 > compares UUIDs, not object keys: reads and detaches the exact legacy object and compacts 27ms
   ✓ ISS-218 product image contract / #275 HIGH-07 > rejects a wrong pair and a matching row with another product's key without object access or writes 20ms
   ✓ ISS-218 product image contract / #275 HIGH-07 > a private object is not read for an archived product, but an admin can still detach it 24ms
   ✓ ISS-218 product image contract / #275 HIGH-07 > preserves external redirects and detach, while denying archived public reads 10ms
   ✓ ISS-218 product image contract / #275 HIGH-07 > checks authorization before validating UUIDs; malformed paths never reach storage 16ms
   ✓ #275 HIGH-07 independent gallery writers > serializes same-case uploads at nine: one 201, one 422, positions 0–9 28ms
   ✓ #275 HIGH-07 independent gallery writers > serializes mixed-case uploads at nine: one 201, one 422, positions 0–9 117ms
   ✓ #275 HIGH-07 independent gallery writers > serializes mixed-case removal then append, with no gap or duplicate 136ms
   ✓ #275 HIGH-07 independent gallery writers > an append following replacement compacts legacy tied and sparse positions 128ms
   ✓ #275 HIGH-07 independent gallery writers > checks the cap after a mixed-case PATCH replaces the gallery 125ms
   × #275 HIGH-07 independent gallery writers > an earlier mixed-case upload makes the import preview stale under the shared lock 2114ms
     → Test timed out in 20000ms.
If this is a long-running test, pass a timeout value as the last argument or configure it globally with "testTimeout".
 ✓ tests/integration/catalog-storefront.test.ts (26 tests) 943ms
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

 ✓ tests/integration/contact-inbox.test.ts (19 tests) 432ms
 ✓ tests/integration/settings-configuration.test.ts (31 tests) 587ms
stderr | tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > session browse moves from first 25 to remaining records
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/integration/admin-list-pagination.test.tsx (17 tests) 737ms
 ✓ tests/integration/catalog-import-upload.test.ts (7 tests) 563ms
 ✓ tests/integration/rls-policy-enforcement.test.ts (44 tests) 480ms
 ✓ tests/integration/session-revocation.test.ts (9 tests) 397ms
 ✓ tests/integration/auth-mfa.test.ts (5 tests) 464ms
 ✓ tests/integration/session-revocation-race.test.ts (7 tests) 412ms
 ✓ tests/integration/legal-documents.test.ts (8 tests) 415ms
   ✓ Integration: legal documents (LEG-AC-01/07/08/09) > falls back on a real unavailable database without presenting it as release-ready  315ms
 ✓ tests/integration/catalog-titles.test.ts (6 tests) 470ms
 ✓ tests/integration/rls-context.test.ts (7 tests) 412ms
 ✓ tests/integration/audit-immutability.test.ts (4 tests) 369ms
 ✓ tests/integration/rls-context-bridge.test.ts (4 tests) 380ms
 ✓ tests/integration/database-runtime-check.test.ts (2 tests) 353ms
 ✓ tests/integration/catalog-import.test.ts (16 tests) 270ms
 ✓ tests/integration/seeded-users.test.ts (5 tests) 343ms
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

 ✓ tests/integration/booking-email.test.ts (6 tests) 284ms
 ✓ tests/integration/account-deletion.test.ts (7 tests) 238ms
 ✓ tests/integration/auth.test.ts (5 tests) 230ms
 ✓ tests/integration/newsletter-lifecycle.test.ts (16 tests) 169ms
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

 ✓ tests/integration/catalog.test.ts (6 tests) 241ms
 ✓ tests/integration/contact-helpdesk.test.ts (7 tests) 203ms
 ✓ tests/integration/auth-session.test.ts (3 tests) 174ms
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

 ✓ tests/integration/inventory-stock-safety.test.ts (1 test) 166ms
 ✓ tests/integration/legal-admin.test.ts (9 tests) 161ms
 ✓ tests/integration/privacy-retention.test.ts (4 tests) 104ms
 ✓ tests/integration/admin-actions.test.ts (24 tests) 94ms
{"level":"warn","time":"2026-12-13T02:09:51.010Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-BUDGET-1797127790952-65178c-1797127790952-65178c","reason":"order_budget","limit":1,"used":0,"requested":281,"dailyTokensUsed":"[redacted]"}
{"level":"warn","time":"2026-12-13T02:09:51.017Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-ORDER_CAP-1797127790952-65178c-1797127790952-65178c","reason":"order_budget","limit":8000,"used":8000,"requested":2271,"dailyTokensUsed":"[redacted]"}
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts (6 tests) 96ms
 ✓ tests/integration/rls-defense-prototype.test.ts (3 tests) 77ms
 ✓ tests/integration/newsletter.test.ts (8 tests) 66ms
 ✓ tests/integration/cart.test.ts (2 tests) 76ms
 ✓ tests/integration/payments-checkout.test.ts (2 tests) 68ms
 ✓ tests/integration/session-signing.test.ts (6 tests) 63ms
 ✓ tests/integration/product-customizations.test.ts (5 tests) 59ms
 ✓ tests/integration/booking-preference.test.ts (4 tests) 72ms
 ✓ tests/integration/payments.test.ts (2 tests) 54ms
 ✓ tests/integration/webhooks.test.ts (2 tests) 49ms
 ✓ tests/integration/admin-rbac.test.ts (1 test) 50ms
{"level":"warn","time":"2026-12-13T02:09:51.938Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
{"level":"warn","time":"2026-12-13T02:09:51.952Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/worker-route.test.ts (1 test) 53ms
 ✓ tests/integration/conekta-webhook-secret.test.ts (2 tests) 42ms
 ✓ tests/integration/privacy-rectification.test.ts (6 tests) 53ms
 ✓ tests/integration/privacy-requests.test.ts (7 tests) 43ms
 ✓ tests/integration/dashboard-sprint0.test.ts (8 tests) 44ms
 ✓ tests/integration/owner-governance.test.ts (6 tests) 39ms
 ✓ tests/integration/account-export.test.ts (4 tests) 34ms
 ✓ tests/integration/deliverables.test.ts (1 test) 35ms
 ✓ tests/integration/email-verification.test.ts (7 tests) 34ms
 ✓ tests/integration/storage.test.ts (2 tests) 30ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx (36 tests) 16ms
 ✓ tests/integration/checkout.test.ts (1 test) 27ms
{"level":"warn","time":"2026-12-13T02:09:52.807Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/ai-deliverables.test.ts (1 test) 32ms
 ✓ tests/integration/contact-rate-limit.test.ts (9 tests) 26ms
 ✓ tests/integration/booking-reminders.test.ts (1 test) 23ms
 ✓ tests/integration/collaborators.test.ts (2 tests) 20ms
 ✓ tests/integration/owner-bootstrap.test.ts (5 tests) 18ms
 ✓ tests/integration/deliverable-download-security.test.ts (3 tests) 21ms
 ✓ tests/integration/inventory.test.ts (3 tests) 14ms
 ✓ tests/integration/jobs.test.ts (2 tests) 13ms
 ✓ tests/integration/maintenance-mode.test.ts (8 tests) 14ms
 ✓ tests/integration/checkout-identity.test.ts (3 tests) 10ms
 ✓ tests/integration/post-payment-jobs.test.ts (1 test) 10ms
 ✓ tests/integration/email.test.ts (1 test) 7ms
 ✓ tests/integration/booking-expiry.test.ts (1 test) 6ms
 ✓ tests/integration/db.test.ts (4 tests) 5ms
 ✓ tests/integration/admin-product.test.ts (1 test) 4ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an earlier mixed-case upload makes the import preview stale under the shared lock
Error: Test timed out in 20000ms.
If this is a long-running test, pass a timeout value as the last argument or configure it globally with "testTimeout".
 ❯ tests/integration/product-image-contract.test.ts:434:3
    432|   });
    433|
    434|   it("an earlier mixed-case upload makes the import preview stale unde…
       |   ^
    435|     const file = { filename: "images.json", text: JSON.stringify([repl…
    436|     const preview = await previewCatalogImport(file);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 73 passed (74)
      Tests  1 failed | 545 passed (546)
   Start at  01:52:04
   Duration  37.02s (transform 2.32s, setup 98ms, collect 3.89s, tests 32.13s, environment 2ms, prepare 203ms)

Gate 4: Integration Tests — FAIL (exit 1)
```

## Appended 2026-12-13T02:10:10.821Z

- **command**: `cat reports/latest.md`
- **exit**: 0

```text
# Milestone Release & Verification Report

Started: 2026-12-13 01:51:35 UTC

Results reflect command exits. See the run log for skipped tests and service coverage.

| Gate | Verification Level | Command | Result |
|---|---|---|---|
| 1. Static Typing | Static | `npm run typecheck` | PASS |
| 2. Code Quality | Static | `npm run lint` | PASS |
| 2b. Component Catalog | Static | `npm run catalog:check` | PASS |
| 2c. Design System | Static | `npm run audit:design-system -- --error` + `npm run theme:check` | PASS |
| 3. Unit Tests | Unit | `npm run test:unit` | PASS |
| 4. Integration Tests | Integration | `npm run test:integration` | FAIL (exit 1) |
```

## Appended 2026-12-13T02:10:26.103Z

- **command**: `for i in 1 2 3; do npx vitest run tests/integration/product-image-contract.test.ts --reporter verbose || exit $?; done`
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > lower UUIDs: upload, gallery, API, PDP metadata and private bytes agree 123ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > upper UUIDs: upload, gallery, API, PDP metadata and private bytes agree 65ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > mixed UUIDs: upload, gallery, API, PDP metadata and private bytes agree 46ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > compares UUIDs, not object keys: reads and detaches the exact legacy object and compacts 35ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > rejects a wrong pair and a matching row with another product's key without object access or writes 26ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > a private object is not read for an archived product, but an admin can still detach it 27ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > preserves external redirects and detach, while denying archived public reads 13ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > checks authorization before validating UUIDs; malformed paths never reach storage 23ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes same-case uploads at nine: one 201, one 422, positions 0–9 88ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case uploads at nine: one 201, one 422, positions 0–9 122ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case removal then append, with no gap or duplicate 131ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an append following replacement compacts legacy tied and sparse positions 137ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > checks the cap after a mixed-case PATCH replaces the gallery 128ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an earlier mixed-case upload makes the import preview stale under the shared lock 128ms

 Test Files  1 passed (1)
      Tests  14 passed (14)
   Start at  02:10:15
   Duration  3.20s (transform 697ms, setup 26ms, collect 1.66s, tests 1.12s, environment 0ms, prepare 79ms)


 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > lower UUIDs: upload, gallery, API, PDP metadata and private bytes agree 128ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > upper UUIDs: upload, gallery, API, PDP metadata and private bytes agree 50ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > mixed UUIDs: upload, gallery, API, PDP metadata and private bytes agree 47ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > compares UUIDs, not object keys: reads and detaches the exact legacy object and compacts 36ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > rejects a wrong pair and a matching row with another product's key without object access or writes 24ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > a private object is not read for an archived product, but an admin can still detach it 28ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > preserves external redirects and detach, while denying archived public reads 16ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > checks authorization before validating UUIDs; malformed paths never reach storage 25ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes same-case uploads at nine: one 201, one 422, positions 0–9 89ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case uploads at nine: one 201, one 422, positions 0–9 119ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case removal then append, with no gap or duplicate 128ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an append following replacement compacts legacy tied and sparse positions 136ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > checks the cap after a mixed-case PATCH replaces the gallery 126ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an earlier mixed-case upload makes the import preview stale under the shared lock 126ms

 Test Files  1 passed (1)
      Tests  14 passed (14)
   Start at  02:10:19
   Duration  3.05s (transform 638ms, setup 23ms, collect 1.53s, tests 1.11s, environment 0ms, prepare 163ms)


 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > lower UUIDs: upload, gallery, API, PDP metadata and private bytes agree 125ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > upper UUIDs: upload, gallery, API, PDP metadata and private bytes agree 51ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > mixed UUIDs: upload, gallery, API, PDP metadata and private bytes agree 45ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > compares UUIDs, not object keys: reads and detaches the exact legacy object and compacts 33ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > rejects a wrong pair and a matching row with another product's key without object access or writes 23ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > a private object is not read for an archived product, but an admin can still detach it 24ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > preserves external redirects and detach, while denying archived public reads 14ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > checks authorization before validating UUIDs; malformed paths never reach storage 22ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes same-case uploads at nine: one 201, one 422, positions 0–9 91ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case uploads at nine: one 201, one 422, positions 0–9 120ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case removal then append, with no gap or duplicate 129ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an append following replacement compacts legacy tied and sparse positions 134ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > checks the cap after a mixed-case PATCH replaces the gallery 126ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an earlier mixed-case upload makes the import preview stale under the shared lock 128ms

 Test Files  1 passed (1)
      Tests  14 passed (14)
   Start at  02:10:22
   Duration  3.02s (transform 636ms, setup 22ms, collect 1.50s, tests 1.09s, environment 0ms, prepare 188ms)
```

## Appended 2026-12-13T02:15:41.287Z

- **command**: `git rev-parse HEAD && git status --porcelain && npm run verify 2>&1`
- **exit**: 0

```text
0470c59be3e5ff35729a49daeb5e7a961b20b018
?? docs/planning/issues/GH-275-shared-storefront.md

> commerce-starter@0.1.0 verify
> bash scripts/verify.sh

Commerce Starter verification — 2026-12-13 02:10:26 UTC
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

[design-system] palette: 18 finding(s)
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

 ✓ tests/unit/iss-156-access-inventory.test.ts (5 tests) 1057ms
   ✓ ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class  1031ms
 ✓ tests/unit/register-role-guard.test.ts (9 tests) 588ms
   ✓ registerUser role guard > exposes an explicit allowlist that excludes owner and collaborator  499ms
 ✓ tests/unit/verify.test.ts (14 tests) 350ms
 ✓ tests/unit/design-tokens.test.ts (276 tests) 261ms
 ✓ tests/unit/other-boundary-security.test.ts (4 tests) 232ms
 ✓ tests/unit/deliverable-download-boundaries.test.ts (4 tests) 197ms
stderr | tests/unit/admin-list-pagination.test.tsx > admin list routes execute SQL windows (real Drizzle query builder) > sessions requests 25 rows + lookahead, with offset and deterministic order
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/unit/admin-list-pagination.test.tsx (48 tests) 112ms
 ✓ tests/unit/settings-audit.test.ts (9 tests) 91ms
 ✓ tests/unit/surfaces/admin-contract.test.tsx (65 tests) 80ms
 ✓ tests/unit/email.test.ts (6 tests) 85ms
 ✓ tests/unit/email-scope-guards.test.ts (6 tests) 69ms
 ✓ tests/unit/i18n.test.ts (4 tests) 43ms
 ✓ tests/unit/catalog-import-parser.test.ts (14 tests) 38ms
 ✓ tests/unit/role-source-static.test.ts (6 tests) 68ms
 ✓ tests/unit/newsletter-welcome-fail-closed.test.ts (4 tests) 38ms
 ✓ tests/unit/surfaces/palette-gate.test.ts (18 tests) 36ms
 ✓ tests/unit/legal-compliance.test.tsx (30 tests) 34ms
 ✓ tests/unit/component-catalog.test.ts (9 tests) 36ms
 ✓ tests/unit/llm-config.test.ts (22 tests) 31ms
 ✓ tests/unit/settings-registry.test.ts (16 tests) 28ms
 ✓ tests/unit/empty-states/states.test.tsx (40 tests) 25ms
 ✓ tests/unit/platform-status.test.ts (11 tests) 23ms
 ✓ tests/unit/components/form-controls.test.tsx (52 tests) 23ms
 ✓ tests/unit/storefront-slot-usage.test.ts (14 tests) 22ms
 ✓ tests/unit/availability-time.test.ts (15 tests) 19ms
 ✓ tests/unit/release-audit-checks.test.ts (37 tests) 19ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx (5 tests) 18ms
 ✓ tests/unit/pdp-split.test.tsx (5 tests) 10ms
 ✓ tests/unit/csp-middleware.test.ts (9 tests) 16ms
 ✓ tests/unit/components/structure.test.tsx (19 tests) 9ms
 ✓ tests/unit/components/display.test.tsx (43 tests) 15ms
 ✓ tests/unit/push-env.test.ts (41 tests) 14ms
 ✓ tests/unit/components/atom-contract.test.ts (16 tests) 13ms
 ✓ tests/unit/deploy-vercel.test.ts (26 tests) 14ms
 ✓ tests/unit/empty-states/image-upload.test.ts (33 tests) 13ms
stderr | tests/unit/components/button.test.tsx > Button > forwards rest props and refs to the native button
A button can only specify a formAction along with type="submit" or no type.

 ✓ tests/unit/components/button.test.tsx (33 tests) 13ms
 ✓ tests/unit/commerce-screen-defaults.test.tsx (19 tests) 9ms
{"level":"warn","time":"2026-12-13T02:10:47.057Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"LLM endpoint returned HTTP 500"}
{"level":"warn","time":"2026-12-13T02:10:47.058Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T02:10:47.061Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T02:10:47.063Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider refused: cleartext_credential"}
{"level":"warn","time":"2026-12-13T02:10:47.064Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/unit/ai-deliverables-adapter-costs.test.ts (9 tests) 15ms
 ✓ tests/unit/ready-llm-config.test.ts (5 tests) 11ms
 ✓ tests/unit/compliance-registry.test.ts (14 tests) 8ms
 ✓ tests/unit/compliance-rendering.test.tsx (5 tests) 20ms
 ✓ tests/unit/legal-review.test.tsx (9 tests) 10ms
 ✓ tests/unit/ai-deliverables-cost-controls.test.ts (23 tests) 4ms
 ✓ tests/unit/product-create-action.test.ts (16 tests) 10ms
 ✓ tests/unit/booking-action-error-security.test.ts (1 test) 8ms
 ✓ tests/unit/surfaces/admin-nav.test.tsx (7 tests) 11ms
 ✓ tests/unit/ai-deliverables-handler.test.ts (4 tests) 12ms
 ✓ tests/unit/compliance-readiness.test.ts (25 tests) 12ms
 ✓ tests/unit/ai-deliverables.test.ts (3 tests) 8ms
 ✓ tests/unit/backup-security.test.ts (5 tests) 8ms
 ✓ tests/unit/storage-presign.test.ts (3 tests) 7ms
 ✓ tests/unit/payments-outbound.test.ts (19 tests) 7ms
 ✓ tests/unit/deploy-iss159.test.ts (22 tests) 7ms
 ✓ tests/unit/headless-cors.test.ts (9 tests) 8ms
 ✓ tests/unit/checkout-country.test.ts (30 tests) 6ms
 ✓ tests/unit/contact-newsletter-actions.test.ts (5 tests) 7ms
 ✓ tests/unit/theme-activation.test.ts (9 tests) 7ms
 ✓ tests/unit/product-create-page.test.ts (2 tests) 6ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts (9 tests) 8ms
 ✓ tests/unit/marketing-prompts.test.ts (10 tests) 6ms
 ✓ tests/unit/migration-safety.test.ts (15 tests) 3ms
 ✓ tests/unit/email-provider.test.ts (22 tests) 5ms
 ✓ tests/unit/rls-migration-safety.test.ts (8 tests) 5ms
 ✓ tests/unit/local-provider.test.ts (53 tests) 4ms
 ✓ tests/unit/rejection-limiter.test.ts (3 tests) 5ms
 ✓ tests/unit/theming.test.ts (4 tests) 5ms
 ✓ tests/unit/openapi-spec.test.ts (11 tests) 4ms
 ✓ tests/unit/seo.test.ts (18 tests) 5ms
 ✓ tests/unit/unsubscribe-token.test.ts (19 tests) 5ms
 ✓ tests/unit/pg-error-unwrap.test.ts (7 tests) 4ms
 ✓ tests/unit/catalog-browse-filters.test.ts (23 tests) 5ms
 ✓ tests/unit/evidence-hygiene.test.ts (11 tests) 4ms
 ✓ tests/unit/no-pii-logs.test.ts (7 tests) 4ms
 ✓ tests/unit/logger.test.ts (3 tests) 3ms
 ✓ tests/unit/zod4-compat.test.ts (4 tests) 5ms
 ✓ tests/unit/components/cn.test.ts (8 tests) 3ms
 ✓ tests/unit/compliance-source-static.test.ts (9 tests) 7ms
 ✓ tests/unit/contact-inbox.test.ts (11 tests) 3ms
 ✓ tests/unit/newsletter-csv.test.ts (9 tests) 3ms
 ✓ tests/unit/incident-drill.test.ts (12 tests) 6ms
 ✓ tests/unit/order-proof.test.ts (12 tests) 3ms
 ✓ tests/unit/session-token.test.ts (10 tests) 2ms
 ✓ tests/unit/catalog-import-object-key.test.ts (5 tests) 3ms
 ✓ tests/unit/settings-values.test.ts (13 tests) 3ms
 ✓ tests/unit/payments.test.ts (9 tests) 3ms
 ✓ tests/unit/totp.test.ts (4 tests) 2ms
 ✓ tests/unit/smoke.test.ts (17 tests) 3ms
 ✓ tests/unit/csp.test.ts (8 tests) 2ms
 ✓ tests/unit/rate-limit-buckets.test.ts (11 tests) 2ms
 ✓ tests/unit/product-customizations.test.ts (10 tests) 3ms
 ✓ tests/unit/deploy-preflight.test.ts (18 tests) 3ms
 ✓ tests/unit/env-template-docs.test.ts (12 tests) 3ms
 ✓ tests/unit/api-error-security.test.ts (6 tests) 2ms
 ✓ tests/unit/deploy-rollback-policy.test.ts (12 tests) 2ms
 ✓ tests/unit/email-transport.test.ts (10 tests) 2ms
 ✓ tests/unit/theme-pack.test.ts (3 tests) 2ms
 ✓ tests/unit/production-guard.test.ts (7 tests) 2ms
 ✓ tests/unit/privacy-export.test.ts (4 tests) 2ms
 ✓ tests/unit/design-system-gate.test.ts (6 tests) 2ms
 ✓ tests/unit/order-proof-env-guard.test.ts (6 tests) 1ms
 ✓ tests/unit/contact-reconcile-args.test.ts (8 tests) 2ms
 ✓ tests/unit/worker-route.test.ts (3 tests) 2ms
 ✓ tests/unit/availability-windows.test.ts (10 tests) 2ms
 ✓ tests/unit/migrate-contract-guard.test.ts (3 tests) 2ms
 ✓ tests/unit/pricing.test.ts (7 tests) 2ms
 ✓ tests/unit/i18n-scanner.test.ts (6 tests) 2ms
 ✓ tests/unit/order-authorization.test.ts (14 tests) 2ms
 ✓ tests/unit/checkout-navigation.test.ts (8 tests) 9ms
 ✓ tests/unit/deploy-ci-assert.test.ts (6 tests) 1ms
 ✓ tests/unit/csp-report.test.ts (4 tests) 1ms
 ✓ tests/unit/db-urls.test.ts (8 tests) 1ms
 ✓ tests/unit/privacy-response-templates.test.ts (3 tests) 1ms
 ✓ tests/unit/owner-governance.test.ts (7 tests) 1ms
 ✓ tests/unit/owner-claim.test.ts (6 tests) 2ms
 ✓ tests/unit/screen-props.test.ts (4 tests) 1ms
 ✓ tests/unit/setup-wizard.test.ts (7 tests) 1ms
 ✓ tests/unit/catalog-import-token.test.ts (3 tests) 1ms
 ✓ tests/unit/permissions.test.ts (5 tests) 1ms
 ✓ tests/unit/migration-phase.test.ts (5 tests) 1ms
 ✓ tests/unit/direct-database-url.test.ts (4 tests) 1ms
 ✓ tests/unit/e2e-db-target.test.ts (6 tests) 1ms
 ✓ tests/unit/session-revocation-form.test.tsx (1 test) 1ms
 ✓ tests/unit/contact-delivery-freeze.test.ts (5 tests) 1ms
 ✓ tests/unit/privacy-deletion.test.ts (5 tests) 1ms
 ✓ tests/unit/deliverable-authorization.test.ts (4 tests) 1ms
 ✓ tests/unit/privacy-business-days.test.ts (5 tests) 1ms
 ✓ tests/unit/settings-form-labels.test.tsx (5 tests) 1ms
 ✓ tests/unit/checkout-identity-source.test.ts (6 tests) 1ms
 ✓ tests/unit/jitsi.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-slots.test.ts (2 tests) 1ms
 ✓ tests/unit/status-database-free-path.test.ts (4 tests) 1ms
 ✓ tests/unit/screen-registry.test.ts (4 tests) 1ms
 ✓ tests/unit/db-url-usage.test.ts (8 tests) 1ms
 ✓ tests/unit/booking-migration-phase.test.ts (1 test) 1ms
 ✓ tests/unit/surfaces/setup-nav-badge.test.ts (5 tests) 1ms
 ✓ tests/unit/deploy-state.test.ts (4 tests) 1ms
 ✓ tests/unit/booking-0021-cutover.test.ts (2 tests) 1ms
 ✓ tests/unit/privacy-retention-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/store-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/deploy-evidence.test.ts (4 tests) 1ms
 ✓ tests/unit/n1-contract-check.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-errors.test.ts (3 tests) 2ms
 ✓ tests/unit/privacy-requests.test.ts (3 tests) 1ms
 ✓ tests/unit/postgres-js-url.test.ts (3 tests) 1ms
 ✓ tests/unit/legal-disclaimer.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-state-machine.test.ts (3 tests) 1ms
 ✓ tests/unit/db-client-options.test.ts (3 tests) 0ms
 ✓ tests/unit/drill-cli.test.ts (2 tests) 1ms
 ✓ tests/unit/privacy-rectification.test.ts (2 tests) 1ms
 ✓ tests/unit/pagination-policy.test.ts (2 tests) 0ms
 ✓ tests/unit/booking-preference.test.ts (2 tests) 0ms
 ✓ tests/unit/jobs.test.ts (1 test) 0ms
 ✓ tests/unit/storage.test.ts (1 test) 0ms

 Test Files  153 passed (153)
      Tests  1903 passed (1903)
   Start at  02:10:39
   Duration  10.28s (transform 2.42s, setup 167ms, collect 4.45s, tests 4.16s, environment 3ms, prepare 198ms)

    Unit Tests passed
--> Running Gate 4: Integration Tests...

> commerce-starter@0.1.0 test:integration
> vitest run tests/integration


 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/legal-release.test.ts (7 tests) 8354ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > exits zero for demo drafts and one for the same live fixture, with a report  826ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > blocks missing MX fields, placeholders and unreviewed publications, then passes complete reviewed live data  974ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > returns BLOCK for unreachable DB or missing settings instead of inventing demo mode  785ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > release-audit writes the legal BLOCK section and exits nonzero; existing gates still execute  5638ms
{"level":"warn","time":"2026-12-13T02:11:01.484Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T02:11:01.824Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T02:11:02.797Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
 ✓ tests/integration/legal-bootstrap.test.ts (4 tests) 2810ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > blocks the pending audit contract while recording the legal bootstrap deferral  898ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > makes the mandatory post-migration gate decisive: missing settings BLOCK, seeded demo WARN, live drafts BLOCK, reviewed live PASS  1558ms
 ✓ tests/integration/release-audit.test.ts (4 tests) 1710ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > env-contract exits 0 on a valid production env and 1 on a missing BLOCK var  514ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > security-smoke exits 1 on a seeded secret log and 0 on a clean tree  389ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > migration-safety fixture exits 1 without an allow-destructive comment and 0 with it  458ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > verification-debt exits 1 with an open row and 0 when empty  347ms
 ✓ tests/integration/checkout-consent.test.ts (22 tests) 1253ms
 ✓ tests/integration/booking-engine.test.ts (7 tests) 211ms
 ✓ tests/integration/product-image-contract.test.ts (14 tests) 966ms
 ✓ tests/integration/fresh-database.test.ts (4 tests) 1021ms
   ✓ fresh-database detection (release bootstrap) > accepts a pending contract migration in preflight only before the first migration  848ms
 ✓ tests/integration/headless-api.test.ts (12 tests) 1064ms
 ✓ tests/integration/catalog-storefront.test.ts (26 tests) 787ms
stderr | tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > session browse moves from first 25 to remaining records
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/integration/admin-list-pagination.test.tsx (17 tests) 623ms
 ✓ tests/integration/settings-configuration.test.ts (31 tests) 533ms
 ✓ tests/integration/catalog-import-upload.test.ts (7 tests) 540ms
 ✓ tests/integration/rls-policy-enforcement.test.ts (44 tests) 450ms
 ✓ tests/integration/catalog-titles.test.ts (6 tests) 428ms
 ✓ tests/integration/auth-mfa.test.ts (5 tests) 415ms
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

 ✓ tests/integration/contact-inbox.test.ts (19 tests) 392ms
 ✓ tests/integration/legal-documents.test.ts (8 tests) 331ms
 ✓ tests/integration/session-revocation-race.test.ts (7 tests) 394ms
 ✓ tests/integration/rls-context.test.ts (7 tests) 366ms
 ✓ tests/integration/session-revocation.test.ts (9 tests) 376ms
 ✓ tests/integration/rls-context-bridge.test.ts (4 tests) 327ms
 ✓ tests/integration/audit-immutability.test.ts (4 tests) 336ms
 ✓ tests/integration/database-runtime-check.test.ts (2 tests) 311ms
 ✓ tests/integration/seeded-users.test.ts (5 tests) 353ms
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

 ✓ tests/integration/booking-email.test.ts (6 tests) 277ms
 ✓ tests/integration/catalog-import.test.ts (16 tests) 249ms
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

 ✓ tests/integration/catalog.test.ts (6 tests) 189ms
 ✓ tests/integration/account-deletion.test.ts (7 tests) 245ms
 ✓ tests/integration/auth.test.ts (5 tests) 254ms
 ✓ tests/integration/contact-helpdesk.test.ts (7 tests) 165ms
 ✓ tests/integration/auth-session.test.ts (3 tests) 173ms
 ✓ tests/integration/newsletter-lifecycle.test.ts (16 tests) 153ms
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

 ✓ tests/integration/inventory-stock-safety.test.ts (1 test) 165ms
 ✓ tests/integration/legal-admin.test.ts (9 tests) 156ms
 ✓ tests/integration/privacy-retention.test.ts (4 tests) 97ms
{"level":"warn","time":"2026-12-13T02:11:20.838Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-BUDGET-1797127880789-ab101e-1797127880789-ab101e","reason":"order_budget","limit":1,"used":0,"requested":281,"dailyTokensUsed":"[redacted]"}
{"level":"warn","time":"2026-12-13T02:11:20.845Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-ORDER_CAP-1797127880789-ab101e-1797127880789-ab101e","reason":"order_budget","limit":8000,"used":8000,"requested":2271,"dailyTokensUsed":"[redacted]"}
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts (6 tests) 81ms
 ✓ tests/integration/admin-actions.test.ts (24 tests) 86ms
 ✓ tests/integration/rls-defense-prototype.test.ts (3 tests) 76ms
 ✓ tests/integration/cart.test.ts (2 tests) 80ms
 ✓ tests/integration/booking-preference.test.ts (4 tests) 62ms
 ✓ tests/integration/payments-checkout.test.ts (2 tests) 67ms
 ✓ tests/integration/newsletter.test.ts (8 tests) 65ms
 ✓ tests/integration/session-signing.test.ts (6 tests) 64ms
 ✓ tests/integration/product-customizations.test.ts (5 tests) 58ms
 ✓ tests/integration/payments.test.ts (2 tests) 52ms
 ✓ tests/integration/privacy-rectification.test.ts (6 tests) 50ms
{"level":"warn","time":"2026-12-13T02:11:21.859Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
{"level":"warn","time":"2026-12-13T02:11:21.872Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/worker-route.test.ts (1 test) 42ms
 ✓ tests/integration/admin-rbac.test.ts (1 test) 51ms
 ✓ tests/integration/webhooks.test.ts (2 tests) 48ms
 ✓ tests/integration/dashboard-sprint0.test.ts (8 tests) 41ms
 ✓ tests/integration/privacy-requests.test.ts (7 tests) 44ms
 ✓ tests/integration/conekta-webhook-secret.test.ts (2 tests) 46ms
 ✓ tests/integration/owner-governance.test.ts (6 tests) 36ms
 ✓ tests/integration/deliverables.test.ts (1 test) 32ms
 ✓ tests/integration/account-export.test.ts (4 tests) 36ms
 ✓ tests/integration/email-verification.test.ts (7 tests) 56ms
{"level":"warn","time":"2026-12-13T02:11:22.597Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/ai-deliverables.test.ts (1 test) 31ms
 ✓ tests/integration/storage.test.ts (2 tests) 29ms
 ✓ tests/integration/checkout.test.ts (1 test) 27ms
 ✓ tests/integration/contact-rate-limit.test.ts (9 tests) 55ms
 ✓ tests/integration/booking-reminders.test.ts (1 test) 23ms
 ✓ tests/integration/deliverable-download-security.test.ts (3 tests) 18ms
 ✓ tests/integration/collaborators.test.ts (2 tests) 21ms
 ✓ tests/integration/owner-bootstrap.test.ts (5 tests) 20ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx (36 tests) 17ms
 ✓ tests/integration/inventory.test.ts (3 tests) 15ms
 ✓ tests/integration/maintenance-mode.test.ts (8 tests) 13ms
 ✓ tests/integration/jobs.test.ts (2 tests) 18ms
 ✓ tests/integration/post-payment-jobs.test.ts (1 test) 9ms
 ✓ tests/integration/checkout-identity.test.ts (3 tests) 10ms
 ✓ tests/integration/email.test.ts (1 test) 7ms
 ✓ tests/integration/booking-expiry.test.ts (1 test) 6ms
 ✓ tests/integration/db.test.ts (4 tests) 5ms
 ✓ tests/integration/admin-product.test.ts (1 test) 4ms

 Test Files  74 passed (74)
      Tests  546 passed (546)
   Start at  02:10:50
   Duration  32.51s (transform 2.19s, setup 99ms, collect 3.57s, tests 27.98s, environment 2ms, prepare 85ms)

    Integration Tests passed
--> Running Gate 5: Next.js App Router Build...

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 51ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1987ms
  Running TypeScript ...
  Finished TypeScript in 4.5s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 118ms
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

Running 135 tests using 1 worker

  ✓    1 [chromium] › tests/e2e/admin-arco.spec.ts:72:1 › records a rectification request and corrects an open order (2.2s)
  ✓    2 [chromium] › tests/e2e/admin-booking-preference.spec.ts:61:3 › per-user booking preference (ISS-216) › collaborator off hides My Sessions/My Calendar and the dashboard cards (3.0s)
  ✓    3 [chromium] › tests/e2e/admin-booking-preference.spec.ts:90:3 › per-user booking preference (ISS-216) › admin off hides only the personal surfaces, not admin Sessions or KPIs (2.3s)
  ✓    4 [chromium] › tests/e2e/admin-configuration.spec.ts:20:3 › Admin configuration E2E (ISS-182) › renders the three tiers and shows where each value comes from (1.1s)
  ✓    5 [chromium] › tests/e2e/admin-configuration.spec.ts:44:3 › Admin configuration E2E (ISS-182) › saves a budget change and applies it on the next request (2.1s)
  ✓    6 [chromium] › tests/e2e/admin-configuration.spec.ts:75:3 › Admin configuration E2E (ISS-182) › the module switch follows the stored value, not the environment (2.1s)
  ✓    7 [chromium] › tests/e2e/admin-configuration.spec.ts:111:3 › Admin configuration E2E (ISS-182) › rejects an out-of-range value and does not persist it (1.1s)
  ✓    8 [chromium] › tests/e2e/admin-configuration.spec.ts:123:3 › Admin configuration E2E (ISS-182) › the setup wizard surfaces the seeded configuration for review (1.4s)
  ✓    9 [chromium] › tests/e2e/admin-inventory.spec.ts:4:3 › Admin Backoffice Inventory Adjustment E2E › authenticates as admin, navigates to inventory, and updates stock level (903ms)
  ✓   10 [chromium] › tests/e2e/admin-list-pagination.spec.ts:51:1 › products and orders page real filtered rows; a changed filter resets the page (2.9s)
  ✓   11 [chromium] › tests/e2e/admin-list-pagination.spec.ts:84:1 › pending list query streams the loading contract on page/filter navigation (2.1s)
[WebServer] ⨯ a [Error]: Failed query: select "bookings"."id", "bookings"."booking_number", "bookings"."order_id", "bookings"."order_item_id", "bookings"."variant_id", "bookings"."user_id", "bookings"."customer_email", "bookings"."customer_name", "bookings"."collaborator_id", "bookings"."scheduled_start_at", "bookings"."scheduled_end_at", "bookings"."duration_minutes", "bookings"."status", "bookings"."meeting_provider", "bookings"."meeting_room_name", "bookings"."meeting_url", "bookings"."voice_only_url", "bookings"."customer_notes", "bookings"."collaborator_notes", "bookings"."cancelled_by", "bookings"."cancel_reason", "bookings"."rescheduled_from_id", "bookings"."reminder_24h_sent_at", "bookings"."reminder_1h_sent_at", "bookings"."created_at", "bookings"."updated_at", "users"."email" from "bookings" left join "users" on "bookings"."collaborator_id" = "users"."id" where "bookings"."collaborator_id" = $1 order by "bookings"."scheduled_start_at" desc, "bookings"."id" asc limit $2
[WebServer] params: not-a-uuid,26
[WebServer]     at ao.queryWithCache (/home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:33434)
[WebServer]     at process.processTicksAndRejections (node:internal/process/task_queues:103:5)
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:35967
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/src_app_[locale]_admin_sessions_18n_ljnc82w7w._.js:1:4907 {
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
[WebServer]   digest: '598039442'
[WebServer] }
[WebServer] ⨯ a [Error]: Failed query: select "bookings"."id", "bookings"."booking_number", "bookings"."order_id", "bookings"."order_item_id", "bookings"."variant_id", "bookings"."user_id", "bookings"."customer_email", "bookings"."customer_name", "bookings"."collaborator_id", "bookings"."scheduled_start_at", "bookings"."scheduled_end_at", "bookings"."duration_minutes", "bookings"."status", "bookings"."meeting_provider", "bookings"."meeting_room_name", "bookings"."meeting_url", "bookings"."voice_only_url", "bookings"."customer_notes", "bookings"."collaborator_notes", "bookings"."cancelled_by", "bookings"."cancel_reason", "bookings"."rescheduled_from_id", "bookings"."reminder_24h_sent_at", "bookings"."reminder_1h_sent_at", "bookings"."created_at", "bookings"."updated_at", "users"."email" from "bookings" left join "users" on "bookings"."collaborator_id" = "users"."id" where "bookings"."collaborator_id" = $1 order by "bookings"."scheduled_start_at" desc, "bookings"."id" asc limit $2
[WebServer] params: not-a-uuid,26
[WebServer]     at ao.queryWithCache (/home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:33434)
[WebServer]     at process.processTicksAndRejections (node:internal/process/task_queues:103:5)
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/_0o63yby7siyy2._.js:8:35967
[WebServer]     at async /home/user/com/.next/server/chunks/ssr/src_app_[locale]_admin_sessions_18n_ljnc82w7w._.js:1:4907 {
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
[WebServer]   digest: '598039442'
[WebServer] }
  ✓   12 [chromium] › tests/e2e/admin-list-pagination.spec.ts:120:1 › query failure renders a recoverable list error, not empty or SQL details (1.5s)
  ✓   13 [chromium] › tests/e2e/admin-ops.spec.ts:21:3 › Admin ops screens E2E (ISS-117 P2/P3) › admin sees sessions, customers, jobs, deliverables, newsletter (2.8s)
  ✓   14 [chromium] › tests/e2e/admin-ops.spec.ts:74:3 › Admin ops screens E2E (ISS-117 P2/P3) › the LLM costs page redirects anonymous visitors to login (347ms)
  ✓   15 [chromium] › tests/e2e/admin-ops.spec.ts:79:3 › Admin ops screens E2E (ISS-117 P2/P3) › collaborators are denied every ops screen (2.4s)
  ✓   16 [chromium] › tests/e2e/admin-order-detail.spec.ts:63:3 › Admin order detail E2E › finds, views, fulfills, and cancels an order (1.4s)
  ✓   17 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:21:3 › admin product import storage fallback (GH-213b) › falls back to multipart when storage returns 503 for <= 4 MB files (2.0s)
  ✓   18 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:75:3 › admin product import storage fallback (GH-213b) › refuses multipart fallback and shows storage error for > 4 MB files (2.4s)
  ✓   19 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:122:3 › admin product import storage fallback (GH-213b) › falls back to multipart when object preview returns 503 for <= 4 MB files (2.0s)
  ✓   20 [chromium] › tests/e2e/admin-product-import.spec.ts:21:3 › admin product import (ISS-213) › previews and imports a CSV catalog (1.8s)
  ✓   21 [chromium] › tests/e2e/admin-product-import.spec.ts:93:3 › admin product import (ISS-213) › requires confirmation before deactivating an omitted variant (2.1s)
  ✓   22 [chromium] › tests/e2e/admin-product-prompts.spec.ts:17:3 › Admin product edit — Prompts tab E2E › renders 5 drafts and supports copy + download (1.3s)
  ✓   23 [chromium] › tests/e2e/admin-product-prompts.spec.ts:66:3 › Admin product edit — Prompts tab E2E › denies collaborators the product edit screens (908ms)
  ✓   24 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:23:3 › sessions filter follows the URL › clearing the filter also clears the select (1.4s)
  ✓   25 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:37:3 › sessions filter follows the URL › submitting after a clear does not resurrect the old filter (2.1s)
  ✓   26 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:28:3 › admin setup reminder (ISS-216) › the owner sees a labelled setup badge, not a bare dot (645ms)
  ✓   27 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:40:3 › admin setup reminder (ISS-216) › the setup badge never claims completion when setup is unfinished (661ms)
  ✓   28 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:47:3 › admin setup reminder (ISS-216) › keeps the original data-incomplete marker on the setup link (637ms)
  ✓   29 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:54:3 › admin setup reminder (ISS-216) › the setup link still navigates and stays owner-only (1.2s)
  ✓   30 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:62:3 › admin setup reminder (ISS-216) › a non-owner never sees the setup entry at all (1.1s)
  ✓   31 [chromium] › tests/e2e/admin-sidebar.spec.ts:27:3 › admin sidebar hierarchy (ISS-215) › admin sees the ordered groups and a live active state (1.5s)
  ✓   32 [chromium] › tests/e2e/admin-sidebar.spec.ts:53:3 › admin sidebar hierarchy (ISS-215) › active state follows client-side navigation (1.0s)
  ✓   33 [chromium] › tests/e2e/admin-sidebar.spec.ts:62:3 › admin sidebar hierarchy (ISS-215) › operations is collapsed unless one of its children is active (1.2s)
  ✓   34 [chromium] › tests/e2e/admin-sidebar.spec.ts:72:3 › admin sidebar hierarchy (ISS-215) › collaborator sees only overview, sales, and account (804ms)
  ✓   35 [chromium] › tests/e2e/admin-sidebar.spec.ts:84:3 › admin sidebar hierarchy (ISS-215) › owner sees the owner secondary group and the admin groups (892ms)
  ✓   36 [chromium] › tests/e2e/admin-sidebar.spec.ts:93:3 › admin sidebar hierarchy (ISS-215) › mobile rail keeps the same groups and test ids (902ms)
  ✓   37 [chromium] › tests/e2e/admin.spec.ts:5:3 › Admin Backoffice E2E › allows admin to log in and view inventory dashboard (678ms)
  ✓   38 [chromium] › tests/e2e/admin.spec.ts:17:3 › Admin Backoffice E2E › density control applies compact mode and persists it across reloads (979ms)
  ✓   39 [chromium] › tests/e2e/auth.spec.ts:4:3 › Authentication E2E › allows customer to log in and redirects appropriately (617ms)
  ✓   40 [chromium] › tests/e2e/auth.spec.ts:16:3 › Authentication E2E › rejects unauthorized access to admin dashboard (316ms)
  ✓   41 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › minimal-mono light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   42 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › minimal-mono dark: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   43 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › warm-editorial light: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   44 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › warm-editorial dark: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   45 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › cyber-modern light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   46 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › cyber-modern dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   47 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › atelier-sample light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   48 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › atelier-sample dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   49 [chromium] › tests/e2e/catalog-pagination.spec.ts:81:3 › Catalog pagination (ISS-190) › splits the result set into 24 + 6 with no overlap (711ms)
  ✓   50 [chromium] › tests/e2e/catalog-pagination.spec.ts:111:3 › Catalog pagination (ISS-190) › preserves the search and sort when paging (749ms)
  ✓   51 [chromium] › tests/e2e/catalog-pagination.spec.ts:135:3 › Catalog pagination (ISS-190) › applying a filter resets to page 1 (682ms)
  ✓   52 [chromium] › tests/e2e/catalog-pagination.spec.ts:150:3 › Catalog pagination (ISS-190) › shows an honest out-of-range state instead of a fake empty catalog (628ms)
  ✓   53 [chromium] › tests/e2e/catalog-pagination.spec.ts:168:3 › Catalog pagination (ISS-190) › normalizes an invalid page value to page 1 (510ms)
  ✓   54 [chromium] › tests/e2e/catalog-pagination.spec.ts:176:3 › Catalog pagination (ISS-190) › keeps the two empty states distinct (384ms)
  ✓   55 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:24:3 › Catalog sale pricing & attribute facets (ISS-113) › shows a sale badge on the discounted seeded product card (380ms)
  ✓   56 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:36:3 › Catalog sale pricing & attribute facets (ISS-113) › shows no sale badge on a product without a compare-at price (489ms)
  ✓   57 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:45:3 › Catalog sale pricing & attribute facets (ISS-113) › filters the catalog by public attribute facets (895ms)
  ✓   58 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:64:3 › Catalog sale pricing & attribute facets (ISS-113) › PDP renders the sale block and the attributes spec list (396ms)
  ✓   59 [chromium] › tests/e2e/checkout-consent.spec.ts:3:1 › checkout rejects missing consent even after browser validation is bypassed (1.6s)
  ✓   60 [chromium] › tests/e2e/checkout-journey.spec.ts:4:3 › Full Checkout & Order Confirmation E2E › completes end-to-end checkout and lands on order confirmation (1.3s)
  ✓   61 [chromium] › tests/e2e/checkout-payment-states.spec.ts:27:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_failed banner and keeps the form retryable (780ms)
  ✓   62 [chromium] › tests/e2e/checkout-payment-states.spec.ts:41:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner (830ms)
  ✓   63 [chromium] › tests/e2e/checkout-payment-states.spec.ts:51:3 › Checkout payment states (ISS-105 client half) › ignores payment params outside the allowlist (791ms)
  ✓   64 [chromium] › tests/e2e/checkout-payment-states.spec.ts:57:3 › Checkout payment states (ISS-105 client half) › unconfigured checkout lands on confirmation with the not-configured notice (1.3s)
  ✓   65 [chromium] › tests/e2e/contact-admin.spec.ts:16:3 › Contact inbox (ISS-167) › submitting the contact form persists the enquiry and it reaches the admin inbox (2.2s)
  ✓   66 [chromium] › tests/e2e/contact-admin.spec.ts:74:3 › Contact inbox (ISS-167) › admin can note, reply, assign, tag, filter and export (5.4s)
  ✓   67 [chromium] › tests/e2e/contact-admin.spec.ts:165:3 › Contact inbox (ISS-167) › honeypot submissions are dropped silently and never stored (1.5s)
  ✓   68 [chromium] › tests/e2e/iss-202-forms.spec.ts:17:1 › registration retains required fields and password validation (449ms)
  ✓   69 [chromium] › tests/e2e/iss-202-forms.spec.ts:29:1 › setup remains owner-only and renders its disclaimer (1.6s)
  ✓   70 [chromium] › tests/e2e/iss-202-forms.spec.ts:41:1 › admin creates a product with extended fields (1.3s)
  ✓   71 [chromium] › tests/e2e/iss-202-forms.spec.ts:85:1 › admin create and edit reject blank titles and store trimmed Unicode (7.0s)
  ✓   72 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six en documents with explicit draft status and footer links (1.5s)
  ✓   73 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six es-MX documents with explicit draft status and footer links (1.5s)
  ✓   74 [chromium] › tests/e2e/legal-pages.spec.ts:42:3 › Public legal documents (LEG-AC-02–05/11) › preserves cookie preferences after moving the document to server rendering (457ms)
  ✓   75 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:29:3 › Newsletter unsubscribe (ISS-127) › GET shows a masked confirmation without mutating; POST is idempotent (1.1s)
  ✓   76 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:80:3 › Newsletter unsubscribe (ISS-127) › reports an address that was never subscribed as nothing to do (504ms)
  ✓   77 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:91:3 › Newsletter unsubscribe (ISS-127) › rejects a tampered token with its own explanation (358ms)
  ✓   78 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:103:3 › Newsletter unsubscribe (ISS-127) › explains an expired link instead of failing silently (384ms)
  ✓   79 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:119:3 › Newsletter unsubscribe (ISS-127) › is not indexable (97ms)
  ✓   80 [chromium] › tests/e2e/privacy-rights.spec.ts:22:3 › Privacy rights E2E › shows the email and deletion panels (796ms)
  ✓   81 [chromium] › tests/e2e/privacy-rights.spec.ts:28:3 › Privacy rights E2E › requests and cancels account deletion during the grace period (1.1s)
  ✓   82 [chromium] › tests/e2e/product-visibility-no-redeploy.spec.ts:32:3 › Admin-created products are visible without a redeploy › a product created in the admin appears on home, catalog page 1 and its PDP (2.2s)
  ✓   83 [chromium] › tests/e2e/seo-metadata.spec.ts:10:3 › SEO metadata, sitemap & robots (ISS-114) › serves /sitemap.xml with locale-prefixed product URLs and lastmod (87ms)
  ✓   84 [chromium] › tests/e2e/seo-metadata.spec.ts:25:3 › SEO metadata, sitemap & robots (ISS-114) › serves /robots.txt with the sensitive-route policy and sitemap reference (93ms)
  ✓   85 [chromium] › tests/e2e/seo-metadata.spec.ts:43:3 › SEO metadata, sitemap & robots (ISS-114) › PDP renders Product+Breadcrumb JSON-LD and OG/Twitter/canonical metadata (410ms)
  ✓   86 [chromium] › tests/e2e/seo-metadata.spec.ts:103:3 › SEO metadata, sitemap & robots (ISS-114) › catalog has one heading and ItemList in SSR and the settled DOM (409ms)
  ✓   87 [chromium] › tests/e2e/seo-metadata.spec.ts:119:3 › SEO metadata, sitemap & robots (ISS-114) › newsletter submit shows the success state (713ms)
[WebServer] {"level":"warn","time":"2026-12-13T02:13:29.750Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   88 [chromium] › tests/e2e/status-page.spec.ts:13:3 › Status page (ISS-164) › is public, reachable without a session, and names every component (383ms)
[WebServer] {"level":"warn","time":"2026-12-13T02:13:30.451Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   89 [chromium] › tests/e2e/status-page.spec.ts:33:3 › Status page (ISS-164) › is linked from the footer so it can be found without a URL (525ms)
[WebServer] {"level":"warn","time":"2026-12-13T02:13:30.967Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   90 [chromium] › tests/e2e/status-page.spec.ts:46:3 › Status page (ISS-164) › has a Spanish page and links it from the Spanish footer (593ms)
[WebServer] {"level":"warn","time":"2026-12-13T02:13:31.781Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   91 [chromium] › tests/e2e/status-page.spec.ts:60:3 › Status page (ISS-164) › renders for a signed-in visitor (828ms)
  ✓   92 [chromium] › tests/e2e/storefront.spec.ts:14:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders the localized home title in Spanish (370ms)
  ✓   93 [chromium] › tests/e2e/storefront.spec.ts:19:3 › Storefront Purchasing Journey & Cart Drawer E2E › accepts a custom home title but rejects a layout fallback or missing title (411ms)
  ✓   94 [chromium] › tests/e2e/storefront.spec.ts:37:3 › Storefront Purchasing Journey & Cart Drawer E2E › navigates landing page, views rich PDP, adds to cart (opening drawer), and visits cart (958ms)
  ✓   95 [chromium] › tests/e2e/storefront.spec.ts:78:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders public institutional & legal pages and submits contact form (2.3s)
  ✓   96 [chromium] › tests/e2e/storefront.spec.ts:122:3 › Storefront Purchasing Journey & Cart Drawer E2E › shows the localized recovery link for an unknown storefront route (445ms)
  ✓   97 [chromium] › tests/e2e/streaming.spec.ts:5:3 › streamed-content assertion readiness › waits for a staged React segment to be removed (101ms)
  ✓   98 [chromium] › tests/e2e/streaming.spec.ts:15:3 › streamed-content assertion readiness › does not hide persistent duplicate headings or JSON-LD (307ms)
  ✓   99 [chromium] › tests/e2e/theme-fallback.spec.ts:4:3 › Theming fallback (no pack active) › renders the default hero, not a slot override (381ms)
[WebServer] {"level":"warn","time":"2026-12-13T02:13:38.299Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓  100 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (1.2s)
  -  101 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  -  102 [chromium] › tests/e2e/theme-override.spec.ts:207:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -  103 [chromium] › tests/e2e/theme-override.spec.ts:232:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back
  ✓  104 [chromium] › tests/e2e/theme-token-contract.spec.ts:46:3 › Generated theme token runtime contract › server cookies switch shell and controls across presets/modes and survive reload without style injection (858ms)
[WebServer] {"level":"warn","time":"2026-12-13T02:13:39.584Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓  105 [chromium] › tests/e2e/theme-token-contract.spec.ts:88:3 › Generated theme token runtime contract › unknown cookies fall back to the configured preset and valid mode defaults (387ms)
  ✓  106 [chromium] › tests/e2e/theme-token-contract.spec.ts:102:3 › Default storefront mode › no cookie ignores the dark OS preference and defaults to light (387ms)
  ✓  107 [chromium] › tests/e2e/theme-token-contract.spec.ts:111:3 › Default storefront mode › an explicit system mode still follows the dark OS preference (385ms)
  ✓  108 [chromium] › tests/e2e/admin-list-recovery.spec.ts:23:1 › missing admin detail records retain HTTP 404 before any fallback streams (1.8s)
  ✓  109 [chromium] › tests/e2e/admin-list-recovery.spec.ts:38:1 › existing detail records still render after the pre-stream lookup (1.3s)
  ✓  110 [chromium] › tests/e2e/admin-list-recovery.spec.ts:73:1 › retry re-runs the real server query and recovers after the database fault clears (782ms)
  ✓  111 [chromium] › tests/e2e/admin-list-recovery.spec.ts:111:1 › capability denials are HTTP redirects before list loading can stream (543ms)
  ✓  112 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:51:1 › two tabs submit only intentional edits and keep both changes on the same tier (2.1s)
  ✓  113 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:83:1 › a stale edit cannot overwrite another tab; reload before explicitly restoring defaults (2.5s)
  ✓  114 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:122:1 › a failed editor read never turns defaults into an editable baseline (1.0s)
  ✓  115 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:143:1 › an audit failure rolls back the value, preserves the draft and permits one retry (908ms)
  ✓  116 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:167:1 › a session lost after load cannot save the draft (637ms)
  ✓  117 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:180:1 › a simulated refresh-pending result offers refresh only after a real commit (987ms)
  ✓  118 [chromium] › tests/e2e/legal-owner.spec.ts:59:1 › owner reviews, edits, withdraws and restores without silently republishing; shared legal DB stays untouched (8.1s)
  ✓  119 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › admin session cannot read either owner page or see owner navigation (855ms)
  ✓  120 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › customer session cannot read either owner page or see owner navigation (695ms)
  ✓  121 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › collaborator session cannot read either owner page or see owner navigation (839ms)
  ✓  122 [chromium] › tests/e2e/product-image-identity.spec.ts:22:1 › a mixed-case upload has one stable URL in the editor, product metadata and JSON-LD (1.1s)
  ✓  123 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.8s)
  ✓  124 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › en: follow books-only and matching category links through deactivation and deletion (5.9s)
  ✓  125 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.3s)
  ✓  126 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.0s)
  ✓  127 [chromium] › tests/e2e/checkout-country.spec.ts:24:3 › en: correct an invalid country inline and place exactly one order (3.0s)
  ✓  128 [chromium] › tests/e2e/checkout-country.spec.ts:24:3 › es-MX: correct an invalid country inline and place exactly one order (2.4s)
  ✓  129 [chromium] › tests/e2e/legal-outage.spec.ts:7:1 › cold-start legal settings failure keeps statutory disclosure visible instead of assuming MX is off (1.0s)
  ✓  130 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › en contact: reading privacy is not consent; server rejects a missing checkbox (2.7s)
  ✓  131 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › en newsletter: reading privacy is not consent; server rejects a missing checkbox (2.3s)
  ✓  132 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › es-MX contact: reading privacy is not consent; server rejects a missing checkbox (2.2s)
  ✓  133 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › es-MX newsletter: reading privacy is not consent; server rejects a missing checkbox (2.1s)
  ✓  134 [chromium] › tests/e2e/product-media.spec.ts:67:3 › 375px: 4:3 product media and unclipped badges with initials and images (2.2s)
  ✓  135 [chromium] › tests/e2e/product-media.spec.ts:67:3 › 1440px: 4:3 product media and unclipped badges with initials and images (2.1s)

  3 skipped
  132 passed (3.4m)
    End-to-End Browser Journeys passed
--> Running Gate 6b: Themed Override E2E...

> commerce-starter@0.1.0 test:e2e:theme:screens
> bash scripts/theming/e2e-packs.sh

--> themed E2E: THEME_PACKS=atelier-sample

Running 8 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.8s)
  ✓  2 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › en: follow books-only and matching category links through deactivation and deletion (6.2s)
  ✓  3 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.2s)
  ✓  4 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › es-MX: follow books-only and matching category links through deactivation and deletion (5.1s)
  ✓  5 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (2.0s)
  ✓  6 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override (367ms)
  -  7 [chromium] › tests/e2e/theme-override.spec.ts:207:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -  8 [chromium] › tests/e2e/theme-override.spec.ts:232:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back

  2 skipped
  6 passed (20.9s)
--> themed E2E: THEME_PACKS=editorial-reference

Running 8 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.6s)
  ✓  2 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › en: follow books-only and matching category links through deactivation and deletion (6.2s)
  ✓  3 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.5s)
  ✓  4 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › es-MX: follow books-only and matching category links through deactivation and deletion (5.4s)
  ✓  5 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (1.5s)
  -  6 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  ✓  7 [chromium] › tests/e2e/theme-override.spec.ts:207:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window (728ms)
  ✓  8 [chromium] › tests/e2e/theme-override.spec.ts:232:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back (584ms)

  1 skipped
  7 passed (21.9s)
    Themed Override E2E passed
ALL 9 VERIFICATION STAGES PASSED! Verification written to reports/FINAL_RELEASE_REPORT.md (copied to reports/latest.md)
```

## Appended 2026-12-13T02:15:41.826Z

- **command**: `cat reports/latest.md`
- **exit**: 0

```text
# Milestone Release & Verification Report

Started: 2026-12-13 02:10:26 UTC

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

## Appended 2026-12-13T02:16:36.160Z

- **command**: `git rev-parse HEAD && npx playwright test tests/e2e/theme-override.spec.ts tests/e2e/theme-token-contract.spec.ts tests/e2e/product-media.spec.ts tests/e2e/card-contrast.spec.ts tests/e2e/privacy-consent.spec.ts tests/e2e/seo-metadata.spec.ts --retries=0`
- **exit**: 0

```text
0470c59be3e5ff35729a49daeb5e7a961b20b018

Running 27 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › minimal-mono light: interactive Card text and focus contrast on default and inverse surfaces (1.8s)
  ✓   2 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › minimal-mono dark: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   3 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › warm-editorial light: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   4 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › warm-editorial dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   5 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › cyber-modern light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   6 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › cyber-modern dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   7 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › atelier-sample light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   8 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › atelier-sample dark: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   9 [chromium] › tests/e2e/seo-metadata.spec.ts:10:3 › SEO metadata, sitemap & robots (ISS-114) › serves /sitemap.xml with locale-prefixed product URLs and lastmod (118ms)
  ✓  10 [chromium] › tests/e2e/seo-metadata.spec.ts:25:3 › SEO metadata, sitemap & robots (ISS-114) › serves /robots.txt with the sensitive-route policy and sitemap reference (90ms)
  ✓  11 [chromium] › tests/e2e/seo-metadata.spec.ts:43:3 › SEO metadata, sitemap & robots (ISS-114) › PDP renders Product+Breadcrumb JSON-LD and OG/Twitter/canonical metadata (588ms)
  ✓  12 [chromium] › tests/e2e/seo-metadata.spec.ts:103:3 › SEO metadata, sitemap & robots (ISS-114) › catalog has one heading and ItemList in SSR and the settled DOM (584ms)
  ✓  13 [chromium] › tests/e2e/seo-metadata.spec.ts:119:3 › SEO metadata, sitemap & robots (ISS-114) › newsletter submit shows the success state (850ms)
  ✓  14 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (1.2s)
  -  15 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  -  16 [chromium] › tests/e2e/theme-override.spec.ts:207:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -  17 [chromium] › tests/e2e/theme-override.spec.ts:232:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back
  ✓  18 [chromium] › tests/e2e/theme-token-contract.spec.ts:46:3 › Generated theme token runtime contract › server cookies switch shell and controls across presets/modes and survive reload without style injection (791ms)
  ✓  19 [chromium] › tests/e2e/theme-token-contract.spec.ts:88:3 › Generated theme token runtime contract › unknown cookies fall back to the configured preset and valid mode defaults (370ms)
  ✓  20 [chromium] › tests/e2e/theme-token-contract.spec.ts:102:3 › Default storefront mode › no cookie ignores the dark OS preference and defaults to light (363ms)
  ✓  21 [chromium] › tests/e2e/theme-token-contract.spec.ts:111:3 › Default storefront mode › an explicit system mode still follows the dark OS preference (412ms)
  ✓  22 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › en contact: reading privacy is not consent; server rejects a missing checkbox (2.7s)
  ✓  23 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › en newsletter: reading privacy is not consent; server rejects a missing checkbox (2.4s)
  ✓  24 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › es-MX contact: reading privacy is not consent; server rejects a missing checkbox (2.2s)
  ✓  25 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › es-MX newsletter: reading privacy is not consent; server rejects a missing checkbox (2.0s)
  ✓  26 [chromium] › tests/e2e/product-media.spec.ts:67:3 › 375px: 4:3 product media and unclipped badges with initials and images (2.3s)
  ✓  27 [chromium] › tests/e2e/product-media.spec.ts:67:3 › 1440px: 4:3 product media and unclipped badges with initials and images (2.0s)

  3 skipped
  24 passed (37.1s)
```

## Appended 2026-12-13T02:41:51.625Z

- **command**: `git rev-parse HEAD && git status --porcelain && npm run verify 2>&1`
- **exit**: 0

```text
7776694a46c82848ecada32c117fd0112d900b61
?? docs/planning/issues/GH-275-shared-storefront.md

> commerce-starter@0.1.0 verify
> bash scripts/verify.sh

Commerce Starter verification — 2026-12-13 02:36:04 UTC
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

[design-system] palette: 18 finding(s)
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

 ✓ tests/unit/iss-156-access-inventory.test.ts (5 tests) 1077ms
   ✓ ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class  1050ms
 ✓ tests/unit/register-role-guard.test.ts (9 tests) 603ms
   ✓ registerUser role guard > exposes an explicit allowlist that excludes owner and collaborator  496ms
 ✓ tests/unit/locale-profiles.test.ts (25 tests) 354ms
 ✓ tests/unit/verify.test.ts (14 tests) 342ms
 ✓ tests/unit/design-tokens.test.ts (276 tests) 264ms
 ✓ tests/unit/other-boundary-security.test.ts (4 tests) 212ms
 ✓ tests/unit/deliverable-download-boundaries.test.ts (4 tests) 236ms
stderr | tests/unit/admin-list-pagination.test.tsx > admin list routes execute SQL windows (real Drizzle query builder) > sessions requests 25 rows + lookahead, with offset and deterministic order
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/unit/admin-list-pagination.test.tsx (48 tests) 102ms
 ✓ tests/unit/settings-audit.test.ts (9 tests) 98ms
 ✓ tests/unit/email.test.ts (6 tests) 72ms
 ✓ tests/unit/surfaces/admin-contract.test.tsx (65 tests) 80ms
 ✓ tests/unit/email-scope-guards.test.ts (6 tests) 69ms
 ✓ tests/unit/role-source-static.test.ts (6 tests) 42ms
 ✓ tests/unit/i18n.test.ts (4 tests) 55ms
 ✓ tests/unit/legal-compliance.test.tsx (30 tests) 37ms
 ✓ tests/unit/newsletter-welcome-fail-closed.test.ts (4 tests) 32ms
 ✓ tests/unit/catalog-import-parser.test.ts (14 tests) 42ms
 ✓ tests/unit/surfaces/palette-gate.test.ts (18 tests) 37ms
 ✓ tests/unit/component-catalog.test.ts (9 tests) 38ms
 ✓ tests/unit/llm-config.test.ts (22 tests) 42ms
 ✓ tests/unit/settings-registry.test.ts (16 tests) 28ms
 ✓ tests/unit/empty-states/states.test.tsx (40 tests) 25ms
 ✓ tests/unit/components/form-controls.test.tsx (52 tests) 22ms
 ✓ tests/unit/platform-status.test.ts (11 tests) 23ms
 ✓ tests/unit/storefront-slot-usage.test.ts (14 tests) 23ms
 ✓ tests/unit/compliance-rendering.test.tsx (5 tests) 16ms
 ✓ tests/unit/release-audit-checks.test.ts (38 tests) 19ms
 ✓ tests/unit/availability-time.test.ts (15 tests) 19ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx (5 tests) 15ms
 ✓ tests/unit/csp-middleware.test.ts (9 tests) 10ms
 ✓ tests/unit/push-env.test.ts (42 tests) 15ms
 ✓ tests/unit/components/display.test.tsx (43 tests) 15ms
{"level":"warn","time":"2026-12-13T02:36:25.289Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"LLM endpoint returned HTTP 500"}
{"level":"warn","time":"2026-12-13T02:36:25.291Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T02:36:25.292Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T02:36:25.292Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider refused: cleartext_credential"}
{"level":"warn","time":"2026-12-13T02:36:25.293Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/unit/ai-deliverables-adapter-costs.test.ts (9 tests) 10ms
 ✓ tests/unit/deploy-vercel.test.ts (26 tests) 14ms
 ✓ tests/unit/components/atom-contract.test.ts (16 tests) 14ms
stderr | tests/unit/components/button.test.tsx > Button > forwards rest props and refs to the native button
A button can only specify a formAction along with type="submit" or no type.

 ✓ tests/unit/components/button.test.tsx (33 tests) 14ms
 ✓ tests/unit/empty-states/image-upload.test.ts (33 tests) 18ms
 ✓ tests/unit/compliance-readiness.test.ts (25 tests) 16ms
 ✓ tests/unit/ai-deliverables-handler.test.ts (4 tests) 8ms
 ✓ tests/unit/surfaces/admin-nav.test.tsx (7 tests) 19ms
 ✓ tests/unit/ready-llm-config.test.ts (5 tests) 12ms
 ✓ tests/unit/legal-review.test.tsx (9 tests) 10ms
 ✓ tests/unit/pdp-split.test.tsx (5 tests) 10ms
 ✓ tests/unit/product-create-action.test.ts (16 tests) 19ms
 ✓ tests/unit/headless-cors.test.ts (9 tests) 13ms
 ✓ tests/unit/components/structure.test.tsx (19 tests) 9ms
 ✓ tests/unit/commerce-screen-defaults.test.tsx (19 tests) 14ms
 ✓ tests/unit/compliance-registry.test.ts (14 tests) 7ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts (9 tests) 6ms
 ✓ tests/unit/booking-action-error-security.test.ts (1 test) 9ms
 ✓ tests/unit/seo.test.ts (18 tests) 5ms
 ✓ tests/unit/checkout-country.test.ts (30 tests) 6ms
 ✓ tests/unit/ai-deliverables.test.ts (3 tests) 8ms
 ✓ tests/unit/contact-newsletter-actions.test.ts (5 tests) 7ms
 ✓ tests/unit/backup-security.test.ts (5 tests) 7ms
 ✓ tests/unit/payments-outbound.test.ts (19 tests) 7ms
 ✓ tests/unit/compliance-source-static.test.ts (9 tests) 4ms
 ✓ tests/unit/deploy-iss159.test.ts (22 tests) 7ms
 ✓ tests/unit/storage-presign.test.ts (3 tests) 8ms
 ✓ tests/unit/theme-activation.test.ts (9 tests) 7ms
 ✓ tests/unit/product-create-page.test.ts (2 tests) 6ms
 ✓ tests/unit/unsubscribe-token.test.ts (19 tests) 5ms
 ✓ tests/unit/incident-drill.test.ts (12 tests) 3ms
 ✓ tests/unit/marketing-prompts.test.ts (10 tests) 6ms
 ✓ tests/unit/theme-pack.test.ts (3 tests) 2ms
 ✓ tests/unit/rls-migration-safety.test.ts (8 tests) 6ms
 ✓ tests/unit/email-provider.test.ts (22 tests) 5ms
 ✓ tests/unit/rejection-limiter.test.ts (3 tests) 6ms
 ✓ tests/unit/theming.test.ts (4 tests) 5ms
 ✓ tests/unit/catalog-browse-filters.test.ts (23 tests) 4ms
 ✓ tests/unit/zod4-compat.test.ts (4 tests) 4ms
 ✓ tests/unit/openapi-spec.test.ts (11 tests) 5ms
 ✓ tests/unit/evidence-hygiene.test.ts (11 tests) 5ms
 ✓ tests/unit/ai-deliverables-cost-controls.test.ts (23 tests) 4ms
 ✓ tests/unit/no-pii-logs.test.ts (7 tests) 4ms
 ✓ tests/unit/local-provider.test.ts (53 tests) 4ms
 ✓ tests/unit/pg-error-unwrap.test.ts (7 tests) 5ms
 ✓ tests/unit/logger.test.ts (3 tests) 3ms
 ✓ tests/unit/order-proof.test.ts (12 tests) 4ms
 ✓ tests/unit/newsletter-csv.test.ts (9 tests) 4ms
 ✓ tests/unit/contact-inbox.test.ts (11 tests) 6ms
 ✓ tests/unit/catalog-import-object-key.test.ts (5 tests) 3ms
 ✓ tests/unit/deploy-preflight.test.ts (18 tests) 3ms
 ✓ tests/unit/settings-values.test.ts (13 tests) 3ms
 ✓ tests/unit/product-customizations.test.ts (10 tests) 3ms
 ✓ tests/unit/env-template-docs.test.ts (12 tests) 3ms
 ✓ tests/unit/payments.test.ts (9 tests) 3ms
 ✓ tests/unit/components/cn.test.ts (8 tests) 2ms
 ✓ tests/unit/smoke.test.ts (17 tests) 3ms
 ✓ tests/unit/migration-safety.test.ts (15 tests) 3ms
 ✓ tests/unit/session-token.test.ts (10 tests) 3ms
 ✓ tests/unit/design-system-gate.test.ts (6 tests) 2ms
 ✓ tests/unit/email-transport.test.ts (10 tests) 2ms
 ✓ tests/unit/rate-limit-buckets.test.ts (11 tests) 3ms
 ✓ tests/unit/privacy-export.test.ts (4 tests) 3ms
 ✓ tests/unit/api-error-security.test.ts (6 tests) 2ms
 ✓ tests/unit/deploy-rollback-policy.test.ts (12 tests) 2ms
 ✓ tests/unit/csp.test.ts (8 tests) 2ms
 ✓ tests/unit/migrate-contract-guard.test.ts (3 tests) 2ms
 ✓ tests/unit/contact-reconcile-args.test.ts (8 tests) 2ms
 ✓ tests/unit/worker-route.test.ts (3 tests) 2ms
 ✓ tests/unit/availability-windows.test.ts (10 tests) 2ms
 ✓ tests/unit/pricing.test.ts (7 tests) 2ms
 ✓ tests/unit/order-authorization.test.ts (14 tests) 2ms
 ✓ tests/unit/i18n-scanner.test.ts (6 tests) 1ms
 ✓ tests/unit/totp.test.ts (4 tests) 2ms
 ✓ tests/unit/production-guard.test.ts (7 tests) 2ms
 ✓ tests/unit/owner-claim.test.ts (6 tests) 2ms
 ✓ tests/unit/booking-errors.test.ts (3 tests) 1ms
 ✓ tests/unit/catalog-import-token.test.ts (3 tests) 1ms
 ✓ tests/unit/csp-report.test.ts (4 tests) 1ms
 ✓ tests/unit/order-proof-env-guard.test.ts (6 tests) 7ms
 ✓ tests/unit/screen-props.test.ts (4 tests) 1ms
 ✓ tests/unit/deploy-ci-assert.test.ts (6 tests) 2ms
 ✓ tests/unit/db-urls.test.ts (8 tests) 2ms
 ✓ tests/unit/setup-wizard.test.ts (7 tests) 1ms
 ✓ tests/unit/checkout-navigation.test.ts (8 tests) 2ms
 ✓ tests/unit/privacy-response-templates.test.ts (3 tests) 2ms
 ✓ tests/unit/permissions.test.ts (5 tests) 1ms
 ✓ tests/unit/owner-governance.test.ts (7 tests) 1ms
 ✓ tests/unit/jitsi.test.ts (3 tests) 1ms
 ✓ tests/unit/direct-database-url.test.ts (4 tests) 1ms
 ✓ tests/unit/e2e-db-target.test.ts (6 tests) 1ms
 ✓ tests/unit/session-revocation-form.test.tsx (1 test) 1ms
 ✓ tests/unit/contact-delivery-freeze.test.ts (5 tests) 1ms
 ✓ tests/unit/deliverable-authorization.test.ts (4 tests) 1ms
 ✓ tests/unit/migration-phase.test.ts (5 tests) 1ms
 ✓ tests/unit/settings-form-labels.test.tsx (5 tests) 1ms
 ✓ tests/unit/checkout-identity-source.test.ts (6 tests) 1ms
 ✓ tests/unit/privacy-business-days.test.ts (5 tests) 1ms
 ✓ tests/unit/privacy-deletion.test.ts (5 tests) 1ms
 ✓ tests/unit/status-database-free-path.test.ts (4 tests) 1ms
 ✓ tests/unit/db-url-usage.test.ts (8 tests) 1ms
 ✓ tests/unit/surfaces/setup-nav-badge.test.ts (5 tests) 1ms
 ✓ tests/unit/booking-slots.test.ts (2 tests) 1ms
 ✓ tests/unit/screen-registry.test.ts (4 tests) 1ms
 ✓ tests/unit/deploy-state.test.ts (4 tests) 1ms
 ✓ tests/unit/booking-0021-cutover.test.ts (2 tests) 1ms
 ✓ tests/unit/store-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/drill-cli.test.ts (2 tests) 0ms
 ✓ tests/unit/deploy-evidence.test.ts (4 tests) 1ms
 ✓ tests/unit/postgres-js-url.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-migration-phase.test.ts (1 test) 1ms
 ✓ tests/unit/privacy-requests.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-retention-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/n1-contract-check.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-state-machine.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-rectification.test.ts (2 tests) 0ms
 ✓ tests/unit/legal-disclaimer.test.ts (3 tests) 0ms
 ✓ tests/unit/db-client-options.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-preference.test.ts (2 tests) 0ms
 ✓ tests/unit/pagination-policy.test.ts (2 tests) 0ms
 ✓ tests/unit/storage.test.ts (1 test) 0ms
 ✓ tests/unit/jobs.test.ts (1 test) 0ms

 Test Files  154 passed (154)
      Tests  1930 passed (1930)
   Start at  02:36:18
   Duration  10.88s (transform 2.64s, setup 152ms, collect 4.64s, tests 4.56s, environment 4ms, prepare 117ms)

    Unit Tests passed
--> Running Gate 4: Integration Tests...

> commerce-starter@0.1.0 test:integration
> vitest run tests/integration


 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/legal-release.test.ts (7 tests) 8153ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > exits zero for demo drafts and one for the same live fixture, with a report  847ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > blocks missing MX fields, placeholders and unreviewed publications, then passes complete reviewed live data  964ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > returns BLOCK for unreachable DB or missing settings instead of inventing demo mode  746ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > release-audit writes the legal BLOCK section and exits nonzero; existing gates still execute  5468ms
{"level":"warn","time":"2026-12-13T02:36:39.878Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T02:36:40.204Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T02:36:41.166Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
 ✓ tests/integration/legal-bootstrap.test.ts (4 tests) 2691ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > blocks the pending audit contract while recording the legal bootstrap deferral  841ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > makes the mandatory post-migration gate decisive: missing settings BLOCK, seeded demo WARN, live drafts BLOCK, reviewed live PASS  1529ms
 ✓ tests/integration/release-audit.test.ts (4 tests) 1690ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > env-contract exits 0 on a valid production env and 1 on a missing BLOCK var  470ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > security-smoke exits 1 on a seeded secret log and 0 on a clean tree  452ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > migration-safety fixture exits 1 without an allow-destructive comment and 0 with it  430ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > verification-debt exits 1 with an open row and 0 when empty  336ms
 ✓ tests/integration/locale-payment-urls.test.ts (6 tests) 1507ms
   ✓ en,es-MX/always, API en: checkout redirects, verification mail and both compliance checks  466ms
 ✓ tests/integration/headless-api.test.ts (12 tests) 1162ms
 ✓ tests/integration/fresh-database.test.ts (4 tests) 1077ms
   ✓ fresh-database detection (release bootstrap) > accepts a pending contract migration in preflight only before the first migration  889ms
 ✓ tests/integration/product-image-contract.test.ts (14 tests) 966ms
 ✓ tests/integration/checkout-consent.test.ts (22 tests) 866ms
 ✓ tests/integration/catalog-storefront.test.ts (26 tests) 881ms
stderr | tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > session browse moves from first 25 to remaining records
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/integration/admin-list-pagination.test.tsx (17 tests) 779ms
 ✓ tests/integration/catalog-import-upload.test.ts (7 tests) 507ms
 ✓ tests/integration/settings-configuration.test.ts (31 tests) 596ms
 ✓ tests/integration/rls-policy-enforcement.test.ts (44 tests) 456ms
 ✓ tests/integration/catalog-titles.test.ts (6 tests) 460ms
 ✓ tests/integration/auth-mfa.test.ts (5 tests) 411ms
 ✓ tests/integration/session-revocation-race.test.ts (7 tests) 414ms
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

 ✓ tests/integration/contact-inbox.test.ts (19 tests) 459ms
 ✓ tests/integration/session-revocation.test.ts (9 tests) 407ms
 ✓ tests/integration/rls-context.test.ts (7 tests) 360ms
 ✓ tests/integration/seeded-users.test.ts (5 tests) 341ms
 ✓ tests/integration/audit-immutability.test.ts (4 tests) 332ms
 ✓ tests/integration/legal-documents.test.ts (8 tests) 313ms
 ✓ tests/integration/rls-context-bridge.test.ts (4 tests) 338ms
 ✓ tests/integration/database-runtime-check.test.ts (2 tests) 328ms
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

 ✓ tests/integration/booking-email.test.ts (6 tests) 278ms
 ✓ tests/integration/auth.test.ts (5 tests) 225ms
 ✓ tests/integration/catalog-import.test.ts (16 tests) 250ms
 ✓ tests/integration/account-deletion.test.ts (7 tests) 256ms
 ✓ tests/integration/booking-engine.test.ts (7 tests) 1173ms
   ✓ Booking Engine Integration > enforces active-slot overlap exclusion at the database under concurrent inserts  1033ms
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

 ✓ tests/integration/catalog.test.ts (6 tests) 192ms
 ✓ tests/integration/auth-session.test.ts (3 tests) 171ms
 ✓ tests/integration/newsletter-lifecycle.test.ts (16 tests) 151ms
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

 ✓ tests/integration/inventory-stock-safety.test.ts (1 test) 165ms
 ✓ tests/integration/legal-admin.test.ts (9 tests) 218ms
 ✓ tests/integration/contact-helpdesk.test.ts (7 tests) 197ms
 ✓ tests/integration/privacy-retention.test.ts (4 tests) 115ms
 ✓ tests/integration/admin-actions.test.ts (24 tests) 84ms
 ✓ tests/integration/payments-checkout.test.ts (2 tests) 85ms
{"level":"warn","time":"2026-12-13T02:37:02.517Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-BUDGET-1797129422463-c7a7e5-1797129422463-c7a7e5","reason":"order_budget","limit":1,"used":0,"requested":281,"dailyTokensUsed":"[redacted]"}
{"level":"warn","time":"2026-12-13T02:37:02.524Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-ORDER_CAP-1797129422463-c7a7e5-1797129422463-c7a7e5","reason":"order_budget","limit":8000,"used":8000,"requested":2271,"dailyTokensUsed":"[redacted]"}
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts (6 tests) 91ms
 ✓ tests/integration/cart.test.ts (2 tests) 76ms
 ✓ tests/integration/rls-defense-prototype.test.ts (3 tests) 79ms
 ✓ tests/integration/newsletter.test.ts (8 tests) 77ms
 ✓ tests/integration/session-signing.test.ts (6 tests) 64ms
 ✓ tests/integration/booking-preference.test.ts (4 tests) 56ms
 ✓ tests/integration/product-customizations.test.ts (5 tests) 94ms
 ✓ tests/integration/contact-rate-limit.test.ts (9 tests) 28ms
 ✓ tests/integration/payments.test.ts (2 tests) 62ms
 ✓ tests/integration/admin-rbac.test.ts (1 test) 52ms
 ✓ tests/integration/privacy-rectification.test.ts (6 tests) 48ms
 ✓ tests/integration/email-verification.test.ts (7 tests) 35ms
 ✓ tests/integration/webhooks.test.ts (2 tests) 45ms
 ✓ tests/integration/conekta-webhook-secret.test.ts (2 tests) 41ms
 ✓ tests/integration/privacy-requests.test.ts (7 tests) 42ms
{"level":"warn","time":"2026-12-13T02:37:03.720Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
{"level":"warn","time":"2026-12-13T02:37:03.733Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/worker-route.test.ts (1 test) 54ms
 ✓ tests/integration/dashboard-sprint0.test.ts (8 tests) 44ms
 ✓ tests/integration/account-export.test.ts (4 tests) 35ms
 ✓ tests/integration/owner-governance.test.ts (6 tests) 39ms
 ✓ tests/integration/deliverables.test.ts (1 test) 34ms
{"level":"warn","time":"2026-12-13T02:37:04.078Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/ai-deliverables.test.ts (1 test) 34ms
 ✓ tests/integration/storage.test.ts (2 tests) 25ms
 ✓ tests/integration/checkout.test.ts (1 test) 27ms
 ✓ tests/integration/booking-reminders.test.ts (1 test) 21ms
 ✓ tests/integration/collaborators.test.ts (2 tests) 21ms
 ✓ tests/integration/owner-bootstrap.test.ts (5 tests) 18ms
 ✓ tests/integration/jobs.test.ts (2 tests) 13ms
 ✓ tests/integration/deliverable-download-security.test.ts (3 tests) 20ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx (36 tests) 20ms
 ✓ tests/integration/inventory.test.ts (3 tests) 18ms
 ✓ tests/integration/maintenance-mode.test.ts (8 tests) 14ms
 ✓ tests/integration/checkout-identity.test.ts (3 tests) 12ms
 ✓ tests/integration/post-payment-jobs.test.ts (1 test) 11ms
 ✓ tests/integration/email.test.ts (1 test) 13ms
 ✓ tests/integration/booking-expiry.test.ts (1 test) 7ms
 ✓ tests/integration/db.test.ts (4 tests) 6ms
 ✓ tests/integration/admin-product.test.ts (1 test) 6ms

 Test Files  75 passed (75)
      Tests  552 passed (552)
   Start at  02:36:29
   Duration  35.31s (transform 2.38s, setup 92ms, collect 3.87s, tests 30.44s, environment 2ms, prepare 209ms)

    Integration Tests passed
--> Running Gate 5: Next.js App Router Build...

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 59ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 364ms
  Running TypeScript ...
  Finished TypeScript in 4.9s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 125ms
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

Running 143 tests using 1 worker

  ✓    1 [chromium] › tests/e2e/admin-arco.spec.ts:72:1 › records a rectification request and corrects an open order (2.6s)
  ✓    2 [chromium] › tests/e2e/admin-booking-preference.spec.ts:61:3 › per-user booking preference (ISS-216) › collaborator off hides My Sessions/My Calendar and the dashboard cards (3.2s)
  ✓    3 [chromium] › tests/e2e/admin-booking-preference.spec.ts:90:3 › per-user booking preference (ISS-216) › admin off hides only the personal surfaces, not admin Sessions or KPIs (2.3s)
  ✓    4 [chromium] › tests/e2e/admin-configuration.spec.ts:20:3 › Admin configuration E2E (ISS-182) › renders the three tiers and shows where each value comes from (1.1s)
  ✓    5 [chromium] › tests/e2e/admin-configuration.spec.ts:44:3 › Admin configuration E2E (ISS-182) › saves a budget change and applies it on the next request (2.3s)
  ✓    6 [chromium] › tests/e2e/admin-configuration.spec.ts:75:3 › Admin configuration E2E (ISS-182) › the module switch follows the stored value, not the environment (2.7s)
  ✓    7 [chromium] › tests/e2e/admin-configuration.spec.ts:111:3 › Admin configuration E2E (ISS-182) › rejects an out-of-range value and does not persist it (1.1s)
  ✓    8 [chromium] › tests/e2e/admin-configuration.spec.ts:123:3 › Admin configuration E2E (ISS-182) › the setup wizard surfaces the seeded configuration for review (1.5s)
  ✓    9 [chromium] › tests/e2e/admin-inventory.spec.ts:4:3 › Admin Backoffice Inventory Adjustment E2E › authenticates as admin, navigates to inventory, and updates stock level (1.0s)
  ✓   10 [chromium] › tests/e2e/admin-list-pagination.spec.ts:51:1 › products and orders page real filtered rows; a changed filter resets the page (3.9s)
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
  ✓   13 [chromium] › tests/e2e/admin-ops.spec.ts:21:3 › Admin ops screens E2E (ISS-117 P2/P3) › admin sees sessions, customers, jobs, deliverables, newsletter (3.0s)
  ✓   14 [chromium] › tests/e2e/admin-ops.spec.ts:74:3 › Admin ops screens E2E (ISS-117 P2/P3) › the LLM costs page redirects anonymous visitors to login (330ms)
  ✓   15 [chromium] › tests/e2e/admin-ops.spec.ts:79:3 › Admin ops screens E2E (ISS-117 P2/P3) › collaborators are denied every ops screen (2.7s)
  ✓   16 [chromium] › tests/e2e/admin-order-detail.spec.ts:63:3 › Admin order detail E2E › finds, views, fulfills, and cancels an order (1.5s)
  ✓   17 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:21:3 › admin product import storage fallback (GH-213b) › falls back to multipart when storage returns 503 for <= 4 MB files (2.1s)
  ✓   18 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:75:3 › admin product import storage fallback (GH-213b) › refuses multipart fallback and shows storage error for > 4 MB files (2.5s)
  ✓   19 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:122:3 › admin product import storage fallback (GH-213b) › falls back to multipart when object preview returns 503 for <= 4 MB files (2.2s)
  ✓   20 [chromium] › tests/e2e/admin-product-import.spec.ts:21:3 › admin product import (ISS-213) › previews and imports a CSV catalog (2.0s)
  ✓   21 [chromium] › tests/e2e/admin-product-import.spec.ts:93:3 › admin product import (ISS-213) › requires confirmation before deactivating an omitted variant (2.3s)
  ✓   22 [chromium] › tests/e2e/admin-product-prompts.spec.ts:17:3 › Admin product edit — Prompts tab E2E › renders 5 drafts and supports copy + download (1.4s)
  ✓   23 [chromium] › tests/e2e/admin-product-prompts.spec.ts:66:3 › Admin product edit — Prompts tab E2E › denies collaborators the product edit screens (881ms)
  ✓   24 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:23:3 › sessions filter follows the URL › clearing the filter also clears the select (1.4s)
  ✓   25 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:37:3 › sessions filter follows the URL › submitting after a clear does not resurrect the old filter (2.2s)
  ✓   26 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:28:3 › admin setup reminder (ISS-216) › the owner sees a labelled setup badge, not a bare dot (681ms)
  ✓   27 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:40:3 › admin setup reminder (ISS-216) › the setup badge never claims completion when setup is unfinished (709ms)
  ✓   28 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:47:3 › admin setup reminder (ISS-216) › keeps the original data-incomplete marker on the setup link (679ms)
  ✓   29 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:54:3 › admin setup reminder (ISS-216) › the setup link still navigates and stays owner-only (1.4s)
  ✓   30 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:62:3 › admin setup reminder (ISS-216) › a non-owner never sees the setup entry at all (1.2s)
  ✓   31 [chromium] › tests/e2e/admin-sidebar.spec.ts:27:3 › admin sidebar hierarchy (ISS-215) › admin sees the ordered groups and a live active state (1.5s)
  ✓   32 [chromium] › tests/e2e/admin-sidebar.spec.ts:53:3 › admin sidebar hierarchy (ISS-215) › active state follows client-side navigation (1.1s)
  ✓   33 [chromium] › tests/e2e/admin-sidebar.spec.ts:62:3 › admin sidebar hierarchy (ISS-215) › operations is collapsed unless one of its children is active (1.5s)
  ✓   34 [chromium] › tests/e2e/admin-sidebar.spec.ts:72:3 › admin sidebar hierarchy (ISS-215) › collaborator sees only overview, sales, and account (995ms)
  ✓   35 [chromium] › tests/e2e/admin-sidebar.spec.ts:84:3 › admin sidebar hierarchy (ISS-215) › owner sees the owner secondary group and the admin groups (1.0s)
  ✓   36 [chromium] › tests/e2e/admin-sidebar.spec.ts:93:3 › admin sidebar hierarchy (ISS-215) › mobile rail keeps the same groups and test ids (1.0s)
  ✓   37 [chromium] › tests/e2e/admin.spec.ts:5:3 › Admin Backoffice E2E › allows admin to log in and view inventory dashboard (730ms)
  ✓   38 [chromium] › tests/e2e/admin.spec.ts:17:3 › Admin Backoffice E2E › density control applies compact mode and persists it across reloads (1.2s)
  ✓   39 [chromium] › tests/e2e/auth.spec.ts:4:3 › Authentication E2E › allows customer to log in and redirects appropriately (639ms)
  ✓   40 [chromium] › tests/e2e/auth.spec.ts:16:3 › Authentication E2E › rejects unauthorized access to admin dashboard (464ms)
  ✓   41 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › minimal-mono light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   42 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › minimal-mono dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   43 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › warm-editorial light: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   44 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › warm-editorial dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   45 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › cyber-modern light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   46 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › cyber-modern dark: interactive Card text and focus contrast on default and inverse surfaces (1.6s)
  ✓   47 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › atelier-sample light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   48 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › atelier-sample dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   49 [chromium] › tests/e2e/catalog-pagination.spec.ts:81:3 › Catalog pagination (ISS-190) › splits the result set into 24 + 6 with no overlap (706ms)
  ✓   50 [chromium] › tests/e2e/catalog-pagination.spec.ts:111:3 › Catalog pagination (ISS-190) › preserves the search and sort when paging (766ms)
  ✓   51 [chromium] › tests/e2e/catalog-pagination.spec.ts:135:3 › Catalog pagination (ISS-190) › applying a filter resets to page 1 (837ms)
  ✓   52 [chromium] › tests/e2e/catalog-pagination.spec.ts:150:3 › Catalog pagination (ISS-190) › shows an honest out-of-range state instead of a fake empty catalog (662ms)
  ✓   53 [chromium] › tests/e2e/catalog-pagination.spec.ts:168:3 › Catalog pagination (ISS-190) › normalizes an invalid page value to page 1 (539ms)
  ✓   54 [chromium] › tests/e2e/catalog-pagination.spec.ts:176:3 › Catalog pagination (ISS-190) › keeps the two empty states distinct (451ms)
  ✓   55 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:24:3 › Catalog sale pricing & attribute facets (ISS-113) › shows a sale badge on the discounted seeded product card (365ms)
  ✓   56 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:36:3 › Catalog sale pricing & attribute facets (ISS-113) › shows no sale badge on a product without a compare-at price (536ms)
  ✓   57 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:45:3 › Catalog sale pricing & attribute facets (ISS-113) › filters the catalog by public attribute facets (1.1s)
  ✓   58 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:64:3 › Catalog sale pricing & attribute facets (ISS-113) › PDP renders the sale block and the attributes spec list (547ms)
  ✓   59 [chromium] › tests/e2e/checkout-consent.spec.ts:3:1 › checkout rejects missing consent even after browser validation is bypassed (1.5s)
  ✓   60 [chromium] › tests/e2e/checkout-journey.spec.ts:4:3 › Full Checkout & Order Confirmation E2E › completes end-to-end checkout and lands on order confirmation (1.3s)
  ✓   61 [chromium] › tests/e2e/checkout-payment-states.spec.ts:27:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_failed banner and keeps the form retryable (692ms)
  ✓   62 [chromium] › tests/e2e/checkout-payment-states.spec.ts:41:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner (810ms)
  ✓   63 [chromium] › tests/e2e/checkout-payment-states.spec.ts:51:3 › Checkout payment states (ISS-105 client half) › ignores payment params outside the allowlist (699ms)
  ✓   64 [chromium] › tests/e2e/checkout-payment-states.spec.ts:57:3 › Checkout payment states (ISS-105 client half) › unconfigured checkout lands on confirmation with the not-configured notice (1.1s)
  ✓   65 [chromium] › tests/e2e/contact-admin.spec.ts:16:3 › Contact inbox (ISS-167) › submitting the contact form persists the enquiry and it reaches the admin inbox (2.3s)
  ✓   66 [chromium] › tests/e2e/contact-admin.spec.ts:74:3 › Contact inbox (ISS-167) › admin can note, reply, assign, tag, filter and export (4.5s)
  ✓   67 [chromium] › tests/e2e/contact-admin.spec.ts:165:3 › Contact inbox (ISS-167) › honeypot submissions are dropped silently and never stored (1.5s)
  ✓   68 [chromium] › tests/e2e/iss-202-forms.spec.ts:17:1 › registration retains required fields and password validation (472ms)
  ✓   69 [chromium] › tests/e2e/iss-202-forms.spec.ts:29:1 › setup remains owner-only and renders its disclaimer (1.7s)
  ✓   70 [chromium] › tests/e2e/iss-202-forms.spec.ts:41:1 › admin creates a product with extended fields (1.4s)
  ✓   71 [chromium] › tests/e2e/iss-202-forms.spec.ts:85:1 › admin create and edit reject blank titles and store trimmed Unicode (7.8s)
  ✓   72 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six en documents with explicit draft status and footer links (1.7s)
  ✓   73 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six es-MX documents with explicit draft status and footer links (1.5s)
  ✓   74 [chromium] › tests/e2e/legal-pages.spec.ts:42:3 › Public legal documents (LEG-AC-02–05/11) › preserves cookie preferences after moving the document to server rendering (510ms)
  ✓   75 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:29:3 › Newsletter unsubscribe (ISS-127) › GET shows a masked confirmation without mutating; POST is idempotent (1.0s)
  ✓   76 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:80:3 › Newsletter unsubscribe (ISS-127) › reports an address that was never subscribed as nothing to do (587ms)
  ✓   77 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:91:3 › Newsletter unsubscribe (ISS-127) › rejects a tampered token with its own explanation (360ms)
  ✓   78 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:103:3 › Newsletter unsubscribe (ISS-127) › explains an expired link instead of failing silently (401ms)
  ✓   79 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:119:3 › Newsletter unsubscribe (ISS-127) › is not indexable (108ms)
  ✓   80 [chromium] › tests/e2e/privacy-rights.spec.ts:22:3 › Privacy rights E2E › shows the email and deletion panels (843ms)
  ✓   81 [chromium] › tests/e2e/privacy-rights.spec.ts:28:3 › Privacy rights E2E › requests and cancels account deletion during the grace period (1.2s)
  ✓   82 [chromium] › tests/e2e/product-visibility-no-redeploy.spec.ts:32:3 › Admin-created products are visible without a redeploy › a product created in the admin appears on home, catalog page 1 and its PDP (1.9s)
  ✓   83 [chromium] › tests/e2e/seo-metadata.spec.ts:10:3 › SEO metadata, sitemap & robots (ISS-114) › serves /sitemap.xml with locale-prefixed product URLs and lastmod (97ms)
  ✓   84 [chromium] › tests/e2e/seo-metadata.spec.ts:25:3 › SEO metadata, sitemap & robots (ISS-114) › serves /robots.txt with the sensitive-route policy and sitemap reference (110ms)
  ✓   85 [chromium] › tests/e2e/seo-metadata.spec.ts:43:3 › SEO metadata, sitemap & robots (ISS-114) › PDP renders Product+Breadcrumb JSON-LD and OG/Twitter/canonical metadata (647ms)
  ✓   86 [chromium] › tests/e2e/seo-metadata.spec.ts:103:3 › SEO metadata, sitemap & robots (ISS-114) › catalog has one heading and ItemList in SSR and the settled DOM (461ms)
  ✓   87 [chromium] › tests/e2e/seo-metadata.spec.ts:119:3 › SEO metadata, sitemap & robots (ISS-114) › newsletter submit shows the success state (810ms)
[WebServer] {"level":"warn","time":"2026-12-13T02:39:18.071Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   88 [chromium] › tests/e2e/status-page.spec.ts:13:3 › Status page (ISS-164) › is public, reachable without a session, and names every component (379ms)
[WebServer] {"level":"warn","time":"2026-12-13T02:39:18.872Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   89 [chromium] › tests/e2e/status-page.spec.ts:33:3 › Status page (ISS-164) › is linked from the footer so it can be found without a URL (618ms)
[WebServer] {"level":"warn","time":"2026-12-13T02:39:19.370Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   90 [chromium] › tests/e2e/status-page.spec.ts:46:3 › Status page (ISS-164) › has a Spanish page and links it from the Spanish footer (568ms)
[WebServer] {"level":"warn","time":"2026-12-13T02:39:20.150Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   91 [chromium] › tests/e2e/status-page.spec.ts:60:3 › Status page (ISS-164) › renders for a signed-in visitor (814ms)
  ✓   92 [chromium] › tests/e2e/storefront.spec.ts:14:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders the localized home title in Spanish (370ms)
  ✓   93 [chromium] › tests/e2e/storefront.spec.ts:19:3 › Storefront Purchasing Journey & Cart Drawer E2E › accepts a custom home title but rejects a layout fallback or missing title (405ms)
  ✓   94 [chromium] › tests/e2e/storefront.spec.ts:37:3 › Storefront Purchasing Journey & Cart Drawer E2E › navigates landing page, views rich PDP, adds to cart (opening drawer), and visits cart (1.0s)
  ✓   95 [chromium] › tests/e2e/storefront.spec.ts:78:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders public institutional & legal pages and submits contact form (2.3s)
  ✓   96 [chromium] › tests/e2e/storefront.spec.ts:122:3 › Storefront Purchasing Journey & Cart Drawer E2E › shows the localized recovery link for an unknown storefront route (464ms)
  ✓   97 [chromium] › tests/e2e/streaming.spec.ts:5:3 › streamed-content assertion readiness › waits for a staged React segment to be removed (111ms)
  ✓   98 [chromium] › tests/e2e/streaming.spec.ts:15:3 › streamed-content assertion readiness › does not hide persistent duplicate headings or JSON-LD (310ms)
  ✓   99 [chromium] › tests/e2e/theme-fallback.spec.ts:4:3 › Theming fallback (no pack active) › renders the default hero, not a slot override (390ms)
[WebServer] {"level":"warn","time":"2026-12-13T02:39:26.857Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓  100 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (1.2s)
  -  101 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  -  102 [chromium] › tests/e2e/theme-override.spec.ts:207:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -  103 [chromium] › tests/e2e/theme-override.spec.ts:232:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back
  ✓  104 [chromium] › tests/e2e/theme-token-contract.spec.ts:46:3 › Generated theme token runtime contract › server cookies switch shell and controls across presets/modes and survive reload without style injection (759ms)
[WebServer] {"level":"warn","time":"2026-12-13T02:39:28.031Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓  105 [chromium] › tests/e2e/theme-token-contract.spec.ts:88:3 › Generated theme token runtime contract › unknown cookies fall back to the configured preset and valid mode defaults (437ms)
  ✓  106 [chromium] › tests/e2e/theme-token-contract.spec.ts:102:3 › Default storefront mode › no cookie ignores the dark OS preference and defaults to light (403ms)
  ✓  107 [chromium] › tests/e2e/theme-token-contract.spec.ts:111:3 › Default storefront mode › an explicit system mode still follows the dark OS preference (376ms)
  ✓  108 [chromium] › tests/e2e/admin-list-recovery.spec.ts:23:1 › missing admin detail records retain HTTP 404 before any fallback streams (2.0s)
  ✓  109 [chromium] › tests/e2e/admin-list-recovery.spec.ts:38:1 › existing detail records still render after the pre-stream lookup (1.6s)
  ✓  110 [chromium] › tests/e2e/admin-list-recovery.spec.ts:73:1 › retry re-runs the real server query and recovers after the database fault clears (824ms)
  ✓  111 [chromium] › tests/e2e/admin-list-recovery.spec.ts:111:1 › capability denials are HTTP redirects before list loading can stream (616ms)
  ✓  112 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:51:1 › two tabs submit only intentional edits and keep both changes on the same tier (2.3s)
  ✓  113 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:83:1 › a stale edit cannot overwrite another tab; reload before explicitly restoring defaults (2.7s)
  ✓  114 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:122:1 › a failed editor read never turns defaults into an editable baseline (1.1s)
  ✓  115 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:143:1 › an audit failure rolls back the value, preserves the draft and permits one retry (882ms)
  ✓  116 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:167:1 › a session lost after load cannot save the draft (631ms)
  ✓  117 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:180:1 › a simulated refresh-pending result offers refresh only after a real commit (977ms)
  ✓  118 [chromium] › tests/e2e/legal-owner.spec.ts:59:1 › owner reviews, edits, withdraws and restores without silently republishing; shared legal DB stays untouched (8.1s)
  ✓  119 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › admin session cannot read either owner page or see owner navigation (908ms)
  ✓  120 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › customer session cannot read either owner page or see owner navigation (657ms)
  ✓  121 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › collaborator session cannot read either owner page or see owner navigation (1.0s)
  ✓  122 [chromium] › tests/e2e/product-image-identity.spec.ts:22:1 › a mixed-case upload has one stable URL in the editor, product metadata and JSON-LD (1.3s)
  ✓  123 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.8s)
  ✓  124 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › en: follow books-only and matching category links through deactivation and deletion (6.9s)
  ✓  125 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.5s)
  ✓  126 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › es-MX: follow books-only and matching category links through deactivation and deletion (5.8s)
  ✓  127 [chromium] › tests/e2e/checkout-country.spec.ts:24:3 › en: correct an invalid country inline and place exactly one order (3.0s)
  ✓  128 [chromium] › tests/e2e/checkout-country.spec.ts:24:3 › es-MX: correct an invalid country inline and place exactly one order (2.4s)
  ✓  129 [chromium] › tests/e2e/legal-outage.spec.ts:7:1 › cold-start legal settings failure keeps statutory disclosure visible instead of assuming MX is off (1.1s)
  ✓  130 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.5s)
  ✓  131 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (356ms)
  ✓  132 [chromium] › tests/e2e/locale-profiles.spec.ts:312:5 › en prefixed › keeps admin and account authorization on canonical URLs (2.7s)
  ✓  133 [chromium] › tests/e2e/locale-profiles.spec.ts:393:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.2s)
  ✓  134 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (3.5s)
  ✓  135 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (290ms)
  ✓  136 [chromium] › tests/e2e/locale-profiles.spec.ts:312:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (2.5s)
  ✓  137 [chromium] › tests/e2e/locale-profiles.spec.ts:393:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓  138 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › en contact: reading privacy is not consent; server rejects a missing checkbox (2.8s)
  ✓  139 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › en newsletter: reading privacy is not consent; server rejects a missing checkbox (2.2s)
  ✓  140 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › es-MX contact: reading privacy is not consent; server rejects a missing checkbox (2.2s)
  ✓  141 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › es-MX newsletter: reading privacy is not consent; server rejects a missing checkbox (2.1s)
  ✓  142 [chromium] › tests/e2e/product-media.spec.ts:67:3 › 375px: 4:3 product media and unclipped badges with initials and images (2.2s)
  ✓  143 [chromium] › tests/e2e/product-media.spec.ts:67:3 › 1440px: 4:3 product media and unclipped badges with initials and images (2.2s)

  3 skipped
  140 passed (3.8m)
    End-to-End Browser Journeys passed
--> Running Gate 6b: Themed Override E2E...

> commerce-starter@0.1.0 test:e2e:theme:screens
> bash scripts/theming/e2e-packs.sh

--> themed E2E: THEME_PACKS=atelier-sample

Running 8 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.7s)
  ✓  2 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › en: follow books-only and matching category links through deactivation and deletion (6.1s)
  ✓  3 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.3s)
  ✓  4 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › es-MX: follow books-only and matching category links through deactivation and deletion (4.9s)
  ✓  5 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (2.0s)
  ✓  6 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override (360ms)
  -  7 [chromium] › tests/e2e/theme-override.spec.ts:207:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -  8 [chromium] › tests/e2e/theme-override.spec.ts:232:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back

  2 skipped
  6 passed (20.7s)
--> themed E2E: THEME_PACKS=editorial-reference

Running 8 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.9s)
  ✓  2 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › en: follow books-only and matching category links through deactivation and deletion (6.6s)
  ✓  3 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.5s)
  ✓  4 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › es-MX: follow books-only and matching category links through deactivation and deletion (5.9s)
  ✓  5 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (1.6s)
  -  6 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  ✓  7 [chromium] › tests/e2e/theme-override.spec.ts:207:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window (679ms)
  ✓  8 [chromium] › tests/e2e/theme-override.spec.ts:232:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back (528ms)

  1 skipped
  7 passed (23.0s)
    Themed Override E2E passed
ALL 9 VERIFICATION STAGES PASSED! Verification written to reports/FINAL_RELEASE_REPORT.md (copied to reports/latest.md)
```

## Appended 2026-12-13T02:41:52.176Z

- **command**: `cat reports/latest.md`
- **exit**: 0

```text
# Milestone Release & Verification Report

Started: 2026-12-13 02:36:04 UTC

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

## Appended 2026-12-13T02:43:53.294Z

- **command**: `git rev-parse HEAD && git status --porcelain && npx vitest run tests/unit/locale-profiles.test.ts tests/integration/locale-payment-urls.test.ts --reporter verbose 2>&1`
- **exit**: 0

```text
7776694a46c82848ecada32c117fd0112d900b61
?? docs/planning/issues/GH-275-shared-storefront.md

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/locale-payment-urls.test.ts > en,es-MX/always, API en: checkout redirects, verification mail and both compliance checks 528ms
 ✓ tests/integration/locale-payment-urls.test.ts > en,es-MX/always, API es-MX: checkout redirects, verification mail and both compliance checks 149ms
 ✓ tests/integration/locale-payment-urls.test.ts > en/always, API es-MX: checkout redirects, verification mail and both compliance checks 121ms
 ✓ tests/integration/locale-payment-urls.test.ts > es-MX/always, API default: checkout redirects, verification mail and both compliance checks 127ms
 ✓ tests/integration/locale-payment-urls.test.ts > en/never, API en: checkout redirects, verification mail and both compliance checks 139ms
 ✓ tests/integration/locale-payment-urls.test.ts > es-MX/never, API es-MX: checkout redirects, verification mail and both compliance checks 110ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "" / "always" 10ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings " " / "never" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en," / "always" 3ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en,en" / "never" 3ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en,es-MX" / "never" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "es-MX,en" / "never" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "es-MX,en" / "always" 7ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "es" / "always" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en,fr" / "always" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en" / "" 3ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en" / "as-needed" 3ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "es-MX" / "false" 2ms
 ✓ tests/unit/locale-profiles.test.ts > defaults to both prefixed locales, English by default, with negotiation 92ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (always) > uses one canonical public path for metadata, pagination, email and API documentation 31ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (always) > rejects disabled paths; ignores conflicting headers and cookies, preserving the exact query 21ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (always) > keeps API, spec, CSP, status, headless and maintenance contracts separate from page prefixes 14ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (never) > uses one canonical public path for metadata, pagination, email and API documentation 9ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (never) > rejects disabled paths; ignores conflicting headers and cookies, preserving the exact query 16ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (never) > keeps API, spec, CSP, status, headless and maintenance contracts separate from page prefixes 15ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (always) > uses one canonical public path for metadata, pagination, email and API documentation 6ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (always) > rejects disabled paths; ignores conflicting headers and cookies, preserving the exact query 16ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (always) > keeps API, spec, CSP, status, headless and maintenance contracts separate from page prefixes 20ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (never) > uses one canonical public path for metadata, pagination, email and API documentation 6ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (never) > rejects disabled paths; ignores conflicting headers and cookies, preserving the exact query 15ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (never) > keeps API, spec, CSP, status, headless and maintenance contracts separate from page prefixes 13ms

 Test Files  2 passed (2)
      Tests  31 passed (31)
   Start at  02:41:59
   Duration  2.94s (transform 525ms, setup 23ms, collect 706ms, tests 1.84s, environment 0ms, prepare 139ms)
```

## Appended 2026-12-13T02:43:53.294Z

- **command**: `git rev-parse HEAD && npm run test:e2e:locales 2>&1`
- **exit**: 0

```text
7776694a46c82848ecada32c117fd0112d900b61

> commerce-starter@0.1.0 test:e2e:locales
> bash scripts/i18n/e2e-profiles.sh


--> Storefront locales: en, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 56ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 952ms
  Running TypeScript ...
  Finished TypeScript in 4.8s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 126ms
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


> commerce-starter@0.1.0 test:e2e
> playwright test tests/e2e/locale-profiles.spec.ts --retries=0


Running 4 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.3s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (549ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:312:5 › en prefixed › keeps admin and account authorization on canonical URLs (2.6s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:393:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.2s)

  4 passed (11.9s)

--> Storefront locales: en, prefix: never

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 55ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 753ms
  Running TypeScript ...
  Finished TypeScript in 4.8s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 148ms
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


> commerce-starter@0.1.0 test:e2e
> playwright test tests/e2e/locale-profiles.spec.ts --retries=0


Running 4 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › en omitted › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.2s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › en omitted › serves canonical pages, preserves legacy queries and rejects disabled paths (595ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:312:5 › en omitted › keeps admin and account authorization on canonical URLs (2.5s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:393:5 › en omitted › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)

  4 passed (11.8s)

--> Storefront locales: es-MX, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 45ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 668ms
  Running TypeScript ...
  Finished TypeScript in 4.6s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 121ms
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


> commerce-starter@0.1.0 test:e2e
> playwright test tests/e2e/locale-profiles.spec.ts --retries=0


Running 4 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.4s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (630ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:312:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (2.9s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:393:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)

  4 passed (12.5s)

--> Storefront locales: es-MX, prefix: never

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 56ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 825ms
  Running TypeScript ...
  Finished TypeScript in 5.1s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 207ms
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


> commerce-starter@0.1.0 test:e2e
> playwright test tests/e2e/locale-profiles.spec.ts --retries=0


Running 4 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › es-MX omitted › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.5s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › es-MX omitted › serves canonical pages, preserves legacy queries and rejects disabled paths (583ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:312:5 › es-MX omitted › keeps admin and account authorization on canonical URLs (2.9s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:393:5 › es-MX omitted › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)

  4 passed (12.4s)

--> Storefront locales: en,es-MX, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 79ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 833ms
  Running TypeScript ...
  Finished TypeScript in 5.1s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 153ms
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


> commerce-starter@0.1.0 test:e2e
> playwright test tests/e2e/locale-profiles.spec.ts --retries=0


Running 8 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.6s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (374ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:312:5 › en prefixed › keeps admin and account authorization on canonical URLs (2.6s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:393:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.2s)
  ✓  5 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (3.6s)
  ✓  6 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (268ms)
  ✓  7 [chromium] › tests/e2e/locale-profiles.spec.ts:312:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (2.5s)
  ✓  8 [chromium] › tests/e2e/locale-profiles.spec.ts:393:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)

  8 passed (19.8s)
```

## Appended 2026-12-13T03:18:20.789Z

- **command**: `git rev-parse HEAD && git status --porcelain && npm run verify 2>&1`
- **exit**: 0

```text
3b76f8f4d043d63342914b4a84301c59f40ed687
?? docs/planning/issues/GH-275-shared-storefront.md

> commerce-starter@0.1.0 verify
> bash scripts/verify.sh

Commerce Starter verification — 2026-12-13 03:12:29 UTC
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

[design-system] palette: 18 finding(s)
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

 ✓ tests/unit/iss-156-access-inventory.test.ts (5 tests) 1056ms
   ✓ ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class  1028ms
 ✓ tests/unit/register-role-guard.test.ts (9 tests) 573ms
   ✓ registerUser role guard > exposes an explicit allowlist that excludes owner and collaborator  478ms
 ✓ tests/unit/locale-profiles.test.ts (25 tests) 339ms
 ✓ tests/unit/verify.test.ts (14 tests) 353ms
 ✓ tests/unit/design-tokens.test.ts (276 tests) 261ms
 ✓ tests/unit/deliverable-download-boundaries.test.ts (4 tests) 204ms
 ✓ tests/unit/other-boundary-security.test.ts (4 tests) 205ms
 ✓ tests/unit/storefront-smoke.test.ts (23 tests) 95ms
stderr | tests/unit/admin-list-pagination.test.tsx > admin list routes execute SQL windows (real Drizzle query builder) > sessions requests 25 rows + lookahead, with offset and deterministic order
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/unit/admin-list-pagination.test.tsx (48 tests) 95ms
 ✓ tests/unit/settings-audit.test.ts (9 tests) 92ms
 ✓ tests/unit/surfaces/admin-contract.test.tsx (65 tests) 77ms
 ✓ tests/unit/email.test.ts (6 tests) 79ms
 ✓ tests/unit/email-scope-guards.test.ts (6 tests) 65ms
 ✓ tests/unit/i18n.test.ts (4 tests) 42ms
 ✓ tests/unit/legal-compliance.test.tsx (30 tests) 37ms
 ✓ tests/unit/llm-config.test.ts (22 tests) 31ms
 ✓ tests/unit/catalog-import-parser.test.ts (14 tests) 43ms
 ✓ tests/unit/role-source-static.test.ts (6 tests) 41ms
 ✓ tests/unit/component-catalog.test.ts (9 tests) 35ms
 ✓ tests/unit/surfaces/palette-gate.test.ts (18 tests) 34ms
 ✓ tests/unit/newsletter-welcome-fail-closed.test.ts (4 tests) 30ms
 ✓ tests/unit/settings-registry.test.ts (16 tests) 24ms
 ✓ tests/unit/empty-states/states.test.tsx (40 tests) 28ms
 ✓ tests/unit/platform-status.test.ts (11 tests) 23ms
 ✓ tests/unit/storefront-slot-usage.test.ts (14 tests) 23ms
 ✓ tests/unit/components/form-controls.test.tsx (52 tests) 23ms
 ✓ tests/unit/product-create-action.test.ts (16 tests) 11ms
 ✓ tests/unit/availability-time.test.ts (15 tests) 18ms
 ✓ tests/unit/surfaces/admin-nav.test.tsx (7 tests) 13ms
 ✓ tests/unit/empty-states/image-upload.test.ts (33 tests) 13ms
 ✓ tests/unit/push-env.test.ts (42 tests) 20ms
 ✓ tests/unit/compliance-readiness.test.ts (25 tests) 14ms
 ✓ tests/unit/compliance-rendering.test.tsx (5 tests) 11ms
 ✓ tests/unit/release-audit-checks.test.ts (38 tests) 14ms
 ✓ tests/unit/components/display.test.tsx (43 tests) 15ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx (5 tests) 20ms
 ✓ tests/unit/commerce-screen-defaults.test.tsx (19 tests) 9ms
stderr | tests/unit/components/button.test.tsx > Button > forwards rest props and refs to the native button
A button can only specify a formAction along with type="submit" or no type.

 ✓ tests/unit/components/button.test.tsx (33 tests) 13ms
 ✓ tests/unit/components/atom-contract.test.ts (16 tests) 13ms
 ✓ tests/unit/headless-cors.test.ts (9 tests) 9ms
 ✓ tests/unit/deploy-vercel.test.ts (26 tests) 13ms
 ✓ tests/unit/legal-review.test.tsx (9 tests) 10ms
 ✓ tests/unit/ready-llm-config.test.ts (5 tests) 11ms
{"level":"warn","time":"2026-12-13T03:12:50.379Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"LLM endpoint returned HTTP 500"}
{"level":"warn","time":"2026-12-13T03:12:50.381Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T03:12:50.381Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T03:12:50.382Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider refused: cleartext_credential"}
{"level":"warn","time":"2026-12-13T03:12:50.386Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/unit/ai-deliverables-adapter-costs.test.ts (9 tests) 15ms
 ✓ tests/unit/csp-middleware.test.ts (9 tests) 8ms
 ✓ tests/unit/pdp-split.test.tsx (5 tests) 10ms
 ✓ tests/unit/booking-action-error-security.test.ts (1 test) 7ms
 ✓ tests/unit/deploy-iss159.test.ts (22 tests) 8ms
 ✓ tests/unit/components/structure.test.tsx (19 tests) 8ms
 ✓ tests/unit/ai-deliverables-handler.test.ts (4 tests) 48ms
 ✓ tests/unit/storage-presign.test.ts (3 tests) 12ms
 ✓ tests/unit/ai-deliverables.test.ts (3 tests) 8ms
 ✓ tests/unit/payments-outbound.test.ts (19 tests) 7ms
 ✓ tests/unit/compliance-registry.test.ts (14 tests) 8ms
 ✓ tests/unit/contact-newsletter-actions.test.ts (5 tests) 7ms
 ✓ tests/unit/theme-activation.test.ts (9 tests) 7ms
 ✓ tests/unit/backup-security.test.ts (5 tests) 8ms
 ✓ tests/unit/order-proof-env-guard.test.ts (6 tests) 1ms
 ✓ tests/unit/checkout-country.test.ts (30 tests) 6ms
 ✓ tests/unit/product-create-page.test.ts (2 tests) 7ms
 ✓ tests/unit/contact-inbox.test.ts (11 tests) 2ms
 ✓ tests/unit/rls-migration-safety.test.ts (8 tests) 6ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts (9 tests) 6ms
 ✓ tests/unit/marketing-prompts.test.ts (10 tests) 6ms
 ✓ tests/unit/rejection-limiter.test.ts (3 tests) 5ms
 ✓ tests/unit/theming.test.ts (4 tests) 5ms
 ✓ tests/unit/incident-drill.test.ts (14 tests) 3ms
 ✓ tests/unit/evidence-hygiene.test.ts (11 tests) 5ms
 ✓ tests/unit/email-provider.test.ts (22 tests) 5ms
 ✓ tests/unit/unsubscribe-token.test.ts (19 tests) 5ms
 ✓ tests/unit/seo.test.ts (18 tests) 6ms
 ✓ tests/unit/pg-error-unwrap.test.ts (7 tests) 4ms
 ✓ tests/unit/openapi-spec.test.ts (11 tests) 4ms
 ✓ tests/unit/catalog-browse-filters.test.ts (23 tests) 4ms
 ✓ tests/unit/newsletter-csv.test.ts (9 tests) 3ms
 ✓ tests/unit/local-provider.test.ts (53 tests) 4ms
 ✓ tests/unit/no-pii-logs.test.ts (7 tests) 4ms
 ✓ tests/unit/order-proof.test.ts (12 tests) 3ms
 ✓ tests/unit/zod4-compat.test.ts (4 tests) 5ms
 ✓ tests/unit/ai-deliverables-cost-controls.test.ts (23 tests) 4ms
 ✓ tests/unit/compliance-source-static.test.ts (9 tests) 4ms
 ✓ tests/unit/catalog-import-object-key.test.ts (5 tests) 3ms
 ✓ tests/unit/logger.test.ts (3 tests) 3ms
 ✓ tests/unit/deploy-preflight.test.ts (18 tests) 5ms
 ✓ tests/unit/deploy-rollback-policy.test.ts (12 tests) 5ms
 ✓ tests/unit/product-customizations.test.ts (10 tests) 3ms
 ✓ tests/unit/settings-values.test.ts (13 tests) 6ms
 ✓ tests/unit/migration-safety.test.ts (15 tests) 3ms
 ✓ tests/unit/payments.test.ts (9 tests) 3ms
 ✓ tests/unit/env-template-docs.test.ts (12 tests) 2ms
 ✓ tests/unit/privacy-export.test.ts (4 tests) 2ms
 ✓ tests/unit/session-token.test.ts (10 tests) 2ms
 ✓ tests/unit/rate-limit-buckets.test.ts (11 tests) 2ms
 ✓ tests/unit/api-error-security.test.ts (6 tests) 2ms
 ✓ tests/unit/email-transport.test.ts (10 tests) 2ms
 ✓ tests/unit/smoke.test.ts (17 tests) 2ms
 ✓ tests/unit/theme-pack.test.ts (3 tests) 2ms
 ✓ tests/unit/csp.test.ts (8 tests) 2ms
 ✓ tests/unit/db-urls.test.ts (8 tests) 1ms
 ✓ tests/unit/components/cn.test.ts (8 tests) 2ms
 ✓ tests/unit/design-system-gate.test.ts (6 tests) 2ms
 ✓ tests/unit/totp.test.ts (4 tests) 2ms
 ✓ tests/unit/contact-reconcile-args.test.ts (8 tests) 2ms
 ✓ tests/unit/checkout-navigation.test.ts (8 tests) 1ms
 ✓ tests/unit/worker-route.test.ts (3 tests) 2ms
 ✓ tests/unit/production-guard.test.ts (7 tests) 2ms
 ✓ tests/unit/migrate-contract-guard.test.ts (3 tests) 2ms
 ✓ tests/unit/availability-windows.test.ts (10 tests) 2ms
 ✓ tests/unit/pricing.test.ts (7 tests) 2ms
 ✓ tests/unit/privacy-response-templates.test.ts (3 tests) 1ms
 ✓ tests/unit/owner-claim.test.ts (6 tests) 2ms
 ✓ tests/unit/order-authorization.test.ts (14 tests) 2ms
 ✓ tests/unit/i18n-scanner.test.ts (6 tests) 2ms
 ✓ tests/unit/screen-props.test.ts (4 tests) 1ms
 ✓ tests/unit/catalog-import-token.test.ts (3 tests) 1ms
 ✓ tests/unit/deploy-ci-assert.test.ts (6 tests) 1ms
 ✓ tests/unit/migration-phase.test.ts (5 tests) 1ms
 ✓ tests/unit/setup-wizard.test.ts (7 tests) 1ms
 ✓ tests/unit/session-revocation-form.test.tsx (1 test) 1ms
 ✓ tests/unit/permissions.test.ts (5 tests) 1ms
 ✓ tests/unit/csp-report.test.ts (4 tests) 2ms
 ✓ tests/unit/direct-database-url.test.ts (4 tests) 1ms
 ✓ tests/unit/deliverable-authorization.test.ts (4 tests) 1ms
 ✓ tests/unit/owner-governance.test.ts (7 tests) 1ms
 ✓ tests/unit/jitsi.test.ts (3 tests) 1ms
 ✓ tests/unit/e2e-db-target.test.ts (6 tests) 1ms
 ✓ tests/unit/contact-delivery-freeze.test.ts (5 tests) 1ms
 ✓ tests/unit/privacy-deletion.test.ts (5 tests) 1ms
 ✓ tests/unit/checkout-identity-source.test.ts (6 tests) 1ms
 ✓ tests/unit/db-url-usage.test.ts (8 tests) 1ms
 ✓ tests/unit/privacy-business-days.test.ts (5 tests) 3ms
 ✓ tests/unit/deploy-state.test.ts (4 tests) 1ms
 ✓ tests/unit/deploy-evidence.test.ts (4 tests) 1ms
 ✓ tests/unit/settings-form-labels.test.tsx (5 tests) 1ms
 ✓ tests/unit/surfaces/setup-nav-badge.test.ts (5 tests) 1ms
 ✓ tests/unit/booking-0021-cutover.test.ts (2 tests) 1ms
 ✓ tests/unit/status-database-free-path.test.ts (4 tests) 1ms
 ✓ tests/unit/booking-slots.test.ts (2 tests) 1ms
 ✓ tests/unit/screen-registry.test.ts (4 tests) 1ms
 ✓ tests/unit/store-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-requests.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-retention-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-migration-phase.test.ts (1 test) 1ms
 ✓ tests/unit/booking-errors.test.ts (3 tests) 1ms
 ✓ tests/unit/n1-contract-check.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-state-machine.test.ts (3 tests) 1ms
 ✓ tests/unit/db-client-options.test.ts (3 tests) 1ms
 ✓ tests/unit/postgres-js-url.test.ts (3 tests) 1ms
 ✓ tests/unit/legal-disclaimer.test.ts (3 tests) 1ms
 ✓ tests/unit/pagination-policy.test.ts (2 tests) 0ms
 ✓ tests/unit/privacy-rectification.test.ts (2 tests) 0ms
 ✓ tests/unit/drill-cli.test.ts (2 tests) 0ms
 ✓ tests/unit/booking-preference.test.ts (2 tests) 1ms
 ✓ tests/unit/storage.test.ts (1 test) 0ms
 ✓ tests/unit/jobs.test.ts (1 test) 0ms

 Test Files  155 passed (155)
      Tests  1955 passed (1955)
   Start at  03:12:42
   Duration  10.66s (transform 2.54s, setup 157ms, collect 4.53s, tests 4.52s, environment 4ms, prepare 232ms)

    Unit Tests passed
--> Running Gate 4: Integration Tests...

> commerce-starter@0.1.0 test:integration
> vitest run tests/integration


 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/legal-release.test.ts (7 tests) 8064ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > exits zero for demo drafts and one for the same live fixture, with a report  828ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > blocks missing MX fields, placeholders and unreviewed publications, then passes complete reviewed live data  950ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > returns BLOCK for unreachable DB or missing settings instead of inventing demo mode  751ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > release-audit writes the legal BLOCK section and exits nonzero; existing gates still execute  5407ms
{"level":"warn","time":"2026-12-13T03:13:04.203Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T03:13:04.535Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T03:13:05.497Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
 ✓ tests/integration/legal-bootstrap.test.ts (4 tests) 2722ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > blocks the pending audit contract while recording the legal bootstrap deferral  852ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > makes the mandatory post-migration gate decisive: missing settings BLOCK, seeded demo WARN, live drafts BLOCK, reviewed live PASS  1540ms
 ✓ tests/integration/release-audit.test.ts (4 tests) 1514ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > env-contract exits 0 on a valid production env and 1 on a missing BLOCK var  459ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > security-smoke exits 1 on a seeded secret log and 0 on a clean tree  382ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > migration-safety fixture exits 1 without an allow-destructive comment and 0 with it  330ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > verification-debt exits 1 with an open row and 0 when empty  340ms
 ✓ tests/integration/locale-payment-urls.test.ts (6 tests) 1424ms
   ✓ en,es-MX/always, API en: checkout redirects, verification mail and both compliance checks  410ms
 ✓ tests/integration/booking-engine.test.ts (7 tests) 235ms
 ✓ tests/integration/headless-api.test.ts (12 tests) 1071ms
 ✓ tests/integration/fresh-database.test.ts (4 tests) 1024ms
   ✓ fresh-database detection (release bootstrap) > accepts a pending contract migration in preflight only before the first migration  843ms
 ✓ tests/integration/product-image-contract.test.ts (14 tests) 949ms
 ✓ tests/integration/catalog-storefront.test.ts (26 tests) 806ms
 ✓ tests/integration/checkout-consent.test.ts (22 tests) 827ms
stderr | tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > session browse moves from first 25 to remaining records
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/integration/admin-list-pagination.test.tsx (17 tests) 657ms
 ✓ tests/integration/settings-configuration.test.ts (31 tests) 555ms
 ✓ tests/integration/catalog-import-upload.test.ts (7 tests) 514ms
 ✓ tests/integration/catalog-titles.test.ts (6 tests) 406ms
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

 ✓ tests/integration/contact-inbox.test.ts (19 tests) 405ms
 ✓ tests/integration/rls-policy-enforcement.test.ts (44 tests) 455ms
 ✓ tests/integration/legal-documents.test.ts (8 tests) 399ms
   ✓ Integration: legal documents (LEG-AC-01/07/08/09) > falls back on a real unavailable database without presenting it as release-ready  316ms
 ✓ tests/integration/session-revocation-race.test.ts (7 tests) 387ms
 ✓ tests/integration/auth-mfa.test.ts (5 tests) 428ms
 ✓ tests/integration/session-revocation.test.ts (9 tests) 449ms
 ✓ tests/integration/rls-context.test.ts (7 tests) 406ms
 ✓ tests/integration/seeded-users.test.ts (5 tests) 330ms
 ✓ tests/integration/rls-context-bridge.test.ts (4 tests) 339ms
 ✓ tests/integration/audit-immutability.test.ts (4 tests) 349ms
 ✓ tests/integration/database-runtime-check.test.ts (2 tests) 325ms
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

 ✓ tests/integration/booking-email.test.ts (6 tests) 276ms
 ✓ tests/integration/legal-admin.test.ts (9 tests) 168ms
 ✓ tests/integration/account-deletion.test.ts (7 tests) 235ms
 ✓ tests/integration/catalog-import.test.ts (16 tests) 259ms
 ✓ tests/integration/auth.test.ts (5 tests) 235ms
 ✓ tests/integration/contact-helpdesk.test.ts (7 tests) 159ms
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

 ✓ tests/integration/catalog.test.ts (6 tests) 188ms
 ✓ tests/integration/auth-session.test.ts (3 tests) 181ms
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

 ✓ tests/integration/inventory-stock-safety.test.ts (1 test) 161ms
 ✓ tests/integration/newsletter-lifecycle.test.ts (16 tests) 155ms
 ✓ tests/integration/privacy-retention.test.ts (4 tests) 100ms
 ✓ tests/integration/product-customizations.test.ts (5 tests) 62ms
{"level":"warn","time":"2026-12-13T03:13:24.837Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-BUDGET-1797131604788-1266e1-1797131604788-1266e1","reason":"order_budget","limit":1,"used":0,"requested":281,"dailyTokensUsed":"[redacted]"}
{"level":"warn","time":"2026-12-13T03:13:24.844Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-ORDER_CAP-1797131604788-1266e1-1797131604788-1266e1","reason":"order_budget","limit":8000,"used":8000,"requested":2271,"dailyTokensUsed":"[redacted]"}
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts (6 tests) 82ms
 ✓ tests/integration/payments-checkout.test.ts (2 tests) 64ms
 ✓ tests/integration/admin-actions.test.ts (24 tests) 95ms
 ✓ tests/integration/rls-defense-prototype.test.ts (3 tests) 79ms
 ✓ tests/integration/newsletter.test.ts (8 tests) 76ms
 ✓ tests/integration/cart.test.ts (2 tests) 77ms
 ✓ tests/integration/session-signing.test.ts (6 tests) 71ms
 ✓ tests/integration/payments.test.ts (2 tests) 64ms
 ✓ tests/integration/booking-preference.test.ts (4 tests) 71ms
{"level":"warn","time":"2026-12-13T03:13:25.766Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
{"level":"warn","time":"2026-12-13T03:13:25.779Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/worker-route.test.ts (1 test) 46ms
 ✓ tests/integration/admin-rbac.test.ts (1 test) 48ms
 ✓ tests/integration/privacy-rectification.test.ts (6 tests) 52ms
 ✓ tests/integration/webhooks.test.ts (2 tests) 46ms
 ✓ tests/integration/dashboard-sprint0.test.ts (8 tests) 43ms
 ✓ tests/integration/privacy-requests.test.ts (7 tests) 40ms
 ✓ tests/integration/conekta-webhook-secret.test.ts (2 tests) 56ms
 ✓ tests/integration/owner-governance.test.ts (6 tests) 37ms
 ✓ tests/integration/email-verification.test.ts (7 tests) 35ms
 ✓ tests/integration/account-export.test.ts (4 tests) 35ms
{"level":"warn","time":"2026-12-13T03:13:26.495Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/ai-deliverables.test.ts (1 test) 37ms
 ✓ tests/integration/deliverables.test.ts (1 test) 38ms
 ✓ tests/integration/contact-rate-limit.test.ts (9 tests) 29ms
 ✓ tests/integration/checkout.test.ts (1 test) 28ms
 ✓ tests/integration/storage.test.ts (2 tests) 30ms
 ✓ tests/integration/booking-reminders.test.ts (1 test) 25ms
 ✓ tests/integration/collaborators.test.ts (2 tests) 23ms
 ✓ tests/integration/deliverable-download-security.test.ts (3 tests) 39ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx (36 tests) 17ms
 ✓ tests/integration/inventory.test.ts (3 tests) 18ms
 ✓ tests/integration/owner-bootstrap.test.ts (5 tests) 21ms
 ✓ tests/integration/maintenance-mode.test.ts (8 tests) 13ms
 ✓ tests/integration/jobs.test.ts (2 tests) 15ms
 ✓ tests/integration/email.test.ts (1 test) 10ms
 ✓ tests/integration/checkout-identity.test.ts (3 tests) 10ms
 ✓ tests/integration/post-payment-jobs.test.ts (1 test) 9ms
 ✓ tests/integration/booking-expiry.test.ts (1 test) 6ms
 ✓ tests/integration/db.test.ts (4 tests) 5ms
 ✓ tests/integration/admin-product.test.ts (1 test) 4ms

 Test Files  75 passed (75)
      Tests  552 passed (552)
   Start at  03:12:53
   Duration  33.45s (transform 2.16s, setup 113ms, collect 3.74s, tests 28.71s, environment 2ms, prepare 142ms)

    Integration Tests passed
--> Running Gate 5: Next.js App Router Build...

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 54ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 898ms
  Running TypeScript ...
  Finished TypeScript in 5.4s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 123ms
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

Running 145 tests using 1 worker

  ✓    1 [chromium] › tests/e2e/admin-arco.spec.ts:72:1 › records a rectification request and corrects an open order (2.3s)
  ✓    2 [chromium] › tests/e2e/admin-booking-preference.spec.ts:61:3 › per-user booking preference (ISS-216) › collaborator off hides My Sessions/My Calendar and the dashboard cards (3.0s)
  ✓    3 [chromium] › tests/e2e/admin-booking-preference.spec.ts:90:3 › per-user booking preference (ISS-216) › admin off hides only the personal surfaces, not admin Sessions or KPIs (2.1s)
  ✓    4 [chromium] › tests/e2e/admin-configuration.spec.ts:20:3 › Admin configuration E2E (ISS-182) › renders the three tiers and shows where each value comes from (1.1s)
  ✓    5 [chromium] › tests/e2e/admin-configuration.spec.ts:44:3 › Admin configuration E2E (ISS-182) › saves a budget change and applies it on the next request (2.3s)
  ✓    6 [chromium] › tests/e2e/admin-configuration.spec.ts:75:3 › Admin configuration E2E (ISS-182) › the module switch follows the stored value, not the environment (2.2s)
  ✓    7 [chromium] › tests/e2e/admin-configuration.spec.ts:111:3 › Admin configuration E2E (ISS-182) › rejects an out-of-range value and does not persist it (1.1s)
  ✓    8 [chromium] › tests/e2e/admin-configuration.spec.ts:123:3 › Admin configuration E2E (ISS-182) › the setup wizard surfaces the seeded configuration for review (1.4s)
  ✓    9 [chromium] › tests/e2e/admin-inventory.spec.ts:4:3 › Admin Backoffice Inventory Adjustment E2E › authenticates as admin, navigates to inventory, and updates stock level (966ms)
  ✓   10 [chromium] › tests/e2e/admin-list-pagination.spec.ts:51:1 › products and orders page real filtered rows; a changed filter resets the page (3.0s)
  ✓   11 [chromium] › tests/e2e/admin-list-pagination.spec.ts:84:1 › pending list query streams the loading contract on page/filter navigation (2.1s)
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
  ✓   12 [chromium] › tests/e2e/admin-list-pagination.spec.ts:120:1 › query failure renders a recoverable list error, not empty or SQL details (1.7s)
  ✓   13 [chromium] › tests/e2e/admin-ops.spec.ts:21:3 › Admin ops screens E2E (ISS-117 P2/P3) › admin sees sessions, customers, jobs, deliverables, newsletter (3.1s)
  ✓   14 [chromium] › tests/e2e/admin-ops.spec.ts:74:3 › Admin ops screens E2E (ISS-117 P2/P3) › the LLM costs page redirects anonymous visitors to login (330ms)
  ✓   15 [chromium] › tests/e2e/admin-ops.spec.ts:79:3 › Admin ops screens E2E (ISS-117 P2/P3) › collaborators are denied every ops screen (2.4s)
  ✓   16 [chromium] › tests/e2e/admin-order-detail.spec.ts:63:3 › Admin order detail E2E › finds, views, fulfills, and cancels an order (1.5s)
  ✓   17 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:21:3 › admin product import storage fallback (GH-213b) › falls back to multipart when storage returns 503 for <= 4 MB files (2.1s)
  ✓   18 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:75:3 › admin product import storage fallback (GH-213b) › refuses multipart fallback and shows storage error for > 4 MB files (2.6s)
  ✓   19 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:122:3 › admin product import storage fallback (GH-213b) › falls back to multipart when object preview returns 503 for <= 4 MB files (2.1s)
  ✓   20 [chromium] › tests/e2e/admin-product-import.spec.ts:21:3 › admin product import (ISS-213) › previews and imports a CSV catalog (2.0s)
  ✓   21 [chromium] › tests/e2e/admin-product-import.spec.ts:93:3 › admin product import (ISS-213) › requires confirmation before deactivating an omitted variant (2.5s)
  ✓   22 [chromium] › tests/e2e/admin-product-prompts.spec.ts:17:3 › Admin product edit — Prompts tab E2E › renders 5 drafts and supports copy + download (1.5s)
  ✓   23 [chromium] › tests/e2e/admin-product-prompts.spec.ts:66:3 › Admin product edit — Prompts tab E2E › denies collaborators the product edit screens (828ms)
  ✓   24 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:23:3 › sessions filter follows the URL › clearing the filter also clears the select (1.5s)
  ✓   25 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:37:3 › sessions filter follows the URL › submitting after a clear does not resurrect the old filter (1.9s)
  ✓   26 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:28:3 › admin setup reminder (ISS-216) › the owner sees a labelled setup badge, not a bare dot (715ms)
  ✓   27 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:40:3 › admin setup reminder (ISS-216) › the setup badge never claims completion when setup is unfinished (754ms)
  ✓   28 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:47:3 › admin setup reminder (ISS-216) › keeps the original data-incomplete marker on the setup link (644ms)
  ✓   29 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:54:3 › admin setup reminder (ISS-216) › the setup link still navigates and stays owner-only (1.4s)
  ✓   30 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:62:3 › admin setup reminder (ISS-216) › a non-owner never sees the setup entry at all (1.3s)
  ✓   31 [chromium] › tests/e2e/admin-sidebar.spec.ts:27:3 › admin sidebar hierarchy (ISS-215) › admin sees the ordered groups and a live active state (1.6s)
  ✓   32 [chromium] › tests/e2e/admin-sidebar.spec.ts:53:3 › admin sidebar hierarchy (ISS-215) › active state follows client-side navigation (1.2s)
  ✓   33 [chromium] › tests/e2e/admin-sidebar.spec.ts:62:3 › admin sidebar hierarchy (ISS-215) › operations is collapsed unless one of its children is active (1.3s)
  ✓   34 [chromium] › tests/e2e/admin-sidebar.spec.ts:72:3 › admin sidebar hierarchy (ISS-215) › collaborator sees only overview, sales, and account (1.0s)
  ✓   35 [chromium] › tests/e2e/admin-sidebar.spec.ts:84:3 › admin sidebar hierarchy (ISS-215) › owner sees the owner secondary group and the admin groups (1.1s)
  ✓   36 [chromium] › tests/e2e/admin-sidebar.spec.ts:93:3 › admin sidebar hierarchy (ISS-215) › mobile rail keeps the same groups and test ids (909ms)
  ✓   37 [chromium] › tests/e2e/admin.spec.ts:5:3 › Admin Backoffice E2E › allows admin to log in and view inventory dashboard (750ms)
  ✓   38 [chromium] › tests/e2e/admin.spec.ts:17:3 › Admin Backoffice E2E › density control applies compact mode and persists it across reloads (1.2s)
  ✓   39 [chromium] › tests/e2e/auth.spec.ts:4:3 › Authentication E2E › allows customer to log in and redirects appropriately (627ms)
  ✓   40 [chromium] › tests/e2e/auth.spec.ts:16:3 › Authentication E2E › rejects unauthorized access to admin dashboard (381ms)
  ✓   41 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › minimal-mono light: interactive Card text and focus contrast on default and inverse surfaces (1.6s)
  ✓   42 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › minimal-mono dark: interactive Card text and focus contrast on default and inverse surfaces (1.6s)
  ✓   43 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › warm-editorial light: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   44 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › warm-editorial dark: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   45 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › cyber-modern light: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   46 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › cyber-modern dark: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   47 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › atelier-sample light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   48 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › atelier-sample dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   49 [chromium] › tests/e2e/catalog-pagination.spec.ts:81:3 › Catalog pagination (ISS-190) › splits the result set into 24 + 6 with no overlap (706ms)
  ✓   50 [chromium] › tests/e2e/catalog-pagination.spec.ts:111:3 › Catalog pagination (ISS-190) › preserves the search and sort when paging (648ms)
  ✓   51 [chromium] › tests/e2e/catalog-pagination.spec.ts:135:3 › Catalog pagination (ISS-190) › applying a filter resets to page 1 (1.1s)
  ✓   52 [chromium] › tests/e2e/catalog-pagination.spec.ts:150:3 › Catalog pagination (ISS-190) › shows an honest out-of-range state instead of a fake empty catalog (718ms)
  ✓   53 [chromium] › tests/e2e/catalog-pagination.spec.ts:168:3 › Catalog pagination (ISS-190) › normalizes an invalid page value to page 1 (515ms)
  ✓   54 [chromium] › tests/e2e/catalog-pagination.spec.ts:176:3 › Catalog pagination (ISS-190) › keeps the two empty states distinct (376ms)
  ✓   55 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:24:3 › Catalog sale pricing & attribute facets (ISS-113) › shows a sale badge on the discounted seeded product card (487ms)
  ✓   56 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:36:3 › Catalog sale pricing & attribute facets (ISS-113) › shows no sale badge on a product without a compare-at price (393ms)
  ✓   57 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:45:3 › Catalog sale pricing & attribute facets (ISS-113) › filters the catalog by public attribute facets (1.1s)
  ✓   58 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:64:3 › Catalog sale pricing & attribute facets (ISS-113) › PDP renders the sale block and the attributes spec list (628ms)
  ✓   59 [chromium] › tests/e2e/checkout-consent.spec.ts:3:1 › checkout rejects missing consent even after browser validation is bypassed (1.6s)
  ✓   60 [chromium] › tests/e2e/checkout-journey.spec.ts:4:3 › Full Checkout & Order Confirmation E2E › completes end-to-end checkout and lands on order confirmation (1.4s)
  ✓   61 [chromium] › tests/e2e/checkout-payment-states.spec.ts:27:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_failed banner and keeps the form retryable (952ms)
  ✓   62 [chromium] › tests/e2e/checkout-payment-states.spec.ts:41:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner (802ms)
  ✓   63 [chromium] › tests/e2e/checkout-payment-states.spec.ts:51:3 › Checkout payment states (ISS-105 client half) › ignores payment params outside the allowlist (706ms)
  ✓   64 [chromium] › tests/e2e/checkout-payment-states.spec.ts:57:3 › Checkout payment states (ISS-105 client half) › unconfigured checkout lands on confirmation with the not-configured notice (1.3s)
  ✓   65 [chromium] › tests/e2e/contact-admin.spec.ts:16:3 › Contact inbox (ISS-167) › submitting the contact form persists the enquiry and it reaches the admin inbox (2.4s)
  ✓   66 [chromium] › tests/e2e/contact-admin.spec.ts:74:3 › Contact inbox (ISS-167) › admin can note, reply, assign, tag, filter and export (5.6s)
  ✓   67 [chromium] › tests/e2e/contact-admin.spec.ts:165:3 › Contact inbox (ISS-167) › honeypot submissions are dropped silently and never stored (1.5s)
  ✓   68 [chromium] › tests/e2e/iss-202-forms.spec.ts:17:1 › registration retains required fields and password validation (437ms)
  ✓   69 [chromium] › tests/e2e/iss-202-forms.spec.ts:29:1 › setup remains owner-only and renders its disclaimer (1.6s)
  ✓   70 [chromium] › tests/e2e/iss-202-forms.spec.ts:41:1 › admin creates a product with extended fields (1.4s)
  ✓   71 [chromium] › tests/e2e/iss-202-forms.spec.ts:85:1 › admin create and edit reject blank titles and store trimmed Unicode (8.0s)
  ✓   72 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six en documents with explicit draft status and footer links (1.7s)
  ✓   73 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six es-MX documents with explicit draft status and footer links (1.7s)
  ✓   74 [chromium] › tests/e2e/legal-pages.spec.ts:42:3 › Public legal documents (LEG-AC-02–05/11) › preserves cookie preferences after moving the document to server rendering (496ms)
  ✓   75 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:29:3 › Newsletter unsubscribe (ISS-127) › GET shows a masked confirmation without mutating; POST is idempotent (1.2s)
  ✓   76 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:80:3 › Newsletter unsubscribe (ISS-127) › reports an address that was never subscribed as nothing to do (544ms)
  ✓   77 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:91:3 › Newsletter unsubscribe (ISS-127) › rejects a tampered token with its own explanation (492ms)
  ✓   78 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:103:3 › Newsletter unsubscribe (ISS-127) › explains an expired link instead of failing silently (334ms)
  ✓   79 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:119:3 › Newsletter unsubscribe (ISS-127) › is not indexable (104ms)
  ✓   80 [chromium] › tests/e2e/privacy-rights.spec.ts:22:3 › Privacy rights E2E › shows the email and deletion panels (860ms)
  ✓   81 [chromium] › tests/e2e/privacy-rights.spec.ts:28:3 › Privacy rights E2E › requests and cancels account deletion during the grace period (1.2s)
  ✓   82 [chromium] › tests/e2e/product-visibility-no-redeploy.spec.ts:32:3 › Admin-created products are visible without a redeploy › a product created in the admin appears on home, catalog page 1 and its PDP (2.1s)
  ✓   83 [chromium] › tests/e2e/seo-metadata.spec.ts:10:3 › SEO metadata, sitemap & robots (ISS-114) › serves /sitemap.xml with locale-prefixed product URLs and lastmod (103ms)
  ✓   84 [chromium] › tests/e2e/seo-metadata.spec.ts:25:3 › SEO metadata, sitemap & robots (ISS-114) › serves /robots.txt with the sensitive-route policy and sitemap reference (93ms)
  ✓   85 [chromium] › tests/e2e/seo-metadata.spec.ts:43:3 › SEO metadata, sitemap & robots (ISS-114) › PDP renders Product+Breadcrumb JSON-LD and OG/Twitter/canonical metadata (419ms)
  ✓   86 [chromium] › tests/e2e/seo-metadata.spec.ts:103:3 › SEO metadata, sitemap & robots (ISS-114) › catalog has one heading and ItemList in SSR and the settled DOM (620ms)
  ✓   87 [chromium] › tests/e2e/seo-metadata.spec.ts:119:3 › SEO metadata, sitemap & robots (ISS-114) › newsletter submit shows the success state (783ms)
[WebServer] {"level":"warn","time":"2026-12-13T03:15:40.655Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   88 [chromium] › tests/e2e/status-page.spec.ts:13:3 › Status page (ISS-164) › is public, reachable without a session, and names every component (515ms)
[WebServer] {"level":"warn","time":"2026-12-13T03:15:41.494Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   89 [chromium] › tests/e2e/status-page.spec.ts:33:3 › Status page (ISS-164) › is linked from the footer so it can be found without a URL (524ms)
[WebServer] {"level":"warn","time":"2026-12-13T03:15:41.970Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   90 [chromium] › tests/e2e/status-page.spec.ts:46:3 › Status page (ISS-164) › has a Spanish page and links it from the Spanish footer (661ms)
[WebServer] {"level":"warn","time":"2026-12-13T03:15:42.938Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   91 [chromium] › tests/e2e/status-page.spec.ts:60:3 › Status page (ISS-164) › renders for a signed-in visitor (852ms)
  ✓   92 [chromium] › tests/e2e/storefront.spec.ts:14:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders the localized home title in Spanish (379ms)
  ✓   93 [chromium] › tests/e2e/storefront.spec.ts:19:3 › Storefront Purchasing Journey & Cart Drawer E2E › accepts a custom home title but rejects a layout fallback or missing title (470ms)
  ✓   94 [chromium] › tests/e2e/storefront.spec.ts:37:3 › Storefront Purchasing Journey & Cart Drawer E2E › navigates landing page, views rich PDP, adds to cart (opening drawer), and visits cart (1.1s)
  ✓   95 [chromium] › tests/e2e/storefront.spec.ts:78:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders public institutional & legal pages and submits contact form (2.4s)
  ✓   96 [chromium] › tests/e2e/storefront.spec.ts:122:3 › Storefront Purchasing Journey & Cart Drawer E2E › shows the localized recovery link for an unknown storefront route (577ms)
  ✓   97 [chromium] › tests/e2e/streaming.spec.ts:5:3 › streamed-content assertion readiness › waits for a staged React segment to be removed (150ms)
  ✓   98 [chromium] › tests/e2e/streaming.spec.ts:15:3 › streamed-content assertion readiness › does not hide persistent duplicate headings or JSON-LD (305ms)
  ✓   99 [chromium] › tests/e2e/theme-fallback.spec.ts:4:3 › Theming fallback (no pack active) › renders the default hero, not a slot override (343ms)
[WebServer] {"level":"warn","time":"2026-12-13T03:15:49.950Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓  100 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (1.3s)
  -  101 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  -  102 [chromium] › tests/e2e/theme-override.spec.ts:207:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -  103 [chromium] › tests/e2e/theme-override.spec.ts:232:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back
  ✓  104 [chromium] › tests/e2e/theme-token-contract.spec.ts:46:3 › Generated theme token runtime contract › server cookies switch shell and controls across presets/modes and survive reload without style injection (849ms)
[WebServer] {"level":"warn","time":"2026-12-13T03:15:51.225Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓  105 [chromium] › tests/e2e/theme-token-contract.spec.ts:88:3 › Generated theme token runtime contract › unknown cookies fall back to the configured preset and valid mode defaults (396ms)
  ✓  106 [chromium] › tests/e2e/theme-token-contract.spec.ts:102:3 › Default storefront mode › no cookie ignores the dark OS preference and defaults to light (367ms)
  ✓  107 [chromium] › tests/e2e/theme-token-contract.spec.ts:111:3 › Default storefront mode › an explicit system mode still follows the dark OS preference (386ms)
  ✓  108 [chromium] › tests/e2e/admin-list-recovery.spec.ts:23:1 › missing admin detail records retain HTTP 404 before any fallback streams (2.1s)
  ✓  109 [chromium] › tests/e2e/admin-list-recovery.spec.ts:38:1 › existing detail records still render after the pre-stream lookup (1.5s)
  ✓  110 [chromium] › tests/e2e/admin-list-recovery.spec.ts:73:1 › retry re-runs the real server query and recovers after the database fault clears (944ms)
  ✓  111 [chromium] › tests/e2e/admin-list-recovery.spec.ts:111:1 › capability denials are HTTP redirects before list loading can stream (607ms)
  ✓  112 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:51:1 › two tabs submit only intentional edits and keep both changes on the same tier (2.4s)
  ✓  113 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:83:1 › a stale edit cannot overwrite another tab; reload before explicitly restoring defaults (2.9s)
  ✓  114 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:122:1 › a failed editor read never turns defaults into an editable baseline (956ms)
  ✓  115 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:143:1 › an audit failure rolls back the value, preserves the draft and permits one retry (980ms)
  ✓  116 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:167:1 › a session lost after load cannot save the draft (594ms)
  ✓  117 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:180:1 › a simulated refresh-pending result offers refresh only after a real commit (1.0s)
  ✓  118 [chromium] › tests/e2e/legal-owner.spec.ts:59:1 › owner reviews, edits, withdraws and restores without silently republishing; shared legal DB stays untouched (7.9s)
  ✓  119 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › admin session cannot read either owner page or see owner navigation (785ms)
  ✓  120 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › customer session cannot read either owner page or see owner navigation (659ms)
  ✓  121 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › collaborator session cannot read either owner page or see owner navigation (939ms)
  ✓  122 [chromium] › tests/e2e/product-image-identity.spec.ts:22:1 › a mixed-case upload has one stable URL in the editor, product metadata and JSON-LD (1.2s)
  ✓  123 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.7s)
  ✓  124 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › en: follow books-only and matching category links through deactivation and deletion (6.2s)
  ✓  125 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.4s)
  ✓  126 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.3s)
  ✓  127 [chromium] › tests/e2e/checkout-country.spec.ts:24:3 › en: correct an invalid country inline and place exactly one order (3.1s)
  ✓  128 [chromium] › tests/e2e/checkout-country.spec.ts:24:3 › es-MX: correct an invalid country inline and place exactly one order (2.6s)
  ✓  129 [chromium] › tests/e2e/legal-outage.spec.ts:7:1 › cold-start legal settings failure keeps statutory disclosure visible instead of assuming MX is off (1.1s)
  ✓  130 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.6s)
  ✓  131 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (367ms)
  ✓  132 [chromium] › tests/e2e/locale-profiles.spec.ts:312:5 › en prefixed › keeps admin and account authorization on canonical URLs (2.8s)
  ✓  133 [chromium] › tests/e2e/locale-profiles.spec.ts:393:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.2s)
  ✓  134 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (3.5s)
  ✓  135 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (237ms)
  ✓  136 [chromium] › tests/e2e/locale-profiles.spec.ts:312:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (2.4s)
  ✓  137 [chromium] › tests/e2e/locale-profiles.spec.ts:393:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.0s)
  ✓  138 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › en contact: reading privacy is not consent; server rejects a missing checkbox (2.9s)
  ✓  139 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › en newsletter: reading privacy is not consent; server rejects a missing checkbox (2.2s)
  ✓  140 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › es-MX contact: reading privacy is not consent; server rejects a missing checkbox (2.1s)
  ✓  141 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › es-MX newsletter: reading privacy is not consent; server rejects a missing checkbox (2.2s)
  ✓  142 [chromium] › tests/e2e/product-media.spec.ts:67:3 › 375px: 4:3 product media and unclipped badges with initials and images (2.1s)
  ✓  143 [chromium] › tests/e2e/product-media.spec.ts:67:3 › 1440px: 4:3 product media and unclipped badges with initials and images (2.1s)
  ✓  144 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Release smoke › checks the built page profile, disabled URLs and admin login (971ms)
  ✓  145 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (499ms)

  3 skipped
  142 passed (3.9m)
    End-to-End Browser Journeys passed
--> Running Gate 6b: Themed Override E2E...

> commerce-starter@0.1.0 test:e2e:theme:screens
> bash scripts/theming/e2e-packs.sh

--> themed E2E: THEME_PACKS=atelier-sample

Running 8 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (2.2s)
  ✓  2 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › en: follow books-only and matching category links through deactivation and deletion (6.3s)
  ✓  3 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.6s)
  ✓  4 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › es-MX: follow books-only and matching category links through deactivation and deletion (5.8s)
  ✓  5 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (2.1s)
  ✓  6 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override (408ms)
  -  7 [chromium] › tests/e2e/theme-override.spec.ts:207:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -  8 [chromium] › tests/e2e/theme-override.spec.ts:232:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back

  2 skipped
  6 passed (22.5s)
--> themed E2E: THEME_PACKS=editorial-reference

Running 8 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.6s)
  ✓  2 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › en: follow books-only and matching category links through deactivation and deletion (5.5s)
  ✓  3 [chromium] › tests/e2e/catalog-promotions.spec.ts:69:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.4s)
  ✓  4 [chromium] › tests/e2e/catalog-promotions.spec.ts:118:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.1s)
  ✓  5 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (1.7s)
  -  6 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  ✓  7 [chromium] › tests/e2e/theme-override.spec.ts:207:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window (786ms)
  ✓  8 [chromium] › tests/e2e/theme-override.spec.ts:232:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back (482ms)

  1 skipped
  7 passed (21.9s)
    Themed Override E2E passed
ALL 9 VERIFICATION STAGES PASSED! Verification written to reports/FINAL_RELEASE_REPORT.md (copied to reports/latest.md)
```

## Appended 2026-12-13T03:18:21.346Z

- **command**: `cat reports/latest.md`
- **exit**: 0

```text
# Milestone Release & Verification Report

Started: 2026-12-13 03:12:29 UTC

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

## Appended 2026-12-13T03:20:38.950Z

- **command**: `git rev-parse HEAD && git status --porcelain && npx vitest run tests/unit/storefront-smoke.test.ts tests/unit/smoke.test.ts tests/unit/legal-review.test.tsx tests/integration/locale-payment-urls.test.ts --reporter verbose 2>&1`
- **exit**: 0

```text
3b76f8f4d043d63342914b4a84301c59f40ed687
?? docs/planning/issues/GH-275-shared-storefront.md

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/locale-payment-urls.test.ts > en,es-MX/always, API en: checkout redirects, verification mail and both compliance checks 499ms
 ✓ tests/integration/locale-payment-urls.test.ts > en,es-MX/always, API es-MX: checkout redirects, verification mail and both compliance checks 149ms
 ✓ tests/integration/locale-payment-urls.test.ts > en/always, API es-MX: checkout redirects, verification mail and both compliance checks 118ms
 ✓ tests/integration/locale-payment-urls.test.ts > es-MX/always, API default: checkout redirects, verification mail and both compliance checks 122ms
 ✓ tests/integration/locale-payment-urls.test.ts > en/never, API en: checkout redirects, verification mail and both compliance checks 122ms
 ✓ tests/integration/locale-payment-urls.test.ts > es-MX/never, API es-MX: checkout redirects, verification mail and both compliance checks 115ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > records only validated, public deployment metadata for en,es-MX/always 1ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > records only validated, public deployment metadata for en/always 0ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > records only validated, public deployment metadata for en/never 0ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > records only validated, public deployment metadata for es-MX/always 0ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > records only validated, public deployment metadata for es-MX/never 0ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > treats missing optional production secrets as absent but rejects ambiguous metadata 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 release URL profile > wires preflight, deployment and both maintenance checks, not the current pair into rollback 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > checks the returned marker es-MX:never before promotion and persists the verified candidate 21ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > checks the returned marker en:always before promotion and persists the verified candidate 3ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > checks the returned marker undefined before promotion and persists the verified candidate 3ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > refuses to move the pointer if the previous deployment has malformed metadata 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > rejects non-HTTPS and non-origin base URLs before any request 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > uses the verified previous deployment even for a same-SHA rollback to bare Spanish 8ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > observes the contract window before migration and fails on a false admin redirect 11ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > requires both homes and all twelve pages for a pre-profile rollback 5ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for malformed deployment metadata and records the failed target 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for mismatch deployment metadata and records the failed target 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for missing deployment metadata and records the failed target 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for wrong ID deployment metadata and records the failed target 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for wrong SHA deployment metadata and records the failed target 2ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for alias drift deployment metadata and records the failed target 6ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > fails closed for profile drift deployment metadata and records the failed target 6ms
 ✓ tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > reports every bad route, guard and header without following or logging the location 7ms
 ✓ tests/unit/legal-review.test.tsx > PR72 live publication integrity > shows a marked draft instead of an unproven published row 2ms
 ✓ tests/unit/legal-review.test.tsx > PR72 live publication integrity > uses immutable history, warns and blocks when published row copy is changed 10ms
 ✓ tests/unit/legal-review.test.tsx > PR72 live publication integrity > uses immutable history, warns and blocks when published row reviewer is changed 2ms
 ✓ tests/unit/legal-review.test.tsx > PR72 live publication integrity > uses immutable history, warns and blocks when published row date is changed 2ms
 ✓ tests/unit/legal-review.test.tsx > PR72 live publication integrity > never treats unreviewed history as the safe live fallback 0ms
 ✓ tests/unit/legal-review.test.tsx > PR72 live publication integrity > keeps archive boundaries effective through restore/draft edits until a newer reviewed publication 1ms
 ✓ tests/unit/legal-review.test.tsx > PR72 operability and consent presentation > keeps statutory disclosure visible with pending values on a cold-start outage or missing settings 1ms
 ✓ tests/unit/legal-review.test.tsx > PR72 operability and consent presentation > renders policy links outside labels with associated checkbox descriptions 3ms
 ✓ tests/unit/legal-review.test.tsx > PR72 operability and consent presentation > retains all six mandatory legal URLs per language for the bilingual starter and preserves backup ordering 1ms
 ✓ tests/unit/smoke.test.ts > Unit: smoke final response host > accepts a redirect ending at any verified production alias 0ms
 ✓ tests/unit/smoke.test.ts > Unit: smoke final response host > rejects redirects to unconfigured hosts and malformed URLs 0ms
 ✓ tests/unit/smoke.test.ts > Unit: manually handled admin redirect destination > accepts same-host absolute and relative HTTPS destinations 0ms
 ✓ tests/unit/smoke.test.ts > Unit: manually handled admin redirect destination > rejects off-host, scheme-relative, downgrade, credential, and non-default-port destinations 0ms
 ✓ tests/unit/smoke.test.ts > Unit: manually handled admin redirect destination > rejects missing, blank, and malformed locations 0ms
 ✓ tests/unit/smoke.test.ts > Unit: smoke mode resolution > defaults to strict 0ms
 ✓ tests/unit/smoke.test.ts > Unit: smoke mode resolution > keeps contract mode separate from deferred mode 0ms
 ✓ tests/unit/smoke.test.ts > Unit: smoke mode resolution > rejects combining contract and deferred modes 0ms
 ✓ tests/unit/smoke.test.ts > Unit: smoke migration-count expectation > normal smoke passes only when every journaled migration is applied 0ms
 ✓ tests/unit/smoke.test.ts > Unit: smoke migration-count expectation > normal smoke fails on any pending migration 0ms
 ✓ tests/unit/smoke.test.ts > Unit: smoke migration-count expectation > contract smoke keeps the strict fully-applied requirement 0ms
 ✓ tests/unit/smoke.test.ts > Unit: smoke migration-count expectation > deferred smoke passes 22/23 when booking 0021 is the sole pending contract 0ms
 ✓ tests/unit/smoke.test.ts > Unit: smoke migration-count expectation > deferred smoke fails when another migration is also pending 0ms
 ✓ tests/unit/smoke.test.ts > Unit: smoke migration-count expectation > deferred smoke fails for a different pending contract 0ms
 ✓ tests/unit/smoke.test.ts > Unit: smoke migration-count expectation > deferred smoke fails when only an expand migration is pending 0ms
 ✓ tests/unit/smoke.test.ts > Unit: smoke migration-count expectation > deferred smoke fails when the contract is already applied 0ms
 ✓ tests/unit/smoke.test.ts > Unit: smoke migration-count expectation > deferred smoke fails when more than one migration behind 0ms

 Test Files  4 passed (4)
      Tests  55 passed (55)
   Start at  03:18:25
   Duration  2.90s (transform 555ms, setup 35ms, collect 889ms, tests 1.57s, environment 0ms, prepare 170ms)
```

## Appended 2026-12-13T03:20:38.950Z

- **command**: `git rev-parse HEAD && npm run test:e2e:locales 2>&1`
- **exit**: 0

```text
3b76f8f4d043d63342914b4a84301c59f40ed687

> commerce-starter@0.1.0 test:e2e:locales
> bash scripts/i18n/e2e-profiles.sh


--> Storefront locales: en, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 44ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 901ms
  Running TypeScript ...
  Finished TypeScript in 4.5s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 117ms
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


> commerce-starter@0.1.0 test:e2e
> playwright test tests/e2e/locale-profiles.spec.ts tests/e2e/storefront-smoke.spec.ts --retries=0


Running 6 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (3.9s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (563ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:312:5 › en prefixed › keeps admin and account authorization on canonical URLs (2.5s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:393:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Release smoke › checks the built page profile, disabled URLs and admin login (708ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (484ms)

  6 passed (16.9s)

--> Storefront locales: en, prefix: never

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 50ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 710ms
  Running TypeScript ...
  Finished TypeScript in 4.6s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 116ms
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


> commerce-starter@0.1.0 test:e2e
> playwright test tests/e2e/locale-profiles.spec.ts tests/e2e/storefront-smoke.spec.ts --retries=0


Running 6 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › en omitted › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.1s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › en omitted › serves canonical pages, preserves legacy queries and rejects disabled paths (594ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:312:5 › en omitted › keeps admin and account authorization on canonical URLs (2.6s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:393:5 › en omitted › sends the chosen language and a working canonical opt-out link via local Mailpit (1.0s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Release smoke › checks the built page profile, disabled URLs and admin login (664ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (468ms)

  6 passed (16.9s)

--> Storefront locales: es-MX, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 56ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 695ms
  Running TypeScript ...
  Finished TypeScript in 4.6s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 123ms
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


> commerce-starter@0.1.0 test:e2e
> playwright test tests/e2e/locale-profiles.spec.ts tests/e2e/storefront-smoke.spec.ts --retries=0


Running 6 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (3.8s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (566ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:312:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (2.5s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:393:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.0s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Release smoke › checks the built page profile, disabled URLs and admin login (662ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (496ms)

  6 passed (16.4s)

--> Storefront locales: es-MX, prefix: never

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 48ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 683ms
  Running TypeScript ...
  Finished TypeScript in 4.3s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 127ms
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


> commerce-starter@0.1.0 test:e2e
> playwright test tests/e2e/locale-profiles.spec.ts tests/e2e/storefront-smoke.spec.ts --retries=0


Running 6 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › es-MX omitted › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (3.9s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › es-MX omitted › serves canonical pages, preserves legacy queries and rejects disabled paths (576ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:312:5 › es-MX omitted › keeps admin and account authorization on canonical URLs (2.5s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:393:5 › es-MX omitted › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Release smoke › checks the built page profile, disabled URLs and admin login (776ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (527ms)

  6 passed (16.8s)

--> Storefront locales: en,es-MX, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 54ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 866ms
  Running TypeScript ...
  Finished TypeScript in 4.6s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 123ms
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


> commerce-starter@0.1.0 test:e2e
> playwright test tests/e2e/locale-profiles.spec.ts tests/e2e/storefront-smoke.spec.ts --retries=0


Running 10 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.0s)
  ✓   2 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (326ms)
  ✓   3 [chromium] › tests/e2e/locale-profiles.spec.ts:312:5 › en prefixed › keeps admin and account authorization on canonical URLs (2.9s)
  ✓   4 [chromium] › tests/e2e/locale-profiles.spec.ts:393:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.3s)
  ✓   5 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (3.4s)
  ✓   6 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (252ms)
  ✓   7 [chromium] › tests/e2e/locale-profiles.spec.ts:312:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (2.4s)
  ✓   8 [chromium] › tests/e2e/locale-profiles.spec.ts:393:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓   9 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Release smoke › checks the built page profile, disabled URLs and admin login (862ms)
  ✓  10 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (450ms)

  10 passed (24.6s)
```

## Appended 2026-12-13T03:21:02.919Z

- **command**: `git rev-parse HEAD && bash "$D/smoke-two-builds" 2>&1`
- **exit**: 0

```text
3b76f8f4d043d63342914b4a84301c59f40ed687
Building earlier profile: es-MX:never

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 57ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 874ms
  Running TypeScript ...
  Finished TypeScript in 4.5s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 116ms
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

Building replacement profile: en,es-MX:always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 59ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1032ms
  Running TypeScript ...
  Finished TypeScript in 5.0s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 125ms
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

LOCAL rehearsal only: two production builds, plus maintenance, migrated disposable PostgreSQL; simulated control plane, no public DNS/TLS or delivery-fence change.
[PASS] deployment-target-before-smoke: dpl_later_starter (3b76f8f4d043d63342914b4a84301c59f40ed687) owns configured aliases
[PASS] storefront-profile: en,es-MX:always (verified deployment)
[PASS] health: status 200; final host shop.example.test
[PASS] ready: status 200, database ok; final host shop.example.test
[PASS] page:/en: status 200 (expected 200)
[PASS] page:/en/privacy: status 200 (expected 200)
[PASS] page:/en/terms: status 200 (expected 200)
[PASS] page:/en/cookies: status 200 (expected 200)
[PASS] page:/en/shipping: status 200 (expected 200)
[PASS] page:/en/refunds: status 200 (expected 200)
[PASS] page:/en/accessibility: status 200 (expected 200)
[PASS] page:/es-MX: status 200 (expected 200)
[PASS] page:/es-MX/privacy: status 200 (expected 200)
[PASS] page:/es-MX/terms: status 200 (expected 200)
[PASS] page:/es-MX/cookies: status 200 (expected 200)
[PASS] page:/es-MX/shipping: status 200 (expected 200)
[PASS] page:/es-MX/refunds: status 200 (expected 200)
[PASS] page:/es-MX/accessibility: status 200 (expected 200)
[PASS] admin-redirect: status 307; expected 307 from /en/admin to /en/login on the same verified HTTPS origin
[PASS] admin-login: status 200 (expected 200)
[PASS] cron:GET: status 401; final host shop.example.test
[PASS] cron:POST: status 401; final host shop.example.test
[PASS] production-host: final host shop.example.test
[PASS] header:strict-transport-security: present
[PASS] header:x-content-type-options: present
[PASS] header:referrer-policy: present
[PASS] header:content-security-policy: present
[PASS] migration-count: 23/23 applied
[PASS] deployment-target-after-smoke: dpl_later_starter (3b76f8f4d043d63342914b4a84301c59f40ed687) remained active
[release:smoke] passed
CHECK dpl_later_starter passed: 29 checks; 20 local HTTP requests
Simulated rollback: dpl_later_starter -> dpl_earlier_spanish same SHA; runner still configured with en,es-MX:always
[PASS] deployment-target-before-smoke: dpl_earlier_spanish (3b76f8f4d043d63342914b4a84301c59f40ed687) owns configured aliases
[PASS] storefront-profile: es-MX:never (verified deployment)
[PASS] health: status 200; final host shop.example.test
[PASS] ready: status 200, database ok; final host shop.example.test
[PASS] page:/: status 200 (expected 200)
[PASS] alias:/es-MX: status 308; expected 308 to /
[PASS] disabled:/en: status 404 (expected 404, no redirect)
[PASS] page:/privacy: status 200 (expected 200)
[PASS] alias:/es-MX/privacy: status 308; expected 308 to /privacy
[PASS] disabled:/en/privacy: status 404 (expected 404, no redirect)
[PASS] page:/terms: status 200 (expected 200)
[PASS] alias:/es-MX/terms: status 308; expected 308 to /terms
[PASS] disabled:/en/terms: status 404 (expected 404, no redirect)
[PASS] page:/cookies: status 200 (expected 200)
[PASS] alias:/es-MX/cookies: status 308; expected 308 to /cookies
[PASS] disabled:/en/cookies: status 404 (expected 404, no redirect)
[PASS] page:/shipping: status 200 (expected 200)
[PASS] alias:/es-MX/shipping: status 308; expected 308 to /shipping
[PASS] disabled:/en/shipping: status 404 (expected 404, no redirect)
[PASS] page:/refunds: status 200 (expected 200)
[PASS] alias:/es-MX/refunds: status 308; expected 308 to /refunds
[PASS] disabled:/en/refunds: status 404 (expected 404, no redirect)
[PASS] page:/accessibility: status 200 (expected 200)
[PASS] alias:/es-MX/accessibility: status 308; expected 308 to /accessibility
[PASS] disabled:/en/accessibility: status 404 (expected 404, no redirect)
[PASS] page:/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o: status 200 (expected 200)
[PASS] alias:/es-MX/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o: status 308; expected 308 to /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o
[PASS] disabled:/en/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o: status 404 (expected 404, no redirect)
[PASS] alias:/es-MX/admin: status 308; expected 308 to /admin
[PASS] disabled:/en/admin: status 404 (expected 404, no redirect)
[PASS] admin-redirect: status 307; expected 307 from /admin to /login on the same verified HTTPS origin
[PASS] admin-login: status 200 (expected 200)
[PASS] cron:GET: status 401; final host shop.example.test
[PASS] cron:POST: status 401; final host shop.example.test
[PASS] production-host: final host shop.example.test
[PASS] header:strict-transport-security: present
[PASS] header:x-content-type-options: present
[PASS] header:referrer-policy: present
[PASS] header:content-security-policy: present
[PASS] migration-count: 23/23 applied
[PASS] deployment-target-after-smoke: dpl_earlier_spanish (3b76f8f4d043d63342914b4a84301c59f40ed687) remained active
[release:smoke] passed
CHECK dpl_earlier_spanish passed: 41 checks; 32 local HTTP requests
[release:maintenance] storefront=503 ready=200 admin=307 login-redirect=true
[PASS] storefront-profile: es-MX:never (configured)
[PASS] health: status 200; final host shop.example.test
[PASS] ready: status 200, database ok; final host shop.example.test
[PASS] page:/: status 503 (expected 503)
[PASS] alias:/es-MX: status 503; expected 503
[PASS] disabled:/en: status 503 (expected 503, no redirect)
[PASS] page:/privacy: status 503 (expected 503)
[PASS] alias:/es-MX/privacy: status 503; expected 503
[PASS] disabled:/en/privacy: status 503 (expected 503, no redirect)
[PASS] page:/terms: status 503 (expected 503)
[PASS] alias:/es-MX/terms: status 503; expected 503
[PASS] disabled:/en/terms: status 503 (expected 503, no redirect)
[PASS] page:/cookies: status 503 (expected 503)
[PASS] alias:/es-MX/cookies: status 503; expected 503
[PASS] disabled:/en/cookies: status 503 (expected 503, no redirect)
[PASS] page:/shipping: status 503 (expected 503)
[PASS] alias:/es-MX/shipping: status 503; expected 503
[PASS] disabled:/en/shipping: status 503 (expected 503, no redirect)
[PASS] page:/refunds: status 503 (expected 503)
[PASS] alias:/es-MX/refunds: status 503; expected 503
[PASS] disabled:/en/refunds: status 503 (expected 503, no redirect)
[PASS] page:/accessibility: status 503 (expected 503)
[PASS] alias:/es-MX/accessibility: status 503; expected 503
[PASS] disabled:/en/accessibility: status 503 (expected 503, no redirect)
[PASS] page:/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o: status 503 (expected 503)
[PASS] alias:/es-MX/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o: status 503; expected 503
[PASS] disabled:/en/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o: status 503 (expected 503, no redirect)
[PASS] alias:/es-MX/admin: status 308; expected 308 to /admin
[PASS] disabled:/en/admin: status 503 (expected 503, no redirect)
[PASS] admin-redirect: status 307; expected 307 from /admin to /login on the same verified HTTPS origin
[PASS] admin-login: status 200 (expected 200)
[PASS] cron:GET: status 503; final host shop.example.test
[PASS] cron:POST: status 503; final host shop.example.test
[PASS] production-host: final host shop.example.test
[PASS] header:strict-transport-security: present
[PASS] header:x-content-type-options: present
[PASS] header:referrer-policy: present
[PASS] header:content-security-policy: present
[PASS] migration-count: 23/23 applied
[release:smoke] passed
CHECK contract passed: 39 checks; 35 local HTTP requests
Closed local apps and removed test-owned database.
```

## Appended 2026-12-13T03:23:50.873Z

- **command**: `git rev-parse HEAD && echo BEGIN-smoke-two-builds && cat "$D/smoke-two-builds" && echo END-smoke-two-builds && echo BEGIN-smoke-two-builds.cjs && npx prettier --print-width 104 "$D/smoke-two-builds.cjs" && echo END-smoke-two-builds.cjs`
- **exit**: 0

```text
3b76f8f4d043d63342914b4a84301c59f40ed687
BEGIN-smoke-two-builds
set -euo pipefail
. /tmp/com-275-run.qACMACxa/env
[[ $(git rev-parse --short HEAD) == 3b76f8f ]]
git diff --quiet HEAD --
root="$D/3b76f8f"
cmp -s reports/FINAL_RELEASE_REPORT.md "$D/tracked-original.md"
export LOCAL_SMOKE_DIR=$(mktemp -d "$root/drill-XXXXXXX")
save_build(){
 local build="$LOCAL_SMOKE_DIR/$1"
 mkdir -p "$build/.next"
 tar -cf - --exclude=.next/cache .next | tar -xf - -C "$build"
 for source in node_modules public src messages package.json next.config.ts tsconfig.json;do
  if [[ -e "$source" ]];then ln -s "$PWD/$source" "$build/$source"; fi
 done
}
export NEXT_PUBLIC_STOREFRONT_LOCALES=es-MX NEXT_PUBLIC_LOCALE_PREFIX=never
printf 'Building earlier profile: %s:%s\n' "$NEXT_PUBLIC_STOREFRONT_LOCALES" "$NEXT_PUBLIC_LOCALE_PREFIX"
npm run build
save_build older;save_build contract
export NEXT_PUBLIC_STOREFRONT_LOCALES=en,es-MX NEXT_PUBLIC_LOCALE_PREFIX=always
printf 'Building replacement profile: %s:%s\n' "$NEXT_PUBLIC_STOREFRONT_LOCALES" "$NEXT_PUBLIC_LOCALE_PREFIX"
npm run build
save_build later
node --require tsx/cjs "$D/smoke-two-builds.cjs"
END-smoke-two-builds
BEGIN-smoke-two-builds.cjs
// Additional local cross-build check. Never call Vercel or follow a Location.
const assert = require("node:assert/strict"),
  fs = require("node:fs"),
  path = require("node:path"),
  net = require("node:net");
const { execFileSync, spawn } = require("node:child_process"),
  { once } = require("node:events"),
  { setTimeout: delay } = require("node:timers/promises");
const r = process.cwd(),
  repo = (f) => require(path.resolve(r, f));
const { createDisposableDatabase } = repo("tests/helpers/disposable-database.ts");
const { seedLegalDefaults } = repo("src/modules/compliance/seed.ts");
const { main: smoke } = repo("scripts/deploy/smoke.ts");
const { main: checkMaintenance } = repo("scripts/deploy/maintenance-check.ts");
const { readState, updateState } = repo("scripts/deploy/state.ts");
const { rollbackAndVerifyProductionTarget, createVercelApiClient } = repo("scripts/deploy/vercel.ts");
const sha = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
assert.equal(sha, "3b76f8f4d043d63342914b4a84301c59f40ed687");
const tag = "v275-local",
  projectId = "prj_local",
  origin = "https://shop.example.test",
  alias = new URL(origin).host;
const base = process.env.LOCAL_SMOKE_DIR;
assert(base && base.startsWith(`${process.env.D}/3b76f8f/drill-`));
const originalFetch = global.fetch,
  originalExit = process.exit;
const servers = [];
const previous = "dpl_earlier_spanish",
  candidate = "dpl_later_starter";
const markers = { [candidate]: "en,es-MX:always", [previous]: "es-MX:never" };
let active = candidate,
  mutations = 0,
  maintenance = false;
async function start(build, marker, paused, dbUrl) {
  const [locales, prefix] = marker.split(":");
  const probe = net.createServer().listen(0, "127.0.0.1");
  await once(probe, "listening");
  const port = probe.address().port;
  await new Promise((res) => probe.close(res));
  const directory = path.resolve(base, build);
  const server = spawn(
    process.execPath,
    [
      path.resolve("node_modules/next/dist/bin/next"),
      "start",
      directory,
      "--hostname",
      "0.0.0.0",
      "--port",
      String(port),
    ],
    {
      cwd: directory,
      env: {
        ...process.env,
        APP_URL: origin,
        NEXT_PUBLIC_APP_URL: origin,
        NEXT_PUBLIC_STOREFRONT_LOCALES: locales,
        NEXT_PUBLIC_LOCALE_PREFIX: prefix,
        MAINTENANCE_MODE: String(paused),
        DATABASE_URL: dbUrl,
        DATABASE_URL_UNPOOLED: dbUrl,
        STRIPE_SECRET_KEY: "",
        CONEKTA_PRIVATE_KEY: "",
        RESEND_API_KEY: "",
        CRON_SECRET: "local-smoke-guard-only",
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  servers.push(server);
  server.stderr.resume();
  await new Promise((resolve, reject) => {
    let done = false;
    const timer = setTimeout(() => reject(new Error("Local app startup deadline")), 30000);
    timer.unref();
    server.stdout.on("data", (d) => {
      if (!done && String(d).includes("Ready")) {
        done = true;
        clearTimeout(timer);
        resolve();
      }
    });
    server.on("exit", (code) => {
      if (!done) reject(new Error("Local server exited " + code));
    });
  });
  const local = "http://localhost:" + port;
  const resp = await originalFetch(local + "/api/health", {
    redirect: "manual",
    signal: AbortSignal.timeout(5000),
  });
  assert.equal(resp.status, 200);
  await resp.text();
  return local;
}
async function stopAll() {
  for (const child of servers) {
    if (child.exitCode != null || child.signalCode != null) continue;
    const end = once(child, "exit");
    child.kill("SIGTERM");
    await Promise.race([end, delay(5000, undefined, { ref: false })]);
    if (child.exitCode == null && child.signalCode == null) {
      child.kill("SIGKILL");
      await end;
    }
  }
}
async function run() {
  const db = await createDisposableDatabase();
  try {
    await db.migrateThrough();
    await seedLegalDefaults(db.connection);
    const urls = {
      [previous]: await start("older", markers[previous], false, db.url),
      [candidate]: await start("later", markers[candidate], false, db.url),
      contract: await start("contract", markers[previous], true, db.url),
    };
    console.log(
      "LOCAL rehearsal only: two production builds, plus maintenance, migrated disposable PostgreSQL; simulated control plane, no public DNS/TLS or delivery-fence change.",
    );
    const requestCount = {};
    global.fetch = async (input, init = {}) => {
      const url = new URL(input);
      const { origin: host, pathname, search } = url;
      if (host === "https://api.vercel.com") {
        if (pathname === `/v9/projects/${projectId}/rollback/${previous}` && init.method === "POST") {
          assert.equal(active, candidate);
          mutations++;
          active = previous;
          return Response.json({});
        }
        assert.equal(init.method ?? "GET", "GET");
        if (pathname === `/v9/projects/${projectId}`)
          return Response.json({
            id: projectId,
            targets: { production: { id: active, alias: [alias] } },
          });
        const id = pathname.split("/").at(-1);
        if (markers[id] && pathname === `/v13/deployments/${id}`)
          return Response.json({
            id,
            projectId,
            readyState: "READY",
            target: "production",
            gitSource: { sha },
            meta: { commerceStorefront: markers[id] },
          });
        throw new Error("Refusing unexpected control-plane request");
      }
      assert.equal(host, origin);
      const id = maintenance ? "contract" : active,
        local = urls[id];
      assert(local.startsWith("http://localhost:"));
      if (!pathname.startsWith("/api/")) assert.equal(init.redirect, "manual");
      requestCount[id] = (requestCount[id] || 0) + 1;
      // Transport bridge only. Preserve status, body, headers, Location, pathname and query verbatim.
      const reply = await originalFetch(local + pathname + search, { ...init, redirect: "manual" });
      const actual = new URL(reply.url);
      assert.equal(actual.origin, local);
      Object.defineProperty(reply, "url", { value: origin + actual.pathname + actual.search });
      return reply;
    };
    process.exit = (code) => {
      throw new Error("CLI failed: " + code);
    };
    delete process.env.GITHUB_OUTPUT;
    Object.assign(process.env, {
      VERCEL_TOKEN: "fixture-only",
      VERCEL_PROJECT_ID: projectId,
      VERCEL_ORG_ID: "",
      DATABASE_URL_UNPOOLED: db.url,
      RELEASE_STATE_DIR: base + "/state",
      PROD_NEXT_PUBLIC_STOREFRONT_LOCALES: "en,es-MX",
      PROD_NEXT_PUBLIC_LOCALE_PREFIX: "always",
    });
    updateState(tag, sha, {
      deployment: {
        id: candidate,
        activeTargetId: candidate,
        previousId: previous,
        sha,
        status: "verified",
        storefrontProfile: markers[candidate],
      },
    });
    async function check(id) {
      process.argv = [
        "node",
        "smoke.ts",
        "--tag",
        tag,
        "--sha",
        sha,
        "--base-url",
        origin,
        ...(maintenance
          ? ["--contract"]
          : ["--allowed-hosts", alias, "--deployment-id", id, "--tested-sha", sha]),
      ];
      if (maintenance) await checkMaintenance();
      await smoke();
      const outcome = readState(tag).smoke;
      assert(outcome.passed);
      assert(!outcome.verificationFailed);
      const count = (pattern) => outcome.checks.filter((c) => pattern.test(c.name)).length;
      assert.equal(
        count(/^page:\/(?:[a-zA-Z-]+\/)?(?:privacy|terms|shipping|cookies|accessibility|refunds)$/),
        id === candidate ? 12 : 6,
      );
      assert.equal(count(/^disabled:/), id === candidate ? 0 : 9);
      assert.equal(count(/^alias:/), id === candidate ? 0 : 9);
      assert.equal(count(/^header:/), 4);
      assert.equal(count(/^admin-/), 2);
      assert.match(
        outcome.checks.find((c) => c.name === "migration-count").detail,
        /^\d+\/\d+ applied/,
      );
      if (!maintenance) {
        assert.equal(count(/^deployment-target-/), 2);
        assert.equal(outcome.testedDeploymentId, id);
        assert(
          outcome.checks
            .find((c) => c.name === "storefront-profile")
            .detail.startsWith(markers[id] + " (verified deployment)"),
        );
      }
      console.log(
        "CHECK",
        id,
        "passed:",
        outcome.checks.length,
        "checks;",
        requestCount[id],
        "local HTTP requests",
      );
    }
    await check(candidate);
    const target = await rollbackAndVerifyProductionTarget({
      client: createVercelApiClient(projectId, "", "fixture-only"),
      projectId,
      targetId: previous,
      expectedCurrentId: candidate,
      expectedHosts: [alias],
      timeoutMs: 3000,
      pollMs: 20,
    });
    assert.equal(target.deploymentId, previous);
    assert.equal(target.sha, sha);
    assert.equal(mutations, 1);
    console.log(
      "Simulated rollback:",
      candidate,
      "->",
      target.deploymentId,
      "same SHA; runner still configured with",
      markers[candidate],
    );
    await check(target.deploymentId);
    assert.equal(readState(tag).deployment.id, candidate);
    maintenance = true;
    Object.assign(process.env, {
      PROD_NEXT_PUBLIC_STOREFRONT_LOCALES: "es-MX",
      PROD_NEXT_PUBLIC_LOCALE_PREFIX: "never",
    });
    await check("contract");
    assert.equal(mutations, 1);
  } finally {
    global.fetch = originalFetch;
    process.exit = originalExit;
    await stopAll();
    await db.close();
    console.log("Closed local apps and removed test-owned database.");
  }
}
run().catch((err) => {
  console.error(
    "Local rollback rehearsal failed:",
    String(err.message).replace(/postgres(ql)?:\/\/[^\s]+/g, "[redacted]"),
  );
  process.exitCode = 1;
});
END-smoke-two-builds.cjs
```

## Appended 2026-12-13T03:40:45.644Z

- **command**: `git rev-parse HEAD && git status --porcelain && npm run verify 2>&1`
- **exit**: 0

```text
6c8d55f6ed0fe706ad50b103a95c2622fed62bb8
?? docs/planning/issues/GH-275-shared-storefront.md

> commerce-starter@0.1.0 verify
> bash scripts/verify.sh

Commerce Starter verification — 2026-12-13 03:34:38 UTC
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

[design-system] palette: 18 finding(s)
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

 ✓ tests/unit/iss-156-access-inventory.test.ts (5 tests) 1104ms
   ✓ ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class  1078ms
 ✓ tests/unit/register-role-guard.test.ts (9 tests) 567ms
   ✓ registerUser role guard > exposes an explicit allowlist that excludes owner and collaborator  473ms
 ✓ tests/unit/verify.test.ts (14 tests) 363ms
 ✓ tests/unit/design-tokens.test.ts (276 tests) 263ms
 ✓ tests/unit/locale-profiles.test.ts (25 tests) 354ms
 ✓ tests/unit/other-boundary-security.test.ts (4 tests) 220ms
 ✓ tests/unit/deliverable-download-boundaries.test.ts (4 tests) 209ms
stderr | tests/unit/admin-list-pagination.test.tsx > admin list routes execute SQL windows (real Drizzle query builder) > sessions requests 25 rows + lookahead, with offset and deterministic order
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/unit/admin-list-pagination.test.tsx (48 tests) 100ms
 ✓ tests/unit/settings-audit.test.ts (9 tests) 100ms
 ✓ tests/unit/storefront-smoke.test.ts (23 tests) 85ms
 ✓ tests/unit/email.test.ts (6 tests) 68ms
 ✓ tests/unit/surfaces/admin-contract.test.tsx (65 tests) 77ms
 ✓ tests/unit/email-scope-guards.test.ts (6 tests) 68ms
 ✓ tests/unit/i18n.test.ts (4 tests) 54ms
 ✓ tests/unit/ai-deliverables-handler.test.ts (4 tests) 9ms
 ✓ tests/unit/catalog-import-parser.test.ts (14 tests) 46ms
 ✓ tests/unit/component-catalog.test.ts (9 tests) 34ms
 ✓ tests/unit/role-source-static.test.ts (6 tests) 44ms
 ✓ tests/unit/legal-compliance.test.tsx (30 tests) 39ms
 ✓ tests/unit/surfaces/palette-gate.test.ts (18 tests) 44ms
 ✓ tests/unit/llm-config.test.ts (22 tests) 12ms
 ✓ tests/unit/pdp-split.test.tsx (6 tests) 14ms
 ✓ tests/unit/newsletter-welcome-fail-closed.test.ts (4 tests) 81ms
 ✓ tests/unit/empty-states/states.test.tsx (40 tests) 24ms
 ✓ tests/unit/settings-registry.test.ts (16 tests) 28ms
 ✓ tests/unit/components/form-controls.test.tsx (52 tests) 29ms
 ✓ tests/unit/platform-status.test.ts (11 tests) 24ms
 ✓ tests/unit/storefront-slot-usage.test.ts (14 tests) 23ms
 ✓ tests/unit/legal-review.test.tsx (9 tests) 12ms
 ✓ tests/unit/push-env.test.ts (42 tests) 15ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx (5 tests) 15ms
 ✓ tests/unit/availability-time.test.ts (15 tests) 21ms
 ✓ tests/unit/seo.test.ts (18 tests) 5ms
{"level":"warn","time":"2026-12-13T03:34:59.334Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"LLM endpoint returned HTTP 500"}
{"level":"warn","time":"2026-12-13T03:34:59.336Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T03:34:59.337Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T03:34:59.337Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider refused: cleartext_credential"}
{"level":"warn","time":"2026-12-13T03:34:59.338Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/unit/ai-deliverables-adapter-costs.test.ts (9 tests) 16ms
 ✓ tests/unit/components/display.test.tsx (43 tests) 18ms
 ✓ tests/unit/compliance-readiness.test.ts (25 tests) 8ms
 ✓ tests/unit/release-audit-checks.test.ts (38 tests) 14ms
 ✓ tests/unit/components/atom-contract.test.ts (16 tests) 14ms
stderr | tests/unit/components/button.test.tsx > Button > forwards rest props and refs to the native button
A button can only specify a formAction along with type="submit" or no type.

 ✓ tests/unit/components/button.test.tsx (33 tests) 20ms
 ✓ tests/unit/empty-states/image-upload.test.ts (33 tests) 13ms
 ✓ tests/unit/surfaces/admin-nav.test.tsx (7 tests) 9ms
 ✓ tests/unit/deploy-vercel.test.ts (26 tests) 13ms
 ✓ tests/unit/storage-presign.test.ts (3 tests) 10ms
 ✓ tests/unit/ready-llm-config.test.ts (5 tests) 17ms
 ✓ tests/unit/compliance-rendering.test.tsx (5 tests) 15ms
 ✓ tests/unit/product-create-action.test.ts (16 tests) 11ms
 ✓ tests/unit/commerce-screen-defaults.test.tsx (19 tests) 8ms
 ✓ tests/unit/headless-cors.test.ts (9 tests) 9ms
 ✓ tests/unit/compliance-registry.test.ts (14 tests) 8ms
 ✓ tests/unit/ai-deliverables.test.ts (3 tests) 7ms
 ✓ tests/unit/components/structure.test.tsx (19 tests) 9ms
 ✓ tests/unit/csp-middleware.test.ts (9 tests) 9ms
 ✓ tests/unit/backup-security.test.ts (5 tests) 8ms
 ✓ tests/unit/deploy-iss159.test.ts (22 tests) 8ms
 ✓ tests/unit/booking-action-error-security.test.ts (1 test) 10ms
 ✓ tests/unit/payments-outbound.test.ts (19 tests) 7ms
 ✓ tests/unit/contact-newsletter-actions.test.ts (5 tests) 7ms
 ✓ tests/unit/product-create-page.test.ts (2 tests) 7ms
 ✓ tests/unit/theme-activation.test.ts (9 tests) 7ms
 ✓ tests/unit/checkout-country.test.ts (30 tests) 10ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts (9 tests) 6ms
 ✓ tests/unit/settings-values.test.ts (13 tests) 3ms
 ✓ tests/unit/marketing-prompts.test.ts (10 tests) 6ms
 ✓ tests/unit/rls-migration-safety.test.ts (8 tests) 6ms
 ✓ tests/unit/theming.test.ts (4 tests) 5ms
 ✓ tests/unit/rejection-limiter.test.ts (3 tests) 5ms
 ✓ tests/unit/email-provider.test.ts (22 tests) 5ms
 ✓ tests/unit/deploy-rollback-policy.test.ts (12 tests) 2ms
 ✓ tests/unit/deploy-preflight.test.ts (18 tests) 3ms
 ✓ tests/unit/zod4-compat.test.ts (4 tests) 4ms
 ✓ tests/unit/unsubscribe-token.test.ts (19 tests) 5ms
 ✓ tests/unit/evidence-hygiene.test.ts (11 tests) 5ms
 ✓ tests/unit/catalog-browse-filters.test.ts (23 tests) 4ms
 ✓ tests/unit/openapi-spec.test.ts (11 tests) 4ms
 ✓ tests/unit/local-provider.test.ts (53 tests) 4ms
 ✓ tests/unit/compliance-source-static.test.ts (9 tests) 4ms
 ✓ tests/unit/no-pii-logs.test.ts (7 tests) 4ms
 ✓ tests/unit/pg-error-unwrap.test.ts (7 tests) 4ms
 ✓ tests/unit/ai-deliverables-cost-controls.test.ts (23 tests) 4ms
 ✓ tests/unit/incident-drill.test.ts (14 tests) 4ms
 ✓ tests/unit/newsletter-csv.test.ts (9 tests) 3ms
 ✓ tests/unit/order-proof.test.ts (12 tests) 3ms
 ✓ tests/unit/catalog-import-object-key.test.ts (5 tests) 3ms
 ✓ tests/unit/privacy-business-days.test.ts (5 tests) 1ms
 ✓ tests/unit/logger.test.ts (3 tests) 4ms
 ✓ tests/unit/product-customizations.test.ts (10 tests) 3ms
 ✓ tests/unit/payments.test.ts (9 tests) 3ms
 ✓ tests/unit/migration-safety.test.ts (15 tests) 4ms
 ✓ tests/unit/contact-inbox.test.ts (11 tests) 3ms
 ✓ tests/unit/smoke.test.ts (17 tests) 5ms
 ✓ tests/unit/env-template-docs.test.ts (12 tests) 3ms
 ✓ tests/unit/email-transport.test.ts (10 tests) 4ms
 ✓ tests/unit/theme-pack.test.ts (3 tests) 2ms
 ✓ tests/unit/rate-limit-buckets.test.ts (11 tests) 3ms
 ✓ tests/unit/components/cn.test.ts (8 tests) 2ms
 ✓ tests/unit/session-token.test.ts (10 tests) 2ms
 ✓ tests/unit/csp.test.ts (8 tests) 2ms
 ✓ tests/unit/design-system-gate.test.ts (6 tests) 2ms
 ✓ tests/unit/privacy-export.test.ts (4 tests) 2ms
 ✓ tests/unit/api-error-security.test.ts (6 tests) 2ms
 ✓ tests/unit/totp.test.ts (4 tests) 2ms
 ✓ tests/unit/owner-claim.test.ts (6 tests) 1ms
 ✓ tests/unit/contact-reconcile-args.test.ts (8 tests) 2ms
 ✓ tests/unit/migrate-contract-guard.test.ts (3 tests) 2ms
 ✓ tests/unit/worker-route.test.ts (3 tests) 2ms
 ✓ tests/unit/production-guard.test.ts (7 tests) 2ms
 ✓ tests/unit/i18n-scanner.test.ts (6 tests) 2ms
 ✓ tests/unit/pricing.test.ts (7 tests) 2ms
 ✓ tests/unit/order-authorization.test.ts (14 tests) 2ms
 ✓ tests/unit/availability-windows.test.ts (10 tests) 2ms
 ✓ tests/unit/csp-report.test.ts (4 tests) 1ms
 ✓ tests/unit/checkout-navigation.test.ts (8 tests) 9ms
 ✓ tests/unit/privacy-response-templates.test.ts (3 tests) 1ms
 ✓ tests/unit/order-proof-env-guard.test.ts (6 tests) 2ms
 ✓ tests/unit/db-urls.test.ts (8 tests) 1ms
 ✓ tests/unit/deploy-ci-assert.test.ts (6 tests) 1ms
 ✓ tests/unit/screen-props.test.ts (4 tests) 1ms
 ✓ tests/unit/catalog-import-token.test.ts (3 tests) 1ms
 ✓ tests/unit/owner-governance.test.ts (7 tests) 1ms
 ✓ tests/unit/setup-wizard.test.ts (7 tests) 1ms
 ✓ tests/unit/booking-slots.test.ts (2 tests) 1ms
 ✓ tests/unit/session-revocation-form.test.tsx (1 test) 1ms
 ✓ tests/unit/permissions.test.ts (5 tests) 1ms
 ✓ tests/unit/direct-database-url.test.ts (4 tests) 1ms
 ✓ tests/unit/e2e-db-target.test.ts (6 tests) 1ms
 ✓ tests/unit/migration-phase.test.ts (5 tests) 1ms
 ✓ tests/unit/screen-registry.test.ts (4 tests) 1ms
 ✓ tests/unit/deliverable-authorization.test.ts (4 tests) 1ms
 ✓ tests/unit/contact-delivery-freeze.test.ts (5 tests) 1ms
 ✓ tests/unit/checkout-identity-source.test.ts (6 tests) 1ms
 ✓ tests/unit/privacy-deletion.test.ts (5 tests) 1ms
 ✓ tests/unit/status-database-free-path.test.ts (4 tests) 1ms
 ✓ tests/unit/settings-form-labels.test.tsx (5 tests) 1ms
 ✓ tests/unit/db-url-usage.test.ts (8 tests) 1ms
 ✓ tests/unit/deploy-state.test.ts (4 tests) 1ms
 ✓ tests/unit/db-client-options.test.ts (3 tests) 1ms
 ✓ tests/unit/jitsi.test.ts (3 tests) 1ms
 ✓ tests/unit/surfaces/setup-nav-badge.test.ts (5 tests) 1ms
 ✓ tests/unit/booking-0021-cutover.test.ts (2 tests) 1ms
 ✓ tests/unit/privacy-retention-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-migration-phase.test.ts (1 test) 1ms
 ✓ tests/unit/privacy-requests.test.ts (3 tests) 1ms
 ✓ tests/unit/n1-contract-check.test.ts (3 tests) 1ms
 ✓ tests/unit/store-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/postgres-js-url.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-state-machine.test.ts (3 tests) 1ms
 ✓ tests/unit/deploy-evidence.test.ts (4 tests) 1ms
 ✓ tests/unit/booking-preference.test.ts (2 tests) 0ms
 ✓ tests/unit/booking-errors.test.ts (3 tests) 1ms
 ✓ tests/unit/legal-disclaimer.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-rectification.test.ts (2 tests) 1ms
 ✓ tests/unit/pagination-policy.test.ts (2 tests) 0ms
 ✓ tests/unit/drill-cli.test.ts (2 tests) 0ms
 ✓ tests/unit/jobs.test.ts (1 test) 0ms
 ✓ tests/unit/storage.test.ts (1 test) 0ms

 Test Files  155 passed (155)
      Tests  1956 passed (1956)
   Start at  03:34:51
   Duration  11.11s (transform 2.63s, setup 171ms, collect 4.72s, tests 4.65s, environment 4ms, prepare 112ms)

    Unit Tests passed
--> Running Gate 4: Integration Tests...

> commerce-starter@0.1.0 test:integration
> vitest run tests/integration


 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/legal-release.test.ts (7 tests) 8072ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > exits zero for demo drafts and one for the same live fixture, with a report  846ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > blocks missing MX fields, placeholders and unreviewed publications, then passes complete reviewed live data  963ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > returns BLOCK for unreachable DB or missing settings instead of inventing demo mode  769ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > release-audit writes the legal BLOCK section and exits nonzero; existing gates still execute  5366ms
{"level":"warn","time":"2026-12-13T03:35:13.777Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T03:35:14.099Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T03:35:15.070Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
 ✓ tests/integration/legal-bootstrap.test.ts (4 tests) 2776ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > blocks the pending audit contract while recording the legal bootstrap deferral  886ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > makes the mandatory post-migration gate decisive: missing settings BLOCK, seeded demo WARN, live drafts BLOCK, reviewed live PASS  1559ms
 ✓ tests/integration/release-audit.test.ts (4 tests) 1460ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > env-contract exits 0 on a valid production env and 1 on a missing BLOCK var  435ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > security-smoke exits 1 on a seeded secret log and 0 on a clean tree  375ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > migration-safety fixture exits 1 without an allow-destructive comment and 0 with it  311ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > verification-debt exits 1 with an open row and 0 when empty  337ms
 ✓ tests/integration/locale-payment-urls.test.ts (6 tests) 1448ms
   ✓ en,es-MX/always, API en: checkout redirects, verification mail and both compliance checks  433ms
 ✓ tests/integration/headless-api.test.ts (12 tests) 1167ms
 ✓ tests/integration/booking-engine.test.ts (7 tests) 1204ms
   ✓ Booking Engine Integration > enforces active-slot overlap exclusion at the database under concurrent inserts  1041ms
 ✓ tests/integration/product-image-contract.test.ts (14 tests) 916ms
 ✓ tests/integration/fresh-database.test.ts (4 tests) 1052ms
   ✓ fresh-database detection (release bootstrap) > accepts a pending contract migration in preflight only before the first migration  871ms
 ✓ tests/integration/catalog-storefront.test.ts (32 tests) 846ms
 ✓ tests/integration/checkout-consent.test.ts (22 tests) 849ms
stderr | tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > session browse moves from first 25 to remaining records
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/integration/admin-list-pagination.test.tsx (17 tests) 685ms
 ✓ tests/integration/settings-configuration.test.ts (31 tests) 575ms
 ✓ tests/integration/catalog-import-upload.test.ts (7 tests) 513ms
 ✓ tests/integration/rls-policy-enforcement.test.ts (44 tests) 446ms
 ✓ tests/integration/session-revocation.test.ts (9 tests) 397ms
 ✓ tests/integration/auth-mfa.test.ts (5 tests) 466ms
 ✓ tests/integration/catalog-titles.test.ts (6 tests) 451ms
 ✓ tests/integration/rls-context.test.ts (7 tests) 381ms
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
 ✓ tests/integration/legal-documents.test.ts (8 tests) 367ms
 ✓ tests/integration/session-revocation-race.test.ts (7 tests) 383ms
 ✓ tests/integration/audit-immutability.test.ts (4 tests) 348ms
 ✓ tests/integration/rls-context-bridge.test.ts (4 tests) 344ms
 ✓ tests/integration/seeded-users.test.ts (5 tests) 313ms
 ✓ tests/integration/database-runtime-check.test.ts (2 tests) 323ms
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

 ✓ tests/integration/booking-email.test.ts (6 tests) 291ms
 ✓ tests/integration/catalog-import.test.ts (16 tests) 263ms
 ✓ tests/integration/auth.test.ts (5 tests) 241ms
 ✓ tests/integration/account-deletion.test.ts (7 tests) 244ms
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

 ✓ tests/integration/catalog.test.ts (6 tests) 190ms
 ✓ tests/integration/auth-session.test.ts (3 tests) 175ms
 ✓ tests/integration/legal-admin.test.ts (9 tests) 165ms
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

 ✓ tests/integration/inventory-stock-safety.test.ts (1 test) 163ms
 ✓ tests/integration/contact-helpdesk.test.ts (7 tests) 195ms
 ✓ tests/integration/newsletter-lifecycle.test.ts (16 tests) 160ms
 ✓ tests/integration/privacy-retention.test.ts (4 tests) 100ms
 ✓ tests/integration/admin-actions.test.ts (24 tests) 89ms
{"level":"warn","time":"2026-12-13T03:35:35.674Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-BUDGET-1797132935623-1be184-1797132935623-1be184","reason":"order_budget","limit":1,"used":0,"requested":281,"dailyTokensUsed":"[redacted]"}
{"level":"warn","time":"2026-12-13T03:35:35.681Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-ORDER_CAP-1797132935623-1be184-1797132935623-1be184","reason":"order_budget","limit":8000,"used":8000,"requested":2271,"dailyTokensUsed":"[redacted]"}
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts (6 tests) 84ms
 ✓ tests/integration/rls-defense-prototype.test.ts (3 tests) 78ms
 ✓ tests/integration/cart.test.ts (2 tests) 81ms
 ✓ tests/integration/newsletter.test.ts (8 tests) 73ms
 ✓ tests/integration/booking-preference.test.ts (4 tests) 68ms
 ✓ tests/integration/session-signing.test.ts (6 tests) 64ms
 ✓ tests/integration/payments-checkout.test.ts (2 tests) 71ms
 ✓ tests/integration/payments.test.ts (2 tests) 65ms
 ✓ tests/integration/product-customizations.test.ts (5 tests) 64ms
 ✓ tests/integration/conekta-webhook-secret.test.ts (2 tests) 45ms
 ✓ tests/integration/privacy-rectification.test.ts (6 tests) 54ms
 ✓ tests/integration/admin-rbac.test.ts (1 test) 50ms
{"level":"warn","time":"2026-12-13T03:35:36.717Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
{"level":"warn","time":"2026-12-13T03:35:36.730Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/worker-route.test.ts (1 test) 48ms
 ✓ tests/integration/webhooks.test.ts (2 tests) 53ms
 ✓ tests/integration/dashboard-sprint0.test.ts (8 tests) 51ms
 ✓ tests/integration/privacy-requests.test.ts (7 tests) 40ms
 ✓ tests/integration/deliverable-download-security.test.ts (3 tests) 23ms
 ✓ tests/integration/deliverables.test.ts (1 test) 35ms
{"level":"warn","time":"2026-12-13T03:35:37.153Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/ai-deliverables.test.ts (1 test) 35ms
 ✓ tests/integration/owner-governance.test.ts (6 tests) 37ms
 ✓ tests/integration/account-export.test.ts (4 tests) 37ms
 ✓ tests/integration/email-verification.test.ts (7 tests) 36ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx (36 tests) 16ms
 ✓ tests/integration/storage.test.ts (2 tests) 28ms
 ✓ tests/integration/contact-rate-limit.test.ts (9 tests) 32ms
 ✓ tests/integration/checkout.test.ts (1 test) 27ms
 ✓ tests/integration/booking-reminders.test.ts (1 test) 24ms
 ✓ tests/integration/collaborators.test.ts (2 tests) 24ms
 ✓ tests/integration/owner-bootstrap.test.ts (5 tests) 18ms
 ✓ tests/integration/inventory.test.ts (3 tests) 14ms
 ✓ tests/integration/jobs.test.ts (2 tests) 13ms
 ✓ tests/integration/maintenance-mode.test.ts (8 tests) 14ms
 ✓ tests/integration/checkout-identity.test.ts (3 tests) 11ms
 ✓ tests/integration/email.test.ts (1 test) 8ms
 ✓ tests/integration/post-payment-jobs.test.ts (1 test) 8ms
 ✓ tests/integration/booking-expiry.test.ts (1 test) 6ms
 ✓ tests/integration/db.test.ts (4 tests) 5ms
 ✓ tests/integration/admin-product.test.ts (1 test) 4ms

 Test Files  75 passed (75)
      Tests  558 passed (558)
   Start at  03:35:03
   Duration  34.60s (transform 2.23s, setup 121ms, collect 3.68s, tests 29.93s, environment 2ms, prepare 85ms)

    Integration Tests passed
--> Running Gate 5: Next.js App Router Build...

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 53ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 278ms
  Running TypeScript ...
  Finished TypeScript in 4.6s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 125ms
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

Running 147 tests using 1 worker

  ✓    1 [chromium] › tests/e2e/admin-arco.spec.ts:72:1 › records a rectification request and corrects an open order (2.3s)
  ✓    2 [chromium] › tests/e2e/admin-booking-preference.spec.ts:61:3 › per-user booking preference (ISS-216) › collaborator off hides My Sessions/My Calendar and the dashboard cards (3.1s)
  ✓    3 [chromium] › tests/e2e/admin-booking-preference.spec.ts:90:3 › per-user booking preference (ISS-216) › admin off hides only the personal surfaces, not admin Sessions or KPIs (2.4s)
  ✓    4 [chromium] › tests/e2e/admin-configuration.spec.ts:20:3 › Admin configuration E2E (ISS-182) › renders the three tiers and shows where each value comes from (1.1s)
  ✓    5 [chromium] › tests/e2e/admin-configuration.spec.ts:44:3 › Admin configuration E2E (ISS-182) › saves a budget change and applies it on the next request (2.3s)
  ✓    6 [chromium] › tests/e2e/admin-configuration.spec.ts:75:3 › Admin configuration E2E (ISS-182) › the module switch follows the stored value, not the environment (2.3s)
  ✓    7 [chromium] › tests/e2e/admin-configuration.spec.ts:111:3 › Admin configuration E2E (ISS-182) › rejects an out-of-range value and does not persist it (1.2s)
  ✓    8 [chromium] › tests/e2e/admin-configuration.spec.ts:123:3 › Admin configuration E2E (ISS-182) › the setup wizard surfaces the seeded configuration for review (1.5s)
  ✓    9 [chromium] › tests/e2e/admin-inventory.spec.ts:4:3 › Admin Backoffice Inventory Adjustment E2E › authenticates as admin, navigates to inventory, and updates stock level (893ms)
  ✓   10 [chromium] › tests/e2e/admin-list-pagination.spec.ts:51:1 › products and orders page real filtered rows; a changed filter resets the page (3.4s)
  ✓   11 [chromium] › tests/e2e/admin-list-pagination.spec.ts:84:1 › pending list query streams the loading contract on page/filter navigation (2.3s)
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
  ✓   13 [chromium] › tests/e2e/admin-ops.spec.ts:21:3 › Admin ops screens E2E (ISS-117 P2/P3) › admin sees sessions, customers, jobs, deliverables, newsletter (3.1s)
  ✓   14 [chromium] › tests/e2e/admin-ops.spec.ts:74:3 › Admin ops screens E2E (ISS-117 P2/P3) › the LLM costs page redirects anonymous visitors to login (384ms)
  ✓   15 [chromium] › tests/e2e/admin-ops.spec.ts:79:3 › Admin ops screens E2E (ISS-117 P2/P3) › collaborators are denied every ops screen (2.4s)
  ✓   16 [chromium] › tests/e2e/admin-order-detail.spec.ts:63:3 › Admin order detail E2E › finds, views, fulfills, and cancels an order (1.5s)
  ✓   17 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:21:3 › admin product import storage fallback (GH-213b) › falls back to multipart when storage returns 503 for <= 4 MB files (2.1s)
  ✓   18 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:75:3 › admin product import storage fallback (GH-213b) › refuses multipart fallback and shows storage error for > 4 MB files (2.5s)
  ✓   19 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:122:3 › admin product import storage fallback (GH-213b) › falls back to multipart when object preview returns 503 for <= 4 MB files (2.1s)
  ✓   20 [chromium] › tests/e2e/admin-product-import.spec.ts:21:3 › admin product import (ISS-213) › previews and imports a CSV catalog (1.9s)
  ✓   21 [chromium] › tests/e2e/admin-product-import.spec.ts:93:3 › admin product import (ISS-213) › requires confirmation before deactivating an omitted variant (2.2s)
  ✓   22 [chromium] › tests/e2e/admin-product-prompts.spec.ts:17:3 › Admin product edit — Prompts tab E2E › renders 5 drafts and supports copy + download (1.4s)
  ✓   23 [chromium] › tests/e2e/admin-product-prompts.spec.ts:66:3 › Admin product edit — Prompts tab E2E › denies collaborators the product edit screens (825ms)
  ✓   24 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:23:3 › sessions filter follows the URL › clearing the filter also clears the select (1.4s)
  ✓   25 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:37:3 › sessions filter follows the URL › submitting after a clear does not resurrect the old filter (1.7s)
  ✓   26 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:28:3 › admin setup reminder (ISS-216) › the owner sees a labelled setup badge, not a bare dot (687ms)
  ✓   27 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:40:3 › admin setup reminder (ISS-216) › the setup badge never claims completion when setup is unfinished (699ms)
  ✓   28 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:47:3 › admin setup reminder (ISS-216) › keeps the original data-incomplete marker on the setup link (665ms)
  ✓   29 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:54:3 › admin setup reminder (ISS-216) › the setup link still navigates and stays owner-only (1.3s)
  ✓   30 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:62:3 › admin setup reminder (ISS-216) › a non-owner never sees the setup entry at all (1.2s)
  ✓   31 [chromium] › tests/e2e/admin-sidebar.spec.ts:27:3 › admin sidebar hierarchy (ISS-215) › admin sees the ordered groups and a live active state (1.5s)
  ✓   32 [chromium] › tests/e2e/admin-sidebar.spec.ts:53:3 › admin sidebar hierarchy (ISS-215) › active state follows client-side navigation (1.2s)
  ✓   33 [chromium] › tests/e2e/admin-sidebar.spec.ts:62:3 › admin sidebar hierarchy (ISS-215) › operations is collapsed unless one of its children is active (1.6s)
  ✓   34 [chromium] › tests/e2e/admin-sidebar.spec.ts:72:3 › admin sidebar hierarchy (ISS-215) › collaborator sees only overview, sales, and account (1.0s)
  ✓   35 [chromium] › tests/e2e/admin-sidebar.spec.ts:84:3 › admin sidebar hierarchy (ISS-215) › owner sees the owner secondary group and the admin groups (986ms)
  ✓   36 [chromium] › tests/e2e/admin-sidebar.spec.ts:93:3 › admin sidebar hierarchy (ISS-215) › mobile rail keeps the same groups and test ids (1.1s)
  ✓   37 [chromium] › tests/e2e/admin.spec.ts:5:3 › Admin Backoffice E2E › allows admin to log in and view inventory dashboard (725ms)
  ✓   38 [chromium] › tests/e2e/admin.spec.ts:17:3 › Admin Backoffice E2E › density control applies compact mode and persists it across reloads (1.1s)
  ✓   39 [chromium] › tests/e2e/auth.spec.ts:4:3 › Authentication E2E › allows customer to log in and redirects appropriately (642ms)
  ✓   40 [chromium] › tests/e2e/auth.spec.ts:16:3 › Authentication E2E › rejects unauthorized access to admin dashboard (378ms)
  ✓   41 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › minimal-mono light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   42 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › minimal-mono dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   43 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › warm-editorial light: interactive Card text and focus contrast on default and inverse surfaces (1.6s)
  ✓   44 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › warm-editorial dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   45 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › cyber-modern light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   46 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › cyber-modern dark: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   47 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › atelier-sample light: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   48 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › atelier-sample dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   49 [chromium] › tests/e2e/catalog-pagination.spec.ts:81:3 › Catalog pagination (ISS-190) › splits the result set into 24 + 6 with no overlap (736ms)
  ✓   50 [chromium] › tests/e2e/catalog-pagination.spec.ts:111:3 › Catalog pagination (ISS-190) › preserves the search and sort when paging (728ms)
  ✓   51 [chromium] › tests/e2e/catalog-pagination.spec.ts:135:3 › Catalog pagination (ISS-190) › applying a filter resets to page 1 (794ms)
  ✓   52 [chromium] › tests/e2e/catalog-pagination.spec.ts:150:3 › Catalog pagination (ISS-190) › shows an honest out-of-range state instead of a fake empty catalog (656ms)
  ✓   53 [chromium] › tests/e2e/catalog-pagination.spec.ts:168:3 › Catalog pagination (ISS-190) › normalizes an invalid page value to page 1 (383ms)
  ✓   54 [chromium] › tests/e2e/catalog-pagination.spec.ts:176:3 › Catalog pagination (ISS-190) › keeps the two empty states distinct (517ms)
  ✓   55 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:24:3 › Catalog sale pricing & attribute facets (ISS-113) › shows a sale badge on the discounted seeded product card (416ms)
  ✓   56 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:36:3 › Catalog sale pricing & attribute facets (ISS-113) › shows no sale badge on a product without a compare-at price (381ms)
  ✓   57 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:45:3 › Catalog sale pricing & attribute facets (ISS-113) › filters the catalog by public attribute facets (834ms)
  ✓   58 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:64:3 › Catalog sale pricing & attribute facets (ISS-113) › PDP renders the sale block and the attributes spec list (536ms)
  ✓   59 [chromium] › tests/e2e/checkout-consent.spec.ts:3:1 › checkout rejects missing consent even after browser validation is bypassed (1.6s)
  ✓   60 [chromium] › tests/e2e/checkout-journey.spec.ts:4:3 › Full Checkout & Order Confirmation E2E › completes end-to-end checkout and lands on order confirmation (1.1s)
  ✓   61 [chromium] › tests/e2e/checkout-payment-states.spec.ts:27:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_failed banner and keeps the form retryable (841ms)
  ✓   62 [chromium] › tests/e2e/checkout-payment-states.spec.ts:41:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner (698ms)
  ✓   63 [chromium] › tests/e2e/checkout-payment-states.spec.ts:51:3 › Checkout payment states (ISS-105 client half) › ignores payment params outside the allowlist (753ms)
  ✓   64 [chromium] › tests/e2e/checkout-payment-states.spec.ts:57:3 › Checkout payment states (ISS-105 client half) › unconfigured checkout lands on confirmation with the not-configured notice (1.2s)
  ✓   65 [chromium] › tests/e2e/contact-admin.spec.ts:16:3 › Contact inbox (ISS-167) › submitting the contact form persists the enquiry and it reaches the admin inbox (2.0s)
  ✓   66 [chromium] › tests/e2e/contact-admin.spec.ts:74:3 › Contact inbox (ISS-167) › admin can note, reply, assign, tag, filter and export (5.1s)
  ✓   67 [chromium] › tests/e2e/contact-admin.spec.ts:165:3 › Contact inbox (ISS-167) › honeypot submissions are dropped silently and never stored (1.4s)
  ✓   68 [chromium] › tests/e2e/iss-202-forms.spec.ts:17:1 › registration retains required fields and password validation (462ms)
  ✓   69 [chromium] › tests/e2e/iss-202-forms.spec.ts:29:1 › setup remains owner-only and renders its disclaimer (1.6s)
  ✓   70 [chromium] › tests/e2e/iss-202-forms.spec.ts:41:1 › admin creates a product with extended fields (1.3s)
  ✓   71 [chromium] › tests/e2e/iss-202-forms.spec.ts:85:1 › admin create and edit reject blank titles and store trimmed Unicode (6.6s)
  ✓   72 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six en documents with explicit draft status and footer links (1.6s)
  ✓   73 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six es-MX documents with explicit draft status and footer links (1.5s)
  ✓   74 [chromium] › tests/e2e/legal-pages.spec.ts:42:3 › Public legal documents (LEG-AC-02–05/11) › preserves cookie preferences after moving the document to server rendering (513ms)
  ✓   75 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:29:3 › Newsletter unsubscribe (ISS-127) › GET shows a masked confirmation without mutating; POST is idempotent (982ms)
  ✓   76 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:80:3 › Newsletter unsubscribe (ISS-127) › reports an address that was never subscribed as nothing to do (494ms)
  ✓   77 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:91:3 › Newsletter unsubscribe (ISS-127) › rejects a tampered token with its own explanation (345ms)
  ✓   78 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:103:3 › Newsletter unsubscribe (ISS-127) › explains an expired link instead of failing silently (333ms)
  ✓   79 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:119:3 › Newsletter unsubscribe (ISS-127) › is not indexable (119ms)
  ✓   80 [chromium] › tests/e2e/privacy-rights.spec.ts:22:3 › Privacy rights E2E › shows the email and deletion panels (786ms)
  ✓   81 [chromium] › tests/e2e/privacy-rights.spec.ts:28:3 › Privacy rights E2E › requests and cancels account deletion during the grace period (1.1s)
  ✓   82 [chromium] › tests/e2e/product-visibility-no-redeploy.spec.ts:32:3 › Admin-created products are visible without a redeploy › a product created in the admin appears on home, catalog page 1 and its PDP (1.9s)
  ✓   83 [chromium] › tests/e2e/seo-metadata.spec.ts:10:3 › SEO metadata, sitemap & robots (ISS-114) › serves /sitemap.xml with locale-prefixed product URLs and lastmod (104ms)
  ✓   84 [chromium] › tests/e2e/seo-metadata.spec.ts:25:3 › SEO metadata, sitemap & robots (ISS-114) › serves /robots.txt with the sensitive-route policy and sitemap reference (93ms)
  ✓   85 [chromium] › tests/e2e/seo-metadata.spec.ts:43:3 › SEO metadata, sitemap & robots (ISS-114) › PDP renders Product+Breadcrumb JSON-LD and OG/Twitter/canonical metadata (381ms)
  ✓   86 [chromium] › tests/e2e/seo-metadata.spec.ts:103:3 › SEO metadata, sitemap & robots (ISS-114) › catalog has one heading and ItemList in SSR and the settled DOM (516ms)
  ✓   87 [chromium] › tests/e2e/seo-metadata.spec.ts:119:3 › SEO metadata, sitemap & robots (ISS-114) › newsletter submit shows the success state (725ms)
[WebServer] {"level":"warn","time":"2026-12-13T03:37:45.923Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   88 [chromium] › tests/e2e/status-page.spec.ts:13:3 › Status page (ISS-164) › is public, reachable without a session, and names every component (380ms)
[WebServer] {"level":"warn","time":"2026-12-13T03:37:46.581Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   89 [chromium] › tests/e2e/status-page.spec.ts:33:3 › Status page (ISS-164) › is linked from the footer so it can be found without a URL (486ms)
[WebServer] {"level":"warn","time":"2026-12-13T03:37:47.062Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   90 [chromium] › tests/e2e/status-page.spec.ts:46:3 › Status page (ISS-164) › has a Spanish page and links it from the Spanish footer (584ms)
[WebServer] {"level":"warn","time":"2026-12-13T03:37:47.947Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   91 [chromium] › tests/e2e/status-page.spec.ts:60:3 › Status page (ISS-164) › renders for a signed-in visitor (842ms)
  ✓   92 [chromium] › tests/e2e/storefront.spec.ts:14:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders the localized home title in Spanish (395ms)
  ✓   93 [chromium] › tests/e2e/storefront.spec.ts:19:3 › Storefront Purchasing Journey & Cart Drawer E2E › accepts a custom home title but rejects a layout fallback or missing title (444ms)
  ✓   94 [chromium] › tests/e2e/storefront.spec.ts:37:3 › Storefront Purchasing Journey & Cart Drawer E2E › navigates landing page, views rich PDP, adds to cart (opening drawer), and visits cart (1.0s)
  ✓   95 [chromium] › tests/e2e/storefront.spec.ts:78:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders public institutional & legal pages and submits contact form (2.3s)
  ✓   96 [chromium] › tests/e2e/storefront.spec.ts:122:3 › Storefront Purchasing Journey & Cart Drawer E2E › shows the localized recovery link for an unknown storefront route (439ms)
  ✓   97 [chromium] › tests/e2e/streaming.spec.ts:5:3 › streamed-content assertion readiness › waits for a staged React segment to be removed (109ms)
  ✓   98 [chromium] › tests/e2e/streaming.spec.ts:15:3 › streamed-content assertion readiness › does not hide persistent duplicate headings or JSON-LD (298ms)
  ✓   99 [chromium] › tests/e2e/theme-fallback.spec.ts:4:3 › Theming fallback (no pack active) › renders the default hero, not a slot override (352ms)
[WebServer] {"level":"warn","time":"2026-12-13T03:37:54.462Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓  100 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (1.3s)
  -  101 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  -  102 [chromium] › tests/e2e/theme-override.spec.ts:207:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -  103 [chromium] › tests/e2e/theme-override.spec.ts:232:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back
  ✓  104 [chromium] › tests/e2e/theme-token-contract.spec.ts:46:3 › Generated theme token runtime contract › server cookies switch shell and controls across presets/modes and survive reload without style injection (824ms)
[WebServer] {"level":"warn","time":"2026-12-13T03:37:55.814Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓  105 [chromium] › tests/e2e/theme-token-contract.spec.ts:88:3 › Generated theme token runtime contract › unknown cookies fall back to the configured preset and valid mode defaults (381ms)
  ✓  106 [chromium] › tests/e2e/theme-token-contract.spec.ts:102:3 › Default storefront mode › no cookie ignores the dark OS preference and defaults to light (380ms)
  ✓  107 [chromium] › tests/e2e/theme-token-contract.spec.ts:111:3 › Default storefront mode › an explicit system mode still follows the dark OS preference (421ms)
  ✓  108 [chromium] › tests/e2e/admin-list-recovery.spec.ts:23:1 › missing admin detail records retain HTTP 404 before any fallback streams (1.8s)
  ✓  109 [chromium] › tests/e2e/admin-list-recovery.spec.ts:38:1 › existing detail records still render after the pre-stream lookup (1.4s)
  ✓  110 [chromium] › tests/e2e/admin-list-recovery.spec.ts:73:1 › retry re-runs the real server query and recovers after the database fault clears (831ms)
  ✓  111 [chromium] › tests/e2e/admin-list-recovery.spec.ts:111:1 › capability denials are HTTP redirects before list loading can stream (584ms)
  ✓  112 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:51:1 › two tabs submit only intentional edits and keep both changes on the same tier (2.2s)
  ✓  113 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:83:1 › a stale edit cannot overwrite another tab; reload before explicitly restoring defaults (2.6s)
  ✓  114 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:122:1 › a failed editor read never turns defaults into an editable baseline (954ms)
  ✓  115 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:143:1 › an audit failure rolls back the value, preserves the draft and permits one retry (755ms)
  ✓  116 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:167:1 › a session lost after load cannot save the draft (637ms)
  ✓  117 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:180:1 › a simulated refresh-pending result offers refresh only after a real commit (1.0s)
  ✓  118 [chromium] › tests/e2e/legal-owner.spec.ts:59:1 › owner reviews, edits, withdraws and restores without silently republishing; shared legal DB stays untouched (8.0s)
  ✓  119 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › admin session cannot read either owner page or see owner navigation (873ms)
  ✓  120 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › customer session cannot read either owner page or see owner navigation (633ms)
  ✓  121 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › collaborator session cannot read either owner page or see owner navigation (838ms)
  ✓  122 [chromium] › tests/e2e/product-image-identity.spec.ts:22:1 › a mixed-case upload has one stable URL in the editor, product metadata and JSON-LD (1.1s)
  ✓  123 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.8s)
  ✓  124 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › en: follow books-only and matching category links through deactivation and deletion (6.2s)
  ✓  125 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › en: #275 display variant, real stock and display-only fallback (3.0s)
  ✓  126 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.3s)
  ✓  127 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.4s)
  ✓  128 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › es-MX: #275 display variant, real stock and display-only fallback (2.8s)
  ✓  129 [chromium] › tests/e2e/checkout-country.spec.ts:24:3 › en: correct an invalid country inline and place exactly one order (3.0s)
  ✓  130 [chromium] › tests/e2e/checkout-country.spec.ts:24:3 › es-MX: correct an invalid country inline and place exactly one order (2.4s)
  ✓  131 [chromium] › tests/e2e/legal-outage.spec.ts:7:1 › cold-start legal settings failure keeps statutory disclosure visible instead of assuming MX is off (1.2s)
  ✓  132 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.7s)
  ✓  133 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (347ms)
  ✓  134 [chromium] › tests/e2e/locale-profiles.spec.ts:312:5 › en prefixed › keeps admin and account authorization on canonical URLs (3.0s)
  ✓  135 [chromium] › tests/e2e/locale-profiles.spec.ts:393:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.2s)
  ✓  136 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (3.8s)
  ✓  137 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (385ms)
  ✓  138 [chromium] › tests/e2e/locale-profiles.spec.ts:312:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (2.7s)
  ✓  139 [chromium] › tests/e2e/locale-profiles.spec.ts:393:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓  140 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › en contact: reading privacy is not consent; server rejects a missing checkbox (2.8s)
  ✓  141 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › en newsletter: reading privacy is not consent; server rejects a missing checkbox (2.3s)
  ✓  142 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › es-MX contact: reading privacy is not consent; server rejects a missing checkbox (2.2s)
  ✓  143 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › es-MX newsletter: reading privacy is not consent; server rejects a missing checkbox (2.2s)
  ✓  144 [chromium] › tests/e2e/product-media.spec.ts:67:3 › 375px: 4:3 product media and unclipped badges with initials and images (2.3s)
  ✓  145 [chromium] › tests/e2e/product-media.spec.ts:67:3 › 1440px: 4:3 product media and unclipped badges with initials and images (2.3s)
  ✓  146 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Release smoke › checks the built page profile, disabled URLs and admin login (927ms)
  ✓  147 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (506ms)

  3 skipped
  144 passed (4.0m)
    End-to-End Browser Journeys passed
--> Running Gate 6b: Themed Override E2E...

> commerce-starter@0.1.0 test:e2e:theme:screens
> bash scripts/theming/e2e-packs.sh

--> themed E2E: THEME_PACKS=atelier-sample

Running 10 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.9s)
  ✓   2 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › en: follow books-only and matching category links through deactivation and deletion (7.4s)
  ✓   3 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › en: #275 display variant, real stock and display-only fallback (3.3s)
  ✓   4 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.6s)
  ✓   5 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › es-MX: follow books-only and matching category links through deactivation and deletion (5.8s)
  ✓   6 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › es-MX: #275 display variant, real stock and display-only fallback (3.2s)
  ✓   7 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (2.0s)
  ✓   8 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override (449ms)
  -   9 [chromium] › tests/e2e/theme-override.spec.ts:207:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -  10 [chromium] › tests/e2e/theme-override.spec.ts:232:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back

  2 skipped
  8 passed (29.9s)
--> themed E2E: THEME_PACKS=editorial-reference

Running 10 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.6s)
  ✓   2 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › en: follow books-only and matching category links through deactivation and deletion (5.4s)
  ✓   3 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › en: #275 display variant, real stock and display-only fallback (3.2s)
  ✓   4 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.2s)
  ✓   5 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.9s)
  ✓   6 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › es-MX: #275 display variant, real stock and display-only fallback (3.3s)
  ✓   7 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (1.7s)
  -   8 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  ✓   9 [chromium] › tests/e2e/theme-override.spec.ts:207:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window (852ms)
  ✓  10 [chromium] › tests/e2e/theme-override.spec.ts:232:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back (567ms)

  1 skipped
  9 passed (28.9s)
    Themed Override E2E passed
ALL 9 VERIFICATION STAGES PASSED! Verification written to reports/FINAL_RELEASE_REPORT.md (copied to reports/latest.md)
```

## Appended 2026-12-13T03:40:46.234Z

- **command**: `cat reports/latest.md`
- **exit**: 0

```text
# Milestone Release & Verification Report

Started: 2026-12-13 03:34:38 UTC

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

## Appended 2026-12-13T03:41:13.976Z

- **command**: `git rev-parse HEAD && git status --porcelain && npx vitest run tests/unit/pdp-split.test.tsx tests/integration/catalog-storefront.test.ts --reporter verbose 2>&1`
- **exit**: 0

```text
6c8d55f6ed0fe706ad50b103a95c2622fed62bb8
?? docs/planning/issues/GH-275-shared-storefront.md

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > excludes archived products from every query 29ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > searches title and description case-insensitively 11ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > does not treat wildcard characters in the search as wildcards 12ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > survives injection-shaped search input 8ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters by category and product type 12ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters by attribute facets case-insensitively and ANDs them 7ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: filtering (ISS-190 SR-AC-04) > filters on the display variant's stock 14ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: sorting (ISS-190 SR-AC-04) > orders featured and newest identically, newest-first, with an id tie-break 7ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: sorting (ISS-190 SR-AC-04) > orders by display-variant price with a deterministic tie-break 17ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > partitions the full result set across pages without duplicates 11ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > keeps the same partition under every sort 29ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > reports an honest total on an out-of-range page 5ms
 ✓ tests/integration/catalog-storefront.test.ts > catalog browse: pagination (ISS-190 SR-AC-05) > reports zero for an empty filtered result without a row query 1ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: inactive-first 16ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: all-inactive 10ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: variant-tie 10ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275 MED-05: one identity, price, currency and stock on all three surfaces: no-inventory 10ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275: never counts inactive stock or another variant's stock for inStock=1 10ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > #275: keeps active and retired choices in one PDP read and archived products hidden 17ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > prefers the active variant even when an inactive one was created first 3ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > falls back to the first variant when every variant is inactive 3ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > treats a missing inventory row as zero stock 3ms
 ✓ tests/integration/catalog-storefront.test.ts > display variant rule (ISS-190 decision 5) > uses the same display variant on the home strip as in the catalog 6ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > loads a catalog page in a constant number of statements 38ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > adds no statements for filters, sorts or the stock join 119ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > loads the home strip in one relational read 10ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > keeps the statement count flat as fixture rows grow 31ms
 ✓ tests/integration/catalog-storefront.test.ts > statement counts (ISS-190 SR-AC-02/03, AC-08) > reports counts for a filtered page with the stock lateral 14ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > excludes newer legacy blanks before the featured limit, not from the catalog 28ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > does not advertise or match inactive categories, but keeps their products browsable 11ms
 ✓ tests/integration/catalog-storefront.test.ts > #275 storefront eligibility > checks category eligibility before the landing limit, outside the featured window 22ms
 ✓ tests/integration/catalog-storefront.test.ts > cleanup guard > only ever wrote prefixed fixture rows 1ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > keeps the client controller below the surface budget and delegates all four regions 29ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > #275: keeps the retired display price but no action, selected ID, booking or sale 3ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > renders localized gallery semantics and stock state 0ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > keeps sale, variant, customization, quantity, and stock behavior in the buy box 3ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > renders specifications and supplemental details without commerce mutations 1ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > omits the booking region when no server-rendered picker is applicable 0ms

 Test Files  2 passed (2)
      Tests  38 passed (38)
   Start at  03:40:50
   Duration  2.19s (transform 281ms, setup 24ms, collect 805ms, tests 998ms, environment 0ms, prepare 125ms)
```

## Appended 2026-12-13T03:41:13.976Z

- **command**: `npx playwright test tests/e2e/catalog-promotions.spec.ts -g '#275 display' --retries=0 --repeat-each=2 2>&1`
- **exit**: 0

```text

Running 4 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › en: #275 display variant, real stock and display-only fallback (4.1s)
  ✓  2 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › es-MX: #275 display variant, real stock and display-only fallback (3.5s)
  ✓  3 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › en: #275 display variant, real stock and display-only fallback (4.3s)
  ✓  4 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › es-MX: #275 display variant, real stock and display-only fallback (3.1s)

  4 passed (20.6s)
```

## Appended 2026-12-13T04:20:32.004Z

- **command**: `git rev-parse HEAD && git status --porcelain && npm run verify 2>&1`
- **exit**: 1

```text
3282872f35b4241c7b4d489209f962e78b3d6d35
?? docs/planning/issues/GH-275-shared-storefront.md

> commerce-starter@0.1.0 verify
> bash scripts/verify.sh

Commerce Starter verification — 2026-12-13 03:55:53 UTC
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

 ✓ tests/unit/iss-156-access-inventory.test.ts (5 tests) 1088ms
   ✓ ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class  1055ms
 ✓ tests/unit/register-role-guard.test.ts (9 tests) 568ms
   ✓ registerUser role guard > exposes an explicit allowlist that excludes owner and collaborator  480ms
 ✓ tests/unit/verify.test.ts (14 tests) 332ms
 ✓ tests/unit/locale-profiles.test.ts (25 tests) 328ms
 ✓ tests/unit/design-tokens.test.ts (276 tests) 253ms
 ✓ tests/unit/other-boundary-security.test.ts (4 tests) 212ms
 ✓ tests/unit/deliverable-download-boundaries.test.ts (4 tests) 225ms
 ✓ tests/unit/settings-audit.test.ts (9 tests) 96ms
stderr | tests/unit/admin-list-pagination.test.tsx > admin list routes execute SQL windows (real Drizzle query builder) > sessions requests 25 rows + lookahead, with offset and deterministic order
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/unit/admin-list-pagination.test.tsx (48 tests) 95ms
 ✓ tests/unit/storefront-smoke.test.ts (23 tests) 81ms
 ✓ tests/unit/newsletter-welcome-fail-closed.test.ts (4 tests) 28ms
 ✓ tests/unit/surfaces/admin-contract.test.tsx (65 tests) 77ms
 ✓ tests/unit/email-scope-guards.test.ts (6 tests) 64ms
 ✓ tests/unit/email.test.ts (6 tests) 67ms
 ✓ tests/unit/i18n.test.ts (4 tests) 45ms
 ✓ tests/unit/catalog-import-parser.test.ts (14 tests) 40ms
 ✓ tests/unit/surfaces/palette-gate.test.ts (18 tests) 36ms
 ✓ tests/unit/role-source-static.test.ts (6 tests) 42ms
 ✓ tests/unit/pdp-split.test.tsx (11 tests) 37ms
 ✓ tests/unit/legal-compliance.test.tsx (30 tests) 37ms
 ✓ tests/unit/component-catalog.test.ts (9 tests) 34ms
 ✓ tests/unit/components/form-controls.test.tsx (52 tests) 23ms
 ✓ tests/unit/settings-registry.test.ts (16 tests) 26ms
 ✓ tests/unit/storefront-facts.test.tsx (9 tests) 34ms
 ✓ tests/unit/platform-status.test.ts (11 tests) 23ms
 ✓ tests/unit/empty-states/states.test.tsx (40 tests) 23ms
 ✓ tests/unit/storefront-slot-usage.test.ts (14 tests) 23ms
 ✓ tests/unit/availability-time.test.ts (15 tests) 17ms
stderr | tests/unit/components/button.test.tsx > Button > forwards rest props and refs to the native button
A button can only specify a formAction along with type="submit" or no type.

 ✓ tests/unit/components/button.test.tsx (33 tests) 14ms
 ✓ tests/unit/components/display.test.tsx (43 tests) 15ms
 ✓ tests/unit/ready-llm-config.test.ts (5 tests) 23ms
 ✓ tests/unit/legal-review.test.tsx (9 tests) 11ms
{"level":"warn","time":"2026-12-13T03:56:13.074Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"LLM endpoint returned HTTP 500"}
{"level":"warn","time":"2026-12-13T03:56:13.075Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T03:56:13.076Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T03:56:13.077Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider refused: cleartext_credential"}
{"level":"warn","time":"2026-12-13T03:56:13.078Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/unit/ai-deliverables-adapter-costs.test.ts (9 tests) 16ms
 ✓ tests/unit/push-env.test.ts (42 tests) 15ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx (5 tests) 14ms
 ✓ tests/unit/compliance-rendering.test.tsx (5 tests) 10ms
 ✓ tests/unit/release-audit-checks.test.ts (38 tests) 13ms
 ✓ tests/unit/components/atom-contract.test.ts (16 tests) 13ms
 ✓ tests/unit/deploy-vercel.test.ts (26 tests) 12ms
 ✓ tests/unit/empty-states/image-upload.test.ts (33 tests) 12ms
 ✓ tests/unit/llm-config.test.ts (22 tests) 32ms
 ✓ tests/unit/product-create-action.test.ts (16 tests) 10ms
 ✓ tests/unit/booking-action-error-security.test.ts (1 test) 8ms
 ✓ tests/unit/checkout-country.test.ts (30 tests) 7ms
 ✓ tests/unit/storage-presign.test.ts (3 tests) 10ms
 ✓ tests/unit/headless-cors.test.ts (9 tests) 9ms
 ✓ tests/unit/checkout-navigation.test.ts (8 tests) 1ms
 ✓ tests/unit/surfaces/admin-nav.test.tsx (7 tests) 11ms
 ✓ tests/unit/components/structure.test.tsx (19 tests) 8ms
 ✓ tests/unit/ai-deliverables-handler.test.ts (4 tests) 8ms
 ✓ tests/unit/csp-middleware.test.ts (9 tests) 8ms
 ✓ tests/unit/compliance-registry.test.ts (14 tests) 7ms
 ✓ tests/unit/compliance-readiness.test.ts (25 tests) 9ms
 ✓ tests/unit/backup-security.test.ts (5 tests) 8ms
 ✓ tests/unit/commerce-screen-defaults.test.tsx (19 tests) 9ms
 ✓ tests/unit/deploy-iss159.test.ts (22 tests) 8ms
 ✓ tests/unit/contact-newsletter-actions.test.ts (5 tests) 7ms
 ✓ tests/unit/payments-outbound.test.ts (19 tests) 7ms
 ✓ tests/unit/seo.test.ts (18 tests) 5ms
 ✓ tests/unit/ai-deliverables.test.ts (3 tests) 8ms
 ✓ tests/unit/product-create-page.test.ts (2 tests) 6ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts (9 tests) 6ms
 ✓ tests/unit/marketing-prompts.test.ts (10 tests) 5ms
 ✓ tests/unit/rls-migration-safety.test.ts (8 tests) 6ms
 ✓ tests/unit/theme-activation.test.ts (9 tests) 7ms
 ✓ tests/unit/rejection-limiter.test.ts (3 tests) 5ms
 ✓ tests/unit/smoke.test.ts (17 tests) 2ms
 ✓ tests/unit/email-provider.test.ts (22 tests) 5ms
 ✓ tests/unit/theming.test.ts (4 tests) 5ms
 ✓ tests/unit/unsubscribe-token.test.ts (19 tests) 5ms
 ✓ tests/unit/evidence-hygiene.test.ts (11 tests) 4ms
 ✓ tests/unit/openapi-spec.test.ts (11 tests) 5ms
 ✓ tests/unit/catalog-browse-filters.test.ts (23 tests) 5ms
 ✓ tests/unit/zod4-compat.test.ts (4 tests) 4ms
 ✓ tests/unit/local-provider.test.ts (53 tests) 4ms
 ✓ tests/unit/compliance-source-static.test.ts (9 tests) 4ms
 ✓ tests/unit/no-pii-logs.test.ts (7 tests) 4ms
 ✓ tests/unit/incident-drill.test.ts (14 tests) 4ms
 ✓ tests/unit/ai-deliverables-cost-controls.test.ts (23 tests) 4ms
 ✓ tests/unit/pg-error-unwrap.test.ts (7 tests) 4ms
 ✓ tests/unit/logger.test.ts (3 tests) 3ms
 ✓ tests/unit/migration-safety.test.ts (15 tests) 3ms
 ✓ tests/unit/email-transport.test.ts (10 tests) 4ms
 ✓ tests/unit/newsletter-csv.test.ts (9 tests) 4ms
 ✓ tests/unit/payments.test.ts (9 tests) 3ms
 ✓ tests/unit/product-customizations.test.ts (10 tests) 3ms
 ✓ tests/unit/order-proof.test.ts (12 tests) 3ms
 ✓ tests/unit/contact-inbox.test.ts (11 tests) 3ms
 ✓ tests/unit/catalog-import-object-key.test.ts (5 tests) 3ms
 ✓ tests/unit/rate-limit-buckets.test.ts (11 tests) 2ms
 ✓ tests/unit/settings-values.test.ts (13 tests) 3ms
 ✓ tests/unit/deploy-preflight.test.ts (18 tests) 3ms
 ✓ tests/unit/env-template-docs.test.ts (12 tests) 2ms
 ✓ tests/unit/session-token.test.ts (10 tests) 2ms
 ✓ tests/unit/deploy-rollback-policy.test.ts (12 tests) 2ms
 ✓ tests/unit/privacy-export.test.ts (4 tests) 2ms
 ✓ tests/unit/api-error-security.test.ts (6 tests) 2ms
 ✓ tests/unit/theme-pack.test.ts (3 tests) 2ms
 ✓ tests/unit/design-system-gate.test.ts (6 tests) 2ms
 ✓ tests/unit/components/cn.test.ts (8 tests) 2ms
 ✓ tests/unit/csp.test.ts (8 tests) 2ms
 ✓ tests/unit/pricing.test.ts (7 tests) 2ms
 ✓ tests/unit/contact-reconcile-args.test.ts (8 tests) 2ms
 ✓ tests/unit/i18n-scanner.test.ts (6 tests) 2ms
 ✓ tests/unit/migrate-contract-guard.test.ts (3 tests) 2ms
 ✓ tests/unit/production-guard.test.ts (7 tests) 2ms
 ✓ tests/unit/totp.test.ts (4 tests) 2ms
 ✓ tests/unit/availability-windows.test.ts (10 tests) 2ms
 ✓ tests/unit/order-authorization.test.ts (14 tests) 2ms
 ✓ tests/unit/worker-route.test.ts (3 tests) 4ms
 ✓ tests/unit/order-proof-env-guard.test.ts (6 tests) 1ms
 ✓ tests/unit/owner-claim.test.ts (6 tests) 1ms
 ✓ tests/unit/setup-wizard.test.ts (7 tests) 1ms
 ✓ tests/unit/db-urls.test.ts (8 tests) 1ms
 ✓ tests/unit/privacy-response-templates.test.ts (3 tests) 1ms
 ✓ tests/unit/deploy-ci-assert.test.ts (6 tests) 1ms
 ✓ tests/unit/catalog-import-token.test.ts (3 tests) 1ms
 ✓ tests/unit/csp-report.test.ts (4 tests) 1ms
 ✓ tests/unit/session-revocation-form.test.tsx (1 test) 1ms
 ✓ tests/unit/checkout-identity-source.test.ts (6 tests) 1ms
 ✓ tests/unit/screen-props.test.ts (4 tests) 1ms
 ✓ tests/unit/e2e-db-target.test.ts (6 tests) 1ms
 ✓ tests/unit/permissions.test.ts (5 tests) 1ms
 ✓ tests/unit/migration-phase.test.ts (5 tests) 1ms
 ✓ tests/unit/direct-database-url.test.ts (4 tests) 1ms
 ✓ tests/unit/owner-governance.test.ts (7 tests) 1ms
 ✓ tests/unit/contact-delivery-freeze.test.ts (5 tests) 1ms
 ✓ tests/unit/privacy-deletion.test.ts (5 tests) 1ms
 ✓ tests/unit/settings-form-labels.test.tsx (5 tests) 1ms
 ✓ tests/unit/deliverable-authorization.test.ts (4 tests) 1ms
 ✓ tests/unit/booking-slots.test.ts (2 tests) 1ms
 ✓ tests/unit/jitsi.test.ts (3 tests) 1ms
 ✓ tests/unit/screen-registry.test.ts (4 tests) 1ms
 ✓ tests/unit/deploy-state.test.ts (4 tests) 1ms
 ✓ tests/unit/db-url-usage.test.ts (8 tests) 1ms
 ✓ tests/unit/booking-0021-cutover.test.ts (2 tests) 1ms
 ✓ tests/unit/status-database-free-path.test.ts (4 tests) 1ms
 ✓ tests/unit/privacy-requests.test.ts (3 tests) 1ms
 ✓ tests/unit/surfaces/setup-nav-badge.test.ts (5 tests) 1ms
 ✓ tests/unit/privacy-business-days.test.ts (5 tests) 1ms
 ✓ tests/unit/db-client-options.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-migration-phase.test.ts (1 test) 1ms
 ✓ tests/unit/privacy-retention-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/store-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-errors.test.ts (3 tests) 1ms
 ✓ tests/unit/legal-disclaimer.test.ts (3 tests) 0ms
 ✓ tests/unit/booking-state-machine.test.ts (3 tests) 1ms
 ✓ tests/unit/n1-contract-check.test.ts (3 tests) 1ms
 ✓ tests/unit/deploy-evidence.test.ts (4 tests) 3ms
 ✓ tests/unit/postgres-js-url.test.ts (3 tests) 0ms
 ✓ tests/unit/privacy-rectification.test.ts (2 tests) 0ms
 ✓ tests/unit/pagination-policy.test.ts (2 tests) 0ms
 ✓ tests/unit/drill-cli.test.ts (2 tests) 0ms
 ✓ tests/unit/booking-preference.test.ts (2 tests) 0ms
 ✓ tests/unit/storage.test.ts (1 test) 0ms
 ✓ tests/unit/jobs.test.ts (1 test) 0ms

 Test Files  156 passed (156)
      Tests  1970 passed (1970)
   Start at  03:56:06
   Duration  10.39s (transform 2.42s, setup 158ms, collect 4.27s, tests 4.51s, environment 4ms, prepare 94ms)

    Unit Tests passed
--> Running Gate 4: Integration Tests...

> commerce-starter@0.1.0 test:integration
> vitest run tests/integration


 RUN  v3.2.7 /home/user/com

 ❯ tests/integration/legal-release.test.ts (7 tests | 1 failed) 10317ms
   ✓ ISS-126 real PostgreSQL optimistic concurrency > allows exactly one of two simultaneous identity writes and one of two document writes 26ms
   ✓ CAS permits exactly one concurrent archived-to-draft recovery, with one audit and an immutable boundary 22ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > exits zero for demo drafts and one for the same live fixture, with a report  835ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > blocks missing MX fields, placeholders and unreviewed publications, then passes complete reviewed live data  1060ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > returns BLOCK for unreachable DB or missing settings instead of inventing demo mode  744ms
   × ISS-126 real CLI mode fixtures and release propagation > release-audit writes the legal BLOCK section and exits nonzero; existing gates still execute 7513ms
     → Test timed out in 90000ms.
If this is a long-running test, pass a timeout value as the last argument or configure it globally with "testTimeout".
   ✓ preflight legal reads still work on schema 0007 before the additive revision migration 43ms
{"level":"warn","time":"2026-12-13T04:20:06.760Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T04:20:07.147Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T04:20:08.117Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
 ✓ tests/integration/legal-bootstrap.test.ts (4 tests) 2817ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > blocks the pending audit contract while recording the legal bootstrap deferral  873ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > makes the mandatory post-migration gate decisive: missing settings BLOCK, seeded demo WARN, live drafts BLOCK, reviewed live PASS  1568ms
 ✓ tests/integration/release-audit.test.ts (4 tests) 1521ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > env-contract exits 0 on a valid production env and 1 on a missing BLOCK var  451ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > security-smoke exits 1 on a seeded secret log and 0 on a clean tree  383ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > migration-safety fixture exits 1 without an allow-destructive comment and 0 with it  340ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > verification-debt exits 1 with an open row and 0 when empty  345ms
 ✓ tests/integration/locale-payment-urls.test.ts (6 tests) 1440ms
   ✓ en,es-MX/always, API en: checkout redirects, verification mail and both compliance checks  429ms
 ✓ tests/integration/storefront-facts.test.tsx (7 tests) 827ms
 ✓ tests/integration/booking-engine.test.ts (7 tests) 1235ms
   ✓ Booking Engine Integration > enforces active-slot overlap exclusion at the database under concurrent inserts  1044ms
 ✓ tests/integration/headless-api.test.ts (12 tests) 1094ms
 ✓ tests/integration/fresh-database.test.ts (4 tests) 1113ms
   ✓ fresh-database detection (release bootstrap) > accepts a pending contract migration in preflight only before the first migration  934ms
 ✓ tests/integration/product-image-contract.test.ts (14 tests) 969ms
 ✓ tests/integration/catalog-storefront.test.ts (32 tests) 876ms
 ✓ tests/integration/checkout-consent.test.ts (22 tests) 862ms
stderr | tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > session browse moves from first 25 to remaining records
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/integration/admin-list-pagination.test.tsx (17 tests) 637ms
 ✓ tests/integration/settings-configuration.test.ts (31 tests) 546ms
 ✓ tests/integration/catalog-import-upload.test.ts (7 tests) 626ms
 ✓ tests/integration/auth-mfa.test.ts (5 tests) 456ms
 ✓ tests/integration/catalog-titles.test.ts (6 tests) 433ms
 ✓ tests/integration/rls-policy-enforcement.test.ts (44 tests) 461ms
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

 ✓ tests/integration/contact-inbox.test.ts (19 tests) 407ms
 ✓ tests/integration/session-revocation.test.ts (9 tests) 406ms
 ✓ tests/integration/session-revocation-race.test.ts (7 tests) 377ms
 ✓ tests/integration/rls-context.test.ts (7 tests) 382ms
 ✓ tests/integration/audit-immutability.test.ts (4 tests) 342ms
 ✓ tests/integration/rls-context-bridge.test.ts (4 tests) 325ms
 ✓ tests/integration/legal-documents.test.ts (8 tests) 371ms
 ✓ tests/integration/database-runtime-check.test.ts (2 tests) 323ms
 ✓ tests/integration/seeded-users.test.ts (5 tests) 315ms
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

 ✓ tests/integration/booking-email.test.ts (6 tests) 280ms
 ✓ tests/integration/catalog-import.test.ts (16 tests) 245ms
 ✓ tests/integration/account-deletion.test.ts (7 tests) 234ms
 ✓ tests/integration/auth.test.ts (5 tests) 221ms
 ✓ tests/integration/contact-helpdesk.test.ts (7 tests) 142ms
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

 ✓ tests/integration/catalog.test.ts (6 tests) 186ms
 ✓ tests/integration/auth-session.test.ts (3 tests) 171ms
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

 ✓ tests/integration/inventory-stock-safety.test.ts (1 test) 164ms
 ✓ tests/integration/legal-admin.test.ts (9 tests) 163ms
 ✓ tests/integration/newsletter-lifecycle.test.ts (16 tests) 159ms
 ✓ tests/integration/privacy-retention.test.ts (4 tests) 98ms
 ✓ tests/integration/admin-actions.test.ts (24 tests) 87ms
{"level":"warn","time":"2026-12-13T04:20:29.575Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-BUDGET-1797135629527-6de38b-1797135629527-6de38b","reason":"order_budget","limit":1,"used":0,"requested":281,"dailyTokensUsed":"[redacted]"}
{"level":"warn","time":"2026-12-13T04:20:29.581Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-ORDER_CAP-1797135629527-6de38b-1797135629527-6de38b","reason":"order_budget","limit":8000,"used":8000,"requested":2271,"dailyTokensUsed":"[redacted]"}
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts (6 tests) 80ms
 ✓ tests/integration/cart.test.ts (2 tests) 74ms
 ✓ tests/integration/rls-defense-prototype.test.ts (3 tests) 73ms
 ✓ tests/integration/newsletter.test.ts (8 tests) 68ms
 ✓ tests/integration/payments-checkout.test.ts (2 tests) 65ms
 ✓ tests/integration/booking-preference.test.ts (4 tests) 70ms
 ✓ tests/integration/payments.test.ts (2 tests) 56ms
 ✓ tests/integration/product-customizations.test.ts (5 tests) 64ms
 ✓ tests/integration/session-signing.test.ts (6 tests) 60ms
 ✓ tests/integration/privacy-rectification.test.ts (6 tests) 52ms
 ✓ tests/integration/webhooks.test.ts (2 tests) 48ms
 ✓ tests/integration/dashboard-sprint0.test.ts (8 tests) 45ms
 ✓ tests/integration/admin-rbac.test.ts (1 test) 50ms
{"level":"warn","time":"2026-12-13T04:20:30.712Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
{"level":"warn","time":"2026-12-13T04:20:30.727Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/worker-route.test.ts (1 test) 55ms
 ✓ tests/integration/conekta-webhook-secret.test.ts (2 tests) 44ms
 ✓ tests/integration/privacy-requests.test.ts (7 tests) 41ms
 ✓ tests/integration/account-export.test.ts (4 tests) 36ms
 ✓ tests/integration/owner-governance.test.ts (6 tests) 38ms
 ✓ tests/integration/email-verification.test.ts (7 tests) 35ms
 ✓ tests/integration/deliverables.test.ts (1 test) 32ms
{"level":"warn","time":"2026-12-13T04:20:31.132Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/ai-deliverables.test.ts (1 test) 31ms
 ✓ tests/integration/contact-rate-limit.test.ts (9 tests) 28ms
 ✓ tests/integration/storage.test.ts (2 tests) 27ms
 ✓ tests/integration/checkout.test.ts (1 test) 29ms
 ✓ tests/integration/collaborators.test.ts (2 tests) 42ms
 ✓ tests/integration/booking-reminders.test.ts (1 test) 22ms
 ✓ tests/integration/deliverable-download-security.test.ts (3 tests) 18ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx (36 tests) 18ms
 ✓ tests/integration/owner-bootstrap.test.ts (5 tests) 20ms
 ✓ tests/integration/inventory.test.ts (3 tests) 15ms
 ✓ tests/integration/maintenance-mode.test.ts (8 tests) 13ms
 ✓ tests/integration/jobs.test.ts (2 tests) 15ms
 ✓ tests/integration/checkout-identity.test.ts (3 tests) 21ms
 ✓ tests/integration/email.test.ts (1 test) 11ms
 ✓ tests/integration/post-payment-jobs.test.ts (1 test) 8ms
 ✓ tests/integration/booking-expiry.test.ts (1 test) 6ms
 ✓ tests/integration/db.test.ts (4 tests) 5ms
 ✓ tests/integration/admin-product.test.ts (1 test) 4ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/legal-release.test.ts > ISS-126 real CLI mode fixtures and release propagation > release-audit writes the legal BLOCK section and exits nonzero; existing gates still execute
Error: Test timed out in 90000ms.
If this is a long-running test, pass a timeout value as the last argument or configure it globally with "testTimeout".
 ❯ tests/integration/legal-release.test.ts:222:3
    220|   });
    221|
    222|   it("release-audit writes the legal BLOCK section and exits nonzero; …
       |   ^
    223|     // No external requests or real secrets. The local DB deliberately…
    224|     // new production TLS contract while still exercising the legal ga…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 75 passed (76)
      Tests  1 failed | 564 passed (565)
   Start at  03:56:16
   Duration  37.74s (transform 2.28s, setup 91ms, collect 3.72s, tests 33.05s, environment 2ms, prepare 179ms)

Gate 4: Integration Tests — FAIL (exit 1)
```

## Appended 2026-12-13T04:20:57.836Z

- **command**: `cat reports/latest.md`
- **exit**: 0

```text
# Milestone Release & Verification Report

Started: 2026-12-13 03:55:53 UTC

Results reflect command exits. See the run log for skipped tests and service coverage.

| Gate | Verification Level | Command | Result |
|---|---|---|---|
| 1. Static Typing | Static | `npm run typecheck` | PASS |
| 2. Code Quality | Static | `npm run lint` | PASS |
| 2b. Component Catalog | Static | `npm run catalog:check` | PASS |
| 2c. Design System | Static | `npm run audit:design-system -- --error` + `npm run theme:check` | PASS |
| 3. Unit Tests | Unit | `npm run test:unit` | PASS |
| 4. Integration Tests | Integration | `npm run test:integration` | FAIL (exit 1) |
```

## Appended 2026-12-13T04:21:31.204Z

- **command**: `for i in 1 2 3; do npx vitest run tests/integration/legal-release.test.ts --reporter verbose || exit $?; done`
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/legal-release.test.ts > ISS-126 real PostgreSQL optimistic concurrency > allows exactly one of two simultaneous identity writes and one of two document writes 28ms
 ✓ tests/integration/legal-release.test.ts > CAS permits exactly one concurrent archived-to-draft recovery, with one audit and an immutable boundary 24ms
 ✓ tests/integration/legal-release.test.ts > ISS-126 real CLI mode fixtures and release propagation > exits zero for demo drafts and one for the same live fixture, with a report 857ms
 ✓ tests/integration/legal-release.test.ts > ISS-126 real CLI mode fixtures and release propagation > blocks missing MX fields, placeholders and unreviewed publications, then passes complete reviewed live data 1001ms
 ✓ tests/integration/legal-release.test.ts > ISS-126 real CLI mode fixtures and release propagation > returns BLOCK for unreachable DB or missing settings instead of inventing demo mode 783ms
 ✓ tests/integration/legal-release.test.ts > ISS-126 real CLI mode fixtures and release propagation > release-audit writes the legal BLOCK section and exits nonzero; existing gates still execute 5520ms
 ✓ tests/integration/legal-release.test.ts > preflight legal reads still work on schema 0007 before the additive revision migration 24ms

 Test Files  1 passed (1)
      Tests  7 passed (7)
   Start at  04:20:58
   Duration  9.48s (transform 254ms, setup 23ms, collect 782ms, tests 8.30s, environment 0ms, prepare 147ms)


 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/legal-release.test.ts > ISS-126 real PostgreSQL optimistic concurrency > allows exactly one of two simultaneous identity writes and one of two document writes 26ms
 ✓ tests/integration/legal-release.test.ts > CAS permits exactly one concurrent archived-to-draft recovery, with one audit and an immutable boundary 16ms
 ✓ tests/integration/legal-release.test.ts > ISS-126 real CLI mode fixtures and release propagation > exits zero for demo drafts and one for the same live fixture, with a report 842ms
 ✓ tests/integration/legal-release.test.ts > ISS-126 real CLI mode fixtures and release propagation > blocks missing MX fields, placeholders and unreviewed publications, then passes complete reviewed live data 1015ms
 ✓ tests/integration/legal-release.test.ts > ISS-126 real CLI mode fixtures and release propagation > returns BLOCK for unreachable DB or missing settings instead of inventing demo mode 815ms
 ✓ tests/integration/legal-release.test.ts > ISS-126 real CLI mode fixtures and release propagation > release-audit writes the legal BLOCK section and exits nonzero; existing gates still execute 6180ms
 ✓ tests/integration/legal-release.test.ts > preflight legal reads still work on schema 0007 before the additive revision migration 29ms

 Test Files  1 passed (1)
      Tests  7 passed (7)
   Start at  04:21:09
   Duration  10.21s (transform 291ms, setup 22ms, collect 805ms, tests 8.99s, environment 0ms, prepare 161ms)


 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/legal-release.test.ts > ISS-126 real PostgreSQL optimistic concurrency > allows exactly one of two simultaneous identity writes and one of two document writes 35ms
 ✓ tests/integration/legal-release.test.ts > CAS permits exactly one concurrent archived-to-draft recovery, with one audit and an immutable boundary 29ms
 ✓ tests/integration/legal-release.test.ts > ISS-126 real CLI mode fixtures and release propagation > exits zero for demo drafts and one for the same live fixture, with a report 984ms
 ✓ tests/integration/legal-release.test.ts > ISS-126 real CLI mode fixtures and release propagation > blocks missing MX fields, placeholders and unreviewed publications, then passes complete reviewed live data 1176ms
 ✓ tests/integration/legal-release.test.ts > ISS-126 real CLI mode fixtures and release propagation > returns BLOCK for unreachable DB or missing settings instead of inventing demo mode 888ms
 ✓ tests/integration/legal-release.test.ts > ISS-126 real CLI mode fixtures and release propagation > release-audit writes the legal BLOCK section and exits nonzero; existing gates still execute 6132ms
 ✓ tests/integration/legal-release.test.ts > preflight legal reads still work on schema 0007 before the additive revision migration 25ms

 Test Files  1 passed (1)
      Tests  7 passed (7)
   Start at  04:21:20
   Duration  10.77s (transform 334ms, setup 29ms, collect 988ms, tests 9.34s, environment 0ms, prepare 144ms)
```

## Appended 2026-12-13T04:28:51.975Z

- **command**: `git rev-parse HEAD && git status --porcelain && npm run verify 2>&1`
- **exit**: 0

```text
3282872f35b4241c7b4d489209f962e78b3d6d35
?? docs/planning/issues/GH-275-shared-storefront.md

> commerce-starter@0.1.0 verify
> bash scripts/verify.sh

Commerce Starter verification — 2026-12-13 04:21:31 UTC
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

 ✓ tests/unit/iss-156-access-inventory.test.ts (5 tests) 1108ms
   ✓ ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class  1082ms
 ✓ tests/unit/register-role-guard.test.ts (9 tests) 581ms
   ✓ registerUser role guard > exposes an explicit allowlist that excludes owner and collaborator  490ms
 ✓ tests/unit/verify.test.ts (14 tests) 355ms
 ✓ tests/unit/locale-profiles.test.ts (25 tests) 357ms
 ✓ tests/unit/design-tokens.test.ts (276 tests) 249ms
 ✓ tests/unit/deliverable-download-boundaries.test.ts (4 tests) 214ms
 ✓ tests/unit/other-boundary-security.test.ts (4 tests) 218ms
 ✓ tests/unit/settings-audit.test.ts (9 tests) 105ms
stderr | tests/unit/admin-list-pagination.test.tsx > admin list routes execute SQL windows (real Drizzle query builder) > sessions requests 25 rows + lookahead, with offset and deterministic order
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/unit/admin-list-pagination.test.tsx (48 tests) 98ms
 ✓ tests/unit/storefront-smoke.test.ts (23 tests) 82ms
 ✓ tests/unit/surfaces/admin-contract.test.tsx (65 tests) 82ms
 ✓ tests/unit/email.test.ts (6 tests) 79ms
 ✓ tests/unit/email-scope-guards.test.ts (6 tests) 69ms
 ✓ tests/unit/i18n.test.ts (4 tests) 46ms
 ✓ tests/unit/role-source-static.test.ts (6 tests) 39ms
 ✓ tests/unit/catalog-import-parser.test.ts (14 tests) 45ms
 ✓ tests/unit/pdp-split.test.tsx (11 tests) 35ms
 ✓ tests/unit/legal-compliance.test.tsx (30 tests) 41ms
 ✓ tests/unit/surfaces/palette-gate.test.ts (18 tests) 38ms
 ✓ tests/unit/storefront-facts.test.tsx (9 tests) 37ms
 ✓ tests/unit/component-catalog.test.ts (9 tests) 43ms
 ✓ tests/unit/llm-config.test.ts (22 tests) 85ms
 ✓ tests/unit/newsletter-welcome-fail-closed.test.ts (4 tests) 32ms
 ✓ tests/unit/settings-registry.test.ts (16 tests) 27ms
 ✓ tests/unit/ready-llm-config.test.ts (5 tests) 12ms
 ✓ tests/unit/empty-states/states.test.tsx (40 tests) 25ms
 ✓ tests/unit/platform-status.test.ts (11 tests) 24ms
 ✓ tests/unit/components/form-controls.test.tsx (52 tests) 24ms
 ✓ tests/unit/storefront-slot-usage.test.ts (14 tests) 23ms
 ✓ tests/unit/availability-time.test.ts (15 tests) 18ms
{"level":"warn","time":"2026-12-13T04:21:52.468Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"LLM endpoint returned HTTP 500"}
{"level":"warn","time":"2026-12-13T04:21:52.472Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T04:21:52.473Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T04:21:52.473Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider refused: cleartext_credential"}
{"level":"warn","time":"2026-12-13T04:21:52.474Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/unit/ai-deliverables-adapter-costs.test.ts (9 tests) 22ms
 ✓ tests/unit/push-env.test.ts (42 tests) 19ms
 ✓ tests/unit/components/display.test.tsx (43 tests) 18ms
stderr | tests/unit/components/button.test.tsx > Button > forwards rest props and refs to the native button
A button can only specify a formAction along with type="submit" or no type.

 ✓ tests/unit/components/button.test.tsx (33 tests) 17ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx (5 tests) 17ms
 ✓ tests/unit/release-audit-checks.test.ts (38 tests) 16ms
 ✓ tests/unit/components/atom-contract.test.ts (16 tests) 14ms
 ✓ tests/unit/deploy-vercel.test.ts (26 tests) 13ms
 ✓ tests/unit/empty-states/image-upload.test.ts (33 tests) 13ms
 ✓ tests/unit/surfaces/admin-nav.test.tsx (7 tests) 9ms
 ✓ tests/unit/legal-review.test.tsx (9 tests) 15ms
 ✓ tests/unit/compliance-rendering.test.tsx (5 tests) 10ms
 ✓ tests/unit/product-create-action.test.ts (16 tests) 11ms
 ✓ tests/unit/storage-presign.test.ts (3 tests) 9ms
 ✓ tests/unit/commerce-screen-defaults.test.tsx (19 tests) 10ms
 ✓ tests/unit/headless-cors.test.ts (9 tests) 10ms
 ✓ tests/unit/compliance-readiness.test.ts (25 tests) 11ms
 ✓ tests/unit/components/structure.test.tsx (19 tests) 11ms
 ✓ tests/unit/csp-middleware.test.ts (9 tests) 9ms
 ✓ tests/unit/ai-deliverables-handler.test.ts (4 tests) 9ms
 ✓ tests/unit/booking-action-error-security.test.ts (1 test) 7ms
 ✓ tests/unit/deploy-iss159.test.ts (22 tests) 9ms
 ✓ tests/unit/ai-deliverables.test.ts (3 tests) 8ms
 ✓ tests/unit/backup-security.test.ts (5 tests) 9ms
 ✓ tests/unit/compliance-registry.test.ts (14 tests) 8ms
 ✓ tests/unit/checkout-country.test.ts (30 tests) 7ms
 ✓ tests/unit/contact-newsletter-actions.test.ts (5 tests) 8ms
 ✓ tests/unit/payments-outbound.test.ts (19 tests) 7ms
 ✓ tests/unit/theme-activation.test.ts (9 tests) 8ms
 ✓ tests/unit/product-create-page.test.ts (2 tests) 7ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts (9 tests) 8ms
 ✓ tests/unit/rls-migration-safety.test.ts (8 tests) 6ms
 ✓ tests/unit/marketing-prompts.test.ts (10 tests) 6ms
 ✓ tests/unit/rejection-limiter.test.ts (3 tests) 6ms
 ✓ tests/unit/theming.test.ts (4 tests) 5ms
 ✓ tests/unit/email-provider.test.ts (22 tests) 5ms
 ✓ tests/unit/unsubscribe-token.test.ts (19 tests) 8ms
 ✓ tests/unit/openapi-spec.test.ts (11 tests) 5ms
 ✓ tests/unit/seo.test.ts (18 tests) 8ms
 ✓ tests/unit/catalog-browse-filters.test.ts (23 tests) 5ms
 ✓ tests/unit/evidence-hygiene.test.ts (11 tests) 5ms
 ✓ tests/unit/zod4-compat.test.ts (4 tests) 6ms
 ✓ tests/unit/local-provider.test.ts (53 tests) 6ms
 ✓ tests/unit/email-transport.test.ts (10 tests) 4ms
 ✓ tests/unit/no-pii-logs.test.ts (7 tests) 4ms
 ✓ tests/unit/incident-drill.test.ts (14 tests) 4ms
 ✓ tests/unit/compliance-source-static.test.ts (9 tests) 4ms
 ✓ tests/unit/ai-deliverables-cost-controls.test.ts (23 tests) 4ms
 ✓ tests/unit/pg-error-unwrap.test.ts (7 tests) 6ms
 ✓ tests/unit/worker-route.test.ts (3 tests) 2ms
 ✓ tests/unit/newsletter-csv.test.ts (9 tests) 4ms
 ✓ tests/unit/order-proof.test.ts (12 tests) 3ms
 ✓ tests/unit/logger.test.ts (3 tests) 4ms
 ✓ tests/unit/migration-safety.test.ts (15 tests) 3ms
 ✓ tests/unit/deploy-preflight.test.ts (18 tests) 4ms
 ✓ tests/unit/deploy-evidence.test.ts (4 tests) 1ms
 ✓ tests/unit/catalog-import-object-key.test.ts (5 tests) 4ms
 ✓ tests/unit/payments.test.ts (9 tests) 3ms
 ✓ tests/unit/product-customizations.test.ts (10 tests) 3ms
 ✓ tests/unit/contact-inbox.test.ts (11 tests) 3ms
 ✓ tests/unit/settings-values.test.ts (13 tests) 3ms
 ✓ tests/unit/env-template-docs.test.ts (12 tests) 5ms
 ✓ tests/unit/api-error-security.test.ts (6 tests) 2ms
 ✓ tests/unit/rate-limit-buckets.test.ts (11 tests) 3ms
 ✓ tests/unit/session-token.test.ts (10 tests) 3ms
 ✓ tests/unit/smoke.test.ts (17 tests) 3ms
 ✓ tests/unit/deploy-rollback-policy.test.ts (12 tests) 3ms
 ✓ tests/unit/theme-pack.test.ts (3 tests) 2ms
 ✓ tests/unit/privacy-export.test.ts (4 tests) 2ms
 ✓ tests/unit/design-system-gate.test.ts (6 tests) 3ms
 ✓ tests/unit/components/cn.test.ts (8 tests) 2ms
 ✓ tests/unit/csp.test.ts (8 tests) 2ms
 ✓ tests/unit/availability-windows.test.ts (10 tests) 2ms
 ✓ tests/unit/totp.test.ts (4 tests) 2ms
 ✓ tests/unit/contact-reconcile-args.test.ts (8 tests) 2ms
 ✓ tests/unit/migrate-contract-guard.test.ts (3 tests) 3ms
 ✓ tests/unit/i18n-scanner.test.ts (6 tests) 2ms
 ✓ tests/unit/production-guard.test.ts (7 tests) 2ms
 ✓ tests/unit/order-authorization.test.ts (14 tests) 2ms
 ✓ tests/unit/pricing.test.ts (7 tests) 2ms
 ✓ tests/unit/privacy-response-templates.test.ts (3 tests) 7ms
 ✓ tests/unit/order-proof-env-guard.test.ts (6 tests) 2ms
 ✓ tests/unit/db-urls.test.ts (8 tests) 1ms
 ✓ tests/unit/owner-claim.test.ts (6 tests) 2ms
 ✓ tests/unit/screen-props.test.ts (4 tests) 1ms
 ✓ tests/unit/deploy-ci-assert.test.ts (6 tests) 1ms
 ✓ tests/unit/owner-governance.test.ts (7 tests) 1ms
 ✓ tests/unit/catalog-import-token.test.ts (3 tests) 1ms
 ✓ tests/unit/migration-phase.test.ts (5 tests) 1ms
 ✓ tests/unit/checkout-navigation.test.ts (8 tests) 2ms
 ✓ tests/unit/csp-report.test.ts (4 tests) 2ms
 ✓ tests/unit/setup-wizard.test.ts (7 tests) 1ms
 ✓ tests/unit/permissions.test.ts (5 tests) 1ms
 ✓ tests/unit/direct-database-url.test.ts (4 tests) 1ms
 ✓ tests/unit/e2e-db-target.test.ts (6 tests) 1ms
 ✓ tests/unit/session-revocation-form.test.tsx (1 test) 1ms
 ✓ tests/unit/contact-delivery-freeze.test.ts (5 tests) 1ms
 ✓ tests/unit/deploy-state.test.ts (4 tests) 1ms
 ✓ tests/unit/deliverable-authorization.test.ts (4 tests) 1ms
 ✓ tests/unit/db-url-usage.test.ts (8 tests) 1ms
 ✓ tests/unit/settings-form-labels.test.tsx (5 tests) 1ms
 ✓ tests/unit/checkout-identity-source.test.ts (6 tests) 1ms
 ✓ tests/unit/privacy-deletion.test.ts (5 tests) 1ms
 ✓ tests/unit/booking-slots.test.ts (2 tests) 1ms
 ✓ tests/unit/jitsi.test.ts (3 tests) 3ms
 ✓ tests/unit/privacy-business-days.test.ts (5 tests) 1ms
 ✓ tests/unit/screen-registry.test.ts (4 tests) 1ms
 ✓ tests/unit/status-database-free-path.test.ts (4 tests) 1ms
 ✓ tests/unit/surfaces/setup-nav-badge.test.ts (5 tests) 1ms
 ✓ tests/unit/booking-errors.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-0021-cutover.test.ts (2 tests) 1ms
 ✓ tests/unit/n1-contract-check.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-migration-phase.test.ts (1 test) 1ms
 ✓ tests/unit/booking-state-machine.test.ts (3 tests) 1ms
 ✓ tests/unit/db-client-options.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-requests.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-retention-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/store-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-rectification.test.ts (2 tests) 1ms
 ✓ tests/unit/legal-disclaimer.test.ts (3 tests) 1ms
 ✓ tests/unit/postgres-js-url.test.ts (3 tests) 1ms
 ✓ tests/unit/pagination-policy.test.ts (2 tests) 0ms
 ✓ tests/unit/drill-cli.test.ts (2 tests) 1ms
 ✓ tests/unit/booking-preference.test.ts (2 tests) 0ms
 ✓ tests/unit/storage.test.ts (1 test) 0ms
 ✓ tests/unit/jobs.test.ts (1 test) 0ms

 Test Files  156 passed (156)
      Tests  1970 passed (1970)
   Start at  04:21:45
   Duration  11.50s (transform 2.84s, setup 191ms, collect 4.95s, tests 4.77s, environment 4ms, prepare 117ms)

    Unit Tests passed
--> Running Gate 4: Integration Tests...

> commerce-starter@0.1.0 test:integration
> vitest run tests/integration


 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/legal-release.test.ts (7 tests) 8559ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > exits zero for demo drafts and one for the same live fixture, with a report  885ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > blocks missing MX fields, placeholders and unreviewed publications, then passes complete reviewed live data  971ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > returns BLOCK for unreachable DB or missing settings instead of inventing demo mode  821ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > release-audit writes the legal BLOCK section and exits nonzero; existing gates still execute  5745ms
{"level":"warn","time":"2026-12-13T04:22:08.023Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T04:22:08.365Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T04:22:09.385Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
 ✓ tests/integration/legal-bootstrap.test.ts (4 tests) 2841ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > blocks the pending audit contract while recording the legal bootstrap deferral  896ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > makes the mandatory post-migration gate decisive: missing settings BLOCK, seeded demo WARN, live drafts BLOCK, reviewed live PASS  1602ms
 ✓ tests/integration/release-audit.test.ts (4 tests) 1584ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > env-contract exits 0 on a valid production env and 1 on a missing BLOCK var  459ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > security-smoke exits 1 on a seeded secret log and 0 on a clean tree  399ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > migration-safety fixture exits 1 without an allow-destructive comment and 0 with it  345ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > verification-debt exits 1 with an open row and 0 when empty  378ms
 ✓ tests/integration/locale-payment-urls.test.ts (6 tests) 1534ms
   ✓ en,es-MX/always, API en: checkout redirects, verification mail and both compliance checks  441ms
 ✓ tests/integration/booking-engine.test.ts (7 tests) 247ms
 ✓ tests/integration/fresh-database.test.ts (4 tests) 989ms
   ✓ fresh-database detection (release bootstrap) > accepts a pending contract migration in preflight only before the first migration  823ms
 ✓ tests/integration/headless-api.test.ts (12 tests) 1078ms
 ✓ tests/integration/product-image-contract.test.ts (14 tests) 987ms
 ✓ tests/integration/catalog-storefront.test.ts (32 tests) 856ms
 ✓ tests/integration/checkout-consent.test.ts (22 tests) 907ms
 ✓ tests/integration/storefront-facts.test.tsx (7 tests) 712ms
stderr | tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > session browse moves from first 25 to remaining records
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/integration/admin-list-pagination.test.tsx (17 tests) 755ms
 ✓ tests/integration/catalog-import-upload.test.ts (7 tests) 488ms
 ✓ tests/integration/settings-configuration.test.ts (31 tests) 527ms
 ✓ tests/integration/rls-policy-enforcement.test.ts (44 tests) 442ms
 ✓ tests/integration/auth-mfa.test.ts (5 tests) 436ms
 ✓ tests/integration/catalog-titles.test.ts (6 tests) 410ms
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

 ✓ tests/integration/contact-inbox.test.ts (19 tests) 393ms
 ✓ tests/integration/session-revocation.test.ts (9 tests) 376ms
 ✓ tests/integration/rls-context.test.ts (7 tests) 365ms
 ✓ tests/integration/session-revocation-race.test.ts (7 tests) 388ms
 ✓ tests/integration/legal-documents.test.ts (8 tests) 415ms
   ✓ Integration: legal documents (LEG-AC-01/07/08/09) > falls back on a real unavailable database without presenting it as release-ready  320ms
 ✓ tests/integration/audit-immutability.test.ts (4 tests) 350ms
 ✓ tests/integration/rls-context-bridge.test.ts (4 tests) 333ms
 ✓ tests/integration/database-runtime-check.test.ts (2 tests) 323ms
 ✓ tests/integration/seeded-users.test.ts (5 tests) 327ms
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

 ✓ tests/integration/booking-email.test.ts (6 tests) 264ms
 ✓ tests/integration/catalog-import.test.ts (16 tests) 249ms
 ✓ tests/integration/account-deletion.test.ts (7 tests) 240ms
 ✓ tests/integration/auth.test.ts (5 tests) 234ms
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

 ✓ tests/integration/catalog.test.ts (6 tests) 213ms
 ✓ tests/integration/auth-session.test.ts (3 tests) 172ms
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

 ✓ tests/integration/inventory-stock-safety.test.ts (1 test) 159ms
 ✓ tests/integration/legal-admin.test.ts (9 tests) 148ms
 ✓ tests/integration/newsletter-lifecycle.test.ts (16 tests) 156ms
 ✓ tests/integration/contact-helpdesk.test.ts (7 tests) 152ms
 ✓ tests/integration/privacy-retention.test.ts (4 tests) 103ms
 ✓ tests/integration/admin-actions.test.ts (24 tests) 86ms
{"level":"warn","time":"2026-12-13T04:22:29.683Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-BUDGET-1797135749637-63d0b8-1797135749637-63d0b8","reason":"order_budget","limit":1,"used":0,"requested":281,"dailyTokensUsed":"[redacted]"}
{"level":"warn","time":"2026-12-13T04:22:29.689Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-ORDER_CAP-1797135749637-63d0b8-1797135749637-63d0b8","reason":"order_budget","limit":8000,"used":8000,"requested":2271,"dailyTokensUsed":"[redacted]"}
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts (6 tests) 78ms
 ✓ tests/integration/cart.test.ts (2 tests) 73ms
 ✓ tests/integration/rls-defense-prototype.test.ts (3 tests) 77ms
 ✓ tests/integration/booking-preference.test.ts (4 tests) 71ms
 ✓ tests/integration/newsletter.test.ts (8 tests) 117ms
 ✓ tests/integration/payments-checkout.test.ts (2 tests) 65ms
 ✓ tests/integration/product-customizations.test.ts (5 tests) 60ms
 ✓ tests/integration/session-signing.test.ts (6 tests) 62ms
 ✓ tests/integration/payments.test.ts (2 tests) 53ms
{"level":"warn","time":"2026-12-13T04:22:30.484Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
{"level":"warn","time":"2026-12-13T04:22:30.497Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/worker-route.test.ts (1 test) 46ms
 ✓ tests/integration/privacy-rectification.test.ts (6 tests) 47ms
 ✓ tests/integration/admin-rbac.test.ts (1 test) 47ms
 ✓ tests/integration/webhooks.test.ts (2 tests) 46ms
 ✓ tests/integration/dashboard-sprint0.test.ts (8 tests) 54ms
 ✓ tests/integration/conekta-webhook-secret.test.ts (2 tests) 58ms
 ✓ tests/integration/collaborators.test.ts (2 tests) 22ms
 ✓ tests/integration/privacy-requests.test.ts (7 tests) 44ms
 ✓ tests/integration/owner-governance.test.ts (6 tests) 34ms
 ✓ tests/integration/account-export.test.ts (4 tests) 34ms
 ✓ tests/integration/email-verification.test.ts (7 tests) 35ms
 ✓ tests/integration/deliverables.test.ts (1 test) 32ms
{"level":"warn","time":"2026-12-13T04:22:31.322Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/ai-deliverables.test.ts (1 test) 30ms
 ✓ tests/integration/checkout.test.ts (1 test) 27ms
 ✓ tests/integration/contact-rate-limit.test.ts (9 tests) 30ms
 ✓ tests/integration/storage.test.ts (2 tests) 32ms
 ✓ tests/integration/booking-reminders.test.ts (1 test) 21ms
 ✓ tests/integration/checkout-identity.test.ts (3 tests) 10ms
 ✓ tests/integration/owner-bootstrap.test.ts (5 tests) 18ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx (36 tests) 17ms
 ✓ tests/integration/deliverable-download-security.test.ts (3 tests) 18ms
 ✓ tests/integration/inventory.test.ts (3 tests) 13ms
 ✓ tests/integration/jobs.test.ts (2 tests) 13ms
 ✓ tests/integration/maintenance-mode.test.ts (8 tests) 13ms
 ✓ tests/integration/email.test.ts (1 test) 11ms
 ✓ tests/integration/post-payment-jobs.test.ts (1 test) 7ms
 ✓ tests/integration/booking-expiry.test.ts (1 test) 6ms
 ✓ tests/integration/db.test.ts (4 tests) 5ms
 ✓ tests/integration/admin-product.test.ts (1 test) 4ms

 Test Files  76 passed (76)
      Tests  565 passed (565)
   Start at  04:21:57
   Duration  34.87s (transform 2.20s, setup 93ms, collect 3.63s, tests 30.23s, environment 2ms, prepare 97ms)

    Integration Tests passed
--> Running Gate 5: Next.js App Router Build...

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 56ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 304ms
  Running TypeScript ...
  Finished TypeScript in 4.5s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 134ms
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

Running 153 tests using 1 worker

  ✓    1 [chromium] › tests/e2e/admin-arco.spec.ts:72:1 › records a rectification request and corrects an open order (2.3s)
  ✓    2 [chromium] › tests/e2e/admin-booking-preference.spec.ts:61:3 › per-user booking preference (ISS-216) › collaborator off hides My Sessions/My Calendar and the dashboard cards (2.9s)
  ✓    3 [chromium] › tests/e2e/admin-booking-preference.spec.ts:90:3 › per-user booking preference (ISS-216) › admin off hides only the personal surfaces, not admin Sessions or KPIs (2.1s)
  ✓    4 [chromium] › tests/e2e/admin-configuration.spec.ts:20:3 › Admin configuration E2E (ISS-182) › renders the three tiers and shows where each value comes from (1.1s)
  ✓    5 [chromium] › tests/e2e/admin-configuration.spec.ts:44:3 › Admin configuration E2E (ISS-182) › saves a budget change and applies it on the next request (2.1s)
  ✓    6 [chromium] › tests/e2e/admin-configuration.spec.ts:75:3 › Admin configuration E2E (ISS-182) › the module switch follows the stored value, not the environment (2.2s)
  ✓    7 [chromium] › tests/e2e/admin-configuration.spec.ts:111:3 › Admin configuration E2E (ISS-182) › rejects an out-of-range value and does not persist it (1.0s)
  ✓    8 [chromium] › tests/e2e/admin-configuration.spec.ts:123:3 › Admin configuration E2E (ISS-182) › the setup wizard surfaces the seeded configuration for review (1.4s)
  ✓    9 [chromium] › tests/e2e/admin-inventory.spec.ts:4:3 › Admin Backoffice Inventory Adjustment E2E › authenticates as admin, navigates to inventory, and updates stock level (875ms)
  ✓   10 [chromium] › tests/e2e/admin-list-pagination.spec.ts:51:1 › products and orders page real filtered rows; a changed filter resets the page (2.9s)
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
  ✓   13 [chromium] › tests/e2e/admin-ops.spec.ts:21:3 › Admin ops screens E2E (ISS-117 P2/P3) › admin sees sessions, customers, jobs, deliverables, newsletter (3.1s)
  ✓   14 [chromium] › tests/e2e/admin-ops.spec.ts:74:3 › Admin ops screens E2E (ISS-117 P2/P3) › the LLM costs page redirects anonymous visitors to login (346ms)
  ✓   15 [chromium] › tests/e2e/admin-ops.spec.ts:79:3 › Admin ops screens E2E (ISS-117 P2/P3) › collaborators are denied every ops screen (2.5s)
  ✓   16 [chromium] › tests/e2e/admin-order-detail.spec.ts:63:3 › Admin order detail E2E › finds, views, fulfills, and cancels an order (1.4s)
  ✓   17 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:21:3 › admin product import storage fallback (GH-213b) › falls back to multipart when storage returns 503 for <= 4 MB files (2.0s)
  ✓   18 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:75:3 › admin product import storage fallback (GH-213b) › refuses multipart fallback and shows storage error for > 4 MB files (2.4s)
  ✓   19 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:122:3 › admin product import storage fallback (GH-213b) › falls back to multipart when object preview returns 503 for <= 4 MB files (2.0s)
  ✓   20 [chromium] › tests/e2e/admin-product-import.spec.ts:21:3 › admin product import (ISS-213) › previews and imports a CSV catalog (1.9s)
  ✓   21 [chromium] › tests/e2e/admin-product-import.spec.ts:93:3 › admin product import (ISS-213) › requires confirmation before deactivating an omitted variant (2.1s)
  ✓   22 [chromium] › tests/e2e/admin-product-prompts.spec.ts:17:3 › Admin product edit — Prompts tab E2E › renders 5 drafts and supports copy + download (1.5s)
  ✓   23 [chromium] › tests/e2e/admin-product-prompts.spec.ts:66:3 › Admin product edit — Prompts tab E2E › denies collaborators the product edit screens (864ms)
  ✓   24 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:23:3 › sessions filter follows the URL › clearing the filter also clears the select (1.4s)
  ✓   25 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:37:3 › sessions filter follows the URL › submitting after a clear does not resurrect the old filter (2.2s)
  ✓   26 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:28:3 › admin setup reminder (ISS-216) › the owner sees a labelled setup badge, not a bare dot (630ms)
  ✓   27 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:40:3 › admin setup reminder (ISS-216) › the setup badge never claims completion when setup is unfinished (656ms)
  ✓   28 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:47:3 › admin setup reminder (ISS-216) › keeps the original data-incomplete marker on the setup link (624ms)
  ✓   29 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:54:3 › admin setup reminder (ISS-216) › the setup link still navigates and stays owner-only (1.2s)
  ✓   30 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:62:3 › admin setup reminder (ISS-216) › a non-owner never sees the setup entry at all (1.2s)
  ✓   31 [chromium] › tests/e2e/admin-sidebar.spec.ts:27:3 › admin sidebar hierarchy (ISS-215) › admin sees the ordered groups and a live active state (1.4s)
  ✓   32 [chromium] › tests/e2e/admin-sidebar.spec.ts:53:3 › admin sidebar hierarchy (ISS-215) › active state follows client-side navigation (967ms)
  ✓   33 [chromium] › tests/e2e/admin-sidebar.spec.ts:62:3 › admin sidebar hierarchy (ISS-215) › operations is collapsed unless one of its children is active (1.3s)
  ✓   34 [chromium] › tests/e2e/admin-sidebar.spec.ts:72:3 › admin sidebar hierarchy (ISS-215) › collaborator sees only overview, sales, and account (919ms)
  ✓   35 [chromium] › tests/e2e/admin-sidebar.spec.ts:84:3 › admin sidebar hierarchy (ISS-215) › owner sees the owner secondary group and the admin groups (910ms)
  ✓   36 [chromium] › tests/e2e/admin-sidebar.spec.ts:93:3 › admin sidebar hierarchy (ISS-215) › mobile rail keeps the same groups and test ids (869ms)
  ✓   37 [chromium] › tests/e2e/admin.spec.ts:5:3 › Admin Backoffice E2E › allows admin to log in and view inventory dashboard (611ms)
  ✓   38 [chromium] › tests/e2e/admin.spec.ts:17:3 › Admin Backoffice E2E › density control applies compact mode and persists it across reloads (944ms)
  ✓   39 [chromium] › tests/e2e/auth.spec.ts:4:3 › Authentication E2E › allows customer to log in and redirects appropriately (563ms)
  ✓   40 [chromium] › tests/e2e/auth.spec.ts:16:3 › Authentication E2E › rejects unauthorized access to admin dashboard (329ms)
  ✓   41 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › minimal-mono light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   42 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › minimal-mono dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   43 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › warm-editorial light: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   44 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › warm-editorial dark: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   45 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › cyber-modern light: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   46 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › cyber-modern dark: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   47 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › atelier-sample light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   48 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › atelier-sample dark: interactive Card text and focus contrast on default and inverse surfaces (1.4s)
  ✓   49 [chromium] › tests/e2e/catalog-pagination.spec.ts:81:3 › Catalog pagination (ISS-190) › splits the result set into 24 + 6 with no overlap (815ms)
  ✓   50 [chromium] › tests/e2e/catalog-pagination.spec.ts:111:3 › Catalog pagination (ISS-190) › preserves the search and sort when paging (759ms)
  ✓   51 [chromium] › tests/e2e/catalog-pagination.spec.ts:135:3 › Catalog pagination (ISS-190) › applying a filter resets to page 1 (714ms)
  ✓   52 [chromium] › tests/e2e/catalog-pagination.spec.ts:150:3 › Catalog pagination (ISS-190) › shows an honest out-of-range state instead of a fake empty catalog (604ms)
  ✓   53 [chromium] › tests/e2e/catalog-pagination.spec.ts:168:3 › Catalog pagination (ISS-190) › normalizes an invalid page value to page 1 (419ms)
  ✓   54 [chromium] › tests/e2e/catalog-pagination.spec.ts:176:3 › Catalog pagination (ISS-190) › keeps the two empty states distinct (458ms)
  ✓   55 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:24:3 › Catalog sale pricing & attribute facets (ISS-113) › shows a sale badge on the discounted seeded product card (536ms)
  ✓   56 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:36:3 › Catalog sale pricing & attribute facets (ISS-113) › shows no sale badge on a product without a compare-at price (524ms)
  ✓   57 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:45:3 › Catalog sale pricing & attribute facets (ISS-113) › filters the catalog by public attribute facets (832ms)
  ✓   58 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:64:3 › Catalog sale pricing & attribute facets (ISS-113) › PDP renders the sale block and the attributes spec list (402ms)
  ✓   59 [chromium] › tests/e2e/checkout-consent.spec.ts:3:1 › checkout rejects missing consent even after browser validation is bypassed (1.5s)
  ✓   60 [chromium] › tests/e2e/checkout-journey.spec.ts:4:3 › Full Checkout & Order Confirmation E2E › completes end-to-end checkout and lands on order confirmation (1.1s)
  ✓   61 [chromium] › tests/e2e/checkout-payment-states.spec.ts:27:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_failed banner and keeps the form retryable (816ms)
  ✓   62 [chromium] › tests/e2e/checkout-payment-states.spec.ts:41:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner (754ms)
  ✓   63 [chromium] › tests/e2e/checkout-payment-states.spec.ts:51:3 › Checkout payment states (ISS-105 client half) › ignores payment params outside the allowlist (759ms)
  ✓   64 [chromium] › tests/e2e/checkout-payment-states.spec.ts:57:3 › Checkout payment states (ISS-105 client half) › unconfigured checkout lands on confirmation with the not-configured notice (1.1s)
  ✓   65 [chromium] › tests/e2e/contact-admin.spec.ts:16:3 › Contact inbox (ISS-167) › submitting the contact form persists the enquiry and it reaches the admin inbox (2.1s)
  ✓   66 [chromium] › tests/e2e/contact-admin.spec.ts:74:3 › Contact inbox (ISS-167) › admin can note, reply, assign, tag, filter and export (4.8s)
  ✓   67 [chromium] › tests/e2e/contact-admin.spec.ts:165:3 › Contact inbox (ISS-167) › honeypot submissions are dropped silently and never stored (1.5s)
  ✓   68 [chromium] › tests/e2e/iss-202-forms.spec.ts:17:1 › registration retains required fields and password validation (463ms)
  ✓   69 [chromium] › tests/e2e/iss-202-forms.spec.ts:29:1 › setup remains owner-only and renders its disclaimer (1.5s)
  ✓   70 [chromium] › tests/e2e/iss-202-forms.spec.ts:41:1 › admin creates a product with extended fields (1.3s)
  ✓   71 [chromium] › tests/e2e/iss-202-forms.spec.ts:85:1 › admin create and edit reject blank titles and store trimmed Unicode (6.4s)
  ✓   72 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six en documents with explicit draft status and footer links (1.5s)
  ✓   73 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six es-MX documents with explicit draft status and footer links (1.5s)
  ✓   74 [chromium] › tests/e2e/legal-pages.spec.ts:42:3 › Public legal documents (LEG-AC-02–05/11) › preserves cookie preferences after moving the document to server rendering (468ms)
  ✓   75 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:29:3 › Newsletter unsubscribe (ISS-127) › GET shows a masked confirmation without mutating; POST is idempotent (969ms)
  ✓   76 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:80:3 › Newsletter unsubscribe (ISS-127) › reports an address that was never subscribed as nothing to do (512ms)
  ✓   77 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:91:3 › Newsletter unsubscribe (ISS-127) › rejects a tampered token with its own explanation (363ms)
  ✓   78 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:103:3 › Newsletter unsubscribe (ISS-127) › explains an expired link instead of failing silently (345ms)
  ✓   79 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:119:3 › Newsletter unsubscribe (ISS-127) › is not indexable (95ms)
  ✓   80 [chromium] › tests/e2e/privacy-rights.spec.ts:22:3 › Privacy rights E2E › shows the email and deletion panels (752ms)
  ✓   81 [chromium] › tests/e2e/privacy-rights.spec.ts:28:3 › Privacy rights E2E › requests and cancels account deletion during the grace period (1.2s)
  ✓   82 [chromium] › tests/e2e/product-visibility-no-redeploy.spec.ts:32:3 › Admin-created products are visible without a redeploy › a product created in the admin appears on home, catalog page 1 and its PDP (2.0s)
  ✓   83 [chromium] › tests/e2e/seo-metadata.spec.ts:10:3 › SEO metadata, sitemap & robots (ISS-114) › serves /sitemap.xml with locale-prefixed product URLs and lastmod (101ms)
  ✓   84 [chromium] › tests/e2e/seo-metadata.spec.ts:25:3 › SEO metadata, sitemap & robots (ISS-114) › serves /robots.txt with the sensitive-route policy and sitemap reference (89ms)
  ✓   85 [chromium] › tests/e2e/seo-metadata.spec.ts:43:3 › SEO metadata, sitemap & robots (ISS-114) › PDP renders Product+Breadcrumb JSON-LD and OG/Twitter/canonical metadata (381ms)
  ✓   86 [chromium] › tests/e2e/seo-metadata.spec.ts:103:3 › SEO metadata, sitemap & robots (ISS-114) › catalog has one heading and ItemList in SSR and the settled DOM (530ms)
  ✓   87 [chromium] › tests/e2e/seo-metadata.spec.ts:119:3 › SEO metadata, sitemap & robots (ISS-114) › newsletter submit shows the success state (662ms)
[WebServer] {"level":"warn","time":"2026-12-13T04:24:35.954Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   88 [chromium] › tests/e2e/status-page.spec.ts:13:3 › Status page (ISS-164) › is public, reachable without a session, and names every component (362ms)
[WebServer] {"level":"warn","time":"2026-12-13T04:24:36.653Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   89 [chromium] › tests/e2e/status-page.spec.ts:33:3 › Status page (ISS-164) › is linked from the footer so it can be found without a URL (509ms)
[WebServer] {"level":"warn","time":"2026-12-13T04:24:37.088Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   90 [chromium] › tests/e2e/status-page.spec.ts:46:3 › Status page (ISS-164) › has a Spanish page and links it from the Spanish footer (574ms)
[WebServer] {"level":"warn","time":"2026-12-13T04:24:37.932Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   91 [chromium] › tests/e2e/status-page.spec.ts:60:3 › Status page (ISS-164) › renders for a signed-in visitor (806ms)
  ✓   92 [chromium] › tests/e2e/storefront.spec.ts:14:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders the localized home title in Spanish (409ms)
  ✓   93 [chromium] › tests/e2e/storefront.spec.ts:19:3 › Storefront Purchasing Journey & Cart Drawer E2E › accepts a custom home title but rejects a layout fallback or missing title (411ms)
  ✓   94 [chromium] › tests/e2e/storefront.spec.ts:37:3 › Storefront Purchasing Journey & Cart Drawer E2E › navigates landing page, views rich PDP, adds to cart (opening drawer), and visits cart (963ms)
  ✓   95 [chromium] › tests/e2e/storefront.spec.ts:78:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders public institutional & legal pages and submits contact form (2.2s)
  ✓   96 [chromium] › tests/e2e/storefront.spec.ts:122:3 › Storefront Purchasing Journey & Cart Drawer E2E › shows the localized recovery link for an unknown storefront route (449ms)
  ✓   97 [chromium] › tests/e2e/streaming.spec.ts:5:3 › streamed-content assertion readiness › waits for a staged React segment to be removed (109ms)
  ✓   98 [chromium] › tests/e2e/streaming.spec.ts:15:3 › streamed-content assertion readiness › does not hide persistent duplicate headings or JSON-LD (298ms)
  ✓   99 [chromium] › tests/e2e/theme-fallback.spec.ts:4:3 › Theming fallback (no pack active) › renders the default hero, not a slot override (351ms)
[WebServer] {"level":"warn","time":"2026-12-13T04:24:44.350Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓  100 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (1.2s)
  -  101 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  -  102 [chromium] › tests/e2e/theme-override.spec.ts:207:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -  103 [chromium] › tests/e2e/theme-override.spec.ts:232:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back
  ✓  104 [chromium] › tests/e2e/theme-token-contract.spec.ts:46:3 › Generated theme token runtime contract › server cookies switch shell and controls across presets/modes and survive reload without style injection (818ms)
[WebServer] {"level":"warn","time":"2026-12-13T04:24:45.592Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓  105 [chromium] › tests/e2e/theme-token-contract.spec.ts:88:3 › Generated theme token runtime contract › unknown cookies fall back to the configured preset and valid mode defaults (354ms)
  ✓  106 [chromium] › tests/e2e/theme-token-contract.spec.ts:102:3 › Default storefront mode › no cookie ignores the dark OS preference and defaults to light (387ms)
  ✓  107 [chromium] › tests/e2e/theme-token-contract.spec.ts:111:3 › Default storefront mode › an explicit system mode still follows the dark OS preference (333ms)
  ✓  108 [chromium] › tests/e2e/admin-list-recovery.spec.ts:23:1 › missing admin detail records retain HTTP 404 before any fallback streams (1.9s)
  ✓  109 [chromium] › tests/e2e/admin-list-recovery.spec.ts:38:1 › existing detail records still render after the pre-stream lookup (1.5s)
  ✓  110 [chromium] › tests/e2e/admin-list-recovery.spec.ts:73:1 › retry re-runs the real server query and recovers after the database fault clears (812ms)
  ✓  111 [chromium] › tests/e2e/admin-list-recovery.spec.ts:111:1 › capability denials are HTTP redirects before list loading can stream (577ms)
  ✓  112 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:51:1 › two tabs submit only intentional edits and keep both changes on the same tier (2.5s)
  ✓  113 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:83:1 › a stale edit cannot overwrite another tab; reload before explicitly restoring defaults (2.7s)
  ✓  114 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:122:1 › a failed editor read never turns defaults into an editable baseline (1.1s)
  ✓  115 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:143:1 › an audit failure rolls back the value, preserves the draft and permits one retry (864ms)
  ✓  116 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:167:1 › a session lost after load cannot save the draft (652ms)
  ✓  117 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:180:1 › a simulated refresh-pending result offers refresh only after a real commit (979ms)
  ✓  118 [chromium] › tests/e2e/legal-owner.spec.ts:59:1 › owner reviews, edits, withdraws and restores without silently republishing; shared legal DB stays untouched (8.2s)
  ✓  119 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › admin session cannot read either owner page or see owner navigation (895ms)
  ✓  120 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › customer session cannot read either owner page or see owner navigation (685ms)
  ✓  121 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › collaborator session cannot read either owner page or see owner navigation (847ms)
  ✓  122 [chromium] › tests/e2e/product-image-identity.spec.ts:22:1 › a mixed-case upload has one stable URL in the editor, product metadata and JSON-LD (1.2s)
  ✓  123 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (2.0s)
  ✓  124 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › en: follow books-only and matching category links through deactivation and deletion (6.9s)
  ✓  125 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › en: #275 display variant, real stock and display-only fallback (3.7s)
  ✓  126 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.4s)
  ✓  127 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.1s)
  ✓  128 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › es-MX: #275 display variant, real stock and display-only fallback (3.2s)
  ✓  129 [chromium] › tests/e2e/checkout-country.spec.ts:24:3 › en: correct an invalid country inline and place exactly one order (3.0s)
  ✓  130 [chromium] › tests/e2e/checkout-country.spec.ts:24:3 › es-MX: correct an invalid country inline and place exactly one order (2.5s)
  ✓  131 [chromium] › tests/e2e/legal-outage.spec.ts:7:1 › cold-start legal settings failure keeps statutory disclosure visible instead of assuming MX is off (1.1s)
  ✓  132 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.4s)
  ✓  133 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (423ms)
  ✓  134 [chromium] › tests/e2e/locale-profiles.spec.ts:312:5 › en prefixed › keeps admin and account authorization on canonical URLs (2.6s)
  ✓  135 [chromium] › tests/e2e/locale-profiles.spec.ts:393:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.3s)
  ✓  136 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (3.3s)
  ✓  137 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (259ms)
  ✓  138 [chromium] › tests/e2e/locale-profiles.spec.ts:312:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (2.9s)
  ✓  139 [chromium] › tests/e2e/locale-profiles.spec.ts:393:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.2s)
  ✓  140 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › en contact: reading privacy is not consent; server rejects a missing checkbox (2.7s)
  ✓  141 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › en newsletter: reading privacy is not consent; server rejects a missing checkbox (2.2s)
  ✓  142 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › es-MX contact: reading privacy is not consent; server rejects a missing checkbox (2.3s)
  ✓  143 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › es-MX newsletter: reading privacy is not consent; server rejects a missing checkbox (2.1s)
  ✓  144 [chromium] › tests/e2e/product-media.spec.ts:67:3 › 375px: 4:3 product media and unclipped badges with initials and images (2.1s)
  ✓  145 [chromium] › tests/e2e/product-media.spec.ts:67:3 › 1440px: 4:3 product media and unclipped badges with initials and images (2.1s)
  ✓  146 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: disabled › en: shoppers and crawlers see the same facts (2.5s)
  ✓  147 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: disabled › es-MX: shoppers and crawlers see the same facts (2.0s)
  ✓  148 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: reviewed › en: shoppers and crawlers see the same facts (3.7s)
  ✓  149 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: reviewed › es-MX: shoppers and crawlers see the same facts (3.1s)
  ✓  150 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: unknown › en: shoppers and crawlers see the same facts (2.9s)
  ✓  151 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: unknown › es-MX: shoppers and crawlers see the same facts (2.3s)
  ✓  152 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Release smoke › checks the built page profile, disabled URLs and admin login (1.1s)
  ✓  153 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (496ms)

  3 skipped
  150 passed (4.3m)
    End-to-End Browser Journeys passed
--> Running Gate 6b: Themed Override E2E...

> commerce-starter@0.1.0 test:e2e:theme:screens
> bash scripts/theming/e2e-packs.sh

--> themed E2E: THEME_PACKS=atelier-sample

Running 16 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.7s)
  ✓   2 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › en: follow books-only and matching category links through deactivation and deletion (6.4s)
  ✓   3 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › en: #275 display variant, real stock and display-only fallback (3.2s)
  ✓   4 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.4s)
  ✓   5 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › es-MX: follow books-only and matching category links through deactivation and deletion (7.1s)
  ✓   6 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › es-MX: #275 display variant, real stock and display-only fallback (3.2s)
  ✓   7 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: disabled › en: shoppers and crawlers see the same facts (2.7s)
  ✓   8 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: disabled › es-MX: shoppers and crawlers see the same facts (2.0s)
  ✓   9 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: reviewed › en: shoppers and crawlers see the same facts (3.8s)
  ✓  10 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: reviewed › es-MX: shoppers and crawlers see the same facts (3.4s)
  ✓  11 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: unknown › en: shoppers and crawlers see the same facts (2.8s)
  ✓  12 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: unknown › es-MX: shoppers and crawlers see the same facts (2.1s)
  ✓  13 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (2.2s)
  ✓  14 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override (427ms)
  -  15 [chromium] › tests/e2e/theme-override.spec.ts:207:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -  16 [chromium] › tests/e2e/theme-override.spec.ts:232:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back

  2 skipped
  14 passed (54.1s)
--> themed E2E: THEME_PACKS=editorial-reference

Running 16 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.8s)
  ✓   2 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › en: follow books-only and matching category links through deactivation and deletion (6.5s)
  ✓   3 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › en: #275 display variant, real stock and display-only fallback (3.4s)
  ✓   4 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.4s)
  ✓   5 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.3s)
  ✓   6 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › es-MX: #275 display variant, real stock and display-only fallback (3.5s)
  ✓   7 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: disabled › en: shoppers and crawlers see the same facts (2.7s)
  ✓   8 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: disabled › es-MX: shoppers and crawlers see the same facts (2.2s)
  ✓   9 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: reviewed › en: shoppers and crawlers see the same facts (3.9s)
  ✓  10 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: reviewed › es-MX: shoppers and crawlers see the same facts (3.1s)
  ✓  11 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: unknown › en: shoppers and crawlers see the same facts (2.9s)
  ✓  12 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: unknown › es-MX: shoppers and crawlers see the same facts (2.1s)
  ✓  13 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (1.9s)
  -  14 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  ✓  15 [chromium] › tests/e2e/theme-override.spec.ts:207:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window (951ms)
  ✓  16 [chromium] › tests/e2e/theme-override.spec.ts:232:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back (610ms)

  1 skipped
  15 passed (55.1s)
    Themed Override E2E passed
ALL 9 VERIFICATION STAGES PASSED! Verification written to reports/FINAL_RELEASE_REPORT.md (copied to reports/latest.md)
```

## Appended 2026-12-13T04:28:52.502Z

- **command**: `cat reports/latest.md`
- **exit**: 0

```text
# Milestone Release & Verification Report

Started: 2026-12-13 04:21:31 UTC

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

## Appended 2026-12-13T04:29:46.300Z

- **command**: `git rev-parse HEAD && git status --porcelain && npx vitest run tests/unit/pdp-split.test.tsx tests/unit/storefront-facts.test.tsx tests/integration/storefront-facts.test.tsx tests/unit/store-policy.test.ts --reporter verbose 2>&1`
- **exit**: 0

```text
3282872f35b4241c7b4d489209f962e78b3d6d35
?? docs/planning/issues/GH-275-shared-storefront.md

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe= Conekta= → null 472ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=   Conekta=	 → null 56ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=local-only Conekta= → Stripe 76ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe= Conekta=local-only → Conekta 48ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=local-only Conekta=local-only → Stripe 105ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 en: show only configured, localized public hours 204ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 es-MX: show only configured, localized public hours 18ms
 ✓ tests/unit/storefront-facts.test.tsx > applies the existing checkout rule inclusively to the explicit 10,000 fixture 0ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, en > requires an explicit policy and denomination, not the legacy default 8ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, en > renders the supplied USD threshold inclusively with Money and no fulfillment promise 7ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, en > renders the supplied MXN threshold inclusively with Money and no fulfillment promise 2ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, en > handles a zero fee or threshold without inventing a minimum and respects the switch 2ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, es-MX > requires an explicit policy and denomination, not the legacy default 6ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, es-MX > renders the supplied USD threshold inclusively with Money and no fulfillment promise 2ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, es-MX > renders the supplied MXN threshold inclusively with Money and no fulfillment promise 2ms
 ✓ tests/unit/storefront-facts.test.tsx > HIGH-04, es-MX > handles a zero fee or threshold without inventing a minimum and respects the switch 2ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > keeps the client controller below the surface budget and delegates all four regions 7ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > #275: keeps the retired display price but no action, selected ID, booking or sale 2ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > renders localized gallery semantics and stock state 0ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > keeps sale, variant, customization, quantity, and stock behavior in the buy box 3ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > renders specifications and supplemental details without commerce mutations 1ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > #275: eligibility and reviewed policy links for physical products 5ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > #275: eligibility and reviewed policy links for digital products 5ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > #275: eligibility and reviewed policy links for service products 4ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > #275: eligibility and reviewed policy links for booking products 4ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > #275: eligibility and reviewed policy links for undefined products 4ms
 ✓ tests/unit/pdp-split.test.tsx > PDP split regression contract (ISS-204) > omits the booking region when no server-rendered picker is applicable 0ms
 ✓ tests/unit/store-policy.test.ts > store shipping policy > charges standard shipping below the free threshold and zero at/above it 0ms
 ✓ tests/unit/store-policy.test.ts > store shipping policy > does not let negative or non-finite input produce a negative charge 0ms
 ✓ tests/unit/store-policy.test.ts > store shipping policy > reports the same threshold the cart drawer and promo copy use 0ms

 Test Files  4 passed (4)
      Tests  30 passed (30)
   Start at  04:28:53
   Duration  2.88s (transform 637ms, setup 27ms, collect 974ms, tests 1.45s, environment 0ms, prepare 171ms)
```

## Appended 2026-12-13T04:29:46.300Z

- **command**: `npx playwright test tests/e2e/storefront-facts.spec.ts --retries=0 --repeat-each=2 2>&1`
- **exit**: 0

```text

Running 12 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: disabled › en: shoppers and crawlers see the same facts (2.9s)
  ✓   2 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: disabled › es-MX: shoppers and crawlers see the same facts (1.9s)
  ✓   3 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: reviewed › en: shoppers and crawlers see the same facts (3.8s)
  ✓   4 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: reviewed › es-MX: shoppers and crawlers see the same facts (3.2s)
  ✓   5 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: unknown › en: shoppers and crawlers see the same facts (2.5s)
  ✓   6 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: unknown › es-MX: shoppers and crawlers see the same facts (2.1s)
  ✓   7 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: disabled › en: shoppers and crawlers see the same facts (2.6s)
  ✓   8 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: disabled › es-MX: shoppers and crawlers see the same facts (2.3s)
  ✓   9 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: reviewed › en: shoppers and crawlers see the same facts (3.8s)
  ✓  10 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: reviewed › es-MX: shoppers and crawlers see the same facts (2.9s)
  ✓  11 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: unknown › en: shoppers and crawlers see the same facts (2.8s)
  ✓  12 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: unknown › es-MX: shoppers and crawlers see the same facts (2.0s)

  12 passed (48.7s)
```

## Appended 2026-12-13T04:45:13.831Z

- **command**: `git rev-parse HEAD && git status --porcelain && npm run verify 2>&1`
- **exit**: 0

```text
8dfc40215095830120b78ee2314d43e48126276d
?? docs/planning/issues/GH-275-shared-storefront.md

> commerce-starter@0.1.0 verify
> bash scripts/verify.sh

Commerce Starter verification — 2026-12-13 04:37:37 UTC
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

 ✓ tests/unit/iss-156-access-inventory.test.ts (5 tests) 1090ms
   ✓ ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class  1056ms
 ✓ tests/unit/register-role-guard.test.ts (9 tests) 555ms
   ✓ registerUser role guard > exposes an explicit allowlist that excludes owner and collaborator  463ms
 ✓ tests/unit/locale-profiles.test.ts (25 tests) 345ms
 ✓ tests/unit/verify.test.ts (14 tests) 342ms
 ✓ tests/unit/design-tokens.test.ts (276 tests) 281ms
 ✓ tests/unit/other-boundary-security.test.ts (4 tests) 213ms
 ✓ tests/unit/deliverable-download-boundaries.test.ts (4 tests) 218ms
 ✓ tests/unit/settings-audit.test.ts (9 tests) 99ms
stderr | tests/unit/admin-list-pagination.test.tsx > admin list routes execute SQL windows (real Drizzle query builder) > sessions requests 25 rows + lookahead, with offset and deterministic order
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/unit/admin-list-pagination.test.tsx (48 tests) 96ms
 ✓ tests/unit/llm-config.test.ts (22 tests) 38ms
 ✓ tests/unit/surfaces/admin-contract.test.tsx (65 tests) 73ms
 ✓ tests/unit/storefront-smoke.test.ts (23 tests) 120ms
 ✓ tests/unit/email.test.ts (6 tests) 70ms
 ✓ tests/unit/email-scope-guards.test.ts (6 tests) 66ms
 ✓ tests/unit/i18n.test.ts (4 tests) 44ms
 ✓ tests/unit/catalog-import-parser.test.ts (14 tests) 40ms
 ✓ tests/unit/storefront-facts.test.tsx (9 tests) 33ms
 ✓ tests/unit/component-catalog.test.ts (9 tests) 34ms
 ✓ tests/unit/legal-compliance.test.tsx (30 tests) 36ms
 ✓ tests/unit/role-source-static.test.ts (6 tests) 40ms
 ✓ tests/unit/surfaces/palette-gate.test.ts (18 tests) 33ms
 ✓ tests/unit/pdp-split.test.tsx (11 tests) 33ms
 ✓ tests/unit/newsletter-welcome-fail-closed.test.ts (4 tests) 32ms
 ✓ tests/unit/settings-registry.test.ts (16 tests) 24ms
 ✓ tests/unit/empty-states/states.test.tsx (40 tests) 22ms
 ✓ tests/unit/components/form-controls.test.tsx (52 tests) 27ms
 ✓ tests/unit/platform-status.test.ts (11 tests) 23ms
 ✓ tests/unit/storefront-slot-usage.test.ts (14 tests) 23ms
{"level":"warn","time":"2026-12-13T04:37:57.435Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"LLM endpoint returned HTTP 500"}
{"level":"warn","time":"2026-12-13T04:37:57.436Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T04:37:57.438Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T04:37:57.439Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider refused: cleartext_credential"}
{"level":"warn","time":"2026-12-13T04:37:57.443Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/unit/ai-deliverables-adapter-costs.test.ts (9 tests) 15ms
 ✓ tests/unit/push-env.test.ts (42 tests) 19ms
 ✓ tests/unit/components/display.test.tsx (43 tests) 15ms
 ✓ tests/unit/availability-time.test.ts (15 tests) 17ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx (5 tests) 13ms
stderr | tests/unit/components/button.test.tsx > Button > forwards rest props and refs to the native button
A button can only specify a formAction along with type="submit" or no type.

 ✓ tests/unit/components/button.test.tsx (33 tests) 14ms
 ✓ tests/unit/release-audit-checks.test.ts (38 tests) 13ms
 ✓ tests/unit/legal-review.test.tsx (9 tests) 16ms
 ✓ tests/unit/components/atom-contract.test.ts (16 tests) 13ms
 ✓ tests/unit/deploy-vercel.test.ts (26 tests) 12ms
 ✓ tests/unit/empty-states/image-upload.test.ts (33 tests) 13ms
 ✓ tests/unit/ready-llm-config.test.ts (5 tests) 9ms
 ✓ tests/unit/product-create-action.test.ts (16 tests) 10ms
 ✓ tests/unit/components/structure.test.tsx (19 tests) 8ms
 ✓ tests/unit/compliance-readiness.test.ts (25 tests) 8ms
 ✓ tests/unit/headless-cors.test.ts (9 tests) 9ms
 ✓ tests/unit/commerce-screen-defaults.test.tsx (19 tests) 8ms
 ✓ tests/unit/compliance-rendering.test.tsx (5 tests) 10ms
 ✓ tests/unit/storage-presign.test.ts (3 tests) 8ms
 ✓ tests/unit/ai-deliverables-handler.test.ts (4 tests) 9ms
 ✓ tests/unit/surfaces/admin-nav.test.tsx (7 tests) 15ms
 ✓ tests/unit/csp-middleware.test.ts (9 tests) 8ms
 ✓ tests/unit/deploy-iss159.test.ts (22 tests) 8ms
 ✓ tests/unit/backup-security.test.ts (5 tests) 8ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts (9 tests) 6ms
 ✓ tests/unit/contact-newsletter-actions.test.ts (5 tests) 7ms
 ✓ tests/unit/seo.test.ts (18 tests) 5ms
 ✓ tests/unit/compliance-registry.test.ts (14 tests) 10ms
 ✓ tests/unit/unsubscribe-token.test.ts (19 tests) 5ms
 ✓ tests/unit/ai-deliverables.test.ts (3 tests) 7ms
 ✓ tests/unit/theme-activation.test.ts (9 tests) 7ms
 ✓ tests/unit/payments-outbound.test.ts (19 tests) 8ms
 ✓ tests/unit/booking-action-error-security.test.ts (1 test) 12ms
 ✓ tests/unit/product-create-page.test.ts (2 tests) 7ms
 ✓ tests/unit/checkout-country.test.ts (30 tests) 6ms
 ✓ tests/unit/privacy-response-templates.test.ts (3 tests) 1ms
 ✓ tests/unit/marketing-prompts.test.ts (10 tests) 6ms
 ✓ tests/unit/rls-migration-safety.test.ts (8 tests) 5ms
 ✓ tests/unit/local-provider.test.ts (53 tests) 4ms
 ✓ tests/unit/pg-error-unwrap.test.ts (7 tests) 4ms
 ✓ tests/unit/zod4-compat.test.ts (4 tests) 5ms
 ✓ tests/unit/openapi-spec.test.ts (12 tests) 5ms
 ✓ tests/unit/rejection-limiter.test.ts (3 tests) 5ms
 ✓ tests/unit/theming.test.ts (4 tests) 5ms
 ✓ tests/unit/email-provider.test.ts (22 tests) 6ms
 ✓ tests/unit/evidence-hygiene.test.ts (11 tests) 4ms
 ✓ tests/unit/catalog-browse-filters.test.ts (23 tests) 4ms
 ✓ tests/unit/env-template-docs.test.ts (12 tests) 2ms
 ✓ tests/unit/no-pii-logs.test.ts (7 tests) 4ms
 ✓ tests/unit/incident-drill.test.ts (14 tests) 3ms
 ✓ tests/unit/ai-deliverables-cost-controls.test.ts (23 tests) 4ms
 ✓ tests/unit/logger.test.ts (3 tests) 3ms
 ✓ tests/unit/compliance-source-static.test.ts (9 tests) 4ms
 ✓ tests/unit/email-transport.test.ts (10 tests) 3ms
 ✓ tests/unit/newsletter-csv.test.ts (9 tests) 4ms
 ✓ tests/unit/deploy-preflight.test.ts (18 tests) 5ms
 ✓ tests/unit/catalog-import-object-key.test.ts (5 tests) 3ms
 ✓ tests/unit/migration-safety.test.ts (15 tests) 3ms
 ✓ tests/unit/order-proof.test.ts (12 tests) 3ms
 ✓ tests/unit/settings-values.test.ts (13 tests) 3ms
 ✓ tests/unit/design-system-gate.test.ts (6 tests) 2ms
 ✓ tests/unit/product-customizations.test.ts (10 tests) 3ms
 ✓ tests/unit/payments.test.ts (9 tests) 3ms
 ✓ tests/unit/session-token.test.ts (10 tests) 2ms
 ✓ tests/unit/contact-inbox.test.ts (11 tests) 2ms
 ✓ tests/unit/smoke.test.ts (17 tests) 2ms
 ✓ tests/unit/rate-limit-buckets.test.ts (11 tests) 2ms
 ✓ tests/unit/jitsi.test.ts (3 tests) 1ms
 ✓ tests/unit/migrate-contract-guard.test.ts (3 tests) 2ms
 ✓ tests/unit/deploy-rollback-policy.test.ts (12 tests) 2ms
 ✓ tests/unit/api-error-security.test.ts (6 tests) 2ms
 ✓ tests/unit/theme-pack.test.ts (3 tests) 2ms
 ✓ tests/unit/csp.test.ts (8 tests) 6ms
 ✓ tests/unit/privacy-export.test.ts (4 tests) 2ms
 ✓ tests/unit/components/cn.test.ts (8 tests) 2ms
 ✓ tests/unit/pricing.test.ts (7 tests) 2ms
 ✓ tests/unit/i18n-scanner.test.ts (6 tests) 2ms
 ✓ tests/unit/contact-reconcile-args.test.ts (8 tests) 2ms
 ✓ tests/unit/totp.test.ts (4 tests) 2ms
 ✓ tests/unit/order-authorization.test.ts (14 tests) 2ms
 ✓ tests/unit/availability-windows.test.ts (10 tests) 2ms
 ✓ tests/unit/production-guard.test.ts (7 tests) 2ms
 ✓ tests/unit/csp-report.test.ts (4 tests) 1ms
 ✓ tests/unit/worker-route.test.ts (3 tests) 2ms
 ✓ tests/unit/order-proof-env-guard.test.ts (6 tests) 1ms
 ✓ tests/unit/owner-claim.test.ts (6 tests) 1ms
 ✓ tests/unit/checkout-navigation.test.ts (8 tests) 1ms
 ✓ tests/unit/db-urls.test.ts (8 tests) 1ms
 ✓ tests/unit/deploy-ci-assert.test.ts (6 tests) 1ms
 ✓ tests/unit/direct-database-url.test.ts (4 tests) 1ms
 ✓ tests/unit/setup-wizard.test.ts (7 tests) 1ms
 ✓ tests/unit/catalog-import-token.test.ts (3 tests) 1ms
 ✓ tests/unit/e2e-db-target.test.ts (6 tests) 1ms
 ✓ tests/unit/screen-props.test.ts (4 tests) 1ms
 ✓ tests/unit/owner-governance.test.ts (7 tests) 1ms
 ✓ tests/unit/contact-delivery-freeze.test.ts (5 tests) 3ms
 ✓ tests/unit/permissions.test.ts (5 tests) 1ms
 ✓ tests/unit/session-revocation-form.test.tsx (1 test) 1ms
 ✓ tests/unit/migration-phase.test.ts (5 tests) 1ms
 ✓ tests/unit/checkout-identity-source.test.ts (6 tests) 1ms
 ✓ tests/unit/deliverable-authorization.test.ts (4 tests) 1ms
 ✓ tests/unit/privacy-deletion.test.ts (5 tests) 1ms
 ✓ tests/unit/settings-form-labels.test.tsx (5 tests) 1ms
 ✓ tests/unit/deploy-state.test.ts (4 tests) 1ms
 ✓ tests/unit/db-url-usage.test.ts (8 tests) 1ms
 ✓ tests/unit/privacy-business-days.test.ts (5 tests) 1ms
 ✓ tests/unit/screen-registry.test.ts (4 tests) 1ms
 ✓ tests/unit/status-database-free-path.test.ts (4 tests) 1ms
 ✓ tests/unit/booking-slots.test.ts (2 tests) 1ms
 ✓ tests/unit/surfaces/setup-nav-badge.test.ts (5 tests) 1ms
 ✓ tests/unit/booking-0021-cutover.test.ts (2 tests) 1ms
 ✓ tests/unit/privacy-retention-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/deploy-evidence.test.ts (4 tests) 1ms
 ✓ tests/unit/booking-migration-phase.test.ts (1 test) 1ms
 ✓ tests/unit/legal-disclaimer.test.ts (3 tests) 0ms
 ✓ tests/unit/booking-errors.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-rectification.test.ts (2 tests) 1ms
 ✓ tests/unit/n1-contract-check.test.ts (3 tests) 1ms
 ✓ tests/unit/postgres-js-url.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-requests.test.ts (3 tests) 1ms
 ✓ tests/unit/store-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/db-client-options.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-state-machine.test.ts (3 tests) 0ms
 ✓ tests/unit/drill-cli.test.ts (2 tests) 0ms
 ✓ tests/unit/pagination-policy.test.ts (2 tests) 0ms
 ✓ tests/unit/booking-preference.test.ts (2 tests) 0ms
 ✓ tests/unit/storage.test.ts (1 test) 0ms
 ✓ tests/unit/jobs.test.ts (1 test) 0ms

 Test Files  156 passed (156)
      Tests  1971 passed (1971)
   Start at  04:37:50
   Duration  10.52s (transform 2.43s, setup 153ms, collect 4.32s, tests 4.59s, environment 3ms, prepare 217ms)

    Unit Tests passed
--> Running Gate 4: Integration Tests...

> commerce-starter@0.1.0 test:integration
> vitest run tests/integration


 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/legal-release.test.ts (7 tests) 8464ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > exits zero for demo drafts and one for the same live fixture, with a report  855ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > blocks missing MX fields, placeholders and unreviewed publications, then passes complete reviewed live data  955ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > returns BLOCK for unreachable DB or missing settings instead of inventing demo mode  746ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > release-audit writes the legal BLOCK section and exits nonzero; existing gates still execute  5781ms
{"level":"warn","time":"2026-12-13T04:38:12.348Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T04:38:12.705Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T04:38:13.670Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
 ✓ tests/integration/legal-bootstrap.test.ts (4 tests) 2799ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > blocks the pending audit contract while recording the legal bootstrap deferral  899ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > makes the mandatory post-migration gate decisive: missing settings BLOCK, seeded demo WARN, live drafts BLOCK, reviewed live PASS  1543ms
 ✓ tests/integration/checkout-retirement.test.ts (9 tests) 1588ms
   ✓ rejects an inactive selection before payment (mixed cart: false); removal works  412ms
 ✓ tests/integration/release-audit.test.ts (4 tests) 1472ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > env-contract exits 0 on a valid production env and 1 on a missing BLOCK var  445ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > security-smoke exits 1 on a seeded secret log and 0 on a clean tree  371ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > migration-safety fixture exits 1 without an allow-destructive comment and 0 with it  307ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > verification-debt exits 1 with an open row and 0 when empty  347ms
 ✓ tests/integration/locale-payment-urls.test.ts (6 tests) 1154ms
 ✓ tests/integration/product-image-contract.test.ts (14 tests) 1024ms
 ✓ tests/integration/headless-api.test.ts (12 tests) 1129ms
 ✓ tests/integration/fresh-database.test.ts (4 tests) 1027ms
   ✓ fresh-database detection (release bootstrap) > accepts a pending contract migration in preflight only before the first migration  844ms
 ✓ tests/integration/checkout-consent.test.ts (22 tests) 806ms
 ✓ tests/integration/catalog-storefront.test.ts (32 tests) 840ms
 ✓ tests/integration/storefront-facts.test.tsx (7 tests) 665ms
stderr | tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > session browse moves from first 25 to remaining records
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/integration/admin-list-pagination.test.tsx (17 tests) 758ms
 ✓ tests/integration/settings-configuration.test.ts (31 tests) 573ms
 ✓ tests/integration/catalog-import-upload.test.ts (7 tests) 499ms
 ✓ tests/integration/rls-policy-enforcement.test.ts (44 tests) 455ms
 ✓ tests/integration/auth-mfa.test.ts (5 tests) 409ms
 ✓ tests/integration/legal-documents.test.ts (8 tests) 400ms
   ✓ Integration: legal documents (LEG-AC-01/07/08/09) > falls back on a real unavailable database without presenting it as release-ready  314ms
 ✓ tests/integration/catalog-titles.test.ts (6 tests) 402ms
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

 ✓ tests/integration/contact-inbox.test.ts (19 tests) 401ms
 ✓ tests/integration/session-revocation-race.test.ts (7 tests) 395ms
 ✓ tests/integration/session-revocation.test.ts (9 tests) 382ms
 ✓ tests/integration/rls-context.test.ts (7 tests) 352ms
 ✓ tests/integration/catalog-import.test.ts (16 tests) 287ms
 ✓ tests/integration/audit-immutability.test.ts (4 tests) 341ms
 ✓ tests/integration/rls-context-bridge.test.ts (4 tests) 333ms
 ✓ tests/integration/seeded-users.test.ts (5 tests) 317ms
 ✓ tests/integration/database-runtime-check.test.ts (2 tests) 309ms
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

 ✓ tests/integration/booking-email.test.ts (6 tests) 283ms
 ✓ tests/integration/booking-engine.test.ts (7 tests) 1247ms
   ✓ Booking Engine Integration > enforces active-slot overlap exclusion at the database under concurrent inserts  1042ms
 ✓ tests/integration/account-deletion.test.ts (7 tests) 248ms
 ✓ tests/integration/auth.test.ts (5 tests) 238ms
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

 ✓ tests/integration/catalog.test.ts (6 tests) 197ms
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

 ✓ tests/integration/inventory-stock-safety.test.ts (1 test) 166ms
 ✓ tests/integration/auth-session.test.ts (3 tests) 186ms
 ✓ tests/integration/newsletter-lifecycle.test.ts (16 tests) 155ms
 ✓ tests/integration/contact-helpdesk.test.ts (7 tests) 159ms
 ✓ tests/integration/legal-admin.test.ts (9 tests) 159ms
 ✓ tests/integration/newsletter.test.ts (8 tests) 73ms
 ✓ tests/integration/privacy-retention.test.ts (4 tests) 106ms
 ✓ tests/integration/admin-actions.test.ts (24 tests) 87ms
 ✓ tests/integration/payments-checkout.test.ts (2 tests) 78ms
{"level":"warn","time":"2026-12-13T04:38:36.479Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-BUDGET-1797136716431-8e5135-1797136716431-8e5135","reason":"order_budget","limit":1,"used":0,"requested":281,"dailyTokensUsed":"[redacted]"}
{"level":"warn","time":"2026-12-13T04:38:36.486Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-ORDER_CAP-1797136716431-8e5135-1797136716431-8e5135","reason":"order_budget","limit":8000,"used":8000,"requested":2271,"dailyTokensUsed":"[redacted]"}
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts (6 tests) 88ms
 ✓ tests/integration/rls-defense-prototype.test.ts (3 tests) 85ms
 ✓ tests/integration/cart.test.ts (2 tests) 84ms
 ✓ tests/integration/booking-preference.test.ts (4 tests) 77ms
 ✓ tests/integration/product-customizations.test.ts (5 tests) 64ms
 ✓ tests/integration/session-signing.test.ts (6 tests) 80ms
 ✓ tests/integration/conekta-webhook-secret.test.ts (2 tests) 51ms
 ✓ tests/integration/dashboard-sprint0.test.ts (8 tests) 49ms
 ✓ tests/integration/payments.test.ts (2 tests) 58ms
 ✓ tests/integration/privacy-rectification.test.ts (6 tests) 63ms
 ✓ tests/integration/admin-rbac.test.ts (1 test) 56ms
{"level":"warn","time":"2026-12-13T04:38:37.633Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
{"level":"warn","time":"2026-12-13T04:38:37.652Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/worker-route.test.ts (1 test) 71ms
 ✓ tests/integration/webhooks.test.ts (2 tests) 57ms
 ✓ tests/integration/privacy-requests.test.ts (7 tests) 52ms
 ✓ tests/integration/email-verification.test.ts (7 tests) 34ms
 ✓ tests/integration/account-export.test.ts (4 tests) 45ms
 ✓ tests/integration/checkout.test.ts (1 test) 29ms
 ✓ tests/integration/owner-governance.test.ts (6 tests) 41ms
 ✓ tests/integration/storage.test.ts (2 tests) 29ms
 ✓ tests/integration/deliverables.test.ts (1 test) 32ms
{"level":"warn","time":"2026-12-13T04:38:38.190Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/ai-deliverables.test.ts (1 test) 33ms
 ✓ tests/integration/contact-rate-limit.test.ts (9 tests) 30ms
 ✓ tests/integration/inventory.test.ts (3 tests) 16ms
 ✓ tests/integration/collaborators.test.ts (2 tests) 22ms
 ✓ tests/integration/booking-reminders.test.ts (1 test) 23ms
 ✓ tests/integration/owner-bootstrap.test.ts (5 tests) 22ms
 ✓ tests/integration/deliverable-download-security.test.ts (3 tests) 21ms
 ✓ tests/integration/checkout-identity.test.ts (3 tests) 8ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx (36 tests) 17ms
 ✓ tests/integration/jobs.test.ts (2 tests) 19ms
 ✓ tests/integration/maintenance-mode.test.ts (8 tests) 13ms
 ✓ tests/integration/email.test.ts (1 test) 9ms
 ✓ tests/integration/post-payment-jobs.test.ts (1 test) 7ms
 ✓ tests/integration/booking-expiry.test.ts (1 test) 6ms
 ✓ tests/integration/db.test.ts (4 tests) 5ms
 ✓ tests/integration/admin-product.test.ts (1 test) 3ms

 Test Files  77 passed (77)
      Tests  574 passed (574)
   Start at  04:38:01
   Duration  37.25s (transform 2.41s, setup 105ms, collect 3.89s, tests 32.36s, environment 2ms, prepare 96ms)

    Integration Tests passed
--> Running Gate 5: Next.js App Router Build...

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 58ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 270ms
  Running TypeScript ...
  Finished TypeScript in 4.6s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 124ms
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

Running 155 tests using 1 worker

  ✓    1 [chromium] › tests/e2e/admin-arco.spec.ts:72:1 › records a rectification request and corrects an open order (2.6s)
  ✓    2 [chromium] › tests/e2e/admin-booking-preference.spec.ts:61:3 › per-user booking preference (ISS-216) › collaborator off hides My Sessions/My Calendar and the dashboard cards (3.2s)
  ✓    3 [chromium] › tests/e2e/admin-booking-preference.spec.ts:90:3 › per-user booking preference (ISS-216) › admin off hides only the personal surfaces, not admin Sessions or KPIs (2.2s)
  ✓    4 [chromium] › tests/e2e/admin-configuration.spec.ts:20:3 › Admin configuration E2E (ISS-182) › renders the three tiers and shows where each value comes from (1.2s)
  ✓    5 [chromium] › tests/e2e/admin-configuration.spec.ts:44:3 › Admin configuration E2E (ISS-182) › saves a budget change and applies it on the next request (2.4s)
  ✓    6 [chromium] › tests/e2e/admin-configuration.spec.ts:75:3 › Admin configuration E2E (ISS-182) › the module switch follows the stored value, not the environment (2.4s)
  ✓    7 [chromium] › tests/e2e/admin-configuration.spec.ts:111:3 › Admin configuration E2E (ISS-182) › rejects an out-of-range value and does not persist it (1.1s)
  ✓    8 [chromium] › tests/e2e/admin-configuration.spec.ts:123:3 › Admin configuration E2E (ISS-182) › the setup wizard surfaces the seeded configuration for review (1.6s)
  ✓    9 [chromium] › tests/e2e/admin-inventory.spec.ts:4:3 › Admin Backoffice Inventory Adjustment E2E › authenticates as admin, navigates to inventory, and updates stock level (997ms)
  ✓   10 [chromium] › tests/e2e/admin-list-pagination.spec.ts:51:1 › products and orders page real filtered rows; a changed filter resets the page (3.3s)
  ✓   11 [chromium] › tests/e2e/admin-list-pagination.spec.ts:84:1 › pending list query streams the loading contract on page/filter navigation (2.4s)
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
  ✓   13 [chromium] › tests/e2e/admin-ops.spec.ts:21:3 › Admin ops screens E2E (ISS-117 P2/P3) › admin sees sessions, customers, jobs, deliverables, newsletter (3.1s)
  ✓   14 [chromium] › tests/e2e/admin-ops.spec.ts:74:3 › Admin ops screens E2E (ISS-117 P2/P3) › the LLM costs page redirects anonymous visitors to login (305ms)
  ✓   15 [chromium] › tests/e2e/admin-ops.spec.ts:79:3 › Admin ops screens E2E (ISS-117 P2/P3) › collaborators are denied every ops screen (2.6s)
  ✓   16 [chromium] › tests/e2e/admin-order-detail.spec.ts:63:3 › Admin order detail E2E › finds, views, fulfills, and cancels an order (1.3s)
  ✓   17 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:21:3 › admin product import storage fallback (GH-213b) › falls back to multipart when storage returns 503 for <= 4 MB files (2.1s)
  ✓   18 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:75:3 › admin product import storage fallback (GH-213b) › refuses multipart fallback and shows storage error for > 4 MB files (2.4s)
  ✓   19 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:122:3 › admin product import storage fallback (GH-213b) › falls back to multipart when object preview returns 503 for <= 4 MB files (2.1s)
  ✓   20 [chromium] › tests/e2e/admin-product-import.spec.ts:21:3 › admin product import (ISS-213) › previews and imports a CSV catalog (2.0s)
  ✓   21 [chromium] › tests/e2e/admin-product-import.spec.ts:93:3 › admin product import (ISS-213) › requires confirmation before deactivating an omitted variant (2.1s)
  ✓   22 [chromium] › tests/e2e/admin-product-prompts.spec.ts:17:3 › Admin product edit — Prompts tab E2E › renders 5 drafts and supports copy + download (1.4s)
  ✓   23 [chromium] › tests/e2e/admin-product-prompts.spec.ts:66:3 › Admin product edit — Prompts tab E2E › denies collaborators the product edit screens (901ms)
  ✓   24 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:23:3 › sessions filter follows the URL › clearing the filter also clears the select (1.5s)
  ✓   25 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:37:3 › sessions filter follows the URL › submitting after a clear does not resurrect the old filter (2.2s)
  ✓   26 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:28:3 › admin setup reminder (ISS-216) › the owner sees a labelled setup badge, not a bare dot (680ms)
  ✓   27 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:40:3 › admin setup reminder (ISS-216) › the setup badge never claims completion when setup is unfinished (667ms)
  ✓   28 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:47:3 › admin setup reminder (ISS-216) › keeps the original data-incomplete marker on the setup link (655ms)
  ✓   29 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:54:3 › admin setup reminder (ISS-216) › the setup link still navigates and stays owner-only (1.2s)
  ✓   30 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:62:3 › admin setup reminder (ISS-216) › a non-owner never sees the setup entry at all (1.3s)
  ✓   31 [chromium] › tests/e2e/admin-sidebar.spec.ts:27:3 › admin sidebar hierarchy (ISS-215) › admin sees the ordered groups and a live active state (1.5s)
  ✓   32 [chromium] › tests/e2e/admin-sidebar.spec.ts:53:3 › admin sidebar hierarchy (ISS-215) › active state follows client-side navigation (1.0s)
  ✓   33 [chromium] › tests/e2e/admin-sidebar.spec.ts:62:3 › admin sidebar hierarchy (ISS-215) › operations is collapsed unless one of its children is active (1.3s)
  ✓   34 [chromium] › tests/e2e/admin-sidebar.spec.ts:72:3 › admin sidebar hierarchy (ISS-215) › collaborator sees only overview, sales, and account (896ms)
  ✓   35 [chromium] › tests/e2e/admin-sidebar.spec.ts:84:3 › admin sidebar hierarchy (ISS-215) › owner sees the owner secondary group and the admin groups (959ms)
  ✓   36 [chromium] › tests/e2e/admin-sidebar.spec.ts:93:3 › admin sidebar hierarchy (ISS-215) › mobile rail keeps the same groups and test ids (934ms)
  ✓   37 [chromium] › tests/e2e/admin.spec.ts:5:3 › Admin Backoffice E2E › allows admin to log in and view inventory dashboard (661ms)
  ✓   38 [chromium] › tests/e2e/admin.spec.ts:17:3 › Admin Backoffice E2E › density control applies compact mode and persists it across reloads (983ms)
  ✓   39 [chromium] › tests/e2e/auth.spec.ts:4:3 › Authentication E2E › allows customer to log in and redirects appropriately (603ms)
  ✓   40 [chromium] › tests/e2e/auth.spec.ts:16:3 › Authentication E2E › rejects unauthorized access to admin dashboard (346ms)
  ✓   41 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › minimal-mono light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   42 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › minimal-mono dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   43 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › warm-editorial light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   44 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › warm-editorial dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   45 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › cyber-modern light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   46 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › cyber-modern dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   47 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › atelier-sample light: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   48 [chromium] › tests/e2e/card-contrast.spec.ts:102:5 › atelier-sample dark: interactive Card text and focus contrast on default and inverse surfaces (1.5s)
  ✓   49 [chromium] › tests/e2e/catalog-pagination.spec.ts:81:3 › Catalog pagination (ISS-190) › splits the result set into 24 + 6 with no overlap (647ms)
  ✓   50 [chromium] › tests/e2e/catalog-pagination.spec.ts:111:3 › Catalog pagination (ISS-190) › preserves the search and sort when paging (726ms)
  ✓   51 [chromium] › tests/e2e/catalog-pagination.spec.ts:135:3 › Catalog pagination (ISS-190) › applying a filter resets to page 1 (906ms)
  ✓   52 [chromium] › tests/e2e/catalog-pagination.spec.ts:150:3 › Catalog pagination (ISS-190) › shows an honest out-of-range state instead of a fake empty catalog (590ms)
  ✓   53 [chromium] › tests/e2e/catalog-pagination.spec.ts:168:3 › Catalog pagination (ISS-190) › normalizes an invalid page value to page 1 (574ms)
  ✓   54 [chromium] › tests/e2e/catalog-pagination.spec.ts:176:3 › Catalog pagination (ISS-190) › keeps the two empty states distinct (538ms)
  ✓   55 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:24:3 › Catalog sale pricing & attribute facets (ISS-113) › shows a sale badge on the discounted seeded product card (548ms)
  ✓   56 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:36:3 › Catalog sale pricing & attribute facets (ISS-113) › shows no sale badge on a product without a compare-at price (532ms)
  ✓   57 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:45:3 › Catalog sale pricing & attribute facets (ISS-113) › filters the catalog by public attribute facets (826ms)
  ✓   58 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:64:3 › Catalog sale pricing & attribute facets (ISS-113) › PDP renders the sale block and the attributes spec list (550ms)
  ✓   59 [chromium] › tests/e2e/checkout-consent.spec.ts:3:1 › checkout rejects missing consent even after browser validation is bypassed (1.6s)
  ✓   60 [chromium] › tests/e2e/checkout-journey.spec.ts:4:3 › Full Checkout & Order Confirmation E2E › completes end-to-end checkout and lands on order confirmation (1.2s)
  ✓   61 [chromium] › tests/e2e/checkout-payment-states.spec.ts:27:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_failed banner and keeps the form retryable (879ms)
  ✓   62 [chromium] › tests/e2e/checkout-payment-states.spec.ts:41:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner (849ms)
  ✓   63 [chromium] › tests/e2e/checkout-payment-states.spec.ts:51:3 › Checkout payment states (ISS-105 client half) › ignores payment params outside the allowlist (882ms)
  ✓   64 [chromium] › tests/e2e/checkout-payment-states.spec.ts:57:3 › Checkout payment states (ISS-105 client half) › unconfigured checkout lands on confirmation with the not-configured notice (1.2s)
  ✓   65 [chromium] › tests/e2e/contact-admin.spec.ts:16:3 › Contact inbox (ISS-167) › submitting the contact form persists the enquiry and it reaches the admin inbox (2.4s)
  ✓   66 [chromium] › tests/e2e/contact-admin.spec.ts:74:3 › Contact inbox (ISS-167) › admin can note, reply, assign, tag, filter and export (5.3s)
  ✓   67 [chromium] › tests/e2e/contact-admin.spec.ts:165:3 › Contact inbox (ISS-167) › honeypot submissions are dropped silently and never stored (1.5s)
  ✓   68 [chromium] › tests/e2e/iss-202-forms.spec.ts:17:1 › registration retains required fields and password validation (464ms)
  ✓   69 [chromium] › tests/e2e/iss-202-forms.spec.ts:29:1 › setup remains owner-only and renders its disclaimer (1.6s)
  ✓   70 [chromium] › tests/e2e/iss-202-forms.spec.ts:41:1 › admin creates a product with extended fields (1.3s)
  ✓   71 [chromium] › tests/e2e/iss-202-forms.spec.ts:85:1 › admin create and edit reject blank titles and store trimmed Unicode (7.3s)
  ✓   72 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six en documents with explicit draft status and footer links (1.6s)
  ✓   73 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six es-MX documents with explicit draft status and footer links (1.6s)
  ✓   74 [chromium] › tests/e2e/legal-pages.spec.ts:42:3 › Public legal documents (LEG-AC-02–05/11) › preserves cookie preferences after moving the document to server rendering (469ms)
  ✓   75 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:29:3 › Newsletter unsubscribe (ISS-127) › GET shows a masked confirmation without mutating; POST is idempotent (1.0s)
  ✓   76 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:80:3 › Newsletter unsubscribe (ISS-127) › reports an address that was never subscribed as nothing to do (581ms)
  ✓   77 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:91:3 › Newsletter unsubscribe (ISS-127) › rejects a tampered token with its own explanation (380ms)
  ✓   78 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:103:3 › Newsletter unsubscribe (ISS-127) › explains an expired link instead of failing silently (357ms)
  ✓   79 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:119:3 › Newsletter unsubscribe (ISS-127) › is not indexable (102ms)
  ✓   80 [chromium] › tests/e2e/privacy-rights.spec.ts:22:3 › Privacy rights E2E › shows the email and deletion panels (786ms)
  ✓   81 [chromium] › tests/e2e/privacy-rights.spec.ts:28:3 › Privacy rights E2E › requests and cancels account deletion during the grace period (1.2s)
  ✓   82 [chromium] › tests/e2e/product-visibility-no-redeploy.spec.ts:32:3 › Admin-created products are visible without a redeploy › a product created in the admin appears on home, catalog page 1 and its PDP (2.1s)
  ✓   83 [chromium] › tests/e2e/seo-metadata.spec.ts:10:3 › SEO metadata, sitemap & robots (ISS-114) › serves /sitemap.xml with locale-prefixed product URLs and lastmod (106ms)
  ✓   84 [chromium] › tests/e2e/seo-metadata.spec.ts:25:3 › SEO metadata, sitemap & robots (ISS-114) › serves /robots.txt with the sensitive-route policy and sitemap reference (85ms)
  ✓   85 [chromium] › tests/e2e/seo-metadata.spec.ts:43:3 › SEO metadata, sitemap & robots (ISS-114) › PDP renders Product+Breadcrumb JSON-LD and OG/Twitter/canonical metadata (424ms)
  ✓   86 [chromium] › tests/e2e/seo-metadata.spec.ts:103:3 › SEO metadata, sitemap & robots (ISS-114) › catalog has one heading and ItemList in SSR and the settled DOM (577ms)
  ✓   87 [chromium] › tests/e2e/seo-metadata.spec.ts:119:3 › SEO metadata, sitemap & robots (ISS-114) › newsletter submit shows the success state (665ms)
[WebServer] {"level":"warn","time":"2026-12-13T04:40:49.675Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   88 [chromium] › tests/e2e/status-page.spec.ts:13:3 › Status page (ISS-164) › is public, reachable without a session, and names every component (376ms)
[WebServer] {"level":"warn","time":"2026-12-13T04:40:50.396Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   89 [chromium] › tests/e2e/status-page.spec.ts:33:3 › Status page (ISS-164) › is linked from the footer so it can be found without a URL (548ms)
[WebServer] {"level":"warn","time":"2026-12-13T04:40:50.905Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   90 [chromium] › tests/e2e/status-page.spec.ts:46:3 › Status page (ISS-164) › has a Spanish page and links it from the Spanish footer (607ms)
[WebServer] {"level":"warn","time":"2026-12-13T04:40:51.747Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   91 [chromium] › tests/e2e/status-page.spec.ts:60:3 › Status page (ISS-164) › renders for a signed-in visitor (812ms)
  ✓   92 [chromium] › tests/e2e/storefront.spec.ts:14:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders the localized home title in Spanish (386ms)
  ✓   93 [chromium] › tests/e2e/storefront.spec.ts:19:3 › Storefront Purchasing Journey & Cart Drawer E2E › accepts a custom home title but rejects a layout fallback or missing title (423ms)
  ✓   94 [chromium] › tests/e2e/storefront.spec.ts:37:3 › Storefront Purchasing Journey & Cart Drawer E2E › navigates landing page, views rich PDP, adds to cart (opening drawer), and visits cart (990ms)
  ✓   95 [chromium] › tests/e2e/storefront.spec.ts:78:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders public institutional & legal pages and submits contact form (2.3s)
  ✓   96 [chromium] › tests/e2e/storefront.spec.ts:122:3 › Storefront Purchasing Journey & Cart Drawer E2E › shows the localized recovery link for an unknown storefront route (456ms)
  ✓   97 [chromium] › tests/e2e/streaming.spec.ts:5:3 › streamed-content assertion readiness › waits for a staged React segment to be removed (105ms)
  ✓   98 [chromium] › tests/e2e/streaming.spec.ts:15:3 › streamed-content assertion readiness › does not hide persistent duplicate headings or JSON-LD (309ms)
  ✓   99 [chromium] › tests/e2e/theme-fallback.spec.ts:4:3 › Theming fallback (no pack active) › renders the default hero, not a slot override (359ms)
[WebServer] {"level":"warn","time":"2026-12-13T04:40:58.356Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓  100 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (1.2s)
  -  101 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  -  102 [chromium] › tests/e2e/theme-override.spec.ts:207:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -  103 [chromium] › tests/e2e/theme-override.spec.ts:232:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back
  ✓  104 [chromium] › tests/e2e/theme-token-contract.spec.ts:46:3 › Generated theme token runtime contract › server cookies switch shell and controls across presets/modes and survive reload without style injection (800ms)
[WebServer] {"level":"warn","time":"2026-12-13T04:40:59.568Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓  105 [chromium] › tests/e2e/theme-token-contract.spec.ts:88:3 › Generated theme token runtime contract › unknown cookies fall back to the configured preset and valid mode defaults (379ms)
  ✓  106 [chromium] › tests/e2e/theme-token-contract.spec.ts:102:3 › Default storefront mode › no cookie ignores the dark OS preference and defaults to light (358ms)
  ✓  107 [chromium] › tests/e2e/theme-token-contract.spec.ts:111:3 › Default storefront mode › an explicit system mode still follows the dark OS preference (367ms)
  ✓  108 [chromium] › tests/e2e/admin-list-recovery.spec.ts:23:1 › missing admin detail records retain HTTP 404 before any fallback streams (1.9s)
  ✓  109 [chromium] › tests/e2e/admin-list-recovery.spec.ts:38:1 › existing detail records still render after the pre-stream lookup (1.3s)
  ✓  110 [chromium] › tests/e2e/admin-list-recovery.spec.ts:73:1 › retry re-runs the real server query and recovers after the database fault clears (883ms)
  ✓  111 [chromium] › tests/e2e/admin-list-recovery.spec.ts:111:1 › capability denials are HTTP redirects before list loading can stream (598ms)
  ✓  112 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:51:1 › two tabs submit only intentional edits and keep both changes on the same tier (2.2s)
  ✓  113 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:83:1 › a stale edit cannot overwrite another tab; reload before explicitly restoring defaults (2.5s)
  ✓  114 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:122:1 › a failed editor read never turns defaults into an editable baseline (968ms)
  ✓  115 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:143:1 › an audit failure rolls back the value, preserves the draft and permits one retry (1.1s)
  ✓  116 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:167:1 › a session lost after load cannot save the draft (720ms)
  ✓  117 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:180:1 › a simulated refresh-pending result offers refresh only after a real commit (1.1s)
  ✓  118 [chromium] › tests/e2e/legal-owner.spec.ts:59:1 › owner reviews, edits, withdraws and restores without silently republishing; shared legal DB stays untouched (9.1s)
  ✓  119 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › admin session cannot read either owner page or see owner navigation (962ms)
  ✓  120 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › customer session cannot read either owner page or see owner navigation (775ms)
  ✓  121 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › collaborator session cannot read either owner page or see owner navigation (968ms)
  ✓  122 [chromium] › tests/e2e/product-image-identity.spec.ts:22:1 › a mixed-case upload has one stable URL in the editor, product metadata and JSON-LD (1.3s)
  ✓  123 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.9s)
  ✓  124 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › en: follow books-only and matching category links through deactivation and deletion (6.7s)
  ✓  125 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › en: #275 display variant, real stock and display-only fallback (3.1s)
  ✓  126 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.4s)
  ✓  127 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.4s)
  ✓  128 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › es-MX: #275 display variant, real stock and display-only fallback (3.6s)
  ✓  129 [chromium] › tests/e2e/checkout-country.spec.ts:24:3 › en: correct an invalid country inline and place exactly one order (3.1s)
  ✓  130 [chromium] › tests/e2e/checkout-country.spec.ts:24:3 › es-MX: correct an invalid country inline and place exactly one order (2.3s)
  ✓  131 [chromium] › tests/e2e/checkout-retirement.spec.ts:24:3 › en: retire a variant after opening checkout, remove it and order only the other line (1.6s)
  ✓  132 [chromium] › tests/e2e/checkout-retirement.spec.ts:24:3 › es-MX: retire a variant after opening checkout, remove it and order only the other line (1.5s)
  ✓  133 [chromium] › tests/e2e/legal-outage.spec.ts:7:1 › cold-start legal settings failure keeps statutory disclosure visible instead of assuming MX is off (1.2s)
  ✓  134 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.4s)
  ✓  135 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (419ms)
  ✓  136 [chromium] › tests/e2e/locale-profiles.spec.ts:312:5 › en prefixed › keeps admin and account authorization on canonical URLs (3.0s)
  ✓  137 [chromium] › tests/e2e/locale-profiles.spec.ts:393:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓  138 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (3.9s)
  ✓  139 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (271ms)
  ✓  140 [chromium] › tests/e2e/locale-profiles.spec.ts:312:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (2.5s)
  ✓  141 [chromium] › tests/e2e/locale-profiles.spec.ts:393:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓  142 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › en contact: reading privacy is not consent; server rejects a missing checkbox (2.8s)
  ✓  143 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › en newsletter: reading privacy is not consent; server rejects a missing checkbox (2.5s)
  ✓  144 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › es-MX contact: reading privacy is not consent; server rejects a missing checkbox (2.2s)
  ✓  145 [chromium] › tests/e2e/privacy-consent.spec.ts:20:5 › es-MX newsletter: reading privacy is not consent; server rejects a missing checkbox (2.4s)
  ✓  146 [chromium] › tests/e2e/product-media.spec.ts:67:3 › 375px: 4:3 product media and unclipped badges with initials and images (2.5s)
  ✓  147 [chromium] › tests/e2e/product-media.spec.ts:67:3 › 1440px: 4:3 product media and unclipped badges with initials and images (2.2s)
  ✓  148 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: disabled › en: shoppers and crawlers see the same facts (2.7s)
  ✓  149 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: disabled › es-MX: shoppers and crawlers see the same facts (2.0s)
  ✓  150 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: reviewed › en: shoppers and crawlers see the same facts (4.3s)
  ✓  151 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: reviewed › es-MX: shoppers and crawlers see the same facts (3.7s)
  ✓  152 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: unknown › en: shoppers and crawlers see the same facts (2.9s)
  ✓  153 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: unknown › es-MX: shoppers and crawlers see the same facts (2.2s)
  ✓  154 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Release smoke › checks the built page profile, disabled URLs and admin login (1.1s)
  ✓  155 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (740ms)

  3 skipped
  152 passed (4.6m)
    End-to-End Browser Journeys passed
--> Running Gate 6b: Themed Override E2E...

> commerce-starter@0.1.0 test:e2e:theme:screens
> bash scripts/theming/e2e-packs.sh

--> themed E2E: THEME_PACKS=atelier-sample

Running 16 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (2.5s)
  ✓   2 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › en: follow books-only and matching category links through deactivation and deletion (6.8s)
  ✓   3 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › en: #275 display variant, real stock and display-only fallback (3.7s)
  ✓   4 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.5s)
  ✓   5 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.0s)
  ✓   6 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › es-MX: #275 display variant, real stock and display-only fallback (3.7s)
  ✓   7 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: disabled › en: shoppers and crawlers see the same facts (2.7s)
  ✓   8 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: disabled › es-MX: shoppers and crawlers see the same facts (2.2s)
  ✓   9 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: reviewed › en: shoppers and crawlers see the same facts (4.0s)
  ✓  10 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: reviewed › es-MX: shoppers and crawlers see the same facts (3.0s)
  ✓  11 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: unknown › en: shoppers and crawlers see the same facts (2.8s)
  ✓  12 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: unknown › es-MX: shoppers and crawlers see the same facts (2.0s)
  ✓  13 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (2.2s)
  ✓  14 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override (439ms)
  -  15 [chromium] › tests/e2e/theme-override.spec.ts:207:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -  16 [chromium] › tests/e2e/theme-override.spec.ts:232:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back

  2 skipped
  14 passed (55.5s)
--> themed E2E: THEME_PACKS=editorial-reference

Running 16 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (1.8s)
  ✓   2 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › en: follow books-only and matching category links through deactivation and deletion (6.4s)
  ✓   3 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › en: #275 display variant, real stock and display-only fallback (3.1s)
  ✓   4 [chromium] › tests/e2e/catalog-promotions.spec.ts:74:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.4s)
  ✓   5 [chromium] › tests/e2e/catalog-promotions.spec.ts:123:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.1s)
  ✓   6 [chromium] › tests/e2e/catalog-promotions.spec.ts:191:3 › es-MX: #275 display variant, real stock and display-only fallback (3.7s)
  ✓   7 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: disabled › en: shoppers and crawlers see the same facts (2.7s)
  ✓   8 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: disabled › es-MX: shoppers and crawlers see the same facts (2.1s)
  ✓   9 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: reviewed › en: shoppers and crawlers see the same facts (4.0s)
  ✓  10 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: reviewed › es-MX: shoppers and crawlers see the same facts (3.0s)
  ✓  11 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: unknown › en: shoppers and crawlers see the same facts (2.5s)
  ✓  12 [chromium] › tests/e2e/storefront-facts.spec.ts:105:7 › Storefront facts: unknown › es-MX: shoppers and crawlers see the same facts (2.0s)
  ✓  13 [chromium] › tests/e2e/theme-override.spec.ts:41:1 › HIGH-01: a deployed preset stays with its slots; screens alone leave switching enabled (1.7s)
  -  14 [chromium] › tests/e2e/theme-override.spec.ts:152:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  ✓  15 [chromium] › tests/e2e/theme-override.spec.ts:207:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window (806ms)
  ✓  16 [chromium] › tests/e2e/theme-override.spec.ts:232:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back (510ms)

  1 skipped
  15 passed (53.7s)
    Themed Override E2E passed
ALL 9 VERIFICATION STAGES PASSED! Verification written to reports/FINAL_RELEASE_REPORT.md (copied to reports/latest.md)
```

## Appended 2026-12-13T04:45:14.397Z

- **command**: `cat reports/latest.md`
- **exit**: 0

```text
# Milestone Release & Verification Report

Started: 2026-12-13 04:37:37 UTC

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

## Appended 2026-12-13T04:45:51.337Z

- **command**: `git rev-parse HEAD && git status --porcelain && npx vitest run tests/unit/openapi-spec.test.ts tests/integration/checkout-retirement.test.ts --reporter verbose 2>&1`
- **exit**: 0

```text
8dfc40215095830120b78ee2314d43e48126276d
?? docs/planning/issues/GH-275-shared-storefront.md

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/checkout-retirement.test.ts > rejects an inactive selection before payment (mixed cart: false); removal works 518ms
 ✓ tests/integration/checkout-retirement.test.ts > rejects an inactive selection before payment (mixed cart: true); removal works 78ms
 ✓ tests/integration/checkout-retirement.test.ts > retire after reservation: allow a paid transition, recheck only a fresh attempt 58ms
 ✓ tests/integration/checkout-retirement.test.ts > retire after reservation: allow a cancelled transition, recheck only a fresh attempt 54ms
 ✓ tests/integration/checkout-retirement.test.ts > checks the complete set before reserving even part of it, including missing rows 32ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > retirement commits first 129ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first 144ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > retirement commits first 203ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first 149ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > is a valid OpenAPI 3.1.0 document with a dynamic server URL 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > documents every shipped /api/v1 route file 2ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > declares Bearer and cookie security schemes 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > requires the shared nonblank title on both admin product operations 1ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > documents gallery UUIDs, ownership failures, the cap and legacy redirects 1ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > models the ISS-115 customization contracts 1ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > documents country validation on shipping and optional billing 1ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > distinguishes a retired variant from a pending payment on checkout 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > keeps shipping and tax out of the checkout request contract (F1) 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > requires explicit consent and documents 422/503 without client version inputs (ISS-126) 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > documents the complete surface with no deferred endpoints 0ms
 ✓ tests/unit/openapi-spec.test.ts > Unit: OpenAPI 3.1 contract coverage > builds an agent pack with the dynamic base URL and all three recipes 0ms

 Test Files  2 passed (2)
      Tests  21 passed (21)
   Start at  04:45:19
   Duration  2.86s (transform 590ms, setup 23ms, collect 759ms, tests 1.72s, environment 0ms, prepare 154ms)
```

## Appended 2026-12-13T04:45:51.337Z

- **command**: `for i in 1 2; do npx vitest run tests/integration/checkout-retirement.test.ts --reporter verbose 2>&1 || exit $?; done`
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/checkout-retirement.test.ts > rejects an inactive selection before payment (mixed cart: false); removal works 504ms
 ✓ tests/integration/checkout-retirement.test.ts > rejects an inactive selection before payment (mixed cart: true); removal works 80ms
 ✓ tests/integration/checkout-retirement.test.ts > retire after reservation: allow a paid transition, recheck only a fresh attempt 58ms
 ✓ tests/integration/checkout-retirement.test.ts > retire after reservation: allow a cancelled transition, recheck only a fresh attempt 52ms
 ✓ tests/integration/checkout-retirement.test.ts > checks the complete set before reserving even part of it, including missing rows 35ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > retirement commits first 135ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first 150ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > retirement commits first 200ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first 160ms

 Test Files  1 passed (1)
      Tests  9 passed (9)
   Start at  04:45:23
   Duration  2.80s (transform 529ms, setup 22ms, collect 677ms, tests 1.75s, environment 0ms, prepare 98ms)


 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/checkout-retirement.test.ts > rejects an inactive selection before payment (mixed cart: false); removal works 541ms
 ✓ tests/integration/checkout-retirement.test.ts > rejects an inactive selection before payment (mixed cart: true); removal works 87ms
 ✓ tests/integration/checkout-retirement.test.ts > retire after reservation: allow a paid transition, recheck only a fresh attempt 80ms
 ✓ tests/integration/checkout-retirement.test.ts > retire after reservation: allow a cancelled transition, recheck only a fresh attempt 65ms
 ✓ tests/integration/checkout-retirement.test.ts > checks the complete set before reserving even part of it, including missing rows 44ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > retirement commits first 141ms
 ✓ tests/integration/checkout-retirement.test.ts > admin retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first 148ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > retirement commits first 201ms
 ✓ tests/integration/checkout-retirement.test.ts > import retirement vs API checkout with PostgreSQL lock witnesses > checkout commits first 153ms

 Test Files  1 passed (1)
      Tests  9 passed (9)
   Start at  04:45:26
   Duration  3.00s (transform 601ms, setup 21ms, collect 784ms, tests 1.82s, environment 0ms, prepare 104ms)
```

## Appended 2026-12-13T04:45:51.337Z

- **command**: `npx playwright test tests/e2e/checkout-retirement.spec.ts --retries=0 --repeat-each=3 2>&1`
- **exit**: 0

```text

Running 6 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/checkout-retirement.spec.ts:24:3 › en: retire a variant after opening checkout, remove it and order only the other line (2.5s)
  ✓  2 [chromium] › tests/e2e/checkout-retirement.spec.ts:24:3 › es-MX: retire a variant after opening checkout, remove it and order only the other line (1.9s)
  ✓  3 [chromium] › tests/e2e/checkout-retirement.spec.ts:24:3 › en: retire a variant after opening checkout, remove it and order only the other line (2.3s)
  ✓  4 [chromium] › tests/e2e/checkout-retirement.spec.ts:24:3 › es-MX: retire a variant after opening checkout, remove it and order only the other line (1.6s)
  ✓  5 [chromium] › tests/e2e/checkout-retirement.spec.ts:24:3 › en: retire a variant after opening checkout, remove it and order only the other line (2.5s)
  ✓  6 [chromium] › tests/e2e/checkout-retirement.spec.ts:24:3 › es-MX: retire a variant after opening checkout, remove it and order only the other line (1.6s)

  6 passed (20.6s)
```
