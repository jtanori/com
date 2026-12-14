# ADR-013: Background Jobs and Retries
- **Status:** Accepted
- **Context:** Asynchronous tasks (email delivery, AI generation) require retries and idempotency on serverless/Node.
- **Decision:** Database-backed transactional job queue with exponential backoff and max retry thresholds.
- **Consequences:** Durable execution without requiring external Redis/RabbitMQ infrastructure for the MVP.

## Handler compatibility (#341)

A durable job is not recoverable by a deployment without its handler.
Before reverting, require a [verified drain of private image jobs](../operations/DEPLOYMENT.md#rollback-with-private-images).
A count alone races with the next enqueue. Use the existing rollback lock,
freeze and generation-checked thaw for the transaction that would create
that job, too. This avoids a second worker service or relying on the browser
to repeat a committed detach. It can delay rollback when storage is down.
