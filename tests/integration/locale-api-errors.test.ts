import { randomUUID } from "node:crypto";
import { testCategoryId } from "./helpers/catalog-fixtures";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import { inventoryLevels, products, productVariants } from "@/infrastructure/db/schema";
import { seedLegalDefaults } from "@/modules/compliance/seed";
import { catalogService } from "@/modules/catalog/service";
import { registerUser } from "@/modules/identity/service";
import { POST as loginPOST } from "@/app/api/v1/auth/login/route";
import { GET as productsGET } from "@/app/api/v1/catalog/products/route";
import { GET as productDetailGET } from "@/app/api/v1/catalog/products/[slug]/route";
import { GET as cartGET } from "@/app/api/v1/cart/route";
import { GET as slotsGET } from "@/app/api/v1/booking/slots/route";
import { POST as newsletterPOST } from "@/app/api/v1/newsletter/route";
import { POST as contactPOST } from "@/app/api/v1/contact/route";
import { GET as errorsGET } from "@/app/api/v1/errors/route";
import { GET as accountOrdersGET } from "@/app/api/v1/account/orders/route";

/**
 * Route-level localization parity (ISS-309 AC-02 / AC-04).
 *
 * Same request, one `Accept-Language` header apart: status, machine code, and
 * structured details must be byte-identical while the human sentence changes.
 * Nothing here asserts English prose — the contract is the code.
 */

const BASE = "http://localhost:3000";
const PASSWORD = "LocaleParityPassword123!";
const context = { params: Promise.resolve({}) };

interface ErrorEnvelope {
  error: { code: string; message: string; details?: unknown };
}

const STRINGS = "en-US,en;q=0.9";
const SPANISH = "es-MX,es;q=0.9";

function request(
  pathname: string,
  options: {
    method?: string;
    body?: unknown;
    headers?: Record<string, string>;
  } = {},
): NextRequest {
  const headers: Record<string, string> = { ...options.headers };
  if (options.body !== undefined) headers["content-type"] = "application/json";
  return new NextRequest(`${BASE}${pathname}`, {
    method: options.method ?? "GET",
    headers,
    ...(options.body === undefined ? {} : { body: JSON.stringify(options.body) }),
  });
}

/** Calls the same handler twice, once per language, from identical requests. */
async function pair<T>(
  call: (nextRequest: NextRequest) => Promise<Response>,
  pathname: string,
  options: { method?: string; body?: unknown; headers?: Record<string, string> } = {},
): Promise<{ en: T; es: T; enResponse: Response; esResponse: Response }> {
  const enResponse = await call(
    request(pathname, { ...options, headers: { ...options.headers, "accept-language": STRINGS } }),
  );
  const esResponse = await call(
    request(pathname, { ...options, headers: { ...options.headers, "accept-language": SPANISH } }),
  );
  return {
    en: (await enResponse.json()) as T,
    es: (await esResponse.json()) as T,
    enResponse,
    esResponse,
  };
}

function expectSameContract(envelope: ErrorEnvelope, other: ErrorEnvelope) {
  expect(other.error.code).toBe(envelope.error.code);
  expect(other.error.details).toEqual(envelope.error.details);
}

describe("Integration: API error localization parity", () => {
  const unique = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  const slug = `locale-parity-${unique}`;
  let productId: string;
  let variantId: string;
  let bookingVariantId: string;
  let token: string;

  beforeAll(async () => {
    await seedLegalDefaults(db);

    const adminEmail = `locale-parity-admin-${unique}@example.com`;
    await registerUser({ email: adminEmail, password: PASSWORD, role: "admin" });
    const login = await loginPOST(
      request("/api/v1/auth/login", {
        method: "POST",
        body: { email: adminEmail, password: PASSWORD },
      }),
      context,
    );
    expect(login.status).toBe(200);
    token = ((await login.json()) as { data: { token: string } }).data.token;

    const product = await catalogService.createProduct({
      categoryId: await testCategoryId(),
      title: `Locale Parity Product ${unique}`,
      slug,
      productType: "physical",
      variants: [
        {
          name: "Standard",
          sku: `SKU-LOCALE-${unique}`,
          priceInCents: 2500,
          currency: "USD",
          initialStock: 5,
        },
      ],
    });
    productId = product.id;
    variantId = (await catalogService.getProductById(product.id))!.variants[0]!.id;

    const booking = await catalogService.createProduct({
      categoryId: await testCategoryId(),
      title: `Locale Parity Session ${unique}`,
      slug: `${slug}-booking`,
      productType: "booking",
      variants: [
        {
          name: "Session",
          sku: `SKU-LOCALE-BOOK-${unique}`,
          priceInCents: 5000,
          currency: "USD",
          initialStock: 5,
        },
      ],
    });
    bookingVariantId = (await catalogService.getProductById(booking.id))!.variants[0]!.id;
  });

  afterAll(async () => {
    const variants = await db
      .select({ id: productVariants.id })
      .from(productVariants)
      .where(eq(productVariants.productId, productId));
    if (variants.length > 0) {
      await db.delete(inventoryLevels).where(
        inArray(
          inventoryLevels.variantId,
          variants.map((variant) => variant.id),
        ),
      );
    }
    await db.delete(products).where(eq(products.slug, slug));
    await db.delete(products).where(eq(products.slug, `${slug}-booking`));
  });

  it("returns the same code and status for an unknown product in both languages", async () => {
    const { en, es, enResponse, esResponse } = await pair<ErrorEnvelope>(
      (nextRequest) =>
        productDetailGET(nextRequest, { params: Promise.resolve({ slug: "no-such-product" }) }),
      "/api/v1/catalog/products/no-such-product",
    );

    expect(enResponse.status).toBe(404);
    expect(esResponse.status).toBe(404);
    expect(en.error.code).toBe("product_not_found");
    expectSameContract(en, es);
    expect(en.error.message.length).toBeGreaterThan(0);
    expect(es.error.message.length).toBeGreaterThan(0);
    // Localized text really is different; only the contract is fixed.
    expect(es.error.message).not.toBe(en.error.message);
    expect(esResponse.headers.get("vary")).toContain("Accept-Language");
  });

  it("keeps validation field paths identical across languages", async () => {
    const { en, es, enResponse, esResponse } = await pair<ErrorEnvelope>(
      (nextRequest) => productsGET(nextRequest, context),
      "/api/v1/catalog/products?limit=not-a-number&currency=ZZZ",
    );

    expect(enResponse.status).toBe(400);
    expect(esResponse.status).toBe(400);
    expect(en.error.code).toBe("validation_error");
    expectSameContract(en, es);
    const details = en.error.details as {
      fields: string[];
      issues: Array<{ path: string; code: string }>;
    };
    expect(details.fields.length).toBeGreaterThan(0);
    // Field paths and Zod codes are machine data: no prose, no reflected input.
    for (const issue of details.issues) {
      expect(issue).toEqual({ path: expect.any(String), code: expect.any(String) });
    }
    expect(JSON.stringify(details)).not.toContain("not-a-number");
    expect(JSON.stringify(details)).not.toContain("ZZZ");
  });

  it("localizes newsletter refusals without touching consent or retry contracts", async () => {
    const missingConsent = await pair<ErrorEnvelope>(
      (nextRequest) => newsletterPOST(nextRequest, context),
      "/api/v1/newsletter",
      { method: "POST", body: { email: "person@example.com" } },
    );
    expect(missingConsent.enResponse.status).toBe(422);
    expect(missingConsent.esResponse.status).toBe(422);
    expect(missingConsent.en.error.code).toBe("consent_required");
    expectSameContract(missingConsent.en, missingConsent.es);

    const invalidEmail = await pair<ErrorEnvelope>(
      (nextRequest) => newsletterPOST(nextRequest, context),
      "/api/v1/newsletter",
      { method: "POST", body: { email: "not-an-email", consent: true } },
    );
    expect(invalidEmail.enResponse.status).toBe(400);
    expect(invalidEmail.esResponse.status).toBe(400);
    expect(invalidEmail.en.error.code).toBe("validation_error");
    expectSameContract(invalidEmail.en, invalidEmail.es);
  });

  it("keeps contact field codes and the consent gate language-independent", async () => {
    const refused = await pair<ErrorEnvelope>(
      (nextRequest) => contactPOST(nextRequest, context),
      "/api/v1/contact",
      {
        method: "POST",
        body: { name: "Buyer", email: "buyer@example.com", subject: "Order", message: "Hello" },
      },
    );
    expect(refused.enResponse.status).toBe(422);
    expect(refused.en.error.code).toBe("consent_required");
    expectSameContract(refused.en, refused.es);

    const invalid = await pair<ErrorEnvelope>(
      (nextRequest) => contactPOST(nextRequest, context),
      "/api/v1/contact",
      {
        method: "POST",
        body: {
          name: "",
          email: "buyer@example.com",
          subject: "Order",
          message: "Hello",
          consent: true,
        },
      },
    );
    // Parsed before the service sees it, so it is a plain validation refusal —
    // the point is that the code and the field path do not move with language.
    expect(invalid.enResponse.status, JSON.stringify(invalid.en)).toBe(400);
    expect(invalid.esResponse.status).toBe(400);
    expect(invalid.en.error.code).toBe("validation_error");
    expect(invalid.es.error.code).toBe("validation_error");
    expect(invalid.es.error.details).toEqual(invalid.en.error.details);
    expect(invalid.en.error.details).toMatchObject({ fields: ["name"] });
  });

  it("does not let the response language change a cart or booking status code", async () => {
    const cart = await pair<ErrorEnvelope>(
      (nextRequest) => cartGET(nextRequest, context),
      "/api/v1/cart",
      {
        headers: { "x-cart-id": randomUUID() },
      },
    );
    expect(cart.enResponse.status).toBe(404);
    expect(cart.en.error.code).toBe("cart_not_found");
    expectSameContract(cart.en, cart.es);

    const slots = await pair<ErrorEnvelope>(
      (nextRequest) => slotsGET(nextRequest, context),
      `/api/v1/booking/slots?variantId=${bookingVariantId}&start=2026-03-02T10:00:00Z&end=2026-03-01T10:00:00Z`,
    );
    expect(slots.enResponse.status).toBe(400);
    expect(slots.en.error.code).toBe("invalid_date_range");
    expectSameContract(slots.en, slots.es);
  });

  it("answers an unauthenticated account read in both languages", async () => {
    const { en, es, enResponse, esResponse } = await pair<ErrorEnvelope>(
      (nextRequest) => accountOrdersGET(nextRequest, context),
      "/api/v1/account/orders",
    );
    expect(enResponse.status).toBe(401);
    expect(esResponse.status).toBe(401);
    expect(en.error.code).toBe("unauthorized");
    expectSameContract(en, es);
    // A bearer-shaped value is never echoed back.
    expect(JSON.stringify(es)).not.toContain("Bearer");
  });

  it("honours ?locale= over Accept-Language on a real route", async () => {
    const response = await productDetailGET(
      request("/api/v1/catalog/products/no-such-product?locale=es-MX", {
        headers: { "accept-language": STRINGS },
      }),
      { params: Promise.resolve({ slug: "no-such-product" }) },
    );
    const body = (await response.json()) as ErrorEnvelope;
    expect(body.error.code).toBe("product_not_found");
    const english = await productDetailGET(
      request("/api/v1/catalog/products/no-such-product", {
        headers: { "accept-language": STRINGS },
      }),
      { params: Promise.resolve({ slug: "no-such-product" }) },
    );
    expect(body.error.message).not.toBe(((await english.json()) as ErrorEnvelope).error.message);
  });

  it("publishes the whole error catalog, and one entry on request", async () => {
    const all = await errorsGET(request("/api/v1/errors"), context);
    expect(all.status).toBe(200);
    expect(all.headers.get("cache-control")).toContain("max-age=300");
    expect(all.headers.get("vary")).toContain("Accept-Language");
    const body = (await all.json()) as {
      locales: string[];
      codes: Array<{ code: string; status: number; messages: Record<string, string> }>;
    };
    expect(body.locales).toEqual(["en", "es-MX"]);
    expect(body.codes.length).toBeGreaterThan(50);
    for (const entry of body.codes) {
      expect(Number.isInteger(entry.status)).toBe(true);
      expect(entry.messages["en"]!.length).toBeGreaterThan(0);
      expect(entry.messages["es-MX"]!.length).toBeGreaterThan(0);
      // Interpolation stays in the documented `{name}` form: the catalog is the
      // template a client fills in, so a stray `{` would mean a broken key.
      for (const message of [entry.messages["en"]!, entry.messages["es-MX"]!]) {
        for (const placeholder of message.match(/\{[^}]*\}/g) ?? []) {
          expect(placeholder).toMatch(/^\{[a-z][A-Za-z0-9]*\}$/);
        }
        expect(message).not.toMatch(/\{[^}]*\{[^}]*\}/);
      }
    }
    const known = new Set(body.codes.map((entry) => entry.code));
    for (const expected of [
      "validation_error",
      "unauthorized",
      "consent_required",
      "payment_provider_error",
      "insufficient_stock",
      "transition_denied",
    ]) {
      expect(known.has(expected), expected).toBe(true);
    }

    const one = await errorsGET(request("/api/v1/errors?code=cart_not_found"), context);
    const narrowed = (await one.json()) as { codes: Array<{ code: string }> };
    expect(narrowed.codes.map((entry) => entry.code)).toEqual(["cart_not_found"]);

    const unknown = await errorsGET(request("/api/v1/errors?code=made_up"), context);
    expect(((await unknown.json()) as { codes: unknown[] }).codes).toEqual([]);

    const flat = await errorsGET(request("/api/v1/errors?format=flat"), context);
    const flatBody = (await flat.json()) as Record<string, Record<string, string>>;
    expect(Object.keys(flatBody)).toEqual(["en", "es-MX"]);
    expect(flatBody["es-MX"]!.invalid_credentials).toBeTruthy();
  });

  it("keeps /api/v1/errors free of authenticated data", async () => {
    const response = await errorsGET(
      request("/api/v1/errors?code=invalid_credentials", {
        headers: { authorization: `Bearer ${token}` },
      }),
      context,
    );
    expect(response.status).toBe(200);
    const text = JSON.stringify(await response.json());
    expect(text).not.toContain(token);
    // The catalog is public text; what must never appear is a real address,
    // a credential or the caller's own submitted value.
    expect(text).not.toMatch(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i);
    expect(text).not.toMatch(/Bearer\s/i);
  });
});
