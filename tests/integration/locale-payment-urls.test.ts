import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { NextRequest } from "next/server";
import { afterAll, afterEach, beforeAll, expect, it, vi } from "vitest";
import { inventoryLevels, orders, products, productVariants } from "@/infrastructure/db/schema";
import { seedLegalDefaults } from "@/modules/compliance/seed";
import { createDisposableDatabase } from "../helpers/disposable-database";
import { fixtureCategoryId } from "../helpers/catalog-fixtures";

const origin = "https://shop.example.test";
let fixture: Awaited<ReturnType<typeof createDisposableDatabase>>;
const variantId = randomUUID();

beforeAll(async () => {
  fixture = await createDisposableDatabase();
  await fixture.migrateThrough();
  // Both adapters accept MXN; Conekta does not accept the legacy USD default.
  await fixture.configureCheckout("MXN");
  const db = fixture.connection;
  await seedLegalDefaults(db);
  const id = randomUUID();
  await db.insert(products).values({
    id,
    title: "Return URL fixture",
    slug: `return-${id}`,
    categoryId: await fixtureCategoryId(db),
  });
  await db
    .insert(productVariants)
    .values({
      id: variantId,
      productId: id,
      name: "Book",
      sku: id,
      priceInCents: 12000,
      currency: "MXN",
    });
  await db.insert(inventoryLevels).values({ variantId, availableStock: 50, totalStock: 50 });
  // Select the isolated, migrated PostgreSQL target, not the process-global pool.
  vi.doMock("@/infrastructure/db/client", () => ({ db, sql: fixture.client }));
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.resetModules();
});

afterAll(async () => {
  vi.doUnmock("@/infrastructure/db/client");
  vi.resetModules();
  await fixture?.close();
});

// Public paths are a deployment-level constraint. The headless contract still
// accepts both document locales (default en) even on a one-language storefront.
for (const [languages, mode, locale, prefix] of [
  ["en,es-MX", "always", "en", "/en"],
  ["en,es-MX", "always", "es-MX", "/es-MX"],
  ["en", "always", "es-MX", "/en"],
  ["es-MX", "always", undefined, "/es-MX"],
  ["en", "never", "en", ""],
  ["es-MX", "never", "es-MX", ""],
] as const) {
  it(`${languages}/${mode}, API ${locale ?? "default"}: checkout redirects, verification mail and both compliance checks`, async () => {
    vi.resetModules();
    vi.stubEnv("NEXT_PUBLIC_STOREFRONT_LOCALES", languages);
    vi.stubEnv("NEXT_PUBLIC_LOCALE_PREFIX", mode);
    vi.stubEnv("APP_URL", origin + "/");
    vi.stubEnv("STRIPE_SECRET_KEY", "local-serialization-only");
    vi.stubEnv("CONEKTA_PRIVATE_KEY", "local-serialization-only");

    const { readComplianceReport } = await import("@/modules/compliance/repository");
    const report = await readComplianceReport();
    for (const legal of ["en", "es-MX"]) {
      expect(report.checks).toContainEqual(
        expect.objectContaining({ check: `${legal}/legal-database`, status: "pass" }),
      );
      // Six page URLs, seven governed documents (including the short notice).
      const keys = [
        "privacy",
        "privacy-simplified",
        "terms",
        "cookies",
        "shipping",
        "refunds",
        "accessibility",
      ];
      expect(
        report.checks
          .map((row) => row.check)
          .filter((check) => check.startsWith(`${legal}/`) && check.endsWith("-publication"))
          .sort(),
      ).toEqual(keys.map((key) => `${legal}/legal-${key}-publication`).sort());
    }
    const { buildEmailVerificationUrl } = await import("@/modules/privacy/email-verification");
    expect(buildEmailVerificationUrl(locale ?? "en", "a+b/c=")).toBe(
      `${origin}${prefix}/account/verify-email?token=a%2Bb%2Fc%3D`,
    );
    const { cartService } = await import("@/modules/cart/service");
    const { POST } = await import("@/app/api/v1/checkout/route");

    // Real order, adapters and serializers. Capture only the return parameters
    // at the transport boundary; no external request or provider result claim.
    for (const paymentProvider of ["stripe", "conekta"] as const) {
      const captured: { success: string | null; cancel: string | null }[] = [];
      const redirectUrl = "https://payment.example.test/hosted";
      vi.stubGlobal("fetch", async (target: string, init: RequestInit) => {
        if (typeof init.body !== "string" || init.method !== "POST")
          throw new Error("Unexpected request");
        if (
          target === "https://api.stripe.com/v1/checkout/sessions" &&
          paymentProvider === "stripe"
        ) {
          const fields = new URLSearchParams(init.body);
          captured.push({ success: fields.get("success_url"), cancel: fields.get("cancel_url") });
          return Response.json({
            id: randomUUID(),
            url: redirectUrl,
            amount_total: 13_920,
            currency: "mxn",
          });
        }
        if (target === "https://api.conekta.io/orders" && paymentProvider === "conekta") {
          const { checkout } = JSON.parse(init.body);
          captured.push({ success: checkout.success_url, cancel: checkout.failure_url });
          return Response.json({
            id: randomUUID(),
            checkout: { url: redirectUrl },
            amount: 13_920,
            currency: "MXN",
          });
        }
        throw new Error("Unexpected transport");
      });
      const cartId = await cartService.getOrCreateGuestCart(`url-${randomUUID()}`);
      await cartService.addItem(cartId, { variantId, quantity: 1 });
      const response = await POST(
        new NextRequest("https://api.example.test/api/v1/checkout", {
          method: "POST",
          headers: { "content-type": "application/json", "x-cart-id": cartId },
          body: JSON.stringify({
            locale,
            paymentProvider,
            acceptPrivacy: true,
            acceptTerms: true,
            guestEmail: "url@example.test",
            shippingAddress: {
              fullName: "Shopper",
              line1: "Calle 1",
              city: "Nogales",
              state: "Sonora",
              postalCode: "84000",
              country: "MX",
            },
          }),
        }),
        { params: Promise.resolve({}) },
      );
      expect(response.status).toBe(200);
      const { data } = await response.json();
      expect(data).toMatchObject({
        provider: paymentProvider,
        paymentStatus: "session_created",
        redirectUrl,
      });
      const [saved] = await fixture.connection
        .select({ number: orders.orderNumber, privacy: orders.privacyVersion })
        .from(orders)
        .where(eq(orders.orderNumber, data.orderNumber));
      expect(saved?.privacy).toContain(`/privacy/${locale ?? "en"}@`);
      expect(captured).toEqual([
        {
          success: `${origin}${prefix}/orders/${saved?.number}?placed=1`,
          cancel: `${origin}${prefix}/checkout`,
        },
      ]);
    }
  });
}
