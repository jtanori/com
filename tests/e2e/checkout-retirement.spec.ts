import { randomUUID } from "node:crypto";
import { eq, inArray } from "drizzle-orm";
import { expect, test, submitAndReturn } from "../helpers/legal-app";
import { fixtureCategoryId } from "../helpers/catalog-fixtures";
import { waitForStreamedContent } from "./helpers/streaming";
import {
  carts,
  cartItems,
  inventoryLevels,
  orders,
  payments,
  products,
  productVariants,
} from "../../src/infrastructure/db/schema";
import en from "../../messages/en.json";
import es from "../../messages/es-MX.json";

// Production checkout on an isolated database, with no outbound provider credentials.
test.use({ appScenario: "checkout" });

for (const [locale, messages, notice, link] of [
  ["en", en, "is no longer available", "Review cart"],
  ["es-MX", es, "ya no está disponible", "Revisar carrito"],
] as const) {
  test(`${locale}: retire a variant after opening checkout, remove it and order only the other line`, async ({
    page,
    legalApp,
  }) => {
    const db = legalApp.database;
    const productId = randomUUID();
    const cartId = randomUUID();
    const guestSessionId = `guest_${randomUUID()}`;
    const target = randomUUID();
    const other = randomUUID();
    const sku = `Retired-${target.slice(0, 8)}`;
    await db.insert(products).values({
      id: productId,
      title: "Two variants",
      slug: `test-${productId}`,
      categoryId: await fixtureCategoryId(db),
    });
    await db.insert(productVariants).values([
      { id: target, productId, name: "Former", sku, priceInCents: 1400, currency: "USD" },
      {
        id: other,
        productId,
        name: "Kept",
        sku: `Kept-${other.slice(0, 8)}`,
        priceInCents: 500,
        currency: "USD",
      },
    ]);
    await db
      .insert(inventoryLevels)
      .values(
        [target, other].map((variantId) => ({ variantId, totalStock: 4, availableStock: 4 })),
      );
    await db.insert(carts).values({ id: cartId, guestSessionId, currency: "USD" });
    await db.insert(cartItems).values([
      { cartId, variantId: target, quantity: 2 },
      { cartId, variantId: other, quantity: 1 },
    ]);
    await page
      .context()
      .addCookies([{ name: "commerce_guest_session", value: guestSessionId, url: legalApp.url }]);
    const privateText = `buyer-${randomUUID()}`;
    const fields = {
      email: `${privateText}@merchant.test`,
      fullName: "Fixture",
      line1: `5 ${privateText}`,
      city: "Nogales",
      state: "Sonora",
      postalCode: "84000",
      country: "MX",
    };
    const snapshot = async () => ({
      lines: await db
        .select()
        .from(cartItems)
        .where(eq(cartItems.cartId, cartId))
        .orderBy(cartItems.id),
      stock: await db
        .select()
        .from(inventoryLevels)
        .where(inArray(inventoryLevels.variantId, [target, other]))
        .orderBy(inventoryLevels.variantId),
      orders: await db.query.orders.findMany({
        where: eq(orders.guestEmail, fields.email),
        with: { items: true },
      }),
      payments: await db.select({ id: payments.id }).from(payments).orderBy(payments.id),
    });
    const before = await snapshot();
    const url = `${legalApp.url}/${locale}/checkout`;
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.name));
    const terms = page.locator('[name="acceptTerms"]');
    const privacy = page.locator('[name="acceptPrivacy"]');
    const form = page.locator("form").filter({ has: terms });
    const submit = form.getByRole("button", { name: messages.Checkout.placeOrder });
    async function fill() {
      for (const [name, value] of Object.entries(fields))
        await form.locator(`[name="${name}"]`).fill(value);
      await terms.check();
      await privacy.check();
    }
    await page.goto(url);
    await waitForStreamedContent(page);
    await fill();
    // Another session retires this exact SKU while the form is already open.
    await db.update(productVariants).set({ isActive: false }).where(eq(productVariants.id, target));
    const pending = page.waitForResponse(
      (res) => res.url() === url && res.request().method() === "POST",
    );
    await submit.click();
    const response = await pending;
    expect(response.status()).toBe(200);
    const body = await response.text();
    expect(body.includes(privateText) || body.includes(guestSessionId)).toBe(false);
    const alert = form.getByRole("alert");
    await expect(alert).toHaveAttribute("aria-live", "assertive");
    await expect(alert).toContainText(notice);
    await expect(alert).toContainText(sku);
    const review = alert.getByRole("link", { name: link });
    await expect(review).toHaveAttribute("href", `/${locale}/cart`);
    await expect(review).toBeFocused();
    await expect(page).toHaveURL(url);
    for (const [name, value] of Object.entries(fields))
      await expect(form.locator(`[name="${name}"]`)).toHaveValue(value);
    expect(await snapshot()).toEqual(before);
    expect((await page.context().cookies()).some((c) => c.name === "commerce_order_proofs")).toBe(
      false,
    );
    expect(legalApp.serverLogged(privateText)).toBe(false);
    await review.press("Enter");
    await expect(page).toHaveURL(`${legalApp.url}/${locale}/cart`);
    await waitForStreamedContent(page);
    await expect(page.getByText(sku, { exact: false })).toBeVisible();
    const itemId = before.lines.find((line) => line.variantId === target)!.id;
    const remove = page
      .locator("form")
      .filter({ has: page.locator(`input[name=itemId][value="${itemId}"]`) })
      .getByRole("button", { name: messages.Cart.remove });
    await remove.click();
    await expect(page.getByText(sku, { exact: false })).toHaveCount(0);
    expect((await snapshot()).lines).toEqual(
      before.lines.filter((line) => line.variantId === other),
    );
    await page.getByRole("link", { name: messages.Cart.checkout, exact: true }).click();
    await expect(page).toHaveURL(url);
    await waitForStreamedContent(page);
    await expect(form.getByRole("alert")).toHaveCount(0);
    await fill();
    await submitAndReturn(page, submit, `/${locale}`);
    await waitForStreamedContent(page);
    const after = await snapshot();
    expect(after.orders).toMatchObject([{ items: [{ variantId: other, quantity: 1 }] }]);
    expect(after.lines).toEqual([]);
    expect(after.stock.find((row) => row.variantId === target)).toMatchObject({
      availableStock: 4,
      reservedStock: 0,
    });
    expect(after.stock.find((row) => row.variantId === other)).toMatchObject({
      availableStock: 3,
      reservedStock: 1,
    });
    expect(after.payments).toHaveLength(before.payments.length + 1);
    const sessions = await db.query.payments.findMany({
      where: eq(payments.orderId, after.orders[0]!.id),
      columns: { status: true, provider: true, amountInCents: true, currency: true },
    });
    expect(sessions).toEqual([
      { status: "pending", provider: "stripe", amountInCents: 1_080, currency: "USD" },
    ]);
    expect(errors).toEqual([]);
  });
}
