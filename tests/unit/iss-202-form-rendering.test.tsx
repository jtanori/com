import React from "react";
import { NextIntlClientProvider } from "next-intl";
import es from "../../messages/es-MX.json";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  user: vi.fn(),
  can: vi.fn(),
  setup: vi.fn(),
  login: vi.fn(),
  register: vi.fn(),
}));
vi.mock("@/providers/cart-provider", () => ({
  useCart: () => ({ isUpdating: false, needsRefresh: false }),
}));
vi.mock("next-intl/server", () => ({ getTranslations: async () => (key: string) => key }));
vi.mock("@/app/actions", () => ({ loginAction: mocks.login, registerAction: mocks.register }));
vi.mock("@/app/actions/admin", () => ({ updateProductAction: vi.fn() }));
vi.mock("@/app/actions/setup", () => ({
  acceptDisclaimerAction: vi.fn(),
  goLiveAction: vi.fn(),
  reviewConfigurationAction: vi.fn(),
  reviewEditorsAction: vi.fn(),
}));
vi.mock("@/modules/auth/service", () => ({ getCurrentUser: mocks.user }));
vi.mock("@/modules/auth/permissions", () => ({ can: mocks.can }));
vi.mock("@/modules/setup/wizard", () => ({ readSetupState: mocks.setup }));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));

import LoginPage from "@/app/[locale]/login/page";
import RegisterPage from "@/app/[locale]/register/page";
import SetupPage from "@/app/[locale]/admin/setup/page";
import { CheckoutForm, type CheckoutFormLabels } from "@/components/checkout/checkout-form";
import {
  ProductDetailsForm,
  type ProductDetailsFormProps,
} from "@/app/[locale]/admin/products/[id]/edit/product-details-form";

const params = Promise.resolve({ locale: "en" });

describe("ISS-202 route form markup", () => {
  it.each([
    ["login", LoginPage],
    ["register", RegisterPage],
  ] as const)("preserves %s fields and labels", async (name, Page) => {
    const page = await Page({ params });
    expect(page.props.children.props.action).toBe(name === "login" ? mocks.login : mocks.register);
    const html = renderToStaticMarkup(page);
    expect(html).toContain('data-surface="auth"');
    expect(html).toContain(name === "login" ? 'href="/en/register"' : 'href="/en/login"');
    expect(html).toContain("<footer");
    expect(html).toContain('name="locale" value="en"');
    for (const field of ["email", "password"]) {
      expect(html).toContain(`for="${field}"`);
      expect(html).toMatch(
        new RegExp(`<input(?=[^>]*id="${field}")(?=[^>]*name="${field}")(?=[^>]* required)[^>]*>`),
      );
    }
    expect(html).toContain("focus-visible:ring-focus");
    expect(html).toContain('type="submit"');
    if (name === "login") {
      expect(html).toContain('name="totp"');
      expect(html).toContain('autoComplete="one-time-code"');
      expect(html).toContain('maxLength="6"');
    } else {
      expect(html).toContain('minLength="8"');
      expect(html).toContain('autoComplete="new-password"');
    }
  });

  beforeEach(() => {
    mocks.user.mockReset();
    mocks.can.mockReset();
    mocks.setup.mockReset();
  });
  it("rejects unauthorized setup requests before reading wizard state", async () => {
    mocks.user.mockResolvedValue(null);
    await expect(SetupPage({ params, searchParams: Promise.resolve({}) })).rejects.toThrow(
      "NOT_FOUND",
    );
    expect(mocks.setup).not.toHaveBeenCalled();
    mocks.user.mockResolvedValue({ role: "collaborator" });
    mocks.can.mockReturnValue(false);
    await expect(SetupPage({ params, searchParams: Promise.resolve({}) })).rejects.toThrow(
      "NOT_FOUND",
    );
    expect(mocks.can).toHaveBeenCalledWith("collaborator", "legal:manage");
    expect(mocks.setup).not.toHaveBeenCalled();
  });
  it("retains setup disclaimer, warnings and submit controls", async () => {
    mocks.user.mockResolvedValue({ role: "owner" });
    mocks.can.mockReturnValue(true);
    mocks.setup.mockResolvedValue({
      complete: false,
      steps: ["disclaimer", "legal", "configuration", "live"].map((id) => ({
        id,
        title: id,
        detail: id,
        complete: false,
      })),
      configuration: { detail: "config", generatedDeliverablesEnabled: false },
      currencyConfigured: true,
      warnings: ["review legal"],
    });
    const html = renderToStaticMarkup(
      await SetupPage({ params, searchParams: Promise.resolve({}) }),
    );
    expect(html).toContain('data-surface="admin-template"');
    for (const id of [
      "setup-accept-disclaimer",
      "setup-review-done",
      "setup-configuration-reviewed",
      "setup-go-live",
      "setup-warnings",
    ])
      expect(html).toContain(`data-testid="${id}"`);
    expect(html).toContain("review legal");
    expect(html.match(/name="locale" value="en"/g)).toHaveLength(4);
  });
  it("requires configured currency before rendering a GO LIVE form", async () => {
    mocks.user.mockResolvedValue({ role: "owner" });
    mocks.can.mockReturnValue(true);
    mocks.setup.mockResolvedValue({
      complete: false,
      steps: ["disclaimer", "legal", "configuration", "live"].map((id) => ({
        id,
        title: id,
        detail: id,
        complete: false,
      })),
      configuration: { detail: "config", generatedDeliverablesEnabled: false },
      currencyConfigured: false,
      warnings: [],
    });

    const html = renderToStaticMarkup(
      await SetupPage({ params, searchParams: Promise.resolve({}) }),
    );
    expect(html).toContain('data-testid="setup-currency-prerequisite"');
    expect(html).toContain('href="/en/admin/settings/currency"');
    expect(html).toMatch(/data-testid="setup-go-live"[^>]*disabled/);
    expect(html.match(/name="locale" value="en"/g)).toHaveLength(3);
  });
  it("renders product fields, choices and dynamic row controls", () => {
    const labels = new Proxy(
      {},
      { get: (_, key) => String(key) },
    ) as ProductDetailsFormProps["labels"];
    const html = renderToStaticMarkup(
      <ProductDetailsForm
        productId="p1"
        locale="en"
        defaultCurrency="USD"
        categories={[]}
        labels={labels}
        initial={{
          title: "Test",
          slug: "test",
          description: "",
          productType: "physical",
          isArchived: false,
          categoryId: null,
          attributes: [{ key: "color", value: "red" }],
          variants: [
            {
              id: "v1",
              name: "standard",
              sku: "sku",
              priceInCents: "10",
              currency: "USD",
              compareAtPriceInCents: "",
              weightGrams: "",
              dimensionsJson: "",
              isActive: true,
              initialStock: "0",
            },
          ],
          options: [
            {
              name: "size",
              type: "select",
              required: false,
              values: [{ value: "small", priceDeltaInCents: "0" }],
            },
          ],
        }}
      />,
    );
    for (const name of [
      "productId",
      "locale",
      "title",
      "slug",
      "description",
      "productType",
      "categoryId",
      "isArchived",
    ])
      expect(html).toContain(`name="${name}"`);
    expect(html).toContain('pattern="[a-z0-9-]+"');
    expect(html).toContain('aria-label="attrKey"');
    expect(html).toContain('aria-label="currency"');
    expect(html).toContain('aria-label="optionType"');
    expect(html).toContain('data-testid="save-product"');
    expect(html).toContain("focus-visible:ring-focus");
  });
});

describe("shared CheckoutForm", () => {
  const labels = new Proxy({}, { get: (_, key) => String(key) }) as CheckoutFormLabels;

  it.each([false, true])(
    "preserves consent and submit state when checkoutBlocked=%s",
    (blocked) => {
      const html = renderToStaticMarkup(
        <NextIntlClientProvider locale="es-MX" messages={es} timeZone="UTC">
          <CheckoutForm
            action={async () => ({ fieldError: "country" })}
            locale="es-MX"
            labels={labels}
            demoNotice="Demo mode"
            subtotalInCents={12345}
            currency="MXN"
            checkoutBlocked={blocked}
          />
        </NextIntlClientProvider>,
      );

      for (const [id, name] of [
        ["checkout-email", "email"],
        ["checkout-full-name", "fullName"],
        ["checkout-address-line1", "line1"],
        ["checkout-city", "city"],
        ["checkout-state", "state"],
        ["checkout-postal-code", "postalCode"],
        ["checkout-country", "country"],
      ]) {
        expect(html).toContain(`for="${id}"`);
        expect(html).toContain(`id="${id}"`);
        expect(html).toContain(`name="${name}"`);
      }
      expect(html).toContain('data-testid="checkout-legal-consent"');
      expect(html).toContain('href="/es-MX/terms"');
      expect(html).toContain('href="/es-MX/privacy"');
      expect(html).toContain("Demo mode");
      expect(html).toContain('data-slot="money"');
      expect(html).toContain('data-currency="MXN"');
      expect(html).toContain('data-locale="es-MX"');
      expect(html).toContain('value="12345"');
      expect(html).toContain("123.45");
      if (blocked) {
        expect(html).toMatch(/<button(?=[^>]*type="submit")(?=[^>]*\sdisabled(?:=""|[\s>]))[^>]*>/);
      } else {
        expect(html).toMatch(/<button(?=[^>]*type="submit")[^>]*>/);
        expect(html).not.toMatch(
          /<button(?=[^>]*type="submit")(?=[^>]*\sdisabled(?:=""|[\s>]))[^>]*>/,
        );
      }
    },
  );
});
