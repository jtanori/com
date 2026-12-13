# command: npm run verify 2>&1
# revision: 662a29b (+1 dirty)
# runner: sandbox
# date: 2026-12-13T00:18:40.900Z
# exit: 1

# GH-275 — REVIEW

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

## Command

- **command**: `npm run verify 2>&1`
- **date**: 2026-12-13T00:18:40.900Z
- **exit**: 1

```text

> commerce-starter@0.1.0 verify
> bash scripts/verify.sh

Commerce Starter verification — 2026-12-13 00:17:47 UTC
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

 ✓ tests/unit/iss-156-access-inventory.test.ts (5 tests) 1071ms
   ✓ ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class  1045ms
 ✓ tests/unit/register-role-guard.test.ts (9 tests) 548ms
   ✓ registerUser role guard > exposes an explicit allowlist that excludes owner and collaborator  461ms
 ✓ tests/unit/verify.test.ts (14 tests) 337ms
 ✓ tests/unit/design-tokens.test.ts (276 tests) 254ms
 ✓ tests/unit/other-boundary-security.test.ts (4 tests) 234ms
 ✓ tests/unit/deliverable-download-boundaries.test.ts (4 tests) 204ms
stderr | tests/unit/admin-list-pagination.test.tsx > admin list routes execute SQL windows (real Drizzle query builder) > sessions requests 25 rows + lookahead, with offset and deterministic order
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/unit/admin-list-pagination.test.tsx (48 tests) 112ms
 ✓ tests/unit/settings-audit.test.ts (9 tests) 89ms
 ✓ tests/unit/surfaces/admin-contract.test.tsx (65 tests) 75ms
 ✓ tests/unit/email.test.ts (6 tests) 66ms
 ✓ tests/unit/email-scope-guards.test.ts (6 tests) 62ms
 ✓ tests/unit/i18n.test.ts (4 tests) 43ms
 ✓ tests/unit/catalog-import-parser.test.ts (14 tests) 42ms
 ✓ tests/unit/newsletter-welcome-fail-closed.test.ts (4 tests) 38ms
 ✓ tests/unit/role-source-static.test.ts (6 tests) 39ms
 ✓ tests/unit/empty-states/states.test.tsx (40 tests) 23ms
 ✓ tests/unit/component-catalog.test.ts (9 tests) 36ms
 ✓ tests/unit/legal-compliance.test.tsx (30 tests) 40ms
 ✓ tests/unit/surfaces/palette-gate.test.ts (18 tests) 35ms
 ✓ tests/unit/llm-config.test.ts (22 tests) 53ms
 ✓ tests/unit/pdp-split.test.tsx (5 tests) 10ms
 ✓ tests/unit/settings-registry.test.ts (16 tests) 26ms
 ✓ tests/unit/platform-status.test.ts (11 tests) 23ms
 ✓ tests/unit/storefront-slot-usage.test.ts (14 tests) 33ms
 ✓ tests/unit/components/form-controls.test.tsx (50 tests) 20ms
 ✓ tests/unit/components/display.test.tsx (43 tests) 16ms
 ✓ tests/unit/availability-time.test.ts (15 tests) 17ms
 ✓ tests/unit/release-audit-checks.test.ts (37 tests) 18ms
 ✓ tests/unit/csp-middleware.test.ts (9 tests) 16ms
{"level":"warn","time":"2026-12-13T00:18:06.309Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"LLM endpoint returned HTTP 500"}
{"level":"warn","time":"2026-12-13T00:18:06.310Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T00:18:06.311Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T00:18:06.311Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider refused: cleartext_credential"}
{"level":"warn","time":"2026-12-13T00:18:06.312Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/unit/ai-deliverables-adapter-costs.test.ts (9 tests) 10ms
 ✓ tests/unit/empty-states/image-upload.test.ts (33 tests) 12ms
 ✓ tests/unit/push-env.test.ts (41 tests) 13ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx (5 tests) 18ms
 ✓ tests/unit/deploy-vercel.test.ts (26 tests) 14ms
stderr | tests/unit/components/button.test.tsx > Button > forwards rest props and refs to the native button
A button can only specify a formAction along with type="submit" or no type.

 ✓ tests/unit/components/button.test.tsx (33 tests) 15ms
 ✓ tests/unit/components/atom-contract.test.ts (16 tests) 13ms
 ✓ tests/unit/legal-review.test.tsx (9 tests) 14ms
 ✓ tests/unit/compliance-registry.test.ts (14 tests) 10ms
 ✓ tests/unit/product-create-action.test.ts (16 tests) 10ms
 ✓ tests/unit/compliance-rendering.test.tsx (5 tests) 15ms
 ✓ tests/unit/commerce-screen-defaults.test.tsx (19 tests) 7ms
 ✓ tests/unit/ready-llm-config.test.ts (5 tests) 8ms
 ✓ tests/unit/surfaces/admin-nav.test.tsx (7 tests) 9ms
 ✓ tests/unit/components/structure.test.tsx (19 tests) 8ms
 ✓ tests/unit/headless-cors.test.ts (9 tests) 7ms
 ✓ tests/unit/ai-deliverables-handler.test.ts (4 tests) 8ms
 ✓ tests/unit/compliance-readiness.test.ts (25 tests) 10ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts (9 tests) 5ms
 ✓ tests/unit/booking-action-error-security.test.ts (1 test) 9ms
 ✓ tests/unit/storage-presign.test.ts (3 tests) 9ms
 ✓ tests/unit/payments-outbound.test.ts (19 tests) 15ms
 ✓ tests/unit/deploy-iss159.test.ts (22 tests) 7ms
 ✓ tests/unit/ai-deliverables.test.ts (3 tests) 17ms
 ✓ tests/unit/seo.test.ts (18 tests) 5ms
 ✓ tests/unit/backup-security.test.ts (5 tests) 7ms
 ✓ tests/unit/contact-newsletter-actions.test.ts (5 tests) 6ms
 ✓ tests/unit/product-create-page.test.ts (2 tests) 6ms
 ✓ tests/unit/marketing-prompts.test.ts (10 tests) 8ms
 ✓ tests/unit/rls-migration-safety.test.ts (8 tests) 13ms
 ✓ tests/unit/theming.test.ts (4 tests) 5ms
 ✓ tests/unit/rejection-limiter.test.ts (3 tests) 5ms
 ✓ tests/unit/email-provider.test.ts (22 tests) 5ms
 ✓ tests/unit/unsubscribe-token.test.ts (19 tests) 5ms
 ✓ tests/unit/order-proof-env-guard.test.ts (6 tests) 1ms
 ✓ tests/unit/pg-error-unwrap.test.ts (7 tests) 5ms
 ✓ tests/unit/openapi-spec.test.ts (9 tests) 4ms
 ✓ tests/unit/evidence-hygiene.test.ts (11 tests) 4ms
 ✓ tests/unit/compliance-source-static.test.ts (9 tests) 4ms
 ✓ tests/unit/order-proof.test.ts (12 tests) 3ms
 ✓ tests/unit/newsletter-csv.test.ts (9 tests) 3ms
 ✓ tests/unit/catalog-browse-filters.test.ts (22 tests) 4ms
 ✓ tests/unit/no-pii-logs.test.ts (7 tests) 4ms
 ✓ tests/unit/local-provider.test.ts (53 tests) 4ms
 ✓ tests/unit/zod4-compat.test.ts (4 tests) 4ms
 ✓ tests/unit/ai-deliverables-cost-controls.test.ts (23 tests) 8ms
 ✓ tests/unit/theme-pack.test.ts (3 tests) 3ms
 ✓ tests/unit/catalog-import-object-key.test.ts (5 tests) 3ms
 ✓ tests/unit/incident-drill.test.ts (12 tests) 3ms
 ✓ tests/unit/deploy-preflight.test.ts (18 tests) 2ms
 ✓ tests/unit/migration-safety.test.ts (15 tests) 3ms
 ✓ tests/unit/logger.test.ts (3 tests) 3ms
 ✓ tests/unit/product-customizations.test.ts (10 tests) 3ms
 ✓ tests/unit/components/cn.test.ts (8 tests) 3ms
 ✓ tests/unit/smoke.test.ts (17 tests) 7ms
 ✓ tests/unit/settings-values.test.ts (13 tests) 3ms
 ✓ tests/unit/deploy-ci-assert.test.ts (6 tests) 1ms
 ✓ tests/unit/contact-inbox.test.ts (11 tests) 3ms
 ✓ tests/unit/design-system-gate.test.ts (6 tests) 2ms
 ✓ tests/unit/payments.test.ts (9 tests) 3ms
 ✓ tests/unit/env-template-docs.test.ts (12 tests) 3ms
 ✓ tests/unit/session-token.test.ts (10 tests) 2ms
 ✓ tests/unit/rate-limit-buckets.test.ts (11 tests) 2ms
 ✓ tests/unit/email-transport.test.ts (10 tests) 2ms
 ✓ tests/unit/deploy-rollback-policy.test.ts (12 tests) 3ms
 ✓ tests/unit/privacy-export.test.ts (4 tests) 2ms
 ✓ tests/unit/csp.test.ts (8 tests) 2ms
 ✓ tests/unit/api-error-security.test.ts (6 tests) 2ms
 ✓ tests/unit/totp.test.ts (4 tests) 2ms
 ✓ tests/unit/contact-reconcile-args.test.ts (8 tests) 2ms
 ✓ tests/unit/catalog-import-token.test.ts (3 tests) 1ms
 ✓ tests/unit/production-guard.test.ts (7 tests) 2ms
 ✓ tests/unit/theme-activation.test.ts (3 tests) 2ms
 ✓ tests/unit/i18n-scanner.test.ts (6 tests) 2ms
 ✓ tests/unit/worker-route.test.ts (3 tests) 2ms
 ✓ tests/unit/migrate-contract-guard.test.ts (3 tests) 2ms
 ✓ tests/unit/pricing.test.ts (7 tests) 2ms
 ✓ tests/unit/order-authorization.test.ts (14 tests) 2ms
 ✓ tests/unit/availability-windows.test.ts (10 tests) 2ms
 ✓ tests/unit/direct-database-url.test.ts (4 tests) 1ms
 ✓ tests/unit/screen-props.test.ts (4 tests) 1ms
 ✓ tests/unit/e2e-db-target.test.ts (6 tests) 1ms
 ✓ tests/unit/setup-wizard.test.ts (7 tests) 1ms
 ✓ tests/unit/checkout-navigation.test.ts (8 tests) 1ms
 ✓ tests/unit/privacy-response-templates.test.ts (3 tests) 1ms
 ✓ tests/unit/owner-claim.test.ts (6 tests) 1ms
 ✓ tests/unit/db-urls.test.ts (8 tests) 1ms
 ✓ tests/unit/csp-report.test.ts (4 tests) 1ms
 ✓ tests/unit/permissions.test.ts (5 tests) 1ms
 ✓ tests/unit/migration-phase.test.ts (5 tests) 1ms
 ✓ tests/unit/owner-governance.test.ts (7 tests) 1ms
 ✓ tests/unit/session-revocation-form.test.tsx (1 test) 1ms
 ✓ tests/unit/contact-delivery-freeze.test.ts (5 tests) 1ms
 ✓ tests/unit/deliverable-authorization.test.ts (4 tests) 1ms
 ✓ tests/unit/status-database-free-path.test.ts (4 tests) 1ms
 ✓ tests/unit/checkout-identity-source.test.ts (6 tests) 1ms
 ✓ tests/unit/settings-form-labels.test.tsx (5 tests) 1ms
 ✓ tests/unit/privacy-deletion.test.ts (5 tests) 1ms
 ✓ tests/unit/jitsi.test.ts (3 tests) 1ms
 ✓ tests/unit/db-url-usage.test.ts (8 tests) 1ms
 ✓ tests/unit/screen-registry.test.ts (4 tests) 1ms
 ✓ tests/unit/privacy-business-days.test.ts (5 tests) 1ms
 ✓ tests/unit/surfaces/setup-nav-badge.test.ts (5 tests) 1ms
 ✓ tests/unit/deploy-state.test.ts (4 tests) 1ms
 ✓ tests/unit/booking-slots.test.ts (2 tests) 1ms
 ✓ tests/unit/booking-0021-cutover.test.ts (2 tests) 1ms
 ✓ tests/unit/n1-contract-check.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-retention-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/store-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-migration-phase.test.ts (1 test) 4ms
 ✓ tests/unit/privacy-requests.test.ts (3 tests) 1ms
 ✓ tests/unit/postgres-js-url.test.ts (3 tests) 1ms
 ✓ tests/unit/db-client-options.test.ts (3 tests) 1ms
 ✓ tests/unit/deploy-evidence.test.ts (4 tests) 1ms
 ✓ tests/unit/booking-errors.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-rectification.test.ts (2 tests) 1ms
 ✓ tests/unit/booking-state-machine.test.ts (3 tests) 1ms
 ✓ tests/unit/legal-disclaimer.test.ts (3 tests) 0ms
 ✓ tests/unit/pagination-policy.test.ts (2 tests) 1ms
 ✓ tests/unit/drill-cli.test.ts (2 tests) 0ms
 ✓ tests/unit/booking-preference.test.ts (2 tests) 0ms
 ✓ tests/unit/storage.test.ts (1 test) 0ms
 ✓ tests/unit/jobs.test.ts (1 test) 0ms

 Test Files  152 passed (152)
      Tests  1862 passed (1862)
   Start at  00:17:59
   Duration  9.81s (transform 2.34s, setup 146ms, collect 4.23s, tests 4.07s, environment 3ms, prepare 205ms)

    Unit Tests passed
--> Running Gate 4: Integration Tests...

> commerce-starter@0.1.0 test:integration
> vitest run tests/integration


 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/legal-release.test.ts (7 tests) 8087ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > exits zero for demo drafts and one for the same live fixture, with a report  849ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > blocks missing MX fields, placeholders and unreviewed publications, then passes complete reviewed live data  981ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > returns BLOCK for unreachable DB or missing settings instead of inventing demo mode  757ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > release-audit writes the legal BLOCK section and exits nonzero; existing gates still execute  5372ms
{"level":"warn","time":"2026-12-13T00:18:20.566Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T00:18:20.882Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T00:18:21.825Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
 ✓ tests/integration/legal-bootstrap.test.ts (4 tests) 2694ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > blocks the pending audit contract while recording the legal bootstrap deferral  874ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > makes the mandatory post-migration gate decisive: missing settings BLOCK, seeded demo WARN, live drafts BLOCK, reviewed live PASS  1502ms
 ✓ tests/integration/release-audit.test.ts (4 tests) 1563ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > env-contract exits 0 on a valid production env and 1 on a missing BLOCK var  429ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > security-smoke exits 1 on a seeded secret log and 0 on a clean tree  375ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > migration-safety fixture exits 1 without an allow-destructive comment and 0 with it  434ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > verification-debt exits 1 with an open row and 0 when empty  324ms
 ✓ tests/integration/headless-api.test.ts (12 tests) 1117ms
 ❯ tests/integration/booking-engine.test.ts (7 tests | 1 failed) 125ms
   ✓ Booking Engine Integration > calculates available slots and reserves a pending slot cleanly 27ms
   ✓ Booking Engine Integration > reserves a midnight slot advertised for an explicit collaborator 17ms
   ✓ Booking Engine Integration > keeps slots inside the exact requested UTC window 7ms
   × Booking Engine Integration > allows adjacent active slots and ignores cancelled overlaps 12ms
     → expected undefined to be defined
   ✓ Booking Engine Integration > rejects one of two concurrent reservations for the same slot 15ms
   ✓ Booking Engine Integration > enforces active-slot overlap exclusion at the database under concurrent inserts 22ms
   ✓ Booking Engine Integration > does not offer inactive collaborators even if their profile accepts bookings 14ms
 ✓ tests/integration/fresh-database.test.ts (4 tests) 1008ms
   ✓ fresh-database detection (release bootstrap) > accepts a pending contract migration in preflight only before the first migration  840ms
 ✓ tests/integration/product-image-contract.test.ts (14 tests) 932ms
 ✓ tests/integration/settings-configuration.test.ts (31 tests) 526ms
 ✓ tests/integration/catalog-storefront.test.ts (23 tests) 670ms
stderr | tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > session browse moves from first 25 to remaining records
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/integration/admin-list-pagination.test.tsx (17 tests) 628ms
 ✓ tests/integration/checkout-consent.test.ts (17 tests) 491ms
 ✓ tests/integration/catalog-import-upload.test.ts (7 tests) 506ms
 ✓ tests/integration/auth-mfa.test.ts (5 tests) 409ms
 ✓ tests/integration/session-revocation-race.test.ts (7 tests) 403ms
 ✓ tests/integration/session-revocation.test.ts (9 tests) 384ms
 ✓ tests/integration/rls-policy-enforcement.test.ts (44 tests) 446ms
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

 ✓ tests/integration/contact-inbox.test.ts (19 tests) 390ms
 ✓ tests/integration/rls-context.test.ts (7 tests) 364ms
 ✓ tests/integration/legal-documents.test.ts (8 tests) 387ms
   ✓ Integration: legal documents (LEG-AC-01/07/08/09) > falls back on a real unavailable database without presenting it as release-ready  304ms
 ✓ tests/integration/audit-immutability.test.ts (4 tests) 340ms
 ✓ tests/integration/rls-context-bridge.test.ts (4 tests) 335ms
 ✓ tests/integration/database-runtime-check.test.ts (2 tests) 309ms
 ✓ tests/integration/seeded-users.test.ts (5 tests) 308ms
 ✓ tests/integration/catalog-import.test.ts (16 tests) 246ms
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

 ✓ tests/integration/booking-email.test.ts (6 tests) 242ms
 ✓ tests/integration/account-deletion.test.ts (7 tests) 223ms
 ✓ tests/integration/auth.test.ts (5 tests) 214ms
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

 ✓ tests/integration/catalog.test.ts (6 tests) 182ms
 ✓ tests/integration/auth-session.test.ts (3 tests) 164ms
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

 ✓ tests/integration/inventory-stock-safety.test.ts (1 test) 162ms
 ✓ tests/integration/legal-admin.test.ts (9 tests) 157ms
 ✓ tests/integration/newsletter-lifecycle.test.ts (16 tests) 152ms
 ✓ tests/integration/contact-helpdesk.test.ts (7 tests) 135ms
 ✓ tests/integration/privacy-retention.test.ts (4 tests) 100ms
 ✓ tests/integration/payments-checkout.test.ts (2 tests) 62ms
{"level":"warn","time":"2026-12-13T00:18:38.524Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-BUDGET-1797121118479-8bdd07-1797121118479-8bdd07","reason":"order_budget","limit":1,"used":0,"requested":281,"dailyTokensUsed":"[redacted]"}
{"level":"warn","time":"2026-12-13T00:18:38.530Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-ORDER_CAP-1797121118479-8bdd07-1797121118479-8bdd07","reason":"order_budget","limit":8000,"used":8000,"requested":2271,"dailyTokensUsed":"[redacted]"}
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts (6 tests) 77ms
 ✓ tests/integration/admin-actions.test.ts (24 tests) 82ms
 ✓ tests/integration/newsletter.test.ts (8 tests) 65ms
 ✓ tests/integration/rls-defense-prototype.test.ts (3 tests) 72ms
 ✓ tests/integration/payments.test.ts (2 tests) 56ms
 ✓ tests/integration/cart.test.ts (2 tests) 67ms
 ✓ tests/integration/product-customizations.test.ts (5 tests) 58ms
 ✓ tests/integration/session-signing.test.ts (6 tests) 59ms
 ✓ tests/integration/privacy-rectification.test.ts (6 tests) 46ms
 ✓ tests/integration/admin-rbac.test.ts (1 test) 44ms
 ✓ tests/integration/webhooks.test.ts (2 tests) 43ms
 ✓ tests/integration/booking-preference.test.ts (4 tests) 47ms
 ✓ tests/integration/privacy-requests.test.ts (7 tests) 38ms
 ✓ tests/integration/conekta-webhook-secret.test.ts (2 tests) 41ms
 ✓ tests/integration/dashboard-sprint0.test.ts (8 tests) 37ms
 ✓ tests/integration/owner-governance.test.ts (6 tests) 37ms
{"level":"warn","time":"2026-12-13T00:18:39.793Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/ai-deliverables.test.ts (1 test) 35ms
{"level":"warn","time":"2026-12-13T00:18:39.866Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/worker-route.test.ts (1 test) 30ms
 ✓ tests/integration/account-export.test.ts (4 tests) 35ms
 ✓ tests/integration/email-verification.test.ts (7 tests) 34ms
 ✓ tests/integration/checkout.test.ts (1 test) 29ms
 ✓ tests/integration/deliverables.test.ts (1 test) 29ms
 ✓ tests/integration/storage.test.ts (2 tests) 26ms
 ✓ tests/integration/contact-rate-limit.test.ts (9 tests) 30ms
 ✓ tests/integration/booking-reminders.test.ts (1 test) 22ms
 ✓ tests/integration/collaborators.test.ts (2 tests) 47ms
 ✓ tests/integration/deliverable-download-security.test.ts (3 tests) 18ms
 ✓ tests/integration/owner-bootstrap.test.ts (5 tests) 18ms
 ✓ tests/integration/jobs.test.ts (2 tests) 13ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx (36 tests) 17ms
 ✓ tests/integration/inventory.test.ts (3 tests) 15ms
 ✓ tests/integration/maintenance-mode.test.ts (8 tests) 13ms
 ✓ tests/integration/checkout-identity.test.ts (3 tests) 9ms
 ✓ tests/integration/email.test.ts (1 test) 7ms
 ✓ tests/integration/post-payment-jobs.test.ts (1 test) 7ms
 ✓ tests/integration/booking-expiry.test.ts (1 test) 9ms
 ✓ tests/integration/admin-product.test.ts (1 test) 4ms
 ✓ tests/integration/db.test.ts (4 tests) 5ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/booking-engine.test.ts > Booking Engine Integration > allows adjacent active slots and ignores cancelled overlaps
AssertionError: expected undefined to be defined
 ❯ tests/integration/booking-engine.test.ts:221:22
    219|         candidate.availableCollaboratorIds.includes(collaboratorId),
    220|     );
    221|     expect(adjacent).toBeDefined();
       |                      ^
    222|
    223|     const [pending, confirmed, cancelled] = await db

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 72 passed (73)
      Tests  1 failed | 531 passed (532)
   Start at  00:18:10
   Duration  30.53s (transform 2.09s, setup 107ms, collect 3.79s, tests 25.78s, environment 2ms, prepare 82ms)

Gate 4: Integration Tests — FAIL (exit 1)
```

## Appended 2026-12-13T00:20:04.483Z

- **command**: `cat reports/latest.md`
- **exit**: 0

```text
# Milestone Release & Verification Report

Started: 2026-12-13 00:17:47 UTC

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

## Appended 2026-12-13T00:20:04.483Z

- **command**: `npx vitest run tests/integration/product-image-contract.test.ts --reporter verbose 2>&1`
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > lower UUIDs: upload, gallery, API, PDP metadata and private bytes agree 127ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > upper UUIDs: upload, gallery, API, PDP metadata and private bytes agree 55ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > mixed UUIDs: upload, gallery, API, PDP metadata and private bytes agree 41ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > compares UUIDs, not object keys: reads and detaches the exact legacy object and compacts 30ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > rejects a wrong pair and a matching row with another product's key without object access or writes 25ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > a private object is not read for an archived product, but an admin can still detach it 24ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > preserves external redirects and detach, while denying archived public reads 13ms
 ✓ tests/integration/product-image-contract.test.ts > ISS-218 product image contract / #275 HIGH-07 > checks authorization before validating UUIDs; malformed paths never reach storage 21ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes same-case uploads at nine: one 201, one 422, positions 0–9 89ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case uploads at nine: one 201, one 422, positions 0–9 120ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > serializes mixed-case removal then append, with no gap or duplicate 128ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an append following replacement compacts legacy tied and sparse positions 130ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > checks the cap after a mixed-case PATCH replaces the gallery 123ms
 ✓ tests/integration/product-image-contract.test.ts > #275 HIGH-07 independent gallery writers > an earlier mixed-case upload makes the import preview stale under the shared lock 126ms

 Test Files  1 passed (1)
      Tests  14 passed (14)
   Start at  00:19:51
   Duration  3.00s (transform 640ms, setup 23ms, collect 1.55s, tests 1.08s, environment 0ms, prepare 130ms)
```

## Appended 2026-12-13T00:20:04.483Z

- **command**: `npx playwright test tests/e2e/product-image-identity.spec.ts --repeat-each=2 --retries=0 2>&1`
- **exit**: 0

```text

Running 2 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/product-image-identity.spec.ts:22:1 › a mixed-case upload has one stable URL in the editor, product metadata and JSON-LD (1.7s)
  ✓  2 [chromium] › tests/e2e/product-image-identity.spec.ts:22:1 › a mixed-case upload has one stable URL in the editor, product metadata and JSON-LD (1.6s)

  2 passed (8.9s)
```
