-- migration-phase: expand
ALTER TABLE "categories" ADD COLUMN "translations" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "categories" ADD COLUMN "search_tokens" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_categories_search_tokens" ON "categories" USING gin ("search_tokens");--> statement-breakpoint
-- Backfill canonical tokens for existing rows. The service recomputes them with
-- accent folding and translations on every write; this keeps legacy categories
-- searchable before their first edit.
UPDATE "categories"
SET "search_tokens" = (
  SELECT coalesce(array_agg(DISTINCT token ORDER BY token), '{}'::text[])
  FROM regexp_split_to_table(
    lower(coalesce("name", '') || ' ' || coalesce("slug", '') || ' ' || coalesce("description", '')),
    '[^a-z0-9]+'
  ) AS token
  WHERE token <> ''
);
