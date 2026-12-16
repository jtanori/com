import { DomainError } from "@/infrastructure/errors/domain-error";
import { and, eq, inArray, isNull, ne, sql } from "drizzle-orm";
import { db, type Database, type DrizzleTx } from "../../infrastructure/db/client";
import {
  bookings,
  cartItems,
  carts,
  orders,
  productVariants,
  products,
} from "../../infrastructure/db/schema";
import { lockStoreCurrencyForCheckout } from "@/modules/store-currency/service";
import { compensateProvisionalBookingCartAddFailure } from "@/modules/booking/service";
import { BOOKING_PROVISIONAL_HOLD_TTL_MS } from "@/modules/booking/constants";
import { StoreCurrencySchema, type StoreCurrency } from "@/modules/store-currency/types";
import { inventoryService } from "../inventory/service";
import { InactiveVariantError, InsufficientStockError } from "../inventory/types";
import { catalogService } from "../catalog/service";
import {
  computeOptionsDeltaInCents,
  normalizeSelections,
  resolveSelections,
  stableSelectionsKey,
} from "../catalog/customizations";
import type { OptionDefinition, ProductOptionType, SelectedOptionsInput } from "../catalog/types";
import {
  AddToCartInput,
  AddToCartSchema,
  CartSummary,
  CartUuidSchema,
  ParsedAddToCartInput,
} from "./types";

type CartDatabase = Database | DrizzleTx;

/** A booking cart transaction failed after a valid provisional hold was locked. */
export class ProvisionalBookingCartAddFailure extends Error {
  holdReleased = false;

  constructor(
    readonly bookingId: string,
    readonly bookingNumber: string,
    cause: unknown,
  ) {
    super("The provisional booking line was not saved to the cart.", { cause });
    this.name = "ProvisionalBookingCartAddFailure";
  }
}

async function loadCart(database: CartDatabase, cartId: string) {
  const cart = await database.query.carts.findFirst({
    where: (row, { eq }) => eq(row.id, cartId),
    with: {
      items: {
        orderBy: (line, { asc }) => [asc(line.createdAt), asc(line.id)],
        with: {
          variant: {
            with: {
              product: {
                with: {
                  // Purchase-time customization definitions (ISS-115),
                  // resolved server-side; client input never carries prices.
                  options: {
                    orderBy: (option, { asc }) => [asc(option.sortOrder)],
                    with: {
                      values: {
                        orderBy: (value, { asc }) => [asc(value.sortOrder)],
                      },
                    },
                  },
                },
              },
              inventoryLevel: true,
            },
          },
        },
      },
    },
  });
  if (!cart) return null;

  const bookingRows =
    cart.items.length === 0
      ? []
      : await database
          .select({
            cartItemId: bookings.cartItemId,
            id: bookings.id,
            bookingNumber: bookings.bookingNumber,
            status: bookings.status,
            createdAt: bookings.createdAt,
            orderId: bookings.orderId,
            orderItemId: bookings.orderItemId,
            variantId: bookings.variantId,
          })
          .from(bookings)
          .where(
            inArray(
              bookings.cartItemId,
              cart.items.map((item) => item.id),
            ),
          );
  const bookingByCartItem = new Map(
    bookingRows.flatMap((booking) =>
      booking.cartItemId ? [[booking.cartItemId, booking] as const] : [],
    ),
  );

  return {
    ...cart,
    items: cart.items.map((item) => ({
      ...item,
      booking: bookingByCartItem.get(item.id) ?? null,
    })),
  };
}

type LoadedCart = NonNullable<Awaited<ReturnType<typeof loadCart>>>;

type CartLineFallback = {
  variantId: string;
  selectedOptions: SelectedOptionsInput;
  bookingNumber?: string;
};

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function canonicalUuid(value: string): string {
  return UUID_PATTERN.test(value) ? value.toLowerCase() : value;
}

function findCartLine(cart: LoadedCart, itemId: string, fallback?: CartLineFallback) {
  const canonicalItemId = canonicalUuid(itemId);
  const exact = cart.items.find((item) => item.id === canonicalItemId);
  if (exact || !fallback) return exact;

  if (fallback.bookingNumber) {
    if (itemId !== `booking:${fallback.bookingNumber}`) return undefined;
    const candidates = cart.items.filter(
      (item) =>
        item.variantId === canonicalUuid(fallback.variantId) &&
        item.booking?.bookingNumber === fallback.bookingNumber,
    );
    return candidates.length === 1 ? candidates[0] : undefined;
  }

  // Only browser-storage composite IDs from the pre-persisted-line format may
  // recover by variant/options. A missing UUID is stale and must never mutate
  // a different persisted line that happens to have the same contents.
  if (itemId !== `${fallback.variantId}::${stableSelectionsKey(fallback.selectedOptions)}`) {
    return undefined;
  }
  const candidates = cart.items.filter(
    (item) =>
      item.variantId === canonicalUuid(fallback.variantId) &&
      !item.booking &&
      stableSelectionsKey(item.selectedOptions ?? {}) ===
        stableSelectionsKey(fallback.selectedOptions),
  );
  return candidates.length === 1 ? candidates[0] : undefined;
}

function currencyMismatch(message: string): DomainError {
  return new DomainError("currency_mismatch", message);
}

function validateCartCurrency(cart: LoadedCart, storeCurrency: StoreCurrency | null) {
  if (!cart.items.length) return;
  if (!storeCurrency) {
    throw new DomainError(
      "currency_unconfigured",
      "Store currency must be reconciled before cart prices can be totaled.",
    );
  }

  if (cart.currency !== storeCurrency) {
    throw currencyMismatch("Stored cart currency does not match the current store currency.");
  }

  // Validate every line before calculating even a partial subtotal. This is
  // important for legacy carts, where the cart's old USD default may disagree
  // with the currency recorded on its variants.
  for (const item of cart.items) {
    const variantCurrency = StoreCurrencySchema.safeParse(item.variant.currency);
    if (!variantCurrency.success || variantCurrency.data !== storeCurrency) {
      throw currencyMismatch("A cart line uses a currency that does not match the store currency.");
    }
  }
}

function summarizeCart(cart: LoadedCart, storeCurrency: StoreCurrency | null): CartSummary {
  // An empty cart has no money to total. Showing the configured store currency
  // is safe, but a legacy cart label is never used to infer currency.
  if (cart.items.length === 0) {
    return {
      id: cart.id,
      userId: cart.userId,
      guestSessionId: cart.guestSessionId,
      revision: cart.revision,
      items: [],
      itemCount: 0,
      subtotalInCents: 0,
      currency: storeCurrency,
    };
  }

  validateCartCurrency(cart, storeCurrency);
  let subtotalInCents = 0;
  let itemCount = 0;
  const items = cart.items.map((item) => {
    const unitPriceInCents = item.variant.priceInCents;
    const definitions: OptionDefinition[] = (item.variant.product.options ?? []).map((option) => ({
      id: option.id,
      name: option.name,
      type: option.type as ProductOptionType,
      required: option.required,
      values: option.values.map((value) => ({
        id: value.id,
        value: value.value,
        priceDeltaInCents: value.priceDeltaInCents,
      })),
    }));
    const selectedOptions = resolveSelections(definitions, item.selectedOptions ?? {});
    const selectedOptionRefs = item.selectedOptions ?? {};
    const optionsDeltaInCents = computeOptionsDeltaInCents(selectedOptions);
    // Charged line total includes server-computed customization deltas, so
    // subtotal === sum(totalPriceInCents) and checkout snapshots stay
    // consistent with order_items (unit * quantity === total).
    const totalPriceInCents = (unitPriceInCents + optionsDeltaInCents) * item.quantity;
    const availableStock = item.variant.inventoryLevel?.availableStock ?? 0;

    subtotalInCents += totalPriceInCents;
    itemCount += item.quantity;

    return {
      id: item.id,
      variantId: item.variantId,
      ...(item.checkoutOrderId ? { checkoutOrderId: item.checkoutOrderId } : {}),
      productType: item.variant.product.productType,
      isActive: item.variant.isActive,
      ...(item.booking
        ? { bookingId: item.booking.id, bookingNumber: item.booking.bookingNumber }
        : {}),
      quantity: item.quantity,
      productTitle: item.variant.product.title,
      variantName: item.variant.name,
      sku: item.variant.sku,
      unitPriceInCents,
      totalPriceInCents,
      selectedOptions,
      selectedOptionRefs,
      optionsDeltaInCents,
      currency: item.variant.currency,
      availableStock,
    };
  });

  return {
    id: cart.id,
    userId: cart.userId,
    guestSessionId: cart.guestSessionId,
    revision: cart.revision,
    items,
    itemCount,
    subtotalInCents,
    currency: storeCurrency,
  };
}

type CartIdentity =
  { userId: string; guestSessionId?: never } | { guestSessionId: string; userId?: never };

type BookingCartReservation = { bookingNumber: string; userId: string };

type GuestSessionBookingContext = {
  bookingReservation: BookingCartReservation;
  authenticatedUserId: string;
};

function cartIdentityLockKey(identity: CartIdentity): string {
  return identity.userId ? `cart:user:${identity.userId}` : `cart:guest:${identity.guestSessionId}`;
}

async function lockCartIdentityKey(tx: DrizzleTx, identityKey: string) {
  await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${identityKey}, 0))`);
}

async function lockCartIdentity(tx: DrizzleTx, identity: CartIdentity) {
  await lockCartIdentityKey(tx, cartIdentityLockKey(identity));
}

async function lockCartRow(tx: DrizzleTx, cartId: string) {
  const [cart] = await tx.select().from(carts).where(eq(carts.id, cartId)).for("update").limit(1);
  return cart ?? null;
}

const EMPTY_CART_COMPATIBILITY_CURRENCY = "USD";

function persistedEmptyCartCurrency(storeCurrency: StoreCurrency | null): string {
  // The profile, not this compatibility value, is authoritative in current
  // readers. Keeping a string on empty carts preserves the N-1 cart response
  // contract; an explicit profile save replaces this fallback with its currency.
  return storeCurrency ?? EMPTY_CART_COMPATIBILITY_CURRENCY;
}

async function optionalStoreProfile(tx: DrizzleTx) {
  try {
    return await lockStoreCurrencyForCheckout(tx);
  } catch (error) {
    if (error instanceof DomainError && error.code === "currency_unconfigured") return null;
    throw error;
  }
}

async function optionalStoreCurrency(tx: DrizzleTx): Promise<StoreCurrency | null> {
  return (await optionalStoreProfile(tx))?.currency ?? null;
}

async function syncEmptyCartCurrency(tx: DrizzleTx, cartId: string, currency: string) {
  const cart = await lockCartRow(tx, cartId);
  if (!cart || cart.currency === currency) return;
  const [line] = await tx
    .select({ id: cartItems.id })
    .from(cartItems)
    .where(eq(cartItems.cartId, cartId))
    .limit(1);
  if (line) return;
  await tx
    .update(carts)
    .set({
      currency,
      revision: sql`${carts.revision} + 1`,
      updatedAt: new Date(),
    })
    .where(eq(carts.id, cartId));
}

function guestCartCondition(guestSessionId: string) {
  return and(isNull(carts.userId), eq(carts.guestSessionId, guestSessionId));
}

export class CartService {
  /** A display read or stale line edit must never bootstrap a different cart. */
  async findGuestCartId(guestSessionId: string): Promise<string | null> {
    const [existing] = await db
      .select({ id: carts.id })
      .from(carts)
      .where(guestCartCondition(guestSessionId))
      .orderBy(carts.id)
      .limit(1);
    return existing?.id ?? null;
  }

  async readGuestCart(guestSessionId: string) {
    const id = await this.findGuestCartId(guestSessionId);
    if (!id) return null;
    return db.transaction(async (tx) => {
      // A still-open tab must not pair today's receipt with yesterday's
      // threshold. Read both under the same profile lock as checkout.
      const profile = await optionalStoreProfile(tx);
      const cart = await this.getCartInTransaction(tx, id, profile?.currency ?? null);
      if (!cart) return null;
      return { ...cart, shippingPolicy: profile?.shippingPolicies[profile.currency] ?? null };
    });
  }

  async getOrCreateGuestCart(guestSessionId: string): Promise<string> {
    return db.transaction(async (tx) => {
      const emptyCurrency = persistedEmptyCartCurrency(await optionalStoreCurrency(tx));
      await lockCartIdentity(tx, { guestSessionId });
      const [existing] = await tx
        .select({ id: carts.id })
        .from(carts)
        .where(guestCartCondition(guestSessionId))
        .orderBy(carts.id)
        .limit(1);
      if (existing) {
        await syncEmptyCartCurrency(tx, existing.id, emptyCurrency);
        return existing.id;
      }

      const [created] = await tx
        .insert(carts)
        .values({ guestSessionId, currency: emptyCurrency })
        .returning({ id: carts.id });
      if (!created) throw new Error("Failed to create guest cart");
      return created.id;
    });
  }

  async getOrCreateUserCart(rawUserId: string): Promise<string> {
    const userId = CartUuidSchema.parse(rawUserId);
    return db.transaction(async (tx) => {
      const emptyCurrency = persistedEmptyCartCurrency(await optionalStoreCurrency(tx));
      await lockCartIdentity(tx, { userId });
      const [existing] = await tx
        .select({ id: carts.id })
        .from(carts)
        .where(eq(carts.userId, userId))
        .orderBy(carts.id)
        .limit(1);
      if (existing) {
        await syncEmptyCartCurrency(tx, existing.id, emptyCurrency);
        return existing.id;
      }

      const [created] = await tx
        .insert(carts)
        .values({ userId, currency: emptyCurrency })
        .returning({ id: carts.id });
      if (!created) throw new Error("Failed to create user cart");
      return created.id;
    });
  }

  /**
   * Read a cart and the current profile under one shared profile lock. A cart
   * from a different currency epoch is rejected, never relabeled or subtotaled.
   */
  async getCart(cartId: string): Promise<CartSummary | null> {
    return db.transaction(async (tx) => {
      const storeCurrency = await optionalStoreCurrency(tx);
      await syncEmptyCartCurrency(tx, cartId, persistedEmptyCartCurrency(storeCurrency));
      const cart = await loadCart(tx, cartId);
      return cart ? summarizeCart(cart, storeCurrency) : null;
    });
  }

  /** Read and lock a cart inside an order/cart transaction that already holds the profile lock. */
  async getCartInTransaction(tx: DrizzleTx, cartId: string, currency: StoreCurrency | null) {
    if (!(await lockCartRow(tx, cartId))) return null;
    const cart = await loadCart(tx, cartId);
    return cart ? summarizeCart(cart, currency) : null;
  }

  private async lockActiveVariants(tx: DrizzleTx, ids: string[], currency: StoreCurrency | null) {
    if (!ids.length) return;
    const variants = await tx
      .select({
        id: productVariants.id,
        active: productVariants.isActive,
        sku: productVariants.sku,
        currency: productVariants.currency,
      })
      .from(productVariants)
      .where(inArray(productVariants.id, ids))
      .orderBy(productVariants.id)
      .for("share");
    if (variants.length !== ids.length) throw new DomainError("not_found", "Variant not found");
    for (const variant of variants) {
      if (!variant.active) throw new InactiveVariantError(variant.id, variant.sku);
      if (variant.currency !== currency) throw currencyMismatch("Variant currency changed.");
    }
  }

  private async requireCompatibleVariant(
    tx: DrizzleTx,
    variantId: string,
    storeCurrency: StoreCurrency,
  ): Promise<{ productId: string; productType: string }> {
    const [variant] = await tx
      .select({
        productId: productVariants.productId,
        currency: productVariants.currency,
        isActive: productVariants.isActive,
      })
      .from(productVariants)
      .where(eq(productVariants.id, variantId))
      .for("share")
      .limit(1);
    if (!variant || !variant.isActive) throw new DomainError("not_found", "Variant not found");
    const variantCurrency = StoreCurrencySchema.safeParse(variant.currency);
    if (!variantCurrency.success || variantCurrency.data !== storeCurrency) {
      throw currencyMismatch("Variant currency does not match the configured store currency.");
    }
    const [product] = await tx
      .select({ productType: products.productType })
      .from(products)
      .where(eq(products.id, variant.productId))
      .limit(1);
    if (!product) throw new DomainError("not_found", "Product not found");
    return { productId: variant.productId, productType: product.productType };
  }

  private async lockProvisionalBookingForCartAdd(
    tx: DrizzleTx,
    params: { bookingNumber: string; userId: string; variantId: string },
  ) {
    const [booking] = await tx
      .select()
      .from(bookings)
      .where(eq(bookings.bookingNumber, params.bookingNumber))
      .for("update")
      .limit(1);
    if (!booking || booking.userId !== params.userId) {
      throw new DomainError("not_found", "Booking reservation not found.");
    }
    if (
      booking.status !== "pending" ||
      booking.variantId !== params.variantId ||
      booking.cartItemId !== null ||
      booking.orderId !== null ||
      booking.orderItemId !== null ||
      booking.createdAt.getTime() < Date.now() - BOOKING_PROVISIONAL_HOLD_TTL_MS
    ) {
      throw new DomainError(
        "booking_conflict",
        "The provisional booking reservation is no longer valid.",
      );
    }
    return booking;
  }

  private async addItemInTransaction(
    tx: DrizzleTx,
    cartId: string,
    input: ParsedAddToCartInput,
    storeCurrency: StoreCurrency,
    variant: { productId: string; productType: string },
    provisionalBooking?: typeof bookings.$inferSelect,
  ) {
    const productId = variant.productId;
    if (variant.productType === "booking" && !provisionalBooking) {
      throw new DomainError(
        "booking_conflict",
        "Select and reserve a booking slot before adding it to the cart.",
      );
    }
    if (provisionalBooking && (variant.productType !== "booking" || input.quantity !== 1)) {
      throw new DomainError(
        "booking_conflict",
        "A booking reservation must match one booking line.",
      );
    }
    const currentCart = await loadCart(tx, cartId);
    if (!currentCart) throw new DomainError("not_found", "Cart not found");
    // Existing lines must be wholly valid before any update or insert occurs.
    validateCartCurrency(currentCart, storeCurrency);

    const definitions = await catalogService.loadOptionDefinitions(productId, tx);
    const selectedOptions = normalizeSelections(definitions, input.selectedOptions);

    // Stock is checked against all customization lines for this variant,
    // while the cart-row lock serializes simultaneous mutations of this cart.
    const [stock] = await inventoryService.lockStockRows([input.variantId], tx, "share");
    const available = stock?.availableStock ?? 0;
    const variantLines = currentCart.items.filter((item) => item.variantId === input.variantId);
    const variantTotal = variantLines.reduce((sum, line) => sum + line.quantity, 0);
    const targetQuantity = variantTotal + input.quantity;
    if (targetQuantity > available) {
      throw new InsufficientStockError(input.variantId, targetQuantity, available);
    }

    const inputKey = stableSelectionsKey(selectedOptions);
    const existingItem = variantLines.find(
      (line) => stableSelectionsKey(line.selectedOptions ?? {}) === inputKey,
    );
    let cartItemId: string;
    if (existingItem && !provisionalBooking) {
      cartItemId = existingItem.id;
      await tx
        .update(cartItems)
        .set({ quantity: existingItem.quantity + input.quantity, updatedAt: new Date() })
        .where(eq(cartItems.id, existingItem.id));
    } else {
      const [createdItem] = await tx
        .insert(cartItems)
        .values({
          cartId,
          variantId: input.variantId,
          quantity: input.quantity,
          selectedOptions,
        })
        .returning({ id: cartItems.id });
      if (!createdItem) throw new Error("Failed to save cart item");
      cartItemId = createdItem.id;

      if (provisionalBooking) {
        // Waiting for a concurrent editor may have exhausted this slot's TTL.
        if (provisionalBooking.createdAt.getTime() < Date.now() - BOOKING_PROVISIONAL_HOLD_TTL_MS) {
          throw new DomainError("booking_conflict", "The reservation expired before attachment.");
        }
        const [linkedBooking] = await tx
          .update(bookings)
          .set({ cartItemId: createdItem.id, updatedAt: new Date() })
          .where(
            and(
              eq(bookings.id, provisionalBooking.id),
              eq(bookings.status, "pending"),
              isNull(bookings.cartItemId),
            ),
          )
          .returning({ id: bookings.id });
        if (!linkedBooking) {
          throw new DomainError(
            "booking_conflict",
            "The provisional booking could not be linked to the cart.",
          );
        }
      }
    }

    await tx
      .update(carts)
      .set({
        currency: storeCurrency,
        revision: sql`${carts.revision} + 1`,
        updatedAt: new Date(),
      })
      .where(eq(carts.id, cartId));

    const cart = await this.getCartInTransaction(tx, cartId, storeCurrency);
    if (!cart) throw new DomainError("not_found", "Cart not found");
    return { cart, cartItemId };
  }

  /**
   * All add paths take the same order as checkout: profile, identity (if
   * creating), existing cart, owned provisional hold, variant. A new cart is
   * private until commit and is not inserted until the price check passes.
   */
  private async addToCart(
    target: CartIdentity | { cartId: string },
    rawInput: AddToCartInput,
    rawReservation?: BookingCartReservation,
  ) {
    const input = AddToCartSchema.parse(rawInput);
    const reservation = rawReservation && {
      bookingNumber: rawReservation.bookingNumber,
      userId: CartUuidSchema.parse(rawReservation.userId),
    };
    try {
      return await db.transaction(async (tx) => {
        const currency = await optionalStoreCurrency(tx);
        let cartRow: typeof carts.$inferSelect | undefined;
        if ("cartId" in target) {
          cartRow = (await lockCartRow(tx, target.cartId)) ?? undefined;
          if (!cartRow) throw new DomainError("not_found", "Cart not found");
        } else {
          await lockCartIdentity(tx, target);
          [cartRow] = await tx
            .select()
            .from(carts)
            .where(
              target.userId
                ? eq(carts.userId, target.userId)
                : guestCartCondition(target.guestSessionId!),
            )
            .orderBy(carts.id)
            .for("update")
            .limit(1);
        }
        if (reservation && cartRow?.userId && cartRow.userId !== reservation.userId) {
          throw new DomainError("not_found", "Cart not found");
        }
        // Validate the exact reference *before* retirement/stock can reject
        // attachment. Ownership failures and already linked holds never qualify.
        const hold = reservation
          ? await this.lockProvisionalBookingForCartAdd(tx, {
              ...reservation,
              variantId: input.variantId,
            })
          : undefined;
        try {
          if (!currency) throw new DomainError("currency_unconfigured", "Store currency required.");
          const variant = await this.requireCompatibleVariant(tx, input.variantId, currency);
          if (!cartRow && !("cartId" in target)) {
            [cartRow] = await tx
              .insert(carts)
              .values({ ...target, currency })
              .returning();
          }
          if (!cartRow) throw new Error("Failed to create cart");
          const added = await this.addItemInTransaction(
            tx,
            cartRow.id,
            input,
            currency,
            variant,
            hold,
          );
          return { cartId: cartRow.id, ...added };
        } catch (error) {
          if (hold) throw new ProvisionalBookingCartAddFailure(hold.id, hold.bookingNumber, error);
          throw error;
        }
      });
    } catch (error) {
      // Only a tagged callback failure proves rollback. A lost COMMIT reply
      // never enters compensation. Re-lock and compare the very same hold in
      // a separate transaction; a racing attachment or expiry wins safely.
      if (error instanceof ProvisionalBookingCartAddFailure && reservation) {
        error.holdReleased = await compensateProvisionalBookingCartAddFailure({
          ...reservation,
          bookingId: error.bookingId,
          variantId: input.variantId,
        }).then(
          () => true,
          () => false,
        );
      }
      throw error;
    }
  }

  async addItemWithResult(
    cartId: string,
    rawInput: AddToCartInput,
    bookingReservation?: BookingCartReservation,
  ): Promise<{ cart: CartSummary; cartItemId: string }> {
    const { cart, cartItemId } = await this.addToCart({ cartId }, rawInput, bookingReservation);
    return { cart, cartItemId };
  }

  async addItem(
    cartId: string,
    rawInput: AddToCartInput,
    bookingReservation?: BookingCartReservation,
  ): Promise<CartSummary> {
    const result = await this.addItemWithResult(cartId, rawInput, bookingReservation);
    return result.cart;
  }

  async addItemForGuestSession(
    guestSessionId: string,
    rawInput: AddToCartInput,
    bookingContext?: GuestSessionBookingContext,
  ): Promise<{ cartId: string; cart: CartSummary; cartItemId: string }> {
    if (!guestSessionId) throw new Error("A guest session id is required to create a cart.");
    if (
      bookingContext &&
      CartUuidSchema.parse(bookingContext.bookingReservation.userId) !==
        CartUuidSchema.parse(bookingContext.authenticatedUserId)
    ) {
      throw new DomainError("forbidden", "Booking reservations require their authenticated owner.");
    }
    return this.addToCart({ guestSessionId }, rawInput, bookingContext?.bookingReservation);
  }

  async addItemForUser(
    userId: string,
    rawInput: AddToCartInput,
    bookingReservation?: BookingCartReservation,
  ): Promise<{ cartId: string; cart: CartSummary; cartItemId: string }> {
    const id = CartUuidSchema.parse(userId);
    if (bookingReservation && CartUuidSchema.parse(bookingReservation.userId) !== id) {
      throw new DomainError("forbidden", "Booking reservations require their authenticated owner.");
    }
    return this.addToCart({ userId: id }, rawInput, bookingReservation);
  }

  async updateItemQuantity(
    cartId: string,
    itemId: string,
    quantity: number,
    fallback?: CartLineFallback,
  ) {
    if (quantity <= 0) return this.removeItem(cartId, itemId, fallback);

    return db.transaction(async (tx) => {
      const { currency: storeCurrency } = await lockStoreCurrencyForCheckout(tx);
      if (!(await lockCartRow(tx, cartId))) return null;
      const cart = await loadCart(tx, cartId);
      if (!cart) return null;
      validateCartCurrency(cart, storeCurrency);

      const item = findCartLine(cart, itemId, fallback);
      if (!item) return null;
      if (item.variant.product.productType === "booking" && (!item.booking || quantity !== 1)) {
        throw new DomainError(
          "booking_conflict",
          "A booking cart line must retain one valid slot hold.",
        );
      }

      if (quantity > item.quantity) {
        await this.lockActiveVariants(tx, [item.variantId], storeCurrency);
      }
      const [stock] = await inventoryService.lockStockRows([item.variantId], tx, "share");
      const available = stock?.availableStock ?? 0;
      const variantQuantity = cart.items
        .filter((row) => row.variantId === item.variantId)
        .reduce((sum, row) => sum + row.quantity, 0);
      const requestedTotal = variantQuantity - item.quantity + quantity;
      if (requestedTotal > available) {
        throw new InsufficientStockError(item.variantId, requestedTotal, available);
      }

      await tx
        .update(cartItems)
        .set({ quantity, updatedAt: new Date() })
        .where(and(eq(cartItems.id, item.id), eq(cartItems.cartId, cartId)));
      await tx
        .update(carts)
        .set({ revision: sql`${carts.revision} + 1`, updatedAt: new Date() })
        .where(eq(carts.id, cartId));
      return this.getCartInTransaction(tx, cartId, storeCurrency);
    });
  }

  async removeItem(cartId: string, itemId: string, fallback?: CartLineFallback) {
    return db.transaction(async (tx) => {
      const storeCurrency = await optionalStoreCurrency(tx);
      if (!(await lockCartRow(tx, cartId))) return null;
      const cart = await loadCart(tx, cartId);
      if (!cart) return null;
      // A line can only be removed through this normal path after the remaining
      // cart has been validated; clearCart is the explicit recovery path for a
      // legacy/mixed cart that cannot safely be totaled.
      validateCartCurrency(cart, storeCurrency);
      const item = findCartLine(cart, itemId, fallback);
      if (!item) return null;
      await tx
        .delete(cartItems)
        .where(and(eq(cartItems.id, item.id), eq(cartItems.cartId, cartId)));
      const [remaining] = await tx
        .select({ id: cartItems.id })
        .from(cartItems)
        .where(eq(cartItems.cartId, cartId))
        .limit(1);
      await tx
        .update(carts)
        .set({
          currency: remaining ? cart.currency : persistedEmptyCartCurrency(storeCurrency),
          revision: sql`${carts.revision} + 1`,
          updatedAt: new Date(),
        })
        .where(eq(carts.id, cartId));
      return this.getCartInTransaction(tx, cartId, storeCurrency);
    });
  }

  /** Explicitly clears even an incompatible legacy cart so the buyer can recover. */
  async clearCart(cartId: string) {
    await db.transaction(async (tx) => {
      const emptyCurrency = persistedEmptyCartCurrency(await optionalStoreCurrency(tx));
      if (!(await lockCartRow(tx, cartId))) return;
      await this.clearCartInTransaction(tx, cartId, emptyCurrency);
    });
  }

  /** Only look up orders referenced by this cart, by primary key. An
   * increased or decreased quantity does not change the claimed UUID. */
  async hasUnconsumedCheckoutLines(
    items: ReadonlyArray<{ checkoutOrderId?: string | null }>,
    database: CartDatabase = db,
  ) {
    const ids = [
      ...new Set(items.flatMap((line) => (line.checkoutOrderId ? [line.checkoutOrderId] : []))),
    ];
    if (!ids.length) return false;
    const [active] = await database
      .select({ id: orders.id })
      .from(orders)
      .where(and(inArray(orders.id, ids), ne(orders.status, "cancelled")))
      .limit(1);
    return Boolean(active);
  }

  /** New orders already hold the profile/cart locks. A matching pre-0034
   * replay can adopt its original UUIDs, never replacements or a newer
   * order's claim. The caller has checked both the attempt key and buyer. */
  async claimCheckoutLines(
    cartId: string,
    snapshot: ReadonlyArray<{ id: string }>,
    orderId: string,
    tx?: DrizzleTx,
  ): Promise<void> {
    if (!tx) {
      return db.transaction(async (recovery) => {
        const currency = await optionalStoreCurrency(recovery);
        const cart = await this.getCartInTransaction(recovery, cartId, currency);
        if (!cart) return;
        const original = new Set(snapshot.map((item) => item.id));
        const others = cart.items.filter(
          (item) => original.has(item.id) && item.checkoutOrderId !== orderId,
        );
        if (await this.hasUnconsumedCheckoutLines(others, recovery)) {
          throw new DomainError("checkout_reconciliation_required", "Conflicting checkout claim.");
        }
        if (others.length) await this.claimCheckoutLines(cartId, others, orderId, recovery);
      });
    }
    await tx
      .update(cartItems)
      .set({ checkoutOrderId: orderId })
      .where(
        and(
          eq(cartItems.cartId, cartId),
          inArray(
            cartItems.id,
            snapshot.map((item) => item.id),
          ),
        ),
      );
  }

  /**
   * Consume at most the purchased units, only from this cart's original UUIDs.
   * An increment is a new line: keeping the old UUID could consume it again
   * on cleanup replay, or resume the old order for an identical quantity.
   */
  async clearCheckoutSnapshot(
    cartId: string,
    snapshot: ReadonlyArray<{ id: string; quantity: number }>,
    orderId?: string,
    existingTx?: DrizzleTx,
  ) {
    if (snapshot.length === 0) return;
    const consume = async (tx: DrizzleTx) => {
      const storeCurrency = await optionalStoreCurrency(tx);
      const cartRow = await lockCartRow(tx, cartId);
      if (!cartRow) return;

      const purchased = new Map(snapshot.map(({ id, quantity }) => [id.toLowerCase(), quantity]));
      // DELETE ... RETURNING gives us exactly the rows this transaction won.
      // A replacement or a previously consumed line cannot match. Bookings
      // are distinct quantity-one lines; their order links survive deletion.
      const removed = await tx
        .delete(cartItems)
        .where(
          and(
            eq(cartItems.cartId, cartId),
            inArray(cartItems.id, [...purchased.keys()]),
            // A legacy/internal unclaimed cleanup cannot remove a live claim.
            orderId ? eq(cartItems.checkoutOrderId, orderId) : isNull(cartItems.checkoutOrderId),
          ),
        )
        .returning();
      if (!removed.length) return;

      const remainders = removed.flatMap(
        ({ id, variantId, quantity, selectedOptions, createdAt }) => {
          const bought = purchased.get(id);
          if (bought === undefined || !Number.isSafeInteger(bought) || bought <= 0) {
            throw new DomainError("cart_changed", "Invalid checkout snapshot quantity.");
          }
          return quantity > bought
            ? [{ cartId, variantId, quantity: quantity - bought, selectedOptions, createdAt }]
            : [];
        },
      );
      if (remainders.length) {
        await tx.insert(cartItems).values(remainders);
        return;
      }

      const [remaining] = await tx
        .select({ id: cartItems.id })
        .from(cartItems)
        .where(eq(cartItems.cartId, cartId))
        .limit(1);
      await tx
        .update(carts)
        .set({
          currency: remaining ? cartRow.currency : persistedEmptyCartCurrency(storeCurrency),
          revision: sql`${carts.revision} + 1`,
          updatedAt: new Date(),
        })
        .where(eq(carts.id, cartId));
    };
    await (existingTx ? consume(existingTx) : db.transaction(consume));
  }

  /** Clear the cart in the caller's transaction without opening a nested transaction. */
  async clearCartInTransaction(tx: DrizzleTx, cartId: string, currency: string) {
    if (!(await lockCartRow(tx, cartId))) return;
    await tx.delete(cartItems).where(eq(cartItems.cartId, cartId));
    await tx
      .update(carts)
      .set({
        currency,
        revision: sql`${carts.revision} + 1`,
        updatedAt: new Date(),
      })
      .where(eq(carts.id, cartId));
  }

  /**
   * Merges guest and authenticated carts atomically. A currency mismatch aborts
   * the transaction before either source cart is changed or deleted.
   */
  async mergeGuestCart(guestSessionId: string, rawUserId: string) {
    const userId = CartUuidSchema.parse(rawUserId);
    return db.transaction(async (tx) => {
      const storeCurrency = await optionalStoreCurrency(tx);
      const emptyCurrency = persistedEmptyCartCurrency(storeCurrency);

      // Merge must coordinate with first-cart creation for both identities. Lock
      // both keys in a stable order so concurrent merges cannot deadlock.
      const identityKeys = [
        cartIdentityLockKey({ guestSessionId }),
        cartIdentityLockKey({ userId }),
      ].sort();
      for (const identityKey of identityKeys) await lockCartIdentityKey(tx, identityKey);

      const [guestCartRow] = await tx
        .select()
        .from(carts)
        .where(guestCartCondition(guestSessionId))
        .orderBy(carts.id)
        .limit(1);
      if (!guestCartRow) {
        const [existingUserCart] = await tx
          .select({ id: carts.id })
          .from(carts)
          .where(eq(carts.userId, userId))
          .orderBy(carts.id)
          .limit(1);
        if (existingUserCart) {
          await syncEmptyCartCurrency(tx, existingUserCart.id, emptyCurrency);
          return existingUserCart.id;
        }
        const [createdUserCart] = await tx
          .insert(carts)
          .values({ userId, currency: emptyCurrency })
          .returning({ id: carts.id });
        if (!createdUserCart) throw new Error("Failed to create user cart");
        return createdUserCart.id;
      }

      const [userCartRow] = await tx
        .select()
        .from(carts)
        .where(eq(carts.userId, userId))
        .orderBy(carts.id)
        .limit(1);
      let userCartId = userCartRow?.id;
      if (!userCartId) {
        const [created] = await tx
          .insert(carts)
          .values({ userId, currency: emptyCurrency })
          .returning({ id: carts.id });
        if (!created) throw new Error("Failed to create user cart");
        userCartId = created.id;
      }

      const orderedIds = [guestCartRow.id, userCartId].sort();
      for (const id of orderedIds) await lockCartRow(tx, id);

      const guestCart = await loadCart(tx, guestCartRow.id);
      const userCart = await loadCart(tx, userCartId);
      if (!guestCart || !userCart) throw new DomainError("not_found", "Cart not found");
      validateCartCurrency(guestCart, storeCurrency);
      validateCartCurrency(userCart, storeCurrency);
      // A merge can replace a guest line with a new account UUID. Do not
      // strand a live checkout's claim on the deleted source cart.
      if (await this.hasUnconsumedCheckoutLines(guestCart.items, tx)) {
        throw new DomainError(
          "checkout_reconciliation_required",
          "Cannot move an active checkout.",
        );
      }

      // Lock existing holds before variants, never one booking/variant pair at
      // a time. Check both sides before transferring any line or deleting the source.
      const bookingIds = guestCart.items.flatMap((line) => (line.booking ? [line.booking.id] : []));
      const lockedHolds = bookingIds.length
        ? await tx
            .select()
            .from(bookings)
            .where(inArray(bookings.id, bookingIds))
            .orderBy(bookings.id)
            .for("update")
        : [];
      const byBooking = new Map(lockedHolds.map((hold) => [hold.id, hold]));
      const variants = [
        ...new Set([...guestCart.items, ...userCart.items].map((line) => line.variantId)),
      ];
      await this.lockActiveVariants(tx, variants, storeCurrency);
      const stockRows = await inventoryService.lockStockRows(variants, tx, "share");
      const availableById = new Map(stockRows.map((row) => [row.variantId, row.availableStock]));

      const userLines = [...userCart.items];
      const variantTotals = new Map<string, number>();
      for (const line of userLines) {
        variantTotals.set(line.variantId, (variantTotals.get(line.variantId) ?? 0) + line.quantity);
      }

      for (const guestItem of guestCart.items) {
        const available = availableById.get(guestItem.variantId) ?? 0;
        const currentTotal = variantTotals.get(guestItem.variantId) ?? 0;
        if (guestItem.variant.product.productType === "booking") {
          const bookingId = guestItem.booking?.id;
          const booking = bookingId ? byBooking.get(bookingId) : undefined;
          if (
            !booking ||
            booking.cartItemId !== guestItem.id ||
            booking.variantId !== guestItem.variantId ||
            booking.userId !== userId ||
            booking.status !== "pending" ||
            booking.orderId !== guestItem.booking?.orderId ||
            booking.createdAt.getTime() < Date.now() - BOOKING_PROVISIONAL_HOLD_TTL_MS
          ) {
            throw new DomainError(
              "booking_conflict",
              "A booking cart line has no valid owned slot hold.",
            );
          }
          if (booking.orderId) {
            const [priorOrder] = await tx
              .select({ status: orders.status })
              .from(orders)
              .where(eq(orders.id, booking.orderId))
              .limit(1);
            if (priorOrder?.status !== "cancelled") {
              throw new DomainError(
                "booking_conflict",
                "An active booking order cannot be moved between carts.",
              );
            }
          }
          if (guestItem.quantity !== 1) {
            throw new DomainError("booking_conflict", "Booking cart lines must have quantity one.");
          }
          if (currentTotal + 1 > available) {
            throw new InsufficientStockError(guestItem.variantId, currentTotal + 1, available);
          }
          await tx
            .update(cartItems)
            .set({ cartId: userCartId, updatedAt: new Date() })
            .where(and(eq(cartItems.id, guestItem.id), eq(cartItems.cartId, guestCart.id)));
          userLines.push(guestItem);
          variantTotals.set(guestItem.variantId, currentTotal + 1);
          continue;
        }

        const addQuantity = Math.max(
          0,
          Math.min(available, currentTotal + guestItem.quantity) - currentTotal,
        );
        if (addQuantity === 0) continue;

        const guestKey = stableSelectionsKey(guestItem.selectedOptions ?? {});
        const existingUserItem = userLines.find(
          (line) =>
            line.variantId === guestItem.variantId &&
            stableSelectionsKey(line.selectedOptions ?? {}) === guestKey,
        );

        if (existingUserItem) {
          existingUserItem.quantity += addQuantity;
          await tx
            .update(cartItems)
            .set({ quantity: existingUserItem.quantity, updatedAt: new Date() })
            .where(eq(cartItems.id, existingUserItem.id));
        } else {
          const [inserted] = await tx
            .insert(cartItems)
            .values({
              cartId: userCartId,
              variantId: guestItem.variantId,
              quantity: addQuantity,
              selectedOptions: guestItem.selectedOptions ?? {},
            })
            .returning({ id: cartItems.id });
          if (inserted) {
            const insertedLine = {
              id: inserted.id,
              variantId: guestItem.variantId,
              quantity: addQuantity,
              selectedOptions: guestItem.selectedOptions ?? {},
            };
            userLines.push(insertedLine as (typeof userLines)[number]);
          }
        }
        variantTotals.set(guestItem.variantId, currentTotal + addQuantity);
      }

      const mergedCurrency = emptyCurrency;
      await tx
        .update(carts)
        .set({
          currency: mergedCurrency,
          revision: sql`${carts.revision} + 1`,
          updatedAt: new Date(),
        })
        .where(eq(carts.id, userCartId));
      await tx.delete(carts).where(eq(carts.id, guestCart.id));
      return userCartId;
    });
  }
}

export const cartService = new CartService();
