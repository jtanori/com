import { eq, and, lte, or, isNull, asc, sql } from "drizzle-orm";
import { db, type DrizzleTx } from "../../infrastructure/db/client";
import { jobs } from "../../infrastructure/db/schema";
import { EnqueueJobOptions, JobHandler, JobRecord, JobStatus, safeJobFailure } from "./types";

export class JobService {
  private handlers = new Map<string, JobHandler>();

  /**
   * Enqueues a new background job into the PostgreSQL durable queue.
   */
  async enqueue(
    queue: string,
    name: string,
    payload: Record<string, unknown>,
    options?: EnqueueJobOptions,
    tx?: DrizzleTx,
  ): Promise<JobRecord> {
    const delaySeconds = options?.delaySeconds ?? 0;
    const scheduledAt = new Date(Date.now() + delaySeconds * 1000);
    const maxAttempts = options?.maxAttempts ?? 3;

    const [created] = await (tx ?? db)
      .insert(jobs)
      .values({
        queue,
        name,
        payload,
        maxAttempts,
        status: "pending",
        scheduledAt,
      })
      .returning();

    if (!created) {
      throw new Error("Failed to enqueue job");
    }

    return created as JobRecord;
  }

  /**
   * Concurrency-safe job acquisition using PostgreSQL row locking (SELECT ... FOR UPDATE SKIP LOCKED).
   * Also reclaims zombie jobs locked for more than lockTimeoutSeconds (default: 5 min).
   */
  async acquireNextJob(queue: string, lockTimeoutSeconds = 300): Promise<JobRecord | null> {
    return db.transaction(async (tx) => {
      const now = new Date();
      const zombieThreshold = new Date(Date.now() - lockTimeoutSeconds * 1000);

      // 1. Select and lock 1 eligible pending or timed-out job
      const [candidate] = await tx
        .select({ id: jobs.id })
        .from(jobs)
        .where(
          and(
            eq(jobs.queue, queue),
            or(
              and(eq(jobs.status, "pending"), lte(jobs.scheduledAt, now)),
              and(eq(jobs.status, "processing"), lte(jobs.lockedAt, zombieThreshold)),
            ),
          ),
        )
        .orderBy(asc(jobs.scheduledAt))
        .limit(1)
        .for("update", { skipLocked: true });

      if (!candidate) return null;

      // 2. Mark as processing, set lock timestamp, and increment attempts
      const [acquired] = await tx
        .update(jobs)
        .set({
          status: "processing",
          lockedAt: now,
          attempts: sql`${jobs.attempts} + 1`,
          updatedAt: now,
        })
        .where(eq(jobs.id, candidate.id))
        .returning();

      return (acquired as JobRecord) ?? null;
    });
  }

  /** Try a just-enqueued task immediately, without racing a scheduled worker.
   * The job must already be committed. SKIP LOCKED lets the other path win;
   * a crash or exception leaves the pending job for its normal retry budget.
   * Use only for idempotent work. The callback must use the provided tx. */
  async tryCompletePending(
    jobId: string,
    run: (tx: DrizzleTx, job: JobRecord) => Promise<void>,
  ): Promise<boolean> {
    return db.transaction(async (tx) => {
      const [job] = await tx
        .select()
        .from(jobs)
        .where(and(eq(jobs.id, jobId), eq(jobs.status, "pending")))
        .for("update", { skipLocked: true });
      if (!job) return false;
      await run(tx, job as JobRecord);
      await this.completeJob(jobId, {}, tx);
      return true;
    });
  }

  /**
   * Marks a job as completed with optional result payload.
   */
  async completeJob(
    jobId: string,
    result: Record<string, unknown> = {},
    tx?: DrizzleTx,
  ): Promise<void> {
    await (tx ?? db)
      .update(jobs)
      .set({
        status: "completed",
        result,
        lockedAt: null,
        updatedAt: new Date(),
      })
      .where(eq(jobs.id, jobId));
  }

  /**
   * Calculates exponential retry delay in seconds: min(3600, 2^(attempts) * 10).
   */
  calculateRetryBackoffSeconds(attempts: number): number {
    return Math.min(3600, Math.pow(2, attempts) * 10);
  }

  /**
   * Handles job failure: re-queues with exponential backoff if attempts < maxAttempts,
   * or transitions to terminal 'failed' state.
   *
   * `options.terminal` marks an error that must not be retried (for example the
   * ISS-157 `skipped_budget` refusal): the job is failed immediately, with the
   * fixed, safe reason preserved in `lastError`.
   */
  async failJob(
    jobId: string,
    error: Error | string,
    options: { terminal?: boolean } = {},
  ): Promise<JobStatus> {
    const errorMessage = safeJobFailure(error);

    const [job] = await db.select().from(jobs).where(eq(jobs.id, jobId)).limit(1);
    if (!job) return "failed";

    if (options.terminal || job.attempts >= job.maxAttempts) {
      await db
        .update(jobs)
        .set({
          status: "failed",
          lastError: errorMessage,
          lockedAt: null,
          updatedAt: new Date(),
        })
        .where(eq(jobs.id, jobId));

      return "failed";
    }

    const backoffSeconds = this.calculateRetryBackoffSeconds(job.attempts);
    const nextScheduledAt = new Date(Date.now() + backoffSeconds * 1000);

    await db
      .update(jobs)
      .set({
        status: "pending",
        lastError: errorMessage,
        scheduledAt: nextScheduledAt,
        lockedAt: null,
        updatedAt: new Date(),
      })
      .where(eq(jobs.id, jobId));

    return "pending";
  }

  /**
   * Registers a worker handler for a specific queue and task name.
   */
  registerHandler(taskKey: string, handler: JobHandler): void {
    this.handlers.set(taskKey, handler);
  }

  /**
   * Fetches and executes the next job in a queue. Returns true if a job was processed.
   */
  async processNext(queue: string): Promise<boolean> {
    const job = await this.acquireNextJob(queue);
    if (!job) return false;

    const taskKey = `${job.queue}:${job.name}`;
    const handler = this.handlers.get(taskKey) || this.handlers.get(`${job.queue}:*`);

    if (!handler) {
      await this.failJob(job.id, `No registered handler for job task '${taskKey}'`);
      return true;
    }

    try {
      const result = await handler(job.payload, job);
      await this.completeJob(job.id, result || {});
    } catch (err: unknown) {
      await this.failJob(job.id, err instanceof Error ? err : "Job failed");
    }

    return true;
  }

  async getJobById(jobId: string): Promise<JobRecord | null> {
    const [job] = await db.select().from(jobs).where(eq(jobs.id, jobId)).limit(1);
    return (job as JobRecord) ?? null;
  }
}

export const jobService = new JobService();
