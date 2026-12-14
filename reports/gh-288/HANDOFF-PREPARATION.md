# #288 local provider-sandbox handoff preparation

Date: 2026-12-14. Branch `arena/3044c27e-com`, base
`8bf141283eda9dccaecbe56e37d13518bf3241fd` (includes merged PR #344).
Tested the working-tree handoff kit on this base; no provider credentials supplied,
read or requested. No provider payment or external webhook delivery was attempted.

## Status

- **Verified:** targeted fixture, redaction, relay, settlement/replay tests, CLI
  smoke checks, static gates and production build.
- **Failed:** full verifier stops at the documented s3rver presigned-policy
  limitation, not a payment acceptance failure. Real-MinIO/hosted CI required.
- **Blocked / unverified:** authorized Stripe/Conekta test-account execution and
  genuine remote webhook compatibility remain for the credential-owning operator.

## Deliverables and boundaries

- [Runbook](../../docs/guides/PAYMENT-SANDBOX-ACCEPTANCE.md): local service/database
  setup, explicit private test environment, 12-case checkout instructions,
  genuine signed webhook delivery + same-event redelivery, safe failure handling.
- [Blank evidence worksheet](../../docs/operations/PAYMENT-SANDBOX-EVIDENCE-TEMPLATE.md):
  NOT RUN by default; expected values do not count as observed results.
- `scripts/payments/acceptance.ts`: guarded fixture preparation and allowlisted,
  repeatable-read/read-only snapshots. Prepares 4 USD + 8 MXN cases in separate
  databases; makes no migration, provider, checkout or destructive cleanup calls.
- `scripts/payments/webhook-relay.mjs`: loopback-only webhook transport for an
  operator's HTTPS tunnel, 1 MiB limit, exact POST path allowlist, byte/signature
  preservation, no payload logging, no validation bypass.
- Updated README, payment domain, integrations registry and baseline record.
  No payment runtime, schema, dependency, UI or deployment configuration changes.

The normal app still owns pricing, provider requests, signature validation,
order/payment persistence and stock reconciliation. The toolkit does not prove
provider mode/acceptance just because a local check succeeds. It explicitly calls
out the existing Conekta HMAC/envelope assumptions as compatibility to be tested,
not assumed or bypassed.

## Baseline and services

- Node 22.22.3 / npm 10.9.8. `npm ci`: exit 0.
- Setup: exit 1, Docker missing. Doctor: exit 1, seven missing-stack/config failures.
  No `.env.local` or credential file created/overwritten.
- Baseline verifier passed static/catalog/design-system/unit stages, then attempted
  integration without a database. Stopped its background process before starting
  the documented sandbox fallback; no baseline integration pass is claimed.
- PostgreSQL 16.16 installed from npm's documented embedded binary package under
  `/tmp/gh288-handoff`; owned instance started on :5433, ready confirmed by startup
  and successful migration/queries. Created fresh `commerce` for the full suite,
  configured explicit USD policy and ran the two standard seeds. No existing or
  foreign database initialized/migrated/reset.
- Dedicated fresh CLI-smoke databases `commerce_payment_acceptance_usd` and `_mxn`
  were migrated then prepared by the new CLI; no normal demo seed in those DBs.
- Mailpit HTTP stub on :8026 and s3rver on :9002 used for the full-suite attempt;
  neither proves real Mailpit SMTP or MinIO semantics.
- New integration tests use the existing owned disposable-database helper;
  each gets real full migrations and is cleaned up only through that helper.
- No tunnel/provider account or UI browser was needed for toolkit tests. Relay
  tests use ephemeral loopback ports and a local HTTP upstream, not a provider.
  The operator runbook reserves app :3000 and relay :3101 for real handoff.

## Commands and observed results

| Command/check                                                                                                       |         Exit | Result                                                                                                     |
| ------------------------------------------------------------------------------------------------------------------- | -----------: | ---------------------------------------------------------------------------------------------------------- |
| `npm run typecheck`                                                                                                 |            0 | Strict check, including scripts/tests                                                                      |
| `npx vitest run tests/unit/payment-acceptance-tooling.test.ts tests/integration/payment-acceptance-tooling.test.ts` |            0 | 19 tests; integration iterates all 12 fixture checkouts                                                    |
| `npx vitest run tests/unit/payment-acceptance-tooling.test.ts tests/unit/payment-webhook-relay.test.ts`             |            0 | 23 tests; relay preserves bytes/signatures, denies unrelated routes/GET/oversize and propagates rejection  |
| `prepare --currency USD --out .cache/payment-acceptance/USD --confirm-disposable`                                   |            0 | 4 cases prepared in owned dedicated USD DB                                                                 |
| `prepare --currency MXN --out .cache/payment-acceptance/MXN --confirm-disposable`                                   |            0 | 8 cases prepared in owned dedicated MXN DB                                                                 |
| `snapshot --stage session` before any checkout                                                                      | 1 (expected) | No order/payment, retained 2 cart lines, 20/20 stock; local checks false, no acceptance claim              |
| Repeat prepare into existing output directory                                                                       | 1 (expected) | Earlier manifest/output not overwritten                                                                    |
| `npm run verify` with explicit local DB, test signing secret and documented mail/S3 stub env                        |            1 | Static gates pass; 2,101 unit tests / 173 files pass; 669/670 integration tests pass / 82 of 83 files pass |
| `npm run build` (separately, since verify stopped before build)                                                     |            0 | Production build succeeds                                                                                  |
| `git diff --check` (excluding verifier-generated report until restoration)                                          |            0 | No whitespace errors in handoff changes                                                                    |

Full verification's only failing test:
`catalog-import-upload.test.ts > rejects oversized or wrong-type uploads at storage policy enforcement`.
It expects an oversized upload to be rejected, but s3rver accepts it. This is the
explicit SANDBOX-TOOLCHAINS limitation. No test was weakened or skipped. Full
E2E/theme stages were not reached; no browser/runtime surface changed in this kit.
This batch has not been run in hosted CI; do not reuse PR #344's CI result as proof
of this new tooling revision.

The four new integration tests include a subprocess bound to each isolated DB:
all 12 real fixture carts pass shared checkout, actual adapter serialization,
session persistence, synthetic signed settlement and duplicate event processing.
Snapshots require exact totals/currency, one payment, correct order/payment status,
cleared cart and expected stock/reservations; before/after replay snapshots match.
They are **synthetic provider-response regressions**, not remote acceptance.
Private identifiers, email, raw bodies and signing data are asserted absent from
the allowlisted snapshot JSON. Test workers block all non-provider synthetic HTTP,
including outbound email, and never call the real network.

## Handoff

Run the preparation locally from the runbook after these files are available in
your checkout. Sandbox DBs/artifacts here are not a replacement for preparing your
own local databases. Keep local manifests/checkout JSON/private environment files
out of Git and attachments. Only share the sanitized worksheet, snapshots and
cropped/redacted provider observations.

GitHub issue-comment update was attempted before implementation and denied with
`Resource not accessible by integration`; no issue was closed or acceptance box
marked complete. Keep #288 and #275 open pending their respective evidence reviews.
