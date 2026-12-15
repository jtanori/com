import { randomBytes, randomUUID } from "node:crypto";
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
  sessions,
  users,
} from "../../src/infrastructure/db/schema";
import { signSessionToken } from "../../src/modules/auth/session-token";
import { ORDER_PROOF_COOKIE, issueOrderProof } from "../../src/modules/orders/order-proof";
import en from "../../messages/en.json";
import es from "../../messages/es-MX.json";

test.use({ appScenario: "checkout" });

for (const [locale, messages] of [
  ["en", en],
  ["es-MX", es],
] as const) {
  for (const kind of ["guest", "account"] as const) {
    test(`${locale}: ${kind} confirmation refreshes the later basket; a URL alone never grants access`, async ({
      page,
      browser,
      legalApp,
    }) => {
      const db = legalApp.database;
      const context = page.context();
      const cookie = (name: string, value: string, target = context) =>
        target.addCookies([{ name, value, url: legalApp.url, httpOnly: true }]);
      const signIn = async (target = context) => {
        const userId = randomUUID(),
          token = randomBytes(32).toString("hex");
        await db
          .insert(users)
          .values({ id: userId, email: `${userId}@merchant.test`, role: "customer" });
        await db
          .insert(sessions)
          .values({ userId, token, expiresAt: new Date(Date.now() + 600000) });
        await cookie("commerce_session_user", signSessionToken(token), target);
        return userId;
      };
      const owner = kind === "account" ? await signIn() : null;
      const cartId = randomUUID(),
        guestSessionId = randomUUID();
      const email = `buyer-${randomUUID()}@merchant.test`;
      const item = async (title: string, priceInCents: number) => {
        const productId = randomUUID(),
          variantId = randomUUID();
        await db.insert(products).values({
          id: productId,
          title,
          slug: productId,
          categoryId: await fixtureCategoryId(db),
        });
        await db.insert(productVariants).values({
          id: variantId,
          productId,
          name: "Standard",
          sku: variantId,
          currency: "USD",
          priceInCents,
        });
        await db.insert(inventoryLevels).values({ variantId, totalStock: 4, availableStock: 4 });
        return variantId;
      };
      const bought = await item("Purchased product", 1000),
        later = await item("Later penny", 1);
      const laterLine = randomUUID();
      await db.insert(carts).values({ id: cartId, guestSessionId, currency: "USD" });
      await db.insert(cartItems).values({ cartId, variantId: bought, quantity: 1 });
      await cookie("commerce_guest_session", guestSessionId);
      await page.goto(`/${locale}/checkout`);
      await waitForStreamedContent(page);
      const submit = page.getByRole("button", { name: messages.Checkout.placeOrder, exact: true });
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
      // The redirect has committed. Another tab adds a penny before the
      // hosted return, so *even the first* placed page has a new basket.
      await submitAndReturn(page, submit, `/${locale}`, async () => {
        await db.insert(cartItems).values({ id: laterLine, cartId, variantId: later, quantity: 1 });
      });
      const placed = page.url();
      const [order] = await db.select().from(orders).where(eq(orders.guestEmail, email));
      expect(order!.userId === owner).toBe(true);
      expect((await context.cookies()).some((c) => c.name === ORDER_PROOF_COOKIE)).toBe(true);
      const lines = () => db.select().from(cartItems).where(eq(cartItems.cartId, cartId));
      const check = async () => {
        const basket = await lines();
        expect(basket).toMatchObject([{ id: laterLine, variantId: later, quantity: 1 }]);
        await expect(page.locator("main")).toContainText("Purchased product");
        await expect(page.locator("main")).not.toContainText("Later penny");
        const trigger = page.getByTestId("cart-drawer-trigger");
        await expect(trigger.getByText("1", { exact: true })).toBeVisible();
        await trigger.click();
        const drawer = page.getByTestId("cart-drawer");
        await expect(drawer).toHaveAttribute("aria-busy", "false");
        await expect(drawer.locator("[data-cart-line]")).toHaveAttribute(
          "data-cart-line",
          laterLine,
        );
        await expect(drawer).toContainText("Later penny");
        const total = drawer.getByTestId("cart-subtotal");
        await expect(total).toHaveText(
          new Intl.NumberFormat(locale, { style: "currency", currency: "USD" }).format(0.01),
        );
        await drawer.locator("[data-cart-drawer-close]").click();
      };
      await check();
      await page.goto(`/${locale}/cart`);
      await waitForStreamedContent(page);
      await expect(page.locator("main [data-cart-line]")).toHaveAttribute(
        "data-cart-line",
        laterLine,
      );
      await expect(page.locator("main")).toContainText("Later penny");
      await expect(page.getByTestId("cart-subtotal")).toHaveText(
        new Intl.NumberFormat(locale, { style: "currency", currency: "USD" }).format(0.01),
      );
      // Account owners can return independently of the proof. A guest
      // must still present the scoped receipt, even after signing in.
      if (owner) await context.clearCookies({ name: ORDER_PROOF_COOKIE });
      await page.goto(placed);
      await check();
      await page.reload();
      await check();
      if (!owner) {
        await signIn();
        await page.goto(placed);
        await check();
      }
      const stranger = await browser.newContext();
      try {
        const other = await stranger.newPage();
        const denied = async () => {
          await other.goto(placed);
          await expect(
            other.getByRole("heading", { name: messages.errors.notFoundTitle }),
          ).toBeVisible();
          await expect(other.locator("body")).not.toContainText("Purchased product");
        };
        await denied();
        await signIn(stranger);
        await cookie(ORDER_PROOF_COOKIE, issueOrderProof(randomUUID()), stranger);
        await denied();
      } finally {
        await stranger.close();
      }
      expect(await lines()).toMatchObject([{ id: laterLine, quantity: 1 }]);
    });
  }
}
