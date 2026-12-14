import { sql } from "drizzle-orm";
import { z } from "zod";
import { isExternalImageUrl } from "./image-upload";

// Shared with guarded rollback without importing the worker or storage client.
export const IMAGE_CLEANUP_QUEUE = "product-images";

// PostgreSQL equates UUID spellings that text hashes and object stores do not.
// Accept case variations of API UUIDs, not arbitrary PostgreSQL input syntax.
export const GalleryUuid = z.uuid().toLowerCase();
export const GalleryImageParams = z.object({ id: GalleryUuid, imageId: GalleryUuid });

/** Execute inside the writer transaction, before locking the product row.
 * Keep the original lock identity for canonical IDs, including during imports. */
export function productGalleryLock(productId: string) {
  const id = GalleryUuid.parse(productId);
  return sql`select pg_advisory_xact_lock(hashtextextended(${id}, 0))`;
}

/** Compact only on a successful gallery edit, while holding productGalleryLock.
 * Older galleries and replacements can have ties or gaps, so decrementing each
 * later position or using the count as the next position is not sufficient. */
export function compactProductGallery(productId: string) {
  return sql`with ranked as (
      select id, row_number() over (order by sort_order, id) - 1 as position
        from product_images where product_id = ${productId}
    )
    update product_images as image set sort_order = ranked.position
    from ranked where image.id = ranked.id and image.sort_order <> ranked.position`;
}

/** Check the stored reference *after* matching both row IDs. Only the UUID
 * segment is case insensitive; the caller must use the original key verbatim. */
export function isProductImageReference(productId: string, value: string): boolean {
  if (isExternalImageUrl(value)) return true;
  const [scope, owner, name, extra] = value.split("/");
  if (scope !== "products" || !name || extra !== undefined) return false;
  if (name === "." || name === ".." || name.includes("\\")) return false;
  const parsed = GalleryUuid.safeParse(owner);
  return parsed.success && parsed.data === productId.toLowerCase();
}
