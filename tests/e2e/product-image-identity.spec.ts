import { randomBytes, randomUUID } from "node:crypto";
import { S3Client, paginateListObjectsV2 } from "@aws-sdk/client-s3";
import { eq, sql } from "drizzle-orm";
import { test as base, expect } from "../helpers/legal-app";
import { fixtureCategoryId } from "../helpers/catalog-fixtures";
import { waitForStreamedContent } from "./helpers/streaming";
import {
  jobs,
  productImages,
  products,
  productVariants,
  sessions,
  users,
} from "../../src/infrastructure/db/schema";
import { signSessionToken } from "../../src/modules/auth/session-token";
import { storageService } from "../../src/modules/storage/service";
import en from "../../messages/en.json";
import es from "../../messages/es-MX.json";

// One pixel, uploaded as multipart through the real HTTP route. This exercises
// references and object bytes, not a theme's rendering or cache withdrawal.
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGNovxwGAAOVAbFTfVhbAAAAAElFTkSuQmCC",
  "base64",
);

// An upload may commit bytes before SQL fails, or detach may commit before
// deletion. In either case there is no product_images row to discover the key.
async function cleanGallery(id: string) {
  const endpoint = process.env.S3_ENDPOINT || "http://localhost:9002";
  if (!["localhost", "127.0.0.1", "[::1]"].includes(new URL(endpoint).hostname)) {
    throw new Error("Gallery fixture requires a loopback test bucket");
  }
  const client = new S3Client({
    endpoint,
    region: process.env.S3_REGION || "us-east-1",
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID || "commerce",
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || "commerce-dev",
    },
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE !== "false",
  });
  try {
    const prefix = `products/${id}/`;
    const keys: string[] = [];
    for await (const page of paginateListObjectsV2(
      { client },
      { Bucket: storageService.defaultBucket, Prefix: prefix },
    )) {
      for (const { Key } of page.Contents ?? []) if (Key?.startsWith(prefix)) keys.push(Key);
    }
    const settled = await Promise.allSettled(keys.map((key) => storageService.deleteFile(key)));
    const errors = settled.flatMap((result) =>
      result.status === "rejected" ? [result.reason] : [],
    );
    if (errors.length) throw new AggregateError(errors, "Gallery fixture object deletion failed");
  } finally {
    client.destroy();
  }
}

const test = base.extend<{ gallery: { id: string; slug: string; token: string } }>({
  gallery: async ({ page, legalApp }, use) => {
    const db = legalApp.database;
    const id = `abc${randomUUID().slice(3)}`;
    const slug = `gallery-${id}`;
    await db
      .insert(products)
      .values({ id, slug, title: "Gallery fixture", categoryId: await fixtureCategoryId(db) });
    await db
      .insert(productVariants)
      .values({ productId: id, name: "One", sku: slug, priceInCents: 100 });
    const [admin] = await db
      .insert(users)
      .values({ email: `${slug}@example.test`, role: "admin" })
      .returning();
    const token = randomBytes(32).toString("hex");
    await db
      .insert(sessions)
      .values({ userId: admin!.id, token, expiresAt: new Date(Date.now() + 600000) });
    await page
      .context()
      .addCookies([
        { name: "commerce_session_user", value: signSessionToken(token), url: legalApp.url },
      ]);

    try {
      await use({ id, slug, token });
    } finally {
      // The server always writes canonical lowercase product prefixes. The
      // explicit uppercase legacy key below also has its own finally block.
      await cleanGallery(id);
    }
  },
});

test.use({ appScenario: "gallery" });

test("a mixed-case upload has one stable URL in the editor, product metadata and JSON-LD", async ({
  page,
  legalApp,
  gallery: { id, slug, token },
}) => {
  const db = legalApp.database;
  const gallery = `/api/v1/admin/products/AB${id.slice(2)}/images`;
  const response = await page.request.post(gallery, {
    multipart: {
      file: { name: "CoverPhoto.PNG", mimeType: "image/png", buffer: png },
      altText: "Front cover",
    },
  });
  expect(response.status()).toBe(201);
  const { data } = await response.json();
  const path = `/api/v1/products/${id}/images/${data.id}`;
  expect(data.url).toBe(path);
  const [image] = await db.select().from(productImages).where(eq(productImages.productId, id));
  expect(image!.url.startsWith(`products/${id}/`)).toBe(true);
  const list = await page.request.get(gallery);
  expect(list.status()).toBe(200);
  expect((await list.json()).data).toMatchObject([{ url: path, altText: "Front cover" }]);
  await page.goto(`/en/admin/products/${id.toUpperCase()}/edit`);
  await waitForStreamedContent(page);
  await page.getByTestId("edit-tab-images").click();
  await expect(page.getByText("Front cover", { exact: true })).toBeVisible();

  await page.context().clearCookies();
  const pageResponse = await page.goto(`/es-MX/products/${slug}`);
  expect(pageResponse?.status()).toBe(200);
  expect(await pageResponse!.text()).not.toContain(image!.url);
  await waitForStreamedContent(page);
  const absolute = `${legalApp.url}${path}`;
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", absolute);
  await expect(page.locator('meta[name="twitter:image"]')).toHaveAttribute("content", absolute);
  const graph = JSON.parse((await page.locator("#pdp-product-json-ld").textContent())!)["@graph"];
  expect(graph.find((node: { "@type": string }) => node["@type"] === "Product").image).toEqual([
    absolute,
  ]);
  const publicImage = await page.request.get(path);
  expect(publicImage.status()).toBe(200);
  expect(publicImage.headers()["content-type"]).toBe("image/png");
  expect(await publicImage.body()).toEqual(png);
  const detached = await page.request.delete(`${gallery}/${data.id.toUpperCase()}`, {
    headers: { authorization: `Bearer ${signSessionToken(token)}` },
  });
  expect(detached.status()).toBe(204);
  expect(await storageService.getObjectInfo(image!.url)).toBeNull();
});

for (const [locale, labels] of [
  ["en", en.Admin],
  ["es-MX", es.Admin],
] as const) {
  test(`${locale} editor distinguishes rollback from committed detach needing cleanup`, async ({
    page,
    legalApp,
    gallery: { id },
  }) => {
    const db = legalApp.database;
    const imageId = randomUUID();
    const key = `products/${id.toUpperCase()}/CoverPhoto.PNG`;
    const remote = `https://images.example.test/${id}/Back.JPG`;
    try {
      await storageService.uploadFile({ key, buffer: png, contentType: "image/png" });
      await db.insert(productImages).values([
        { id: imageId, productId: id, url: key, sortOrder: 0 },
        { productId: id, url: remote, sortOrder: 1 },
      ]);
      await page.goto(`/${locale}/admin/products/${id}/edit`);
      await waitForStreamedContent(page);
      await page.getByTestId("edit-tab-images").click();
      const panel = page.getByTestId("product-images-panel");
      const front = panel.getByRole("button", { name: /CoverPhoto\.PNG/ });
      const back = panel.getByRole("button", { name: /Back\.JPG/ });
      async function remove(button: typeof front, status: number) {
        const response = page.waitForResponse(
          (r) => r.request().method() === "DELETE" && r.url().includes(`/products/${id}/images/`),
        );
        await button.click();
        expect((await response).status()).toBe(status);
      }
      // Fail actual SQL in this worker's disposable database: first at
      // detach commit, then while acknowledging the already deleted bytes.
      await db.execute(sql`create or replace function stop_image_write() returns trigger language plpgsql as $$
        begin raise exception 'test-only gallery failure'; end $$`);
      await db.execute(sql`create constraint trigger block_detach after delete on product_images
        deferrable initially deferred for each row execute function stop_image_write()`);
      await remove(front, 500);
      await expect(panel.getByRole("alert")).toHaveText(labels.imageRemoveFailed);
      await expect(front).toBeVisible();
      expect(await storageService.downloadFile(key)).toEqual(png);
      await db.execute(sql`drop trigger block_detach on product_images`);
      await db.execute(sql`create trigger block_receipt before update on jobs for each row
        when (new.queue='product-images' and new.status='completed') execute function stop_image_write()`);
      await remove(front, 202);
      await expect(panel.getByTestId("image-saved")).toHaveRole("status");
      await expect(panel.getByTestId("image-saved")).toHaveText(labels.imageCleanupPending);
      await expect(panel.getByRole("alert")).toHaveCount(0);
      await expect(front).toHaveCount(0);
      expect(
        await db.select().from(productImages).where(eq(productImages.productId, id)),
      ).toMatchObject([{ url: remote, sortOrder: 0 }]);
      const rows = await db.select().from(jobs).where(eq(jobs.queue, "product-images"));
      expect(rows.filter((task) => task.payload.productId === id)).toMatchObject([
        { status: "pending" },
      ]);
      expect(await storageService.getObjectInfo(key)).toBeNull();
      await db.execute(sql`drop trigger block_receipt on jobs`);
      await remove(back, 204);
      await expect(panel.getByTestId("image-saved")).toHaveText(labels.imageRemoved);
      await expect(back).toHaveCount(0);
    } finally {
      await storageService.deleteFile(key);
    }
  });
}

test("await a detach receipt once; do not infer success from an unrelated 200 page", async ({
  page,
  legalApp,
  gallery: { id },
}) => {
  const db = legalApp.database;
  const imageId = randomUUID();
  const url = `https://images.example.test/${id}/Back.JPG`;
  await db.insert(productImages).values({ id: imageId, productId: id, url, sortOrder: 0 });
  await page.goto(`/en/admin/products/${id}/edit`);
  await waitForStreamedContent(page);
  await page.getByTestId("edit-tab-images").click();
  const panel = page.getByTestId("product-images-panel");
  const remove = panel.getByRole("button", { name: /Back\.JPG/ });
  const path = `/api/v1/admin/products/${id}/images/${imageId}`;
  let release!: () => void;
  const gate = new Promise<void>((resolve) => (release = resolve));
  await page.route(
    path,
    async (route) => {
      await gate;
      await route.fulfill({ status: 200, contentType: "text/html", body: "Sign in" });
    },
    { times: 1 },
  );
  const request = page.waitForRequest((req) => req.method() === "DELETE");
  await remove.click();
  await request;
  try {
    expect.soft(await remove.isDisabled()).toBe(true);
    expect.soft(await panel.locator('input[type="file"]').isDisabled()).toBe(true);
  } finally {
    release();
  }
  await expect(panel.getByRole("alert")).toHaveText(en.Admin.imageRemoveFailed);
  await expect(panel.getByTestId("image-saved")).toHaveCount(0);
  await expect(remove).toBeEnabled();
  expect(
    await db.select().from(productImages).where(eq(productImages.productId, id)),
  ).toMatchObject([{ id: imageId, url }]);
});
