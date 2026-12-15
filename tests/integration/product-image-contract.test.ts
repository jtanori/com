import { randomUUID } from "node:crypto";
import { testCategoryId } from "./helpers/catalog-fixtures";
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { eq, inArray } from "drizzle-orm";
import { db, sql } from "@/infrastructure/db/client";
import { productImages, products, productVariants, users } from "@/infrastructure/db/schema";
import { createSessionToken } from "@/modules/identity/service";
import { storageService } from "@/modules/storage/service";
import { commitCatalogImport, previewCatalogImport } from "@/modules/catalog/import/service";
import {
  GET as galleryGET,
  POST as uploadPOST,
} from "@/app/api/v1/admin/products/[id]/images/route";
import { DELETE as detachDELETE } from "@/app/api/v1/admin/products/[id]/images/[imageId]/route";
import { GET as publicImageGET } from "@/app/api/v1/products/[id]/images/[imageId]/route";
import { POST as createProduct } from "@/app/api/v1/admin/products/route";
import { loadProductPageData } from "@/app/[locale]/products/[slug]/product-data";
import { GET as productGET, PATCH } from "@/app/api/v1/admin/products/[id]/route";
import { GET as catalogGET } from "@/app/api/v1/catalog/products/[slug]/route";
import { generateMetadata } from "@/app/[locale]/products/[slug]/page";
import { absoluteUrl } from "@/modules/seo/site-url";

const BASE = "http://localhost:3000";
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
const suffix = randomUUID();
let adminId: string;
let adminToken: string;
let customerId: string;
let customerToken: string;
let categoryId: string;
let productId: string;
let otherProductId: string;
let variantId: string;
let slug: string;

// Spies observe the real MinIO adapter. Never stub successful object operations.
const uploadSpy = vi.spyOn(storageService, "uploadFile");
const deleteSpy = vi.spyOn(storageService, "deleteFile");
const downloadSpy = vi.spyOn(storageService, "downloadFile");

const mixed = (id: string) => id.slice(0, 2).toUpperCase() + id.slice(2);
const gallery = (id: string) => `/api/v1/admin/products/${id}/images`;
const publicPath = (id: string, imageId: string) => `/api/v1/products/${id}/images/${imageId}`;
const params = <T extends Record<string, string>>(values: T) => ({
  params: Promise.resolve(values),
});
const positions = (count: number) => Array.from({ length: count }, (_, i) => i);

function request(
  path: string,
  token?: string,
  init?: { method: string; body?: BodyInit; headers?: Record<string, string> },
) {
  return new NextRequest(`${BASE}${path}`, {
    ...init,
    headers: { ...(token && { authorization: `Bearer ${token}` }), ...init?.headers },
  });
}

function upload(id: string, token = adminToken) {
  return uploadPOST(
    request(gallery(id), token, {
      method: "POST",
      headers: { "content-type": "image/png" },
      body: PNG,
    }),
    params({ id }),
  );
}

function read(id: string, imageId: string) {
  return publicImageGET(request(publicPath(id, imageId)), params({ id, imageId }));
}

function detach(id: string, imageId: string, token = adminToken) {
  return detachDELETE(
    request(`${gallery(id)}/${imageId}`, token, { method: "DELETE" }),
    params({ id, imageId }),
  );
}

function rows(id = productId) {
  return db
    .select()
    .from(productImages)
    .where(eq(productImages.productId, id))
    .orderBy(productImages.sortOrder, productImages.id);
}

function externalImages(count: number) {
  return positions(count).map((sortOrder) => ({
    url: `https://example.test/legacy/${sortOrder}.png`,
    sortOrder,
  }));
}

async function seedGallery(count: number) {
  await db
    .insert(productImages)
    .values(externalImages(count).map((image) => ({ productId, ...image })));
}

function replacement(count: number) {
  return {
    title: "Replacement",
    categoryId,
    slug,
    variants: [{ id: variantId, name: "One", sku: slug, priceInCents: 200 }],
    images: externalImages(count),
  };
}

function replace(id: string, input: ReturnType<typeof replacement>) {
  return PATCH(
    request(`/api/v1/admin/products/${id}`, adminToken, {
      method: "PATCH",
      body: JSON.stringify(input),
    }),
    params({ id }),
  );
}

beforeAll(async () => {
  categoryId = await testCategoryId();
  const [admin, customer] = await db
    .insert(users)
    .values([
      { email: `image-admin-${suffix}@example.test`, role: "admin" },
      { email: `image-customer-${suffix}@example.test`, role: "customer" },
    ])
    .returning({ id: users.id });
  adminId = admin!.id;
  customerId = customer!.id;
  adminToken = await createSessionToken(adminId);
  customerToken = await createSessionToken(customerId);
});

beforeEach(async () => {
  // Ensure the three spellings differ even if the random UUID starts with digits.
  productId = `abc${randomUUID().slice(3)}`;
  otherProductId = randomUUID();
  slug = `image-contract-${productId}`;
  variantId = randomUUID();
  await db.insert(products).values([
    { id: productId, title: "Image contract", slug, categoryId },
    { id: otherProductId, title: "Other", slug: `other-${slug}`, categoryId },
  ]);
  await db
    .insert(productVariants)
    .values({ id: variantId, productId, name: "One", sku: slug, priceInCents: 200 });
});

afterEach(async () => {
  // Also clean up objects left by a failed assertion or a rolled-back upload.
  const ids = [productId, otherProductId, productId.replaceAll("-", "")];
  const keys = new Set(
    uploadSpy.mock.calls
      .map(([{ key }]) => key)
      .filter((key) => ids.some((id) => key.toLowerCase().startsWith(`products/${id}/`))),
  );
  try {
    const settled = await Promise.allSettled([
      ...Array.from(keys, async (key) => storageService.deleteFile(key)),
      sql`delete from jobs where queue = 'product-images'
        and payload->>'productId' in (${productId}, ${otherProductId})`,
      db.delete(products).where(inArray(products.id, [productId, otherProductId])),
    ]);
    const errors = settled.flatMap((result) =>
      result.status === "rejected" ? [result.reason] : [],
    );
    if (errors.length) throw new AggregateError(errors, "Gallery fixture cleanup failed");
  } finally {
    uploadSpy.mockClear();
    downloadSpy.mockClear();
    deleteSpy.mockClear();
  }
});

afterAll(async () => {
  uploadSpy.mockRestore();
  deleteSpy.mockRestore();
  downloadSpy.mockRestore();
  await db.delete(users).where(inArray(users.id, [adminId, customerId]));
});

describe("ISS-218 product image contract / #275 HIGH-07", () => {
  it.each(["lower", "upper", "mixed"])(
    "%s UUIDs: upload, gallery, API, PDP metadata and private bytes agree",
    async (spelling) => {
      const id =
        spelling === "upper"
          ? productId.toUpperCase()
          : spelling === "mixed"
            ? mixed(productId)
            : productId;
      const uploaded = await upload(id);
      expect(uploaded.status).toBe(201);
      const [image] = await rows();
      const key = image!.url;
      const path = publicPath(productId, image!.id);
      expect(key.startsWith(`products/${productId}/`)).toBe(true);
      expect(uploadSpy).toHaveBeenCalledTimes(1);
      expect((await uploaded.json()).data).toMatchObject({
        id: image!.id,
        url: path,
        sortOrder: 0,
      });
      const list = await galleryGET(request(gallery(id), adminToken), params({ id }));
      expect((await list.json()).data).toMatchObject([{ id: image!.id, url: path }]);
      for (const response of [
        await productGET(request(`/api/v1/admin/products/${id}`, adminToken), params({ id })),
        await catalogGET(request(`/api/v1/catalog/products/${slug}`), params({ slug })),
      ]) {
        const { data } = await response.json();
        expect(data.images).toMatchObject([{ id: image!.id, url: path }]);
        expect(JSON.stringify(data)).not.toContain(key);
      }
      const meta = await generateMetadata(params({ locale: "en", slug }));
      expect(meta.openGraph?.images).toMatchObject([{ url: absoluteUrl(path) }]);
      expect(meta.twitter?.images).toEqual([absoluteUrl(path)]);
      expect(JSON.stringify(meta)).not.toContain(key);

      const response = await read(id, image!.id.toUpperCase());
      expect(response.status).toBe(200);
      expect(response.headers.get("content-type")).toBe("image/png");
      expect(response.headers.get("cache-control")).toContain("public");
      expect(new Uint8Array(await response.arrayBuffer())).toEqual(PNG);
      expect(downloadSpy).toHaveBeenCalledWith(key);
      expect((await detach(id, image!.id.toUpperCase())).status).toBe(204);
      expect(deleteSpy).toHaveBeenCalledWith(key);
      expect(await rows()).toEqual([]);
      expect(await storageService.getObjectInfo(key)).toBeNull();
      expect((await read(id, image!.id)).status).toBe(404);
      expect(downloadSpy).toHaveBeenCalledTimes(1);
    },
  );

  it("compares UUIDs, not object keys: reads and detaches the exact legacy object and compacts", async () => {
    const key = `products/${mixed(productId)}/CoverPhoto.PNG`;
    const different = key.toLowerCase();
    await storageService.uploadFile({ key, buffer: Buffer.from(PNG), contentType: "image/png" });
    await storageService.uploadFile({ key: different, buffer: Buffer.from("different") });
    const [removed, remaining] = await db
      .insert(productImages)
      .values([
        { productId, url: key, sortOrder: 0 },
        { productId, url: different, sortOrder: 1 },
      ])
      .returning();
    const response = await read(productId.toUpperCase(), removed!.id);
    expect(response.headers.get("content-type")).toBe("image/png");
    expect(new Uint8Array(await response.arrayBuffer())).toEqual(PNG);
    expect(downloadSpy).toHaveBeenCalledWith(key);
    expect((await detach(productId, removed!.id)).status).toBe(204);
    expect(deleteSpy).toHaveBeenCalledWith(key);
    expect(await rows()).toEqual([{ ...remaining, sortOrder: 0 }]);
    expect(await storageService.getObjectInfo(key)).toBeNull();
    expect((await storageService.downloadFile(different)).toString()).toBe("different");
  });

  it("rejects a wrong pair and a matching row with another product's key without object access or writes", async () => {
    const key = `products/${otherProductId}/CoverPhoto.PNG`;
    await storageService.uploadFile({ key, buffer: Buffer.from(PNG), contentType: "image/png" });
    const [foreign, mismatched] = await db
      .insert(productImages)
      .values([
        { productId: otherProductId, url: key },
        { productId, url: key },
      ])
      .returning();
    const before = await db.query.products.findFirst({ where: eq(products.id, productId) });
    for (const image of [foreign!, mismatched!]) {
      const get = await read(productId.toUpperCase(), image.id);
      const remove = await detach(mixed(productId), image.id);
      expect.soft([get.status, remove.status]).toEqual([404, 404]);
    }
    expect.soft(downloadSpy).not.toHaveBeenCalled();
    expect.soft(deleteSpy).not.toHaveBeenCalled();
    expect.soft(await rows()).toEqual([mismatched]);
    expect(await rows(otherProductId)).toEqual([foreign]);
    expect(await db.query.products.findFirst({ where: eq(products.id, productId) })).toEqual(
      before,
    );
    expect(await storageService.getObjectInfo(key)).not.toBeNull();
  });

  it("a private object is not read for an archived product, but an admin can still detach it", async () => {
    expect((await upload(productId)).status).toBe(201);
    const [image] = await rows();
    await db.update(products).set({ isArchived: true }).where(eq(products.id, productId));
    expect((await read(productId, image!.id)).status).toBe(404);
    expect(downloadSpy).not.toHaveBeenCalled();
    expect((await detach(mixed(productId), image!.id)).status).toBe(204);
    expect(await storageService.getObjectInfo(image!.url)).toBeNull();
  });

  it("preserves external redirects and detach, while denying archived public reads", async () => {
    await seedGallery(1);
    const [image] = await rows();
    const redirect = await read(mixed(productId), image!.id);
    expect(redirect.status).toBe(302);
    expect(redirect.headers.get("location")).toBe(image!.url);
    await db.update(products).set({ isArchived: true }).where(eq(products.id, productId));
    expect((await read(productId, image!.id)).status).toBe(404);
    expect(await generateMetadata(params({ locale: "en", slug }))).toEqual({});
    expect((await detach(productId, image!.id)).status).toBe(204);
    expect(await rows()).toEqual([]);
    expect(downloadSpy).not.toHaveBeenCalled();
    expect(deleteSpy).not.toHaveBeenCalled();
  });

  it("checks authorization before validating UUIDs; malformed paths never reach storage", async () => {
    await seedGallery(1);
    const before = await rows();
    const imageId = before[0]!.id;
    for (const [token, status] of [
      ["", 401],
      [customerToken, 403],
    ] as const) {
      expect((await upload(productId, token)).status).toBe(status);
      expect((await detach(productId, imageId, token)).status).toBe(status);
      expect((await upload("bad", token)).status).toBe(status);
      expect((await detach("bad", imageId, token)).status).toBe(status);
      expect((await detach(productId, "bad", token)).status).toBe(status);
      expect((await galleryGET(request(gallery("bad"), token), params({ id: "bad" }))).status).toBe(
        status,
      );
    }
    const bad = productId.replaceAll("-", ""); // PostgreSQL also accepts this non-API spelling.
    for (const response of [
      await upload(bad),
      await detach(bad, imageId),
      await replace(bad, replacement(2)),
      await galleryGET(request(gallery(bad), adminToken), params({ id: bad })),
      await read(bad, imageId),
      await detach(productId, "not-an-id"),
      await read(productId, "not-an-id"),
    ]) {
      expect(response.status).toBe(400);
      expect((await response.json()).error.code).toBe("validation_error");
    }
    expect(uploadSpy).not.toHaveBeenCalled();
    expect(downloadSpy).not.toHaveBeenCalled();
    expect(deleteSpy).not.toHaveBeenCalled();
    expect(await rows()).toEqual(before);
  });
});

// Hold only this fixture's product row. The first writer will block on the FK
// or product update *after* obtaining the gallery lock. Require another backend
// to queue behind it, not just two resolved promises from one pool connection.
async function race<A, B>(first: () => Promise<A>, second: () => Promise<B>) {
  let a!: Promise<A>;
  let b!: Promise<B>;
  let advisoryWaiters = 0;
  try {
    await sql.begin(async (tx) => {
      const [barrier] =
        await tx`select pg_backend_pid() as pid from products where id = ${productId} for update`;
      async function waitForWriters(count: number) {
        await expect
          .poll(
            async () => {
              const waiting = await sql`
            with blocked as (
              select pid, wait_event, pg_blocking_pids(pid) as blockers
              from pg_stat_activity where datname = current_database() and wait_event_type = 'Lock'
            )
            select pid, wait_event from blocked w where ${barrier!.pid} = any(w.blockers)
              or exists (select 1 from blocked parent where parent.pid = any(w.blockers)
                         and ${barrier!.pid} = any(parent.blockers))`;
              advisoryWaiters = waiting.filter((row) => row.wait_event === "advisory").length;
              return waiting.length;
            },
            { timeout: 5000 },
          )
          .toBe(count);
      }
      a = first();
      await waitForWriters(1);
      b = second();
      await waitForWriters(2);
    });
  } finally {
    await Promise.allSettled([a, b]);
  }
  expect.soft(advisoryWaiters).toBe(1);
  return [await a, await b] as const;
}

describe("#275 HIGH-07 independent gallery writers", () => {
  it.each(["admin", "import"])("%s create compacts omitted ranks in input order", async (via) => {
    const newSlug = `created-${slug}`;
    const input = {
      title: "New gallery",
      slug: newSlug,
      variants: [{ name: "One", sku: newSlug, priceInCents: 100 }],
      images: externalImages(3).map(({ url }) => ({ url })),
    };
    try {
      if (via === "admin") {
        const response = await createProduct(
          request("/api/v1/admin/products", adminToken, {
            method: "POST",
            body: JSON.stringify({ ...input, categoryId }),
          }),
          params({}),
        );
        expect(response.status).toBe(201);
        expect((await response.json()).data.images).toMatchObject(externalImages(3));
      } else {
        const file = {
          filename: "new.json",
          text: JSON.stringify([input]),
          defaultCategoryId: categoryId,
        };
        const preview = await previewCatalogImport(file);
        expect(preview.ok).toBe(true);
        const commit = await commitCatalogImport({
          ...file,
          actorId: adminId,
          expectedPlanHash: preview.planHash,
          previewId: randomUUID(),
        });
        expect(commit.ok).toBe(true);
      }
      const [created] = await db.select().from(products).where(eq(products.slug, newSlug));
      expect(await rows(created!.id)).toMatchObject(externalImages(3));
    } finally {
      await db.delete(products).where(eq(products.slug, newSlug));
    }
  });

  it("orders legacy ties by UUID for gallery, PDP and metadata before an append compacts them", async () => {
    const images = externalImages(3);
    const ids = images.map(() => randomUUID()).sort();
    await db.insert(productImages).values(
      images
        .map((image, i) => ({
          ...image,
          id: ids[i]!,
          productId,
          sortOrder: 12,
        }))
        .reverse(),
    );
    const galleryResponse = await galleryGET(
      request(gallery(productId), adminToken),
      params({ id: productId }),
    );
    const urls = images.map(({ url }) => url);
    expect((await galleryResponse.json()).data.map((image: { url: string }) => image.url)).toEqual(
      urls,
    );
    expect.soft((await loadProductPageData(slug))!.images.map((image) => image.url)).toEqual(urls);
    const meta = await generateMetadata(params({ locale: "en", slug }));
    expect.soft(meta.twitter?.images).toEqual(urls);
    expect((await upload(productId)).status).toBe(201);
    const saved = await rows();
    expect(saved.slice(0, 3)).toMatchObject(images);
    expect(saved[3]!.sortOrder).toBe(3);
  });

  it.each(["patch", "import"])(
    "%s persists dense stable positions without a later append",
    async (via) => {
      const input = replacement(4);
      input.images.forEach((image, i) => {
        image.sortOrder = [12, 4, 4, -1][i]!;
      });
      const expected = [3, 1, 2, 0].map((index, sortOrder) => ({
        url: input.images[index]!.url,
        sortOrder,
      }));
      if (via === "patch") {
        const response = await replace(mixed(productId), input);
        expect(response.status).toBe(200);
        expect((await response.json()).data.images).toMatchObject(expected);
      } else {
        const file = { filename: "images.json", text: JSON.stringify([input]) };
        const preview = await previewCatalogImport(file);
        expect(preview.ok).toBe(true);
        const normalized = await previewCatalogImport({
          ...file,
          text: JSON.stringify([{ ...input, images: expected }]),
        });
        expect.soft(preview.planHash).toBe(normalized.planHash);
        const commit = await commitCatalogImport({
          ...file,
          actorId: adminId,
          expectedPlanHash: preview.planHash,
          previewId: randomUUID(),
        });
        expect(commit.ok).toBe(true);
      }
      expect(await rows()).toMatchObject(expected);
      const before = await rows();
      const withoutImages = { ...input, images: undefined };
      const preserved = await PATCH(
        request(`/api/v1/admin/products/${productId}`, adminToken, {
          method: "PATCH",
          body: JSON.stringify(withoutImages),
        }),
        params({ id: productId }),
      );
      expect(preserved.status).toBe(200);
      expect(await rows()).toEqual(before);
      expect((await replace(productId, replacement(0))).status).toBe(200);
      expect(await rows()).toHaveLength(0);
    },
  );

  it("a replacement queued behind an upload is compact even when it commits last", async () => {
    await seedGallery(9);
    const input = replacement(10);
    input.images.forEach((image) => {
      image.sortOrder = 4;
    });
    const [add, patch] = await race(
      () => upload(mixed(productId)),
      () => replace(productId.toUpperCase(), input),
    );
    expect([add.status, patch.status]).toEqual([201, 200]);
    expect(await rows()).toMatchObject(externalImages(10));
    expect(uploadSpy).toHaveBeenCalledTimes(1);
    expect(deleteSpy).not.toHaveBeenCalled();
  });

  it("checks the cap when import commits before an upload", async () => {
    const input = replacement(10);
    input.images.forEach((image) => {
      image.sortOrder = 4;
    });
    const file = { filename: "images.json", text: JSON.stringify([input]) };
    const preview = await previewCatalogImport(file);
    expect(preview.ok).toBe(true);
    const [commit, add] = await race(
      () =>
        commitCatalogImport({
          ...file,
          actorId: adminId,
          expectedPlanHash: preview.planHash,
          previewId: randomUUID(),
        }),
      () => upload(productId.toUpperCase()),
    );
    expect(commit.ok).toBe(true);
    expect(add.status).toBe(422);
    expect(uploadSpy).not.toHaveBeenCalled();
    expect(await rows()).toMatchObject(externalImages(10));
  });

  it.each(["same", "mixed"])(
    "serializes %s-case uploads at nine: one 201, one 422, positions 0–9",
    async (spelling) => {
      await seedGallery(9);
      const responses = await race(
        () => upload(productId),
        () => upload(spelling === "same" ? productId : productId.toUpperCase()),
      );
      expect.soft(responses.map((r) => r.status).sort()).toEqual([201, 422]);
      expect.soft((await rows()).map((r) => r.sortOrder)).toEqual(positions(10));
      expect(uploadSpy).toHaveBeenCalledTimes(1);
      expect((await responses[1].json()).error.code).toBe("image_limit_reached");
    },
  );

  it("serializes mixed-case removal then append, with no gap or duplicate", async () => {
    await seedGallery(9);
    const [removed] = await rows();
    const [remove, add] = await race(
      () => detach(mixed(productId), removed!.id),
      () => upload(productId.toUpperCase()),
    );
    expect([remove.status, add.status]).toEqual([204, 201]);
    const saved = await rows();
    expect(saved.some((r) => r.id === removed!.id)).toBe(false);
    expect(saved.map((r) => r.sortOrder)).toEqual(positions(9));
    expect(saved.at(-1)!.id).toBe((await add.json()).data.id);
  });

  it("an append follows the normalized positions of a tied and sparse replacement", async () => {
    const id = mixed(productId);
    const input = replacement(9);
    input.images.forEach((image, index) => {
      image.sortOrder = index < 3 ? 0 : index + 1;
    });
    const [patch, add] = await race(
      () => replace(id, input),
      () => upload(productId),
    );
    expect([patch.status, add.status]).toEqual([200, 201]);
    const saved = await rows();
    expect(saved.map((r) => r.sortOrder)).toEqual(positions(10));
    expect(saved.slice(0, 9)).toMatchObject(externalImages(9));
    expect(saved[9]!.id).toBe((await add.json()).data.id);
  });

  it("checks the cap after a mixed-case PATCH replaces the gallery", async () => {
    await seedGallery(9);
    const id = mixed(productId);
    const [patch, add] = await race(
      () => replace(id, replacement(10)),
      () => upload(productId),
    );
    expect.soft([patch.status, add.status]).toEqual([200, 422]);
    expect
      .soft((await rows()).map(({ url, sortOrder }) => ({ url, sortOrder })))
      .toEqual(externalImages(10));
    expect(uploadSpy).not.toHaveBeenCalled();
  });

  it("never switches galleries if a slug is reassigned while import waits for its lock", async () => {
    const file = {
      filename: "moving.json",
      text: JSON.stringify([
        {
          ...replacement(2),
          variants: [{ name: "New", sku: `new-${slug}`, priceInCents: 300 }],
        },
      ]),
    };
    let commit!: ReturnType<typeof commitCatalogImport>;
    try {
      await sql.begin(async (gate) => {
        for (const id of [productId, otherProductId].sort()) {
          await gate`select pg_advisory_xact_lock(hashtextextended(${id}, 0))`;
        }
        const [barrier] = await gate`select pg_backend_pid() as pid`;
        // Exercise the service without the extra signed-plan check. The
        // writer lock must cover its real target even without a preview.
        commit = commitCatalogImport({
          ...file,
          actorId: adminId,
          previewId: randomUUID(),
          confirmDeactivations: true,
        });
        await expect
          .poll(async () => {
            const waiting = await sql`select pid from pg_stat_activity
            where datname = current_database() and wait_event = 'advisory'
            and ${barrier!.pid} = any(pg_blocking_pids(pid))`;
            return waiting.length;
          })
          .toBe(1);
        await gate`update products set slug = ${`moved-${slug}`} where id = ${productId}`;
        await gate`update products set slug = ${slug} where id = ${otherProductId}`;
      });
    } finally {
      await commit;
    }
    expect.soft(await commit).toMatchObject({ ok: false, issues: [{ code: "preview_stale" }] });
    expect(await rows()).toHaveLength(0);
    expect(await rows(otherProductId)).toHaveLength(0);
  });

  it("an earlier mixed-case upload makes the import preview stale under the shared lock", async () => {
    const file = { filename: "images.json", text: JSON.stringify([replacement(2)]) };
    const preview = await previewCatalogImport(file);
    expect(preview.ok).toBe(true);
    const [add, commit] = await race(
      () => upload(mixed(productId)),
      () =>
        commitCatalogImport({
          ...file,
          actorId: adminId,
          expectedPlanHash: preview.planHash,
          previewId: randomUUID(),
        }),
    );
    expect(add.status).toBe(201);
    expect(commit).toMatchObject({ ok: false, issues: [{ code: "preview_stale" }] });
    expect(await rows()).toMatchObject([{ id: (await add.json()).data.id, sortOrder: 0 }]);
  });
});
