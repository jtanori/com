-- migration-phase: expand
ALTER TABLE "categories" ADD COLUMN "translations" jsonb DEFAULT '{}'::jsonb NOT NULL;--> statement-breakpoint
ALTER TABLE "categories" ADD COLUMN "search_tokens" text[] DEFAULT '{}' NOT NULL;--> statement-breakpoint
CREATE INDEX "idx_categories_search_tokens" ON "categories" USING gin ("search_tokens");--> statement-breakpoint
-- Backfill canonical tokens for existing rows. The service recomputes them with
-- accent folding and translations on every write; this keeps legacy categories
-- searchable before their first edit. Descriptions are included for admin
-- search only (import matching deliberately excludes them).
UPDATE "categories" AS c
SET "search_tokens" = (
  SELECT coalesce(array_agg(DISTINCT token ORDER BY token), '{}'::text[])
  FROM regexp_split_to_table(
    translate(
      lower(
        coalesce(c."name", '') || ' ' || coalesce(c."slug", '') || ' ' ||
        coalesce(c."description", '') || ' ' ||
        coalesce((
          SELECT string_agg(
            coalesce(t.value->>'name', '') || ' ' || coalesce(t.value->>'description', ''),
            ' '
          )
          FROM jsonb_each(c."translations") AS t
        ), '')
      ),
      'áàâäãåéèêëíìîïóòôöõúùûüñç',
      'aaaaaaeeeeiiiiooooouuuunc'
    ),
    '[^a-z0-9]+'
  ) AS token
  WHERE token <> ''
);
