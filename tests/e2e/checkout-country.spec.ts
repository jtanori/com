import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { expect, test, submitAndReturn } from "../helpers/legal-app";
import { fixtureCategoryId } from "../helpers/catalog-fixtures";
import {
  cartItems,
  carts,
  inventoryLevels,
  orders,
  payments,
  products,
  productVariants,
} from "../../src/infrastructure/db/schema";
import { waitForStreamedContent } from "./helpers/streaming";
import en from "../../messages/en.json";
import es from "../../messages/es-MX.json";

// A real app, signed order proof, clean demo legal state, and no outbound provider keys.
test.use({ appScenario: "checkout" });

for (const [locale, messages, corrected, expected] of [
  ["en", en.Checkout, " mx ", "MX"],
  ["es-MX", es.Checkout, "US", "US"],
] as const) {
  test(`${locale}: correct an invalid country inline and place exactly one order`, async ({
    page,
    legalApp,
  }) => {
    const db = legalApp.database;
    const id = randomUUID();
    const guestSessionId = `guest_${id}`;
    const cartId = randomUUID();
    const variantId = randomUUID();
    await db.insert(products).values({
      id,
      slug: `country-${id}`,
      title: "Country validation fixture",
      categoryId: await fixtureCategoryId(db),
    });
    await db
      .insert(productVariants)
      .values({
        id: variantId,
        productId: id,
        name: "Standard",
        sku: id,
        priceInCents: 800,
        currency: "USD",
      });
    await db.insert(inventoryLevels).values({ variantId, totalStock: 4, availableStock: 4 });
    await db.insert(carts).values({ id: cartId, guestSessionId, currency: "USD" });
    await db.insert(cartItems).values({ cartId, variantId, quantity: 2 });
    await page
      .context()
      .addCookies([{ name: "commerce_guest_session", value: guestSessionId, url: legalApp.url }]);

    const personal = `private-${randomUUID()}`;
    const values = {
      email: `${personal}@example.test`,
      fullName: "Test Shopper",
      line1: `5 ${personal}`,
      city: "Nogales",
      state: "Sonora",
      postalCode: "84000",
    };
    const checkout = `/${locale}/checkout`;
    const snapshot = async () => ({
      items: await db.select().from(cartItems).where(eq(cartItems.cartId, cartId)),
      stock: await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, variantId)),
      orders: await db
        .select({ id: orders.id })
        .from(orders)
        .where(eq(orders.guestEmail, values.email)),
      payments: await db.select({ id: payments.id }).from(payments).orderBy(payments.id),
    });
    const before = await snapshot();
    let leaked = false;
    page.on("request", (request) => {
      if (request.url().includes(personal)) leaked = true;
    });
    page.on("console", (message) => {
      if (message.text().includes(personal)) leaked = true;
    });
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.name));
    await page.goto(checkout);
    await waitForStreamedContent(page);
    const country = page.locator('input[name="country"]');
    const terms = page.locator('[name="acceptTerms"]');
    const privacy = page.locator('[name="acceptPrivacy"]');
    const form = page.locator("form").filter({ has: terms });
    const submit = form.getByRole("button", { name: messages.placeOrder });
    await expect(country).toHaveValue("");
    await expect(country).toHaveAccessibleName(new RegExp(messages.country));
    await expect(country).toHaveAttribute("required", "");
    await expect(terms).not.toBeChecked();
    await expect(privacy).not.toBeChecked();
    for (const [name, value] of Object.entries(values))
      await form.locator(`[name="${name}"]`).fill(value);
    await terms.check();
    await privacy.check();
    const assertCountryError = async () => {
      await expect(country).toBeFocused();
      await expect(country).toHaveAttribute("aria-invalid", "true");
      await expect(country).toHaveAccessibleDescription(new RegExp(messages.countryInvalid));
      await expect(form.getByRole("alert")).toHaveText(messages.countryInvalid);
      await expect(page).toHaveURL(`${legalApp.url}${checkout}`);
      for (const [name, value] of Object.entries(values))
        await expect(form.locator(`[name="${name}"]`)).toHaveValue(value);
      expect(await snapshot()).toEqual(before);
      expect(
        (await page.context().cookies()).some((cookie) => cookie.name === "commerce_order_proofs"),
      ).toBe(false);
      expect(leaked).toBe(false);
      expect(legalApp.serverLogged(personal)).toBe(false);
      expect(errors).toEqual([]);
    };

    // Native required validation and a bypassed HTML form must both be recoverable.
    await submit.click();
    await assertCountryError();
    await form.evaluate((el) => {
      (el as HTMLFormElement).noValidate = true;
    });
    for (const raw of ["MEX", "M", "12", "ZZ", "    ", "", undefined]) {
      await country.fill(raw ?? "MX");
      await expect(country).toHaveValue(raw ?? "MX");
      await terms.check();
      await privacy.check();
      if (raw === undefined) await country.evaluate((el) => el.removeAttribute("name"));
      const response = page.waitForResponse(
        (res) => new URL(res.url()).pathname === checkout && res.request().method() === "POST",
      );
      await submit.click();
      const result = await response;
      expect(result.status()).toBe(200);
      expect((await result.text()).includes(personal)).toBe(false);
      if (raw === undefined)
        await page
          .locator("#checkout-country")
          .evaluate((el) => el.setAttribute("name", "country"));
      await assertCountryError();
      if (raw !== undefined) await expect(country).toHaveValue(raw);
    }
    await form.evaluate((el) => {
      (el as HTMLFormElement).noValidate = false;
    });
    await country.fill(corrected);
    await terms.check();
    await privacy.check();
    await submitAndReturn(page, submit, `/${locale}`);
    await waitForStreamedContent(page);
    const after = await snapshot();
    expect(after.orders).toHaveLength(1);
    expect(after.payments).toHaveLength(before.payments.length + 1);
    const sessions = await db.query.payments.findMany({
      where: eq(payments.orderId, after.orders[0]!.id),
      columns: { status: true, provider: true, amountInCents: true, currency: true },
    });
    expect(sessions).toEqual([
      { status: "pending", provider: "stripe", amountInCents: 2_356, currency: "USD" },
    ]);
    expect(after.items).toEqual([]);
    expect(after.stock).toMatchObject([{ availableStock: 2, reservedStock: 2 }]);
    const order = await db.query.orders.findFirst({
      where: eq(orders.id, after.orders[0]!.id),
      with: { addresses: true },
    });
    expect(order!.consentAcceptedAt).toBeInstanceOf(Date);
    expect(order!.addresses).toHaveLength(2);
    expect(order!.addresses.map((row) => row.country)).toEqual([expected, expected]);
    expect(order!.addresses.every((row) => row.line1 === values.line1)).toBe(true);
    expect(leaked).toBe(false);
    expect(legalApp.serverLogged(personal)).toBe(false);
    expect(errors).toEqual([]);
  });
}
