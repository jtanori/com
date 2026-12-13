import { describe, expect, it } from "vitest";
import { AdminSessionListQuerySchema } from "@/modules/api/admin-sessions";

/**
 * ISS-302: the collaborator route now forwards the session window it previously
 * ignored. A bound near the minimum timestamp can normalize to year 0000 when it
 * carries a positive offset, which PostgreSQL rejects with a 500. The schema must
 * reject that shape as validation input instead.
 */
describe("Unit: admin session list query bounds (ISS-302)", () => {
  it("accepts offset-bearing bounds inside years 0001-9999", () => {
    const parsed = AdminSessionListQuerySchema.safeParse({
      from: "2026-12-01T00:00:00-07:00",
      to: "2026-12-31T23:59:59+01:00",
      limit: "25",
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects a bound that normalizes to year zero", () => {
    expect(
      AdminSessionListQuerySchema.safeParse({ from: "0001-01-01T00:00:00+01:00" }).success,
    ).toBe(false);
  });

  it("rejects a malformed bound", () => {
    expect(AdminSessionListQuerySchema.safeParse({ from: "not-a-date" }).success).toBe(false);
  });
});
