import { describe, expect, it } from "vitest";
import {
  buildCategoryMatchTokens,
  buildCategorySearchTokens,
  CategoryInputSchema,
  categoryName,
  normalizeCategoryText,
  resolveCategoryValue,
  tokenizeCategoryText,
} from "../../src/modules/catalog/categories";

const categories = [
  {
    id: "apparel",
    name: "Apparel",
    slug: "apparel",
    translations: { "es-MX": { name: "Ropa" } },
  },
  {
    id: "digital",
    name: "Digital Reports",
    slug: "digital-reports",
    translations: { "es-MX": { name: "Informes digitales" } },
  },
  {
    id: "reports",
    name: "Reports",
    slug: "reports",
  },
];

describe("Unit: category tokenization", () => {
  it("normalizes case, accents, and punctuation", () => {
    expect(normalizeCategoryText("  Diseño & Ropa—Otoño ")).toBe("diseno ropa otono");
    expect(tokenizeCategoryText("Merino Wool", "merino, wool", null)).toEqual(["merino", "wool"]);
  });

  it("builds match tokens without descriptions", () => {
    const tokens = buildCategoryMatchTokens({
      name: "Apparel",
      slug: "apparel",
      translations: { "es-MX": { name: "Ropa", description: "Moda" } },
    });
    expect(tokens).toEqual(expect.arrayContaining(["apparel", "ropa"]));
    expect(tokens).not.toContain("moda");
  });

  it("includes slug, description, and every translation for admin search", () => {
    const tokens = buildCategorySearchTokens({
      name: "Apparel",
      slug: "apparel",
      description: "Clothing",
      translations: { "es-MX": { name: "Ropa", description: "Moda" } },
    });
    expect(tokens).toEqual(expect.arrayContaining(["apparel", "clothing", "ropa", "moda"]));
  });
});

describe("Unit: category display", () => {
  it("uses the locale translation and falls back to the canonical name", () => {
    expect(categoryName(categories[0]!, "es-MX")).toBe("Ropa");
    expect(categoryName(categories[2]!, "es-MX")).toBe("Reports");
    expect(categoryName(categories[0]!, "en")).toBe("Apparel");
  });
});

describe("Unit: import category resolution", () => {
  it("resolves exact slug, canonical name, and localized name", () => {
    expect(resolveCategoryValue("apparel", categories)).toMatchObject({
      status: "resolved",
      category: { id: "apparel" },
    });
    expect(resolveCategoryValue("Digital Reports", categories)).toMatchObject({
      status: "resolved",
      category: { id: "digital" },
    });
    expect(resolveCategoryValue("informes digitales", categories)).toMatchObject({
      status: "resolved",
      category: { id: "digital" },
    });
  });

  it("resolves a slugified name and a unique token match", () => {
    expect(resolveCategoryValue("digital-reports", categories)).toMatchObject({
      status: "resolved",
      category: { id: "digital" },
    });
    expect(resolveCategoryValue("informes", categories)).toMatchObject({
      status: "resolved",
      category: { id: "digital" },
    });
  });

  it("does not resolve a word that only appears in a description", () => {
    const list = [
      {
        id: "hardware",
        name: "Hardware",
        slug: "hardware",
        description: "Includes digital reports",
      },
    ];
    expect(resolveCategoryValue("reports", list)).toMatchObject({
      status: "unknown",
      candidates: [],
    });
  });

  it("reports ambiguity and unknown values instead of guessing", () => {
    const duplicate = [...categories, { id: "apparel-2", name: "Apparel", slug: "apparel-2" }];
    expect(resolveCategoryValue("Apparel", duplicate).status).toBe("ambiguous");
    expect(resolveCategoryValue("Shoes", categories)).toMatchObject({
      status: "unknown",
      candidates: [],
    });
  });
});

describe("Unit: category input schema", () => {
  const valid = { name: "Apparel", slug: "apparel" };

  it("accepts a canonical category with a supported translation", () => {
    const parsed = CategoryInputSchema.parse({
      ...valid,
      translations: { "es-MX": { name: "Ropa" } },
    });
    expect(parsed.isActive).toBe(true);
    expect(parsed.sortOrder).toBe(0);
  });

  it("rejects unsupported locales, an en override, and non-kebab slugs", () => {
    expect(() =>
      CategoryInputSchema.parse({ ...valid, translations: { fr: { name: "Vêtements" } } }),
    ).toThrow(/Unsupported category locale/);
    expect(() =>
      CategoryInputSchema.parse({ ...valid, translations: { en: { name: "Apparel" } } }),
    ).toThrow(/canonical/);
    expect(() => CategoryInputSchema.parse({ name: "Apparel", slug: "Apparel Wear" })).toThrow(
      /kebab-case/,
    );
  });
});
