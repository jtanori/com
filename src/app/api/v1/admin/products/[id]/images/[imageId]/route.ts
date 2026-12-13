import { and, eq } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import { productImages, products } from "@/infrastructure/db/schema";
import {
  compactProductGallery,
  GalleryImageParams,
  isProductImageReference,
  productGalleryLock,
} from "@/modules/catalog/gallery";
import { finishImageCleanup, queueImageCleanup } from "@/modules/catalog/image-cleanup";
import { storageService } from "@/modules/storage/service";
import { ApiError, handleApi, json, noContent } from "@/app/api/v1/_lib/http";
import { isExternalImageUrl } from "@/modules/catalog/image-upload";
import { requireApiUser, requireCapability } from "@/app/api/v1/_lib/auth";

/**
 * `DELETE /api/v1/admin/products/[id]/images/[imageId]` — detach a saved image.
 *
 * Authorization is the same `catalog:manage` boundary as upload. The delete is
 * transactionally serialized per product with the upload path, so a concurrent
 * upload cannot reuse the slot while the sort order is compacted. Never
 * physically remove an object until the detach transaction has committed.
 */
export const DELETE = handleApi<{ id: string; imageId: string }>(async (request, context) => {
  const user = await requireApiUser(request);
  requireCapability(user, "catalog:manage");

  const { id: productId, imageId } = GalleryImageParams.parse(await context.params);

  const cleanup = await db.transaction(async (tx) => {
    await tx.execute(productGalleryLock(productId));

    const [image] = await tx
      .select({ id: productImages.id, key: productImages.url })
      .from(productImages)
      .where(and(eq(productImages.id, imageId), eq(productImages.productId, productId)))
      .limit(1);

    if (!image || !isProductImageReference(productId, image.key)) {
      throw new ApiError(404, "image_not_found", "No image with that id for this product");
    }

    // Reject an already unavailable store without changing the gallery.
    // Legacy external URLs have no bucket object and need no job.
    const external = isExternalImageUrl(image.key);
    if (!external) {
      try {
        await storageService.getObjectInfo(image.key);
      } catch {
        throw new ApiError(
          503,
          "storage_not_configured",
          "Object storage is unavailable, so the image was not detached",
        );
      }
    }

    await tx.delete(productImages).where(eq(productImages.id, image.id));
    await tx.execute(compactProductGallery(productId));
    await tx.update(products).set({ updatedAt: new Date() }).where(eq(products.id, productId));
    if (!external) return queueImageCleanup(tx, productId, image.key);
  });

  // The committed pending task is the retry. Do not ask the client to
  // re-submit a detach that has already taken effect.
  if (cleanup && !(await finishImageCleanup(cleanup.id).catch(() => false))) {
    return json({ data: { status: "cleanup_pending" } }, { status: 202 });
  }
  return noContent();
});
