import type { Page } from "@playwright/test";
import { eq } from "drizzle-orm";
import { expect, test as base } from "../helpers/legal-app";
import { fixtureCategoryId } from "../helpers/catalog-fixtures";
import { legalContentFixture, legalIdentityFixture } from "../helpers/legal-fixtures";
import { waitForStreamedContent } from "./helpers/streaming";
import {
  inventoryLevels,
  legalDocuments,
  legalSettings,
  products,
  productVariants,
  users,
} from "../../src/infrastructure/db/schema";
import {
  publishLegalDocument,
  saveLegalDraft,
  saveLegalIdentity,
} from "../../src/modules/compliance/editor";
import { readComplianceReport } from "../../src/modules/compliance/repository";
import en from "../../messages/en.json";
import es from "../../messages/es-MX.json";

const unsupported =
  /OXXO|\bVisa\b|Mastercard|Conekta|instant(?:ly|áne[ao])?\b|al instante|inmediatamente|immediately|24\s*h|30[- ](?:day|día)|full refund|reembolso completo|[96]:00 [AP]\.?M|Encrypted Checkout|Pago Encriptado|test adapter|modo de prueba|[Ww]orkers asíncronos|verified inventory|inventario verificado/i;
const title = (key: string, locale: string) => `Fixture ${locale}: ${key} & details`;

async function visit(page: Page, path: string) {
  const response = await page.goto(path);
  expect(response?.status(), path).toBe(200);
  expect(await response!.text()).not.toContain("render-fixture-only");
  await waitForStreamedContent(page);
  expect(await page.locator("body").innerText(), path).not.toMatch(unsupported);
}

// Each state has its own migrated DB, server, and Next data cache. Never seed
// the shared compliance tables or make a provider request from this suite.
for (const state of ["disabled", "reviewed", "unknown"] as const) {
  const reviewed = state === "reviewed";
  const test = base.extend({
    appScenario: state === "disabled" ? "facts" : "configured-facts",
    legalSettingsUnavailable: state === "unknown",
  });
  test.describe(`Storefront facts: ${state}`, () => {
    test.beforeAll(async ({ legalApp }) => {
      const db = legalApp.database;
      if (reviewed) {
        const [user] = await db
          .insert(users)
          .values({ email: "owner@merchant.test", role: "owner" })
          .returning();
        const owner = { id: user!.id, email: user!.email, role: "owner" as const };
        await saveLegalIdentity(owner, { expectedRevision: 1, identity: legalIdentityFixture }, db);
        for (const document of await db.select().from(legalDocuments)) {
          const draft = await saveLegalDraft(
            owner,
            {
              documentId: document.id,
              expectedVersion: document.version,
              content: legalContentFixture(title(document.documentKey, document.locale)),
            },
            db,
          );
          await publishLegalDocument(
            owner,
            { documentId: document.id, expectedVersion: draft.version, reviewed: true },
            db,
          );
        }
        await db
          .update(legalSettings)
          .set({ complianceMode: "live" })
          .where(eq(legalSettings.id, 1));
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
            priceInCents: 9999,
            currency: "USD",
          })
          .returning();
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
        if (reviewed) await expect(provider).toHaveText(/Stripe/);
        else await expect(footer).not.toContainText(/Stripe/);
        // The legacy threshold has no approved denomination on this branch.
        expect(await page.locator("body").innerText()).not.toMatch(
          /Free (?:standard )?shipping|Envío [^\n]{0,24}gratis/i,
        );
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
          if (reviewed) await expect(main.getByTestId("trust-strip")).toContainText("Stripe");
          else await expect(main).not.toContainText("Stripe");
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
        expect(raw.includes("Stripe")).toBe(reviewed);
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
          if (reviewed) await expect(main).toContainText("Stripe");
          else await expect(main).not.toContainText("Stripe");
        }
        await visit(page, `${prefix}/contact`);
        await expect(page.getByTestId("contact-form")).toBeVisible();
        await expect(main.locator('[data-testid="contact-hours"]')).toHaveCount(0);
        await expect(main).not.toContainText(/\(555\)|Architecture Ave|commerce-starter\.dev/);
        if (reviewed) await expect(main).toContainText(legalIdentityFixture.contactEmail);
        await visit(page, `${prefix}/status`);
        // Status deliberately skips normal shell reads even on an otherwise
        // configured site; it must not advertise a fallback provider.
        await expect(footer).not.toContainText("Stripe");
      });
    }
  });
}
