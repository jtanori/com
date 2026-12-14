import type { ShippingPolicy, StoreCurrency } from "@/modules/store-currency/types";
import { cartService } from "@/modules/cart/service";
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
  items: Array<{ id: string; quantity: number; checkoutOrderId?: string }>;
  currency: StoreCurrency;
  /** Server policy read under the same profile lock as these lines. */
  shippingPolicy: ShippingPolicy | null;
}) {
  const { shippingPolicy } = input;
  const existingOrder = input.cartId
    ? await orderService.getLatestOrderByIdempotencyPrefix(
        stableCheckoutIdempotencyKey(input.cartId, input.items),
      )
    : null;
  const canReuseExistingOrder =
    existingOrder !== null && planCheckoutReplay(existingOrder.status) !== "retry_new_order";
  const needsReconciliation =
    !canReuseExistingOrder &&
    Boolean(input.cartId) &&
    (await cartService.hasUnconsumedCheckoutLines(input.items));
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
    needsReconciliation,
    checkoutBlocked:
      needsReconciliation ||
      (!canReuseExistingOrder && (!shippingPolicy || checkoutProvider === null)),
  };
}
