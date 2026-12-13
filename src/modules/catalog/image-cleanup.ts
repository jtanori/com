import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { db, type DrizzleTx } from "@/infrastructure/db/client";
import { productImages } from "@/infrastructure/db/schema";
import { jobService } from "@/modules/jobs/service";
import { TerminalJobError, type JobHandler, type JobRecord } from "@/modules/jobs/types";
import { storageService } from "@/modules/storage/service";
import { GalleryUuid, isProductImageReference, productGalleryLock } from "./gallery";
import { isExternalImageUrl } from "./image-upload";

export const IMAGE_CLEANUP_QUEUE = "product-images";
const task = "delete-detached-image";
const cleanupPayload = z.strictObject({
  productId: GalleryUuid,
  key: z.string(),
  bucket: z.string(),
});

/** Commit the recovery record with the detach. The request attempts deletion
 * immediately after commit; a crash must not leave an untracked object. */
export function queueImageCleanup(tx: DrizzleTx, productId: string, key: string) {
  return jobService.enqueue(
    IMAGE_CLEANUP_QUEUE,
    task,
    { productId, key, bucket: storageService.defaultBucket },
    { delaySeconds: 60 },
    tx,
  );
}

/** Shared by the fast path and the worker. A replay cannot delete a newly
 * referenced object, another product's bytes or a key in a different bucket. */
async function removeIfUnused(tx: DrizzleTx, job: JobRecord) {
  const parsed = cleanupPayload.safeParse(job.payload);
  if (job.queue !== IMAGE_CLEANUP_QUEUE || job.name !== task || !parsed.success)
    throw new TerminalJobError("Invalid image task");
  const { productId, key, bucket } = parsed.data;
  if (
    bucket !== storageService.defaultBucket ||
    isExternalImageUrl(key) ||
    !isProductImageReference(productId, key)
  ) {
    throw new TerminalJobError("Invalid image reference");
  }
  await tx.execute(productGalleryLock(productId));
  const [reference] = await tx
    .select({ id: productImages.id })
    .from(productImages)
    .where(and(eq(productImages.productId, productId), eq(productImages.url, key)))
    .limit(1);
  if (!reference) await storageService.deleteFile(key);
}

export function finishImageCleanup(jobId: string) {
  return jobService.tryCompletePending(jobId, removeIfUnused);
}

export const deleteDetachedImage: JobHandler = (_payload, job) =>
  db.transaction((tx) => removeIfUnused(tx, job));
