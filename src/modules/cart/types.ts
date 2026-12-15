import { z } from "zod";
import type { StoreCurrency } from "../store-currency/types";
import {
  SelectedOptionsInputSchema,
  type ResolvedSelectedOption,
  type SelectedOptionsInput,
} from "../catalog/types";

// PostgreSQL UUID equality and JS map keys must agree, including lock identities.
export const CartUuidSchema = z.string().uuid().toLowerCase();

export const AddToCartSchema = z.object({
  // PostgreSQL compares UUIDs case-insensitively, JavaScript keys do not. Store
  // one canonical form before matching sibling lines or calculating stock.
  variantId: CartUuidSchema,
  quantity: z.number().int().positive().default(1),
  /**
   * Purchase-time customization references (ISS-115), keyed by option id.
   * Validated server-side against product_options/product_option_values;
   * price deltas are never accepted from client input.
   */
  selectedOptions: SelectedOptionsInputSchema.default({}),
});

export type AddToCartInput = z.input<typeof AddToCartSchema>;
export type ParsedAddToCartInput = z.output<typeof AddToCartSchema>;

export interface CartItemDetail {
  id: string;
  variantId: string;
  /** Internal only. Never projected to the web drawer or API. */
  checkoutOrderId?: string;
  /** The matching reservation, when this is a payable booking line. */
  bookingId?: string;
  bookingNumber?: string;
  productType: string;
  isActive: boolean;
  quantity: number;
  productTitle: string;
  variantName: string;
  sku: string;
  /** Variant base price; customization deltas are additive (see below). */
  unitPriceInCents: number;
  /** Charged line total: (base + per-unit deltas) * quantity (ISS-115). */
  totalPriceInCents: number;
  /** Server-resolved customizations, ordered by option sort order (ISS-115). */
  selectedOptions: ResolvedSelectedOption[];
  /** Validated option-id references retained for future mutations; never prices. */
  selectedOptionRefs: SelectedOptionsInput;
  /** Sum of server-computed per-unit price deltas from selectedOptions. */
  optionsDeltaInCents: number;
  currency: string;
  availableStock: number;
}

export interface CartSummary {
  id: string;
  userId: string | null;
  guestSessionId: string | null;
  /** Monotonic server-owned revision, bumped by each committed cart mutation. */
  revision: number;
  items: CartItemDetail[];
  itemCount: number;
  subtotalInCents: number;
  /** Null only for an empty cart while store currency is unconfigured. */
  currency: StoreCurrency | null;
}

/** Safe client/API projection; deliberately excludes the private guest session id. */
export interface CartResponseSnapshot {
  cartId: string;
  userId: string | null;
  revision: number;
  currency: string | null;
  itemCount: number;
  subtotalInCents: number;
  items: Array<
    Omit<CartItemDetail, "id" | "bookingId" | "selectedOptions" | "selectedOptionRefs"> & {
      id: string;
      selectedOptions: ResolvedSelectedOption[];
      selectedOptionRefs: SelectedOptionsInput;
    }
  >;
}
