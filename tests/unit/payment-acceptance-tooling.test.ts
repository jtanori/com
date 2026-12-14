import { describe, expect, it } from "vitest";
import {
  acceptanceTarget,
  expectedCases,
  validateManifest,
} from "../../scripts/payments/acceptance-fixtures";

const base = {
  DATABASE_URL: "postgres://commerce:fixture@localhost:5433/commerce_payment_acceptance_usd",
  PAYMENT_ACCEPTANCE_CONFIRM: "disposable-local-test-database",
};
describe("payment acceptance tooling safety", () => {
  it("accepts only explicitly confirmed local currency-specific targets", () => {
    expect(acceptanceTarget(base, "USD")).toBe(base.DATABASE_URL);
    expect(
      acceptanceTarget(
        { ...base, DATABASE_URL: base.DATABASE_URL.replace("localhost", "[::1]") },
        "USD",
      ),
    ).toContain("[::1]");
  });
  it.each([
    { DATABASE_URL: "" },
    { PAYMENT_ACCEPTANCE_CONFIRM: "" },
    { NODE_ENV: "production" },
    { VERCEL_ENV: "production" },
    { DATABASE_URL: "postgres://commerce@remote.invalid/commerce_payment_acceptance_usd" },
    { DATABASE_URL: "postgres://commerce@localhost:5433/commerce" },
    { DATABASE_URL: "postgres://commerce@localhost:5433/commerce_payment_acceptance_mxn" },
    {
      DATABASE_URL:
        "postgres://commerce@localhost:5433/commerce_payment_acceptance_usd?host=remote.invalid",
    },
    {
      DATABASE_URL:
        "postgres://commerce@localhost:5433/commerce_payment_acceptance_usd?options=test",
    },
    { DATABASE_URL: "postgres://commerce@localhost:5433/commerce_payment_acceptance_usd#fragment" },
    { DATABASE_URL: "https://localhost/commerce_payment_acceptance_usd" },
    { DATABASE_URL: "not a URL" },
  ])("fails closed for unsafe/missing target configuration %j", (override) => {
    expect(() => acceptanceTarget({ ...base, ...override }, "USD")).toThrow();
  });
  it("plans all 12 totals without Conekta USD or duplicated adjustments", () => {
    const usd = expectedCases("USD"),
      mxn = expectedCases("MXN");
    expect(usd).toHaveLength(4);
    expect(mxn).toHaveLength(8);
    expect(usd.every((c) => c.provider === "stripe")).toBe(true);
    for (const cases of [usd, mxn.slice(0, 4), mxn.slice(4)]) {
      expect(cases.map((c) => c.total)).toEqual([12099, 11600, 11601, 11605]);
    }
  });
  it("rejects incomplete, duplicate, mismatched or tampered manifests", () => {
    expect(() => validateManifest({ version: 1, currency: "USD", cases: [] })).toThrow();
    expect(() =>
      validateManifest({ version: 2, currency: "USD", cases: expectedCases("USD") }),
    ).toThrow();
    const cases = expectedCases("USD").map((entry, i) => ({
      ...entry,
      cartId: `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`,
      variantIds: [
        `10000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`,
        `20000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`,
      ],
      attemptKey: `checkout_${"a".repeat(64)}`,
    }));
    expect(validateManifest({ version: 1, currency: "USD", cases }).cases).toHaveLength(4);
    expect(() =>
      validateManifest({
        version: 1,
        currency: "USD",
        cases: cases.map((c) => ({ ...c, total: 1 })),
      }),
    ).toThrow();
    expect(() =>
      validateManifest({
        version: 1,
        currency: "USD",
        cases: [cases[0], cases[0], cases[2], cases[3]],
      }),
    ).toThrow();
  });
});
