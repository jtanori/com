import { eq } from "drizzle-orm";
import { expect, it } from "vitest";
import { storeCurrencySettings } from "@/infrastructure/db/schema";
import { checkoutFixture, hosted, intercept } from "../helpers/checkout-attempt";

const fixture = checkoutFixture();

for (const provider of ["stripe", "conekta"] as const) {
  it.each([
    [13456, 13457, 875, 875, 16484],
    [13457, 13457, 875, 0, 15610],
    [13458, 13457, 875, 0, 15611],
    [13456, 13457, 0, 0, 15609],
    [13456, 0, 875, 0, 15609],
  ] as const)(
    `HIGH-04 MXN ${provider}: %i subtotal, %i threshold, %i fee → %i shipping, %i total`,
    async (subtotal, threshold, fee, shipping, total) => {
      const shop = await fixture.basket(provider);
      await fixture.connection
        .update(storeCurrencySettings)
        .set({
          shippingPolicies: {
            USD: { freeThresholdInCents: 10000, standardInCents: 500 },
            MXN: { freeThresholdInCents: threshold, standardInCents: fee },
          },
        })
        .where(eq(storeCurrencySettings.id, 1));
      await shop.add(subtotal - 9900);
      const requests = intercept(provider);
      expect(await shop.submit("web")).toEqual({ code: "session_created", redirectUrl: hosted });
      expect(await shop.saved()).toMatchObject([
        {
          order: {
            subtotalInCents: subtotal,
            currency: "MXN",
            taxInCents: 2153,
            shippingInCents: shipping,
            totalInCents: total,
          },
          payment: { provider, currency: "MXN", amountInCents: total },
        },
      ]);
      expect(requests).toHaveLength(1);
      expect(requests[0]!.lines.reduce((n, line) => n + line, 0)).toBe(total);
      expect(new Set(requests[0]!.currencies)).toEqual(new Set(["MXN"]));
    },
  );
}
