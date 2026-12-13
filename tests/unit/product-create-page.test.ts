import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  user: vi.fn(),
  categoryChoices: vi.fn(),
  currencyProfile: vi.fn(),
}));
vi.mock("@/modules/auth/service", () => ({ getCurrentUser: mocks.user }));
vi.mock("@/modules/catalog/categories", () => ({
  listCategoryChoices: mocks.categoryChoices,
  categoryName: (category: { name: string }) => category.name,
}));
vi.mock("@/modules/store-currency/service", () => ({
  getStoreCurrencyProfile: mocks.currencyProfile,
}));
vi.mock("@/app/actions/admin", () => ({ createProductAction: vi.fn() }));
vi.mock("@/components/catalog/catalog-import-wizard", () => ({ CatalogImportWizard: () => null }));
vi.mock("next-intl/server", () => ({ getTranslations: async () => (key: string) => key }));
vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECT:${url}`);
  },
}));
import NewProductPage from "@/app/[locale]/admin/products/new/page";
import ImportProductsPage from "@/app/[locale]/admin/products/import/page";

const params = Promise.resolve({ locale: "en" });
const category = {
  id: "category-id",
  name: "Category",
  slug: "category",
  translations: {},
  sortOrder: 0,
};

beforeEach(() => {
  mocks.user.mockReset();
  mocks.categoryChoices.mockReset();
  mocks.currencyProfile.mockReset();
  mocks.categoryChoices.mockResolvedValue({ assignable: [category], hasAny: true });
  mocks.currencyProfile.mockResolvedValue({ currency: "USD" });
});

describe("product-create route", () => {
  it("rejects unauthorized callers before querying categories or currency", async () => {
    mocks.user.mockResolvedValue({ role: "collaborator" });
    await expect(NewProductPage({ params, searchParams: Promise.resolve({}) })).rejects.toThrow(
      "REDIRECT:/en/login",
    );
    expect(mocks.categoryChoices).not.toHaveBeenCalled();
    expect(mocks.currencyProfile).not.toHaveBeenCalled();
  });

  it("renders required category and the active MXN store currency with validation feedback", async () => {
    mocks.user.mockResolvedValue({ role: "admin" });
    mocks.currencyProfile.mockResolvedValue({ currency: "MXN" });
    const html = renderToStaticMarkup(
      await NewProductPage({ params, searchParams: Promise.resolve({ error: "invalid_input" }) }),
    );
    expect(html).toContain('data-surface="admin-template"');
    for (const field of [
      "productTitle",
      "productSlug",
      "productDescription",
      "productVariantName",
      "productSku",
      "productPrice",
      "productCurrency",
      "productInitialStock",
      "productType",
      "categoryId",
      "productAttributes",
      "metadata",
      "images",
      "options",
    ]) {
      expect(html).toContain(`for="${field}"`);
      expect(html).toContain(`name="${field}"`);
    }
    expect(html).toContain('value="category-id"');
    expect(html).toContain('aria-describedby="options-hint"');
    expect(html).toContain('role="alert"');
    expect(html).toContain("createInvalidInput");
    expect(html).toContain('pattern="[a-z0-9-]+"');
    expect(html).toContain("focus-visible:ring-focus");
    const currencySelect = html.match(/<select id="productCurrency"[\s\S]*?<\/select>/)?.[0];
    expect(currencySelect).toContain('<option value="MXN" selected="">MXN</option>');
    expect(currencySelect).not.toContain('<option value="USD" selected="">USD</option>');
  });

  it("blocks creation when no active category exists", async () => {
    mocks.user.mockResolvedValue({ role: "admin" });
    mocks.categoryChoices.mockResolvedValue({ assignable: [], hasAny: false });
    const html = renderToStaticMarkup(
      await NewProductPage({ params, searchParams: Promise.resolve({}) }),
    );
    expect(html).toContain("categoryPrerequisiteTitle");
    expect(html).toContain("categoryPrerequisiteBody");
    expect(html).toContain("/en/admin/categories/new");
    expect(html).not.toContain('name="productTitle"');
  });

  it("asks the operator to activate a category when all are inactive", async () => {
    mocks.user.mockResolvedValue({ role: "admin" });
    mocks.categoryChoices.mockResolvedValue({ assignable: [], hasAny: true });
    const html = renderToStaticMarkup(
      await NewProductPage({ params, searchParams: Promise.resolve({}) }),
    );
    expect(html).toContain("categoryActivatePrerequisiteTitle");
    expect(html).toContain("categoryActivatePrerequisiteBody");
    expect(html).toContain("/en/admin/categories?active=0");
    expect(html).not.toContain('name="productTitle"');
  });
});

describe("product-import route", () => {
  it("blocks import when no active category exists", async () => {
    mocks.user.mockResolvedValue({ role: "admin" });
    mocks.categoryChoices.mockResolvedValue({ assignable: [], hasAny: false });
    const html = renderToStaticMarkup(await ImportProductsPage({ params }));
    expect(html).toContain("categoryPrerequisiteTitle");
    expect(html).toContain("/en/admin/categories/new");
    expect(html).toContain('data-testid="import-category-prerequisite-cta"');
  });

  it("asks the operator to activate a category before importing", async () => {
    mocks.user.mockResolvedValue({ role: "admin" });
    mocks.categoryChoices.mockResolvedValue({ assignable: [], hasAny: true });
    const html = renderToStaticMarkup(await ImportProductsPage({ params }));
    expect(html).toContain("categoryActivatePrerequisiteTitle");
    expect(html).toContain("/en/admin/categories?active=0");
  });
});
