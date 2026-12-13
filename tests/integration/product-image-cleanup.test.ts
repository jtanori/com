import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { NextRequest } from "next/server";
import { afterAll, afterEach, beforeAll, beforeEach, expect, it, vi } from "vitest";
import { jobs, productImages, products, users } from "@/infrastructure/db/schema";
import { createDisposableDatabase } from "../helpers/disposable-database";
import { fixtureCategoryId } from "../helpers/catalog-fixtures";

// Real transactions, object bytes and workers. Run the deferred failure only
// on a disposable database, never by altering the shared gallery or schema.
let fixture: Awaited<ReturnType<typeof createDisposableDatabase>>;
let token: string;
let storage: typeof import("@/modules/storage/service").storageService;
let productId: string;
let imageId: string;
let key: string;
const bytes = Buffer.from("only this exact legacy object");
const queue = "product-images";

beforeAll(async () => {
  vi.resetModules();
  fixture = await createDisposableDatabase();
  await fixture.migrateThrough();
  const db = fixture.connection;
  vi.doMock("@/infrastructure/db/client", () => ({ db, sql: fixture.client }));
  storage = (await import("@/modules/storage/service")).storageService;
  const { createSessionToken } = await import("@/modules/identity/service");
  const [admin] = await db
    .insert(users)
    .values({ role: "admin", email: "editor@merchant.test" })
    .returning();
  token = await createSessionToken(admin!.id);
});

beforeEach(async () => {
  productId = randomUUID();
  imageId = randomUUID();
  key = `products/${productId.toUpperCase()}/CoverPhoto.PNG`;
  const db = fixture.connection;
  await db
    .insert(products)
    .values({
      id: productId,
      title: "Test",
      slug: productId,
      categoryId: await fixtureCategoryId(db),
    });
  await db.insert(productImages).values({ id: imageId, productId, url: key });
  await storage.uploadFile({ key, buffer: bytes, contentType: "image/png" });
});

afterEach(async () => {
  vi.restoreAllMocks();
  await storage.deleteFile(key);
});

afterAll(async () => {
  vi.doUnmock("@/infrastructure/db/client");
  vi.resetModules();
  await fixture?.close();
});

async function detach() {
  const { DELETE } = await import("@/app/api/v1/admin/products/[id]/images/[imageId]/route");
  return DELETE(
    new NextRequest(`http://localhost/api/v1/admin/products/${productId}/images/${imageId}`, {
      method: "DELETE",
      headers: { authorization: `Bearer ${token}` },
    }),
    { params: Promise.resolve({ id: productId.toUpperCase(), imageId }) },
  );
}
const row = () =>
  fixture.connection.select().from(productImages).where(eq(productImages.id, imageId));
const tasks = async () =>
  (await fixture.connection.select().from(jobs).where(eq(jobs.queue, queue))).filter(
    (job) => job.payload.productId === productId,
  );

it("#275 A10: a deferred SQL failure preserves both the gallery and the exact private object", async () => {
  const sql = fixture.client;
  await sql`create function reject_detach() returns trigger language plpgsql as $$
    begin raise exception 'test-only failure at commit'; end $$`;
  await sql`create constraint trigger stop_detach after delete on product_images
    deferrable initially deferred for each row execute function reject_detach()`;
  const remove = vi.spyOn(storage, "deleteFile");
  try {
    const response = await detach();
    expect(response.status).toBe(500);
    expect((await response.json()).error.code).toBe("internal_error");
    expect(await row()).toMatchObject([{ url: key, sortOrder: 0 }]);
    expect(await tasks()).toHaveLength(0);
    expect.soft(remove).not.toHaveBeenCalled();
    expect(await storage.getObjectInfo(key)).not.toBeNull();
    expect(await storage.downloadFile(key)).toEqual(bytes);
  } finally {
    await sql`drop trigger stop_detach on product_images`;
  }
});

it("an unavailable store before detach leaves the row and bytes in place", async () => {
  vi.spyOn(storage, "getObjectInfo").mockRejectedValueOnce(new Error("unavailable"));
  const response = await detach();
  expect(response.status).toBe(503);
  expect((await response.json()).error.code).toBe("storage_not_configured");
  expect(await row()).toHaveLength(1);
  expect(await tasks()).toHaveLength(0);
  expect(await storage.downloadFile(key)).toEqual(bytes);
});

it("a failed post-commit deletion is explicit and the normal worker can finish it", async () => {
  const { defaultWorker } = await import("@/modules/jobs/worker");
  await import("@/modules/jobs/register-handlers");
  const remove = vi
    .spyOn(storage, "deleteFile")
    .mockRejectedValueOnce(new Error("object temporarily unavailable"));
  const response = await detach();
  expect(response.status).toBe(202);
  expect(await response.json()).toEqual({ data: { status: "cleanup_pending" } });
  expect(await row()).toHaveLength(0);
  expect(await storage.downloadFile(key)).toEqual(bytes);
  const [task] = await tasks();
  expect(task?.status).toBe("pending");
  await fixture.connection
    .update(jobs)
    .set({ scheduledAt: new Date(0) })
    .where(eq(jobs.id, task!.id));
  expect(await defaultWorker.drainQueue(queue)).toMatchObject({
    completedIds: [task!.id],
    failedIds: [],
  });
  expect(remove).toHaveBeenCalledTimes(2);
  expect(remove).toHaveBeenLastCalledWith(key);
  expect(await storage.getObjectInfo(key)).toBeNull();
  expect((await tasks())[0]!.status).toBe("completed");
});

it("never deletes an exact legacy key still used by another gallery row", async () => {
  const duplicate = randomUUID();
  await fixture.connection
    .insert(productImages)
    .values({ id: duplicate, productId, url: key, sortOrder: 1 });
  expect((await detach()).status).toBe(204);
  expect(await storage.downloadFile(key)).toEqual(bytes);
  imageId = duplicate;
  expect(await row()).toMatchObject([{ sortOrder: 0 }]);
  expect((await detach()).status).toBe(204);
  expect(await storage.getObjectInfo(key)).toBeNull();
});

it("a worker cannot claim an overdue task in the middle of the request's deletion", async () => {
  const { jobService } = await import("@/modules/jobs/service");
  const sql = fixture.client;
  // Model an overdue fast path without sleeping for a minute or mocking a clock.
  await sql`create function overdue_cleanup() returns trigger language plpgsql as $$
    begin new.scheduled_at := now() - interval '1 hour'; return new; end $$`;
  await sql`create trigger overdue before insert on jobs for each row
    when (new.queue = 'product-images') execute function overdue_cleanup()`;
  const remove = storage.deleteFile.bind(storage);
  let claim: string | undefined | null;
  vi.spyOn(storage, "deleteFile").mockImplementationOnce(async (path) => {
    // A separate transaction sees the committed task, not an uncommitted detach.
    expect((await tasks()).map((task) => task.status)).toEqual(["pending"]);
    claim = (await jobService.acquireNextJob(queue))?.id ?? null;
    await remove(path);
  });
  try {
    expect((await detach()).status).toBe(204);
    expect(claim).toBeNull();
    expect(await tasks()).toMatchObject([{ status: "completed", attempts: 0 }]);
  } finally {
    await sql`drop trigger overdue on jobs`;
  }
});

it("a worker replay rechecks references after reattachment", async () => {
  const { defaultWorker } = await import("@/modules/jobs/worker");
  await import("@/modules/jobs/register-handlers");
  const remove = vi.spyOn(storage, "deleteFile").mockRejectedValueOnce(new Error("unavailable"));
  expect((await detach()).status).toBe(202);
  const [task] = await tasks();
  const db = fixture.connection;
  await db.insert(productImages).values({ productId, url: key });
  await db
    .update(jobs)
    .set({ scheduledAt: new Date(0) })
    .where(eq(jobs.id, task!.id));
  expect(await defaultWorker.drainQueue(queue)).toMatchObject({ completedIds: [task!.id] });
  expect(remove).toHaveBeenCalledTimes(1);
  expect(await storage.downloadFile(key)).toEqual(bytes);
});

it("terminally rejects mismatched owners, buckets, external URLs and tasks before deleting", async () => {
  const { defaultWorker } = await import("@/modules/jobs/worker");
  await import("@/modules/jobs/register-handlers");
  const { jobService } = await import("@/modules/jobs/service");
  const remove = vi.spyOn(storage, "deleteFile");
  const payload = { productId, key, bucket: storage.defaultBucket };
  const bad = [
    { ...payload, productId: randomUUID() },
    { ...payload, bucket: `other-${payload.bucket}` },
    { ...payload, key: "https://images.example.test/x" },
    { ...payload, key: `products/${productId}/..` },
    payload,
  ];
  const ids = [];
  for (const data of bad) {
    ids.push(
      (
        await jobService.enqueue(
          queue,
          data === payload ? "wrong-task" : "delete-detached-image",
          data,
        )
      ).id,
    );
  }
  const result = await defaultWorker.drainQueue(queue);
  expect(result.failedIds.sort()).toEqual(ids.sort());
  expect(remove).not.toHaveBeenCalled();
  const records = await fixture.connection.select().from(jobs).where(eq(jobs.status, "failed"));
  expect(records).toHaveLength(ids.length);
  for (const record of records)
    expect(record).toMatchObject({ attempts: 1, lastError: "Job failed" });
  expect(await storage.downloadFile(key)).toEqual(bytes);
});
