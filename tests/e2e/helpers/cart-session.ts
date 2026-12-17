import { randomUUID } from "node:crypto";
import {
  request as apiRequest,
  type APIResponse,
  type Page,
  type Request,
  type Route,
} from "@playwright/test";
import { eq } from "drizzle-orm";
import { test, expect, type LegalApp } from "../../helpers/legal-app";
import {
  cartItems,
  carts,
  categories,
  inventoryLevels,
  products,
  productVariants,
} from "../../../src/infrastructure/db/schema";
import en from "../../../messages/en.json";
import es from "../../../messages/es-MX.json";
import { waitForStreamedContent } from "./streaming";

const cookieName = "commerce_guest_session";
const price = 9_998;

async function createStore(app: LegalApp, currency: "USD" | "MXN") {
  const suffix = randomUUID();
  const [category] = await app.database
    .insert(categories)
    .values({ name: "Cart session fixture", slug: `cart-session-${suffix}` })
    .returning({ id: categories.id });
  if (!category) throw new Error("Could not create cart fixture category");
  const [product] = await app.database
    .insert(products)
    .values({
      categoryId: category.id,
      title: "Cart session fixture",
      slug: `cart-session-${suffix}`,
      description: "Disposable cart session fixture",
      productType: "physical",
    })
    .returning({ id: products.id, slug: products.slug });
  if (!product) throw new Error("Could not create cart fixture product");
  const [variant] = await app.database
    .insert(productVariants)
    .values({
      productId: product.id,
      sku: `CART-${suffix}`,
      name: "Standard",
      priceInCents: price,
      currency,
    })
    .returning({ id: productVariants.id });
  if (!variant) throw new Error("Could not create cart fixture variant");
  await app.database.insert(inventoryLevels).values({
    variantId: variant.id,
    totalStock: 50,
    availableStock: 50,
    reservedStock: 0,
  });
  return { slug: product.slug, variantId: variant.id };
}

async function visit(page: Page, path: string) {
  expect((await page.goto(path))?.status()).toBe(200);
  await waitForStreamedContent(page);
  const accept = page.getByTestId("cookie-accept-all");
  if (await accept.isVisible()) await accept.click();
}

async function isolatedReply(route: Route, consume: (response: APIResponse) => Promise<void>) {
  const request = route.request();
  const isolated = await apiRequest.newContext();
  try {
    const response = await isolated.fetch(request.url(), {
      method: request.method(),
      headers: await request.allHeaders(),
      data: request.postDataBuffer() ?? undefined,
      maxRedirects: 0,
    });
    await consume(response);
  } finally {
    await isolated.dispose();
  }
}

async function add(page: Page) {
  await page.getByTestId("add-to-cart-button").click();
  const drawer = page.getByTestId("cart-drawer");
  await expect(drawer).toBeVisible();
  await expect(drawer.locator("[data-cart-line]")).toHaveCount(1);
  await expect(drawer).toHaveAttribute("aria-busy", "false");
}

async function open(page: Page) {
  await page.getByTestId("cart-drawer-trigger").click();
  const drawer = page.getByTestId("cart-drawer");
  await expect(drawer).toBeVisible();
  await expect(drawer).toHaveAttribute("aria-busy", "false");
}

async function close(page: Page) {
  await page.getByTestId("cart-drawer").locator("[data-cart-drawer-close]").click();
  await expect(page.getByTestId("cart-drawer")).not.toBeAttached();
}

export function cartSessionChecks(currency: "USD" | "MXN") {
  test.describe(`guest cart session ${currency}`, () => {
    for (const [locale, messages] of [
      ["en", en],
      ["es-MX", es],
    ] as const) {
      const t = messages.Cart;
      const money = (amount: number) =>
        new Intl.NumberFormat(locale, { style: "currency", currency }).format(amount / 100);

      test(`${locale}: a lost committed first add keeps the session and explicit repeat adds once`, async ({
        page,
        legalApp,
      }) => {
        const shop = await createStore(legalApp, currency);
        await visit(page, `/${locale}/products/${shop.slug}`);
        expect((await page.context().cookies()).some((cookie) => cookie.name === cookieName)).toBe(
          false,
        );

        let intercepted = false;
        let resolve!: (value: { status: number; hadSession: boolean }) => void;
        const captured = new Promise<{ status: number; hadSession: boolean }>((done) => {
          resolve = done;
        });
        const handler = async (route: Route) => {
          const request = route.request();
          if (
            intercepted ||
            !request.headers()["next-action"] ||
            !request.postData()?.includes("variantId")
          ) {
            await route.fallback();
            return;
          }
          intercepted = true;
          const hadSession = /(?:^|;\s*)commerce_guest_session=[^;]+/.test(
            (await request.allHeaders()).cookie ?? "",
          );
          await isolatedReply(route, async (response) => {
            resolve({ status: response.status(), hadSession });
            await route.abort("failed");
          });
        };
        await page.route("**/*", handler);
        await page.getByTestId("add-to-cart-button").click();
        const result = await captured;
        expect(result).toEqual({ status: 200, hadSession: true });
        const rows = () =>
          legalApp.database.select().from(cartItems).where(eq(cartItems.variantId, shop.variantId));
        expect(await rows()).toMatchObject([{ quantity: 1 }]);
        const cookie = (await page.context().cookies()).find((entry) => entry.name === cookieName);
        expect(cookie).toMatchObject({ httpOnly: true, sameSite: "Lax" });
        const drawer = page.getByTestId("cart-drawer");
        await expect(drawer.getByRole("alert")).toContainText(t.cartMutationUncertain);
        await expect(drawer.getByTestId("cart-subtotal")).toHaveText(money(price));
        await page.unroute("**/*", handler);
        await close(page);
        await page.evaluate(() =>
          sessionStorage.setItem(
            "commerce_drawer_cart_v2",
            JSON.stringify([
              {
                id: "fake",
                title: "stale basket",
                variantId: "fake",
                quantity: 25,
                currency: "USD",
              },
            ]),
          ),
        );
        await page.reload();
        await waitForStreamedContent(page);
        await open(page);
        await expect(drawer).not.toContainText("stale basket");
        await expect(drawer.getByTestId("cart-subtotal")).toHaveText(money(price));
        await close(page);
        await add(page);
        await expect(drawer.getByTestId("cart-subtotal")).toHaveText(money(price * 2));
        expect(await rows()).toMatchObject([{ quantity: 2 }]);
      });

      test(`${locale}: concurrent cold tabs share one cookie and cart`, async ({
        page,
        legalApp,
      }) => {
        const shop = await createStore(legalApp, currency);
        const other = await page.context().newPage();
        await Promise.all([
          visit(page, `/${locale}/products/${shop.slug}`),
          visit(other, `/${locale}/products/${shop.slug}`),
        ]);
        expect((await page.context().cookies()).some((cookie) => cookie.name === cookieName)).toBe(
          false,
        );
        let release!: () => void;
        let captured!: (session: string) => void;
        const wait = new Promise<void>((done) => {
          release = done;
        });
        const first = new Promise<string>((done) => {
          captured = done;
        });
        let action: string | undefined;
        let preparations = 0;
        const handler = async (route: Route) => {
          const request = route.request();
          const id = request.headers()["next-action"];
          if (!id || request.postData()?.includes("variantId")) return route.fallback();
          action ??= id;
          if (action !== id || ++preparations > 1) return route.fallback();
          await isolatedReply(route, async (response) => {
            const setCookie = response.headers()["set-cookie"] ?? "";
            const session = setCookie.match(/commerce_guest_session=([^;]+)/)?.[1] ?? "";
            captured(session);
            await wait;
            await route.fulfill({ response });
          });
        };
        await page.context().route("**/*", handler);
        try {
          await page.getByTestId("add-to-cart-button").click();
          const session = await first;
          expect(session).not.toBe("");
          expect(
            await legalApp.database.select().from(carts).where(eq(carts.guestSessionId, session)),
          ).toHaveLength(0);
          await other.getByTestId("add-to-cart-button").click();
          await expect
            .poll(() =>
              other.evaluate(async (name) => {
                const { held, pending } = await navigator.locks.query();
                const matching = (entry: LockInfo) => entry.name === name;
                return [held?.filter(matching).length ?? 0, pending?.filter(matching).length ?? 0];
              }, cookieName),
            )
            .toEqual([1, 1]);
          expect(preparations).toBe(1);
          expect(
            (await page.context().cookies()).some((cookie) => cookie.name === cookieName),
          ).toBe(false);
        } finally {
          release();
        }
        for (const tab of [page, other]) {
          await expect(tab.getByTestId("cart-drawer").getByTestId("cart-subtotal")).toHaveText(
            money(price * 2),
          );
        }
        await page.context().unroute("**/*", handler);
        expect(preparations).toBe(1);
        const cookies = (await page.context().cookies()).filter(
          (cookie) => cookie.name === cookieName,
        );
        expect(cookies).toHaveLength(1);
        expect(cookies[0]).toMatchObject({ httpOnly: true, sameSite: "Lax" });
        expect(
          await legalApp.database
            .select()
            .from(cartItems)
            .where(eq(cartItems.variantId, shop.variantId)),
        ).toMatchObject([{ quantity: 2 }]);
      });

      test(`${locale}: fallback coordination prevents an interrupted cold tab from replacing guest custody`, async ({
        page,
        legalApp,
      }) => {
        await page.context().addInitScript(() => {
          Object.defineProperty(navigator, "locks", { configurable: true, value: undefined });
        });
        const shop = await createStore(legalApp, currency);
        const other = await page.context().newPage();
        await Promise.all([
          visit(page, `/${locale}/products/${shop.slug}`),
          visit(other, `/${locale}/products/${shop.slug}`),
        ]);
        expect(await page.evaluate(() => navigator.locks)).toBeUndefined();
        expect((await page.context().cookies()).some((cookie) => cookie.name === cookieName)).toBe(
          false,
        );

        let release!: () => void;
        let captured!: (session: string) => void;
        const wait = new Promise<void>((done) => {
          release = done;
        });
        const first = new Promise<string>((done) => {
          captured = done;
        });
        let preparations = 0;
        const handler = async (route: Route) => {
          const request = route.request();
          if (!request.headers()["next-action"] || request.postData()?.includes("variantId")) {
            await route.fallback();
            return;
          }
          await isolatedReply(route, async (response) => {
            const setCookie = response.headers()["set-cookie"] ?? "";
            const session = setCookie.match(/commerce_guest_session=([^;]+)/)?.[1];
            if (session) {
              preparations += 1;
              if (preparations === 1) {
                captured(session);
                await wait;
              }
            }
            await route.fulfill({ response });
          });
        };
        await page.context().route("**/*", handler);
        try {
          await page.getByTestId("add-to-cart-button").click();
          const session = await first;
          expect(session).not.toBe("");
          await other.getByTestId("add-to-cart-button").click();
          await expect
            .poll(() =>
              other.evaluate(
                () =>
                  Object.keys(localStorage).filter((key) =>
                    key.startsWith("commerce_guest_session_preparation_v1:"),
                  ).length,
              ),
            )
            .toBe(2);
          await new Promise<void>((resolve) => setTimeout(resolve, 150));
          expect(preparations).toBe(1);
          await other.goto(`/${locale}/status`);
          await expect
            .poll(() =>
              page.evaluate(
                () =>
                  Object.keys(localStorage).filter((key) =>
                    key.startsWith("commerce_guest_session_preparation_v1:"),
                  ).length,
              ),
            )
            .toBe(1);
          await other.close();
          release();
          await expect(page.getByTestId("cart-drawer").getByTestId("cart-subtotal")).toHaveText(
            money(price),
          );
          expect(
            (await page.context().cookies()).find((cookie) => cookie.name === cookieName)?.value,
          ).toBe(session);
          expect(
            await legalApp.database
              .select()
              .from(cartItems)
              .where(eq(cartItems.variantId, shop.variantId)),
          ).toMatchObject([{ quantity: 1 }]);
        } finally {
          release();
          await page.context().unroute("**/*", handler);
        }
      });

      test(`${locale}: a progressive stock refusal clears only after a confirmed cart change`, async ({
        page,
        legalApp,
      }) => {
        const shop = await createStore(legalApp, currency);
        await visit(page, `/${locale}/products/${shop.slug}`);
        await add(page);
        await close(page);
        await visit(page, `/${locale}/cart?error=insufficient_stock&keep=1`);
        const notice = page.locator("main").getByTestId("cart-error");
        await expect(notice).toContainText(t.insufficientStock);
        await open(page);
        await close(page);
        await expect(notice).toBeVisible();
        await open(page);
        await page
          .getByTestId("cart-drawer")
          .getByRole("button", { name: t.increaseQuantity, exact: true })
          .click();
        await expect(page.getByTestId("cart-drawer").getByTestId("cart-subtotal")).toHaveText(
          money(price * 2),
        );
        await close(page);
        await expect(page.locator("main").getByTestId("cart-subtotal")).toHaveText(
          money(price * 2),
        );
        await expect(notice).toHaveCount(0);
        await expect(page).toHaveURL(`${legalApp.url}/${locale}/cart?keep=1`);
      });

      test(`${locale}: status ignores cart events and leaving it restores the cookie-scoped cart`, async ({
        page,
        legalApp,
      }) => {
        const shop = await createStore(legalApp, currency);
        await visit(page, `/${locale}/products/${shop.slug}`);
        await add(page);
        await close(page);
        await visit(page, `/${locale}/status`);
        await page.evaluate(() => {
          document.documentElement.dataset.navigationProbe = "shared-layout";
        });
        let reads = 0;
        page.on("request", (request) => {
          if (request.headers()["next-action"]) reads++;
        });
        const statusIgnoresEvents = async () => {
          await page.evaluate(async () => {
            window.dispatchEvent(new Event("online"));
            window.dispatchEvent(new Event("focus"));
            await new Promise<void>((resolve) =>
              requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
            );
          });
          await open(page);
          await close(page);
          expect(reads).toBe(0);
        };
        const catalogRestoresCart = async () => {
          await page.locator(`header a[href="/${locale}/catalog"]`).first().click();
          await expect(page).toHaveURL(`${legalApp.url}/${locale}/catalog`);
          await expect(page.locator("html")).toHaveAttribute(
            "data-navigation-probe",
            "shared-layout",
          );
          await expect(
            page.getByTestId("cart-drawer-trigger").getByText("1", { exact: true }),
          ).toBeVisible();
          await open(page);
          await expect(page.getByTestId("cart-drawer").getByTestId("cart-subtotal")).toHaveText(
            money(price),
          );
          await close(page);
        };
        await statusIgnoresEvents();
        await catalogRestoresCart();
        await page.locator(`footer a[href="/${locale}/status"]`).click();
        await expect(page).toHaveURL(`${legalApp.url}/${locale}/status`);
        await waitForStreamedContent(page);
        reads = 0;
        await statusIgnoresEvents();
        await catalogRestoresCart();
      });

      test(`${locale}: leaving status supersedes a cart read started before it`, async ({
        page,
        legalApp,
      }) => {
        const shop = await createStore(legalApp, currency);
        await visit(page, `/${locale}/products/${shop.slug}`);
        await add(page);
        await close(page);
        let action: string | undefined;
        let reads = 0;
        let captured!: (request: Request) => void;
        let release!: () => void;
        const first = new Promise<Request>((resolve) => (captured = resolve));
        const hold = new Promise<void>((resolve) => (release = resolve));
        const handler = async (route: Route) => {
          const id = route.request().headers()["next-action"];
          if (!id || (action && action !== id)) return route.fallback();
          action ??= id;
          reads++;
          if (reads !== 1) return route.fallback();
          await isolatedReply(route, async (response) => {
            captured(route.request());
            await hold;
            await route.fulfill({ response });
          });
        };
        await page.route("**/*", handler);
        try {
          await page.evaluate(() => window.dispatchEvent(new Event("online")));
          const heldRequest = await first;
          await page.locator(`footer a[href="/${locale}/status"]`).click();
          await expect(page).toHaveURL(`${legalApp.url}/${locale}/status`);
          await waitForStreamedContent(page);
          const other = await page.context().newPage();
          await visit(other, `/${locale}/products/${shop.slug}`);
          await add(other);
          await page.locator(`header a[href="/${locale}/catalog"]`).first().click();
          await expect(page).toHaveURL(`${legalApp.url}/${locale}/catalog`);
          await expect.poll(() => reads).toBeGreaterThanOrEqual(2);
          await expect(
            page.getByTestId("cart-drawer-trigger").getByText("2", { exact: true }),
          ).toBeVisible();
          const delivered = page.waitForResponse((response) => response.request() === heldRequest);
          release();
          const stale = await delivered;
          expect(stale.status()).toBe(200);
          await stale.finished();
          expect(await stale.text()).toMatch(/"itemCount"\s*:\s*1/);
          // Give React's fetch continuation and resulting render a turn before
          // checking that the stale response did not replace the newer cart.
          await page.evaluate(
            () =>
              new Promise<void>((resolve) =>
                requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
              ),
          );
          await expect(
            page.getByTestId("cart-drawer-trigger").getByText("2", { exact: true }),
          ).toBeVisible();
        } finally {
          release();
          await page.unroute("**/*", handler);
        }
      });

      test(`${locale}: a fresh unchanged shell recovers failed reconciliation`, async ({
        page,
        legalApp,
      }) => {
        const shop = await createStore(legalApp, currency);
        await visit(page, `/${locale}/products/${shop.slug}`);
        await add(page);
        await close(page);
        await visit(page, `/${locale}/cart`);
        await open(page);
        await close(page);
        const [initial] = await Promise.all([
          page.waitForResponse((response) => Boolean(response.request().headers()["next-action"])),
          page.evaluate(() => window.dispatchEvent(new Event("online"))),
        ]);
        const action = initial.request().headers()["next-action"];
        expect(action).toBeTruthy();
        let failed = false;
        let shellHeld = false;
        let captured!: () => void;
        let release!: () => void;
        const shell = new Promise<void>((resolve) => (captured = resolve));
        const hold = new Promise<void>((resolve) => (release = resolve));
        const handler = async (route: Route) => {
          const request = route.request();
          if (request.headers()["next-action"] === action && !failed) {
            failed = true;
            return route.abort("failed");
          }
          if (
            failed &&
            !shellHeld &&
            request.method() === "GET" &&
            request.headers().rsc === "1" &&
            new URL(request.url()).pathname === `/${locale}/cart`
          ) {
            shellHeld = true;
            await isolatedReply(route, async (response) => {
              captured();
              await hold;
              await route.fulfill({ response });
            });
            return;
          }
          return route.fallback();
        };
        await page.route("**/*", handler);
        try {
          await page.locator("main").getByRole("spinbutton").fill("51");
          await page
            .locator("main")
            .getByRole("button", {
              name: t.updateQuantityForItem.replace("{item}", "Cart session fixture"),
            })
            .click();
          await shell;
          await expect(page.locator("main").getByTestId("cart-error")).toContainText(
            t.cartSyncFailed,
          );
          release();
          await expect(page.locator("main").getByTestId("cart-error")).toHaveCount(0);
          await expect(page.locator("main").getByTestId("cart-subtotal")).toHaveText(money(price));
          expect(
            await legalApp.database
              .select({ quantity: cartItems.quantity })
              .from(cartItems)
              .where(eq(cartItems.variantId, shop.variantId)),
          ).toEqual([{ quantity: 1 }]);
          await expect(
            page.locator("main").getByRole("button", {
              name: t.updateQuantityForItem.replace("{item}", "Cart session fixture"),
            }),
          ).toBeEnabled();
        } finally {
          release();
          await page.unroute("**/*", handler);
        }
      });

      test(`${locale}: a known empty cart can clear a stock notice after the first add`, async ({
        page,
        legalApp,
      }) => {
        const shop = await createStore(legalApp, currency);
        await visit(page, `/${locale}/cart?error=insufficient_stock&keep=1`);
        const notice = page.locator("main").getByTestId("cart-error");
        await expect(notice).toContainText(t.insufficientStock);
        await open(page);
        await close(page);
        await expect(notice).toBeVisible();
        const other = await page.context().newPage();
        await visit(other, `/${locale}/products/${shop.slug}`);
        await add(other);
        await expect(page.locator("main").getByTestId("cart-subtotal")).toHaveText(money(price));
        await expect(notice).toHaveCount(0);
        await expect(page).toHaveURL(`${legalApp.url}/${locale}/cart?keep=1`);
      });

      test(`${locale}: an overlapping empty action does not block or erase a first add`, async ({
        page,
        legalApp,
      }) => {
        const shop = await createStore(legalApp, currency);
        await visit(page, `/${locale}/products/${shop.slug}`);
        await open(page);
        await close(page);
        let action: string | undefined;
        let reads = 0;
        const handler = async (route: Route) => {
          const id = route.request().headers()["next-action"];
          if (!id || (action && action !== id)) return route.fallback();
          action ??= id;
          reads++;
          if (reads === 1) await new Promise<void>((resolve) => setTimeout(resolve, 300));
          return route.fallback();
        };
        await page.route("**/*", handler);
        try {
          await page.evaluate(() => window.dispatchEvent(new Event("online")));
          await expect.poll(() => reads).toBe(1);
          // The buy button is disabled while a read is pending; submit the same
          // existing form to exercise a queued add without weakening that UI.
          await page.getByTestId("add-to-cart-button").evaluate((button) => {
            button
              .closest("form")
              ?.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
          });
          await expect(page.getByTestId("cart-drawer")).toBeVisible();
          await expect(page.getByTestId("cart-drawer")).toHaveAttribute("aria-busy", "false");
          await expect(page.getByTestId("cart-drawer").getByTestId("cart-subtotal")).toHaveText(
            money(price),
          );
          expect(reads).toBeGreaterThanOrEqual(2);
          expect(
            await legalApp.database
              .select({ quantity: cartItems.quantity })
              .from(cartItems)
              .where(eq(cartItems.variantId, shop.variantId)),
          ).toEqual([{ quantity: 1 }]);
        } finally {
          await page.unroute("**/*", handler);
        }
      });

      test(`${locale}: reconnect and focus trigger authoritative cart rechecks`, async ({
        page,
        legalApp,
      }) => {
        const shop = await createStore(legalApp, currency);
        await visit(page, `/${locale}/products/${shop.slug}`);
        await add(page);
        let reads = 0;
        page.on("request", (request) => {
          if (request.headers()["next-action"]) reads++;
        });
        for (const event of ["online", "focus"]) {
          const before = reads;
          const [response] = await Promise.all([
            page.waitForResponse((response) =>
              Boolean(response.request().headers()["next-action"]),
            ),
            page.evaluate((name) => window.dispatchEvent(new Event(name)), event),
          ]);
          expect(response.status()).toBe(200);
          await response.finished();
          await expect.poll(() => reads).toBeGreaterThan(before);
          await expect(page.getByTestId("cart-drawer")).toHaveAttribute("aria-busy", "false");
        }
        const beforeOverlap = reads;
        await page.evaluate(() => {
          window.dispatchEvent(new Event("online"));
          window.dispatchEvent(new Event("focus"));
        });
        await expect.poll(() => reads).toBeGreaterThanOrEqual(beforeOverlap + 2);
        await expect(page.getByTestId("cart-drawer")).toHaveAttribute("aria-busy", "false");
      });
    }
  });
}
