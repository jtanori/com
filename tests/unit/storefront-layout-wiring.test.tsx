import { afterAll, beforeEach, expect, it, vi } from "vitest";
import { isValidElement, type ReactElement } from "react";

const mocks = vi.hoisted(() => ({
  status: false,
  shipping: true,
  locked: true,
  categories: vi.fn(),
  shopping: vi.fn(),
  currency: vi.fn(),
  identity: vi.fn(),
  legal: vi.fn(),
  user: vi.fn(),
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) => (name === "commerce_theme" ? { value: "minimal-mono" } : undefined),
  }),
  headers: async () => ({ get: () => (mocks.status ? "1" : null) }),
}));
vi.mock("next-intl/server", () => ({
  getMessages: async () => ({}),
  getTranslations: async () => (key: string) => key,
}));
vi.mock("@/themes/activate", () => ({
  activateThemePacks: vi.fn(),
  getDeploymentTheme: () => ({ preset: { id: "atelier-sample" }, locked: mocks.locked }),
}));
vi.mock("@/config/legal", () => ({
  getLegalBundle: mocks.legal,
  getLegalIdentity: mocks.identity,
}));
vi.mock("@/modules/auth/service", () => ({ getCurrentUser: mocks.user }));
vi.mock("@/modules/cart/service", () => ({ cartService: {} }));
vi.mock("@/modules/store-currency/service", () => ({
  getStoreCurrencyProfile: mocks.currency,
  configuredShippingPolicy: () =>
    mocks.shipping ? { standardInCents: 500, freeThresholdInCents: 10000 } : null,
}));
vi.mock("@/modules/compliance/identity", () => ({
  resolveLegalIdentity: () => ({}),
  statutoryIdentityState: () => ({ visible: false }),
}));
vi.mock("@/app/[locale]/category-promotions", () => ({ getCategoryPromotions: mocks.categories }));
vi.mock("@/app/[locale]/shopping-info", () => ({ shoppingInfo: mocks.shopping }));

import Layout from "@/app/[locale]/layout";
import { ThemeProvider } from "@/themes/theme-provider";
import { StoreSlot } from "@/themes/slot-registry";

function elements(node: unknown): ReactElement<any>[] {
  if (Array.isArray(node)) return node.flatMap(elements);
  if (!isValidElement<{ children?: unknown }>(node)) return [];
  return [node, ...elements(node.props.children)];
}
async function shell() {
  return elements(await Layout({ children: null, params: Promise.resolve({ locale: "en" }) }));
}
beforeEach(() => {
  vi.clearAllMocks();
  mocks.status = false;
  mocks.shipping = true;
  mocks.locked = true;
  mocks.categories.mockResolvedValue([{ id: "category", slug: "books", name: "Books" }]);
  mocks.currency.mockResolvedValue({ currency: "MXN" });
  mocks.identity.mockResolvedValue({ name: "Store" });
  mocks.legal.mockResolvedValue({ mode: "live" });
  mocks.user.mockResolvedValue(null);
  mocks.shopping.mockImplementation((_bundle, currency) => ({
    checkoutProvider: currency ? "Stripe" : null,
  }));
});
it.each([true, false])(
  "passes deployment lock=%s through theme resolution and provider",
  async (locked) => {
    mocks.locked = locked;
    const provider = (await shell()).find((el) => el.type === ThemeProvider)!;
    expect(provider.props.themeLocked).toBe(locked);
    expect(provider.props.defaultThemeId).toBe(locked ? "atelier-sample" : "minimal-mono");
  },
);
it.each([true, false])("forwards footer facts with shipping configured=%s", async (shipping) => {
  mocks.shipping = shipping;
  const footer = (await shell()).find((el) => el.type === StoreSlot && el.props.name === "Footer")!;
  expect(mocks.shopping).toHaveBeenCalledWith({ mode: "live" }, shipping ? "MXN" : null);
  expect(footer.props.slotProps.categories).toEqual(await mocks.categories.mock.results[0]!.value);
  const fallback = footer.props.fallback(footer.props.slotProps);
  expect(fallback.props.categories).toEqual(footer.props.slotProps.categories);
  expect(fallback.props.checkoutProvider).toBe(shipping ? "Stripe" : null);
});
it("does not load footer or other database facts on the status route", async () => {
  mocks.status = true;
  const footer = (await shell()).find((el) => el.type === StoreSlot && el.props.name === "Footer")!;
  expect(footer.props.slotProps).toMatchObject({ categories: [], checkoutProvider: null });
  for (const read of [
    mocks.categories,
    mocks.currency,
    mocks.identity,
    mocks.legal,
    mocks.user,
    mocks.shopping,
  ]) {
    expect(read).not.toHaveBeenCalled();
  }
});

afterAll(() => {
  for (const module of [
    "next/headers",
    "next-intl/server",
    "@/themes/activate",
    "@/config/legal",
    "@/modules/auth/service",
    "@/modules/cart/service",
    "@/modules/store-currency/service",
    "@/modules/compliance/identity",
    "@/app/[locale]/category-promotions",
    "@/app/[locale]/shopping-info",
  ])
    vi.doUnmock(module);
  vi.resetModules();
});
