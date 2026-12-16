import React from "react";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

vi.mock("next-intl", () => ({
  useTranslations: () => (key: string, params?: { provider?: string }) =>
    params?.provider ? `${key}:${params.provider}` : key,
}));
vi.mock("@/providers/cart-provider", () => ({
  useCart: () => ({ addItem: vi.fn(), isUpdating: false }),
}));

import { ProductDetailClient } from "@/components/pdp/product-detail-client";
import { PdpBooking } from "@/components/pdp/pdp-booking";
import { PdpBuyBox } from "@/components/pdp/pdp-buy-box";
import { PdpDetails } from "@/components/pdp/pdp-details";
import { PdpMediaGallery } from "@/components/pdp/pdp-media-gallery";
import type { PdpCustomOption, PdpVariant } from "@/components/pdp/pdp-types";

const variant: PdpVariant = {
  id: "v1",
  isActive: true,
  name: "Medium",
  sku: "SKU-1",
  priceInCents: 1999,
  compareAtPriceInCents: 2499,
  currency: "USD",
  availableStock: 3,
};

const customOption: PdpCustomOption = {
  id: "o1",
  name: "Gift note",
  type: "text",
  required: true,
  values: [],
};

function render(element: React.ReactElement): string {
  return renderToStaticMarkup(element);
}

describe("PDP split regression contract (ISS-204)", () => {
  it("keeps the client controller below the surface budget and delegates all four regions", () => {
    const controller = readFileSync(
      join(process.cwd(), "src/components/pdp/product-detail-client.tsx"),
      "utf8",
    );
    expect(controller.split("\n").length).toBeLessThan(250);
    for (const component of ["PdpMediaGallery", "PdpBuyBox", "PdpDetails", "PdpBooking"]) {
      expect(controller).toContain(`<${component}`);
    }

    const html = render(
      <ProductDetailClient
        locale="en"
        product={{ id: "p1", title: "Hoodie", slug: "hoodie", description: "Warm" }}
        variants={[variant]}
        customOptions={[customOption]}
        mediaGallery={<span data-testid="server-gallery">Gallery</span>}
        bookingPickers={{ v1: <span data-testid="server-booking">Booking</span> }}
      />,
    );

    expect(html).toContain('data-surface="product-detail"');
    expect(html).toContain('data-surface="pdp-buy-box"');
    expect(html).toContain('data-surface="pdp-booking"');
    expect(html).toContain('data-testid="server-gallery"');
    expect(html).toContain('data-testid="server-booking"');
    expect(html).toContain('data-testid="add-to-cart-button"');
  });

  it("#275: keeps the retired display price but no action, selected ID, booking or sale", () => {
    const html = render(
      <ProductDetailClient
        locale="en"
        product={{ id: "p1", title: "Hoodie", slug: "hoodie", description: "Warm" }}
        variants={[{ ...variant, isActive: false }]}
        customOptions={[customOption]}
        bookingPickers={{ v1: <span>Retired booking</span> }}
      />,
    );
    expect(html).toContain("$19.99");
    expect(html).toContain("SKU-1");
    expect(html).toContain("unavailable");
    expect(html).not.toMatch(
      /inStock|sale-badge|compare-at-price|aria-pressed="true"|Retired booking/,
    );
    expect(html).not.toContain('name="variantId" value="v1"');
    expect(html).not.toContain('data-testid="product-custom-options"');
    expect(html).toMatch(/<button[^>]*data-testid="add-to-cart-button"[^>]*disabled/);
  });

  it("renders localized gallery semantics and stock state", () => {
    const html = render(
      <PdpMediaGallery
        title="Producto"
        availableStock={0}
        inStockLabel="Disponible"
        outOfStockLabel="Agotado"
        mediaLabel="Imágenes del producto"
      />,
    );
    expect(html).toContain('aria-label="Imágenes del producto"');
    expect(html).toContain("Agotado");
    expect(html).not.toContain("Disponible");
  });

  it("keeps sale, variant, customization, quantity, and stock behavior in the buy box", () => {
    const html = render(
      <PdpBuyBox
        locale="en"
        product={{ title: "Hoodie", slug: "hoodie", description: "Warm" }}
        variants={[variant]}
        selectedVariantId={variant.id}
        selectedVariant={variant}
        availableStock={0}
        quantity={1}
        onSelectVariant={vi.fn()}
        onQuantityChange={vi.fn()}
        customOptions={[customOption]}
        selections={{}}
        onSelectionChange={vi.fn()}
        isValidSelection={() => false}
        onSubmit={vi.fn()}
        isUpdating={false}
      />,
    );

    expect(html).toContain('data-testid="sale-badge"');
    expect(html).toContain('data-testid="compare-at-price"');
    expect(html).toContain('data-testid="product-custom-options"');
    expect(html).toContain("requiredOptionHint");
    expect(html).toMatch(/<button[^>]*data-testid="add-to-cart-button"[^>]*disabled/);
    expect(html).toContain('name="variantId" value="v1"');
    expect(html).toContain('name="quantity"');
  });

  it("renders specifications and supplemental details without commerce mutations", () => {
    const product = { description: "Warm", attributes: { Material: "Cotton" } };
    const specs = render(<PdpDetails product={product} region="specifications" />);
    expect(specs).toContain('data-testid="product-attributes"');
    expect(specs).toContain("Material");
    expect(specs).toContain("Cotton");

    const supplemental = render(<PdpDetails product={product} region="supplemental" />);
    expect(supplemental).toContain("Warm");
    expect(render(<PdpDetails product={{ description: "" }} region="supplemental" />)).toBe("");
    expect(supplemental).not.toMatch(/trustFastShipping|trustSecurePayment|trustEasyReturns/);
    expect(supplemental).not.toMatch(/specBody|shippingBody|checkoutProvider|href=/);
    expect(supplemental).not.toContain('data-testid="add-to-cart-button"');
  });

  it.each(["physical", "digital", "service", "booking", undefined])(
    "#275: eligibility and reviewed policy links for %s products",
    (productType) => {
      const product = {
        id: "p",
        title: "Book",
        slug: "book",
        description: "First edition",
        productType,
      };
      const info = {
        checkoutProvider: "Conekta",
        policies: [
          { key: "shipping", title: "Approved shipping", href: "/es-MX/shipping" },
          { key: "refunds", title: "Approved refunds", href: "/es-MX/refunds" },
        ],
      } as const;
      const output = (isActive: boolean) =>
        render(
          <ProductDetailClient
            locale="es-MX"
            product={product}
            variants={[{ ...variant, isActive }]}
            shoppingInfo={info}
          />,
        );
      const active = output(true);
      expect(active).toContain("checkoutProvider:Conekta");
      for (const { title, href } of info.policies) {
        expect(active.includes(title)).toBe(productType === "physical");
        expect(active.includes(`href="${href}"`)).toBe(productType === "physical");
      }
      expect(active).not.toMatch(
        /trustFastShipping|trustSecurePayment|trustEasyReturns|shippingBody/,
      );
      expect(output(false)).not.toMatch(/Conekta|Approved|trustFastShipping|shippingBody/);
    },
  );

  it("omits the booking region when no server-rendered picker is applicable", () => {
    expect(render(<PdpBooking />)).toBe("");
    expect(
      render(
        <PdpBooking>
          <p>Picker</p>
        </PdpBooking>,
      ),
    ).toContain('data-surface="pdp-booking"');
  });
});
