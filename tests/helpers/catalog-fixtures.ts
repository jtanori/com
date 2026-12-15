import { eq } from "drizzle-orm";
import type { ImportCommitOutcome } from "@/modules/catalog/import/outcome";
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

/** Only a fresh commit can satisfy the catalog writer assertions. */
export function freshImportReceipt(outcome: ImportCommitOutcome) {
  if (!outcome.ok || outcome.replayed) throw new Error("Expected a fresh catalog import");
  return outcome.result;
}
