# command: git write-tree && git rev-parse HEAD origin/main && node -v && npm -v && cat "$PRECHECK" && set -eo pipefail; npm run verify 2>&1 | tee "$VERIFY_TRANSCRIPT" && set -e; cmp reports/FINAL_RELEASE_REPORT.md reports/latest.md; sha256sum reports/FINAL_RELEASE_REPORT.md reports/latest.md; cat reports/FINAL_RELEASE_REPORT.md && node "$CHECK_HEALTH"
# revision: 7c55faa (+102 dirty)
# runner: sandbox
# date: 2026-12-14T00:45:28.321Z
# exit: 1

# GH-341 — VERIFICATION

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git write-tree && git rev-parse HEAD origin/main && node -v && npm -v && cat "$PRECHECK"`
- **date**: 2026-12-14T00:45:28.321Z
- **exit**: 0

```text
0f66f5ed9d1bdd65b0c7332cd4080f3d199857dc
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
- **date**: 2026-12-14T00:46:03.950Z
- **exit**: 1

```text

> commerce-starter@0.1.0 verify
> bash scripts/verify.sh

Commerce Starter verification — 2026-12-14 00:45:28 UTC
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

 ✓ tests/unit/iss-156-access-inventory.test.ts (5 tests) 1267ms
   ✓ ISS-156 protected-table access inventory > classifies each direct protected-table query site by access class  1238ms
 ✓ tests/unit/other-boundary-security.test.ts (4 tests) 759ms
   ✓ unexpected error boundaries > does not disclose a worker exception  719ms
stderr | tests/unit/storefront-smoke.test.ts > #275 deploy/rollback smoke decisions > checks the returned marker es-MX:never before promotion and persists the verified candidate
[release:vercel] autoAssignCustomDomains is enabled; verify Vercel production-branch auto-deploy behavior before the next production push. This workflow does not change the project setting.

 ✓ tests/unit/storefront-smoke.test.ts (66 tests) 671ms
 ✓ tests/unit/locale-profiles.test.ts (25 tests) 357ms
 ✓ tests/unit/verify.test.ts (16 tests) 438ms
 ✓ tests/unit/design-tokens.test.ts (276 tests) 269ms
 ✓ tests/unit/deliverable-download-boundaries.test.ts (4 tests) 207ms
 ✓ tests/unit/register-role-guard.test.ts (9 tests) 148ms
 ✓ tests/unit/email.test.ts (9 tests) 130ms
 ✓ tests/unit/settings-audit.test.ts (9 tests) 109ms
stderr | tests/unit/admin-list-pagination.test.tsx > admin list routes execute SQL windows (real Drizzle query builder) > sessions requests 25 rows + lookahead, with offset and deterministic order
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/unit/admin-list-pagination.test.tsx (48 tests) 97ms
 ✓ tests/unit/email-scope-guards.test.ts (6 tests) 77ms
 ✓ tests/unit/surfaces/admin-contract.test.tsx (65 tests) 77ms
 ✓ tests/unit/pdp-split.test.tsx (11 tests) 38ms
 ✓ tests/unit/ready-db-probe.test.ts (7 tests) 49ms
 ✓ tests/unit/i18n.test.ts (4 tests) 54ms
 ✓ tests/unit/components/form-controls.test.tsx (52 tests) 24ms
 ✓ tests/unit/iss-202-form-rendering.test.tsx (8 tests) 34ms
 ✓ tests/unit/role-source-static.test.ts (6 tests) 50ms
 ✓ tests/unit/surfaces/palette-gate.test.ts (18 tests) 37ms
 ✓ tests/unit/catalog-import-parser.test.ts (14 tests) 48ms
 ✓ tests/unit/component-catalog.test.ts (9 tests) 38ms
 ✓ tests/unit/legal-compliance.test.tsx (30 tests) 39ms
 ✓ tests/unit/storefront-facts.test.tsx (9 tests) 40ms
 ❯ tests/unit/settings-registry.test.ts (16 tests | 1 failed) 46ms
   ✓ settings registry (ISS-182) > assigns every setting exactly one home 2ms
   ✓ settings registry (ISS-182) > gives every setting a unique key 0ms
   ✓ settings registry (ISS-182) > gives every setting a unique environment variable 0ms
   ✓ settings registry (ISS-182) > never marks an admin setting as sensitive without a schema 0ms
   ✓ settings registry (ISS-182) > gives every renderable setting copy keys and no other setting any 1ms
   ✓ settings registry (ISS-182) > keeps the generated-deliverables module default-off 0ms
   ✓ settings registry (ISS-182) > only classifies credentials as secrets 0ms
   ✓ settings registry (ISS-182) > declares every admin-setting env default in at least one template 1ms
   × settings registry (ISS-182) > routes LLM configuration through the settings layer, not direct env reads 13ms
     → expected 'import { and, eq, sql } from "drizzle…' to contain 'getEffectiveLlmBudgetConfig'
   ✓ settings registry (ISS-182) > keeps local-provider detection in one module 1ms
   ✓ settings registry (ISS-182) > does not read the generated-deliverables flag from the environment at runtime 13ms
   ✓ settings registry (ISS-182) > resolves every copy key in both locales 5ms
   ✓ settings registry (ISS-182) > does not promise cost-alert email delivery it cannot perform 2ms
   ✓ settings registry (ISS-182) > keeps the exhaustive copy map in step with the registry 0ms
   ✓ settings registry (ISS-182) > provides a translation for every key the copy map asks for 7ms
   ✓ settings registry (ISS-182) > refuses to resolve copy for a definition with no copy keys 1ms
 ✓ tests/unit/storefront-slot-usage.test.ts (14 tests) 24ms
 ✓ tests/unit/newsletter-welcome-fail-closed.test.ts (4 tests) 72ms
 ✓ tests/unit/push-env.test.ts (42 tests) 16ms
 ✓ tests/unit/payments-outbound.test.ts (43 tests) 16ms
 ✓ tests/unit/platform-status.test.ts (11 tests) 24ms
 ✓ tests/unit/empty-states/states.test.tsx (40 tests) 27ms
 ✓ tests/unit/deploy-vercel.test.ts (34 tests) 15ms
 ✓ tests/unit/evidence-hygiene.test.ts (11 tests) 5ms
 ✓ tests/unit/ready-llm-config.test.ts (5 tests) 21ms
 ✓ tests/unit/components/display.test.tsx (43 tests) 20ms
 ✓ tests/unit/availability-time.test.ts (15 tests) 17ms
 ✓ tests/unit/compliance-readiness.test.ts (25 tests) 16ms
stderr | tests/unit/components/button.test.tsx > Button > forwards rest props and refs to the native button
A button can only specify a formAction along with type="submit" or no type.

 ✓ tests/unit/components/button.test.tsx (33 tests) 14ms
 ✓ tests/unit/compliance-rendering.test.tsx (5 tests) 12ms
 ✓ tests/unit/product-create-page.test.ts (6 tests) 12ms
 ✓ tests/unit/release-audit-checks.test.ts (41 tests) 15ms
 ✓ tests/unit/components/atom-contract.test.ts (16 tests) 14ms
 ✓ tests/unit/contact-newsletter-actions.test.ts (5 tests) 9ms
{"level":"warn","time":"2026-12-14T00:45:59.971Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"LLM endpoint returned HTTP 500"}
{"level":"warn","time":"2026-12-14T00:45:59.973Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"ollama","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-14T00:45:59.974Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider not configured"}
{"level":"warn","time":"2026-12-14T00:45:59.975Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider refused: cleartext_credential"}
{"level":"warn","time":"2026-12-14T00:45:59.976Z","scope":"ai.openai","msg":"LLM fallback to deterministic adapter","provider":"openai","model":"gpt-4o-mini","reason":"provider request or response failed"}
 ✓ tests/unit/ai-deliverables-adapter-costs.test.ts (9 tests) 15ms
 ✓ tests/unit/product-create-action.test.ts (19 tests) 12ms
 ✓ tests/unit/empty-states/image-upload.test.ts (33 tests) 10ms
 ✓ tests/unit/booking-action-error-security.test.ts (1 test) 9ms
 ✓ tests/unit/compliance-registry.test.ts (14 tests) 8ms
 ✓ tests/unit/ai-deliverables-handler.test.ts (4 tests) 8ms
 ✓ tests/unit/storage-presign.test.ts (3 tests) 10ms
 ✓ tests/unit/deploy-iss159.test.ts (22 tests) 8ms
 ✓ tests/unit/backup-security.test.ts (5 tests) 9ms
 ✓ tests/unit/pg-error-unwrap.test.ts (7 tests) 5ms
 ✓ tests/unit/csp-middleware.test.ts (9 tests) 11ms
 ✓ tests/unit/deploy-preflight.test.ts (18 tests) 3ms
 ✓ tests/unit/legal-review.test.tsx (9 tests) 10ms
 ✓ tests/unit/components/structure.test.tsx (19 tests) 9ms
 ✓ tests/unit/zod4-compat.test.ts (5 tests) 6ms
 ✓ tests/unit/local-provider.test.ts (53 tests) 4ms
 ✓ tests/unit/surfaces/admin-nav.test.tsx (7 tests) 9ms
 ✓ tests/unit/email-sender.test.ts (29 tests) 7ms
 ✓ tests/unit/commerce-screen-defaults.test.tsx (19 tests) 8ms
 ✓ tests/unit/upgrade-cache-invalidation.test.ts (10 tests) 8ms
 ✓ tests/unit/openapi-spec.test.ts (17 tests) 7ms
 ✓ tests/unit/checkout-country.test.ts (30 tests) 7ms
 ✓ tests/unit/ai-deliverables.test.ts (3 tests) 8ms
 ✓ tests/unit/headless-cors.test.ts (9 tests) 8ms
 ✓ tests/unit/theme-activation.test.ts (9 tests) 7ms
 ✓ tests/unit/no-pii-logs.test.ts (7 tests) 6ms
 ✓ tests/unit/catalog-browse-filters.test.ts (23 tests) 6ms
 ✓ tests/unit/unsubscribe-token.test.ts (19 tests) 5ms
 ✓ tests/unit/compliance-source-static.test.ts (9 tests) 5ms
 ✓ tests/unit/rls-migration-safety.test.ts (8 tests) 6ms
 ✓ tests/unit/order-proof.test.ts (12 tests) 4ms
 ✓ tests/unit/email-provider.test.ts (22 tests) 6ms
 ✓ tests/unit/seo.test.ts (20 tests) 6ms
 ✓ tests/unit/llm-config.test.ts (22 tests) 13ms
 ✓ tests/unit/marketing-prompts.test.ts (10 tests) 6ms
 ✓ tests/unit/logger.test.ts (3 tests) 5ms
 ✓ tests/unit/theming.test.ts (4 tests) 6ms
 ✓ tests/unit/ai-deliverables-cost-controls.test.ts (23 tests) 5ms
 ✓ tests/unit/product-customizations.test.ts (10 tests) 3ms
 ✓ tests/unit/components/cn.test.ts (8 tests) 7ms
 ✓ tests/unit/categories.test.ts (10 tests) 5ms
 ✓ tests/unit/rejection-limiter.test.ts (3 tests) 3ms
 ✓ tests/unit/newsletter-csv.test.ts (9 tests) 4ms
 ✓ tests/unit/incident-drill.test.ts (14 tests) 4ms
 ✓ tests/unit/store-currency.test.ts (4 tests) 2ms
 ✓ tests/unit/settings-values.test.ts (13 tests) 3ms
 ✓ tests/unit/design-system-gate.test.ts (6 tests) 2ms
 ✓ tests/unit/catalog-import-object-key.test.ts (5 tests) 5ms
 ✓ tests/unit/payments.test.ts (11 tests) 3ms
 ✓ tests/unit/email-transport.test.ts (10 tests) 3ms
 ✓ tests/unit/bucket-cors.test.ts (10 tests) 3ms
 ✓ tests/unit/session-token.test.ts (10 tests) 3ms
 ✓ tests/unit/email-templates.test.ts (12 tests) 4ms
 ✓ tests/unit/smoke.test.ts (21 tests) 4ms
 ✓ tests/unit/migration-safety.test.ts (15 tests) 3ms
 ✓ tests/unit/rate-limit-buckets.test.ts (11 tests) 3ms
 ✓ tests/unit/cart-quantity-action.test.ts (6 tests) 5ms
 ✓ tests/unit/contact-inbox.test.ts (11 tests) 3ms
 ✓ tests/unit/env-template-docs.test.ts (12 tests) 3ms
 ✓ tests/unit/deploy-contract-evidence.test.ts (7 tests) 2ms
 ✓ tests/unit/api-error-security.test.ts (6 tests) 2ms
 ✓ tests/unit/csp.test.ts (8 tests) 2ms
 ✓ tests/unit/deploy-rollback-policy.test.ts (12 tests) 2ms
 ✓ tests/unit/privacy-export.test.ts (4 tests) 3ms
 ✓ tests/unit/availability-windows.test.ts (10 tests) 2ms
 ✓ tests/unit/db-urls.test.ts (11 tests) 2ms
 ✓ tests/unit/totp.test.ts (4 tests) 2ms
 ✓ tests/unit/contact-reconcile-args.test.ts (8 tests) 2ms
 ✓ tests/unit/i18n-scanner.test.ts (6 tests) 2ms
 ✓ tests/unit/migrate-contract-guard.test.ts (3 tests) 3ms
 ✓ tests/unit/worker-route.test.ts (3 tests) 2ms
 ✓ tests/unit/theme-pack.test.ts (3 tests) 3ms
 ✓ tests/unit/cart-storage.test.ts (4 tests) 2ms
 ✓ tests/unit/production-guard.test.ts (7 tests) 2ms
 ✓ tests/unit/session-list-query.test.ts (3 tests) 2ms
 ✓ tests/unit/order-authorization.test.ts (14 tests) 2ms
 ✓ tests/unit/pricing.test.ts (7 tests) 2ms
 ✓ tests/unit/screen-props.test.ts (4 tests) 1ms
 ✓ tests/unit/privacy-business-days.test.ts (5 tests) 1ms
 ✓ tests/unit/deploy-ci-assert.test.ts (6 tests) 1ms
 ✓ tests/unit/owner-claim.test.ts (6 tests) 1ms
 ✓ tests/unit/order-proof-env-guard.test.ts (6 tests) 2ms
 ✓ tests/unit/checkout-navigation.test.ts (7 tests) 1ms
 ✓ tests/unit/release-verification-bound.test.ts (6 tests) 1ms
 ✓ tests/unit/privacy-response-templates.test.ts (3 tests) 1ms
 ✓ tests/unit/setup-wizard.test.ts (7 tests) 1ms
 ✓ tests/unit/catalog-import-token.test.ts (3 tests) 1ms
 ✓ tests/unit/csp-report.test.ts (4 tests) 1ms
 ✓ tests/unit/direct-database-url.test.ts (4 tests) 1ms
 ✓ tests/unit/permissions.test.ts (5 tests) 1ms
 ✓ tests/unit/owner-governance.test.ts (7 tests) 1ms
 ✓ tests/unit/e2e-db-target.test.ts (6 tests) 1ms
 ✓ tests/unit/session-revocation-form.test.tsx (1 test) 1ms
 ✓ tests/unit/db-client-options.test.ts (6 tests) 1ms
 ✓ tests/unit/contact-delivery-freeze.test.ts (5 tests) 1ms
 ✓ tests/unit/migration-phase.test.ts (5 tests) 1ms
 ✓ tests/unit/checkout-identity-source.test.ts (6 tests) 1ms
 ✓ tests/unit/store-policy.test.ts (6 tests) 1ms
 ✓ tests/unit/privacy-deletion.test.ts (5 tests) 1ms
 ✓ tests/unit/db-url-usage.test.ts (10 tests) 1ms
 ✓ tests/unit/status-database-free-path.test.ts (4 tests) 1ms
 ✓ tests/unit/settings-form-labels.test.tsx (5 tests) 1ms
 ✓ tests/unit/jitsi.test.ts (3 tests) 1ms
 ✓ tests/unit/deliverable-authorization.test.ts (4 tests) 1ms
 ✓ tests/unit/booking-slots.test.ts (2 tests) 1ms
 ✓ tests/unit/cart-drawer-logic.test.ts (9 tests) 1ms
 ✓ tests/unit/legal-metadata.test.ts (2 tests) 1ms
 ✓ tests/unit/deploy-state.test.ts (4 tests) 1ms
 ✓ tests/unit/screen-registry.test.ts (4 tests) 1ms
 ✓ tests/unit/surfaces/setup-nav-badge.test.ts (5 tests) 1ms
 ✓ tests/unit/booking-0021-cutover.test.ts (2 tests) 1ms
 ✓ tests/unit/catalog-variant-currency.test.ts (6 tests) 1ms
 ✓ tests/unit/production-settings.test.ts (4 tests) 1ms
 ✓ tests/unit/booking-migration-phase.test.ts (1 test) 1ms
 ✓ tests/unit/privacy-retention-policy.test.ts (3 tests) 1ms
 ✓ tests/unit/n1-contract-check.test.ts (3 tests) 1ms
 ✓ tests/unit/privacy-requests.test.ts (3 tests) 1ms
 ✓ tests/unit/deploy-evidence.test.ts (4 tests) 1ms
 ✓ tests/unit/booking-state-machine.test.ts (3 tests) 1ms
 ✓ tests/unit/pagination-policy.test.ts (2 tests) 1ms
 ✓ tests/unit/privacy-rectification.test.ts (2 tests) 1ms
 ✓ tests/unit/legal-disclaimer.test.ts (3 tests) 1ms
 ✓ tests/unit/booking-errors.test.ts (3 tests) 1ms
 ✓ tests/unit/postgres-js-url.test.ts (3 tests) 0ms
 ✓ tests/unit/drill-cli.test.ts (2 tests) 0ms
 ✓ tests/unit/booking-preference.test.ts (2 tests) 0ms
 ✓ tests/unit/jobs.test.ts (1 test) 0ms
 ✓ tests/unit/storage.test.ts (1 test) 0ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/settings-registry.test.ts > settings registry (ISS-182) > routes LLM configuration through the settings layer, not direct env reads
AssertionError: expected 'import { and, eq, sql } from "drizzle…' to contain 'getEffectiveLlmBudgetConfig'

- Expected
+ Received

- getEffectiveLlmBudgetConfig
+ import { and, eq, sql } from "drizzle-orm";
+ import { db, Database } from "@/infrastructure/db/client";
+ import { adminAuditLog, deliverables, jobs, users } from "@/infrastructure/db/schema";
+ import { storageService, StorageService } from "@/modules/storage/service";
+ import { jobService, JobService } from "@/modules/jobs/service";
+ import { TerminalJobError } from "@/modules/jobs/types";
+ import { AiGeneratorAdapter } from "./adapters/interface";
+ import { DeterministicAiGeneratorAdapter } from "./adapters/deterministic";
+ import { OpenAiStructuredGeneratorAdapter } from "./adapters/openai";
+ import { getGenerationRuntime } from "@/modules/settings/runtime";
+ import { resolveModulePolicy } from "@/modules/settings/policy";
+ import { composeDeliverablePrompts } from "./prompts";
+ import { renderDeliverableToPdfBuffer } from "./renderer";
+ import { AiDeliverableJobPayload, AiDeliverableJobPayloadSchema, DeliverableInput } from "./types";
+ import {
+   CUSTOMER_NOTES_MAX_LENGTH,
+   LlmBudgetConfig,
+   assessCustomerNotes,
+   budgetUsagePercent,
+   computeCostUsd,
+   describeGenerator,
+   estimateRequestTokens,
+   evaluateBudget,
+   isCostAlertDue,
+   isFallbackDeliverable,
+ } from "./cost-controls";
+ import { createLogger } from "@/infrastructure/logging/logger";
+
+ const logger = createLogger("ai.deliverables");
+
+ /**
+  * Status recorded on the job when a generation is refused for cost reasons.
+  * It is a terminal failure (`failJob` marks the job failed once attempts run
+  * out) with an unambiguous reason, so the admin view can separate "budget" from
+  * "provider broke".
+  */
+ export const SKIPPED_BUDGET_ERROR = "skipped_budget";
+
+ export interface AiDeliverablesServiceConfig {
+   db?: Database;
+   storageService?: StorageService;
+   jobService?: JobService;
+   aiAdapter?: AiGeneratorAdapter;
+   /** Overrides for tests; defaults to the `LLM_*` environment contract. */
+   budgetConfig?: LlmBudgetConfig;
+ }
+
+ export interface GenerationJobResult {
+   deliverableId: string | null;
+   storagePath: string | null;
+   skipped: boolean;
+   skipReason?: string;
+ }
+
+ export interface LlmSpendWindow {
+   tokens: number;
+   costUsd: number;
+   generations: number;
+ }
+
+ export interface LlmSpendSummary {
+   today: LlmSpendWindow;
+   last7Days: LlmSpendWindow;
+   last30Days: LlmSpendWindow;
+   topSpenders: Array<{
+     userId: string | null;
+     email: string | null;
+     tokens: number;
+     costUsd: number;
+   }>;
+   budget: LlmBudgetConfig;
+   dailyUsagePercent: number | null;
+   alertDue: boolean;
+ }
+
+ interface DeliverableMetadata {
+   generator?: string;
+   model?: string;
+   tokens?: { promptTokens?: number; completionTokens?: number; totalTokens?: number };
+   costUsd?: number;
+   fallback?: boolean;
+   fallbackReason?: string;
+   skipped?: boolean;
+   skipReason?: string;
+   [key: string]: unknown;
+ }
+
+ const QUEUE = "deliverables";
+ const JOB_NAME = "ai_deliverable_generate";
+
+ export class AiDeliverablesService {
+   private readonly db: Database;
+   private readonly storage: StorageService;
+   private readonly jobs: JobService;
+   /** Explicit overrides for tests. `null`/absent means "resolve per call". */
+   private readonly adapterOverride?: AiGeneratorAdapter;
+   private readonly budgetOverride?: LlmBudgetConfig;
+
+   constructor(config: AiDeliverablesServiceConfig = {}) {
+     this.db = config.db || db;
+     this.storage = config.storageService || storageService;
+     this.jobs = config.jobService || jobService;
+     this.budgetOverride = config.budgetConfig;
+     this.adapterOverride = config.aiAdapter;
+   }
+
+   /**
+    * ISS-182: configuration is resolved per call, not at construction.
+    *
+    * The singleton is created once per warm serverless instance, so resolving in
+    * the constructor would freeze a budget that an administrator just changed —
+    * the exact redeploy-to-change-a-policy trap this work removes. Resolution
+    * uses a single fresh settings read, independent of any editor refresh.
+    * Tests keep their explicit `budgetConfig`/`aiAdapter` overrides.
+    */
+   private async resolveRuntime() {
+     const runtime = await getGenerationRuntime(this.db);
+     const budget = this.budgetOverride ?? runtime.budget;
+     const { config } = runtime;
+     // ISS-229 follow-up: the same resolved config decides whether generation may run
+     // *and* configures the adapter. Passing only the token cap left the adapter reading
+     // the ambient environment, so an admin-configured provider (base URL or key supplied
+     // in settings, not in env) was reported as enabled and then refused the call.
+     const adapter =
+       this.adapterOverride ??
+       (config.isConfigured
+         ? new OpenAiStructuredGeneratorAdapter({
+             maxCompletionTokens: budget.maxCompletionTokens,
+             resolvedConfig: config,
+           })
+         : new DeterministicAiGeneratorAdapter());
+     return { budget, adapter, policy: await resolveModulePolicy(runtime) };
+   }
+
+   /**
+    * Enqueues an asynchronous background job to generate an AI deliverable for an order.
+    *
+    * ISS-157 hard caps: one deliverable per order (idempotent), the per-order token
+    * cap and the customer rate limit are all enforced before a row is written, so a
+    * repeated payment webhook cannot multiply spend.
+    */
+   async enqueueGenerationJob(
+     payload: AiDeliverableJobPayload,
+     options: { skipCustomerRateLimit?: boolean } = {},
+   ): Promise<string> {
+     const validated = AiDeliverableJobPayloadSchema.parse(payload);
+     const { budget, policy } = await this.resolveRuntime();
+
+     // 0. Enforce the current module switch before creating any work.
+     if (!policy.enabled) {
+       throw new Error(
+         `module_disabled: generated deliverables are ${policy.reason === "missing_provider_key" ? "enabled but the provider key is missing" : "disabled in admin settings"}`,
+       );
+     }
+
+     // 1. Idempotency: an order that already has (or is generating) a deliverable
+     //    never gets a second one.
+     const existing = await this.db
+       .select({ id: deliverables.id, metadata: deliverables.metadata })
+       .from(deliverables)
+       .where(eq(deliverables.orderId, validated.orderId));
+
+     if (existing.length > 0) {
+       return `existing:${existing[0]!.id}`;
+     }
+
+     // 2. Per-order token cap: the order's attributed generation already consumed
+     //    its allowance.
+     const orderTokens = await this.getOrderTokensUsed(validated.orderId, undefined, budget);
+     if (orderTokens.pendingOrDone >= budget.maxTokensPerOrder) {
+       throw new Error(
+         `order_budget_exceeded: order ${validated.orderNumber} already used ${orderTokens.pendingOrDone} of ${budget.maxTokensPerOrder} tokens`,
+       );
+     }
+
+     // 3. Customer rate limit (3 generations/hour), unless the caller is an
+     //    operator-driven retry.
+     if (!options.skipCustomerRateLimit && validated.userId) {
+       const recent = await this.countRecentGenerations(validated.userId, 60 * 60 * 1000);
+       if (recent >= 3) {
+         throw new Error("rate_limited: at most 3 deliverable generations per customer per hour");
+       }
+     }
+
+     const job = await this.jobs.enqueue(QUEUE, JOB_NAME, validated);
+     return job.id;
+   }
+
+   /**
+    * Processes a background AI deliverable generation job.
+    * Generates structured content, renders PDF, uploads to S3/MinIO,
+    * and creates the deliverable record linked to the order.
+    *
+    * ISS-157: a generation that would exceed the per-order or daily token budget
+    * never calls the provider; it is recorded as `skipped_budget` and the job
+    * fails with that reason.
+    */
+   async processGenerationJob(
+     rawPayload: Record<string, unknown>,
+     options: { jobId?: string } = {},
+   ): Promise<GenerationJobResult> {
+     const payload = AiDeliverableJobPayloadSchema.parse(rawPayload);
+     const { budget, adapter, policy } = await this.resolveRuntime();
+
+     // 0. Module gate (ISS-182): a job enqueued while the module was on must not
+     //    generate after an operator switched it off.
+     if (!policy.enabled) {
+       await this.recordSkippedBudget(payload, "module_disabled", { reason: policy.reason });
+       throw new Error(`${SKIPPED_BUDGET_ERROR}: module_disabled (${policy.reason})`);
+     }
+
+     // 1. Customer notes: length-cap + injection inspection. A suspected note is
+     //    dropped, audited and never reaches the prompt.
+     const notes = assessCustomerNotes(payload.customPromptNotes);
+     if (notes.suspected) {
+       await this.recordAudit({
+         action: "prompt_injection_suspected",
+         entityType: "order",
+         entityId: payload.orderId,
+         actorUserId: payload.userId ?? null,
+         after: {
+           orderNumber: payload.orderNumber,
+           matchedMarker: notes.matchedMarker,
+           notesLength: (payload.customPromptNotes ?? "").length,
+           maxLength: CUSTOMER_NOTES_MAX_LENGTH,
+         },
+       });
+     }
+
+     const input: DeliverableInput = {
+       customerName: payload.customerName,
+       orderNumber: payload.orderNumber,
+       productTitle: payload.productTitle,
+       productSku: payload.productSku,
+       targetLanguage: payload.targetLanguage,
+       customPromptNotes: notes.text ?? undefined,
+     };
+
+     const { systemPrompt, userPrompt } = composeDeliverablePrompts(input);
+
+     // 2. Budget pre-flight: refuse before the provider is contacted.
+     const [orderUsage, dailyUsage] = await Promise.all([
+       // The job being processed reserves the per-order cap itself; exclude it.
+       this.getOrderTokensUsed(payload.orderId, options.jobId, budget),
+       this.getDailyTokensUsed(),
+     ]);
+     const requestTokens = estimateRequestTokens(systemPrompt, userPrompt, budget);
+     const decision = evaluateBudget({
+       config: budget,
+       orderTokensUsed: orderUsage.pendingOrDone,
+       dailyTokensUsed: dailyUsage,
+       requestTokens,
+     });
+
+     if (!decision.allowed) {
+       await this.recordSkippedBudget(payload, decision.reason, {
+         limit: decision.limit,
+         used: decision.used,
+         requested: decision.requested,
+         dailyTokensUsed: dailyUsage,
+       });
+       throw new Error(
+         `${SKIPPED_BUDGET_ERROR}: ${decision.reason} (used ${decision.used} + requested ${decision.requested} > limit ${decision.limit})`,
+       );
+     }
+
+     // 3. Generate structured deliverable content
+     const response = await adapter.generateStructured({
+       input,
+       systemPrompt,
+       userPrompt,
+     });
+
+     // 4. Render PDF document
+     const pdfBuffer = renderDeliverableToPdfBuffer(response.content);
+     const storagePath = `deliverables/${payload.orderNumber}/deliverable-${Date.now()}.pdf`;
+
+     // 5. Upload to Object Storage
+     await this.storage.uploadFile({
+       key: storagePath,
+       buffer: pdfBuffer,
+       contentType: "application/pdf",
+     });
+
+     // 6. Cost attribution (ISS-157): tokens are converted to USD per model.
+     const costUsd = computeCostUsd(response.model, response.tokensUsed);
+     const generator = describeGenerator(response.provider, response.model, response.fallbackReason);
+     const metadata: DeliverableMetadata = {
+       generator: generator.generator,
+       model: generator.model,
+       tokens: response.tokensUsed,
+       costUsd,
+       durationMs: response.durationMs,
+       generatedAt: response.content.generatedAt,
+       ...(generator.fallback ? { fallback: true, fallbackReason: generator.fallbackReason } : {}),
+       ...(notes.truncated ? { customerNotesTruncated: true } : {}),
+       ...(notes.suspected ? { promptInjectionSuspected: true } : {}),
+     };
+
+     // ISS-163: a deletion may have deactivated the account while the model was
+     // generating. Do not publish a new file or row for a deleted subject; the
+     // uploaded object is removed and the job terminates without a retry.
+     if (payload.userId) {
+       const [buyer] = await this.db
+         .select({ isActive: users.isActive })
+         .from(users)
+         .where(eq(users.id, payload.userId))
+         .limit(1);
+       if (!buyer?.isActive) {
+         await this.storage.deleteFile(storagePath);
+         throw new TerminalJobError("account_inactive");
+       }
+     }
+
+     // 7. Persist deliverable record in Database
+     const [record] = await this.db
+       .insert(deliverables)
+       .values({
+         orderId: payload.orderId,
+         userId: payload.userId || null,
+         title: response.content.documentTitle,
+         storagePath,
+         contentType: "application/pdf",
+         fileSize: pdfBuffer.byteLength,
+         metadata,
+       })
+       .returning();
+
+     if (!record) {
+       throw new Error("Failed to insert deliverable record");
+     }
+
+     // 8. Spending alert: one audit row per UTC day when the threshold is crossed.
+     const usedAfter = dailyUsage + response.tokensUsed.totalTokens;
+     if (isCostAlertDue(usedAfter, budget)) {
+       await this.recordDailyCostAlertOnce(usedAfter, budget);
+     }
+
+     return {
+       deliverableId: record.id,
+       storagePath: record.storagePath,
+       skipped: false,
+     };
+   }
+
+   /**
+    * Records a `skipped_budget` deliverable so the admin cost view shows the
+    * refusal even though no file exists. Storage path is a sentinel; the row is
+    * excluded from customer download lists by `skipped: true`.
+    */
+   private async recordSkippedBudget(
+     payload: AiDeliverableJobPayload,
+     reason: string,
+     detail: Record<string, unknown>,
+   ): Promise<void> {
+     logger.warn("Generation skipped for budget", {
+       orderNumber: payload.orderNumber,
+       reason,
+       ...detail,
+     });
+
+     try {
+       await this.db.insert(deliverables).values({
+         orderId: payload.orderId,
+         userId: payload.userId || null,
+         title: `Skipped (${reason})`,
+         storagePath: `skipped/${payload.orderNumber}/${reason}`,
+         contentType: "application/pdf",
+         fileSize: 0,
+         metadata: {
+           generator: "none",
+           model: "none",
+           tokens: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
+           costUsd: 0,
+           skipped: true,
+           skipReason: reason,
+           ...detail,
+         } satisfies DeliverableMetadata,
+       });
+     } catch {
+       // The job must still fail with the budget reason; do not mask it.
+       logger.warn("Could not record skipped-budget row", {
+         orderNumber: payload.orderNumber,
+         reason: "operation failed",
+       });
+     }
+   }
+
+   private async recordAudit(row: {
+     action: string;
+     entityType: string;
+     entityId: string;
+     actorUserId: string | null;
+     after: Record<string, unknown>;
+   }): Promise<void> {
+     try {
+       await this.db.insert(adminAuditLog).values({
+         actorUserId: row.actorUserId,
+         action: row.action,
+         entityType: row.entityType,
+         entityId: row.entityId,
+         before: null,
+         after: row.after,
+       });
+     } catch {
+       logger.warn("Audit write failed", {
+         action: row.action,
+         reason: "operation failed",
+       });
+     }
+   }
+
+   /** Emits at most one `llm_cost_alert` audit row per UTC day. */
+   private async recordDailyCostAlertOnce(
+     dailyTokensUsed: number,
+     budget: LlmBudgetConfig,
+   ): Promise<void> {
+     try {
+       const [existing] = await this.db
+         .select({ id: adminAuditLog.id })
+         .from(adminAuditLog)
+         .where(
+           and(
+             eq(adminAuditLog.action, "llm_cost_alert"),
+             sql`${adminAuditLog.createdAt} >= date_trunc('day', now() at time zone 'utc')`,
+           ),
+         )
+         .limit(1);
+
+       if (existing) return;
+
+       await this.recordAudit({
+         action: "llm_cost_alert",
+         entityType: "llm",
+         entityId: "daily",
+         actorUserId: null,
+         after: {
+           dailyTokensUsed,
+           dailyTokenBudget: budget.dailyTokenBudget,
+           alertPct: budget.costAlertPct,
+           usagePercent: budgetUsagePercent(dailyTokensUsed, budget),
+         },
+       });
+
+       // Field names deliberately avoid secret-ish words so the log-hygiene
+       // audit (scripts/check-security-smoke.ts) stays meaningful.
+       const usageToday = dailyTokensUsed;
+       const capToday = budget.dailyTokenBudget;
+       logger.warn("LLM daily cost alert", {
+         usageToday,
+         capToday,
+         alertPct: budget.costAlertPct,
+       });
+     } catch {
+       logger.warn("Cost-alert write failed", {
+         reason: "operation failed",
+       });
+     }
+   }
+
+   /** Tokens attributed to an order: stored deliverables + in-flight jobs. */
+   private async getOrderTokensUsed(
+     orderId: string,
+     excludeJobId: string | undefined,
+     budget: LlmBudgetConfig,
+   ): Promise<{ stored: number; pendingOrDone: number }> {
+     const [storedRow] = await this.db
+       .select({
+         tokens: sql<number>`coalesce(sum(coalesce((${deliverables.metadata}->'tokens'->>'totalTokens')::int, 0)), 0)::int`,
+       })
+       .from(deliverables)
+       .where(eq(deliverables.orderId, orderId));
+
+     const pendingJobs = await this.db
+       .select({ id: jobs.id, attempts: jobs.attempts })
+       .from(jobs)
+       .where(
+         and(
+           eq(jobs.queue, QUEUE),
+           eq(jobs.name, JOB_NAME),
+           sql`${jobs.payload}->>'orderId' = ${orderId}`,
+           sql`${jobs.status} in ('pending', 'processing')`,
+           excludeJobId ? sql`${jobs.id} <> ${excludeJobId}` : sql`true`,
+         ),
+       );
+
+     // A pending job has no measured usage yet: reserve the per-order cap so a
+     // duplicate enqueue cannot double-spend before the first run finishes.
+     const reserved = pendingJobs.length > 0 ? budget.maxTokensPerOrder : 0;
+     const stored = storedRow?.tokens ?? 0;
+     return { stored, pendingOrDone: stored + reserved };
+   }
+
+   /** Total tokens attributed since 00:00 UTC. */
+   private async getDailyTokensUsed(): Promise<number> {
+     const [row] = await this.db
+       .select({
+         tokens: sql<number>`coalesce(sum(coalesce((${deliverables.metadata}->'tokens'->>'totalTokens')::int, 0)), 0)::int`,
+       })
+       .from(deliverables)
+       .where(sql`${deliverables.createdAt} >= date_trunc('day', now() at time zone 'utc')`);
+     return row?.tokens ?? 0;
+   }
+
+   private async countRecentGenerations(userId: string, windowMs: number): Promise<number> {
+     const [row] = await this.db
+       .select({ count: sql<number>`count(*)::int` })
+       .from(deliverables)
+       .where(
+         and(
+           eq(deliverables.userId, userId),
+           sql`${deliverables.createdAt} >= now() - (${Math.floor(windowMs / 1000)} * interval '1 second')`,
+         ),
+       );
+     return row?.count ?? 0;
+   }
+
+   /**
+    * Admin spending view (ISS-157): today/7d/30d tokens + cost, the budget bar and
+    * top spenders. Aggregation happens in SQL over `deliverables.metadata`.
+    */
+   async getLlmSpendSummary(): Promise<LlmSpendSummary> {
+     const { budget } = await this.resolveRuntime();
+     const tokensExpr = sql<number>`coalesce(sum(coalesce((${deliverables.metadata}->'tokens'->>'totalTokens')::int, 0)), 0)::int`;
+     const costExpr = sql<number>`coalesce(sum(coalesce((${deliverables.metadata}->>'costUsd')::numeric, 0)), 0)::float8`;
+     const countExpr = sql<number>`count(*)::int`;
+
+     const [today, week, month, spenders, dailyTokens] = await Promise.all([
+       this.db
+         .select({ tokens: tokensExpr, costUsd: costExpr, generations: countExpr })
+         .from(deliverables)
+         .where(sql`${deliverables.createdAt} >= date_trunc('day', now() at time zone 'utc')`),
+       this.db
+         .select({ tokens: tokensExpr, costUsd: costExpr, generations: countExpr })
+         .from(deliverables)
+         .where(sql`${deliverables.createdAt} >= now() - interval '7 days'`),
+       this.db
+         .select({ tokens: tokensExpr, costUsd: costExpr, generations: countExpr })
+         .from(deliverables)
+         .where(sql`${deliverables.createdAt} >= now() - interval '30 days'`),
+       this.db
+         .select({
+           userId: deliverables.userId,
+           tokens: tokensExpr,
+           costUsd: costExpr,
+         })
+         .from(deliverables)
+         .where(sql`${deliverables.createdAt} >= now() - interval '30 days'`)
+         .groupBy(deliverables.userId)
+         .orderBy(
+           sql`coalesce(sum(coalesce((${deliverables.metadata}->'tokens'->>'totalTokens')::int, 0)), 0) desc`,
+         )
+         .limit(5),
+       this.getDailyTokensUsed(),
+     ]);
+
+     const toWindow = (row: (typeof today)[number] | undefined): LlmSpendWindow => ({
+       tokens: row?.tokens ?? 0,
+       costUsd: Math.round((row?.costUsd ?? 0) * 1_000_000) / 1_000_000,
+       generations: row?.generations ?? 0,
+     });
+
+     return {
+       today: toWindow(today[0]),
+       last7Days: toWindow(week[0]),
+       last30Days: toWindow(month[0]),
+       topSpenders: spenders.map((row) => ({
+         userId: row.userId,
+         email: null,
+         tokens: row.tokens,
+         costUsd: Math.round(row.costUsd * 1_000_000) / 1_000_000,
+       })),
+       budget,
+       dailyUsagePercent: budgetUsagePercent(dailyTokens, budget),
+       alertDue: isCostAlertDue(dailyTokens, budget),
+     };
+   }
+
+   /**
+    * Retrieves all deliverables for an order with presigned download links.
+    * Budget-skipped rows carry no file and are excluded.
+    */
+   async getOrderDeliverablesWithUrls(orderId: string): Promise<
+     Array<{
+       id: string;
+       title: string;
+       contentType: string;
+       fileSize: number;
+       downloadUrl: string;
+       createdAt: Date;
+       fallback: boolean;
+     }>
+   > {
+     const records = await this.db
+       .select()
+       .from(deliverables)
+       .where(eq(deliverables.orderId, orderId));
+
+     return Promise.all(
+       records
+         .filter((item) => !(item.metadata as DeliverableMetadata)?.skipped)
+         .map(async (item) => {
+           let downloadUrl = "";
+           if (item.storagePath) {
+             downloadUrl = await this.storage.getSignedDownloadUrl(item.storagePath, 3600);
+           }
+           return {
+             id: item.id,
+             title: item.title,
+             contentType: item.contentType,
+             fileSize: item.fileSize,
+             downloadUrl,
+             createdAt: item.createdAt,
+             fallback: isFallbackDeliverable(item.metadata as Record<string, unknown>),
+           };
+         }),
+     );
+   }
+ }
+
+ export const aiDeliverablesService = new AiDeliverablesService();
+

 ❯ tests/unit/settings-registry.test.ts:146:21
    144|       "utf8",
    145|     );
    146|     expect(service).toContain("getEffectiveLlmBudgetConfig");
       |                     ^
    147|     expect(service).toContain("resolveModulePolicy");
    148|     expect(service).not.toContain("this.budget.");

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 170 passed (171)
      Tests  1 failed | 2207 passed (2208)
   Start at  00:45:50
   Duration  13.47s (transform 3.10s, setup 182ms, collect 5.49s, tests 5.89s, environment 4ms, prepare 120ms)

Gate 3: Unit Tests — FAIL (exit 1)
```

### Command 3

- **command**: `set -e; cmp reports/FINAL_RELEASE_REPORT.md reports/latest.md; sha256sum reports/FINAL_RELEASE_REPORT.md reports/latest.md; cat reports/FINAL_RELEASE_REPORT.md`
- **date**: 2026-12-14T00:46:03.960Z
- **exit**: 0

```text
625572f2c9173f506e7ab21d983eedce4809eee3a1d97f4b5e6a21a117aa6c70  reports/FINAL_RELEASE_REPORT.md
625572f2c9173f506e7ab21d983eedce4809eee3a1d97f4b5e6a21a117aa6c70  reports/latest.md
# Milestone Release & Verification Report

Started: 2026-12-14 00:45:28 UTC

Results reflect command exits. See the run log for skipped tests and service coverage.

| Gate | Verification Level | Command | Result |
|---|---|---|---|
| 1. Static Typing | Static | `npm run typecheck` | PASS |
| 2. Code Quality | Static | `npm run lint` | PASS |
| 2b. Component Catalog | Static | `npm run catalog:check` | PASS |
| 2c. Design System | Static | `npm run audit:design-system -- --error` + `npm run theme:check` | PASS |
| 3. Unit Tests | Unit | `npm run test:unit` | FAIL (exit 1) |
```

### Command 4

- **command**: `node "$CHECK_HEALTH"`
- **date**: 2026-12-14T00:46:04.470Z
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
