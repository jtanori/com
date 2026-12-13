import { renderToStaticMarkup } from "react-dom/server";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";
import { PromoBar } from "@/components/layout/promo-bar";
import { featureFlags } from "@/config/features";
import { formatMoney } from "@/lib/money";
import { shippingForSubtotal, storePolicy } from "@/config/policy";
import en from "../../messages/en.json";
import es from "../../messages/es-MX.json";

const shippingPolicy = { freeThresholdInCents: 10_000, standardInCents: 500 };

it("applies the existing checkout rule inclusively to the explicit 10,000 fixture", () => {
  const original = storePolicy.shipping;
  try {
    storePolicy.shipping = shippingPolicy;
    expect([9_999, 10_000, 10_001].map(shippingForSubtotal)).toEqual([500, 0, 0]);
  } finally {
    storePolicy.shipping = original;
  }
});

for (const [locale, messages] of [
  ["en", en],
  ["es-MX", es],
] as const) {
  describe(`HIGH-04, ${locale}`, () => {
    const render = (props: React.ComponentProps<typeof PromoBar>) =>
      renderToStaticMarkup(
        <NextIntlClientProvider locale={locale} messages={messages} timeZone="UTC">
          <PromoBar {...props} />
        </NextIntlClientProvider>,
      );

    it("requires an explicit policy and denomination, not the legacy default", () => {
      expect(render({})).toBe("");
      expect(render({ currency: "USD" })).toBe("");
      for (const currency of [null, undefined, "", "   ", "XYZ", "mxn?", "USD "]) {
        expect(render({ currency, shippingPolicy })).toBe("");
      }
      for (const bad of [-1, 0.2, Infinity, Number.NaN, Number.MAX_SAFE_INTEGER + 1]) {
        for (const field of ["freeThresholdInCents", "standardInCents"]) {
          expect(
            render({ currency: "MXN", shippingPolicy: { ...shippingPolicy, [field]: bad } }),
          ).toBe("");
        }
      }
    });

    it.each(["USD", "MXN"])(
      "renders the supplied %s threshold inclusively with Money and no fulfillment promise",
      (currency) => {
        const rendered = render({ currency, shippingPolicy });
        expect(rendered).toContain(`data-currency="${currency}"`);
        expect(rendered).toContain(`data-locale="${locale}"`);
        expect(rendered).toContain(`(${currency})`);
        expect(rendered).toContain(formatMoney(10_000, currency, locale));
        expect(rendered).toContain(locale === "en" ? "or more" : "o más");
        expect(rendered).not.toMatch(/instant|mayores a|orders over|digital|24\s*h/i);
        // Standalone fixtures, not a store currency choice. Exercise a non-default amount too.
        expect(
          render({ currency, shippingPolicy: { ...shippingPolicy, freeThresholdInCents: 13_457 } }),
        ).toContain(formatMoney(13_457, currency, locale));
      },
    );

    it("handles a zero fee or threshold without inventing a minimum and respects the switch", () => {
      for (const field of ["freeThresholdInCents", "standardInCents"]) {
        const free = render({ currency: "MXN", shippingPolicy: { ...shippingPolicy, [field]: 0 } });
        expect(free).not.toMatch(/data-currency|\$|[0-9],?[0-9]/);
        expect(free).toContain(messages.Navigation.shippingFree);
      }
      const before = featureFlags.enablePromoBar;
      try {
        featureFlags.enablePromoBar = false;
        expect(render({ currency: "USD", shippingPolicy })).toBe("");
      } finally {
        featureFlags.enablePromoBar = before;
      }
    });
  });
}
