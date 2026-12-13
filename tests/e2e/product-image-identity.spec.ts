import { randomBytes, randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { test, expect } from "../helpers/legal-app";
import { waitForStreamedContent } from "./helpers/streaming";
import {
  productImages,
  products,
  productVariants,
  sessions,
  users,
} from "../../src/infrastructure/db/schema";
import { signSessionToken } from "../../src/modules/auth/session-token";
import { storageService } from "../../src/modules/storage/service";

// One pixel, uploaded as multipart through the real HTTP route. This exercises
// references and object bytes, not a theme's rendering or cache withdrawal.
const png = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGNovxwGAAOVAbFTfVhbAAAAAElFTkSuQmCC",
  "base64",
);

test("a mixed-case upload has one stable URL in the editor, product metadata and JSON-LD", async ({
  page,
  legalApp,
}) => {
  const db = legalApp.database;
  const id = `abc${randomUUID().slice(3)}`;
  const slug = `gallery-${id}`;
  await db.insert(products).values({ id, slug, title: "Gallery fixture" });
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

  const gallery = `/api/v1/admin/products/AB${id.slice(2)}/images`;
  try {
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
  } finally {
    // The app fixture drops the database, not its MinIO objects.
    const leftovers = await db.select().from(productImages).where(eq(productImages.productId, id));
    for (const { url } of leftovers) {
      if (url.toLowerCase().startsWith(`products/${id}/`)) await storageService.deleteFile(url);
    }
  }
});
