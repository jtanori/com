import { NextRequest, NextResponse } from "next/server";
import { defaultWorker } from "@/modules/jobs/worker";
import "@/modules/jobs/register-handlers";
import {
  processExpiredPendingBookings,
  processUpcomingBookingReminders,
} from "@/modules/booking/jobs";
import { reconcilePendingPaymentAttempts } from "@/modules/payments/recovery";
import { createLogger } from "@/infrastructure/logging/logger";
import { executeDueAccountDeletions } from "@/modules/privacy/deletion";
import { enqueueDailyRetentionJob } from "@/modules/privacy/retention";

export const dynamic = "force-dynamic";

const logger = createLogger("jobs");

function noStore(response: NextResponse): NextResponse {
  response.headers.set("Cache-Control", "no-store");
  return response;
}

/**
 * Maintenance steps are independent duties of one cron slot. A rejection raised
 * by one of them (a provider lookup that fails, a cross-order identifier guard)
 * must not abort the others: booking expiry, account deletion, retention and the
 * queue drain still have to run. Failures are reported instead of thrown.
 */
/**
 * The documented failure body: no exception text (it can carry SQL or PII), and
 * returned only after every other maintenance step and the drain have run.
 */
function workerFailure(): NextResponse {
  return noStore(NextResponse.json({ status: "error", error: "Worker failed" }, { status: 500 }));
}

async function runStep<T>(
  step: string,
  failures: string[],
  run: () => Promise<T>,
): Promise<T | null> {
  try {
    return await run();
  } catch (error) {
    failures.push(step);
    logger.error("Worker maintenance step failed", {
      step,
      error: error instanceof Error ? error.message : String(error),
    });
    return null;
  }
}

async function handleWorkerRequest(request: NextRequest): Promise<NextResponse> {
  try {
    const cronSecret = process.env.CRON_SECRET;
    if (!cronSecret) {
      if (process.env.NODE_ENV === "production") {
        return noStore(
          NextResponse.json(
            {
              error: "CRON_SECRET is not configured; worker endpoint is disabled in production",
            },
            { status: 503 },
          ),
        );
      }
    } else if (request.headers.get("authorization") !== `Bearer ${cronSecret}`) {
      return noStore(
        NextResponse.json({ error: "Unauthorized worker invocation" }, { status: 401 }),
      );
    }

    // Maintenance sweep: reconcile unknown payment outcomes, release pending
    // booking slots older than 15 minutes and dispatch upcoming-session
    // reminders before draining worker queues.
    const failures: string[] = [];
    const paymentRecoveries = await runStep("paymentRecovery", failures, () =>
      reconcilePendingPaymentAttempts(),
    );
    const expiredBookings = await runStep("bookingExpiry", failures, () =>
      processExpiredPendingBookings(),
    );
    const reminders = await runStep("bookingReminders", failures, () =>
      processUpcomingBookingReminders(),
    );
    // Safety net for the delayed deletion job: execute any request whose grace
    // period elapsed. The executor is idempotent.
    const accountDeletions = await runStep("accountDeletion", failures, () =>
      executeDueAccountDeletions(),
    );
    // One maintenance job per UTC day (dry-run unless RETENTION_MODE=enforce).
    const retentionEnqueued = await runStep("retention", failures, () =>
      enqueueDailyRetentionJob(),
    );

    const url = new URL(request.url);
    const queueParam = url.searchParams.get("queue");
    const limitParam = parseInt(url.searchParams.get("limit") || "10", 10);
    const maxJobs = Number.isNaN(limitParam) ? 10 : Math.min(Math.max(1, limitParam), 50);

    if (queueParam) {
      const result = await defaultWorker.drainQueue(queueParam, maxJobs);
      if (failures.length > 0) return workerFailure();
      return noStore(
        NextResponse.json({
          status: "ok",
          maintenance: {
            paymentRecoveries,
            expiredBookings,
            reminders,
            accountDeletions,
            retentionEnqueued,
          },
          results: [result],
        }),
      );
    }

    const results = await defaultWorker.drainAllQueues(maxJobs);
    if (failures.length > 0) return workerFailure();
    return noStore(
      NextResponse.json({
        status: "ok",
        maintenance: {
          paymentRecoveries,
          expiredBookings,
          reminders,
          accountDeletions,
          retentionEnqueued,
        },
        results,
      }),
    );
  } catch {
    return noStore(NextResponse.json({ status: "error", error: "Worker failed" }, { status: 500 }));
  }
}

// Vercel Cron sends GET; external pingers may use either verb. Both share the
// same CRON_SECRET check and no-store response (ISS-128 §G.6).
export const GET = handleWorkerRequest;
export const POST = handleWorkerRequest;
