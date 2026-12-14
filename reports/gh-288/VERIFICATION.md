# #288 — provider totals and ambiguous replies

Date: 2026-12-14. Branch: `arena/9dfcdb04-com`.
Tested revision: working-tree changes on `5da4d79ef35e5e37ea579f39104fbcd8168130e7`
(which includes merged #280). No commit/push or provider payment was made.

**Implementation: Implemented. Local payment regression evidence: Verified.**
**Full verification: Failed at storage-policy enforcement with the documented S3 stub.**
**Authorized provider-sandbox acceptance: Blocked / unverified.**
Do not close #288 on the strength of this report alone; keep #275 open for combined acceptance.

## Scope and change

Both existing adapters now reject a non-object, null or array JSON success body
before dereferencing its fields. This follows the existing retryable
`invalid_response` path rather than throwing a TypeError. Existing capability,
amount/currency validation, provider binding, checkout compensation, key reuse,
and webhook locking remain authoritative. No second pricing implementation,
provider adapter, ledger, schema, dependency or UI component was added.

The tests use real PostgreSQL and real checkout/adapters, intercepting native
`fetch` only after form/JSON serialization. Next request/cache/i18n plumbing is
replaced in integration tests; auth, consent, catalog, cart, pricing, order,
inventory, payment persistence and API error mapping execute their real paths.
These are serialization/persistence proofs, **not remote provider acceptance**.

## Services and baseline

- Node 22.22.3, npm 10.9.8; `npm ci` exit 0.
- `npm run setup` exit 1 (Docker absent). `npm run doctor` exit 1: seven
  Docker/environment/service failures. No `.env.local` existed or was written.
- Baseline `npm run verify` passed the static/catalog/design-system/unit gates
  (2,069 unit tests), then integration attempts without a database exceeded the
  180-second command window. Remaining processes were explicitly stopped.
- Followed `docs/guides/SANDBOX-TOOLCHAINS.md`: npm-packaged PostgreSQL
  16.16.0-beta.19 / server 16.16, owned instance at `/tmp/gh288/pgdata`, port 5433.
  Started using `start_process` with `postgres -D /tmp/gh288/pgdata -p 5433 -k /tmp`;
  startup logs confirm ready; successful migration/queries establish connectivity.
- Created fresh disposable `gh288`, migrated, explicitly set USD and shipping
  policy, ran `npm run db:seed`. For full-suite fixture parity also created fresh
  `commerce` in that same owned instance, migrated/configured it, ran both
  `npm run db:seed` and `npx tsx scripts/seed.ts` without `--clean`. No pre-existing
  database was migrated, seeded or reset. The database-name assertion in the
  full suite requires `commerce`.
- Mailpit HTTP stub: `node scripts/sandbox/mailpit-stub.cjs`, port 8026;
  no SMTP :1026 claim. S3 stub: `bash scripts/sandbox/start-s3rver-stub.sh`,
  port 9002, S3RVER test credentials. Neither is real Mailpit/MinIO.
- Production Next app: `npm run start -- --hostname 0.0.0.0`, port 3000,
  using the separate `gh288` browser database. Playwright reached the app.
  Chromium 158.0.8127.0 came from npm `@sparticuz/chromium@158.0.0` outside
  the checkout; ignored `playwright.local.config.ts` selects it, retries/video
  disabled, `LD_LIBRARY_PATH=/tmp/gh288/libs/lib`. No committed browser config change.
- No authorized provider sandbox credentials or external provider-test evidence
  were supplied; provider hosts are outside this sandbox's network allowlist.

## Red / green

1. Added unit shape regressions on unchanged adapters. `npx vitest run
tests/unit/payments-outbound.test.ts` failed: JSON null produced TypeError
   instead of `PaymentProviderError` (1 failed, 42 passed).
2. Temporarily removed only the new shape guards to reproduce the integrated
   failure, then restored them. `DATABASE_URL=<owned gh288 URL> npx vitest run
tests/integration/payments-ambiguity.test.ts -t null --reporter=verbose`
   exited 1: four failures, 32 intentional filter skips. Both web actions threw
   TypeError; both APIs returned 500 instead of 409. An earlier over-specific
   filter selected no tests and is not counted as evidence.
3. With guards restored, combined targeted tests exited 0: **137 tests / 8 files**,
   no skips. Subsequent outbound amount-guard tests bring the targeted unit
   command to **61 tests / 3 files**; final complete unit suite is **2,078 / 171**.
4. The first full fallback run exposed an unordered fixture variant assumption
   in the new test. Fixed by selecting variants by name, not relation position.
   Other failures identified missing full seed/proof-secret settings and the
   deliberate nonstandard DB name. Corrected setup without weakening tests.
5. Final full verifier passed static gates and all 36 new integrated tests;
   **665/666 integration tests passed**, stopping at the S3 stub limitation below.

## R-01.1 — saved order / actual wire / saved payment matrix

Each row is a separate test. Each test sends twice: lose the first reply, then
return a synthetic echo of the actual serialized amount. Both wire bodies and
provider keys must be identical. The saved customized item is explicitly checked
as `(4,450 + 500) × 2 = 9,900`, with its option snapshot; the remainder line reaches
the subtotal. Tax is 16%, rounded once; shipping is 500 below 10,000, zero at or
above it. No other adjustments apply to these fixtures.

All numbers are integer minor units. `Wire ×2` means each of the two serialized
requests independently matched the saved total, not a combined amount.

| Provider | Explicit currency | Subtotal |   Tax | Shipping | Saved total | Wire ×2 | Payment row |
| -------- | ----------------- | -------: | ----: | -------: | ----------: | ------: | ----------: |
| Stripe   | USD               |    9,999 | 1,600 |      500 |      12,099 |  12,099 |      12,099 |
| Stripe   | USD               |   10,000 | 1,600 |        0 |      11,600 |  11,600 |      11,600 |
| Stripe   | USD               |   10,001 | 1,600 |        0 |      11,601 |  11,601 |      11,601 |
| Stripe   | USD               |   10,004 | 1,601 |        0 |      11,605 |  11,605 |      11,605 |
| Stripe   | MXN               |    9,999 | 1,600 |      500 |      12,099 |  12,099 |      12,099 |
| Stripe   | MXN               |   10,000 | 1,600 |        0 |      11,600 |  11,600 |      11,600 |
| Stripe   | MXN               |   10,001 | 1,600 |        0 |      11,601 |  11,601 |      11,601 |
| Stripe   | MXN               |   10,004 | 1,601 |        0 |      11,605 |  11,605 |      11,605 |
| Conekta  | MXN               |    9,999 | 1,600 |      500 |      12,099 |  12,099 |      12,099 |
| Conekta  | MXN               |   10,000 | 1,600 |        0 |      11,600 |  11,600 |      11,600 |
| Conekta  | MXN               |   10,001 | 1,600 |        0 |      11,601 |  11,601 |      11,601 |
| Conekta  | MXN               |   10,004 | 1,601 |        0 |      11,605 |  11,605 |      11,605 |

## R-01.2 / R-01.3 / A7 — guards, failures and recovery

`payments-ambiguity.test.ts`: 12 matrix/retry cases plus 24 cases covering both
MXN providers × web/API × six failure kinds. No skips in the green suite.

| Initial response                    | Order           | Customized stock hold | Cart     | Payment | Web / API                   |
| ----------------------------------- | --------------- | --------------------- | -------- | ------- | --------------------------- |
| Lost response (all 12 matrix cases) | pending_payment | 2 units               | retained | absent  | typed payment_pending       |
| JSON null                           | pending_payment | 2 units               | retained | absent  | typed payment_pending / 409 |
| Malformed JSON                      | pending_payment | 2 units               | retained | absent  | typed payment_pending / 409 |
| Missing ID                          | pending_payment | 2 units               | retained | absent  | typed payment_pending / 409 |
| Wrong amount                        | pending_payment | 2 units               | retained | absent  | typed payment_pending / 409 |
| Wrong currency                      | pending_payment | 2 units               | retained | absent  | typed payment_pending / 409 |
| Definitive HTTP 402                 | cancelled       | released              | retained | absent  | typed payment_failed / 402  |

Every ambiguous case then recovers with a valid response using the original
`checkout_<orderId>` provider key, one matching payment, and cart clearing only
after persistence. Matrix cases additionally assert the same order ID and no
second reservation. Raw provider bodies, secrets and customer/session identifiers
are deliberately omitted from this report.

`payments-outbound.test.ts` verifies JSON array/string/number/boolean replies for
both providers, supported provider/currency combinations, Conekta USD rejection
without fetch, and negative/fractional/unsafe/non-reconciling totals rejected before
fetch. Existing `payments-checkout.test.ts` verifies unsupported-provider rejection
before side effects, immutable provider binding, and payment ownership conflicts.

## R-01.4 — settlement, separate from remote-provider evidence

Existing signed webhook tests execute against real PostgreSQL. The strengthened
`reconciles a webhook that wins the race with session persistence and serializes
concurrent replays` test delivers the same signed event concurrently, expects
one processed event and one replay, persists the session late, and asserts one
succeeded payment plus exactly one stock decrement and one reservation release.
Existing delayed-event, historical-alias, conflicting-owner and signature tests
remain in place. Both session persistence and webhook processing take the order
row lock before reconciling payment ownership/snapshots; no lock or ledger rewrite.

This is local signed-event regression evidence for the reused W5 behavior, not a
claim that Stripe/Conekta delivered a sandbox webhook. Authorized provider-test
acceptance and any external W5 evidence remain outstanding.

## Commands and outcomes

Run against an explicitly owned/migrated/seeded disposable DB. Environment values
below are placeholders, not credentials; use test-only proof signing configuration.

```sh
npx vitest run tests/unit/payments-outbound.test.ts tests/unit/pricing.test.ts tests/unit/checkout-navigation.test.ts
# exit 0, final: 61 tests / 3 files

DATABASE_URL=<owned-db> npx vitest run tests/integration/payments-ambiguity.test.ts tests/integration/payments-checkout.test.ts tests/integration/checkout-consent.test.ts tests/integration/headless-api.test.ts tests/integration/webhooks.test.ts
# these five files passed in the combined 137-test run and final full integration run

npm run test:unit  # exit 0, final: 2,078 tests / 171 files
npm run typecheck # exit 0 on final source/tests
npm run build     # exit 0, production build

LD_LIBRARY_PATH=/tmp/gh288/libs/lib npx playwright test --config=playwright.local.config.ts tests/e2e/checkout-payment-states.spec.ts --retries=0
# exit 0, 4 passed, 0 skips/retries

npm run verify
# with owned commerce DB, test proof secret, MAILPIT_URL and S3_* stub settings:
# exit 1 at integration gate; 171 unit files passed (2,074 tests at collection time),
# 81 integration files passed, 1 file failed: 665 passed / 1 failed.
# Final added outbound guard cases separately verified by unit command above.
```

Typecheck, lint, catalog freshness, design-system audit and theme freshness passed
in the verifier. It stops at
`catalog-import-upload.test.ts > rejects oversized or wrong-type uploads at storage policy enforcement`:
`s3rver` accepts the oversized presigned POST. The guide explicitly warns this
stub cannot prove MinIO policy enforcement. The test was **not** skipped/weakened.
Build and affected browser checks were run separately because the verifier did
not reach them. Full E2E/theme gates were not reached; a full real-MinIO/CI run is
still required. No hosted CI result is claimed.

GitHub issue-comment write was attempted before implementation but rejected with
`Resource not accessible by integration`; issue access needs repository write
permission before this evidence can be attached there. No issue was closed.

## Tested file fingerprints (SHA-256)

```text
3667c1cb0c8d72f03cf1ec7360743123170a4721c7d47c8c47738bb6f39761fe  src/modules/payments/stripe.ts
360d40d33cf494ab21c1b23215e5179829a05f336fa7d84b31cb72ba4d46bb5d  src/modules/payments/conekta.ts
192ca0ccb7d3c7b57f0fcf7bde920d8a1140e4c1dc1a2c059c6005a3add39e52  tests/integration/payments-ambiguity.test.ts
35e1be72f60e86fc04fb06e0dd33f4b3b8e66633046fc7bce18d12cfeb1da19e  tests/integration/payments-checkout.test.ts
88dace4cc410d92f66a709e83325eddcd740a6491bb0e4255567be1c4d98c6b8  tests/unit/payments-outbound.test.ts
```
