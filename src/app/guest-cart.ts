import "server-only";
import { cookies } from "next/headers";
import { DomainError } from "@/infrastructure/errors/domain-error";
import { cartService } from "@/modules/cart/service";
import { getCheckoutPageReadiness } from "@/modules/checkout/page-state";
import { toCartSnapshot } from "@/modules/cart/snapshot";

export const CART_COOKIE_NAME = "commerce_guest_session";

/** Even a signed-in web shopper uses this session's basket. Only the server
 * needs its ID to look up an existing checkout. Never export this as an action. */
export async function readWebCart() {
  const session = (await cookies()).get(CART_COOKIE_NAME)?.value;
  try {
    const cart = session ? await cartService.readGuestCart(session) : null;
    // Only a new order uses today's shipping policy. The drawer, cart and
    // checkout must all withhold a new quote for the same saved attempt.
    const checkout =
      cart?.currency && cart.items.length
        ? await getCheckoutPageReadiness({
            cartId: cart.id,
            items: cart.items,
            currency: cart.currency,
            shippingPolicy: cart.shippingPolicy,
          })
        : null;
    return {
      ok: true as const,
      checkout,
      cart: cart
        ? {
            ...toCartSnapshot(cart),
            shippingPolicy: cart.shippingPolicy,
            replay: checkout?.canReuseExistingOrder ?? false,
            needsReconciliation: checkout?.needsReconciliation ?? false,
          }
        : null,
    };
  } catch (error) {
    return {
      ok: false as const,
      code: error instanceof DomainError ? error.code : "cart_sync_failed",
    };
  }
}
