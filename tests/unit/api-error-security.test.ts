import { describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import { z } from "zod";
import enMessages from "../../messages/en.json";
import esMxMessages from "../../messages/es-MX.json";
import { ApiError, handleApi, toErrorResponse } from "@/app/api/v1/_lib/http";
import { InactiveVariantError } from "@/modules/inventory/types";
import { statusForApiErrorCode } from "@/modules/api/error-codes";
import { DomainError } from "@/infrastructure/errors/domain-error";
import { ApiError as ApiErrorAlias } from "@/app/api/v1/_lib/http";

const en = enMessages.ApiErrors as Record<string, string>;
const es = esMxMessages.ApiErrors as Record<string, string>;

/** Response body as the contract describes it. */
interface ErrorBody {
  error: { code: string; message: string; details?: unknown };
}

async function body(response: Response): Promise<ErrorBody> {
  return (await response.json()) as ErrorBody;
}

describe("API error disclosure", () => {
  it.each(["not found", "forbidden", "unauthorized", "other"])(
    "does not expose an unexpected %s error",
    async (keyword) => {
      const response = await toErrorResponse(
        new Error(`${keyword}: select * from users where email='person@example.com'`),
      );
      expect(response.status).toBe(500);
      expect(await body(response)).toEqual({
        error: { code: "internal_error", message: en.internal_error },
      });
    },
  );

  it("retains explicit public domain and API error contracts without forwarding prose", async () => {
    const domain = await toErrorResponse(new DomainError("not_found", "secret@example.com"));
    expect(domain.status).toBe(404);
    const domainBody = await body(domain);
    expect(domainBody.error.code).toBe("not_found");
    // Domain errors render from the catalog; the internal message is not sent.
    expect(JSON.stringify(domainBody)).not.toContain("secret@example.com");

    const api = await toErrorResponse(
      new ApiError(403, "forbidden", "Missing capability 'orders:manage' for person@example.com"),
    );
    expect(api.status).toBe(403);
    const apiBody = await body(api);
    expect(apiBody.error.code).toBe("forbidden");
    expect(JSON.stringify(apiBody)).not.toContain("person@example.com");
    expect(JSON.stringify(apiBody)).not.toContain("Missing capability");
  });

  it("does not expose non-Error exceptions", async () => {
    const response = await toErrorResponse({ cause: "secret@example.com" });
    expect(JSON.stringify(await response.json())).not.toContain("secret@example.com");
  });

  it("renders the same code and status in both languages", async () => {
    const error = new ApiError(409, "booking_conflict", "internal detail");
    const english = await toErrorResponse(error, "en");
    const spanish = await toErrorResponse(error, "es-MX");

    expect(english.status).toBe(spanish.status);
    const enBody = await body(english);
    const esBody = await body(spanish);
    expect(enBody.error.code).toBe("booking_conflict");
    expect(esBody.error.code).toBe(enBody.error.code);
    expect(esBody.error.message).toBe(es.booking_conflict);
    expect(esBody.error.message).not.toBe(enBody.error.message);
  });

  it.each([
    [new InactiveVariantError("variant-id", "hidden-sku"), 409, { variantId: "variant-id" }],
    [new DomainError("checkout_reconciliation_required", "private order"), 409, undefined],
    [new DomainError("image_cleanup_frozen", "private key"), 503, undefined],
  ] as const)(
    "localizes %s without changing the storefront contract",
    async (error, status, details) => {
      const { code } = error;
      expect(statusForApiErrorCode(code)).toBe(status);
      expect(en[code]).not.toBe(es[code]);
      for (const [locale, messages] of [
        ["en", en],
        ["es-MX", es],
      ] as const) {
        const response = await toErrorResponse(error, locale);
        expect(response.status).toBe(status);
        expect(await body(response)).toEqual({ error: { code, message: messages[code], details } });
      }
    },
  );

  it("interpolates only allowlisted parameters", async () => {
    const response = await toErrorResponse(
      new ApiError(403, "forbidden", "internal", undefined, {
        capability: "orders:manage",
        email: "person@example.com", // not a placeholder in the template
        odd: 'quote"\n<script>',
      }),
    );
    const text = (await body(response)).error.message;
    expect(text).toBe(en.forbidden);
    expect(text).not.toContain("person@example.com");
    expect(text).not.toContain("<script>");
  });

  it("uses the placeholder value when the template has one", async () => {
    const response = await toErrorResponse(
      new ApiError(429, "rate_limited", "internal", undefined, { retryAfterSeconds: 30 }),
    );
    expect((await body(response)).error.message).toBe(
      "Too many attempts. Try again in 30 seconds.",
    );
  });

  it("never writes exception prose for a code that has no catalog entry", async () => {
    const response = await toErrorResponse(
      new ApiError(418, "synthetic_unknown_code", "select * from users"),
    );
    expect(response.status).toBe(418);
    const parsed = await body(response);
    expect(parsed.error.code).toBe("synthetic_unknown_code");
    expect(parsed.error.message).toBe(en.internal_error);
    expect(JSON.stringify(parsed)).not.toContain("select * from users");
  });

  it("returns validation details without Zod prose or submitted values", async () => {
    const handler = handleApi(async () => {
      return Response.json(
        z.object({ email: z.string().email() }).parse({ email: "not-an-email" }),
      );
    });
    const response = await handler(
      new NextRequest("https://shop.test/api/v1/example", {
        headers: { "accept-language": "es-MX" },
      }),
      { params: Promise.resolve({}) },
    );
    expect(response.status).toBe(400);
    const parsed = await body(response);
    expect(parsed.error.code).toBe("validation_error");
    expect(parsed.error.message).toBe(es.validation_error);
    expect(parsed.error.details).toEqual({
      issues: expect.arrayContaining([{ path: "email", code: "invalid_format" }]),
      fields: ["email"],
    });
    expect(JSON.stringify(parsed)).not.toContain("not-an-email");
    expect(JSON.stringify(parsed)).not.toContain("Invalid email");
  });

  it("keeps the ApiError type addressable from the shared helper module", () => {
    expect(new ApiErrorAlias(400, "invalid_request", "x")).toBeInstanceOf(ApiError);
  });
});
