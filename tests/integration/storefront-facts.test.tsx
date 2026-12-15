import { randomUUID } from "node:crypto";
import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { eq } from "drizzle-orm";
import { afterAll, afterEach, beforeAll, expect, it, vi } from "vitest";
import { inventoryLevels, orders, products, productVariants } from "@/infrastructure/db/schema";
import { readLegalBundle } from "@/modules/compliance/repository";
import type { LegalBundle } from "@/modules/compliance/types";
import { seedLegalDefaults } from "@/modules/compliance/seed";
import { createDisposableDatabase } from "../helpers/disposable-database";
import { fixtureCategoryId } from "../helpers/catalog-fixtures";
import en from "../../messages/en.json";
import es from "../../messages/es-MX.json";

let fixture: Awaited<ReturnType<typeof createDisposableDatabase>>;
const drafts: LegalBundle[] = [];
const variantId = randomUUID();
const cookies = new Map<string, { value: string }>();

beforeAll(async () => {
  vi.resetModules();
  fixture = await createDisposableDatabase();
  await fixture.migrateThrough();
  await fixture.configureCheckout("MXN");
  const db = fixture.connection;
  await seedLegalDefaults(db);
  for (const locale of ["en", "es-MX"]) drafts.push(await readLegalBundle(locale, db));
  await fixture.publishReviewedStorefront();
  const [product] = await db
    .insert(products)
    .values({ title: "Provider fixture", slug: "fixture", categoryId: await fixtureCategoryId(db) })
    .returning();
  await db.insert(productVariants).values({
    id: variantId,
    productId: product!.id,
    name: "Book",
    sku: "Book",
    priceInCents: 10000,
    currency: "MXN",
  });
  await db.insert(inventoryLevels).values({ variantId, availableStock: 10, totalStock: 10 });
  // Redirect the DB and replace Next request plumbing. Provider credentials
  // are inert markers; selection, orders, inventory and serializers are real.
  vi.doMock("@/infrastructure/db/client", () => ({ db, sql: fixture.client }));
  vi.doMock("next/headers", () => ({
    cookies: async () => ({
      get: (key: string) => cookies.get(key),
      set: (key: string, value: string) => cookies.set(key, { value }),
    }),
  }));
  vi.doMock("next-intl/server", () => ({ getLocale: async () => "es-MX" }));
});

afterEach(() => {
  cookies.clear();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

afterAll(async () => {
  vi.doUnmock("@/infrastructure/db/client");
  vi.doUnmock("next/headers");
  vi.doUnmock("next-intl/server");
  vi.resetModules();
  await fixture?.close();
});

it.each([
  ["", "", null],
  ["  ", "\t", null],
  ["local-only", "", "Stripe"],
  ["", "local-only", "Conekta"],
  ["local-only", "local-only", "Stripe"],
] as const)(
  "#275 default checkout and display agree: Stripe=%s Conekta=%s → %s",
  async (stripe, conekta, expected) => {
    vi.stubEnv("STRIPE_SECRET_KEY", stripe);
    vi.stubEnv("CONEKTA_PRIVATE_KEY", conekta);
    const { shoppingInfo } = await import("@/app/[locale]/shopping-info");
    const { checkoutAction } = await import("@/app/actions/commerce");
    const { cartService } = await import("@/modules/cart/service");
    const endpoints: string[] = [];
    // No external contact. Verify which adapter serializes the implicit choice,
    // not either account's methods, capabilities, charge or settlement.
    vi.stubGlobal("fetch", async (url: string) => {
      endpoints.push(url);
      const hosted = "https://payment.example.test/checkout";
      if (url === "https://api.stripe.com/v1/checkout/sessions")
        return Response.json({
          id: randomUUID(),
          url: hosted,
          amount_total: 11_600,
          currency: "mxn",
        });
      if (url === "https://api.conekta.io/orders")
        return Response.json({
          id: randomUUID(),
          checkout: { url: hosted },
          amount: 11_600,
          currency: "MXN",
        });
      throw new Error("Unexpected outbound request");
    });
    for (const draft of drafts) {
      expect(draft.mode).toBe("demo");
      const bundle = await readLegalBundle(draft.locale, fixture.connection);
      expect(bundle.mode).toBe("live");
      const facts = shoppingInfo(bundle, "MXN");
      expect(facts.policies.map((p) => p.key)).toEqual(["shipping", "refunds"]);
      expect(facts.checkoutProvider).toBe(expected);
      expect(shoppingInfo(bundle, "USD").checkoutProvider).toBe(stripe.trim() ? "Stripe" : null);
      expect(shoppingInfo(bundle, null).checkoutProvider).toBeNull();
      for (const disabled of [
        draft,
        { ...draft, mode: "live" as const },
        { ...bundle, settingsAvailable: false },
        { ...bundle, databaseAvailable: false },
      ]) {
        expect(shoppingInfo(disabled, "MXN")).toEqual({
          checkoutProvider: null,
          policies: [],
        });
      }
    }
    expect(endpoints).toEqual([]);
    const session = randomUUID();
    cookies.set("commerce_guest_session", { value: session });
    const cartId = await cartService.getOrCreateGuestCart(session);
    const before = await cartService.addItem(cartId, { variantId, quantity: 1 });
    expect(before.currency).toBe("MXN");
    const form = new FormData();
    for (const [key, value] of Object.entries({
      acceptPrivacy: "on",
      acceptTerms: "on",
      email: "fixture@merchant.test",
      fullName: "Fixture",
      line1: "Calle 1",
      city: "Nogales",
      state: "Sonora",
      postalCode: "84000",
      country: "MX",
    }))
      form.set(key, value);
    if (expected) {
      expect(await checkoutAction(form)).toMatchObject({
        provider: expected.toLowerCase(),
        paymentStatus: "session_created",
      });
    } else {
      const db = fixture.connection;
      const state = async () => ({
        cart: await cartService.getCart(cartId),
        orders: await db.select({ id: orders.id }).from(orders).orderBy(orders.id),
        stock: await db
          .select()
          .from(inventoryLevels)
          .where(eq(inventoryLevels.variantId, variantId)),
      });
      const unchanged = await state();
      await expect(checkoutAction(form)).rejects.toMatchObject({ code: "payment_not_configured" });
      expect(await state()).toEqual(unchanged);
      expect(cookies.has("commerce_order_proofs")).toBe(false);
    }
    expect(endpoints).toEqual(
      !expected
        ? []
        : [
            expected === "Stripe"
              ? "https://api.stripe.com/v1/checkout/sessions"
              : "https://api.conekta.io/orders",
          ],
    );
  },
);

it.each([
  ["en", en],
  ["es-MX", es],
] as const)("#275 %s: show only configured, localized public hours", async (locale, messages) => {
  const { readLegalBundle } = await import("@/modules/compliance/repository");
  const { publicContact } = await import("@/app/[locale]/shopping-info");
  const { brandConfig } = await import("@/config/brand");
  const { ContactContent } = await import("@/components/sections/contact-content");
  const bundle = await readLegalBundle(locale);
  const original = brandConfig.contactHours;
  const render = () =>
    renderToStaticMarkup(
      <NextIntlClientProvider messages={messages} locale={locale} timeZone="UTC">
        <ContactContent contact={publicContact(bundle)} />
      </NextIntlClientProvider>,
    );
  try {
    const hours = locale === "en" ? "Mondays, 13:00–14:00 MST" : "Lunes de 13:00 a 14:00 MST";
    brandConfig.contactHours = { [locale]: ` ${hours} ` };
    const html = render();
    expect(html).toContain('data-testid="contact-hours"');
    expect(html).toContain(messages.Pages.contactHours.replace("{hours}", hours));
    for (const value of [undefined, "", "   ", "TBD", "{{hours}}"]) {
      brandConfig.contactHours = {
        [locale]: value,
        [locale === "en" ? "es-MX" : "en"]: "Other language",
      };
      expect(render()).not.toMatch(
        /contact-hours|Other language|TBD|\(555\)|Architecture Ave|commerce-starter\.dev/,
      );
    }
  } finally {
    if (original === undefined) delete brandConfig.contactHours;
    else brandConfig.contactHours = original;
  }
});
