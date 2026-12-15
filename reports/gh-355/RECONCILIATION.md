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

## Review fix 1 — saved redirect evidence (owner accepted; CI pending)

Finding `4935666167` is valid and in scope: saved-session reuse followed
`beginPaymentDispatch`, replacing persisted recovery evidence without sending
HTTP. Move only the saved-session branch ahead of that marker; keep buyer and
lease checks and the new-session marker-before-HTTP sequence unchanged.

Regression coverage added to `checkout-dispatch.test.ts`: interrupt cart cleanup,
retry the saved redirect, assert one remote request, unchanged attempt metadata,
and completed cart consumption. TypeScript and lint pass. The new integration
test has not run locally (no configured PostgreSQL service). Owner accepted this diff before commit/push. Other review findings are not fixed by this
change.

## Review fix 2 — cancellation lock inversion (owner accepted; CI pending)

Finding `4935650289` is valid and in scope. Cart quantity updates hold a cart
lock before requesting a shared stock lock. Both compensation and definitive
failure webhooks previously held the stock write lock before the pending-hold
helper requested the cart lock. Those two transactions could form a cycle.

Move the existing pending-hold cancellation before reservation release in those
two paths only. No new lock, status, API or cancellation policy is introduced;
both operations remain in the original transaction. The full-refund helper does
not acquire cart locks and is not changed by this specific fix.

Two parameterized integration cases observe cancelled holds and detached cart
lines from the inventory-release transaction, then inject a stock-release error
to check rollback. Retrying checks successful cancellation. These are ordering
and atomicity assertions, not an executed concurrent-deadlock reproduction.
TypeScript and lint pass; PostgreSQL integration execution remains pending.
Owner accepted steps 1 and 2 before commit/push.

## Review fix 3 — superseded checkout attempt writers (owner accepted; CI pending)

The architecture finding about lease transfer and shared attempt evidence is
valid and in scope. Session persistence checked the dispatch ID, but pre-send,
session-observed, and failure markers did not. Checkout now passes its existing
ID to these three internal writers. They compare it under the order row lock;
late evidence from a superseded caller cannot replace successor evidence.
Post-response checkout writers also leave terminal orders alone. Calls without
a checkout dispatch ID retain their existing recovery/legacy contract.

No new lease mechanism, timeout, metadata field, provider request format, API,
or migration is introduced. This checks ownership identity at the marker write;
it does not make HTTP atomic with the database or revoke a request already
authorized before transfer. The original pre-send marker remains recoverable.

Regression checks add ownership transfer just before the pre-send marker (zero
provider calls), and assert unchanged successor metadata for the existing late
success/decline cases. TypeScript and lint pass. New integration assertions
remain unexecuted locally because PostgreSQL is unavailable.

Owner accepted steps 1–3 before commit/push.

The protected-table inventory initially failed because the session marker now
reads metadata and status in its locking SELECT rather than a second SELECT.
Updated only that query count (two reads to one); access classification is
unchanged. Full unit-suite rerun passed: 179 files, 2,328 tests.

## Review fix 4 — missing locale configuration reference (owner accepted; CI pending)

Findings `4935650103`, `4935650142`, `4935650165`, `4935650183`,
`4935650217` share one valid, in-scope cause: the referenced README profile
section was absent. Added the existing five-profile matrix, explicit-blank versus
omitted-setting rules, legacy fallback, rebuild and verification limitations.
Documented the optional public variables in the local template as commented
examples (no change to effective defaults), and clarified why production template
blanks are not application-valid values. The existing doctor profile validation
already covers these variables and needs no behavior change.

No routing, deployment policy, environment parser or setting value changed.
Examples checked against `readLocaleProfile`/`readPageProfile`; all 34 existing
locale-profile unit tests passed. Owner accepted steps 1–4 before commit/push.

## Review fix 5 — booking-worker rollback guidance (owner accepted; CI pending)

Finding `4935650114` is valid and in scope. The 0028 migration guide described
only a pre-rollback drain/reconciliation, leaving future payable holds exposed
to an older expiry worker. Align it with the existing background-jobs gate:
prefer roll-forward; an unavoidable emergency rollback keeps booking maintenance
disabled and the release booking-degraded until the order-aware worker returns.
Explicitly distinguish a one-time drain from ongoing protection.

Documentation only; no new switch, automation, emergency exception or deployment
authorization. This does not fix the separate automated checkout-rollback
finding. Reviewed wording against `docs/guides/BACKGROUND-JOBS.md`; local links
and `git diff --check` pass. Owner accepted steps 1–5 and authorized their
commit/push together. CI must finish before starting steps 6–9.
