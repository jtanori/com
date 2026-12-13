-- migration-phase: contract
-- allow-destructive: products.category_id becomes NOT NULL after legacy rows are backfilled
ALTER TABLE "products" DROP CONSTRAINT "products_category_id_categories_id_fk";--> statement-breakpoint
-- Legacy products with no category get a visible, editable home instead of
-- blocking the contract. New products cannot use it implicitly: the application
-- requires an explicit category and the column is NOT NULL from here on.
INSERT INTO "categories" ("name", "slug", "description", "search_tokens", "is_active", "sort_order")
SELECT
  'Uncategorized',
  'uncategorized',
  'Products that predate required categories',
  ARRAY['uncategorized', 'products', 'that', 'predate', 'required', 'categories'],
  true,
  999
WHERE EXISTS (SELECT 1 FROM "products" WHERE "category_id" IS NULL)
ON CONFLICT ("slug") DO UPDATE SET "is_active" = true;--> statement-breakpoint
UPDATE "products"
SET "category_id" = (SELECT "id" FROM "categories" WHERE "slug" = 'uncategorized')
WHERE "category_id" IS NULL;--> statement-breakpoint
-- Application enforcement requires every product's category to be active. A
-- category deactivated before this contract may still be referenced; restore it
-- so those products remain editable (an admin can reassign and deactivate).
UPDATE "categories"
SET "is_active" = true
WHERE "id" IN (SELECT "category_id" FROM "products" WHERE "category_id" IS NOT NULL);--> statement-breakpoint
ALTER TABLE "products" ALTER COLUMN "category_id" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "products" ADD CONSTRAINT "products_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE restrict ON UPDATE no action;
