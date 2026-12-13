import { randomBytes, randomUUID } from "node:crypto";
import type { Locator, Page, Route } from "@playwright/test";
import { eq } from "drizzle-orm";
import { test, expect, type LegalApp } from "../../helpers/legal-app";
import { fixtureCategoryId } from "../../helpers/catalog-fixtures";
import { waitForStreamedContent } from "./streaming";
import {
  bookingConfigs,
  bookings,
  users,
  sessions,
  collaboratorAvailability,
  collaboratorProfiles,
  carts,
  cartItems,
  inventoryLevels,
  products,
  productOptions,
  productVariants,
  storeCurrencySettings,
} from "../../../src/infrastructure/db/schema";
import en from "../../../messages/en.json";
import es from "../../../messages/es-MX.json";

const drawer = (page: Page) => page.getByTestId("cart-drawer");
const close = (page: Page) => drawer(page).locator("[data-cart-drawer-close]").click();
const open = async (page: Page) => {
  await page.getByTestId("cart-drawer-trigger").click();
  await expect(drawer(page)).toBeVisible();
  await expect(drawer(page)).not.toHaveAttribute("aria-busy", "true");
};

// The server-rendered input can appear before the session read temporarily
// disables it. Wait for the provider's saved count before entering a quantity.
const expectCartCount = (page: Page, count: number) =>
  expect(
    page.getByTestId("cart-drawer-trigger").getByText(String(count), { exact: true }),
  ).toBeVisible();

// Hold only a mutation reply, not the action performing the reconciliation.
// At this barrier we can assert on durable DB rows independently of React.
async function intercept(
  page: Page,
  field: "variantId" | "itemId" | "bookingNumber",
  mode: "hold" | "drop" | "error",
) {
  let release!: () => void;
  let reached!: (status: number) => void;
  const wait = new Promise<void>((resolve) => {
    release = resolve;
  });
  const status = new Promise<number>((resolve) => {
    reached = resolve;
  });
  let intercepted = false;
  const handler = async (route: Route) => {
    const request = route.request();
    if (intercepted || !request.headers()["next-action"] || !request.postData()?.includes(field))
      return route.fallback();
    intercepted = true;
    if (mode === "error") {
      reached(500);
      return route.fulfill({ status: 500, body: "Unconfirmed" });
    }
    const response = await route.fetch({ maxRedirects: 0 });
    reached(response.status());
    if (mode === "drop") return route.abort("failed");
    await wait;
    return route.fulfill({ response });
  };
  await page.route("**/*", handler);
  return { status, release };
}

export function cartSyncChecks(currency: "USD" | "MXN") {
  test.use({ appScenario: currency === "USD" ? "cart-usd" : "cart-mxn" });
  test.describe(`server cart ${currency}`, () => {
    for (const [locale, messages] of [
      ["en", en],
      ["es-MX", es],
    ] as const) {
      const t = messages.Cart;
      const money = (n: number) =>
        new Intl.NumberFormat(locale, { style: "currency", currency }).format(n / 100);
      const url = (path: string) => `/${locale}/${path}`;
      const visit = async (p: Page, path: string) => {
        expect((await p.goto(url(path)))?.status()).toBe(200);
        await waitForStreamedContent(p);
        const accept = p.getByTestId("cookie-accept-all");
        if (await accept.isVisible()) await accept.click();
      };
      const add = (p: Page) => p.getByTestId("add-to-cart-button");
      const control = (row: Locator, name: string) =>
        row.getByRole("button", { name, exact: true });

      test(`${locale}: lost committed add, stale storage, reload, explicit repeat and server error`, async ({
        page,
        legalApp,
      }) => {
        const shop = await createStore(legalApp, currency);
        // First-ever add: no pre-seeded cookie to rescue a lost Set-Cookie.
        await visit(page, `products/${shop.base}`);
        const dropped = await intercept(page, "variantId", "drop");
        await add(page).click();
        expect(await dropped.status).toBe(200);
        const db = legalApp.database;
        const rows = () => db.select().from(cartItems).where(eq(cartItems.variantId, shop.base));
        expect(await rows()).toMatchObject([{ quantity: 1 }]);
        await expect(drawer(page).getByRole("alert")).toBeVisible();
        await expect(drawer(page).getByRole("alert")).toContainText(t.outcomeUnknown);
        await expect(drawer(page)).toContainText(money(9998));
        const cookie = (await page.context().cookies()).find(
          (c) => c.name === "commerce_guest_session",
        );
        expect(cookie?.httpOnly).toBe(true);
        await close(page);
        await page.evaluate(() =>
          sessionStorage.setItem(
            "commerce_drawer_cart_v2",
            JSON.stringify([
              {
                id: "fake",
                title: "stale basket",
                variantName: "old",
                sku: "test",
                variantId: "test",
                quantity: 25,
                currency: "USD",
                unitPriceInCents: 10,
              },
            ]),
          ),
        );
        await page.reload();
        await waitForStreamedContent(page);
        await open(page);
        await expect(drawer(page)).not.toContainText("stale basket");
        await expect(drawer(page).getByTestId("cart-subtotal")).toHaveText(money(9998));
        await close(page);
        await add(page).click();
        await expect(drawer(page).getByTestId("cart-subtotal")).toHaveText(money(19996));
        expect(await rows()).toMatchObject([{ quantity: 2 }]);
        const failure = await intercept(page, "itemId", "error");
        await control(drawer(page), t.decreaseQuantity).click();
        expect(await failure.status).toBe(500);
        await expect(drawer(page).getByRole("alert")).toBeVisible();
        await expect(drawer(page).getByRole("alert")).toContainText(t.outcomeUnknown);
        await expect(drawer(page).getByTestId("cart-subtotal")).toHaveText(money(19996));
        expect(await rows()).toMatchObject([{ quantity: 2 }]);
        for (const path of ["cart", "checkout"]) {
          await visit(page, path);
          await expect(page.getByTestId("cart-subtotal")).toHaveText(money(19996));
        }
      });

      test(`${locale}: accepted sibling edits cross both ways; stock refusal never promises shipping`, async ({
        page,
        legalApp,
      }) => {
        const db = legalApp.database;
        const shop = await createStore(legalApp, currency);
        const { rows } = await ownedCart(page, legalApp, currency);
        await visit(page, `products/${shop.base}`);
        await add(page).click();
        await expect(drawer(page)).toContainText(money(9998));
        await close(page);
        await visit(page, `products/${shop.penny}`);
        const overlay = drawer(page);
        const tab = await page.context().newPage();
        const compare = async (a: number, b: number) => {
          const subtotal = 9998 + a + b;
          const shipping = subtotal < 10000 ? 500 : 0;
          await expect(overlay.getByTestId("cart-subtotal")).toHaveText(money(subtotal));
          await expect(overlay).toHaveAttribute("aria-busy", "false");
          const state = await rows();
          const label = (line: (typeof state)[number]) => {
            const value = line.selectedOptions[shop.text];
            return value && "text" in value ? value.text : "";
          };
          expect(
            state.reduce(
              (sum, line) => sum + (line.variantId === shop.base ? 9998 : 1) * line.quantity,
              0,
            ),
          ).toBe(subtotal);
          expect(
            ["First", "Second"].map(
              (option) => state.find((x) => label(x) === option)?.quantity ?? 0,
            ),
          ).toEqual([a, b]);
          const verify = async (surface: Locator) => {
            const total = surface.getByTestId("cart-subtotal");
            await expect(total).toHaveText(money(subtotal));
            await expect(total).toHaveAttribute("data-currency", currency);
            await expect(surface.locator("[data-cart-line]")).toHaveCount(state.length);
            for (const line of state) {
              const row = surface.locator(`[data-cart-line="${line.id}"]`);
              await expect(row).toHaveAttribute("data-quantity", String(line.quantity));
              await expect(row).toContainText(
                line.variantId === shop.base ? "Basket base" : `Engraving: ${label(line)}`,
              );
              await expect(row).toContainText(
                money(line.quantity * (line.variantId === shop.base ? 9998 : 1)),
              );
            }
          };
          await verify(overlay);
          await expect(overlay.getByText(t.unlockedFreeShipping)).toHaveCount(shipping ? 0 : 1);
          if (shipping) {
            await expect(overlay).toContainText(t.away);
            await expect(overlay).toContainText(money(10000 - subtotal));
          }
          for (const path of ["cart", "checkout"]) {
            await visit(tab, path);
            await verify(tab.locator("main"));
            await expect(tab.getByTestId("cart-shipping")).toHaveText(money(shipping));
          }
        };
        for (const [index, label] of ["First", "Second"].entries()) {
          if (index) await close(page);
          await page.getByTestId("product-custom-options").locator("input").fill(label);
          await add(page).click();
          await compare(1, index);
        }
        const first = overlay.locator("li").filter({ hasText: "First" });
        for (const [button, a] of [
          [t.increaseQuantity, 2],
          [t.decreaseQuantity, 1],
          [t.remove, 0],
        ] as const) {
          await control(first, button).click();
          await compare(a, 1);
        }
        // Lose the reply exactly at the threshold, then fail *before* a write.
        // Both are ambiguous to the client, but only the first changes the DB.
        const second = overlay.locator("li").filter({ hasText: "Second" });
        const dropped = await intercept(page, "itemId", "drop");
        await control(second, t.increaseQuantity).click();
        expect(await dropped.status).toBe(200);
        await expect(overlay.getByRole("alert")).toContainText(t.outcomeUnknown);
        await compare(0, 2);
        await page.reload();
        await waitForStreamedContent(page);
        await open(page);
        await compare(0, 2);
        const failed = await intercept(page, "itemId", "error");
        await control(second, t.increaseQuantity).click();
        expect(await failed.status).toBe(500);
        await expect(overlay.getByRole("alert")).toContainText(t.outcomeUnknown);
        await compare(0, 2);
        await control(second, t.decreaseQuantity).click();
        await compare(0, 1);
        await db
          .update(inventoryLevels)
          .set({ availableStock: 1, totalStock: 1 })
          .where(eq(inventoryLevels.variantId, shop.penny));
        const refused = await intercept(page, "itemId", "hold");
        try {
          await control(
            overlay.locator("li").filter({ hasText: "Second" }),
            t.increaseQuantity,
          ).click();
          expect(await refused.status).toBe(200);
          await expect(overlay).not.toContainText(t.unlockedFreeShipping);
          await expect(overlay.getByTestId("cart-subtotal")).toHaveText(money(9999));
        } finally {
          refused.release();
        }
        await expect(overlay.getByRole("alert")).toContainText(t.insufficientStock);
        await compare(0, 1);
        // Quantity validated by the server; lose the race after a full-page render.
        await visit(tab, "cart");
        await expectCartCount(tab, 2);
        const base = tab.locator("main [data-cart-line]").filter({ hasText: "Basket base" });
        const quantity = base.getByRole("spinbutton");
        await quantity.fill("2");
        await expect(quantity).toHaveValue("2");
        await db
          .update(inventoryLevels)
          .set({ availableStock: 1, totalStock: 1 })
          .where(eq(inventoryLevels.variantId, shop.base));
        const pageRefusal = await intercept(tab, "itemId", "hold");
        try {
          await control(base, t.update).click();
          expect(await pageRefusal.status).toBe(200);
          await expect(quantity).toBeDisabled();
          await expect(tab.getByTestId("cart-subtotal")).toHaveText(money(9999));
          await expect(tab.getByTestId("cart-shipping")).toHaveText(money(500));
        } finally {
          pageRefusal.release();
        }
        await expect(tab.locator("main").getByRole("alert")).toContainText(t.insufficientStock);
        await expect(quantity).toHaveValue("1");
        await compare(0, 1);
      });

      test(`${locale}: a late accepted increment cannot undo another tab's removal or target a replacement`, async ({
        page,
        legalApp,
      }) => {
        const { base } = await createStore(legalApp, currency);
        const db = legalApp.database;
        const { cartId, rows } = await ownedCart(page, legalApp, currency);
        const original = randomUUID();
        await db.insert(cartItems).values({ cartId, variantId: base, id: original, quantity: 1 });
        const other = await page.context().newPage();
        for (const tab of [page, other]) {
          await visit(tab, `products/${base}`);
          await open(tab);
          await expect(drawer(tab).getByTestId("cart-subtotal")).toHaveText(money(9998));
        }
        const held = await intercept(page, "itemId", "hold");
        try {
          // Dispatch a burst in one task, before React can repaint disabled controls.
          await drawer(page)
            .locator("li")
            .evaluate((line, inc) => {
              const buttons = Array.from(line.querySelectorAll("button"));
              buttons.find((button) => button.getAttribute("aria-label") === inc)!.click();
              buttons
                .filter((button) => button.getAttribute("aria-label") !== inc)
                .forEach((button) => button.click());
            }, t.increaseQuantity);
          expect(await held.status).toBe(200);
          expect(await rows()).toMatchObject([{ id: original, quantity: 2 }]);
          await expect(control(drawer(page), t.decreaseQuantity)).toBeDisabled();
          await expect(control(drawer(page), t.remove)).toBeDisabled();
          await control(drawer(other), t.remove).click();
          await expect(other.getByTestId("cart-drawer-empty")).toBeVisible();
          expect(await rows()).toEqual([]);
        } finally {
          held.release();
        }
        await expect(page.getByTestId("cart-drawer-empty")).toBeVisible();
        await expect(drawer(page).getByTestId("cart-subtotal")).toHaveCount(0);
        // Successful peer invalidation must reach an already open, unfocused drawer.
        await close(other);
        await add(other).click();
        for (const tab of [other, page])
          await expect(drawer(tab).getByTestId("cart-subtotal")).toHaveText(money(9998));
        const [second] = await rows();
        expect(second!.id).not.toBe(original);
        const replacement = randomUUID();
        // External writer, no browser notification. Old UUID must not fall back
        // to a matching variant/options pair even though it looks identical.
        await db.transaction(async (tx) => {
          await tx.delete(cartItems).where(eq(cartItems.id, second!.id));
          await tx
            .insert(cartItems)
            .values({ cartId, variantId: base, id: replacement, quantity: 1 });
        });
        await control(drawer(page), t.remove).click();
        await expect(drawer(page).getByRole("alert")).toContainText(t.itemUnavailable);
        await expect(drawer(page).locator(`[data-cart-line="${replacement}"]`)).toBeVisible();
        expect(await rows()).toMatchObject([{ id: replacement, quantity: 1 }]);
        await close(page);
        await visit(page, "cart");
        const checkout = await page.context().newPage();
        await visit(checkout, "checkout");
        await expect(checkout.getByTestId("cart-subtotal")).toHaveText(money(9998));
        const email = checkout.locator("main input[name=email]");
        await email.fill("buyer@merchant.test");
        await expectCartCount(page, 1);
        await page.getByRole("spinbutton").fill("2");
        await expect(page.getByRole("spinbutton")).toHaveValue("2");
        const lost = await intercept(page, "itemId", "drop");
        await control(page.locator("main"), t.update).click();
        expect(await lost.status).toBe(200);
        await expect(page.locator("main").getByRole("alert")).toContainText(t.outcomeUnknown);
        await expect(page.getByRole("spinbutton")).toHaveValue("2");
        await expect(drawer(other).getByTestId("cart-subtotal")).toHaveText(money(19996));
        await expect(checkout.getByTestId("cart-subtotal")).toHaveText(money(19996));
        await expect(checkout.getByTestId("cart-shipping")).toHaveText(money(0));
        await expect(email).toHaveValue("buyer@merchant.test");
        // A failed reconciliation on an already eligible checkout must not let
        // the shopper submit while looking at a possibly stale receipt.
        const submit = control(checkout.locator("main"), messages.Checkout.placeOrder);
        await expect(submit).toBeEnabled();
        const refuse = async (route: Route) =>
          route.request().headers()["next-action"] ? route.abort("failed") : route.fallback();
        await checkout.route("**/*", refuse);
        await checkout.evaluate(() => window.dispatchEvent(new Event("online")));
        await expect(checkout.locator("main").getByRole("alert")).toContainText(t.syncFailed);
        await expect(submit).toBeDisabled();
        await checkout.unroute("**/*", refuse);
        await control(checkout.locator("main"), t.refresh).click();
        await expect(submit).toBeEnabled();
        await expect(email).toHaveValue("buyer@merchant.test");
        expect(await rows()).toMatchObject([{ id: replacement, quantity: 2 }]);
      });

      test(`${locale}: a failed recheck blocks edits, and stale retirement remains removable on both views`, async ({
        page,
        legalApp,
      }) => {
        const { base } = await createStore(legalApp, currency);
        const { rows } = await ownedCart(page, legalApp, currency);
        await visit(page, `products/${base}`);
        await add(page).click();
        await expect(drawer(page).getByTestId("cart-subtotal")).toHaveText(money(9998));
        await close(page);
        const refuse = async (route: Route) =>
          route.request().headers()["next-action"] ? route.abort("failed") : route.fallback();
        await page.route("**/*", refuse);
        await open(page);
        await expect(drawer(page).getByRole("alert")).toContainText(t.syncFailed);
        await expect(drawer(page).getByRole("link", { name: t.checkout })).toHaveCount(0);
        await expect(drawer(page).locator("[data-cart-line]")).toHaveCount(0);
        await page.unroute("**/*", refuse);
        await control(drawer(page), t.refresh).click();
        await expect(drawer(page).getByTestId("cart-subtotal")).toHaveText(money(9998));
        await legalApp.database
          .update(productVariants)
          .set({ isActive: false })
          .where(eq(productVariants.id, base));
        await control(drawer(page), t.increaseQuantity).click();
        await expect(drawer(page).getByRole("alert")).toContainText(t.variantInactive);
        await expect(control(drawer(page), t.increaseQuantity)).toBeDisabled();
        expect(await rows()).toMatchObject([{ quantity: 1 }]);
        // A previously bookmarked checkout must not offer a new order for a
        // line known to be retired. Keep the same localized recovery link.
        await visit(page, "checkout");
        const main = page.locator("main");
        const submit = control(main, messages.Checkout.placeOrder);
        await expect(
          main.locator("form").filter({ has: page.locator("input[name=email]") }),
        ).toHaveAttribute("aria-busy", "false");
        await expect(submit).toBeDisabled();
        await expect(main.getByTestId("cart-shipping")).toHaveCount(0);
        const review = main
          .getByRole("alert")
          .getByRole("link", { name: messages.Checkout.reviewCart });
        await expect(review).toHaveAttribute("href", url("cart"));
        await review.click();
        await expect(page).toHaveURL(`${legalApp.url}${url("cart")}`);
        await expect(page.locator("main")).toContainText(t.variantInactive);
        await control(page.locator("main"), t.remove).click();
        await expect(page.getByTestId("cart-empty")).toBeVisible();
        expect(await rows()).toEqual([]);
        await open(page);
        await expect(page.getByTestId("cart-drawer-empty")).toBeVisible();
      });

      test(`${locale}: cold tabs share one cookie and recheck shipping when a policy changes`, async ({
        page,
        legalApp,
      }) => {
        const db = legalApp.database;
        const { base } = await createStore(legalApp, currency);
        const other = await page.context().newPage();
        const tabs = [page, other];
        for (const tab of tabs) await visit(tab, `products/${base}`);
        expect(
          (await page.context().cookies()).some(
            (cookie) => cookie.name === "commerce_guest_session",
          ),
        ).toBe(false);
        await Promise.all(tabs.map((tab) => add(tab).click()));
        for (const tab of tabs) {
          await expect(drawer(tab).getByTestId("cart-subtotal")).toHaveText(money(19996));
          await expect(drawer(tab)).toContainText(t.unlockedFreeShipping);
        }
        const lines = () => db.select().from(cartItems).where(eq(cartItems.variantId, base));
        expect(await lines()).toMatchObject([{ quantity: 2 }]);
        await close(page);
        const setPolicy = (threshold: number, denomination = currency) =>
          db
            .update(storeCurrencySettings)
            .set({
              currency: denomination,
              shippingPolicies: {
                [denomination]: { freeThresholdInCents: threshold, standardInCents: 500 },
              },
            })
            .where(eq(storeCurrencySettings.id, 1));
        try {
          await setPolicy(20000);
          await open(page);
          await expect(drawer(page)).not.toContainText(t.unlockedFreeShipping);
          await expect(drawer(page)).toContainText(money(4));
          await visit(other, "cart");
          await expect(other.getByTestId("cart-shipping")).toHaveText(money(500));
          expect(await lines()).toMatchObject([{ quantity: 2 }]);
          await close(page);

          // New, compatible guest basket under a new profile. Don't apply
          // currency cached by a stale layout, or convert the previous basket.
          const next = currency === "USD" ? "MXN" : "USD";
          const oldLines = await lines();
          await setPolicy(10000, next);
          const sku = await createStore(legalApp, next);
          const { cartId } = await ownedCart(page, legalApp, next);
          await db.insert(cartItems).values({ cartId, variantId: sku.base, quantity: 1 });
          await open(page);
          const total = drawer(page).getByTestId("cart-subtotal");
          await expect(total).toHaveAttribute("data-currency", next);
          await expect(total).toHaveText(
            new Intl.NumberFormat(locale, { style: "currency", currency: next }).format(99.98),
          );
          expect(await lines()).toEqual(oldLines);
        } finally {
          await setPolicy(10000);
        }
      });

      test(`${locale}: the drawer, page and checkout reject a mixed basket without totaling or relabeling it`, async ({
        page,
        legalApp,
      }) => {
        const db = legalApp.database;
        const { base, penny } = await createStore(legalApp, currency);
        const { cartId, rows } = await ownedCart(page, legalApp, currency);
        await db
          .update(productVariants)
          .set({ priceInCents: 4999, currency: "MXN" })
          .where(eq(productVariants.id, base));
        await db
          .update(productVariants)
          .set({ priceInCents: 5001, currency: "USD" })
          .where(eq(productVariants.id, penny));
        await db.insert(cartItems).values([
          { cartId, variantId: base, quantity: 1 },
          { cartId, variantId: penny, quantity: 1 },
        ]);
        const before = await rows();
        await visit(page, "cart");
        await expect(page.getByTestId("cart-currency-error")).toContainText(t.currencyMismatch);
        await open(page);
        await expect(drawer(page).getByRole("alert")).toContainText(t.currencyMismatch);
        await expect(drawer(page)).not.toContainText(t.unlockedFreeShipping);
        await expect(page.getByTestId("cart-subtotal")).toHaveCount(0);
        await visit(page, "checkout");
        await expect(page.getByTestId("cart-currency-error")).toContainText(t.currencyMismatch);
        await expect(page.getByTestId("cart-subtotal")).toHaveCount(0);
        await expect(page.getByTestId("cart-shipping")).toHaveCount(0);
        expect(await rows()).toEqual(before);
        await control(page.locator("main"), t.clearIncompatibleCart).click();
        await expect(page.getByTestId("cart-empty")).toBeVisible();
        expect(await rows()).toEqual([]);
        await open(page);
        await expect(page.getByTestId("cart-drawer-empty")).toBeVisible();
      });

      test(`${locale}: real picker releases a newly refused hold but not an accepted attachment with a lost reply`, async ({
        page,
        legalApp,
      }) => {
        const db = legalApp.database;
        const { base } = await createStore(legalApp, currency);
        await db.update(products).set({ productType: "booking" }).where(eq(products.id, base));
        const topic = randomUUID();
        await db
          .insert(productOptions)
          .values({ id: topic, productId: base, name: "Topic", type: "text", required: true });
        await db
          .insert(bookingConfigs)
          .values({ variantId: base, durationMinutes: 30, bufferMinutes: 0, assigneeMode: "any" });
        const staff = randomUUID(),
          userId = randomUUID(),
          token = randomBytes(32).toString("hex");
        await db.insert(users).values([
          { id: staff, email: `${staff}@merchant.test`, role: "collaborator" },
          { id: userId, email: `${userId}@merchant.test`, role: "customer" },
        ]);
        await db
          .insert(collaboratorProfiles)
          .values({ userId: staff, displayName: "Specialist", isAcceptingBookings: true });
        await db.insert(collaboratorAvailability).values(
          Array.from({ length: 7 }, (_, dayOfWeek) => ({
            collaboratorId: staff,
            dayOfWeek,
            startMinutes: 540,
            endMinutes: 600,
          })),
        );
        await db
          .insert(sessions)
          .values({ userId, token, expiresAt: new Date(Date.now() + 600000) });
        const { rows } = await ownedCart(page, legalApp, currency);
        const pending = () =>
          db
            .select()
            .from(bookings)
            .where(eq(bookings.variantId, base))
            .orderBy(bookings.createdAt);
        const labels = messages.BookingPicker;
        const showPicker = async () => {
          await visit(page, `products/${base}`);
          const picker = page
            .getByRole("heading", { name: labels.selectSessionTime })
            .locator("..");
          await expect(add(page)).toHaveCount(0);
          // The disabled reserve button appears before the asynchronously loaded slots.
          const slot = picker.locator("button[aria-pressed]").first();
          await expect(slot).toBeEnabled();
          await slot.click();
          await expect(slot).toHaveAttribute("aria-pressed", "true");
          const reserve = control(picker, labels.reserveAndAddToCart);
          await expect(reserve).toBeDisabled();
          await page.getByTestId("product-custom-options").locator("input").fill("  Preview  ");
          await expect(reserve).toBeEnabled();
          return reserve;
        };
        const signedOut = await showPicker();
        await signedOut.click();
        await expect(page.locator("main").getByRole("alert")).toContainText(labels.signInRequired);
        expect(await pending()).toEqual([]);
        await page
          .context()
          .addCookies([
            { name: "commerce_session_user", value: token, url: legalApp.url, httpOnly: true },
          ]);
        const stale = await showPicker();
        const setActive = (isActive: boolean) =>
          db.update(productVariants).set({ isActive }).where(eq(productVariants.id, base));
        await setActive(false);
        await stale.click();
        await expect(page.locator("main").getByRole("alert")).toContainText(
          labels.variantUnavailable,
        );
        await expect(stale).toBeDisabled();
        expect(await pending()).toEqual([]);
        await setActive(true);
        const confirm = await showPicker();
        const lost = await intercept(page, "bookingNumber", "drop");
        await confirm.click();
        expect(await lost.status).toBe(200);
        await expect(drawer(page).getByRole("alert")).toContainText(t.outcomeUnknown);
        await expect(drawer(page)).toContainText(t.bookingQuantityFixed);
        await expect(drawer(page)).toContainText("Topic: Preview");
        const [line] = await rows();
        expect(line?.selectedOptions).toEqual({ [topic]: { text: "Preview" } });
        expect(await pending()).toMatchObject([
          { userId, status: "pending", cartItemId: line!.id },
        ]);
        const next = await showPicker();
        const paused = await intercept(page, "variantId", "hold");
        try {
          await next.click();
          expect(await paused.status).toBe(200);
          expect(await pending()).toMatchObject([
            { cartItemId: line!.id },
            { userId, status: "pending", cartItemId: null },
          ]);
          await setActive(false);
        } finally {
          paused.release();
        }
        await expect(drawer(page).getByRole("alert")).toContainText(t.bookingReleased);
        expect(await pending()).toMatchObject([
          { userId, status: "pending", cartItemId: line!.id },
          { userId, status: "cancelled", cartItemId: null, cancelReason: "cart_add_failed" },
        ]);
        expect(await rows()).toEqual([line]);
      });
    }
  });
}

// Browser-only fixtures: separate migrated production servers, no gateway calls.
async function createStore({ database: db }: LegalApp, currency: string) {
  const base = randomUUID(),
    penny = randomUUID(),
    text = randomUUID();
  const categoryId = await fixtureCategoryId(db);
  for (const [id, title, priceInCents] of [
    [base, "Basket base", 9998],
    [penny, "Custom item", 1],
  ] as const) {
    await db.insert(products).values({ id, categoryId, slug: id, title });
    await db
      .insert(productVariants)
      .values({ id, productId: id, sku: id, name: "Standard", currency, priceInCents });
    await db.insert(inventoryLevels).values({ variantId: id, totalStock: 4, availableStock: 4 });
  }
  await db
    .insert(productOptions)
    .values({ id: text, productId: penny, name: "Engraving", type: "text", required: true });
  return { base, penny, text };
}
async function ownedCart(page: Page, app: LegalApp, currency: string) {
  const cartId = randomUUID(),
    guestSessionId = randomUUID();
  const db = app.database;
  await db.insert(carts).values({ id: cartId, guestSessionId, currency });
  await page
    .context()
    .addCookies([
      { name: "commerce_guest_session", url: app.url, httpOnly: true, value: guestSessionId },
    ]);
  const rows = () => db.select().from(cartItems).where(eq(cartItems.cartId, cartId));
  return { cartId, rows };
}
