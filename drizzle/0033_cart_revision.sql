-- migration-phase: expand
-- Cart snapshot concurrency: monotonic server revision rejects stale client replies.
ALTER TABLE "carts" ADD COLUMN "revision" integer DEFAULT 0 NOT NULL;
