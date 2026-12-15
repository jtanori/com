import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import type { Page } from "@playwright/test";
import { expect, test as base } from "../helpers/legal-app";
import { fixtureCategoryId } from "../helpers/catalog-fixtures";
import { legalIdentityFixture } from "../helpers/legal-fixtures";
import { waitForStreamedContent } from "./helpers/streaming";
import {
  carts,
  cartItems,
  inventoryLevels,
  products,
  productVariants,
  storeCurrencySettings,
} from "../../src/infrastructure/db/schema";
import { readComplianceReport } from "../../src/modules/compliance/repository";
import en from "../../messages/en.json";
import es from "../../messages/es-MX.json";

const unsupported =
  /OXXO|\bVisa\b|Mastercard|instant(?:ly|áne[ao])?\b|al instante|inmediatamente|immediately|24\s*h|30[- ](?:day|día)|full refund|reembolso completo|[96]:00 [AP]\.?M|Encrypted Checkout|Pago Encriptado|test adapter|modo de prueba|[Ww]orkers asíncronos|verified inventory|inventario verificado/i;
const title = (key: string, locale: string) => `Fixture ${locale}: ${key} & details`;

async function checkPage(page: Page, path: string, excluded: RegExp) {
  const response = await page.goto(path);
  expect(response?.status(), path).toBe(200);
  expect(await response!.text()).not.toContain("render-fixture-only");
  await waitForStreamedContent(page);
  const body = await page.locator("body").innerText();
  expect(body, path).not.toMatch(unsupported);
  expect(body, path).not.toMatch(excluded);
}

// Each state has its own migrated DB, server, and Next data cache. Never seed
// the shared compliance tables or make a provider request from this suite.
for (const [state, appScenario, currency, expected, reviewed] of [
  ["disabled", "facts", "MXN", null, false],
  ["configured demo draft", "draft-facts", "USD", null, false],
  ["reviewed", "configured-facts", "USD", "Stripe", true],
  ["unknown", "configured-facts", "MXN", null, false],
  ["Conekta MXN", "mxn-facts", "MXN", "Conekta", true],
  ["Conekta USD unsupported", "unsupported-facts", "USD", null, true],
] as const) {
  const excluded = expected === "Conekta" ? /Stripe/i : expected ? /Conekta/i : /Stripe|Conekta/i;
  const thresholdInCents = currency === "MXN" ? 13457 : 10000;
  const fee = currency === "MXN" ? 875 : 500;
  const visit = (page: Page, path: string) => checkPage(page, path, excluded);
  const test = base.extend({
    appScenario,
    legalSettingsUnavailable: state === "unknown",
  });
  test.describe(`Storefront facts: ${state}`, () => {
    let physical: string;
    test.beforeAll(async ({ legalApp }) => {
      const db = legalApp.database;
      if (reviewed) {
        const [profile] = await db.select().from(storeCurrencySettings);
        expect(profile?.currencyLockedAt).toBeInstanceOf(Date);
        expect((await readComplianceReport(db)).ready).toBe(true);
      }
      const categoryId = await fixtureCategoryId(db);
      for (const productType of ["physical", "digital"] as const) {
        const [item] = await db
          .insert(products)
          .values({
            categoryId,
            slug: productType,
            productType,
            title: `Fixture ${productType}`,
            description: `Details for ${productType}`,
          })
          .returning();
        const [variant] = await db
          .insert(productVariants)
          .values({
            productId: item!.id,
            name: "Book",
            sku: productType,
            priceInCents: reviewed ? thresholdInCents - 1 : 9999,
            currency,
          })
          .returning();
        if (productType === "physical") physical = variant!.id;
        await db
          .insert(inventoryLevels)
          .values({ variantId: variant!.id, totalStock: 2, availableStock: 2 });
      }
    });

    for (const [locale, messages] of [
      ["en", en],
      ["es-MX", es],
    ] as const) {
      test(`${locale}: shoppers and crawlers see the same facts`, async ({ page }) => {
        const prefix = `/${locale}`;
        await visit(page, prefix);
        await expect(
          page.getByRole("link", { name: messages.Navigation.footerLinks.refunds, exact: true }),
        ).toHaveAttribute("href", `${prefix}/refunds`);
        const footer = page.locator("footer");
        await expect(footer).toHaveCount(1);
        const provider = footer.getByTestId("checkout-provider");
        if (expected) await expect(provider).toContainText(expected);
        else await expect(provider).toHaveCount(0);
        // An explicit shipping policy does not imply legal readiness or a
        // compatible checkout provider. Demo credentials do not prove either.
        if (reviewed || appScenario === "draft-facts") {
          const threshold = new Intl.NumberFormat(locale, {
            style: "currency",
            currency,
          }).format(thresholdInCents / 100);
          await expect(page.locator("body")).toContainText(
            messages.Navigation.promoBar
              .replace("<threshold></threshold>", threshold)
              .replace("{currency}", currency),
          );
        } else {
          expect(await page.locator("body").innerText()).not.toMatch(
            /Free (?:standard )?shipping|Envío [^\n]{0,24}gratis/i,
          );
        }
        const screens = process.env.THEME_PACKS?.includes("editorial-reference");
        const main = page.locator("main").first();
        const preview = main.getByTestId("faq-preview");
        const meta = await page.locator('meta[name="description"]').getAttribute("content");
        expect(meta).toEqual(messages.Home.heroSubtitle);
        expect(meta).not.toMatch(unsupported);
        if (screens) await expect(main.locator('[data-screen="landing"]')).toBeVisible();
        let previewQuestions: string[] = [];
        let previewAnswers: string[] = [];
        if (!screens) {
          await expect(preview).toBeVisible();
          await expect(main.getByTestId("trust-strip")).toContainText(messages.Home.trust1Title);
          previewQuestions = await preview.locator("h3").allTextContents();
          previewAnswers = await preview.locator("h3 + p").allTextContents();
          expect(previewAnswers.length).toBeGreaterThanOrEqual(3);
          for (const key of ["shipping", "refunds"]) {
            const link = main.getByTestId("trust-strip").locator(`a[href="${prefix}/${key}"]`);
            if (reviewed) await expect(link).toHaveText(title(key, locale));
            else await expect(link).toHaveCount(0);
          }
          if (expected) await expect(main.getByTestId("trust-strip")).toContainText(expected);
          else await expect(main).not.toContainText(excluded);
        } else {
          // The editorial landing replaces these sections; don't count them
          // as verified by the default landing assertions above.
          await expect(preview).toHaveCount(0);
          await expect(main.getByTestId("trust-strip")).toHaveCount(0);
        }

        await visit(page, `${prefix}/faq`);
        const faq = main.getByTestId("faq-answers");
        await expect(faq).toBeVisible();
        const questions = await faq.locator("h2").allTextContents();
        const answers = await faq.locator("h2 + p").allTextContents();
        expect(questions.length).toBeGreaterThanOrEqual(3);
        expect(questions[0]).toBe(messages.Home.faq1Q);
        expect(answers[0]).toBe(messages.Home.faq1A);
        if (!screens) {
          expect(questions).toEqual(previewQuestions);
          expect(answers).toEqual(previewAnswers);
        }
        expect(answers).toHaveLength(questions.length);
        if (expected)
          expect(answers[1]).toBe(messages.Home.faq2Provider.replace("{provider}", expected));
        else expect(answers[1]).toBe(messages.Home.faq2A);
        if (!reviewed) {
          await expect(faq.locator(`a[href="${prefix}/contact"]`)).toHaveText([
            messages.Home.faq2A,
            messages.Home.faq3A,
          ]);
        }
        // Playwright's text engine excludes scripts. Read the actual payload,
        // including hidden scripts, and check both cardinality and contents.
        const jsonLd = page.locator('script[type="application/ld+json"]');
        await expect(jsonLd).toHaveCount(1);
        const raw = (await jsonLd.textContent())!;
        expect(raw).not.toMatch(unsupported);
        expect(JSON.parse(raw)).toEqual({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: questions.map((name, index) => ({
            "@type": "Question",
            name,
            acceptedAnswer: { "@type": "Answer", text: answers[index] },
          })),
        });
        expect(raw).not.toMatch(excluded);
        if (expected) expect(raw).toContain(expected);
        for (const key of ["shipping", "refunds"]) {
          const href = `${prefix}/${key}`;
          const policy = faq.locator(`a[href="${href}"]`);
          await expect(policy).toHaveCount(reviewed ? 1 : 0);
          if (reviewed) {
            await expect(policy).toContainText(title(key, locale));
            await visit(page, href);
            await expect(main.getByRole("heading", { level: 1 })).toHaveText(title(key, locale));
            await visit(page, `${prefix}/faq`);
          }
        }
        for (const type of ["physical", "digital"]) {
          await visit(page, `${prefix}/products/${type}`);
          await expect(main).toContainText(`Details for ${type}`);
          await expect(main).toContainText(messages.Catalog.inStock.replace("{count}", "2"));
          await expect(page.getByTestId("add-to-cart-button")).toBeEnabled();
          for (const key of ["shipping", "refunds"]) {
            const link = main.locator(`a[href="${prefix}/${key}"]`);
            if (reviewed && type === "physical") await expect(link).toHaveText(title(key, locale));
            else await expect(link).toHaveCount(0);
          }
          if (expected) await expect(main).toContainText(expected);
          else await expect(main).not.toContainText(excluded);
        }
        await visit(page, `${prefix}/contact`);
        await expect(page.getByTestId("contact-form")).toBeVisible();
        await expect(main.locator('[data-testid="contact-hours"]')).toHaveCount(0);
        await expect(main).not.toContainText(/\(555\)|Architecture Ave|commerce-starter\.dev/);
        if (reviewed) await expect(main).toContainText(legalIdentityFixture.contactEmail);
        await visit(page, `${prefix}/status`);
        // Status deliberately skips normal shell reads even on an otherwise
        // configured site; it must not advertise a fallback provider.
        await expect(footer).not.toContainText(/Stripe|Conekta/);
      });

      if (!reviewed) continue;
      test(`${locale}: ${currency} shipping, drawer progress and checkout capability`, async ({
        page,
        legalApp,
      }) => {
        const db = legalApp.database;
        const guestSessionId = randomUUID(),
          cartId = randomUUID();
        await db.insert(carts).values({ id: cartId, guestSessionId, currency });
        await db.insert(cartItems).values({ cartId, variantId: physical, quantity: 1 });
        await page
          .context()
          .addCookies([
            { name: "commerce_guest_session", value: guestSessionId, url: legalApp.url },
          ]);
        const money = (n: number) =>
          new Intl.NumberFormat(locale, { style: "currency", currency }).format(n / 100);
        const check = async (subtotal: number, shipping: number) => {
          await visit(page, `/${locale}/cart`);
          const amount = page.getByTestId("cart-shipping");
          const cartTotal = page.locator("main").getByTestId("cart-subtotal");
          await expect(cartTotal).toHaveText(money(subtotal));
          await expect(cartTotal).toHaveAttribute("data-currency", currency);
          await expect(amount).toHaveAttribute("data-currency", currency);
          await expect(amount).toHaveText(money(shipping));
          await page.getByTestId("cart-drawer-trigger").click();
          const drawer = page.getByTestId("cart-drawer");
          await expect(drawer).toHaveAttribute("aria-busy", "false");
          const total = drawer.getByTestId("cart-subtotal");
          await expect(total).toHaveAttribute("data-currency", currency);
          await expect(total).toHaveText(money(subtotal));
          if (shipping) {
            await expect(drawer).toContainText(
              `${money(thresholdInCents - subtotal)} ${messages.Cart.away}`,
            );
            await expect(drawer).not.toContainText(messages.Cart.unlockedFreeShipping);
          } else {
            await expect(drawer).toContainText(messages.Cart.unlockedFreeShipping);
          }
          await visit(page, `/${locale}/checkout`);
          await expect(cartTotal).toHaveText(money(subtotal));
          await expect(cartTotal).toHaveAttribute("data-currency", currency);
          await expect(amount).toHaveText(money(shipping));
          await expect(amount).toHaveAttribute("data-currency", currency);
          const submit = page.getByRole("button", {
            name: messages.Checkout.placeOrder,
            exact: true,
          });
          if (expected) await expect(submit).toBeEnabled();
          else {
            await expect(submit).toBeDisabled();
            await expect(page.getByTestId("checkout-provider-unsupported")).toBeVisible();
          }
        };
        await check(thresholdInCents - 1, fee);
        // Add one minor unit, not a currency conversion. Test the exact
        // inclusive boundary on the same independently configured store.
        const productId = randomUUID(),
          penny = randomUUID(),
          line = randomUUID();
        await db.insert(products).values({
          id: productId,
          slug: productId,
          title: "Fixture penny",
          categoryId: await fixtureCategoryId(db),
        });
        await db
          .insert(productVariants)
          .values({ id: penny, productId, sku: penny, name: "Extra", priceInCents: 1, currency });
        await db
          .insert(inventoryLevels)
          .values({ variantId: penny, totalStock: 4, availableStock: 4 });
        await db.insert(cartItems).values({ id: line, cartId, variantId: penny, quantity: 1 });
        await check(thresholdInCents, 0);
        await db.update(cartItems).set({ quantity: 2 }).where(eq(cartItems.id, line));
        await check(thresholdInCents + 1, 0);
      });

      test(`${locale}: ${currency} free shipping needs no minimum; missing policy hides all quotes`, async ({
        page,
        legalApp,
      }) => {
        const db = legalApp.database;
        const guestSessionId = randomUUID(),
          cartId = randomUUID();
        await db.insert(carts).values({ id: cartId, guestSessionId, currency });
        await db.insert(cartItems).values({ cartId, variantId: physical, quantity: 1 });
        await page
          .context()
          .addCookies([
            { name: "commerce_guest_session", value: guestSessionId, url: legalApp.url },
          ]);
        const profile = await db.query.storeCurrencySettings.findFirst();
        try {
          await db
            .update(storeCurrencySettings)
            .set({
              shippingPolicies: {
                [currency]: { freeThresholdInCents: thresholdInCents, standardInCents: 0 },
              },
            })
            .where(eq(storeCurrencySettings.id, 1));
          await visit(page, `/${locale}/checkout`);
          const free = messages.Navigation.shippingFree;
          await expect(page.locator("body")).toContainText(free);
          await expect(page.getByTestId("cart-shipping")).toHaveText(
            new Intl.NumberFormat(locale, { style: "currency", currency }).format(0),
          );
          await page.getByTestId("cart-drawer-trigger").click();
          const drawer = page.getByTestId("cart-drawer");
          await expect(drawer).toHaveAttribute("aria-busy", "false");
          await expect(drawer).toContainText(free);
          await expect(drawer).not.toContainText(messages.Cart.freeShipping);
          await expect(drawer).not.toContainText(messages.Cart.away);
          // Even legal approval and usable credentials do not make a store
          // payable when this currency no longer has a shipping policy.
          await db
            .update(storeCurrencySettings)
            .set({ shippingPolicies: {} })
            .where(eq(storeCurrencySettings.id, 1));
          await checkPage(page, `/${locale}/checkout`, /Stripe|Conekta/i);
          await expect(page.getByTestId("checkout-shipping-unavailable")).toBeVisible();
          await expect(
            page.getByRole("button", { name: messages.Checkout.placeOrder, exact: true }),
          ).toBeDisabled();
          await expect(page.getByTestId("cart-shipping")).toHaveCount(0);
          await expect(page.locator("body")).not.toContainText(free);
          await page.getByTestId("cart-drawer-trigger").click();
          await expect(drawer).toContainText(messages.Cart.shippingPolicyUnavailable);
          await expect(drawer).not.toContainText(messages.Cart.unlockedFreeShipping);
        } finally {
          await db
            .update(storeCurrencySettings)
            .set({ shippingPolicies: profile!.shippingPolicies })
            .where(eq(storeCurrencySettings.id, 1));
        }
      });
    }
  });
}
