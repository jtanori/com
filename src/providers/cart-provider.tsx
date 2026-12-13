"use client";

import React, { createContext, useContext, useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  addToCartAction,
  updateCartItemAction,
  removeCartItemAction,
} from "@/app/actions/commerce";
import type { ShippingPolicy } from "@/modules/store-currency/types";
import { stableSelectionsKey } from "@/modules/catalog/customizations";
import type { SelectedOptionsInput } from "@/modules/catalog/types";
import { parseStoredCartItems } from "./cart-storage";

/** Cosmetic per-line customization summaries for the drawer (ISS-115). */
export interface CartItemOptionSummary {
  name: string;
  label: string;
  priceDeltaInCents: number;
}

export interface CartItem {
  id: string;
  variantId: string;
  title: string;
  variantName: string;
  sku: string;
  unitPriceInCents: number;
  quantity: number;
  /** Currency is display-only here; the server resolves and validates the actual variant. */
  currency: string;
  /** Option-id -> reference selections sent to the server action (ISS-115). */
  selectedOptions?: SelectedOptionsInput;
  /** Display-only summaries resolved on the PDP from server definitions. */
  optionSummaries?: CartItemOptionSummary[];
  /** Sum of per-unit deltas behind optionSummaries (display-only). */
  optionsDeltaInCents?: number;
  /** Present for a booking line; these lines remain distinct and quantity one. */
  bookingNumber?: string;
}

export interface AddCartItemInput {
  variantId: string;
  title: string;
  variantName: string;
  sku: string;
  unitPriceInCents: number;
  quantity: number;
  currency: string;
  selectedOptions?: SelectedOptionsInput;
  optionSummaries?: CartItemOptionSummary[];
  optionsDeltaInCents?: number;
  /** Present only when the add is tied to a server-created booking hold. */
  bookingNumber?: string;
}

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  subtotalInCents: number;
  currency: string | null;
  currencyMismatch: boolean;
  shippingPolicy: ShippingPolicy | null;
  cartErrorCode: string | null;
  clearCartError: () => void;
  isCartDrawerOpen: boolean;
  isUpdating: boolean;
  drawerReturnFocusRef: React.MutableRefObject<HTMLElement | null>;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  addItem: (input: AddCartItemInput) => Promise<boolean>;
  updateItem: (cartItemId: string, quantity: number) => Promise<void>;
  removeItem: (cartItemId: string) => Promise<void>;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);
// v1 entries predate explicit currency and are deliberately discarded instead
// of being relabelled from the current store profile.
const STORAGE_KEY = "commerce_drawer_cart_v2";

export function CartProvider({
  children,
  storeCurrency,
  shippingPolicy,
}: {
  children: React.ReactNode;
  storeCurrency: string | null;
  shippingPolicy: ShippingPolicy | null;
}) {
  const router = useRouter();
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [items, setItems] = useState<CartItem[]>([]);
  const [cartErrorCode, setCartErrorCode] = useState<string | null>(null);
  const drawerReturnFocusRef = React.useRef<HTMLElement | null>(null);

  const captureDrawerReturnFocus = useCallback(() => {
    if (typeof document === "undefined") return;
    const activeElement = document.activeElement;
    if (activeElement instanceof HTMLElement && activeElement !== document.body) {
      drawerReturnFocusRef.current = activeElement;
    }
  }, []);

  useEffect(() => {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) {
        const restored = parseStoredCartItems(saved);
        setItems(restored);
        if (restored.length === 0) {
          sessionStorage.removeItem(STORAGE_KEY);
        } else {
          sessionStorage.setItem(STORAGE_KEY, JSON.stringify(restored));
        }
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  const persistItems = (next: CartItem[]) => {
    setItems(next);
    try {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  };

  const openCartDrawer = useCallback(() => {
    captureDrawerReturnFocus();
    setIsCartDrawerOpen(true);
  }, [captureDrawerReturnFocus]);
  const closeCartDrawer = useCallback(() => setIsCartDrawerOpen(false), []);

  const addItem = async (input: AddCartItemInput) => {
    captureDrawerReturnFocus();
    setIsUpdating(true);
    try {
      const formData = new FormData();
      formData.append("variantId", input.variantId);
      formData.append("quantity", input.quantity.toString());
      formData.append("selectedOptions", JSON.stringify(input.selectedOptions ?? {}));
      if (input.bookingNumber) formData.append("bookingNumber", input.bookingNumber);
      const actionResult = await addToCartAction(formData);
      if (!actionResult.ok) {
        setCartErrorCode(actionResult.code);
        setIsCartDrawerOpen(true);
        router.refresh();
        return false;
      }
      if (
        !storeCurrency ||
        input.currency !== storeCurrency ||
        actionResult.currency !== input.currency
      ) {
        // A stale server-rendered product must not be locally relabeled after a
        // profile change. Compare the server-saved cart currency as well as the
        // render snapshot before writing any display-only line to storage.
        setCartErrorCode("currency_mismatch");
        setIsCartDrawerOpen(true);
        router.refresh();
        // The server accepted and priced the line against its current profile;
        // only the stale display copy is rejected. Report the persisted add as
        // successful so callers do not release a related booking reservation.
        return true;
      }
      setCartErrorCode(null);

      // Ordinary drawer lines merge on variant + identical customization
      // selections. A booking line represents one specific held slot and must
      // remain distinct from every other line, even for the same variant.
      const inputKey = stableSelectionsKey(input.selectedOptions ?? {});
      const existingIndex = input.bookingNumber
        ? -1
        : items.findIndex(
            (i) =>
              !i.bookingNumber &&
              i.variantId === input.variantId &&
              stableSelectionsKey(i.selectedOptions ?? {}) === inputKey,
          );
      if (existingIndex > -1) {
        const next = [...items];
        const current = next[existingIndex];
        if (current) {
          next[existingIndex] = {
            ...current,
            id: actionResult.cartItemId ?? current.id,
            quantity: current.quantity + input.quantity,
          };
          persistItems(next);
        }
      } else {
        persistItems([
          ...items,
          {
            // Booking actions return the persisted UUID so drawer removal and
            // recovery target the linked cart row. Ordinary display-only lines
            // keep a deterministic composite id for customization merging.
            id:
              actionResult.cartItemId ??
              (input.bookingNumber
                ? `booking:${input.bookingNumber}`
                : `${input.variantId}::${inputKey}`),
            variantId: input.variantId,
            title: input.title,
            variantName: input.variantName,
            sku: input.sku,
            unitPriceInCents: input.unitPriceInCents,
            quantity: input.quantity,
            currency: input.currency,
            selectedOptions: input.selectedOptions ?? {},
            optionSummaries: input.optionSummaries ?? [],
            optionsDeltaInCents: input.optionsDeltaInCents ?? 0,
            ...(input.bookingNumber ? { bookingNumber: input.bookingNumber } : {}),
          },
        ]);
      }

      setIsCartDrawerOpen(true);
      router.refresh();
      return true;
    } finally {
      setIsUpdating(false);
    }
  };

  const updateItem = async (cartItemId: string, quantity: number) => {
    const line = items.find((item) => item.id === cartItemId);
    if (line?.bookingNumber && quantity !== 1 && quantity > 0) return;
    if (quantity <= 0) {
      await removeItem(cartItemId);
      return;
    }
    if (!line || isUpdating) return;

    setIsUpdating(true);
    const previous = items;
    try {
      const next = items.map((item) => (item.id === cartItemId ? { ...item, quantity } : item));
      persistItems(next);

      const formData = new FormData();
      formData.append("itemId", cartItemId);
      formData.append("variantId", line.variantId);
      formData.append("selectedOptions", JSON.stringify(line.selectedOptions ?? {}));
      if (line.bookingNumber) formData.append("bookingNumber", line.bookingNumber);
      formData.append("quantity", quantity.toString());

      const result = await updateCartItemAction(formData);
      if (!result.ok) {
        persistItems(previous);
        setCartErrorCode(result.code);
      } else {
        setCartErrorCode(null);
      }
      router.refresh();
    } catch {
      persistItems(previous);
      setCartErrorCode("cart_mutation_failed");
      router.refresh();
    } finally {
      setIsUpdating(false);
    }
  };

  const removeItem = async (cartItemId: string) => {
    const line = items.find((item) => item.id === cartItemId);
    if (!line || isUpdating) return;

    setIsUpdating(true);
    const previous = items;
    try {
      const next = items.filter((item) => item.id !== cartItemId);
      persistItems(next);

      const formData = new FormData();
      formData.append("itemId", cartItemId);
      formData.append("variantId", line.variantId);
      formData.append("selectedOptions", JSON.stringify(line.selectedOptions ?? {}));
      if (line.bookingNumber) formData.append("bookingNumber", line.bookingNumber);

      const result = await removeCartItemAction(formData);
      if (!result.ok) {
        persistItems(previous);
        setCartErrorCode(result.code);
      } else {
        setCartErrorCode(null);
      }
      router.refresh();
    } catch {
      persistItems(previous);
      setCartErrorCode("cart_mutation_failed");
      router.refresh();
    } finally {
      setIsUpdating(false);
    }
  };

  const clearCart = useCallback(() => {
    setItems([]);
    setCartErrorCode(null);
    setIsCartDrawerOpen(false);
    try {
      sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);
  const clearCartError = useCallback(() => setCartErrorCode(null), []);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const currencies = new Set(items.map((item) => item.currency).filter(Boolean));
  const currencyMismatch =
    items.length > 0 &&
    (!storeCurrency ||
      items.some((item) => !item.currency || item.currency !== storeCurrency) ||
      currencies.size !== 1);
  const currency = storeCurrency;
  const subtotalInCents = currencyMismatch
    ? 0
    : items.reduce(
        (sum, item) =>
          sum + (item.unitPriceInCents + (item.optionsDeltaInCents ?? 0)) * item.quantity,
        0,
      );

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotalInCents,
        currency,
        currencyMismatch,
        shippingPolicy,
        cartErrorCode,
        clearCartError,
        isCartDrawerOpen,
        isUpdating,
        drawerReturnFocusRef,
        openCartDrawer,
        closeCartDrawer,
        addItem,
        updateItem,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
