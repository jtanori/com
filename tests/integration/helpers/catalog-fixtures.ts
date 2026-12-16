import { eq } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import { categories } from "@/infrastructure/db/schema";

/**
 * Category fixture for product integration tests (CAT-AC-04).
 * Reuses one row so tests do not depend on the demo seed order.
 */
export async function testCategoryId(slug = "test-category"): Promise<string> {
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
