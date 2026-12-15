import { describe, expect, it } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { buildOpenApiDocument } from "@/modules/api/openapi";
import { buildAgentSpec } from "@/modules/api/agent-spec";

interface OpenApiDocument {
  openapi: string;
  info: { title: string; version: string };
  servers: Array<{ url: string }>;
  paths: Record<string, Record<string, unknown>>;
  components: {
    securitySchemes: Record<string, unknown>;
    schemas: Record<string, unknown>;
  };
  "x-deferred-endpoints": Array<{ path: string; reason: string }>;
}

const API_ROOT = path.join(process.cwd(), "src", "app", "api", "v1");

function findRouteFiles(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) return findRouteFiles(fullPath);
    return entry.name === "route.ts" ? [fullPath] : [];
  });
}

function routeFileToApiPath(file: string): string {
  const relative = path.relative(API_ROOT, file).replace(/\\/g, "/");
  const withoutRoute = relative.replace(/\/route\.ts$/, "");
  const segments = withoutRoute
    .split("/")
    .filter(Boolean)
    .map((segment) => segment.replace(/^\[(.+)\]$/, "{$1}"));
  return `/api/v1/${segments.join("/")}`;
}

describe("Unit: OpenAPI 3.1 contract coverage", () => {
  const document = buildOpenApiDocument("https://api.example.com") as unknown as OpenApiDocument;

  it("is a valid OpenAPI 3.1.0 document with a dynamic server URL", () => {
    expect(document.openapi).toBe("3.1.0");
    expect(document.info.title).toContain("Commerce Starter");
    expect(document.servers[0]?.url).toBe("https://api.example.com");
  });

  it("documents every shipped /api/v1 route file", () => {
    const routeFiles = findRouteFiles(API_ROOT);
    expect(routeFiles.length).toBeGreaterThan(20);

    const missing = routeFiles
      .map(routeFileToApiPath)
      .filter((apiPath) => document.paths[apiPath] === undefined);

    expect(missing, `Missing OpenAPI paths:\n${missing.join("\n")}`).toEqual([]);
  });

  it("documents import diagnostics separately from unexpected commit failures (GH-308)", () => {
    const operation = document.paths["/api/v1/admin/products/import"]!.post as {
      description: string;
      responses: Record<string, { description?: string }>;
    };
    // Expected validation/conflict outcomes stay 200 with row diagnostics.
    expect(operation.responses["200"]?.description).toContain("data.ok");
    expect(operation.responses["200"]?.description).toContain("preview_stale");
    expect(operation.responses["200"]?.description).toContain("sku_conflict");
    // Unexpected persistence failures get a documented 5xx instead of 200.
    expect(operation.responses["500"]?.description).toContain("import_commit_failed");
    expect(operation.responses["500"]?.description).toContain("import_commit_incomplete");
    expect(operation.responses["409"]?.description).toContain("import_commit_conflict");

    const schema = document.components.schemas.ProductImportResult as {
      properties: {
        data: {
          properties: Record<string, { description?: string; items?: { properties?: object } }>;
        };
      };
    };
    expect(schema.properties.data.properties.issues?.items?.properties).toHaveProperty("code");
    expect(schema.properties.data.properties.replayed?.description).toMatch(/admin_audit_log/);
  });

  it("declares Bearer and cookie security schemes", () => {
    expect(document.components.securitySchemes.bearerAuth).toBeDefined();
    expect(document.components.securitySchemes.cookieAuth).toBeDefined();
  });

  it("models the ISS-115 customization contracts", () => {
    const serialized = JSON.stringify(document);
    expect(serialized).toContain("selectedOptions");
    expect(serialized).toContain("optionsSnapshot");
    expect(document.components.schemas.SelectedOptions).toBeDefined();
    expect(document.components.schemas.OrderItem).toBeDefined();
  });

  it("allows an unconfigured empty cart to expose a null currency without a fallback", () => {
    const cart = document.components.schemas.Cart as {
      properties: Record<string, { type?: string | string[] }>;
    };
    expect(cart.properties.currency?.type).toEqual(["string", "null"]);
    expect(buildAgentSpec("https://api.example.com")).toContain("currency: string | null;");
  });

  it("documents server-owned cart revisions and safe customization references", () => {
    const cart = document.components.schemas.Cart as {
      required: string[];
      properties: Record<string, { description?: string }>;
    };
    const cartItem = document.components.schemas.CartItem as {
      properties: Record<string, { $ref?: string }>;
    };
    expect(cart.required).toContain("revision");
    expect(cart.properties.revision?.description).toContain("ignore lower revisions");
    expect(cart.properties.guestSessionId).toBeUndefined();
    expect(cartItem.properties.selectedOptionRefs?.$ref).toBe(
      "#/components/schemas/SelectedOptions",
    );
    expect(buildAgentSpec("https://api.example.com")).toContain("revision: number;");
  });

  it("keeps shipping and tax out of the checkout request contract (F1)", () => {
    const checkoutRequest = document.components.schemas["CheckoutRequest"] as {
      properties: Record<string, { enum?: string[] }>;
    };
    expect(checkoutRequest.properties.shippingInCents).toBeUndefined();
    expect(checkoutRequest.properties.taxRateBps).toBeUndefined();
    expect(checkoutRequest.properties.locale?.enum).toEqual(["en", "es-MX"]);
  });

  it("documents booking cart links and provider-not-configured checkout errors", () => {
    const addCartItem = document.components.schemas.AddCartItem as {
      properties: Record<string, { description?: string }>;
    };
    expect(addCartItem.properties.bookingNumber?.description).toMatch(/authenticated customer/);

    const checkoutResult = document.components.schemas.CheckoutResult as {
      properties: {
        data: { properties: { paymentStatus: { enum: string[] } } };
      };
    };
    expect(checkoutResult.properties.data.properties.paymentStatus.enum).toEqual([
      "session_created",
      "already_settled",
      "refunded",
    ]);

    const checkoutOperation = document.paths["/api/v1/checkout"]!.post as {
      description: string;
      responses: Record<string, { description?: string }>;
    };
    expect(checkoutOperation.description).toContain("402 payment_not_configured");
    expect(checkoutOperation.responses["402"]?.description).toContain("No configured provider");
    expect(checkoutOperation.responses["409"]?.description).toContain("Cart changed");

    const agentSpec = buildAgentSpec("https://api.example.com");
    expect(agentSpec).toContain("bookingNumber");
    expect(agentSpec).toContain("payment_not_configured");
    expect(agentSpec).toContain("before creating an order or reserving stock");
    expect(agentSpec).toContain("409 cart_changed");
    expect(agentSpec).toContain("only unchanged lines captured by its snapshot");
    expect(agentSpec).toContain("refunded");
  });

  it("requires explicit consent and documents 422/503 without client version inputs (ISS-126)", () => {
    const request = document.components.schemas.CheckoutRequest as {
      required: string[];
      properties: Record<string, { const?: boolean }>;
    };
    expect(request.required).toEqual(expect.arrayContaining(["acceptTerms", "acceptPrivacy"]));
    expect(request.properties.acceptTerms?.const).toBe(true);
    expect(request.properties.acceptPrivacy?.const).toBe(true);
    expect(request.properties.privacyVersion).toBeUndefined();
    expect(request.properties.consentAcceptedAt).toBeUndefined();
    const checkout = document.paths["/api/v1/checkout"]!.post as {
      responses: Record<
        string,
        { content?: Record<string, { schema?: { $ref?: string } }> } | undefined
      >;
    };
    expect(checkout.responses["422"]?.content?.["application/json"]?.schema?.$ref).toBe(
      "#/components/schemas/Error",
    );
    expect(checkout.responses["503"]).toBeDefined();
    const spec = buildAgentSpec("https://store.test");
    expect(spec).toContain('"acceptTerms":true,"acceptPrivacy":true');
    expect(spec).toContain("consent_required");
    expect(spec).toContain("legal_unavailable");
  });

  it("documents booking-cart authentication errors and the stock-based quantity range", () => {
    const addCart = document.paths["/api/v1/cart"]!.post as {
      responses: Record<
        string,
        { content?: Record<string, { schema?: { $ref?: string } }> } | undefined
      >;
    };
    expect(addCart.responses["401"]?.content?.["application/json"]?.schema?.$ref).toBe(
      "#/components/schemas/Error",
    );

    const updateCartItem = document.components.schemas.UpdateCartItem as {
      properties: { quantity: { minimum?: number; maximum?: number } };
    };
    expect(updateCartItem.properties.quantity.minimum).toBe(0);
    expect(updateCartItem.properties.quantity.maximum).toBeUndefined();
  });

  it("documents the complete surface with no deferred endpoints", () => {
    expect(document["x-deferred-endpoints"]).toEqual([]);
    expect(document.paths["/api/v1/newsletter"]).toBeDefined();
    expect(document.paths["/api/v1/admin/products/{id}/prompts"]).toBeDefined();
  });

  it("builds an agent pack with the dynamic base URL and all three recipes", () => {
    const markdown = buildAgentSpec("https://api.example.com");
    expect(markdown).toContain("Base URL: `https://api.example.com`");
    expect(markdown).toContain("Authorization: Bearer");
    expect(markdown).toContain("X-Cart-Id");
    expect(markdown).toContain("/api/v1/newsletter");
    expect(markdown).toContain("Option 1 — Public storefront only");
    expect(markdown).toContain("Option 2 — Public storefront + customer portal");
    expect(markdown).toContain("Option 3 — Full public + customer + admin UI");
    expect(markdown).toContain("mfa_required");
    expect(markdown).toContain("payment_not_configured");
    expect(markdown).toContain("Deferred endpoints");
  });
});
