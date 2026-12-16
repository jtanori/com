# Follow-up review: saved redirects, observations and worker acknowledgments

## Evidence and limits

- Pushed baseline: `9feaf67`, CI run `49674445683`.
- Playwright report artifact exists (`16946159304`, 345,980,876 bytes), but
  `gh run download ... -n playwright-report` fails with EOF after redirection to
  GitHub's external Azure artifact host. No report contents or failing test list
  were obtained. Existing selector findings are not proof of this run's failures.
- No changes to browser expectations, retries or timeouts in this batch.

## Proposed code diff: saved-redirect finalization

The accepted marker-preservation fix removed the locked pending-status check
before returning an existing redirect. Restore safety without writing a new
attempt marker: finalization locks the order, checks terminal status and pending
checkout ownership, re-reads saved-session rows under that lock, and consumes the
cart in the **same transaction**. The cart cleanup helper accepts an existing
transaction; all original no-transaction callers retain their behavior.

- Refunded: return `refunded`, no redirect and no cart consumption.
- Cancelled: `payment_failed`, no redirect/consumption.
- Settled: consume only original claimed quantities and return `already_settled`.
- Pending: require matching dispatch identity and stored redirect before cleanup.
- Conflicting saved session: `payment_pending`; keep reservation/cart. This is
  reconciliation, not permission to open another session or release inventory.

This adds a short database transaction, not a transaction around HTTP. Lock order
is order → currency profile → cart, matching cancellation/recovery paths. The
protected-table inventory records the new order read and renamed cleanup body.

Legacy refunded replay now skips adoption of previously unclaimed lines. Existing
claims created before a refund are **not** released by this change. English and
Spanish pending copy retain order-first recovery guidance and add a store-contact
fallback for guests without order access.

## Test evidence

Provisioned a fresh PostgreSQL 16.16 instance with the documented embedded binary;
tests created and dropped their own disposable databases. Used the existing local
Mailpit HTTP stub for outbound email API acknowledgments. This is real PostgreSQL
transaction evidence, not evidence of real Mailpit SMTP or payment-provider APIs.

- Four integration files pass: checkout-attempts 65, checkout-consumption 35,
  checkout-dispatch 23, checkout-shipping 10: **133/133**.
- New dispatch cases cover status/ownership writers scheduled between the saved
  session read and finalization: refund, cancellation, settlement, takeover; plus
  failed stored-session normalization and legacy refunded claim non-adoption.
  The injected status writes isolate this boundary; they are not signed provider
  refund/settlement acceptance evidence.
- Full unit suite: **2,333/2,333**, 180 files on final rerun. An earlier full run
  failed seven PDP rendering cases with missing translation context; those cases
  passed in isolation and on the full rerun. Do not treat that intermittent
  non-isolated-suite failure as resolved by this code.
- TypeScript and lint pass. Full build/browser release verification is outstanding.

## Design checkpoint A: late provider observations — NOT IMPLEMENTED

Valid concern: rejecting stale writers must not erase the only known provider
session identifier. Merely allowing them to overwrite `paymentAttempt` would
reintroduce the accepted fencing bug.

Proposed boundary:

1. Keep all current dispatch/attempt ownership checks.
2. Preserve adapter-validated late session observations separately from the
   authoritative attempt. Record provider, external ID, order amount/currency,
   request fingerprint, idempotency key, originating dispatch ID and observation
   time. No raw provider payload, redirect or customer data is needed.
3. Deduplicate by provider/external ID. Bound storage; overflow or contradictory
   evidence must retain custody and request operator review, never evict an
   unexamined payable-session ID silently.
4. Recovery must read this evidence and retrieve sessions by ID even outside the
   replay window. An operator-only log with no recovery reader is not a fix.
5. Provider amount/currency/ownership validation still applies. Observation alone
   cannot settle, cancel, release stock or replace the successor's session. Any
   paid/open/unknown conflicting evidence keeps custody; no new automatic release
   rule is authorized by this proposal.
6. Recovery must detect newly added observations before committing a release.

Before implementation, agree storage representation and bounds, recovery candidate
selection, and how outstanding in-flight dispatches affect reconciliation. Test
late success after takeover followed by successor crash, aged/fingerprint-mismatched
replay, duplicate/conflicting IDs, and concurrent recovery. This is a separate
behavior change, not included in the saved-redirect diff.

## Design checkpoint B: worker fencing — NOT IMPLEMENTED

Confirmed: acquisition increments `jobs.attempts` and updates `lockedAt`, but
completion/failure currently update by ID alone. Both `JobService.processNext`
and `JobWorker.processNext`/`drainQueue` acknowledge jobs through these methods.

Proposed minimum uses the existing monotonically increasing acquisition attempt
as generation; no schema migration or timeout-policy change is needed:

1. Carry the acquired attempt count into completion/failure acknowledgments.
2. Conditional UPDATE requires job ID, `status=processing`, and that generation.
   A stale completion/failure affects zero rows, including after successor success.
3. Compute retry/failure against the acquired generation and make the conditional
   update authoritative; a pre-read followed by an ID-only update is insufficient.
4. Return whether the acknowledgment applied. Drain reports must not list stale
   acknowledgments as completed/failed; update both worker implementations.
5. Preserve the existing immediate `tryCompletePending` path separately: it holds
   the pending row lock and executes/acknowledges in one transaction. Do not make
   a missing token an unchecked bypass for acquired-job workers.
6. No changes to gallery deletion eligibility, retry budgets, or arbitrary failed
   job resolution. Successfully retried cleanup supersession is a separate finding.

Tests must cover zombie takeover, old failure after successor completion, old
completion while successor owns the job, retry-limit behavior, both worker entry
points, and the immediate path. This design awaits owner review before coding.

## Review boundary

Owner approved committing and pushing the saved-redirect/refund/copy diff.
Late-observation and worker-fencing designs remain proposals only. No merge,
production operation, new observation schema or worker-fencing implementation.
