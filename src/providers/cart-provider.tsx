"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  useRef,
  useTransition,
} from "react";
import { useRouter, useSelectedLayoutSegment } from "next/navigation";
import { isDatabaseFreeStatusPath } from "@/config/maintenance";
import {
  addToCartAction,
  prepareCartSessionAction,
  readCartAction,
  updateCartItemAction,
  removeCartItemAction,
} from "@/app/actions/commerce";
import type { ShippingPolicy } from "@/modules/store-currency/types";
import type { SelectedOptionsInput } from "@/modules/catalog/types";
import type { CartLine, CartSnapshot } from "@/modules/cart/snapshot";
import { cartInvalidations, discardStoredCart } from "./cart-storage";

export interface AddCartItemInput {
  variantId: string;
  quantity: number;
  selectedOptions?: SelectedOptionsInput;
  bookingNumber?: string;
}

type MutationResult =
  { ok: true; cart: CartSnapshot } | { ok: false; code: string; holdReleased?: boolean };

interface CartContextType {
  items: CartLine[];
  itemCount: number;
  subtotalInCents: number;
  currency: string | null;
  currencyMismatch: boolean;
  replay: boolean;
  needsReconciliation: boolean;
  shippingPolicy: ShippingPolicy | null;
  cartErrorCode: string | null;
  clearCartError: () => void;
  needsRefresh: boolean;
  refreshCart: () => Promise<void>;
  isCartDrawerOpen: boolean;
  isUpdating: boolean;
  drawerReturnFocusRef: React.MutableRefObject<HTMLElement | null>;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  addItem: (input: AddCartItemInput) => Promise<MutationResult>;
  updateItem: (cartItemId: string, quantity: number) => Promise<void>;
  removeItem: (cartItemId: string) => Promise<void>;
  notifyCartChanged: () => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({
  children,
  storeCurrency,
  shippingPolicy,
  hasSession,
}: {
  children: React.ReactNode;
  storeCurrency: string | null;
  shippingPolicy: ShippingPolicy | null;
  hasSession: boolean;
}) {
  // The locale layout survives client navigations. Its original request
  // header only protects server rendering, not the current client route.
  const statusRoute = useSelectedLayoutSegment() === "status";
  const router = useRouter();
  const [refreshingPage, startRefresh] = useTransition();
  const refreshPage = useCallback(
    (clearRefusal = false) =>
      startRefresh(() => {
        const url = new URL(window.location.href);
        if (clearRefusal && /\/cart\/?$/.test(url.pathname) && url.searchParams.has("error")) {
          // Retire a progressive redirect error as well as the provider notice.
          url.searchParams.delete("error");
          router.replace(url.pathname + url.search + url.hash, { scroll: false });
        } else router.refresh();
      }),
    [router],
  );
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [cart, setCart] = useState<
    | (CartSnapshot & Pick<CartContextType, "shippingPolicy" | "replay" | "needsReconciliation">)
    | null
  >(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [readError, setReadError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);
  const readNumber = useRef(0);
  const invalidateReads = useCallback(() => ++readNumber.current, []);
  const writing = useRef<Promise<void> | null>(null);
  const invalidations = useRef<ReturnType<typeof cartInvalidations>>(null);
  const notifyCartChanged = useCallback(() => invalidations.current?.notify(), []);
  const drawerReturnFocusRef = useRef<HTMLElement | null>(null);

  const captureDrawerReturnFocus = useCallback(() => {
    const active = document.activeElement;
    if (active instanceof HTMLElement && active !== document.body)
      drawerReturnFocusRef.current = active;
  }, []);

  // Only a fresh read can settle the display. A mutation receipt is accurate
  // at its own commit, but another tab may already have removed that line.
  const reconcile = useCallback(async () => {
    // An in-flight write may still hold the previous route's callback.
    if (statusRoute || isDatabaseFreeStatusPath(window.location.pathname)) return;
    const number = invalidateReads();
    setReading(true);
    const result = await readCartAction().catch(() => ({
      ok: false as const,
      code: "cart_sync_failed",
    }));
    if (number !== readNumber.current) return;
    if (result.ok) {
      setCart(result.cart);
      setReadError(null);
    } else {
      // Keep the last receipt, but never offer checkout or shipping from it.
      setReadError(result.code);
    }
    setReading(false);
  }, [invalidateReads, statusRoute]);

  const refreshCart = useCallback(async () => {
    await reconcile();
    // Refresh the server-rendered receipt as well; don't reset unrelated forms.
    if (/\/(cart|checkout)\/?$/.test(window.location.pathname)) refreshPage();
  }, [reconcile, refreshPage]);

  useEffect(() => {
    discardStoredCart();
    if (statusRoute) return;
    if (hasSession) void reconcile();
    const changed = () => void refreshCart();
    const restored = (event: PageTransitionEvent) => {
      if (event.persisted) changed();
    };
    const channel = cartInvalidations(changed);
    invalidations.current = channel;
    window.addEventListener("pageshow", restored);
    window.addEventListener("focus", changed);
    window.addEventListener("online", changed);
    return () => {
      invalidateReads();
      channel?.close();
      invalidations.current = null;
      window.removeEventListener("pageshow", restored);
      window.removeEventListener("focus", changed);
      window.removeEventListener("online", changed);
    };
  }, [hasSession, statusRoute, reconcile, refreshCart, invalidateReads]);

  const openCartDrawer = useCallback(() => {
    captureDrawerReturnFocus();
    setIsCartDrawerOpen(true);
    void refreshCart();
  }, [captureDrawerReturnFocus, refreshCart]);
  const closeCartDrawer = useCallback(() => setIsCartDrawerOpen(false), []);

  const mutate = async (
    write: () => Promise<MutationResult>,
    confirmedBooking = false,
  ): Promise<MutationResult> => {
    // Suppress rapid repeat clicks. A *confirmed* reservation is different:
    // its first attach must wait its turn, not be discarded or reserved again.
    while (writing.current) {
      if (!confirmedBooking) return { ok: false, code: "cart_busy" };
      await writing.current;
    }
    if (readError) {
      // No blind retry while a previous outcome is still unreconciled.
      await refreshCart();
      return { ok: false, code: "cart_sync_failed" };
    }
    let done!: () => void;
    writing.current = new Promise<void>((resolve) => {
      done = resolve;
    });
    setSaving(true);
    invalidateReads();
    try {
      const result: MutationResult = await write().catch(() => ({
        ok: false,
        code: "cart_outcome_unknown",
      }));
      setNotice(
        result.ok
          ? null
          : result.code === "booking_cart_add_failed" && result.holdReleased
            ? "booking_hold_released"
            : result.code,
      );
      notifyCartChanged();
      await reconcile();
      refreshPage(result.ok);
      return result;
    } finally {
      writing.current = null;
      done();
      setSaving(false);
    }
  };

  const addItem = async (input: AddCartItemInput) => {
    captureDrawerReturnFocus();
    const result = await mutate(async () => {
      if (!hasSession) {
        // Serialize *only* first cookie installation across cold tabs. The
        // browser retains it even if the later successful add reply is lost.
        if (navigator.locks)
          await navigator.locks.request("commerce_guest_session", () => prepareCartSessionAction());
        else await prepareCartSessionAction();
      }
      const data = new FormData();
      data.set("variantId", input.variantId);
      data.set("quantity", String(input.quantity));
      data.set("selectedOptions", JSON.stringify(input.selectedOptions ?? {}));
      if (input.bookingNumber) data.set("bookingNumber", input.bookingNumber);
      return addToCartAction(data);
    }, Boolean(input.bookingNumber));
    setIsCartDrawerOpen(true);
    return result;
  };

  const updateItem = async (id: string, quantity: number) => {
    const data = new FormData();
    data.set("itemId", id);
    data.set("quantity", String(quantity));
    await mutate(() => (quantity === 0 ? removeCartItemAction(data) : updateCartItemAction(data)));
  };

  // The server already cleared or consumed its lines. Never erase later
  // purchases from the display based on a confirmation URL or local cache.
  const clearCart = useCallback(() => {
    setNotice(null);
    setIsCartDrawerOpen(false);
    notifyCartChanged();
    void reconcile();
  }, [reconcile, notifyCartChanged]);
  // A still-mounted layout can predate a store policy or session change.
  // Never pair one response's amounts with another response's currency.
  const receipt = statusRoute ? null : cart;
  const currencyMismatch =
    readError === "currency_mismatch" ||
    Boolean(receipt && receipt.items.some((item) => item.currency !== receipt.currency));
  return (
    <CartContext.Provider
      value={{
        items: receipt?.items ?? [],
        itemCount: receipt?.itemCount ?? 0,
        subtotalInCents: receipt?.subtotalInCents ?? 0,
        currency: receipt ? receipt.currency : storeCurrency,
        currencyMismatch,
        replay: receipt?.replay ?? false,
        needsReconciliation: receipt?.needsReconciliation ?? false,
        shippingPolicy: receipt ? receipt.shippingPolicy : shippingPolicy,
        cartErrorCode: readError ?? notice,
        clearCartError: () => setNotice(null),
        needsRefresh: Boolean(readError),
        refreshCart,
        isCartDrawerOpen,
        isUpdating: saving || (!statusRoute && reading) || refreshingPage,
        drawerReturnFocusRef,
        openCartDrawer,
        closeCartDrawer,
        addItem,
        updateItem,
        removeItem: (id) => updateItem(id, 0),
        notifyCartChanged,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) throw new Error("useCart must be used within a CartProvider");
  return context;
}
