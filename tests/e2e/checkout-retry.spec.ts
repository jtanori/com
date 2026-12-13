import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { expect, test, submitAndReturn } from "../helpers/legal-app";
import { fixtureCategoryId } from "../helpers/catalog-fixtures";
import { waitForStreamedContent } from "./helpers/streaming";
import {
  cartItems,
  carts,
  inventoryLevels,
  orders,
  products,
  productVariants,
  storeCurrencySettings,
} from "../../src/infrastructure/db/schema";
import en from "../../messages/en.json";
import es from "../../messages/es-MX.json";

// The local HTTP capture replies with JSON null once per provider key. Only
// reusing the original key can produce a usable session on the second POST.
test.use({ appScenario: "checkout-retry" });

for (const [locale, messages] of [
  ["en", en],
  ["es-MX", es],
] as const) {
  test(`${locale}: announce an unknown session result, then recover the same order`, async ({
    page,
    legalApp,
  }) => {
    const db = legalApp.database;
    const productId = randomUUID(),
      variantId = randomUUID(),
      cartId = randomUUID(),
      guestSessionId = randomUUID();
    const title = "Payment retry fixture";
    await db
      .insert(products)
      .values({ id: productId, slug: productId, title, categoryId: await fixtureCategoryId(db) });
    await db.insert(productVariants).values({
      id: variantId,
      productId,
      name: "Standard",
      sku: variantId,
      priceInCents: 1000,
      currency: "USD",
    });
    await db.insert(inventoryLevels).values({ variantId, totalStock: 4, availableStock: 4 });
    await db.insert(carts).values({ id: cartId, guestSessionId, currency: "USD" });
    await db.insert(cartItems).values({ cartId, variantId, quantity: 1 });
    await page
      .context()
      .addCookies([{ name: "commerce_guest_session", value: guestSessionId, url: legalApp.url }]);
    const email = `buyer-${randomUUID()}@merchant.test`;
    const saved = () =>
      db.query.orders.findMany({ where: eq(orders.guestEmail, email), with: { payments: true } });
    const stock = () =>
      db.query.inventoryLevels.findFirst({ where: eq(inventoryLevels.variantId, variantId) });
    const lines = () => db.select().from(cartItems).where(eq(cartItems.cartId, cartId));
    const hasProof = async () =>
      (await page.context().cookies()).some((c) => c.name === "commerce_order_proofs");
    const checkout = `/${locale}/checkout`;
    await page.goto(checkout);
    const submit = page.getByRole("button", { name: messages.Checkout.placeOrder, exact: true });
    const fill = async () => {
      await waitForStreamedContent(page);
      await expect(submit).toBeEnabled();
      for (const [name, value] of Object.entries({
        email,
        fullName: "Fixture",
        line1: "Calle 1",
        city: "Nogales",
        state: "Sonora",
        postalCode: "84000",
        country: "MX",
      })) {
        await page.locator(`main input[name="${name}"]`).fill(value);
      }
      await page.locator('[name="acceptTerms"]').check();
      await page.locator('[name="acceptPrivacy"]').check();
    };
    let unexpected = false;
    await page.route("https://checkout.example.test/**", async (route) => {
      unexpected = true;
      await route.abort();
    });
    await fill();
    await submit.click();
    const notice = page.getByTestId("payment-error");
    await expect(notice).toHaveText(messages.Checkout.paymentPending);
    await expect(notice).toHaveAttribute("role", "alert");
    await expect(notice).toHaveAttribute("aria-live", "assertive");
    await expect(page).toHaveURL(`${legalApp.url}${checkout}?payment=payment_pending`);
    expect(unexpected).toBe(false);
    expect(await hasProof()).toBe(false);
    expect(await lines()).toMatchObject([{ quantity: 1 }]);
    const pending = await saved();
    expect(pending).toMatchObject([
      { status: "pending_payment", totalInCents: 1660, payments: [] },
    ]);
    expect(await stock()).toMatchObject({ reservedStock: 1, availableStock: 3 });
    // A new shipping policy cannot change the saved attempt. Just like the
    // two receipt pages, the drawer must suppress a fresh quote for a retry.
    const profile = await db.query.storeCurrencySettings.findFirst();
    try {
      await db
        .update(storeCurrencySettings)
        .set({ shippingPolicies: { USD: { freeThresholdInCents: 1000, standardInCents: 500 } } })
        .where(eq(storeCurrencySettings.id, 1));
      await page.goto(checkout);
      await waitForStreamedContent(page);
      await expect(page.getByTestId("cart-shipping")).toHaveCount(0);
      await page.getByTestId("cart-drawer-trigger").click();
      const drawer = page.getByTestId("cart-drawer");
      await expect(drawer).toHaveAttribute("aria-busy", "false");
      await expect(drawer.getByTestId("cart-subtotal")).toBeVisible();
      await expect(drawer).not.toContainText(messages.Cart.unlockedFreeShipping);
      await expect(drawer).not.toContainText(messages.Cart.freeShipping);
      await drawer.locator("[data-cart-drawer-close]").click();
      await fill();
      await submitAndReturn(page, submit, `/${locale}`);
    } finally {
      await db
        .update(storeCurrencySettings)
        .set({ shippingPolicies: profile!.shippingPolicies })
        .where(eq(storeCurrencySettings.id, 1));
    }
    expect(await hasProof()).toBe(true);
    expect(await lines()).toEqual([]);
    expect(await saved()).toMatchObject([
      {
        id: pending[0]!.id,
        status: "pending_payment",
        payments: [{ status: "pending", amountInCents: 1660, currency: "USD" }],
      },
    ]);
    expect(await stock()).toMatchObject({ reservedStock: 1, availableStock: 3 });
  });
}
