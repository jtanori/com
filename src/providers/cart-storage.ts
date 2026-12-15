/** Legacy browser lines (including otherwise valid UUIDs and prices) never
 * establish what is in the current HTTP-only session's cart. */
export function discardStoredCart() {
  try {
    sessionStorage.removeItem("commerce_drawer_cart_v1");
    sessionStorage.removeItem("commerce_drawer_cart_v2");
  } catch {
    // Storage may be disabled. There is deliberately no restore path.
  }
}

/** Invalidation only: other tabs must re-read with their own cookie, not
 * trust a peer's prices, booking numbers, quantities or order of replies. */
export function cartInvalidations(onChange: () => void) {
  try {
    const channel = new BroadcastChannel("commerce_cart_changed");
    channel.onmessage = onChange;
    return {
      notify: () => channel.postMessage("changed"),
      close: () => channel.close(),
    };
  } catch {
    // Focus, pageshow, opening the drawer and every mutation also reconcile.
    return null;
  }
}
