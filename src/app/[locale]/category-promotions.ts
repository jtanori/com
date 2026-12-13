import "server-only";
import { cache } from "react";
import { createLogger } from "@/infrastructure/logging/logger";
import { loadStorefrontCategories } from "@/modules/catalog/browse";

const logger = createLogger("storefront");

// Share the landing screen's category window with the footer for this render
// only. A later request must see a deactivation without a rebuild or cache TTL.
export const getCategoryPromotions = cache(async () => {
  try {
    return await loadStorefrontCategories(12);
  } catch {
    // Optional promotions must not take down unrelated pages (including legal).
    logger.warn("Catalog categories unavailable; omitting promotions");
    return [];
  }
});
