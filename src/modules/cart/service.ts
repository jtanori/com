import { DomainError } from "@/infrastructure/errors/domain-error";
import { and, eq, sql } from "drizzle-orm";
import { db, type Database, type DrizzleTx } from "../../infrastructure/db/client";
import { cartItems, carts, productVariants } from "../../infrastructure/db/schema";
import { lockStoreCurrencyForCheckout } from "@/modules/store-currency/service";
import { StoreCurrencySchema, type StoreCurrency } from "@/modules/store-currency/types";
import { inventoryService } from "../inventory/service";
import { InsufficientStockError } from "../inventory/types";
import { catalogService } from "../catalog/service";
import {
  computeOptionsDeltaInCents,
  normalizeSelections,
  resolveSelections,
  stableSelectionsKey,
} from "../catalog/customizations";
import type { OptionDefinition, ProductOptionType } from "../catalog/types";
import { AddToCartInput, AddToCartSchema, CartSummary, ParsedAddToCartInput } from "./types";

type CartDatabase = Database | DrizzleTx;

async function loadCart(database: CartDatabase, cartId: string) {
  return database.query.carts.findFirst({
    where: (cart, { eq }) => eq(cart.id, cartId),
    with: {
      items: {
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
}

type LoadedCart = NonNullable<Awaited<ReturnType<typeof loadCart>>>;

function currencyMismatch(message: string): DomainError {
  return new DomainError("currency_mismatch", message);
}

function summarizeCart(cart: LoadedCart, storeCurrency: StoreCurrency | null): CartSummary {
  // An empty cart has no money to total. Showing the configured store currency
  // is safe, but a legacy cart label is never used to infer currency.
  if (cart.items.length === 0) {
    return {
      id: cart.id,
      userId: cart.userId,
      guestSessionId: cart.guestSessionId,
      items: [],
      itemCount: 0,
      subtotalInCents: 0,
      currency: storeCurrency,
    };
  }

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
      quantity: item.quantity,
      productTitle: item.variant.product.title,
      variantName: item.variant.name,
      sku: item.variant.sku,
      unitPriceInCents,
      totalPriceInCents,
      selectedOptions,
      optionsDeltaInCents,
      currency: storeCurrency,
      availableStock,
    };
  });

  return {
    id: cart.id,
    userId: cart.userId,
    guestSessionId: cart.guestSessionId,
    items,
    itemCount,
    subtotalInCents,
    currency: storeCurrency,
  };
}

async function lockCartRow(tx: DrizzleTx, cartId: string) {
  const [cart] = await tx.select().from(carts).where(eq(carts.id, cartId)).for("update").limit(1);
  return cart ?? null;
}

export class CartService {
  async getOrCreateGuestCart(guestSessionId: string): Promise<string> {
    const [existing] = await db
      .select()
      .from(carts)
      .where(eq(carts.guestSessionId, guestSessionId))
      .limit(1);

    if (existing) return existing.id;

    const [created] = await db.insert(carts).values({ guestSessionId, currency: null }).returning();
    if (!created) throw new Error("Failed to create guest cart");
    return created.id;
  }

  async getOrCreateUserCart(userId: string): Promise<string> {
    const [existing] = await db.select().from(carts).where(eq(carts.userId, userId)).limit(1);
    if (existing) return existing.id;

    const [created] = await db.insert(carts).values({ userId, currency: null }).returning();
    if (!created) throw new Error("Failed to create user cart");
    return created.id;
  }

  /**
   * Read a cart and the current profile under one shared profile lock. A cart
   * from a different currency epoch is rejected, never relabeled or subtotaled.
   */
  async getCart(cartId: string): Promise<CartSummary | null> {
    return db.transaction(async (tx) => {
      let storeCurrency: StoreCurrency | null = null;
      try {
        storeCurrency = (await lockStoreCurrencyForCheckout(tx)).currency;
      } catch (error) {
        if (!(error instanceof DomainError) || error.code !== "currency_unconfigured") throw error;
      }

      const cart = await loadCart(tx, cartId);
      return cart ? summarizeCart(cart, storeCurrency) : null;
    });
  }

  /** Read and lock a cart inside an order/cart transaction that already holds the profile lock. */
  async getCartInTransaction(tx: DrizzleTx, cartId: string, currency: StoreCurrency) {
    if (!(await lockCartRow(tx, cartId))) return null;
    const cart = await loadCart(tx, cartId);
    return cart ? summarizeCart(cart, currency) : null;
  }

  private async requireCompatibleVariant(
    tx: DrizzleTx,
    variantId: string,
    storeCurrency: StoreCurrency,
  ): Promise<string> {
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
    return variant.productId;
  }

  private async addItemInTransaction(
    tx: DrizzleTx,
    cartId: string,
    input: ParsedAddToCartInput,
    storeCurrency: StoreCurrency,
    knownProductId?: string,
  ) {
    const cartRow = await lockCartRow(tx, cartId);
    if (!cartRow) throw new DomainError("not_found", "Cart not found");

    const productId =
      knownProductId ?? (await this.requireCompatibleVariant(tx, input.variantId, storeCurrency));
    const currentCart = await loadCart(tx, cartId);
    if (!currentCart) throw new DomainError("not_found", "Cart not found");
    // Existing lines must be wholly valid before any update or insert occurs.
    summarizeCart(currentCart, storeCurrency);

    const definitions = await catalogService.loadOptionDefinitions(productId, tx);
    const selectedOptions = normalizeSelections(definitions, input.selectedOptions);

    // Stock is checked against all customization lines for this variant,
    // while the cart-row lock serializes simultaneous mutations of this cart.
    const stock = await inventoryService.getStock(input.variantId, tx);
    const available = stock?.availableStock ?? 0;
    const variantLines = currentCart.items.filter((item) => item.variantId === input.variantId);
    const variantTotal = variantLines.reduce((sum, line) => sum + line.quantity, 0);
    const targetQuantity = variantTotal + input.quantity;
    if (targetQuantity > available) {
      throw new InsufficientStockError(input.variantId, targetQuantity, available);
    }

    await tx
      .update(carts)
      .set({ currency: storeCurrency, updatedAt: new Date() })
      .where(eq(carts.id, cartId));

    const inputKey = stableSelectionsKey(selectedOptions);
    const existingItem = variantLines.find(
      (line) => stableSelectionsKey(line.selectedOptions ?? {}) === inputKey,
    );
    if (existingItem) {
      await tx
        .update(cartItems)
        .set({ quantity: existingItem.quantity + input.quantity, updatedAt: new Date() })
        .where(eq(cartItems.id, existingItem.id));
    } else {
      await tx.insert(cartItems).values({
        cartId,
        variantId: input.variantId,
        quantity: input.quantity,
        selectedOptions,
      });
    }

    const cart = await this.getCartInTransaction(tx, cartId, storeCurrency);
    if (!cart) throw new DomainError("not_found", "Cart not found");
    return cart;
  }

  async addItem(cartId: string, rawInput: AddToCartInput) {
    const input = AddToCartSchema.parse(rawInput);

    return db.transaction(async (tx) => {
      const { currency: storeCurrency } = await lockStoreCurrencyForCheckout(tx);
      return this.addItemInTransaction(tx, cartId, input, storeCurrency);
    });
  }

  private async addItemForIdentity(
    identity: { userId?: string; guestSessionId?: string },
    rawInput: AddToCartInput,
  ): Promise<{ cartId: string; cart: CartSummary }> {
    const input = AddToCartSchema.parse(rawInput);
    if (!identity.userId && !identity.guestSessionId) {
      throw new Error("A user id or guest session id is required to create a cart.");
    }

    return db.transaction(async (tx) => {
      const { currency: storeCurrency } = await lockStoreCurrencyForCheckout(tx);
      const identityKey = identity.userId
        ? `cart:user:${identity.userId}`
        : `cart:guest:${identity.guestSessionId}`;
      // The schema intentionally permits legacy duplicate carts, so serialize
      // only the first-cart creation path by identity before looking for one.
      await tx.execute(sql`select pg_advisory_xact_lock(hashtextextended(${identityKey}, 0))`);
      // Check the priced variant before creating a cart row. The same lock is
      // held through the item write, so a concurrent currency change cannot
      // turn this preflight into a successful mismatched cart mutation.
      const productId = await this.requireCompatibleVariant(tx, input.variantId, storeCurrency);
      const [existingCart] = await tx
        .select()
        .from(carts)
        .where(
          identity.userId
            ? eq(carts.userId, identity.userId)
            : eq(carts.guestSessionId, identity.guestSessionId!),
        )
        .for("update")
        .limit(1);
      const cartRow =
        existingCart ??
        (
          await tx
            .insert(carts)
            .values({ ...identity, currency: storeCurrency })
            .returning()
        )[0];
      if (!cartRow) throw new Error("Failed to create cart");

      const cart = await this.addItemInTransaction(tx, cartRow.id, input, storeCurrency, productId);
      return { cartId: cartRow.id, cart };
    });
  }

  async addItemForGuestSession(
    guestSessionId: string,
    rawInput: AddToCartInput,
  ): Promise<{ cartId: string; cart: CartSummary }> {
    return this.addItemForIdentity({ guestSessionId }, rawInput);
  }

  async addItemForUser(
    userId: string,
    rawInput: AddToCartInput,
  ): Promise<{ cartId: string; cart: CartSummary }> {
    return this.addItemForIdentity({ userId }, rawInput);
  }

  async updateItemQuantity(cartId: string, itemId: string, quantity: number) {
    if (quantity <= 0) return this.removeItem(cartId, itemId);

    return db.transaction(async (tx) => {
      const { currency: storeCurrency } = await lockStoreCurrencyForCheckout(tx);
      if (!(await lockCartRow(tx, cartId))) return null;
      const cart = await loadCart(tx, cartId);
      if (!cart) return null;
      summarizeCart(cart, storeCurrency);

      const item = cart.items.find((row) => row.id === itemId);
      if (!item) return null;

      const stock = await inventoryService.getStock(item.variantId, tx);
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
        .where(and(eq(cartItems.id, itemId), eq(cartItems.cartId, cartId)));
      return this.getCartInTransaction(tx, cartId, storeCurrency);
    });
  }

  async removeItem(cartId: string, itemId: string) {
    return db.transaction(async (tx) => {
      const { currency: storeCurrency } = await lockStoreCurrencyForCheckout(tx);
      if (!(await lockCartRow(tx, cartId))) return null;
      const cart = await loadCart(tx, cartId);
      if (!cart) return null;
      // A line can only be removed through this normal path after the remaining
      // cart has been validated; clearCart is the explicit recovery path for a
      // legacy/mixed cart that cannot safely be totaled.
      summarizeCart(cart, storeCurrency);
      await tx.delete(cartItems).where(and(eq(cartItems.id, itemId), eq(cartItems.cartId, cartId)));
      const [remaining] = await tx
        .select({ id: cartItems.id })
        .from(cartItems)
        .where(eq(cartItems.cartId, cartId))
        .limit(1);
      if (!remaining) {
        await tx
          .update(carts)
          .set({ currency: null, updatedAt: new Date() })
          .where(eq(carts.id, cartId));
        return this.getCartInTransaction(tx, cartId, storeCurrency);
      }
      return this.getCartInTransaction(tx, cartId, storeCurrency);
    });
  }

  /** Explicitly clears even an incompatible legacy cart so the buyer can recover. */
  async clearCart(cartId: string) {
    await db.transaction((tx) => this.clearCartInTransaction(tx, cartId));
  }

  /** Clear the cart in the caller's transaction without opening a nested transaction. */
  async clearCartInTransaction(tx: DrizzleTx, cartId: string) {
    if (!(await lockCartRow(tx, cartId))) return;
    await tx.delete(cartItems).where(eq(cartItems.cartId, cartId));
    await tx
      .update(carts)
      .set({ currency: null, updatedAt: new Date() })
      .where(eq(carts.id, cartId));
  }

  /**
   * Merges guest and authenticated carts atomically. A currency mismatch aborts
   * the transaction before either source cart is changed or deleted.
   */
  async mergeGuestCart(guestSessionId: string, userId: string) {
    return db.transaction(async (tx) => {
      let storeCurrency: StoreCurrency | null = null;
      try {
        storeCurrency = (await lockStoreCurrencyForCheckout(tx)).currency;
      } catch (error) {
        if (!(error instanceof DomainError) || error.code !== "currency_unconfigured") throw error;
      }

      const [guestCartRow] = await tx
        .select()
        .from(carts)
        .where(eq(carts.guestSessionId, guestSessionId))
        .limit(1);
      if (!guestCartRow) {
        const [existingUserCart] = await tx
          .select({ id: carts.id })
          .from(carts)
          .where(eq(carts.userId, userId))
          .limit(1);
        if (existingUserCart) return existingUserCart.id;
        const [createdUserCart] = await tx
          .insert(carts)
          .values({ userId, currency: null })
          .returning({ id: carts.id });
        if (!createdUserCart) throw new Error("Failed to create user cart");
        return createdUserCart.id;
      }

      const [userCartRow] = await tx.select().from(carts).where(eq(carts.userId, userId)).limit(1);
      let userCartId = userCartRow?.id;
      if (!userCartId) {
        const [created] = await tx
          .insert(carts)
          .values({ userId, currency: null })
          .returning({ id: carts.id });
        if (!created) throw new Error("Failed to create user cart");
        userCartId = created.id;
      }

      const orderedIds = [guestCartRow.id, userCartId].sort();
      for (const id of orderedIds) await lockCartRow(tx, id);

      const guestCart = await loadCart(tx, guestCartRow.id);
      const userCart = await loadCart(tx, userCartId);
      if (!guestCart || !userCart) throw new DomainError("not_found", "Cart not found");
      summarizeCart(guestCart, storeCurrency);
      summarizeCart(userCart, storeCurrency);

      if (
        guestCart.items.length > 0 &&
        userCart.items.length > 0 &&
        guestCart.currency !== userCart.currency
      ) {
        throw currencyMismatch(
          "Guest and authenticated carts use different currencies and were not merged.",
        );
      }

      const userLines = [...userCart.items];
      const variantTotals = new Map<string, number>();
      for (const line of userLines) {
        variantTotals.set(line.variantId, (variantTotals.get(line.variantId) ?? 0) + line.quantity);
      }

      for (const guestItem of guestCart.items) {
        const stock = await inventoryService.getStock(guestItem.variantId, tx);
        const available = stock?.availableStock ?? 0;
        const currentTotal = variantTotals.get(guestItem.variantId) ?? 0;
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

      const mergedCurrency = userLines.length > 0 ? storeCurrency : null;
      await tx
        .update(carts)
        .set({ currency: mergedCurrency, updatedAt: new Date() })
        .where(eq(carts.id, userCartId));
      await tx.delete(carts).where(eq(carts.id, guestCart.id));
      return userCartId;
    });
  }
}

export const cartService = new CartService();
