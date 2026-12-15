import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { AddressSchema } from "@/modules/orders/types";

const country = AddressSchema.shape.country;

describe("checkout countries (HIGH-09)", () => {
  it.each([
    ["mx", "MX"],
    ["\t mx \u00a0", "MX"],
    ["US", "US"],
    ["Us", "US"],
    ["me", "ME"], // Montenegro is valid, truncating MEX to ME is not.
    ["gb", "GB"],
    ["ss", "SS"],
    ["ax", "AX"],
  ])("normalizes %j to %s", (raw, expected) => {
    expect(country.parse(raw)).toBe(expected);
  });

  it.each([
    undefined,
    null,
    12,
    "",
    "   ",
    "\t\u00a0\n",
    "M",
    "MEX",
    "12",
    "ZZ",
    "AA",
    "UK",
    "EU",
    "XK",
    "XX",
    "AN",
    "M X",
    "ß",
    "ıd",
    "uſ",
    "ＭＸ",
  ])("rejects %j without guessing a country", (value) => {
    expect(country.safeParse(value).success).toBe(false);
  });

  it("accepts exactly the assigned ISO 3166-1 set, in either case", () => {
    const letters = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
    const pairs = letters.flatMap((a) => letters.map((b) => `${a}${b}`));
    const assigned = pairs.filter((code) => country.safeParse(code).success);
    expect(assigned).toHaveLength(249);
    // Independent snapshot: sort alpha_2 in pycountry 26.2.16's iso3166-1.json,
    // join with a single ASCII space and hash without a trailing newline.
    expect(createHash("sha256").update(assigned.join(" ")).digest("hex")).toBe(
      "e1c950d24ceb933ac49eaa44de8d1a7ffb6bf40bfe519a5a99d791cb50332197",
    );
    for (const code of assigned) expect(country.parse(code.toLowerCase())).toBe(code);
  });
});
