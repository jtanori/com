-- migration-phase: expand
-- Collaborator portal browse order (ISS-302). Additive index only; no data
-- rewrite and no application-visible schema change.
--
-- Idempotent for the documented pre-release path: an operator who must avoid
-- the write lock builds the index with CREATE INDEX CONCURRENTLY first, then
-- this migration sees the valid index and skips the build. Fresh databases
-- still create it here. An invalid leftover from a failed concurrent build
-- raises instead of being silently accepted; drop it before the release.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_index AS i
    JOIN pg_class AS c ON c.oid = i.indexrelid
    WHERE c.relname = 'idx_orders_assigned_created_id'
      AND NOT i.indisvalid
  ) THEN
    RAISE EXCEPTION
      'idx_orders_assigned_created_id exists but is invalid; drop it before applying 0029';
  END IF;

  IF NOT EXISTS (
    SELECT 1
    FROM pg_index AS i
    JOIN pg_class AS c ON c.oid = i.indexrelid
    WHERE c.relname = 'idx_orders_assigned_created_id'
      AND i.indisvalid
  ) THEN
    CREATE INDEX "idx_orders_assigned_created_id"
      ON "orders" USING btree ("assigned_to_user_id", "created_at", "id");
  END IF;
END $$;
