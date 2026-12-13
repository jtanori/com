import {
  configuredShippingPolicy,
  getStoreCurrencyProfile,
} from "@/modules/store-currency/service";
import type { StoreCurrency } from "@/modules/store-currency/types";
import { orderService } from "@/modules/orders/service";
import { paymentService } from "@/modules/payments/service";
import {
  planCheckoutReplay,
  selectConfiguredProvider,
  stableCheckoutIdempotencyKey,
} from "@/modules/payments/checkout";

/** Server-side capability snapshot used by the localized checkout route. */
export async function getCheckoutPageReadiness(input: {
  cartId: string | null;
  items: Array<{ id: string; quantity: number }>;
  currency: StoreCurrency;
}) {
  const shippingPolicy = configuredShippingPolicy(await getStoreCurrencyProfile(), input.currency);
  const existingOrder = input.cartId
    ? await orderService.getLatestOrderByIdempotencyPrefix(
        stableCheckoutIdempotencyKey(input.cartId, input.items),
      )
    : null;
  const canReuseExistingOrder =
    existingOrder !== null && planCheckoutReplay(existingOrder.status) !== "retry_new_order";
  const configuredProviders = (["stripe", "conekta"] as const).filter((provider) =>
    paymentService.isConfigured(provider),
  );
  const checkoutProvider = selectConfiguredProvider(undefined, input.currency, configuredProviders);
  const retryProvider = existingOrder?.paymentProvider;

  return {
    shippingPolicy,
    canReuseExistingOrder,
    providerCurrencyUnavailable: configuredProviders.length > 0 && checkoutProvider === null,
    noConfiguredProviders: configuredProviders.length === 0,
    retryProviderUnavailable:
      canReuseExistingOrder && retryProvider !== null && retryProvider !== undefined
        ? !paymentService.isConfigured(retryProvider)
        : canReuseExistingOrder && checkoutProvider === null,
    checkoutBlocked: !canReuseExistingOrder && (!shippingPolicy || checkoutProvider === null),
  };
}
