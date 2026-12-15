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

## Appended 2026-12-13T00:24:26.681Z

- **command**: `git rev-parse HEAD && git status --porcelain && npm run verify 2>&1`
- **exit**: 0

```text
50952923d72ddaa8953069f7bc1aaa7050921dce
?? docs/planning/issues/GH-275-shared-storefront.md

> commerce-starter@0.1.0 verify
> bash scripts/verify.sh

Commerce Starter verification — 2026-12-13 00:20:56 UTC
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

 ✓ tests/unit/iss-156-access-inventory.test.ts (5 tests) 1068ms
   ✓ ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class  1040ms
 ✓ tests/unit/register-role-guard.test.ts (9 tests) 576ms
   ✓ registerUser role guard > exposes an explicit allowlist that excludes owner and collaborator  481ms
 ✓ tests/unit/verify.test.ts (14 tests) 346ms
 ✓ tests/unit/design-tokens.test.ts (276 tests) 246ms
 ✓ tests/unit/other-boundary-security.test.ts (4 tests) 240ms
 ✓ tests/unit/deliverable-download-boundaries.test.ts (4 tests) 200ms
stderr | tests/unit/admin-list-pagination.test.tsx > admin list routes execute SQL windows (real Drizzle query builder) > sessions requests 25 rows + lookahead, with offset and deterministic order
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/unit/admin-list-pagination.test.tsx (48 tests) 103ms
 ✓ tests/unit/settings-audit.test.ts (9 tests) 91ms
 ✓ tests/unit/surfaces/admin-contract.test.tsx (65 tests) 100ms
 ✓ tests/unit/email.test.ts (6 tests) 66ms
 ✓ tests/unit/email-scope-guards.test.ts (6 tests) 62ms
 ✓ tests/unit/llm-config.test.ts (22 tests) 32ms
 ✓ tests/unit/i18n.test.ts (4 tests) 49ms
 ✓ tests/unit/catalog-import-parser.test.ts (14 tests) 45ms
 ✓ tests/unit/legal-compliance.test.tsx (30 tests) 39ms
 ✓ tests/unit/role-source-static.test.ts (6 tests) 41ms
 ✓ tests/unit/newsletter-welcome-fail-closed.test.ts (4 tests) 37ms
 ✓ tests/unit/component-catalog.test.ts (9 tests) 33ms
 ✓ tests/unit/surfaces/palette-gate.test.ts (18 tests) 45ms
 ✓ tests/unit/storefront-slot-usage.test.ts (14 tests) 23ms
 ✓ tests/unit/settings-registry.test.ts (16 tests) 26ms
 ✓ tests/unit/empty-states/states.test.tsx (40 tests) 24ms
 ✓ tests/unit/platform-status.test.ts (11 tests) 23ms
 ✓ tests/unit/components/form-controls.test.tsx (50 tests) 19ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx (5 tests) 16ms
 ✓ tests/unit/release-audit-checks.test.ts (37 tests) 18ms
 ✓ tests/unit/availability-time.test.ts (15 tests) 17ms
 ✓ tests/unit/ai-deliverables.test.ts (3 tests) 8ms
 ✓ tests/unit/csp-middleware.test.ts (9 tests) 16ms
 ✓ tests/unit/components/display.test.tsx (43 tests) 15ms
 ✓ tests/unit/compliance-rendering.test.tsx (5 tests) 16ms
stderr | tests/unit/components/button.test.tsx > Button > forwards rest props and refs to the native button
A button can only specify a formAction along with type="submit" or no type.

 ✓ tests/unit/components/button.test.tsx (33 tests) 16ms
 ✓ tests/unit/payments-outbound.test.ts (19 tests) 8ms
 ✓ tests/unit/deploy-vercel.test.ts (26 tests) 13ms
 ✓ tests/unit/legal-review.test.tsx (9 tests) 18ms
 ✓ tests/unit/push-env.test.ts (41 tests) 14ms
 ✓ tests/unit/rls-migration-safety.test.ts (8 tests) 6ms
 ✓ tests/unit/components/atom-contract.test.ts (16 tests) 13ms
 ✓ tests/unit/empty-states/image-upload.test.ts (33 tests) 13ms
 ✓ tests/unit/compliance-registry.test.ts (14 tests) 7ms
 ✓ tests/unit/compliance-readiness.test.ts (25 tests) 7ms
 ✓ tests/unit/pdp-split.test.tsx (5 tests) 11ms
 ✓ tests/unit/product-create-action.test.ts (16 tests) 10ms
{"level":"warn","time":"2026-12-13T00:21:17.572Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"LLM endpoint returned HTTP 500"}
{"level":"warn","time":"2026-12-13T00:21:17.573Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T00:21:17.574Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-13T00:21:17.575Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider refused: cleartext_credential"}
{"level":"warn","time":"2026-12-13T00:21:17.576Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/unit/ai-deliverables-adapter-costs.test.ts (9 tests) 10ms
 ✓ tests/unit/booking-action-error-security.test.ts (1 test) 8ms
 ✓ tests/unit/storage-presign.test.ts (3 tests) 7ms
 ✓ tests/unit/surfaces/admin-nav.test.tsx (7 tests) 16ms
 ✓ tests/unit/components/structure.test.tsx (19 tests) 14ms
 ✓ tests/unit/marketing-prompts.test.ts (10 tests) 6ms
 ✓ tests/unit/ready-llm-config.test.ts (5 tests) 9ms
 ✓ tests/unit/ai-deliverables-handler.test.ts (4 tests) 24ms
 ✓ tests/unit/ai-deliverables-cost-controls.test.ts (23 tests) 4ms
 ✓ tests/unit/commerce-screen-defaults.test.tsx (19 tests) 8ms
 ✓ tests/unit/deploy-iss159.test.ts (22 tests) 7ms
 ✓ tests/unit/headless-cors.test.ts (9 tests) 8ms
 ✓ tests/unit/backup-security.test.ts (5 tests) 7ms
 ✓ tests/unit/smoke.test.ts (17 tests) 2ms
 ✓ tests/unit/contact-newsletter-actions.test.ts (5 tests) 6ms
 ✓ tests/unit/product-create-page.test.ts (2 tests) 6ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts (9 tests) 5ms
 ✓ tests/unit/theming.test.ts (4 tests) 6ms
 ✓ tests/unit/email-provider.test.ts (22 tests) 5ms
 ✓ tests/unit/rejection-limiter.test.ts (3 tests) 5ms
 ✓ tests/unit/unsubscribe-token.test.ts (19 tests) 5ms
 ✓ tests/unit/seo.test.ts (18 tests) 5ms
 ✓ tests/unit/pg-error-unwrap.test.ts (7 tests) 3ms
 ✓ tests/unit/evidence-hygiene.test.ts (11 tests) 5ms
 ✓ tests/unit/catalog-browse-filters.test.ts (22 tests) 4ms
 ✓ tests/unit/zod4-compat.test.ts (4 tests) 5ms
 ✓ tests/unit/local-provider.test.ts (53 tests) 4ms
 ✓ tests/unit/no-pii-logs.test.ts (7 tests) 4ms
 ✓ tests/unit/booking-migration-phase.test.ts (1 test) 1ms
 ✓ tests/unit/compliance-source-static.test.ts (9 tests) 4ms
 ✓ tests/unit/openapi-spec.test.ts (9 tests) 3ms
 ✓ tests/unit/newsletter-csv.test.ts (9 tests) 3ms
 ✓ tests/unit/theme-pack.test.ts (3 tests) 4ms
 ✓ tests/unit/product-customizations.test.ts (10 tests) 3ms
 ✓ tests/unit/contact-inbox.test.ts (11 tests) 2ms
 ✓ tests/unit/settings-values.test.ts (13 tests) 2ms
 ✓ tests/unit/order-proof.test.ts (12 tests) 9ms
 ✓ tests/unit/catalog-import-object-key.test.ts (5 tests) 3ms
 ✓ tests/unit/logger.test.ts (3 tests) 3ms
 ✓ tests/unit/payments.test.ts (9 tests) 3ms
 ✓ tests/unit/incident-drill.test.ts (12 tests) 4ms
 ✓ tests/unit/deploy-rollback-policy.test.ts (12 tests) 7ms
 ✓ tests/unit/components/cn.test.ts (8 tests) 2ms
 ✓ tests/unit/env-template-docs.test.ts (12 tests) 3ms
 ✓ tests/unit/migration-safety.test.ts (15 tests) 3ms
 ✓ tests/unit/deploy-preflight.test.ts (18 tests) 3ms
 ✓ tests/unit/email-transport.test.ts (10 tests) 2ms
 ✓ tests/unit/rate-limit-buckets.test.ts (11 tests) 2ms
 ✓ tests/unit/api-error-security.test.ts (6 tests) 2ms
 ✓ tests/unit/session-token.test.ts (10 tests) 2ms
 ✓ tests/unit/privacy-export.test.ts (4 tests) 2ms
 ✓ tests/unit/csp.test.ts (8 tests) 2ms
 ✓ tests/unit/contact-reconcile-args.test.ts (8 tests) 2ms
 ✓ tests/unit/design-system-gate.test.ts (6 tests) 2ms
 ✓ tests/unit/migrate-contract-guard.test.ts (3 tests) 2ms
 ✓ tests/unit/production-guard.test.ts (7 tests) 2ms
 ✓ tests/unit/totp.test.ts (4 tests) 2ms
 ✓ tests/unit/theme-activation.test.ts (3 tests) 2ms
 ✓ tests/unit/i18n-scanner.test.ts (6 tests) 2ms
 ✓ tests/unit/pricing.test.ts (7 tests) 2ms
 ✓ tests/unit/worker-route.test.ts (3 tests) 2ms
 ✓ tests/unit/order-authorization.test.ts (14 tests) 2ms
 ✓ tests/unit/availability-windows.test.ts (10 tests) 2ms
 ✓ tests/unit/migration-phase.test.ts (5 tests) 1ms
 ✓ tests/unit/owner-claim.test.ts (6 tests) 1ms
 ✓ tests/unit/privacy-response-templates.test.ts (3 tests) 1ms
 ✓ tests/unit/db-urls.test.ts (8 tests) 1ms
 ✓ tests/unit/checkout-navigation.test.ts (8 tests) 1ms
 ✓ tests/unit/order-proof-env-guard.test.ts (6 tests) 2ms
 ✓ tests/unit/csp-report.test.ts (4 tests) 1ms
 ✓ tests/unit/owner-governance.test.ts (7 tests) 1ms
 ✓ tests/unit/screen-props.test.ts (4 tests) 1ms
 ✓ tests/unit/deploy-ci-assert.test.ts (6 tests) 1ms
 ✓ tests/unit/setup-wizard.test.ts (7 tests) 1ms
 ✓ tests/unit/catalog-import-token.test.ts (3 tests) 1ms
 ✓ tests/unit/e2e-db-target.test.ts (6 tests) 1ms
 ✓ tests/unit/direct-database-url.test.ts (4 tests) 1ms
 ✓ tests/unit/permissions.test.ts (5 tests) 1ms
 ✓ tests/unit/contact-delivery-freeze.test.ts (5 tests) 1ms
 ✓ tests/unit/checkout-identity-source.test.ts (6 tests) 1ms
 ✓ tests/unit/settings-form-labels.test.tsx (5 tests) 1ms
 ✓ tests/unit/deliverable-authorization.test.ts (4 tests) 9ms
 ✓ tests/unit/session-revocation-form.test.tsx (1 test) 1ms
 ✓ tests/unit/db-url-usage.test.ts (8 tests) 1ms
 ✓ tests/unit/jitsi.test.ts (3 tests) 1ms
 ✓ tests/unit/screen-registry.test.ts (4 tests) 1ms
 ✓ tests/unit/privacy-business-days.test.ts (5 tests) 1ms
 ✓ tests/unit/status-database-free-path.test.ts (4 tests) 1ms
 ✓ tests/unit/privacy-deletion.test.ts (5 tests) 1ms
 ✓ tests/unit/deploy-state.test.ts (4 tests) 1ms
 ✓ tests/unit/n1-contract-check.test.ts (3 tests) 1ms
 ✓ tests/unit/surfaces/setup-nav-badge.test.ts (5 tests) 1ms
 ✓ tests/unit/booking-0021-cutover.test.ts (2 tests) 1ms
 ✓ tests/unit/booking-slots.test.ts (2 tests) 1ms
 ✓ tests/unit/privacy-retention-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/deploy-evidence.test.ts (4 tests) 1ms
 ✓ tests/unit/privacy-requests.test.ts (3 tests) 1ms
 ✓ tests/unit/postgres-js-url.test.ts (3 tests) 1ms
 ✓ tests/unit/store-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-state-machine.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-rectification.test.ts (2 tests) 0ms
 ✓ tests/unit/booking-errors.test.ts (3 tests) 1ms
 ✓ tests/unit/db-client-options.test.ts (3 tests) 1ms
 ✓ tests/unit/pagination-policy.test.ts (2 tests) 0ms
 ✓ tests/unit/legal-disclaimer.test.ts (3 tests) 0ms
 ✓ tests/unit/drill-cli.test.ts (2 tests) 0ms
 ✓ tests/unit/booking-preference.test.ts (2 tests) 0ms
 ✓ tests/unit/storage.test.ts (1 test) 0ms
 ✓ tests/unit/jobs.test.ts (1 test) 0ms

 Test Files  152 passed (152)
      Tests  1862 passed (1862)
   Start at  00:21:10
   Duration  10.06s (transform 2.40s, setup 162ms, collect 4.30s, tests 4.12s, environment 3ms, prepare 108ms)

    Unit Tests passed
--> Running Gate 4: Integration Tests...

> commerce-starter@0.1.0 test:integration
> vitest run tests/integration


 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/legal-release.test.ts (7 tests) 8006ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > exits zero for demo drafts and one for the same live fixture, with a report  809ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > blocks missing MX fields, placeholders and unreviewed publications, then passes complete reviewed live data  930ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > returns BLOCK for unreachable DB or missing settings instead of inventing demo mode  728ms
   ✓ ISS-126 real CLI mode fixtures and release propagation > release-audit writes the legal BLOCK section and exits nonzero; existing gates still execute  5412ms
{"level":"warn","time":"2026-12-13T00:21:31.153Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T00:21:31.456Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
{"level":"warn","time":"2026-12-13T00:21:32.406Z","scope":"legal","msg":"Database content unavailable; rendering draft defaults"}
 ✓ tests/integration/legal-bootstrap.test.ts (4 tests) 2723ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > blocks the pending audit contract while recording the legal bootstrap deferral  879ms
   ✓ ISS-126 review: real 0006 bootstrap before backup/migration > makes the mandatory post-migration gate decisive: missing settings BLOCK, seeded demo WARN, live drafts BLOCK, reviewed live PASS  1508ms
 ✓ tests/integration/release-audit.test.ts (4 tests) 1654ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > env-contract exits 0 on a valid production env and 1 on a missing BLOCK var  472ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > security-smoke exits 1 on a seeded secret log and 0 on a clean tree  379ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > migration-safety fixture exits 1 without an allow-destructive comment and 0 with it  475ms
   ✓ Integration: release audit negative paths (REL-AC-01..04) > verification-debt exits 1 with an open row and 0 when empty  327ms
 ✓ tests/integration/headless-api.test.ts (12 tests) 1083ms
 ✓ tests/integration/product-image-contract.test.ts (14 tests) 953ms
 ✓ tests/integration/fresh-database.test.ts (4 tests) 1056ms
   ✓ fresh-database detection (release bootstrap) > accepts a pending contract migration in preflight only before the first migration  867ms
 ✓ tests/integration/catalog-storefront.test.ts (23 tests) 689ms
stderr | tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > session browse moves from first 25 to remaining records
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/integration/admin-list-pagination.test.tsx (17 tests) 587ms
 ✓ tests/integration/settings-configuration.test.ts (31 tests) 494ms
 ✓ tests/integration/catalog-import-upload.test.ts (7 tests) 558ms
 ✓ tests/integration/checkout-consent.test.ts (17 tests) 528ms
 ✓ tests/integration/rls-policy-enforcement.test.ts (44 tests) 441ms
 ✓ tests/integration/auth-mfa.test.ts (5 tests) 419ms
 ✓ tests/integration/session-revocation-race.test.ts (7 tests) 404ms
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

 ✓ tests/integration/contact-inbox.test.ts (19 tests) 435ms
 ✓ tests/integration/legal-documents.test.ts (8 tests) 412ms
   ✓ Integration: legal documents (LEG-AC-01/07/08/09) > falls back on a real unavailable database without presenting it as release-ready  318ms
 ✓ tests/integration/session-revocation.test.ts (9 tests) 395ms
 ✓ tests/integration/rls-context.test.ts (7 tests) 381ms
 ✓ tests/integration/audit-immutability.test.ts (4 tests) 347ms
 ✓ tests/integration/rls-context-bridge.test.ts (4 tests) 335ms
 ✓ tests/integration/database-runtime-check.test.ts (2 tests) 328ms
 ✓ tests/integration/seeded-users.test.ts (5 tests) 326ms
 ✓ tests/integration/catalog-import.test.ts (16 tests) 278ms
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

 ✓ tests/integration/booking-email.test.ts (6 tests) 260ms
 ✓ tests/integration/account-deletion.test.ts (7 tests) 234ms
 ✓ tests/integration/booking-engine.test.ts (7 tests) 121ms
 ✓ tests/integration/auth.test.ts (5 tests) 219ms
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
 ✓ tests/integration/auth-session.test.ts (3 tests) 173ms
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

 ✓ tests/integration/inventory-stock-safety.test.ts (1 test) 174ms
 ✓ tests/integration/legal-admin.test.ts (9 tests) 166ms
 ✓ tests/integration/newsletter-lifecycle.test.ts (16 tests) 154ms
 ✓ tests/integration/contact-helpdesk.test.ts (7 tests) 155ms
 ✓ tests/integration/privacy-retention.test.ts (4 tests) 137ms
 ✓ tests/integration/admin-actions.test.ts (24 tests) 84ms
{"level":"warn","time":"2026-12-13T00:21:49.663Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-BUDGET-1797121309613-77ad7f-1797121309613-77ad7f","reason":"order_budget","limit":1,"used":0,"requested":281,"dailyTokensUsed":"[redacted]"}
{"level":"warn","time":"2026-12-13T00:21:49.670Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-ORDER_CAP-1797121309613-77ad7f-1797121309613-77ad7f","reason":"order_budget","limit":8000,"used":8000,"requested":2271,"dailyTokensUsed":"[redacted]"}
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts (6 tests) 84ms
 ✓ tests/integration/rls-defense-prototype.test.ts (3 tests) 71ms
 ✓ tests/integration/cart.test.ts (2 tests) 128ms
 ✓ tests/integration/newsletter.test.ts (8 tests) 67ms
 ✓ tests/integration/payments-checkout.test.ts (2 tests) 88ms
 ✓ tests/integration/session-signing.test.ts (6 tests) 61ms
 ✓ tests/integration/product-customizations.test.ts (5 tests) 60ms
 ✓ tests/integration/payments.test.ts (2 tests) 53ms
 ✓ tests/integration/collaborators.test.ts (2 tests) 23ms
 ✓ tests/integration/booking-preference.test.ts (4 tests) 45ms
 ✓ tests/integration/privacy-rectification.test.ts (6 tests) 50ms
 ✓ tests/integration/admin-rbac.test.ts (1 test) 67ms
 ✓ tests/integration/webhooks.test.ts (2 tests) 52ms
 ✓ tests/integration/conekta-webhook-secret.test.ts (2 tests) 41ms
 ✓ tests/integration/privacy-requests.test.ts (7 tests) 45ms
 ✓ tests/integration/dashboard-sprint0.test.ts (8 tests) 45ms
 ✓ tests/integration/owner-governance.test.ts (6 tests) 37ms
{"level":"warn","time":"2026-12-13T00:21:51.056Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/ai-deliverables.test.ts (1 test) 39ms
 ✓ tests/integration/account-export.test.ts (4 tests) 35ms
 ✓ tests/integration/email-verification.test.ts (7 tests) 34ms
 ✓ tests/integration/contact-rate-limit.test.ts (9 tests) 33ms
{"level":"warn","time":"2026-12-13T00:21:51.329Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/integration/worker-route.test.ts (1 test) 35ms
 ✓ tests/integration/deliverables.test.ts (1 test) 34ms
 ✓ tests/integration/checkout.test.ts (1 test) 27ms
 ✓ tests/integration/storage.test.ts (2 tests) 27ms
 ✓ tests/integration/booking-reminders.test.ts (1 test) 25ms
 ✓ tests/integration/owner-bootstrap.test.ts (5 tests) 20ms
 ✓ tests/integration/deliverable-download-security.test.ts (3 tests) 16ms
 ✓ tests/integration/surfaces/storefront-contract.test.tsx (36 tests) 17ms
 ✓ tests/integration/inventory.test.ts (3 tests) 18ms
 ✓ tests/integration/jobs.test.ts (2 tests) 14ms
 ✓ tests/integration/maintenance-mode.test.ts (8 tests) 13ms
 ✓ tests/integration/booking-expiry.test.ts (1 test) 6ms
 ✓ tests/integration/checkout-identity.test.ts (3 tests) 9ms
 ✓ tests/integration/post-payment-jobs.test.ts (1 test) 8ms
 ✓ tests/integration/email.test.ts (1 test) 11ms
 ✓ tests/integration/db.test.ts (4 tests) 5ms
 ✓ tests/integration/admin-product.test.ts (1 test) 4ms

 Test Files  73 passed (73)
      Tests  532 passed (532)
   Start at  00:21:20
   Duration  31.07s (transform 2.09s, setup 94ms, collect 3.82s, tests 26.34s, environment 2ms, prepare 180ms)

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
✓ Compiled successfully in 250ms
  Running TypeScript ...
  Finished TypeScript in 5.8s ...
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

    Next.js App Router Build passed
--> Running Gate 6: End-to-End Browser Journeys...

Running 113 tests using 1 worker

  ✓    1 [chromium] › tests/e2e/admin-arco.spec.ts:72:1 › records a rectification request and corrects an open order (2.2s)
  ✓    2 [chromium] › tests/e2e/admin-booking-preference.spec.ts:61:3 › per-user booking preference (ISS-216) › collaborator off hides My Sessions/My Calendar and the dashboard cards (2.9s)
  ✓    3 [chromium] › tests/e2e/admin-booking-preference.spec.ts:90:3 › per-user booking preference (ISS-216) › admin off hides only the personal surfaces, not admin Sessions or KPIs (2.1s)
  ✓    4 [chromium] › tests/e2e/admin-configuration.spec.ts:20:3 › Admin configuration E2E (ISS-182) › renders the three tiers and shows where each value comes from (1.1s)
  ✓    5 [chromium] › tests/e2e/admin-configuration.spec.ts:44:3 › Admin configuration E2E (ISS-182) › saves a budget change and applies it on the next request (2.1s)
  ✓    6 [chromium] › tests/e2e/admin-configuration.spec.ts:75:3 › Admin configuration E2E (ISS-182) › the module switch follows the stored value, not the environment (2.1s)
  ✓    7 [chromium] › tests/e2e/admin-configuration.spec.ts:111:3 › Admin configuration E2E (ISS-182) › rejects an out-of-range value and does not persist it (1.1s)
  ✓    8 [chromium] › tests/e2e/admin-configuration.spec.ts:123:3 › Admin configuration E2E (ISS-182) › the setup wizard surfaces the seeded configuration for review (1.3s)
  ✓    9 [chromium] › tests/e2e/admin-inventory.spec.ts:4:3 › Admin Backoffice Inventory Adjustment E2E › authenticates as admin, navigates to inventory, and updates stock level (868ms)
  ✓   10 [chromium] › tests/e2e/admin-list-pagination.spec.ts:51:1 › products and orders page real filtered rows; a changed filter resets the page (2.9s)
  ✓   11 [chromium] › tests/e2e/admin-list-pagination.spec.ts:84:1 › pending list query streams the loading contract on page/filter navigation (2.0s)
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
  ✓   14 [chromium] › tests/e2e/admin-ops.spec.ts:67:3 › Admin ops screens E2E (ISS-117 P2/P3) › the LLM costs page redirects anonymous visitors to login (334ms)
  ✓   15 [chromium] › tests/e2e/admin-ops.spec.ts:72:3 › Admin ops screens E2E (ISS-117 P2/P3) › collaborators are denied every ops screen (2.3s)
  ✓   16 [chromium] › tests/e2e/admin-order-detail.spec.ts:63:3 › Admin order detail E2E › finds, views, fulfills, and cancels an order (1.4s)
  ✓   17 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:21:3 › admin product import storage fallback (GH-213b) › falls back to multipart when storage returns 503 for <= 4 MB files (2.0s)
  ✓   18 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:75:3 › admin product import storage fallback (GH-213b) › refuses multipart fallback and shows storage error for > 4 MB files (2.6s)
  ✓   19 [chromium] › tests/e2e/admin-product-import-fallback.spec.ts:122:3 › admin product import storage fallback (GH-213b) › falls back to multipart when object preview returns 503 for <= 4 MB files (1.9s)
  ✓   20 [chromium] › tests/e2e/admin-product-import.spec.ts:21:3 › admin product import (ISS-213) › previews and imports a CSV catalog (1.9s)
  ✓   21 [chromium] › tests/e2e/admin-product-import.spec.ts:93:3 › admin product import (ISS-213) › requires confirmation before deactivating an omitted variant (2.2s)
  ✓   22 [chromium] › tests/e2e/admin-product-prompts.spec.ts:17:3 › Admin product edit — Prompts tab E2E › renders 5 drafts and supports copy + download (1.5s)
  ✓   23 [chromium] › tests/e2e/admin-product-prompts.spec.ts:66:3 › Admin product edit — Prompts tab E2E › denies collaborators the product edit screens (847ms)
  ✓   24 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:23:3 › sessions filter follows the URL › clearing the filter also clears the select (1.4s)
  ✓   25 [chromium] › tests/e2e/admin-sessions-filter.spec.ts:37:3 › sessions filter follows the URL › submitting after a clear does not resurrect the old filter (1.6s)
  ✓   26 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:28:3 › admin setup reminder (ISS-216) › the owner sees a labelled setup badge, not a bare dot (677ms)
  ✓   27 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:40:3 › admin setup reminder (ISS-216) › the setup badge never claims completion when setup is unfinished (632ms)
  ✓   28 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:47:3 › admin setup reminder (ISS-216) › keeps the original data-incomplete marker on the setup link (685ms)
  ✓   29 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:54:3 › admin setup reminder (ISS-216) › the setup link still navigates and stays owner-only (1.3s)
  ✓   30 [chromium] › tests/e2e/admin-setup-reminder.spec.ts:62:3 › admin setup reminder (ISS-216) › a non-owner never sees the setup entry at all (1.1s)
  ✓   31 [chromium] › tests/e2e/admin-sidebar.spec.ts:27:3 › admin sidebar hierarchy (ISS-215) › admin sees the ordered groups and a live active state (1.6s)
  ✓   32 [chromium] › tests/e2e/admin-sidebar.spec.ts:53:3 › admin sidebar hierarchy (ISS-215) › active state follows client-side navigation (1.2s)
  ✓   33 [chromium] › tests/e2e/admin-sidebar.spec.ts:62:3 › admin sidebar hierarchy (ISS-215) › operations is collapsed unless one of its children is active (1.3s)
  ✓   34 [chromium] › tests/e2e/admin-sidebar.spec.ts:72:3 › admin sidebar hierarchy (ISS-215) › collaborator sees only overview, sales, and account (901ms)
  ✓   35 [chromium] › tests/e2e/admin-sidebar.spec.ts:84:3 › admin sidebar hierarchy (ISS-215) › owner sees the owner secondary group and the admin groups (971ms)
  ✓   36 [chromium] › tests/e2e/admin-sidebar.spec.ts:93:3 › admin sidebar hierarchy (ISS-215) › mobile rail keeps the same groups and test ids (1.0s)
  ✓   37 [chromium] › tests/e2e/admin.spec.ts:5:3 › Admin Backoffice E2E › allows admin to log in and view inventory dashboard (677ms)
  ✓   38 [chromium] › tests/e2e/admin.spec.ts:17:3 › Admin Backoffice E2E › density control applies compact mode and persists it across reloads (1.0s)
  ✓   39 [chromium] › tests/e2e/auth.spec.ts:4:3 › Authentication E2E › allows customer to log in and redirects appropriately (604ms)
  ✓   40 [chromium] › tests/e2e/auth.spec.ts:16:3 › Authentication E2E › rejects unauthorized access to admin dashboard (310ms)
  ✓   41 [chromium] › tests/e2e/catalog-pagination.spec.ts:81:3 › Catalog pagination (ISS-190) › splits the result set into 24 + 6 with no overlap (716ms)
  ✓   42 [chromium] › tests/e2e/catalog-pagination.spec.ts:111:3 › Catalog pagination (ISS-190) › preserves the search and sort when paging (689ms)
  ✓   43 [chromium] › tests/e2e/catalog-pagination.spec.ts:135:3 › Catalog pagination (ISS-190) › applying a filter resets to page 1 (1.0s)
  ✓   44 [chromium] › tests/e2e/catalog-pagination.spec.ts:150:3 › Catalog pagination (ISS-190) › shows an honest out-of-range state instead of a fake empty catalog (596ms)
  ✓   45 [chromium] › tests/e2e/catalog-pagination.spec.ts:168:3 › Catalog pagination (ISS-190) › normalizes an invalid page value to page 1 (549ms)
  ✓   46 [chromium] › tests/e2e/catalog-pagination.spec.ts:176:3 › Catalog pagination (ISS-190) › keeps the two empty states distinct (365ms)
  ✓   47 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:24:3 › Catalog sale pricing & attribute facets (ISS-113) › shows a sale badge on the discounted seeded product card (375ms)
  ✓   48 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:36:3 › Catalog sale pricing & attribute facets (ISS-113) › shows no sale badge on a product without a compare-at price (495ms)
  ✓   49 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:45:3 › Catalog sale pricing & attribute facets (ISS-113) › filters the catalog by public attribute facets (943ms)
  ✓   50 [chromium] › tests/e2e/catalog-sale-attributes.spec.ts:64:3 › Catalog sale pricing & attribute facets (ISS-113) › PDP renders the sale block and the attributes spec list (378ms)
  ✓   51 [chromium] › tests/e2e/checkout-consent.spec.ts:3:1 › checkout rejects missing consent even after browser validation is bypassed (1.5s)
  ✓   52 [chromium] › tests/e2e/checkout-journey.spec.ts:4:3 › Full Checkout & Order Confirmation E2E › completes end-to-end checkout and lands on order confirmation (1.2s)
  ✓   53 [chromium] › tests/e2e/checkout-payment-states.spec.ts:27:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_failed banner and keeps the form retryable (892ms)
  ✓   54 [chromium] › tests/e2e/checkout-payment-states.spec.ts:41:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner (749ms)
  ✓   55 [chromium] › tests/e2e/checkout-payment-states.spec.ts:51:3 › Checkout payment states (ISS-105 client half) › ignores payment params outside the allowlist (846ms)
  ✓   56 [chromium] › tests/e2e/checkout-payment-states.spec.ts:57:3 › Checkout payment states (ISS-105 client half) › unconfigured checkout lands on confirmation with the not-configured notice (1.1s)
  ✓   57 [chromium] › tests/e2e/contact-admin.spec.ts:16:3 › Contact inbox (ISS-167) › submitting the contact form persists the enquiry and it reaches the admin inbox (2.1s)
  ✓   58 [chromium] › tests/e2e/contact-admin.spec.ts:74:3 › Contact inbox (ISS-167) › admin can note, reply, assign, tag, filter and export (5.5s)
  ✓   59 [chromium] › tests/e2e/contact-admin.spec.ts:165:3 › Contact inbox (ISS-167) › honeypot submissions are dropped silently and never stored (1.4s)
  ✓   60 [chromium] › tests/e2e/iss-202-forms.spec.ts:13:1 › registration retains required fields and password validation (431ms)
  ✓   61 [chromium] › tests/e2e/iss-202-forms.spec.ts:25:1 › setup remains owner-only and renders its disclaimer (1.4s)
  ✓   62 [chromium] › tests/e2e/iss-202-forms.spec.ts:37:1 › admin creates a product with extended fields (1.2s)
  ✓   63 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six en documents with explicit draft status and footer links (1.3s)
  ✓   64 [chromium] › tests/e2e/legal-pages.spec.ts:18:5 › Public legal documents (LEG-AC-02–05/11) › renders all six es-MX documents with explicit draft status and footer links (1.4s)
  ✓   65 [chromium] › tests/e2e/legal-pages.spec.ts:42:3 › Public legal documents (LEG-AC-02–05/11) › preserves cookie preferences after moving the document to server rendering (433ms)
  ✓   66 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:29:3 › Newsletter unsubscribe (ISS-127) › GET shows a masked confirmation without mutating; POST is idempotent (1.0s)
  ✓   67 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:80:3 › Newsletter unsubscribe (ISS-127) › reports an address that was never subscribed as nothing to do (494ms)
  ✓   68 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:91:3 › Newsletter unsubscribe (ISS-127) › rejects a tampered token with its own explanation (347ms)
  ✓   69 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:103:3 › Newsletter unsubscribe (ISS-127) › explains an expired link instead of failing silently (326ms)
  ✓   70 [chromium] › tests/e2e/newsletter-unsubscribe.spec.ts:119:3 › Newsletter unsubscribe (ISS-127) › is not indexable (93ms)
  ✓   71 [chromium] › tests/e2e/privacy-rights.spec.ts:22:3 › Privacy rights E2E › shows the email and deletion panels (751ms)
  ✓   72 [chromium] › tests/e2e/privacy-rights.spec.ts:28:3 › Privacy rights E2E › requests and cancels account deletion during the grace period (1.1s)
  ✓   73 [chromium] › tests/e2e/product-visibility-no-redeploy.spec.ts:32:3 › Admin-created products are visible without a redeploy › a product created in the admin appears on home, catalog page 1 and its PDP (2.0s)
  ✓   74 [chromium] › tests/e2e/seo-metadata.spec.ts:10:3 › SEO metadata, sitemap & robots (ISS-114) › serves /sitemap.xml with locale-prefixed product URLs and lastmod (87ms)
  ✓   75 [chromium] › tests/e2e/seo-metadata.spec.ts:25:3 › SEO metadata, sitemap & robots (ISS-114) › serves /robots.txt with the sensitive-route policy and sitemap reference (78ms)
  ✓   76 [chromium] › tests/e2e/seo-metadata.spec.ts:43:3 › SEO metadata, sitemap & robots (ISS-114) › PDP renders Product+Breadcrumb JSON-LD and OG/Twitter/canonical metadata (513ms)
  ✓   77 [chromium] › tests/e2e/seo-metadata.spec.ts:103:3 › SEO metadata, sitemap & robots (ISS-114) › catalog has one heading and ItemList in SSR and the settled DOM (519ms)
  ✓   78 [chromium] › tests/e2e/seo-metadata.spec.ts:119:3 › SEO metadata, sitemap & robots (ISS-114) › newsletter submit shows the success state (717ms)
[WebServer] {"level":"warn","time":"2026-12-13T00:23:38.172Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   79 [chromium] › tests/e2e/status-page.spec.ts:13:3 › Status page (ISS-164) › is public, reachable without a session, and names every component (391ms)
[WebServer] {"level":"warn","time":"2026-12-13T00:23:38.846Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   80 [chromium] › tests/e2e/status-page.spec.ts:33:3 › Status page (ISS-164) › is linked from the footer so it can be found without a URL (474ms)
[WebServer] {"level":"warn","time":"2026-12-13T00:23:39.322Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   81 [chromium] › tests/e2e/status-page.spec.ts:46:3 › Status page (ISS-164) › has a Spanish page and links it from the Spanish footer (556ms)
[WebServer] {"level":"warn","time":"2026-12-13T00:23:40.040Z","scope":"status","msg":"platform status is not ok","overall":"degraded","components":[{"name":"email","state":"degraded"}]}
  ✓   82 [chromium] › tests/e2e/status-page.spec.ts:60:3 › Status page (ISS-164) › renders for a signed-in visitor (712ms)
  ✓   83 [chromium] › tests/e2e/storefront.spec.ts:14:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders the localized home title in Spanish (348ms)
  ✓   84 [chromium] › tests/e2e/storefront.spec.ts:19:3 › Storefront Purchasing Journey & Cart Drawer E2E › accepts a custom home title but rejects a layout fallback or missing title (410ms)
  ✓   85 [chromium] › tests/e2e/storefront.spec.ts:37:3 › Storefront Purchasing Journey & Cart Drawer E2E › navigates landing page, views rich PDP, adds to cart (opening drawer), and visits cart (1.1s)
  ✓   86 [chromium] › tests/e2e/storefront.spec.ts:78:3 › Storefront Purchasing Journey & Cart Drawer E2E › renders public institutional & legal pages and submits contact form (1.8s)
  ✓   87 [chromium] › tests/e2e/storefront.spec.ts:122:3 › Storefront Purchasing Journey & Cart Drawer E2E › shows the localized recovery link for an unknown storefront route (413ms)
  ✓   88 [chromium] › tests/e2e/streaming.spec.ts:5:3 › streamed-content assertion readiness › waits for a staged React segment to be removed (113ms)
  ✓   89 [chromium] › tests/e2e/streaming.spec.ts:15:3 › streamed-content assertion readiness › does not hide persistent duplicate headings or JSON-LD (292ms)
  ✓   90 [chromium] › tests/e2e/theme-fallback.spec.ts:4:3 › Theming fallback (no pack active) › renders the default hero, not a slot override (348ms)
  -   91 [chromium] › tests/e2e/theme-override.spec.ts:19:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  -   92 [chromium] › tests/e2e/theme-override.spec.ts:73:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -   93 [chromium] › tests/e2e/theme-override.spec.ts:98:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back
  ✓   94 [chromium] › tests/e2e/theme-token-contract.spec.ts:46:3 › Generated theme token runtime contract › server cookies switch shell and controls across presets/modes and survive reload without style injection (788ms)
[WebServer] {"level":"warn","time":"2026-12-13T00:23:46.121Z","scope":"theme","msg":"Invalid theme cookie/config value; using safe defaults","settings":["theme","mode","density"]}
  ✓   95 [chromium] › tests/e2e/theme-token-contract.spec.ts:88:3 › Generated theme token runtime contract › unknown cookies fall back to the configured preset and valid mode defaults (360ms)
  ✓   96 [chromium] › tests/e2e/theme-token-contract.spec.ts:102:3 › Default storefront mode › no cookie ignores the dark OS preference and defaults to light (337ms)
  ✓   97 [chromium] › tests/e2e/theme-token-contract.spec.ts:111:3 › Default storefront mode › an explicit system mode still follows the dark OS preference (398ms)
  ✓   98 [chromium] › tests/e2e/admin-list-recovery.spec.ts:23:1 › missing admin detail records retain HTTP 404 before any fallback streams (1.8s)
  ✓   99 [chromium] › tests/e2e/admin-list-recovery.spec.ts:38:1 › existing detail records still render after the pre-stream lookup (1.3s)
  ✓  100 [chromium] › tests/e2e/admin-list-recovery.spec.ts:73:1 › retry re-runs the real server query and recovers after the database fault clears (825ms)
  ✓  101 [chromium] › tests/e2e/admin-list-recovery.spec.ts:111:1 › capability denials are HTTP redirects before list loading can stream (530ms)
  ✓  102 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:51:1 › two tabs submit only intentional edits and keep both changes on the same tier (2.0s)
  ✓  103 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:83:1 › a stale edit cannot overwrite another tab; reload before explicitly restoring defaults (2.5s)
  ✓  104 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:122:1 › a failed editor read never turns defaults into an editable baseline (957ms)
  ✓  105 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:143:1 › an audit failure rolls back the value, preserves the draft and permits one retry (784ms)
  ✓  106 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:167:1 › a session lost after load cannot save the draft (696ms)
  ✓  107 [chromium] › tests/e2e/admin-settings-concurrency.spec.ts:180:1 › a simulated refresh-pending result offers refresh only after a real commit (1.1s)
  ✓  108 [chromium] › tests/e2e/legal-owner.spec.ts:59:1 › owner reviews, edits, withdraws and restores without silently republishing; shared legal DB stays untouched (7.7s)
  ✓  109 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › admin session cannot read either owner page or see owner navigation (860ms)
  ✓  110 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › customer session cannot read either owner page or see owner navigation (705ms)
  ✓  111 [chromium] › tests/e2e/legal-owner.spec.ts:175:3 › collaborator session cannot read either owner page or see owner navigation (921ms)
  ✓  112 [chromium] › tests/e2e/product-image-identity.spec.ts:22:1 › a mixed-case upload has one stable URL in the editor, product metadata and JSON-LD (1.0s)
  ✓  113 [chromium] › tests/e2e/legal-outage.spec.ts:7:1 › cold-start legal settings failure keeps statutory disclosure visible instead of assuming MX is off (997ms)

  3 skipped
  110 passed (2.3m)
    End-to-End Browser Journeys passed
--> Running Gate 6b: Themed Override E2E...

> commerce-starter@0.1.0 test:e2e:theme:screens
> bash scripts/theming/e2e-packs.sh

--> themed E2E: THEME_PACKS=atelier-sample

Running 3 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/theme-override.spec.ts:19:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override (738ms)
  -  2 [chromium] › tests/e2e/theme-override.spec.ts:73:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window
  -  3 [chromium] › tests/e2e/theme-override.spec.ts:98:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back

  2 skipped
  1 passed (2.2s)
--> themed E2E: THEME_PACKS=editorial-reference

Running 3 tests using 1 worker

  -  1 [chromium] › tests/e2e/theme-override.spec.ts:19:3 › Theming override (THEME_PACKS active) › renders the registered hero slot override
  ✓  2 [chromium] › tests/e2e/theme-override.spec.ts:73:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › page 1 keeps the footer and reaches the products past the window (826ms)
  ✓  3 [chromium] › tests/e2e/theme-override.spec.ts:98:5 › Theming override (THEME_PACKS active) › catalog paging survives a screen override › an out-of-range page still offers a way back (755ms)

  1 skipped
  2 passed (3.5s)
    Themed Override E2E passed
ALL 9 VERIFICATION STAGES PASSED! Verification written to reports/FINAL_RELEASE_REPORT.md (copied to reports/latest.md)
```

## Appended 2026-12-13T00:24:27.260Z

- **command**: `cat reports/latest.md`
- **exit**: 0

```text
# Milestone Release & Verification Report

Started: 2026-12-13 00:20:56 UTC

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

## Appended 2026-12-13T03:23:49.889Z

- **command**: `git rev-parse HEAD && git status --porcelain && echo BEGIN-commerce-red.cjs && cat "$D/commerce-red.cjs" && echo END-commerce-red.cjs && node --conditions=react-server --require tsx/cjs "$D/commerce-red.cjs" 2>&1`
- **exit**: 1

```text
3b76f8f4d043d63342914b4a84301c59f40ed687
?? docs/planning/issues/GH-275-shared-storefront.md
BEGIN-commerce-red.cjs
// Diagnostic only: isolate the unfinished #275 paths from both test and application state.
const path = require("node:path"),
  { randomUUID: id } = require("node:crypto"),
  assert = require("node:assert/strict");
const repo = (file) => require(path.resolve(file));
const { createDisposableDatabase } = repo("tests/helpers/disposable-database.ts");
const { eq } = repo("node_modules/drizzle-orm/index.cjs");
const schema = repo("src/infrastructure/db/schema.ts");
const {
  products,
  productVariants,
  productOptions,
  productOptionValues,
  inventoryLevels,
  carts,
  users,
} = schema;
const { setTimeout: pause } = require("node:timers/promises");
const previousFetch = global.fetch;
const env = process.env;
const problem = (key, obs, correct) => {
  console.log(key, JSON.stringify(obs), "invariant:", correct ? "PASS" : "FAIL");
  if (!correct) process.exitCode = 1;
};
async function run() {
  assert.equal(global.conn, undefined);
  const fixture = await createDisposableDatabase();
  const pg = fixture.client,
    db = fixture.connection;
  try {
    await fixture.migrateThrough();
    global.conn = pg;
    Object.assign(env, {
      DATABASE_URL: fixture.url,
      DATABASE_URL_UNPOOLED: fixture.url,
      STRIPE_SECRET_KEY: "",
      CONEKTA_PRIVATE_KEY: "",
      RESEND_API_KEY: "",
      APP_URL: "https://shop.example.test",
    });
    const [identity] = await pg`select current_database() as name`;
    assert.match(identity.name, /^iss126_test_[0-9a-f]{32}$/);
    assert.equal(repo("src/infrastructure/db/client.ts").sql, pg);
    global.fetch = async () => {
      throw new Error("Unexpected outbound call");
    };
    await repo("src/modules/compliance/seed.ts").seedLegalDefaults(db);
    const { cartService: c } = repo("src/modules/cart/service.ts");
    const { orderService } = repo("src/modules/orders/service.ts");
    const { createCheckoutSession } = repo("src/modules/checkout/service.ts");
    const { stableCheckoutIdempotencyKey: key } = repo("src/modules/payments/checkout.ts");
    const { loadCatalogPage, loadFeaturedProducts } = repo("src/modules/catalog/browse.ts");
    const { parseCatalogFilters } = repo("src/modules/catalog/browse-filters.ts");
    const { loadProductPageData } = repo("src/app/[locale]/products/[slug]/product-data.ts");
    const { shippingForSubtotal: ship } = repo("src/config/policy.ts");
    const base = {
      baseUrl: env.APP_URL,
      locale: "en",
      acceptTerms: true,
      acceptPrivacy: true,
      guestEmail: "diagnostic@example.test",
      shippingAddress: {
        fullName: "Shopper",
        line1: "Calle 1",
        city: "Nogales",
        state: "Sonora",
        country: "MX",
        postalCode: "84000",
      },
    };
    const checkout = (cartId, paymentProvider = "stripe") =>
      createCheckoutSession({ ...base, cartId, paymentProvider });
    const guest = () => c.getOrCreateGuestCart(id());
    const order = async (result) =>
      (
        await pg`select subtotal_in_cents as sub, tax_in_cents as tax, shipping_in_cents as ship, total_in_cents as total,currency,idempotency_key as key from orders where id=${result.orderId}`
      )[0];
    async function variant(
      priceInCents,
      {
        currency = "USD",
        isActive = true,
        stock = 4,
        productId = id(),
        create = true,
        createdAt = new Date(),
      } = {},
    ) {
      if (create)
        await db.insert(products).values({ id: productId, title: "Diagnostic", slug: productId });
      const variantId = id();
      await db
        .insert(productVariants)
        .values({
          id: variantId,
          productId,
          priceInCents,
          currency,
          isActive,
          sku: id(),
          name: isActive ? "Current" : "Retired",
          createdAt,
        });
      await db.insert(inventoryLevels).values({ variantId, totalStock: stock, availableStock: stock });
      return variantId;
    }
    console.log(
      "LOCAL ONLY: current branch, isolated real PostgreSQL + migrations; no #280 changes. No external fetch. Intentional nonzero on open regressions.",
    );
    const productId = id();
    const off = await variant(111, {
      productId,
      isActive: false,
      stock: 1,
      createdAt: new Date("2025-01-01"),
    });
    const on = await variant(222, {
      productId,
      create: false,
      stock: 6,
      createdAt: new Date("2025-01-02"),
    });
    const cat = (await loadCatalogPage(parseCatalogFilters({}))).rows[0],
      featured = (await loadFeaturedProducts())[0],
      detail = (await loadProductPageData(productId)).enrichedVariants[0];
    const pack = (v) => [v.priceInCents, v.currency, v.availableStock];
    problem(
      "MED-05",
      { catalog: pack(cat), featured: pack(featured), pdp: pack(detail), pdpActive: detail.id === on },
      detail.id === on && cat.priceInCents === 222 && featured.priceInCents === 222,
    );
    for (const when of ["before-add", "after-add"]) {
      const cartId = await guest(),
        variantId = await variant(1200, { isActive: when !== "before-add" });
      await c.addItem(cartId, { variantId, quantity: 2 });
      if (when === "after-add")
        await db
          .update(productVariants)
          .set({ isActive: false })
          .where(eq(productVariants.id, variantId));
      const result = await checkout(cartId);
      const [state] =
        await pg`select reserved_stock,available_stock,(select count(*)::int from orders where id=${result.orderId}) as orders,(select count(*)::int from payments where order_id=${result.orderId}) as payments from inventory_levels where variant_id=${variantId}`;
      problem(
        "HIGH-06",
        {
          deactivated: when,
          accepted: true,
          remainingItems: (await c.getCart(cartId)).itemCount,
          ...state,
        },
        state.orders === 0 && state.reserved_stock === 0,
      );
    }
    const owner = id();
    const userId = id();
    await db.insert(users).values({ id: userId, email: "user@example.test" });
    const owned = await c.getOrCreateGuestCart(owner);
    const inactive = await variant(1200);
    const add = await c.addItem(owned, { variantId: inactive, quantity: 1 });
    await db.update(productVariants).set({ isActive: false }).where(eq(productVariants.id, inactive));
    const inc = await c.updateItemQuantity(owned, add.items[0].id, 2);
    await c.mergeGuestCart(owner, userId);
    const dest = await c.getCart(await c.getOrCreateUserCart(userId));
    problem(
      "HIGH-06",
      { inactiveQuantityAfterIncrease: inc.itemCount, mergedIntoUser: dest.itemCount },
      inc.itemCount === 1 && dest.itemCount === 0,
    );
    const optionId = id();
    const optionProduct = id(),
      custom = await variant(3000, { productId: optionProduct });
    await db
      .insert(productOptions)
      .values({ id: optionId, productId: optionProduct, name: "Message", type: "text" });
    const customCart = await guest();
    const customized = (text) => ({
      variantId: custom,
      quantity: 2,
      selectedOptions: { [optionId]: { text } },
    });
    const first = await c.addItem(customCart, customized("A"));
    const second = await c.addItem(customCart, customized("B"));
    const excess = await c.updateItemQuantity(customCart, first.items[0].id, 3);
    problem(
      "HIGH-02 sibling stock",
      {
        original: second.itemCount,
        available: 4,
        after: excess.itemCount,
        lines: excess.items.map((i) => i.quantity).sort(),
      },
      excess.itemCount <= 4,
    );
    for (const kind of ["guest", "user"]) {
      const ownerKey = id();
      if (kind === "user")
        await db.insert(users).values({ id: ownerKey, email: "same-owner@example.test" });
      const create = () =>
        kind === "guest" ? c.getOrCreateGuestCart(ownerKey) : c.getOrCreateUserCart(ownerKey);
      let tasks,
        waiting = 0;
      await pg.begin(async (tx) => {
        await tx`lock table carts in share mode`;
        tasks = Promise.allSettled([create(), create()]);
        const deadline = Date.now() + 5000;
        while (Date.now() < deadline) {
          const [row] =
            await tx`select count(distinct pid)::int as n from pg_locks where database=(select oid from pg_database where datname=current_database()) and relation='carts'::regclass and mode='RowExclusiveLock' and not granted`;
          waiting = row.n;
          if (waiting === 2) break;
          await pause(20);
        }
      });
      const ids = (await tasks).map((item) => {
        assert.equal(item.status, "fulfilled");
        return item.value;
      });
      assert.equal(waiting, 2);
      const [count] =
        kind === "guest"
          ? await pg`select count(*)::int as n from carts where guest_session_id=${ownerKey}`
          : await pg`select count(*)::int as n from carts where user_id=${ownerKey}`;
      problem(
        "HIGH-02 owner creation",
        { kind, waiting, distinctIds: new Set(ids).size, cartRows: count.n },
        count.n === 1 && new Set(ids).size === 1,
      );
    }
    const mixedCart = await guest();
    await c.addItem(mixedCart, { variantId: await variant(4999, { currency: "MXN" }), quantity: 1 });
    const mixed = await c.addItem(mixedCart, { variantId: await variant(5001), quantity: 1 });
    problem(
      "HIGH-02 / W3",
      {
        lineCurrencies: mixed.items.map((i) => i.currency).sort(),
        cartCurrency: mixed.currency,
        subtotal: mixed.subtotalInCents,
        policyShipping: ship(mixed.subtotalInCents),
      },
      new Set(mixed.items.map((i) => i.currency)).size === 1,
    );
    const switchCart = await guest();
    await c.addItem(switchCart, { variantId: await variant(9999), quantity: 1 });
    const penny = await variant(1),
      prior = await c.addItem(switchCart, { variantId: penny, quantity: 1 });
    let next;
    const original = orderService.getLatestOrderByIdempotencyPrefix;
    try {
      orderService.getLatestOrderByIdempotencyPrefix = async (...args) => {
        if (!next)
          next = await c.removeItem(switchCart, prior.items.find((i) => i.variantId === penny).id);
        return original.apply(orderService, args);
      };
      const row = await order(await checkout(switchCart));
      problem(
        "R-02 scheduled removal before order lookup",
        {
          first: prior.subtotalInCents,
          second: next.subtotalInCents,
          saved: row.sub,
          shippingSaved: row.ship,
          policy: ship(row.sub),
          keyMatchesOld: row.key === key(switchCart, prior.items),
          keyMatchesSavedLines: row.key === key(switchCart, next.items),
        },
        row.key === key(switchCart, next.items) && row.ship === ship(row.sub),
      );
    } finally {
      orderService.getLatestOrderByIdempotencyPrefix = original;
    }
    const merch = id(),
      option = id(),
      valueId = id();
    const item = await variant(9499, { productId: merch, stock: 30 });
    await db
      .insert(productOptions)
      .values({ id: option, productId: merch, type: "select", name: "Gift" });
    await db
      .insert(productOptionValues)
      .values({ id: valueId, optionId: option, value: "Wrap", priceDeltaInCents: 500 });
    const pick = { quantity: 1, variantId: item, selectedOptions: { [option]: { valueId } } };
    Object.assign(env, { STRIPE_SECRET_KEY: id(), CONEKTA_PRIVATE_KEY: id() });
    for (const provider of ["stripe", "conekta"]) {
      const cartId = await guest();
      const snapshot = await c.addItem(cartId, pick);
      let count = 0,
        sent = 0,
        currency,
        beforeCleanup;
      global.fetch = async (target, init) => {
        count++;
        assert.equal(init.method, "POST");
        if (provider === "stripe") {
          assert.equal(target, "https://api.stripe.com/v1/checkout/sessions");
          const form = new URLSearchParams(init.body);
          for (let i = 0; form.has(`line_items[${i}][quantity]`); i++) {
            const line = `line_items[${i}]`;
            sent +=
              Number(form.get(`${line}[quantity]`)) *
              Number(form.get(`${line}[price_data][unit_amount]`));
            currency = form.get(`${line}[price_data][currency]`).toUpperCase();
          }
        } else {
          assert.equal(target, "https://api.conekta.io/orders");
          const json = JSON.parse(init.body);
          sent = json.line_items.reduce((n, l) => n + l.quantity * l.unit_price, 0);
          currency = json.currency;
        }
        await c.addItem(cartId, pick);
        beforeCleanup = await c.addItem(cartId, { variantId: penny, quantity: 1 });
        const url = "https://checkout.example.test/fixture";
        return Response.json(
          provider === "stripe" ? { id: id(), url } : { id: id(), checkout: { url } },
        );
      };
      const res = await checkout(cartId, provider);
      assert.equal(res.paymentStatus, "session_created");
      assert.equal(count, 1);
      const row = await order(res);
      const after = await c.getCart(cartId);
      problem(
        "R-01 captured request, not a charge",
        {
          provider,
          customizationDelta: snapshot.items[0].optionsDeltaInCents,
          subtotal: row.sub,
          tax: row.tax,
          shipping: row.ship,
          total: row.total,
          savedCurrency: row.currency,
          wireCurrency: currency,
          wireLines: sent,
        },
        row.total === sent && row.currency === currency,
      );
      problem(
        "R-03 edits during session creation",
        {
          provider,
          ordered: snapshot.itemCount,
          atTransportReturn: beforeCleanup.itemCount,
          expected: 2,
          remaining: after.itemCount,
        },
        after.itemCount === 2,
      );
    }
    console.log("Completed checks; residual defects are expected on this pre-integration revision.");
  } finally {
    global.fetch = previousFetch;
    delete global.conn;
    await fixture.close();
    console.log("Dropped only the test-owned database.");
  }
}
run().catch((error) => {
  console.error(
    "Harness error",
    error.name,
    String(error.message)
      .replace(/postgres(ql)?:\/\/[^\s]+/g, "[redacted]")
      .slice(0, 167),
    String(error.stack)
      .split("\n")
      .find((line) => line.includes("commerce-red.cjs")),
  );
  process.exitCode = 2;
});
END-commerce-red.cjs
LOCAL ONLY: current branch, isolated real PostgreSQL + migrations; no #280 changes. No external fetch. Intentional nonzero on open regressions.
MED-05 {"catalog":[222,"USD",6],"featured":[222,"USD",6],"pdp":[111,"USD",1],"pdpActive":false} invariant: FAIL
HIGH-06 {"deactivated":"before-add","accepted":true,"remainingItems":0,"reserved_stock":2,"available_stock":2,"orders":1,"payments":0} invariant: FAIL
HIGH-06 {"deactivated":"after-add","accepted":true,"remainingItems":0,"reserved_stock":2,"available_stock":2,"orders":1,"payments":0} invariant: FAIL
HIGH-06 {"inactiveQuantityAfterIncrease":2,"mergedIntoUser":2} invariant: FAIL
HIGH-02 sibling stock {"original":4,"available":4,"after":5,"lines":[2,3]} invariant: FAIL
HIGH-02 owner creation {"kind":"guest","waiting":2,"distinctIds":2,"cartRows":2} invariant: FAIL
HIGH-02 owner creation {"kind":"user","waiting":2,"distinctIds":2,"cartRows":2} invariant: FAIL
HIGH-02 / W3 {"lineCurrencies":["MXN","USD"],"cartCurrency":"USD","subtotal":10000,"policyShipping":0} invariant: FAIL
R-02 scheduled removal before order lookup {"first":10000,"second":9999,"saved":9999,"shippingSaved":0,"policy":500,"keyMatchesOld":true,"keyMatchesSavedLines":false} invariant: FAIL
R-01 captured request, not a charge {"provider":"stripe","customizationDelta":500,"subtotal":9999,"tax":1600,"shipping":500,"total":12099,"savedCurrency":"USD","wireCurrency":"USD","wireLines":9999} invariant: FAIL
R-03 edits during session creation {"provider":"stripe","ordered":1,"atTransportReturn":3,"expected":2,"remaining":0} invariant: FAIL
R-01 captured request, not a charge {"provider":"conekta","customizationDelta":500,"subtotal":9999,"tax":1600,"shipping":500,"total":12099,"savedCurrency":"USD","wireCurrency":"USD","wireLines":9999} invariant: FAIL
R-03 edits during session creation {"provider":"conekta","ordered":1,"atTransportReturn":3,"expected":2,"remaining":0} invariant: FAIL
Completed checks; residual defects are expected on this pre-integration revision.
Dropped only the test-owned database.
```

## Appended 2026-12-13T03:23:49.889Z

- **command**: `git rev-parse HEAD && echo BEGIN-commerce-browser-red.cjs && cat "$D/commerce-browser-red.cjs" && echo END-commerce-browser-red.cjs && node --require tsx/cjs "$D/commerce-browser-red.cjs" 2>&1`
- **exit**: 1

```text
3b76f8f4d043d63342914b4a84301c59f40ed687
BEGIN-commerce-browser-red.cjs
const path = require("node:path"),
  fs = require("node:fs"),
  net = require("node:net");
const { randomUUID: id } = require("node:crypto"),
  { once } = require("node:events"),
  { spawn } = require("node:child_process");
const { setTimeout: delay } = require("node:timers/promises"),
  assert = require("node:assert/strict");
const repo = (file) => require(path.resolve(file)),
  { chromium } = repo("node_modules/playwright");
const { products, productVariants, inventoryLevels } = repo("src/infrastructure/db/schema.ts");
const { createDisposableDatabase } = repo("tests/helpers/disposable-database.ts");
const { seedLegalDefaults } = repo("src/modules/compliance/seed.ts");
const { shippingForSubtotal } = repo("src/config/policy.ts");
const observe = (name, values, passes) => {
  console.log(name, JSON.stringify(values), "invariant:", passes ? "PASS" : "FAIL");
  if (!passes) process.exitCode = 1;
};
async function run() {
  const fixture = await createDisposableDatabase(),
    db = fixture.connection,
    pg = fixture.client;
  let server, browser, directory;
  try {
    await fixture.migrateThrough();
    await seedLegalDefaults(db);
    async function insert(slug, isActive) {
      const productId = id(),
        variantId = id();
      await db.insert(products).values({ id: productId, slug, title: slug });
      await db
        .insert(productVariants)
        .values({
          id: variantId,
          productId,
          priceInCents: 5000,
          currency: "USD",
          name: "Fixture",
          sku: id(),
          isActive,
        });
      await db.insert(inventoryLevels).values({ variantId, availableStock: 4, totalStock: 4 });
      return variantId;
    }
    await insert("retired-item", false);
    fs.mkdirSync(".cache", { recursive: true });
    directory = fs.mkdtempSync(path.resolve(".cache/gh-275-commerce-"));
    fs.cpSync(".next", path.join(directory, ".next"), {
      recursive: true,
      filter: (src) => !path.relative(".next", src).split(path.sep).includes("cache"),
    });
    for (const file of [
      "node_modules",
      "src",
      "public",
      "messages",
      "next.config.ts",
      "package.json",
      "tsconfig.json",
    ])
      if (fs.existsSync(file)) fs.symlinkSync(path.resolve(file), path.join(directory, file));
    const probe = net.createServer().listen(0, "127.0.0.1");
    await once(probe, "listening");
    const port = probe.address().port;
    await new Promise((res) => probe.close(res));
    const origin = "http://localhost:" + port;
    server = spawn(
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
          DATABASE_URL: fixture.url,
          DATABASE_URL_UNPOOLED: fixture.url,
          APP_URL: origin,
          NEXT_PUBLIC_APP_URL: origin,
          NEXT_PUBLIC_STOREFRONT_LOCALES: "en,es-MX",
          NEXT_PUBLIC_LOCALE_PREFIX: "always",
          STRIPE_SECRET_KEY: "",
          CONEKTA_PRIVATE_KEY: "",
          RESEND_API_KEY: "",
          MAINTENANCE_MODE: "false",
        },
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    let serverErrors = "";
    server.stderr.on("data", (chunk) => {
      serverErrors = (serverErrors + String(chunk)).slice(-24000);
    });
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("App deadline")), 30000);
      timer.unref();
      server.stdout.on("data", (d) => {
        if (String(d).includes("Ready")) {
          clearTimeout(timer);
          resolve();
        }
      });
      server.on("exit", () => reject(new Error("Local app exited")));
    });
    browser = await chromium.launch();
    console.log(
      "LOCAL ONLY: Chromium",
      browser.version(),
      "production bilingual Next, isolated migrated PostgreSQL, no payment providers, no contact or checkout submits",
    );
    console.log("Fixture shipping", [9999, 10000, 10001].map(shippingForSubtotal));
    for (const locale of ["en", "es-MX"]) {
      const variantId = await insert("test-" + locale, true);
      const t = repo("messages/" + locale + ".json");
      const context = await browser.newContext();
      await context.route("**/*", (route) =>
        new URL(route.request().url()).origin === origin ? route.continue() : route.abort(),
      );
      const page = await context.newPage();
      page.setDefaultTimeout(10000);
      const get = async (suffix) => {
        const result = await page.goto(origin + "/" + locale + suffix);
        assert.equal(result.status(), 200);
        await page.locator('div[hidden][id^="S:"]').first().waitFor({ state: "detached" });
        return (await page.locator("body").innerText()).toLowerCase();
      };
      const home = await get("");
      const footer = (await page.locator("footer").last().innerText()).toLowerCase();
      const accepted = page.getByTestId("cookie-accept-all");
      if (await accepted.isVisible()) await accepted.click();
      const faq = await get("/faq");
      const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
      const contact = await get("/contact");
      const pdp = await get("/products/retired-item");
      const offers = await page.locator('script[type="application/ld+json"]').allTextContents();
      const buy = page.getByTestId("add-to-cart-button");
      const active = await buy.isEnabled(),
        inStock = offers.some((s) => s.includes("schema.org/InStock"));
      observe(
        "HIGH-06 " + locale,
        { allInactive: true, buttonEnabled: active, inStockOffer: inStock },
        !active && !inStock,
      );
      const facts = {
        instantDelivery: home.includes(t.Navigation.promoBar.split("·")[1].trim().toLowerCase()),
        instantTrust: home.includes(t.Home.trust2Title.toLowerCase()),
        returnTrust: home.includes(t.Home.trust4Title.toLowerCase()),
        badges: ["stripe", "conekta", "oxxo"].every((b) => footer.includes(b)),
        faqPreview: home.includes(t.Home.faq2A.toLowerCase()),
        faq: faq.includes(t.Home.faq2A.toLowerCase()),
        faqLd: ld.some((s) => s.includes(t.Home.faq2A)),
        hours: contact.includes(t.Pages.contactHours.toLowerCase()),
        dispatch: pdp.includes(t.pdp.trustFastShipping.toLowerCase()),
        returns: pdp.includes(t.pdp.trustEasyReturns.toLowerCase()),
      };
      observe("HIGH-04 " + locale, facts, !Object.values(facts).some(Boolean));
      await get("/products/test-" + locale);
      const post = async (element) => {
        const [r] = await Promise.all([
          page.waitForResponse(
            (res) => res.request().method() === "POST" && res.request().headers()["next-action"],
          ),
          element.click(),
        ]);
        await r.finished();
        return r.status();
      };
      serverErrors = "";
      const added = await post(buy);
      const drawer = page.getByTestId("cart-drawer");
      await drawer.waitFor({ state: "visible" });
      const stored = () =>
        page.evaluate(() => JSON.parse(sessionStorage.getItem("commerce_drawer_cart_v1") || "[]"));
      const update = await post(drawer.getByRole("button", { name: t.Cart.increaseQuantity }));
      const available = await stored();
      const visible = await drawer.locator('span[aria-live="polite"]').textContent();
      const shipping = (await drawer.innerText())
        .toLowerCase()
        .includes(t.Cart.unlockedFreeShipping.toLowerCase());
      const [line] = await pg`select id,quantity from cart_items where variant_id=${variantId}`;
      const signal = await drawer.locator('[role="alert"]').count();
      const removed = await post(drawer.getByRole("button", { name: t.Cart.remove, exact: true }));
      const remaining = (await stored()).length;
      await get("/cart");
      await page.reload();
      await page.locator('div[hidden][id^="S:"]').first().waitFor({ state: "detached" });
      const full = await page.locator("main input[name=quantity]").inputValue();
      await get("/checkout");
      const checkoutSubtotal = await page
        .getByText(t.Checkout.orderSubtotal, { exact: true })
        .evaluate((el) => el.nextElementSibling.textContent);
      observe(
        "HIGH-02/F02 " + locale,
        {
          added,
          update,
          removed,
          lineMatchesDb: available[0]?.id === line.id,
          drawerAfterUpdate: Number(visible),
          dbAfterUpdate: line.quantity,
          shippingUnlocked: shipping,
          alerts: signal,
          drawerAfterRemoval: remaining,
          cartAfterReload: Number(full),
          checkoutSubtotal,
          uuidError: serverErrors.includes("invalid input syntax for type uuid"),
        },
        available[0]?.id === line.id && Number(visible) === line.quantity && remaining === Number(full),
      );
      await context.close();
    }
    console.log("Completed checks; nonzero means open storefront regressions.");
  } finally {
    if (browser) await browser.close();
    if (server && server.exitCode === null && server.signalCode === null) {
      const end = once(server, "exit");
      server.kill("SIGTERM");
      await Promise.race([end, delay(5000, undefined, { ref: false })]);
      if (server.exitCode === null && server.signalCode === null) {
        server.kill("SIGKILL");
        await end;
      }
    }
    await fixture.close();
    if (directory) fs.rmSync(directory, { recursive: true, force: true });
    console.log("Closed browser and local server; removed test-owned DB and cache.");
  }
}
run().catch((error) => {
  console.error(
    "Harness error",
    error.name,
    String(error.message)
      .replace(/postgres(ql)?:\/\/[^\s]+/g, "[redacted]")
      .slice(0, 214),
    String(error.stack)
      .split("\n")
      .find((line) => line.includes("commerce-browser-red.cjs")),
  );
  process.exitCode = 2;
});
END-commerce-browser-red.cjs
LOCAL ONLY: Chromium 158.0.8127.0 production bilingual Next, isolated migrated PostgreSQL, no payment providers, no contact or checkout submits
Fixture shipping [ 500, 0, 0 ]
HIGH-06 en {"allInactive":true,"buttonEnabled":true,"inStockOffer":true} invariant: FAIL
HIGH-04 en {"instantDelivery":true,"instantTrust":true,"returnTrust":true,"badges":true,"faqPreview":true,"faq":true,"faqLd":true,"hours":true,"dispatch":true,"returns":true} invariant: FAIL
HIGH-02/F02 en {"added":200,"update":500,"removed":500,"lineMatchesDb":false,"drawerAfterUpdate":2,"dbAfterUpdate":1,"shippingUnlocked":true,"alerts":0,"drawerAfterRemoval":0,"cartAfterReload":1,"checkoutSubtotal":"$50.00","uuidError":true} invariant: FAIL
HIGH-06 es-MX {"allInactive":true,"buttonEnabled":true,"inStockOffer":true} invariant: FAIL
HIGH-04 es-MX {"instantDelivery":true,"instantTrust":true,"returnTrust":true,"badges":true,"faqPreview":true,"faq":true,"faqLd":true,"hours":true,"dispatch":true,"returns":true} invariant: FAIL
HIGH-02/F02 es-MX {"added":200,"update":500,"removed":500,"lineMatchesDb":false,"drawerAfterUpdate":2,"dbAfterUpdate":1,"shippingUnlocked":true,"alerts":0,"drawerAfterRemoval":0,"cartAfterReload":1,"checkoutSubtotal":"USD 50.00","uuidError":true} invariant: FAIL
Completed checks; nonzero means open storefront regressions.
Closed browser and local server; removed test-owned DB and cache.
```

## Appended 2026-12-13T04:46:07.692Z

- **command**: `git rev-parse HEAD && git status --porcelain && echo BEGIN-post-reservation.cjs && cat "$D/post-reservation.cjs" && echo END-post-reservation.cjs && node --conditions=react-server --require tsx/cjs "$D/post-reservation.cjs" 2>&1`
- **exit**: 1

```text
8dfc40215095830120b78ee2314d43e48126276d
?? docs/planning/issues/GH-275-shared-storefront.md
BEGIN-post-reservation.cjs
// #275 post-reservation check. Disposable LOCAL database, no shared DB or HTTP calls.
const repo = (file) => require(require("node:path").resolve(file));
const assert = require("node:assert/strict");
const { randomUUID: id } = require("node:crypto");
const { createDisposableDatabase } = repo("tests/helpers/disposable-database.ts");
const { products, productVariants, productOptions, productOptionValues, inventoryLevels, carts, users } = repo(
  "src/infrastructure/db/schema.ts",
);
const { eq } = repo("node_modules/drizzle-orm/index.cjs");
const check = (key, result, ok) => {
  console.log(key, JSON.stringify(result), ok ? "PASS" : "FAIL");
  if (!ok) process.exitCode = 1;
};
async function run() {
  assert.equal(global.conn, undefined);
  const fixture = await createDisposableDatabase();
  const db = fixture.connection,
    sql = fixture.client,
    original = global.fetch;
  try {
    await fixture.migrateThrough();
    const [dbrow] = await sql`select current_database() as name`;
    assert.match(dbrow.name, /^iss126_test_[0-9a-f]{32}$/);
    global.conn = sql;
    const origin = "https://shop.example.test";
    Object.assign(process.env, {
      DATABASE_URL: fixture.url,
      DATABASE_URL_UNPOOLED: fixture.url,
      STRIPE_SECRET_KEY: "",
      CONEKTA_PRIVATE_KEY: "",
      RESEND_API_KEY: "",
      APP_URL: origin,
    });
    global.fetch = async () => {
      throw new Error("External calls disabled");
    };
    assert.equal(repo("src/infrastructure/db/client.ts").sql, sql);
    const { NextRequest } = repo("node_modules/next/server.js");
    const { cartService: cart } = repo("src/modules/cart/service.ts");
    const cartApi = repo("src/app/api/v1/cart/route.ts");
    const checkoutApi = repo("src/app/api/v1/checkout/route.ts");
    const { createCheckoutSession } = repo("src/modules/checkout/service.ts");
    const { storePolicy } = repo("src/config/policy.ts");
    await repo("src/modules/compliance/seed.ts").seedLegalDefaults(db);
    // Explicit fixture numbers for each same-currency cart, not a store profile or provider determination.
    storePolicy.shipping = { freeThresholdInCents: 10000, standardInCents: 500 };
    const input = {
      locale: "en",
      acceptTerms: true,
      acceptPrivacy: true,
      guestEmail: "probe@example.test",
      shippingAddress: {
        fullName: "Shopper",
        line1: "Calle 1",
        city: "Nogales",
        state: "Sonora",
        country: "MX",
        postalCode: "84000",
      },
    };
    const request = (cartId, route, method, payload) =>
      new NextRequest(origin + "/api/v1/" + route, {
        method,
        headers: { "X-Cart-Id": cartId, "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
    const context = { params: Promise.resolve({}) };
    async function makeVariant(currency, priceInCents, isActive = true) {
      const productId = id(),
        variantId = id();
      await db.insert(products).values({ id: productId, title: "Probe", slug: productId });
      await db
        .insert(productVariants)
        .values({ id: variantId, productId, currency, priceInCents, isActive, sku: id(), name: "SKU" });
      await db.insert(inventoryLevels).values({ variantId, totalStock: 4, availableStock: 4 });
      return { productId, variantId };
    }
    async function makeCart(currency) {
      const cartId = id(),
        guestSessionId = id();
      await db.insert(carts).values({ id: cartId, currency, guestSessionId });
      return { cartId, guestSessionId };
    }
    console.log("HIGH-06: current checkout and remaining cart entry points. No outbound credentials.");
    for (const inactiveAtAdd of [true, false]) {
      const { cartId, guestSessionId } = await makeCart("USD");
      const { variantId } = await makeVariant("USD", 1500, !inactiveAtAdd);
      const added = await cartApi.POST(request(cartId, "cart", "POST", { variantId, quantity: 1 }), context);
      const before = await cart.getCart(cartId);
      if (inactiveAtAdd) {
        check(
          "HIGH-06 POST retired",
          { status: added.status, units: before.itemCount },
          [404, 409, 422].includes(added.status) && !before.itemCount,
        );
        if (!before.itemCount) continue;
      } else {
        assert.equal(added.status, 200);
        await db.update(productVariants).set({ isActive: false }).where(eq(productVariants.id, variantId));
        const edit = await cartApi.PATCH(
          request(cartId, "cart", "PATCH", { itemId: before.items[0].id, quantity: 2 }),
          context,
        );
        const units = (await cart.getCart(cartId)).itemCount;
        check(
          "HIGH-06 PATCH increase after retirement",
          { status: edit.status, units },
          [404, 409, 422].includes(edit.status) && units === 1,
        );
      }
      const attempt = await checkoutApi.POST(request(cartId, "checkout", "POST", input), context);
      const code = (await attempt.json()).error?.code;
      const [state] = await sql`select available_stock as available, reserved_stock as reserved,
        (select count(*)::int from orders) as orders, (select count(*)::int from payments) as payments from inventory_levels where variant_id=${variantId}`;
      const units = (await cart.getCart(cartId)).itemCount;
      check(
        "HIGH-06 POST checkout",
        { inactiveAtAdd, status: attempt.status, code, units, ...state },
        code === "variant_inactive" &&
          attempt.status === 409 &&
          units > 0 &&
          state.available === 4 &&
          !state.orders &&
          !state.reserved &&
          !state.payments,
      );
      if (!inactiveAtAdd) {
        const userId = id();
        await db.insert(users).values({ id: userId, email: "buyer@example.test", role: "customer" });
        const userCart = await cart.getOrCreateUserCart(userId);
        try {
          await cart.mergeGuestCart(guestSessionId, userId);
        } catch (e) {
          if (e.code !== "variant_inactive") throw e;
        }
        const moved = (await cart.getCart(userCart)).itemCount;
        const retained = (await cart.getCart(cartId))?.itemCount;
        check("HIGH-06 merge", { moved, guestRemaining: retained ?? "deleted" }, !moved && retained === units);
      }
    }
    console.log(
      "R-01: serialized line totals on initial submit and retry. First response lost. Second is a synthetic echo, not a charge.",
    );
    Object.assign(process.env, { STRIPE_SECRET_KEY: id(), CONEKTA_PRIVATE_KEY: id() });
    for (const [provider, currency] of [
      ["stripe", "USD"],
      ["stripe", "MXN"],
      ["conekta", "MXN"],
    ]) {
      for (const [subtotal, tax, shipping] of [
        [9999, 1600, 500],
        [10000, 1600, 0],
        [10001, 1600, 0],
        [10004, 1601, 0],
      ]) {
        const { cartId } = await makeCart(currency);
        const { productId, variantId } = await makeVariant(currency, 4450);
        const optionId = id(),
          valueId = id();
        await db.insert(productOptions).values({ id: optionId, productId, type: "select", name: "Gift" });
        await db
          .insert(productOptionValues)
          .values({ id: valueId, optionId, value: "Wrap", priceDeltaInCents: 500 });
        await cart.addItem(cartId, { variantId, quantity: 2, selectedOptions: { [optionId]: { valueId } } });
        const extra = await makeVariant(currency, subtotal - 9900);
        const basket = await cart.addItem(cartId, { variantId: extra.variantId, quantity: 1 });
        assert.equal(basket.subtotalInCents, subtotal);
        const submit = () =>
          createCheckoutSession({ ...input, cartId, baseUrl: origin, paymentProvider: provider });
        const requests = [];
        global.fetch = async (url, init) => {
          assert.equal(init.method, "POST");
          const key = new Headers(init.headers).get("Idempotency-Key");
          let orderId;
          const lines = [];
          if (provider === "stripe") {
            assert.equal(url, "https://api.stripe.com/v1/checkout/sessions");
            const body = new URLSearchParams(init.body);
            orderId = body.get("metadata[orderId]");
            for (let i = 0; body.has(`line_items[${i}][quantity]`); i++) {
              const prefix = `line_items[${i}]`;
              lines.push({
                unit: Number(body.get(prefix + "[price_data][unit_amount]")),
                qty: Number(body.get(prefix + "[quantity]")),
                currency: body.get(prefix + "[price_data][currency]").toUpperCase(),
              });
            }
          } else {
            assert.equal(url, "https://api.conekta.io/orders");
            const body = JSON.parse(init.body);
            orderId = body.metadata.orderId;
            for (const l of body.line_items)
              lines.push({ unit: l.unit_price, qty: l.quantity, currency: body.currency });
          }
          assert.ok(
            lines.length &&
              lines.every(
                (l) => l.currency === currency && Number.isSafeInteger(l.qty) && Number.isSafeInteger(l.unit),
              ),
          );
          const sent = lines.reduce((sum, l) => sum + l.unit * l.qty, 0);
          requests.push({ key, orderId, sent, lines });
          if (requests.length === 1) throw new TypeError("lost response");
          const hosted = "https://checkout.example.test/demo";
          return Response.json(
            provider === "stripe"
              ? { id: id(), amount_total: sent, currency: currency.toLowerCase(), url: hosted }
              : { id: id(), amount: sent, currency, checkout: { url: hosted } },
          );
        };
        await assert.rejects(submit(), (e) => e.code === "payment_pending");
        assert.equal(requests.length, 1);
        const { orderId, key, sent } = requests[0];
        const [saved] =
          await sql`select subtotal_in_cents as sub, tax_in_cents as tax, shipping_in_cents as ship,
          total_in_cents as total,currency,status,idempotency_key as family from orders where id=${orderId}`;
        assert.deepEqual(
          [saved.sub, saved.tax, saved.ship, saved.total, saved.currency, saved.status],
          [subtotal, tax, shipping, subtotal + tax + shipping, currency, "pending_payment"],
        );
        assert.equal((await cart.getCart(cartId)).itemCount, 3);
        assert.equal(key, "checkout_" + orderId);
        const [custom] =
          await sql`select unit_price_in_cents as unit, quantity, options_snapshot as options from order_items where order_id=${orderId} and variant_id=${variantId}`;
        assert.deepEqual([custom.unit, custom.quantity, custom.options[0].priceDeltaInCents], [4950, 2, 500]);
        const result = await submit().catch((e) => ({ paymentStatus: e.code }));
        assert.equal(requests.length, 2);
        assert.deepEqual(requests[0], requests[1]);
        const family = await sql`select id from orders where idempotency_key like ${saved.family + "%"}`;
        assert.equal(family.length, 1);
        const [held] =
          await sql`select sum(reserved_stock)::int as count from inventory_levels where variant_id in (${variantId},${extra.variantId})`;
        assert.equal(held.count, 3);
        const paid =
          await sql`select amount_in_cents as amount,currency from payments where order_id=${orderId}`;
        const left = (await cart.getCart(cartId)).itemCount;
        const matched =
          sent === saved.total &&
          paid.length === 1 &&
          paid[0].amount === saved.total &&
          paid[0].currency === currency;
        check(
          "R-01",
          {
            provider,
            currency,
            subtotal,
            tax,
            shipping,
            saved: saved.total,
            sentBoth: sent,
            sameKey: true,
            oneOrder: true,
            held: held.count,
            outcome: result.paymentStatus,
            paymentRows: paid.length,
            recorded: paid[0]?.amount,
            remaining: left,
          },
          matched,
        );
      }
    }
    console.log("Completed 12 two-request fixtures. Nonzero means at least one invariant failed.");
  } finally {
    global.fetch = original;
    delete global.conn;
    await fixture.close();
    console.log("Closed only the migrated test database.");
  }
}
run().catch((e) => {
  console.error(
    "Harness failed:",
    e.name,
    String(e.stack)
      .split("\n")
      .find((s) => s.includes("post-reservation.cjs")),
  );
  process.exitCode = 2;
});
END-post-reservation.cjs
HIGH-06: current checkout and remaining cart entry points. No outbound credentials.
HIGH-06 POST retired {"status":200,"units":1} FAIL
HIGH-06 POST checkout {"inactiveAtAdd":true,"status":409,"code":"variant_inactive","units":1,"available":4,"reserved":0,"orders":0,"payments":0} PASS
HIGH-06 PATCH increase after retirement {"status":200,"units":2} FAIL
HIGH-06 POST checkout {"inactiveAtAdd":false,"status":409,"code":"variant_inactive","units":2,"available":4,"reserved":0,"orders":0,"payments":0} PASS
HIGH-06 merge {"moved":2,"guestRemaining":"deleted"} FAIL
R-01: serialized line totals on initial submit and retry. First response lost. Second is a synthetic echo, not a charge.
R-01 {"provider":"stripe","currency":"USD","subtotal":9999,"tax":1600,"shipping":500,"saved":12099,"sentBoth":9999,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":9999,"remaining":0} FAIL
R-01 {"provider":"stripe","currency":"USD","subtotal":10000,"tax":1600,"shipping":0,"saved":11600,"sentBoth":10000,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":10000,"remaining":0} FAIL
R-01 {"provider":"stripe","currency":"USD","subtotal":10001,"tax":1600,"shipping":0,"saved":11601,"sentBoth":10001,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":10001,"remaining":0} FAIL
R-01 {"provider":"stripe","currency":"USD","subtotal":10004,"tax":1601,"shipping":0,"saved":11605,"sentBoth":10004,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":10004,"remaining":0} FAIL
R-01 {"provider":"stripe","currency":"MXN","subtotal":9999,"tax":1600,"shipping":500,"saved":12099,"sentBoth":9999,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":9999,"remaining":0} FAIL
R-01 {"provider":"stripe","currency":"MXN","subtotal":10000,"tax":1600,"shipping":0,"saved":11600,"sentBoth":10000,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":10000,"remaining":0} FAIL
R-01 {"provider":"stripe","currency":"MXN","subtotal":10001,"tax":1600,"shipping":0,"saved":11601,"sentBoth":10001,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":10001,"remaining":0} FAIL
R-01 {"provider":"stripe","currency":"MXN","subtotal":10004,"tax":1601,"shipping":0,"saved":11605,"sentBoth":10004,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":10004,"remaining":0} FAIL
R-01 {"provider":"conekta","currency":"MXN","subtotal":9999,"tax":1600,"shipping":500,"saved":12099,"sentBoth":9999,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":9999,"remaining":0} FAIL
R-01 {"provider":"conekta","currency":"MXN","subtotal":10000,"tax":1600,"shipping":0,"saved":11600,"sentBoth":10000,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":10000,"remaining":0} FAIL
R-01 {"provider":"conekta","currency":"MXN","subtotal":10001,"tax":1600,"shipping":0,"saved":11601,"sentBoth":10001,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":10001,"remaining":0} FAIL
R-01 {"provider":"conekta","currency":"MXN","subtotal":10004,"tax":1601,"shipping":0,"saved":11605,"sentBoth":10004,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":10004,"remaining":0} FAIL
Completed 12 two-request fixtures. Nonzero means at least one invariant failed.
Closed only the migrated test database.
```
