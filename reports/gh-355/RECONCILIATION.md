# Storefront reconciliation against landed payment custody

2026-12-15 — successor to #355, incorporating its head `4bfa6ba4` on
main `a84e013` (includes #353, #348, #349).

## Reconciliation

- Preserve payment attempt markers and transaction-aware recovery persistence.
- Preserve terminal refunded outcomes, including refunds during provider dispatch;
  never redirect or consume cart lines for those outcomes.
- Retain storefront order dispatch ownership checks, original cart-line claims and
  quantity-scoped consumption. Checkout compensation accepts both an existing
  recovery transaction and an optional dispatch identity.
- Share provider URL validation and the 30-second timeout from payment types.
- Keep ADR-047 payment custody Proposed. Renumber the independent non-executing
  HTML release-check proposal to ADR-048 and update links.

## Verification

- `npm ci --ignore-scripts`: passed. Audit reports 12 vulnerabilities (10 moderate,
  2 critical); no automatic major-version fixes applied.
- `npx tsc --noEmit`: passed after reconciliation.
- `npm run lint`: passed.
- `npm run test:unit`: 179 files, 2,328 tests passed.
- Integration, production build and browser checks: pending CI. This workspace
  has no configured database/storage/mail services; unit success is not evidence
  of integration or provider settlement acceptance.

Not release approval. Do not close the underlying acceptance issues based only on
this reconciliation. #355 remains open until the successor is verified.

## First CI pass

Run `49624142678`: migration phase/rehearsal, schema drift, production dependency
policy, security scans and Vercel passed. Gate 4 found four integration failures:
one stale-dispatch decline outcome regression, two outdated cancellation-call
assertions, and one metadata assertion that omitted the landed recovery marker.
Restored the pending outcome when a successor still owns a payable order; updated
the assertions to check dispatch identity and persisted recovery metadata without
weakening the reservation/payment checks. Reverification pending.
