import { eq } from "drizzle-orm";
import type { commitCatalogImport } from "@/modules/catalog/import/service";
import type { Database } from "@/infrastructure/db/client";
import { categories } from "@/infrastructure/db/schema";

/**
 * Category fixture for product tests (CAT-AC-04). Always use the product’s own database.
 * Reuses one row so tests do not depend on the demo seed order.
 */
export async function fixtureCategoryId(db: Database, slug = "test-category"): Promise<string> {
  const [existing] = await db
    .select({ id: categories.id })
    .from(categories)
    .where(eq(categories.slug, slug))
    .limit(1);
  if (existing) return existing.id;

  const [created] = await db
    .insert(categories)
    .values({
      name: slug === "test-category" ? "Test Category" : slug,
      slug,
      searchTokens: ["test", "category"],
    })
    .onConflictDoNothing()
    .returning({ id: categories.id });
  if (created) return created.id;

  const [raced] = await db
    .select({ id: categories.id })
    .from(categories)
    .where(eq(categories.slug, slug))
    .limit(1);
  if (!raced) throw new Error(`Could not create category fixture ${slug}`);
  return raced.id;
}

/** The service on main (#340) wraps the counts in a typed outcome. Require
 * a new successful commit in either case, then check the actual receipt. */
export function freshImportReceipt(outcome: Awaited<ReturnType<typeof commitCatalogImport>>) {
  if (outcome.ok !== true || outcome.replayed) throw new Error("Expected a fresh catalog import");
  return "result" in outcome ? outcome.result : outcome;
}
