import { randomBytes, randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import type { Page } from "@playwright/test";
import { test, expect, submitAndReturn } from "../helpers/legal-app";
import { signSessionToken } from "../../src/modules/auth/session-token";
import { fixtureCategoryId } from "../helpers/catalog-fixtures";
import {
  inventoryLevels,
  newsletterSubscribers,
  orders,
  products,
  productVariants,
  sessions,
  users,
} from "../../src/infrastructure/db/schema";
import { waitForStreamedContent } from "./helpers/streaming";
import en from "../../messages/en.json";
import es from "../../messages/es-MX.json";

// These expectations are independent of the implementation. Rebuild the app
// for each profile (npm run test:e2e:locales), never change a live server's env.
test.use({ appScenario: "locales" });
const enabled = (process.env.NEXT_PUBLIC_STOREFRONT_LOCALES ?? "en,es-MX")
  .split(",")
  .map((s) => s.trim());
const omit = process.env.NEXT_PUBLIC_LOCALE_PREFIX?.trim() === "never";
const single = enabled.length === 1;

async function checkLinks(page: Page, prefix: string) {
  const paths = await page
    .locator('a[href], link[rel="alternate"][hreflang], link[rel="canonical"]')
    .evaluateAll((nodes) =>
      nodes
        .map((node) => new URL(node.getAttribute("href")!, location.href))
        .filter((url) => url.origin === location.origin)
        .map((url) => url.pathname),
    );
  expect(paths.length).toBeGreaterThan(0);
  for (const path of paths) {
    if (/^\/(?:api|spec)(?:\/|$)/.test(path)) continue;
    const routePrefix = path.match(/^\/(?:en|es-MX)(?=\/|$)/)?.[0] ?? "";
    if (single) expect(routePrefix, path).toBe(prefix);
    else expect(["/en", "/es-MX"], path).toContain(routePrefix);
  }
}

// Only the worker's local capture service. Never print a message or a URL
// containing a token, and don't depend on an empty inbox or a global purge.
async function capturedMail(email: string) {
  const capture = "http://127.0.0.1:8026/api/v1";
  type Message = { ID: string; To: { Address: string }[] };
  let id: string | undefined;
  await expect
    .poll(async () => {
      const res = await fetch(`${capture}/messages?limit=30`);
      if (!res.ok) throw new Error("Mailpit unavailable");
      const { messages } = (await res.json()) as { messages: Message[] };
      id = messages.find((m) => m.To.some((recipient) => recipient.Address === email))?.ID;
      return Boolean(id);
    })
    .toBe(true);
  const response = await fetch(`${capture}/message/${encodeURIComponent(id!)}`);
  if (!response.ok) throw new Error("Missing captured message");
  return (await response.json()) as { HTML: string; Subject: string };
}

for (const [locale, other, messages] of [
  ["en", "es-MX", en],
  ["es-MX", "en", es],
] as const) {
  if (!enabled.includes(locale)) continue;
  const prefix = omit ? "" : `/${locale}`;
  const home = prefix || "/";
  const catalog = `${prefix}/catalog`;
  const key = `${locale} ${omit ? "omitted" : "prefixed"}`;

  test.describe(key, () => {
    test.use({ locale: other });
    test.beforeEach(async ({ page, legalApp }) => {
      await page.context().addCookies([{ name: "NEXT_LOCALE", value: other, url: legalApp.url }]);
    });

    test("keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent", async ({
      page,
      legalApp,
    }) => {
      const id = randomUUID();
      const tag = `Árbol & ${id.slice(0, 8)}`;
      const db = legalApp.database;
      const categoryId = await fixtureCategoryId(db);
      const fixtures = Array.from({ length: 25 }, (_, i) => ({
        categoryId,
        id: randomUUID(),
        title: `${tag} ${i}`,
        slug: `url-${id}-${i}`,
      }));
      const variants = fixtures.map((row) => ({
        id: randomUUID(),
        productId: row.id,
        name: "Book",
        sku: row.slug,
        priceInCents: 12345,
        currency: "USD",
      }));
      await db.insert(products).values(fixtures);
      await db.insert(productVariants).values(variants);
      await db
        .insert(inventoryLevels)
        .values(variants.map(({ id }) => ({ variantId: id, totalStock: 4, availableStock: 4 })));
      const money = new Intl.NumberFormat(locale, { style: "currency", currency: "USD" }).format(
        123.45,
      );
      const origin = legalApp.url;
      async function checkReload(path: string) {
        await expect(page).toHaveURL(origin + path);
        await waitForStreamedContent(page);
        await checkLinks(page, prefix);
        if (omit) {
          const old = `/${locale}${path === "/" ? "" : path}`;
          const response = await page.request.get(old, { maxRedirects: 0 });
          expect(response.status(), old).toBe(308);
          expect(new URL(response.headers().location!, origin).href).toBe(origin + path);
        }
        const response = await page.reload();
        expect(response?.status()).toBe(200);
        expect(response?.request().redirectedFrom()).toBeNull();
        expect((await response!.text()).match(/<html\b[^>]*>/)?.[0]).toContain(`lang="${locale}"`);
        await waitForStreamedContent(page);
        await expect(page).toHaveURL(origin + path);
        await expect(page.locator("html")).toHaveAttribute("lang", locale);
        await checkLinks(page, prefix);
      }
      const go = await page.goto(home);
      expect(go?.request().redirectedFrom()).toBeNull();
      await checkReload(home);
      await expect(page).toHaveTitle(messages.Home.heroTitle);
      await expect(page.getByRole("link", { name: messages.Navigation.switchLocale })).toHaveCount(
        single ? 0 : 1,
      );
      await page.getByTestId("cookie-accept-all").click();
      const stylesheet = page.locator('link[rel="stylesheet"][href^="/_next/"]');
      const [asset] = await stylesheet.evaluateAll((links) =>
        links.map((link) => link.getAttribute("href")),
      );
      if (!asset) throw new Error("Missing CSS asset");
      const css = await page.request.get(asset, { maxRedirects: 0 });
      expect(css.status()).toBe(200);
      expect(css.headers()["content-type"]).toContain("text/css");
      await page.locator(`header nav a[href="${catalog}"]`).click();
      await checkReload(catalog);
      await expect(page.locator("h1")).toHaveText(messages.Catalog.title);
      await page.getByTestId("search-trigger").click();
      await page.locator("header").getByRole("searchbox").fill(tag);
      await page.locator("header").getByRole("searchbox").press("Enter");
      await page.waitForURL((url) => url.pathname === catalog && url.searchParams.get("q") === tag);
      await waitForStreamedContent(page);
      const next = page
        .getByTestId("catalog-pagination")
        .getByRole("link", { name: messages.Catalog.nextPage });
      await expect(next).toBeVisible();
      const nextUrl = new URL((await next.getAttribute("href"))!, origin);
      expect(nextUrl.pathname).toBe(catalog);
      expect(Object.fromEntries(nextUrl.searchParams)).toMatchObject({ q: tag, page: "2" });
      await next.click();
      await page.waitForURL(nextUrl.href);
      await waitForStreamedContent(page);
      const listing = page.locator(`main a[href^="${prefix}/products/"]`);
      await expect(listing).toHaveCount(1);
      const productPath = (await listing.getAttribute("href"))!;
      await expect(listing).toContainText(money);
      const itemList = JSON.parse(
        (await page.locator("#catalog-item-list-json-ld").textContent())!,
      );
      expect(itemList.itemListElement).toMatchObject([{ url: origin + productPath }]);
      await listing.click();
      await checkReload(productPath);
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
        "href",
        origin + productPath,
      );
      await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
        "content",
        origin + productPath,
      );
      await expect(page.locator('meta[property="og:locale"]')).toHaveAttribute(
        "content",
        locale === "en" ? "en_US" : "es_MX",
      );
      const alternates = page.locator('link[rel="alternate"][hreflang]');
      await expect(alternates).toHaveCount(enabled.length + 1);
      const product = productPath.slice(prefix.length);
      const expectedUrl = (language: string) => `${origin}${omit ? "" : `/${language}`}${product}`;
      for (const language of [...enabled, "x-default"]) {
        const target = language === "x-default" ? enabled[0]! : language;
        await expect(page.locator(`link[rel="alternate"][hreflang="${language}"]`)).toHaveAttribute(
          "href",
          expectedUrl(target),
        );
      }
      const graph = JSON.parse((await page.locator("#pdp-product-json-ld").textContent())!)[
        "@graph"
      ];
      expect(graph[0].url).toBe(origin + productPath);
      expect(graph[1].itemListElement.map((entry: { item: string }) => entry.item)).toEqual(
        [home, catalog, productPath].map((path) => origin + path),
      );
      await expect(page.locator("main")).toContainText(money);
      await page.getByTestId("add-to-cart-button").click();
      const drawer = page.getByTestId("cart-drawer");
      await expect(drawer).toBeVisible();
      await expect(drawer).toContainText(money);
      await drawer.locator(`a[href="${prefix}/cart"]`).click();
      await checkReload(`${prefix}/cart`);
      await expect(page.locator("h1")).toHaveText(messages.Cart.title);
      await expect(page.locator("main")).toContainText(money);
      await page.locator(`main a[href="${prefix}/checkout"]`).click();
      await checkReload(`${prefix}/checkout`);
      await expect(page.locator("h1")).toHaveText(messages.Checkout.title);
      await expect(page.locator("main")).toContainText(money);
      const buyer = `url-${id}@example.test`;
      const form = page.locator("form").filter({ has: page.locator('[name="acceptTerms"]') });
      for (const [name, value] of Object.entries({
        email: buyer,
        fullName: "Buyer",
        line1: "Calle 1",
        city: "Nogales",
        state: "Sonora",
        postalCode: "84000",
        country: "MX",
      }))
        await form.locator(`[name="${name}"]`).fill(value);
      await form.locator('[name="acceptTerms"]').check();
      await form.locator('[name="acceptPrivacy"]').check();
      await submitAndReturn(
        page,
        form.getByRole("button", { name: messages.Checkout.placeOrder }),
        prefix,
      );
      const [order] = await db
        .select({ number: orders.orderNumber, privacy: orders.privacyVersion })
        .from(orders)
        .where(eq(orders.guestEmail, buyer));
      expect(order?.privacy).toContain(`/privacy/${locale}@`);
      expect(new URL(page.url()).pathname).toBe(`${prefix}/orders/${order?.number}`);
    });

    test("serves canonical pages, preserves legacy queries and rejects disabled paths", async ({
      page,
      request,
      legalApp,
    }) => {
      const origin = legalApp.url;
      // The isolated request has no page cookie. Neither a single-language
      // build nor bare page routing may suppress the other API catalog.
      const endpoint = `${origin}/api/v1/account/orders`;
      for (const requested of [undefined, "en", "es-MX"] as const) {
        const response = await request.get(endpoint + (requested ? `?locale=${requested}` : ""), {
          headers: { "accept-language": "*" },
          maxRedirects: 0,
        });
        const expected = (requested ?? (single ? locale : "en")) === "en" ? en : es;
        expect(response.status()).toBe(401);
        expect(await response.json()).toEqual({
          error: { code: "unauthorized", message: expected.ApiErrors.unauthorized },
        });
      }
      const get = (path: string) => page.request.get(path, { maxRedirects: 0 });
      const query = "?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2";
      if (omit) {
        for (const path of [
          "",
          "/catalog",
          "/cart",
          "/checkout",
          "/admin",
          "/account",
          "/privacy",
        ]) {
          const legacy = `/${locale}${path}/${query}`;
          const target = origin + (path || "/") + query;
          for (const response of [
            await get(legacy),
            await page.request.head(legacy, { maxRedirects: 0 }),
          ]) {
            expect(response.status(), legacy).toBe(308);
            expect.soft(new URL(response.headers().location!, origin).href, legacy).toBe(target);
          }
          const disabled = await get(`/${other}${path}/${query}`);
          expect.soft(disabled.status()).toBe(404);
          expect.soft(disabled.headers().location).toBeUndefined();
          if (path) {
            const slash = await get(`${path}/${query}`);
            expect.soft(slash.status()).toBe(308);
            expect.soft(new URL(slash.headers().location!, origin).href).toBe(target);
          }
        }
      }
      // Keep Next's slash policy even for resources excluded from i18n.
      for (const path of ["/api/health", "/spec", "/spec/agent", "/robots.txt", "/sitemap.xml"]) {
        const response = await get(`${path}/?test=1`);
        expect(response.status(), path).toBe(308);
        expect(new URL(response.headers().location!, origin).href).toBe(`${origin}${path}?test=1`);
      }
      if (single) {
        for (const path of ["", "/catalog", "/privacy", "/admin"]) {
          expect((await get(`/${other}${path}`)).status()).toBe(404);
        }
        for (const path of ["", "/catalog", "/cart", "/checkout"]) {
          const canonical = (prefix + path || "/") + query;
          const legacy = (omit ? `/${locale}${path}` : path || "/") + query;
          const redirect = await get(legacy);
          expect(redirect.status(), legacy).toBe(omit ? 308 : 307);
          expect(new URL(redirect.headers().location!, origin).href).toBe(origin + canonical);
          const head = await page.request.head(legacy, { maxRedirects: 0 });
          expect(head.status()).toBe(redirect.status());
          expect(head.headers().location).toBe(redirect.headers().location);
          const destination = await get(canonical);
          // This visitor has no cart. The populated shopper journey above
          // verifies 200 on the canonical checkout; never bypass its guard.
          if (path === "/checkout") {
            expect(destination.status(), canonical).toBe(307);
            expect(new URL(destination.headers().location!, origin).href).toBe(
              `${origin}${prefix}/cart`,
            );
          } else {
            expect(destination.status(), canonical).toBe(200);
          }
        }
        const response = await get(catalog);
        expect(response.headers()["content-security-policy"]).toContain("'nonce-");
        expect(response.headers().link ?? "").not.toContain(`/${other}/`);
        for (const path of ["/api/health", "/spec", "/spec/agent", `/${locale}/catalog`]) {
          expect((await get(`/${locale}${path}`)).status()).toBe(404);
        }
      }
      const sitemap = await (await get("/sitemap.xml")).text();
      expect(sitemap).toContain(`<loc>${origin}${catalog}</loc>`);
      const robots = await (await get("/robots.txt")).text();
      for (const root of [
        "admin",
        "api",
        "checkout",
        "login",
        "account",
        "orders",
        "cart",
        "register",
      ]) {
        expect(robots).toContain(`Disallow: ${prefix}/${root}`);
        expect(robots).toContain(`Disallow: /${root}`);
      }
      if (single) {
        expect(sitemap).not.toContain(`/${other}/`);
        expect(sitemap).not.toContain(`hreflang="${other}"`);
        expect(robots).not.toContain(`/${other}/`);
      }
      for (const slug of ["privacy", "terms", "cookies", "shipping", "refunds", "accessibility"]) {
        const path = `${prefix}/${slug}`;
        const response = await get(path);
        expect(response.status(), path).toBe(200);
        const html = await response.text();
        expect(html).toContain(`lang="${locale}"`);
        expect(html).toContain(`/${slug}/${locale}@`);
        if (omit) {
          const old = await get(`/${locale}/${slug}`);
          expect(old.status()).toBe(308);
          expect(new URL(old.headers().location!, origin).href).toBe(origin + path);
        }
        if (single) expect((await get(`/${other}/${slug}`)).status()).toBe(404);
      }
      for (const path of ["/api/health", "/spec", "/spec/agent"]) {
        const res = await get(path);
        expect(res.headers().location).toBeUndefined();
        expect(res.status()).toBe(200);
      }
    });

    test("keeps admin and account authorization on canonical URLs", async ({ page, legalApp }) => {
      // Personal pages guard themselves before rendering; neither their own
      // redirect nor the layout's should need a second hop to fix the prefix.
      for (const area of [
        "account",
        "admin",
        "admin/my-profile",
        "admin/my-orders",
        "admin/my-calendar",
        "admin/my-sessions",
      ]) {
        const anon = await page.request.get(`${prefix}/${area}`, { maxRedirects: 0 });
        expect(anon.status()).toBe(307);
        expect(new URL(anon.headers().location!, legalApp.url).href).toBe(
          `${legalApp.url}${prefix}/login`,
        );
      }
      await page.goto(`${prefix}/login`);
      await waitForStreamedContent(page);
      await checkLinks(page, prefix);
      await page.getByTestId("cookie-accept-all").click();
      await page.locator("#email").fill(`${randomUUID()}@example.test`);
      await page.locator("#password").fill(randomUUID());
      await page.locator("main form button[type=submit]").click();
      await expect(page).toHaveURL(`${legalApp.url}${prefix}/login?error=invalid_credentials`);
      for (const role of ["customer", "admin"]) {
        const token = randomBytes(32).toString("hex");
        const [user] = await legalApp.database
          .insert(users)
          .values({ email: `${randomUUID()}@example.test`, role })
          .returning();
        await legalApp.database
          .insert(sessions)
          .values({ userId: user!.id, token, expiresAt: new Date(Date.now() + 600000) });
        await page.context().addCookies([
          {
            name: "commerce_session_user",
            value: signSessionToken(token),
            url: legalApp.url,
            httpOnly: true,
          },
        ]);
        if (role === "customer") {
          await page.goto(`${prefix}/admin`);
          await expect(page).toHaveURL(`${legalApp.url}${prefix}/login`);
        }
        const path = `${prefix}/${role === "admin" ? "admin" : "account"}`;
        expect((await page.goto(path))?.status()).toBe(200);
        await waitForStreamedContent(page);
        await expect(page).toHaveURL(legalApp.url + path);
        await checkLinks(page, prefix);
        if (role === "admin") {
          const inventoryPath = `${prefix}/admin/inventory`;
          const link = page.locator(`#admin-sidebar a[href="${inventoryPath}"]`);
          await link.click();
          await expect(page).toHaveURL(legalApp.url + inventoryPath);
          await waitForStreamedContent(page);
          await expect(link).toHaveAttribute("aria-current", "page");
          await checkLinks(page, prefix);
          const categoryPath = `${prefix}/admin/categories`;
          await page.locator(`#admin-sidebar a[href="${categoryPath}"]`).click();
          await expect(page).toHaveURL(legalApp.url + categoryPath);
          await waitForStreamedContent(page);
          await checkLinks(page, prefix);
          await expect(page.locator(`main a[href="${categoryPath}/new"]`).first()).toBeVisible();
        } else {
          const sent = await page.request.post("/api/v1/account/email-verification", {
            data: { locale },
            maxRedirects: 0,
          });
          expect(sent.status()).toBe(202);
          const message = await capturedMail(user!.email);
          expect(message.Subject).toContain(
            locale === "en" ? "Verify your email" : "Verifica tu correo",
          );
          const href = /href="([^"]+\/account\/verify-email\?token=[^"]+)"/.exec(message.HTML)?.[1];
          if (!href) throw new Error("Missing verification link");
          const verification = new URL(href);
          expect(verification.origin).toBe(legalApp.url);
          expect(verification.pathname).toBe(`${prefix}/account/verify-email`);
          await page.goto(verification.href);
          const [before] = await legalApp.database
            .select({ verified: users.emailVerifiedAt })
            .from(users)
            .where(eq(users.id, user!.id));
          expect(before?.verified).toBeNull();
          await page
            .getByRole("button", { name: messages.Account.verifyEmailButton, exact: true })
            .click();
          await expect(page).toHaveURL(
            `${legalApp.url}${prefix}/account?tab=security&emailVerified=1`,
          );
          const [after] = await legalApp.database
            .select({ verified: users.emailVerifiedAt })
            .from(users)
            .where(eq(users.id, user!.id));
          expect(after?.verified).toBeInstanceOf(Date);
        }
      }
    });

    test("sends the chosen language and a working canonical opt-out link via local Mailpit", async ({
      page,
      legalApp,
    }) => {
      const email = `locale-${randomUUID()}@example.test`;
      await page.goto(home);
      await waitForStreamedContent(page);
      await page.getByTestId("cookie-accept-all").click();
      await page.setViewportSize({ width: 375, height: 812 });
      const menu = page.getByRole("button", { name: messages.Navigation.toggleMenu });
      await menu.click();
      await expect(menu).toHaveAttribute("aria-expanded", "true");
      const contact = page
        .locator("header")
        .getByRole("link", { name: messages.Navigation.contact, exact: true });
      await expect(contact).toHaveAttribute("href", `${prefix}/contact`);
      await checkLinks(page, prefix);
      await menu.click();
      await page.getByTestId("newsletter-email-input").fill(email);
      await page.getByTestId("newsletter-consent").check();
      await page.getByTestId("newsletter-submit").click();
      await expect(page.getByTestId("newsletter-section").getByRole("status")).toHaveText(
        messages.Home.newsletterSuccess,
      );
      const mail = await capturedMail(email);
      expect(mail.Subject).toContain(
        locale === "en" ? "Subscription confirmed" : "Suscripción confirmada",
      );
      const href = /href="([^"]+\/unsubscribe\?token=[^"]+)"/.exec(mail.HTML)?.[1];
      if (!href) throw new Error("Missing signed opt-out link");
      const url = new URL(href);
      expect(url.origin).toBe(legalApp.url);
      expect(url.pathname).toBe(`${prefix}/unsubscribe`);
      const status = async () =>
        (
          await legalApp.database
            .select({ state: newsletterSubscribers.status })
            .from(newsletterSubscribers)
            .where(eq(newsletterSubscribers.email, email))
        )[0]?.state;
      await page.goto(url.href);
      await expect(page.getByTestId("unsubscribe-confirm")).toBeVisible();
      expect(await status()).toBe("subscribed");
      await page.getByTestId("unsubscribe-confirm").click();
      await expect(page.getByTestId("unsubscribe-status-unsubscribed")).toBeVisible();
      await expect(page).toHaveURL(`${legalApp.url}${prefix}/unsubscribe?status=unsubscribed`);
      expect(await status()).toBe("unsubscribed");

      const apiEmail = `headless-${randomUUID()}@example.test`;
      const api = await page.request.post("/api/v1/newsletter", {
        data: { email: apiEmail, locale, consent: true },
        maxRedirects: 0,
      });
      expect(api.status()).toBe(201);
      const fromApi = await capturedMail(apiEmail);
      expect(fromApi.Subject).toBe(mail.Subject);
      expect(fromApi.HTML.includes(`href="${legalApp.url}${prefix}/unsubscribe?token=`)).toBe(true);
    });
  });
}
