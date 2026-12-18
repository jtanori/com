"use client";

import React, { createContext, useContext, useState, useCallback, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { isDatabaseFreeStatusPath } from "@/config/maintenance";
import {
  addToCartAction,
  getCartSnapshotAction,
  hasGuestCartSessionAction,
  prepareCartSessionAction,
  releaseUnsentCartBookingAction,
  updateCartItemAction,
  removeCartItemAction,
} from "@/app/actions/commerce";
import type { ShippingPolicy } from "@/modules/store-currency/types";
import type { CartResponseSnapshot } from "@/modules/cart/types";
import { stableSelectionsKey } from "@/modules/catalog/customizations";
import type { SelectedOptionsInput } from "@/modules/catalog/types";
import {
  canFinalizeFromMutationSnapshot,
  needsCookieReadForEmptyShell,
  prepareGuestCartSession,
  releaseUnsentBookingHold,
  shouldApplyCartSnapshot,
} from "@/providers/cart-provider-logic";

/** Cosmetic per-line customization summaries for the drawer (ISS-115). */
export interface CartItemOptionSummary {
  name: string;
  label: string;
  priceDeltaInCents: number;
}

/** A read-only, display-ready line projected from the authoritative server cart. */
export interface CartItem {
  id: string;
  variantId: string;
  title: string;
  variantName: string;
  sku: string;
  unitPriceInCents: number;
  totalPriceInCents?: number;
  quantity: number;
  /** Currency is display-only here; the server resolves and validates the actual variant. */
  currency: string;
  /** Validated option-id references; no client-provided prices are stored. */
  selectedOptions?: SelectedOptionsInput;
  /** Display-only summaries resolved by the server from product option definitions. */
  optionSummaries?: CartItemOptionSummary[];
  /** Sum of per-unit deltas behind optionSummaries (display-only). */
  optionsDeltaInCents?: number;
  availableStock?: number;
  productType?: string;
  /** Present for a booking line; these lines remain distinct and quantity one. */
  bookingNumber?: string;
}

export interface AddCartItemInput {
  variantId: string;
  /** Retained for existing PDP callers; display fields are never used to price the cart. */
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
  /** Server-issued version for cleanup if this add is definitely never sent. */
  bookingHandoff?: string;
}

interface CartContextType {
  items: CartItem[];
  itemCount: number;
  subtotalInCents: number;
  currency: string | null;
  /** Null is unknown; zero is a successful read that found no cart. */
  cartRevision: number | null;
  currencyMismatch: boolean;
  shippingPolicy: ShippingPolicy | null;
  cartErrorCode: string | null;
  clearCartError: () => void;
  isCartDrawerOpen: boolean;
  isUpdating: boolean;
  isSynchronized: boolean;
  canMutate: boolean;
  drawerReturnFocusRef: React.MutableRefObject<HTMLElement | null>;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  refreshCart: (options?: { refreshRoute?: boolean; broadcast?: boolean }) => Promise<boolean>;
  acceptCartSnapshot: (snapshot: CartResponseSnapshot | null) => void;
  addItem: (input: AddCartItemInput) => Promise<boolean>;
  updateItem: (cartItemId: string, quantity: number) => Promise<void>;
  removeItem: (cartItemId: string) => Promise<void>;
}

const CartContext = createContext<CartContextType | undefined>(undefined);
const LEGACY_STORAGE_KEY = "commerce_drawer_cart_v2";
const CART_SYNC_CHANNEL = "commerce-cart-sync-v1";
const CART_SYNC_STORAGE_KEY = "commerce-cart-sync-signal-v1";

type MutationOutcome =
  | { kind: "accepted"; cart: CartResponseSnapshot }
  | { kind: "rejected"; code: string }
  | { kind: "uncertain" };

type MutationBatch = {
  lastKind: MutationOutcome["kind"] | null;
  lastSnapshot: CartResponseSnapshot | null;
  hasFailure: boolean;
  mayHaveChanged: boolean;
  externalChange: boolean;
};

function drawerItemsFromSnapshot(cart: CartResponseSnapshot): CartItem[] {
  return cart.items.map((item) => ({
    id: item.id,
    variantId: item.variantId,
    title: item.productTitle,
    variantName: item.variantName,
    sku: item.sku,
    unitPriceInCents: item.unitPriceInCents,
    totalPriceInCents: item.totalPriceInCents,
    quantity: item.quantity,
    currency: item.currency,
    selectedOptions: item.selectedOptionRefs,
    optionSummaries: item.selectedOptions.map((option) => ({
      name: option.optionName,
      label: option.text ?? option.valueLabel ?? "",
      priceDeltaInCents: option.priceDeltaInCents,
    })),
    optionsDeltaInCents: item.optionsDeltaInCents,
    availableStock: item.availableStock,
    productType: item.productType,
    ...(item.bookingNumber ? { bookingNumber: item.bookingNumber } : {}),
  }));
}

function snapshotsDiffer(
  left: CartResponseSnapshot | null,
  right: CartResponseSnapshot | null,
): boolean {
  if (left === null || right === null) return left !== right;
  return left.cartId !== right.cartId || left.revision !== right.revision;
}

function fallbackFormData(itemId: string, line: CartItem | undefined): FormData {
  const formData = new FormData();
  formData.append("itemId", itemId);
  // This is used only for the pre-UUID composite ids retained by old browser
  // sessions. A persisted UUID always resolves by exact database identity.
  if (line) {
    formData.append("variantId", line.variantId);
    formData.append("selectedOptions", JSON.stringify(line.selectedOptions ?? {}));
    if (line.bookingNumber) formData.append("bookingNumber", line.bookingNumber);
  }
  return formData;
}

export function CartProvider({
  children,
  storeCurrency,
  shippingPolicy,
  initialCart = null,
  initialCartErrorCode = null,
  initialCartLoaded = false,
  initialCartReadId = null,
  enabled: shellEnabled = true,
}: {
  children: React.ReactNode;
  storeCurrency: string | null;
  shippingPolicy: ShippingPolicy | null;
  initialCart?: CartResponseSnapshot | null;
  initialCartErrorCode?: string | null;
  /** True when the localized server shell already performed the cookie-scoped read. */
  initialCartLoaded?: boolean;
  /** Identifies fresh shell deliveries even when the cart revision is unchanged. */
  initialCartReadId?: string | null;
  /** The outage/status shell must not initiate commerce database reads. */
  enabled?: boolean;
}) {
  const router = useRouter();
  const pathname = usePathname();
  // The shared locale layout can persist across client navigation. The status
  // shell's disabled prop must not stick when leaving it, nor may a commerce
  // shell start reads when navigating into status without a full reload.
  const enabled = pathname
    ? !isDatabaseFreeStatusPath(pathname) && (shellEnabled || !initialCartLoaded)
    : shellEnabled;
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [items, setItemsState] = useState<CartItem[]>(
    initialCart ? drawerItemsFromSnapshot(initialCart) : [],
  );
  const [cartSnapshot, setCartSnapshotState] = useState<CartResponseSnapshot | null>(initialCart);
  const [isReady, setIsReadyState] = useState(initialCartLoaded);
  const [isSynchronized, setIsSynchronizedState] = useState(
    initialCartLoaded && !initialCartErrorCode,
  );
  const [cartRevisionKnown, setCartRevisionKnown] = useState(
    initialCartLoaded && !initialCartErrorCode,
  );
  const [isSyncing, setIsSyncing] = useState(false);
  const [pendingMutations, setPendingMutations] = useState(0);
  const [cartErrorCode, setCartErrorCodeState] = useState<string | null>(initialCartErrorCode);
  const drawerReturnFocusRef = useRef<HTMLElement | null>(null);

  const itemsRef = useRef(items);
  const cartSnapshotRef = useRef<CartResponseSnapshot | null>(initialCart);
  const isReadyRef = useRef(initialCartLoaded);
  const isSynchronizedRef = useRef(initialCartLoaded && !initialCartErrorCode);
  const pendingCountRef = useRef(0);
  const errorCodeRef = useRef<string | null>(initialCartErrorCode);
  const currencyMismatchRef = useRef(false);
  const mutationQueueRef = useRef<Promise<void>>(Promise.resolve());
  const activeBatchRef = useRef<MutationBatch | null>(null);
  const refreshSequenceRef = useRef(0);
  const lastAppliedRefreshSequenceRef = useRef(0);
  const refreshInFlightRef = useRef(false);
  const wasDisabledRef = useRef(!enabled);
  const lastShellRef = useRef<{
    id: string | null;
    cart: CartResponseSnapshot | null;
    error: string | null;
    loaded: boolean;
  } | null>(null);
  const broadcastChannelRef = useRef<BroadcastChannel | null>(null);

  const replaceItems = useCallback((next: CartItem[]) => {
    itemsRef.current = next;
    setItemsState(next);
  }, []);

  const replaceSnapshot = useCallback(
    (next: CartResponseSnapshot | null) => {
      cartSnapshotRef.current = next;
      setCartSnapshotState(next);
      replaceItems(next ? drawerItemsFromSnapshot(next) : []);
    },
    [replaceItems],
  );

  const setReady = useCallback((value: boolean) => {
    isReadyRef.current = value;
    setIsReadyState(value);
  }, []);

  const setSynchronized = useCallback((value: boolean) => {
    isSynchronizedRef.current = value;
    setIsSynchronizedState(value);
  }, []);

  const setCartErrorCode = useCallback((value: string | null) => {
    errorCodeRef.current = value;
    setCartErrorCodeState(value);
  }, []);

  const applyServerSnapshot = useCallback(
    (snapshot: CartResponseSnapshot | null, refreshSequence?: number): boolean => {
      const current = cartSnapshotRef.current;
      if (
        !shouldApplyCartSnapshot(
          current,
          snapshot,
          refreshSequence,
          lastAppliedRefreshSequenceRef.current,
        )
      ) {
        return false;
      }
      if (refreshSequence !== undefined) {
        lastAppliedRefreshSequenceRef.current = refreshSequence;
      }
      replaceSnapshot(snapshot);
      setReady(true);
      setCartRevisionKnown(true);
      return true;
    },
    [replaceSnapshot, setReady],
  );

  const broadcastCartChange = useCallback(() => {
    try {
      broadcastChannelRef.current?.postMessage({ type: "cart-changed" });
    } catch {
      // Storage-event fallback below covers browsers without BroadcastChannel.
    }
    try {
      localStorage.setItem(CART_SYNC_STORAGE_KEY, `${Date.now()}-${Math.random()}`);
    } catch {
      // Private browsing can disable storage; the current tab remains reconciled.
    }
  }, []);

  const refreshCart = useCallback(
    async (options: { refreshRoute?: boolean; broadcast?: boolean } = {}): Promise<boolean> => {
      if (!enabled) return false;
      if (pendingCountRef.current > 0) {
        if (activeBatchRef.current) activeBatchRef.current.externalChange = true;
        return false;
      }

      const sequence = ++refreshSequenceRef.current;
      refreshInFlightRef.current = true;
      setIsSyncing(true);
      setSynchronized(false);
      try {
        const result = await getCartSnapshotAction();
        if (sequence !== refreshSequenceRef.current) return false;
        if (pendingCountRef.current > 0) {
          if (activeBatchRef.current) activeBatchRef.current.externalChange = true;
          return false;
        }
        if (!result.ok) {
          setCartErrorCode(result.code);
          setReady(true);
          setSynchronized(false);
          return false;
        }

        const previous = cartSnapshotRef.current;
        const applied = applyServerSnapshot(result.cart, sequence);
        if (!applied && !cartSnapshotRef.current && result.cart) {
          // A newer request may be the one that already applied the latest
          // state. Do not let the older response revive a stale cache.
          return false;
        }
        setReady(true);
        setSynchronized(true);
        if (errorCodeRef.current === "cart_sync_failed") setCartErrorCode(null);
        if (options.broadcast) broadcastCartChange();
        if (options.refreshRoute !== false && snapshotsDiffer(previous, cartSnapshotRef.current)) {
          router.refresh();
        }
        return true;
      } catch {
        if (sequence !== refreshSequenceRef.current) return false;
        if (pendingCountRef.current > 0) {
          if (activeBatchRef.current) activeBatchRef.current.externalChange = true;
          return false;
        }
        setCartErrorCode("cart_sync_failed");
        setReady(true);
        setSynchronized(false);
        return false;
      } finally {
        if (sequence === refreshSequenceRef.current) {
          refreshInFlightRef.current = false;
          setIsSyncing(false);
        }
      }
    },
    [
      applyServerSnapshot,
      broadcastCartChange,
      enabled,
      router,
      setCartErrorCode,
      setReady,
      setSynchronized,
    ],
  );

  const finalizeBatch = useCallback(
    async (batch: MutationBatch) => {
      if (pendingCountRef.current > 0) {
        if (activeBatchRef.current) activeBatchRef.current.externalChange = true;
        return;
      }

      const canUseMutationSnapshot = canFinalizeFromMutationSnapshot({
        outcome: batch.lastKind,
        hasSnapshot: batch.lastSnapshot !== null,
        externalChange: batch.externalChange,
      });
      if (canUseMutationSnapshot && batch.lastSnapshot) {
        // An earlier cookie read may still be in flight; its empty response
        // cannot order against the cart this mutation just confirmed.
        const sequence = ++refreshSequenceRef.current;
        refreshInFlightRef.current = false;
        setIsSyncing(false);
        applyServerSnapshot(batch.lastSnapshot, sequence);
        setReady(true);
        setSynchronized(true);
        if (!batch.hasFailure) setCartErrorCode(null);
      } else {
        // Restore the last confirmed view before attempting the read. If that
        // read also fails, keep it visible but unsynchronized and block checkout.
        const confirmed = cartSnapshotRef.current;
        replaceItems(confirmed ? drawerItemsFromSnapshot(confirmed) : []);
        await refreshCart({ refreshRoute: false });
      }

      if (pendingCountRef.current > 0) {
        if (activeBatchRef.current) activeBatchRef.current.externalChange = true;
        return;
      }
      if (batch.mayHaveChanged) broadcastCartChange();
      router.refresh();
    },
    [
      applyServerSnapshot,
      broadcastCartChange,
      refreshCart,
      replaceItems,
      router,
      setCartErrorCode,
      setReady,
      setSynchronized,
    ],
  );

  const queueMutation = useCallback(
    (operation: () => Promise<MutationOutcome>): Promise<MutationOutcome> => {
      if (pendingCountRef.current === 0 || !activeBatchRef.current) {
        activeBatchRef.current = {
          lastKind: null,
          lastSnapshot: null,
          hasFailure: false,
          mayHaveChanged: false,
          externalChange: false,
        };
      }
      const batch = activeBatchRef.current;
      pendingCountRef.current += 1;
      setPendingMutations(pendingCountRef.current);
      setSynchronized(false);

      const task = mutationQueueRef.current.then(async () => {
        let outcome: MutationOutcome;
        try {
          outcome = await operation();
        } catch {
          outcome = { kind: "uncertain" };
        }

        if (activeBatchRef.current === batch) {
          batch.lastKind = outcome.kind;
          if (outcome.kind === "accepted") {
            batch.lastSnapshot = outcome.cart;
            batch.mayHaveChanged = true;
          } else {
            batch.hasFailure = true;
            if (outcome.kind === "rejected") {
              setCartErrorCode(outcome.code);
            } else {
              setCartErrorCode("cart_mutation_uncertain");
              batch.mayHaveChanged = true;
            }
          }
        }

        pendingCountRef.current = Math.max(0, pendingCountRef.current - 1);
        setPendingMutations(pendingCountRef.current);
        if (pendingCountRef.current === 0 && activeBatchRef.current === batch) {
          activeBatchRef.current = null;
          await finalizeBatch(batch);
        }
        return outcome;
      });
      mutationQueueRef.current = task.then(
        () => undefined,
        () => undefined,
      );
      return task;
    },
    [finalizeBatch, setCartErrorCode, setSynchronized],
  );

  const ensureCartReady = useCallback(async (): Promise<boolean> => {
    if (pendingCountRef.current > 0) return !currencyMismatchRef.current;
    if (isReadyRef.current && isSynchronizedRef.current && !currencyMismatchRef.current) {
      return true;
    }
    return refreshCart();
  }, [refreshCart]);

  const captureDrawerReturnFocus = useCallback(() => {
    if (typeof document === "undefined") return;
    const activeElement = document.activeElement;
    if (activeElement instanceof HTMLElement && activeElement !== document.body) {
      drawerReturnFocusRef.current = activeElement;
    }
  }, []);

  const openCartDrawer = useCallback(() => {
    captureDrawerReturnFocus();
    setIsCartDrawerOpen(true);
    void refreshCart();
  }, [captureDrawerReturnFocus, refreshCart]);

  const closeCartDrawer = useCallback(() => setIsCartDrawerOpen(false), []);

  const addItem = useCallback(
    async (input: AddCartItemInput): Promise<boolean> => {
      captureDrawerReturnFocus();
      if (!(await ensureCartReady())) {
        await releaseUnsentBookingHold({ ...input, release: releaseUnsentCartBookingAction });
        setIsCartDrawerOpen(true);
        return false;
      }

      const outcome = await queueMutation(async () => {
        try {
          await prepareGuestCartSession({
            prepare: prepareCartSessionAction,
            hasSession: hasGuestCartSessionAction,
            locks: typeof navigator === "undefined" ? undefined : navigator.locks,
          });
        } catch {
          // No mutation was sent. Try role-aware abandonment of the original
          // unlinked hold; do not label preparation failure as uncertain or retry it.
          await releaseUnsentBookingHold({ ...input, release: releaseUnsentCartBookingAction });
          return { kind: "rejected", code: "cart_mutation_failed" };
        }

        const formData = new FormData();
        formData.append("variantId", input.variantId);
        formData.append("quantity", input.quantity.toString());
        formData.append("selectedOptions", JSON.stringify(input.selectedOptions ?? {}));
        if (input.bookingNumber) formData.append("bookingNumber", input.bookingNumber);

        const result = await addToCartAction(formData);
        if (!result.ok) return { kind: "rejected", code: result.code };
        if (!result.cart) return { kind: "uncertain" };
        return { kind: "accepted", cart: result.cart };
      });
      setIsCartDrawerOpen(true);

      // An ambiguous response must retain a provisional booking hold. Releasing
      // it could invalidate an add that committed before the reply was lost.
      return outcome.kind !== "rejected";
    },
    [captureDrawerReturnFocus, ensureCartReady, queueMutation],
  );

  const removeItem = useCallback(
    async (cartItemId: string): Promise<void> => {
      if (!(await ensureCartReady())) return;
      const line = itemsRef.current.find((item) => item.id === cartItemId);

      await queueMutation(async () => {
        const result = await removeCartItemAction(fallbackFormData(cartItemId, line));
        if (!result.ok) return { kind: "rejected", code: result.code };
        if (!result.cart) return { kind: "uncertain" };
        return { kind: "accepted", cart: result.cart };
      });
    },
    [ensureCartReady, queueMutation],
  );

  const updateItem = useCallback(
    async (cartItemId: string, quantity: number): Promise<void> => {
      if (quantity <= 0) {
        await removeItem(cartItemId);
        return;
      }
      const currentLine = itemsRef.current.find((item) => item.id === cartItemId);
      if (currentLine?.bookingNumber) return;
      if (!(await ensureCartReady())) return;

      const line = itemsRef.current.find((item) => item.id === cartItemId);
      await queueMutation(async () => {
        const formData = fallbackFormData(cartItemId, line);
        formData.append("quantity", quantity.toString());
        const result = await updateCartItemAction(formData);
        if (!result.ok) return { kind: "rejected", code: result.code };
        if (!result.cart) return { kind: "uncertain" };
        return { kind: "accepted", cart: result.cart };
      });
    },
    [ensureCartReady, queueMutation, removeItem],
  );

  const acceptCartSnapshot = useCallback(
    (snapshot: CartResponseSnapshot | null) => {
      const sequence = ++refreshSequenceRef.current;
      refreshInFlightRef.current = false;
      setIsSyncing(false);
      applyServerSnapshot(snapshot, sequence);
      setReady(true);
      setSynchronized(true);
      setCartErrorCode(null);
      broadcastCartChange();
    },
    [
      applyServerSnapshot,
      broadcastCartChange,
      setCartErrorCode,
      setIsSyncing,
      setReady,
      setSynchronized,
    ],
  );

  const clearCartError = useCallback(() => setCartErrorCode(null), [setCartErrorCode]);

  // The localized shell supplies a fresh snapshot on a full reload and on an
  // RSC refresh. It never supplies the private guest-session cookie value.
  useEffect(() => {
    if (!enabled || !initialCartLoaded) return;
    const lastShell = lastShellRef.current;
    if (
      lastShell?.loaded &&
      lastShell.id === initialCartReadId &&
      lastShell.error === initialCartErrorCode &&
      !snapshotsDiffer(lastShell.cart, initialCart)
    ) {
      return;
    }
    lastShellRef.current = {
      id: initialCartReadId,
      cart: initialCart,
      error: initialCartErrorCode,
      loaded: true,
    };
    if (pendingCountRef.current > 0) {
      if (activeBatchRef.current) activeBatchRef.current.externalChange = true;
      return;
    }

    const previous = cartSnapshotRef.current;
    if (initialCartErrorCode) {
      // A failed shell read is not a confirmed empty cart. Keep the last view
      // and let any newer cookie-scoped action finish its own recovery.
      setCartErrorCode(initialCartErrorCode);
      setSynchronized(false);
      return;
    }
    if (needsCookieReadForEmptyShell(previous, initialCart, initialCartErrorCode)) {
      // A shell absence has no revision to order against a confirmed cart.
      // Start a fresh cookie read; an older in-flight read cannot settle it.
      void refreshCart({ refreshRoute: false });
      return;
    }
    if (!shouldApplyCartSnapshot(previous, initialCart)) return;
    const changed = snapshotsDiffer(previous, initialCart);
    const sequence = changed ? ++refreshSequenceRef.current : undefined;
    if (sequence !== undefined) {
      refreshInFlightRef.current = false;
      setIsSyncing(false);
    }
    const applied = applyServerSnapshot(initialCart, sequence);
    if (applied || initialCart === null || cartSnapshotRef.current) {
      setReady(true);
      if (!refreshInFlightRef.current) {
        setSynchronized(true);
        if (errorCodeRef.current === "cart_sync_failed") setCartErrorCode(null);
      }
    }
    if (snapshotsDiffer(previous, cartSnapshotRef.current)) {
      broadcastCartChange();
      router.refresh();
    }
  }, [
    applyServerSnapshot,
    broadcastCartChange,
    enabled,
    initialCart,
    initialCartErrorCode,
    initialCartLoaded,
    initialCartReadId,
    refreshCart,
    router,
    setCartErrorCode,
    setReady,
    setSynchronized,
  ]);

  useEffect(() => {
    try {
      sessionStorage.removeItem(LEGACY_STORAGE_KEY);
    } catch {
      // Old browser copies are not authoritative; the server snapshot replaces them.
    }
    if (!enabled) {
      if (refreshInFlightRef.current) {
        ++refreshSequenceRef.current;
        refreshInFlightRef.current = false;
        setIsSyncing(false);
      }
      wasDisabledRef.current = true;
      return;
    }
    const wasDisabled = wasDisabledRef.current;
    wasDisabledRef.current = false;
    if (wasDisabled || (!initialCartLoaded && !refreshInFlightRef.current)) void refreshCart();
  }, [enabled, initialCartLoaded, refreshCart]);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;
    let channel: BroadcastChannel | null = null;
    if (typeof BroadcastChannel !== "undefined") {
      channel = new BroadcastChannel(CART_SYNC_CHANNEL);
      broadcastChannelRef.current = channel;
      channel.onmessage = (event: MessageEvent<{ type?: string }>) => {
        if (event.data?.type !== "cart-changed") return;
        if (pendingCountRef.current > 0) {
          if (activeBatchRef.current) activeBatchRef.current.externalChange = true;
          return;
        }
        void refreshCart();
      };
    }
    const onStorage = (event: StorageEvent) => {
      if (event.key !== CART_SYNC_STORAGE_KEY) return;
      if (pendingCountRef.current > 0) {
        if (activeBatchRef.current) activeBatchRef.current.externalChange = true;
        return;
      }
      void refreshCart();
    };
    const onReconnect = () => void refreshCart();
    window.addEventListener("storage", onStorage);
    window.addEventListener("online", onReconnect);
    window.addEventListener("focus", onReconnect);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("online", onReconnect);
      window.removeEventListener("focus", onReconnect);
      channel?.close();
      if (broadcastChannelRef.current === channel) broadcastChannelRef.current = null;
    };
  }, [enabled, refreshCart]);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const currencies = new Set(items.map((item) => item.currency).filter(Boolean));
  const currency = cartSnapshot?.currency ?? storeCurrency;
  const currencyMismatch =
    cartErrorCode === "currency_mismatch" ||
    (items.length > 0 &&
      (!storeCurrency ||
        !currency ||
        currency !== storeCurrency ||
        items.some((item) => !item.currency || item.currency !== storeCurrency) ||
        currencies.size !== 1));
  currencyMismatchRef.current = currencyMismatch;
  const subtotalInCents = cartSnapshot?.subtotalInCents ?? 0;
  const isUpdating = pendingMutations > 0 || isSyncing;
  const canMutate = isReady && !currencyMismatch && (isSynchronized || pendingMutations > 0);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotalInCents,
        currency,
        cartRevision: cartSnapshot?.revision ?? (cartRevisionKnown ? 0 : null),
        currencyMismatch,
        shippingPolicy,
        cartErrorCode,
        clearCartError,
        isCartDrawerOpen,
        isUpdating,
        isSynchronized,
        canMutate,
        drawerReturnFocusRef,
        openCartDrawer,
        closeCartDrawer,
        refreshCart,
        acceptCartSnapshot,
        addItem,
        updateItem,
        removeItem,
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
