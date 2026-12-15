import "server-only";
import { cache } from "react";
import { createLogger } from "@/infrastructure/logging/logger";
import { loadStorefrontCategories } from "@/modules/catalog/browse";
import { categoryName } from "@/modules/catalog/categories";

const logger = createLogger("storefront");

// Share the landing screen's category window with the footer for this render
// only. A later request must see a deactivation without a rebuild or cache TTL.
export const getCategoryPromotions = cache(async (locale: string) => {
  try {
    const rows = await loadStorefrontCategories(12);
    return rows.map((row) => ({ id: row.id, slug: row.slug, name: categoryName(row, locale) }));
  } catch {
    // Optional promotions must not take down unrelated pages (including legal).
    logger.warn("Catalog categories unavailable; omitting promotions");
    return [];
  }
});
