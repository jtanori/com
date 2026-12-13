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
import { useRouter } from "next/navigation";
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
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({
  children,
  storeCurrency,
  shippingPolicy,
  hasSession,
  statusRoute,
}: {
  children: React.ReactNode;
  storeCurrency: string | null;
  shippingPolicy: ShippingPolicy | null;
  hasSession: boolean;
  statusRoute: boolean;
}) {
  const router = useRouter();
  const [refreshingPage, startRefresh] = useTransition();
  const refreshPage = useCallback(() => startRefresh(() => router.refresh()), [router]);
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [cart, setCart] = useState<
    (CartSnapshot & Pick<CartContextType, "shippingPolicy" | "replay">) | null
  >(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [readError, setReadError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [saving, setSaving] = useState(false);
  const readNumber = useRef(0);
  const invalidateReads = useCallback(() => ++readNumber.current, []);
  const writing = useRef(false);
  const invalidations = useRef<ReturnType<typeof cartInvalidations>>(null);
  const drawerReturnFocusRef = useRef<HTMLElement | null>(null);

  const captureDrawerReturnFocus = useCallback(() => {
    const active = document.activeElement;
    if (active instanceof HTMLElement && active !== document.body)
      drawerReturnFocusRef.current = active;
  }, []);

  // Only a fresh read can settle the display. A mutation receipt is accurate
  // at its own commit, but another tab may already have removed that line.
  const reconcile = useCallback(async () => {
    if (statusRoute) return;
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

  const mutate = async (write: () => Promise<MutationResult>): Promise<MutationResult> => {
    // React may not have committed disabled controls before a second click.
    if (writing.current) return { ok: false, code: "cart_busy" };
    if (readError) {
      // No blind retry while a previous outcome is still unreconciled.
      await refreshCart();
      return { ok: false, code: "cart_sync_failed" };
    }
    writing.current = true;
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
      invalidations.current?.notify();
      await reconcile();
      refreshPage();
      return result;
    } finally {
      writing.current = false;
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
    });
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
    invalidations.current?.notify();
    void reconcile();
  }, [reconcile]);
  // A still-mounted layout can predate a store policy or session change.
  // Never pair one response's amounts with another response's currency.
  const currencyMismatch =
    readError === "currency_mismatch" ||
    Boolean(cart && cart.items.some((item) => item.currency !== cart.currency));
  return (
    <CartContext.Provider
      value={{
        items: cart?.items ?? [],
        itemCount: cart?.itemCount ?? 0,
        subtotalInCents: cart?.subtotalInCents ?? 0,
        currency: cart ? cart.currency : storeCurrency,
        currencyMismatch,
        replay: cart?.replay ?? false,
        shippingPolicy: cart ? cart.shippingPolicy : shippingPolicy,
        cartErrorCode: readError ?? notice,
        clearCartError: () => setNotice(null),
        needsRefresh: Boolean(readError),
        refreshCart,
        isCartDrawerOpen,
        isUpdating: saving || reading || refreshingPage,
        drawerReturnFocusRef,
        openCartDrawer,
        closeCartDrawer,
        addItem,
        updateItem,
        removeItem: (id) => updateItem(id, 0),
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
