# Background Jobs & Scheduled Maintenance

`/api/jobs/process` drains durable queues and runs booking maintenance:

0. `reconcilePendingPaymentAttempts()` — the payment recovery sweep (#296), run **before**
   everything else so a slot it releases is not also worked by the booking sweep. It replays
   or looks up provider sessions for `pending_payment` orders whose local attempt marker is
   ambiguous, releases only on definitive evidence (plus a 30-minute quiet window), never
   releases when the provider cannot be reached, and flags an operator when a session is paid
   but unsettled. Per-run counts are returned as `maintenance.paymentRecoveries`. Budgets and
   the full outcome table are in `docs/domains/payments.md`.

1. `processExpiredPendingBookings()` — cancels `pending` bookings older than 15 minutes. It reads a
   bounded batch (50) of pending rows with no order or a `cancelled` order, then per booking takes the
   cart → booking lock order, rechecks status/order/age and updates conditionally. A confirmation
   between the candidate read and the write survives; aged holds linked to a `pending_payment` order
   are not released. **Rollback gate:** a build predating the linked-order exclusion updated by id
   alone and could release such a hold, including one created after a one-time drain. No fence that
   the legacy build respects exists (the collaborator preference is user-editable), so that build is
   not an eligible rollback target while booking settlement is possible; roll forward instead. In an
   unavoidable emergency rollback, keep booking maintenance disabled and record the release as
   booking-degraded until the order-aware worker is restored. A released hold is not recovered by
   redeploying the safe worker.
2. `processUpcomingBookingReminders()` — sends 24h and 1h reminders once, stamped via
   `bookings.reminder_24h_sent_at` / `reminder_1h_sent_at`.
3. `executeDueAccountDeletions()` — the safety net for account-deletion requests whose 30-day
   grace period elapsed. The executor is idempotent and reclaims a stuck `executing` row after an
   hour.
4. Enqueues one daily `maintenance` / `retention.purge` job (dry-run unless
   `RETENTION_MODE=enforce`).
5. Drains registered worker queues (`deliverables`, `privacy`, `maintenance`, `product-images`).

The `privacy` queue runs the delayed `account_deletion_execute` job. The sweep in step 3 exists
because a lost job must not leave a subject's deletion request stranded after the grace period.
The `maintenance` queue runs the retention pass; its per-table due/applied/skipped counts land in the
job result.

## Detached product images

`DELETE` writes `product-images` / `delete-detached-image` in the same transaction
as a private gallery detach. A SQL rollback leaves no task. After commit, the
request tries the exact pending job under `FOR UPDATE SKIP LOCKED`. The normal
worker skips that row during the attempt. On interruption or failure the job
remains pending, scheduled 60 seconds after enqueue with the normal three
worker attempts. A delayed acknowledgement can mean the bytes are already gone.
Deletion is idempotent. Both paths lock the gallery, check product/key ownership
and bucket, and skip an exact key still in use. HTTP(S) references never enqueue.

For `202 cleanup_pending`, **do not repeat DELETE**. Inspect the queue in
`/admin/jobs`. Check storage configuration and permissions before retrying a
failed task (`jobs:manage`). A malformed task, mismatched bucket or unowned
key is terminal. Never repoint a task at a different bucket or normalize the
saved object name. The admin queue lists status and fixed errors, not payloads.

A build missing this handler cannot retire a committed detach. Guarded
rollback requires a [verified drain](../operations/DEPLOYMENT.md#rollback-with-private-images),
including delayed and failed jobs. Private detach transactions wait on the
same advisory lock as contact claims and check the durable freeze before
inserting the job. A frozen request rolls back the detach (`503`); it is not
a queued `202`. Workers can still finish existing tasks.

## Handler registration

`src/modules/jobs/worker.ts` is deliberately feature-agnostic (ADR-025): it holds the queue
mechanics and imports no optional module. Feature handlers register in
`src/modules/jobs/register-handlers.ts`, which the runtime entrypoints (`/api/jobs/process` and the
admin drain action) import for that side effect. Add a new queue by registering its handler there.

## Terminal failures

A handler marks an error as non-retryable by throwing `TerminalJobError`
(`src/modules/jobs/types.ts`) or any error carrying `terminal = true`. `failJob` then moves the job
straight to `failed` with a fixed safe description in `last_error` instead of scheduling another attempt. The
`deliverables` handler uses this for the ISS-157 `skipped_budget` refusal, so a restricted
generation is never retried into a spend it was denied.

## Security

The endpoint requires `Authorization: Bearer $CRON_SECRET` when `CRON_SECRET` is set, and
**fails closed (HTTP 503) in production when it is not set**. Always configure it:

```bash
CRON_SECRET=<long-random-value>
```

## Scheduling (deployment requirement)

There is intentionally **no in-process `setInterval`** — it does not survive serverless
scale-to-zero and duplicates across instances. Schedule an external trigger:

- **Vercel Pro**: `vercel.json` cron, e.g. `{ "crons": [{ "path": "/api/jobs/process", "schedule": "* * * * *" }] }`
- **Free tiers**: external pinger (cron-job.org, Upstash QStash) every 1–5 minutes.

At a 5-minute cadence an eligible hold normally releases after 15–20 minutes, longer with a
backlog or failed sweep. Reminders may also run late. Document the chosen cadence.

Avoid GitHub Actions as a per-minute scheduler on private repositories — billed minutes add up.

New job failures persist only fixed public failure codes; budget refusals retain the `skipped_budget` prefix for the retry guard. Historical rows are not rewritten.
