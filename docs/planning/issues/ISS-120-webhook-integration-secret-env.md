# ISS-120: Stripe webhook integration test signs with a hardcoded secret

- **Status**: In progress
- **Epic**: `EPIC-010`
- **Priority**: P1 (CI blocker)
- **Labels**: `payments`, `testing`, `ci`
- **Subsystem**: `tests/integration/webhooks.test.ts`

## Problem & Audit Evidence

`tests/integration/webhooks.test.ts` signs the Stripe webhook with the hardcoded
`whsec_default_dev_secret`. CI exports `STRIPE_WEBHOOK_SECRET=whsec_test_ci_secret`
(`.github/workflows/ci.yml:20`), and `POST /api/webhooks/stripe` verifies the env
secret. The signature therefore never matches in CI: the route returns `400`, the
test asserts `200`, and Gate 4 fails on `main` (run `47053768086`, annotation
`AssertionError: expected 400 to be 200` at `tests/integration/webhooks.test.ts:84`).

Because Gate 4 fails, Gates 5 (build) and 6 (Playwright) are skipped for every
branch, which is why the ISS-105 checkout E2E regression was invisible to CI.

## Scope

- Make the Stripe integration test derive its signing secret from
  `process.env.STRIPE_WEBHOOK_SECRET`, falling back to the development default.

## Out of scope

- Webhook route behavior, signature verification, or CI environment changes.
- Any weakening of signature checking; the test must still fail on a bad signature.

## Acceptance Criteria

- [ ] **ISS-120-AC-1**: The Stripe webhook integration test signs with
  `process.env.STRIPE_WEBHOOK_SECRET ?? "whsec_default_dev_secret"`.
- [ ] **ISS-120-AC-2**: Gate 4 passes with the CI-provided secret, with a CI run
  id recorded as evidence.
- [ ] **ISS-120-AC-3**: With `STRIPE_WEBHOOK_SECRET` unset, the test keeps using
  the development default and behaves exactly as before.

## Test requirements

- Existing integration suite only; no new test cases.

## Verification instructions

```bash
npm run typecheck
npm run lint
npm run test:integration   # Docker PostgreSQL required
```

## Required evidence

- CI Gate 4 log showing `tests/integration/webhooks.test.ts` passing.
- CI run URL and job id.

## Documentation updates

- None beyond this issue record; no production or environment contract changes.
