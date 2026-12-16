import { DomainError } from "@/infrastructure/errors/domain-error";
import { randomBytes, randomUUID } from "node:crypto";
import { and, desc, eq, isNull, or, sql } from "drizzle-orm";
import { db, DrizzleTx } from "../../infrastructure/db/client";
import {
  orders,
  bookings,
  orderItems,
  orderAddresses,
  payments,
  users,
} from "../../infrastructure/db/schema";
import { cartService } from "../cart/service";
import { inventoryService } from "../inventory/service";
import { calculateOrderTotals } from "../pricing/calculator";
import { shippingForSubtotal } from "@/config/policy";
import {
  configuredShippingPolicy,
  lockStoreCurrencyForCheckout,
} from "@/modules/store-currency/service";
import type { CurrencyCode } from "../pricing/types";
import { BOOKING_PROVISIONAL_HOLD_TTL_MS } from "@/modules/booking/constants";
import { cancelPendingBookingHoldsForOrder } from "@/modules/booking/service";
import {
  PROVIDER_TIMEOUT_MS,
  providerSupportsCurrency,
  type PaymentProviderName,
} from "@/modules/payments/types";
import { canAccessOrder, type AuthorizableOrder } from "./authorization";
import { CheckoutInput, CheckoutInputSchema, OrderStatus } from "./types";

const POSTGRES_INTEGER_MAX = 2_147_483_647;
type CheckoutCartSnapshot = ReadonlyArray<{ id: string; quantity: number }>;

function matchesCheckoutCartSnapshot(
  actual: Array<{ id: string; quantity: number }>,
  expected: CheckoutCartSnapshot,
): boolean {
  if (actual.length !== expected.length) return false;
  const expectedById = new Map(expected.map((line) => [line.id, line.quantity]));
  return (
    expectedById.size === expected.length &&
    actual.every((line) => expectedById.get(line.id) === line.quantity)
  );
}

function assertPostgresMoney(value: number, field: string): void {
  if (!Number.isSafeInteger(value) || value < 0 || value > POSTGRES_INTEGER_MAX) {
    throw new DomainError("money_out_of_range", `${field} does not fit a PostgreSQL integer.`);
  }
}

/** The web cart can outlive a login or be used through the guest API.
 * A cart key identifies an attempt, not permission to replay another buyer's
 * order. There is no staff override for issuing a checkout or a guest proof. */
export function assertCheckoutBuyer(
  order: AuthorizableOrder,
  buyer: Pick<CheckoutInput, "userId" | "guestEmail">,
) {
  const matches = order.userId
    ? order.userId === buyer.userId?.toLowerCase()
    : !buyer.userId && canAccessOrder(order, null, { email: buyer.guestEmail }).allowed;
  if (!matches) throw new DomainError("cart_changed", "Checkout buyer changed.");
}

export class OrderService {
  /**
   * Generates a human-friendly unique order number (e.g. ORD-TIMESTAMP-RANDOM).
   *
   * ISS-181 / ACCOUNT-AUDIT U-C02: the suffix used to be four characters from
   * `Math.random()`, and the timestamp is predictable to the second, so the
   * whole number was enumerable — which mattered because the storefront order
   * page had no authorization at all. It has one now, and this removes the
   * second half of that pair rather than relying on the first.
   *
   * `randomBytes` rather than `Math.random()` because the latter is not
   * cryptographic and its sequence is recoverable from a few outputs.
   *
   * Existing numbers stay valid: lookup is by exact value, so nothing needs
   * migrating.
   */
  private generateOrderNumber(): string {
    const timestamp = Date.now().toString(36).toUpperCase();
    const randomSuffix = randomBytes(5).toString("hex").toUpperCase().slice(0, 8);
    return `ORD-${timestamp}-${randomSuffix}`;
  }

  /**
   * Atomically executes checkout with concurrency-safe inventory holds,
   * price verification, address recording, and item point-in-time snapshots.
   */
  async checkout(rawInput: CheckoutInput, expectedCartSnapshot?: CheckoutCartSnapshot) {
    const input = CheckoutInputSchema.parse(rawInput);

    if (!input.userId && !input.guestEmail) {
      throw new Error("Checkout requires either an authenticated userId or a guestEmail.");
    }

    // Fast replay also works after the cart is empty. A miss does not grant
    // permission to insert: a competing checkout may not have committed yet.
    const [existingOrder] = await db
      .select()
      .from(orders)
      .where(eq(orders.idempotencyKey, input.idempotencyKey))
      .limit(1);

    if (existingOrder) {
      assertCheckoutBuyer(existingOrder, input);
      const existing = await this.getOrderById(existingOrder.id);
      if (!existing) throw new Error("Existing idempotent order could not be loaded.");
      return existing;
    }

    // 2. Execute atomic checkout while holding the store-currency profile lock.
    // The profile lock is acquired before the cart row lock, matching every cart
    // mutation and owner currency update. It remains held through order and
    // inventory writes, so a currency change cannot split the checkout snapshot.
    return db.transaction(async (tx) => {
      const currencyProfile = await lockStoreCurrencyForCheckout(tx);
      // The selected provider is checked against the currency protected by
      // this transaction, not the earlier storefront read. Reject before cart
      // mutation, inventory reservation, or order insertion.
      if (
        input.paymentProvider &&
        !providerSupportsCurrency(input.paymentProvider, currencyProfile.currency)
      ) {
        throw new DomainError(
          "provider_currency_unsupported",
          `${input.paymentProvider} does not support ${currencyProfile.currency}.`,
        );
      }
      const cart = await cartService.getCartInTransaction(
        tx,
        input.cartId,
        currencyProfile.currency,
      );
      // A separate statement *after* the cart lock sees the winner's commit
      // at READ COMMITTED, even if the lock wait began before the insert.
      // Do this before examining stock, bookings or a now-empty cart.
      const [winner] = await tx
        .select()
        .from(orders)
        .where(eq(orders.idempotencyKey, input.idempotencyKey))
        .limit(1);
      if (winner) {
        assertCheckoutBuyer(winner, input);
        return winner;
      }
      if (
        expectedCartSnapshot &&
        (!cart ||
          (cart.userId && cart.userId !== input.userId?.toLowerCase()) ||
          !matchesCheckoutCartSnapshot(cart.items, expectedCartSnapshot))
      ) {
        throw new DomainError(
          "cart_changed",
          "The cart changed while checkout was being prepared. Review it and try again.",
        );
      }
      if (!cart || cart.items.length === 0) {
        throw new DomainError("not_found", "Cart is empty or not found.");
      }
      // The cart row serializes this check with both order insertion and
      // consumption. A different snapshot must not reserve the same UUIDs
      // while HTTP is in flight, or after a lost reply / cleanup rollback.
      if (await cartService.hasUnconsumedCheckoutLines(cart.items, tx)) {
        throw new DomainError("checkout_reconciliation_required", "Unconsumed checkout lines.");
      }
      const shippingPolicy = configuredShippingPolicy(currencyProfile, currencyProfile.currency);
      if (!shippingPolicy) {
        throw new DomainError(
          "shipping_unconfigured",
          `Shipping policy is not configured for ${currencyProfile.currency}.`,
        );
      }

      const bookingHolds = new Map<string, string>();
      for (const item of cart.items) {
        if (item.productType !== "booking") {
          if (item.bookingId) {
            throw new DomainError(
              "booking_conflict",
              "A booking hold is linked to a non-booking cart line.",
            );
          }
          continue;
        }
        if (!item.bookingId || item.quantity !== 1 || !input.userId) {
          throw new DomainError(
            "booking_conflict",
            "A payable booking line requires one valid, customer-owned slot hold.",
          );
        }
        const [booking] = await tx
          .select()
          .from(bookings)
          .where(eq(bookings.id, item.bookingId))
          .for("update")
          .limit(1);
        if (
          !booking ||
          booking.cartItemId !== item.id ||
          booking.variantId !== item.variantId ||
          booking.userId !== input.userId ||
          booking.status !== "pending" ||
          booking.createdAt.getTime() < Date.now() - BOOKING_PROVISIONAL_HOLD_TTL_MS
        ) {
          throw new DomainError(
            "booking_conflict",
            "The booking slot hold expired or is no longer available.",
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
              "The booking is already attached to an active order.",
            );
          }
        }
        bookingHolds.set(item.id, booking.id);
      }

      // ISS-163: an account that is being anonymized must not create new
      // commerce. The share lock coordinates with the deletion executor's user
      // update, so a checkout that starts after deactivation fails instead of
      // writing a fresh order for a deleted subject.
      if (input.userId) {
        const [buyer] = await tx
          .select({ isActive: users.isActive })
          .from(users)
          .where(eq(users.id, input.userId))
          .limit(1)
          .for("share");
        if (!buyer?.isActive) {
          throw new DomainError("forbidden", "Account is inactive");
        }
      }

      // Validate every persisted money field before any inventory reservation.
      // PostgreSQL `integer` is signed 32-bit; a JS-safe value can still fail
      // at the database boundary and leave an avoidable checkout error.
      assertPostgresMoney(cart.subtotalInCents, "Cart subtotal");
      const shippingInCents = shippingForSubtotal(cart.subtotalInCents, shippingPolicy);
      assertPostgresMoney(shippingInCents, "Shipping amount");
      for (const item of cart.items) {
        assertPostgresMoney(item.unitPriceInCents + item.optionsDeltaInCents, "Line unit price");
        assertPostgresMoney(item.totalPriceInCents, "Line total");
      }
      const totals = calculateOrderTotals({
        items: cart.items.map((i) => ({
          unitPriceInCents: i.unitPriceInCents + i.optionsDeltaInCents,
          quantity: i.quantity,
        })),
        shippingInCents,
        taxRateBps: input.taxRateBps,
        currency: currencyProfile.currency as CurrencyCode,
      });
      assertPostgresMoney(totals.subtotalInCents, "Order subtotal");
      assertPostgresMoney(totals.taxInCents, "Order tax");
      assertPostgresMoney(totals.shippingInCents, "Order shipping");
      assertPostgresMoney(totals.totalInCents, "Order total");

      // Only a valid, persistable order reaches inventory reservation.
      await inventoryService.reserveStock(
        cart.items.map((i) => ({ variantId: i.variantId, quantity: i.quantity })),
        tx,
      );

      // 3c. Create order record
      const orderNumber = this.generateOrderNumber();
      const [order] = await tx
        .insert(orders)
        .values({
          orderNumber,
          userId: input.userId,
          guestEmail: input.guestEmail,
          status: "pending_payment",
          currency: totals.currency,
          paymentProvider: input.paymentProvider ?? null,
          subtotalInCents: totals.subtotalInCents,
          taxInCents: totals.taxInCents,
          shippingInCents: totals.shippingInCents,
          totalInCents: totals.totalInCents,
          idempotencyKey: input.idempotencyKey,
          ...input.consent,
        })
        .returning();

      if (!order) throw new Error("Failed to create order record");

      // 3d. Snapshot order line items immutably (including resolved
      // customization selections — ISS-115 options_snapshot)
      for (const item of cart.items) {
        const [orderItem] = await tx
          .insert(orderItems)
          .values({
            orderId: order.id,
            variantId: item.variantId,
            productTitle: item.productTitle,
            variantName: item.variantName,
            sku: item.sku,
            unitPriceInCents: item.unitPriceInCents + item.optionsDeltaInCents,
            quantity: item.quantity,
            totalPriceInCents: item.totalPriceInCents,
            optionsSnapshot: item.selectedOptions,
          })
          .returning({ id: orderItems.id });
        if (!orderItem) throw new Error("Failed to create order item");

        const bookingId = bookingHolds.get(item.id);
        if (bookingId) {
          const [linkedBooking] = await tx
            .update(bookings)
            .set({ orderId: order.id, orderItemId: orderItem.id, updatedAt: new Date() })
            .where(
              and(
                eq(bookings.id, bookingId),
                eq(bookings.cartItemId, item.id),
                eq(bookings.status, "pending"),
              ),
            )
            .returning({ id: bookings.id });
          if (!linkedBooking) {
            throw new DomainError("booking_conflict", "The booking hold changed during checkout.");
          }
        }
      }

      // 3e. Snapshot shipping and billing addresses
      await tx.insert(orderAddresses).values([
        {
          orderId: order.id,
          type: "shipping",
          fullName: input.shippingAddress.fullName,
          line1: input.shippingAddress.line1,
          line2: input.shippingAddress.line2,
          city: input.shippingAddress.city,
          state: input.shippingAddress.state,
          postalCode: input.shippingAddress.postalCode,
          country: input.shippingAddress.country,
        },
        {
          orderId: order.id,
          type: "billing",
          fullName: input.billingAddress.fullName,
          line1: input.billingAddress.line1,
          line2: input.billingAddress.line2,
          city: input.billingAddress.city,
          state: input.billingAddress.state,
          postalCode: input.billingAddress.postalCode,
          country: input.billingAddress.country,
        },
      ]);

      // 3f. Clear shopping cart unless the caller defers it. Checkout defers
      // clearing so a definitive payment failure keeps the cart retryable.
      if (input.clearCart) {
        await cartService.clearCartInTransaction(tx, input.cartId, currencyProfile.currency);
      } else if (expectedCartSnapshot) {
        // The line claim commits with the order and stock, not with the
        // shorter-lived dispatch lease or the remote provider response.
        await cartService.claimCheckoutLines(cart.id, expectedCartSnapshot, order.id, tx);
      }

      return order;
    });
  }

  /** Serialize dispatch across workers *without* holding a transaction or
   * a pooled connection over HTTP. An abandoned claim can be replaced after
   * twice the provider timeout. It never changes the provider idempotency key.
   * A late holder cannot cancel, persist, or release its successor's work. */
  async claimCheckoutDispatch(orderId: string): Promise<string | null> {
    const id = randomUUID();
    const [claimed] = await db
      .update(orders)
      .set({
        metadata: sql`jsonb_set(${orders.metadata}, '{checkoutDispatch}', jsonb_build_object(
          'id', ${id}::text, 'expiresAt', clock_timestamp() + ${2 * PROVIDER_TIMEOUT_MS}::int * interval '1 millisecond'
        ))`,
      })
      .where(
        and(
          eq(orders.id, orderId),
          eq(orders.status, "pending_payment"),
          sql`coalesce((${orders.metadata} #>> '{checkoutDispatch,expiresAt}')::timestamptz, '-infinity') <= clock_timestamp()`,
        ),
      )
      .returning({ id: orders.id });
    return claimed ? id : null;
  }

  async releaseCheckoutDispatch(orderId: string, id: string) {
    await db
      .update(orders)
      .set({ metadata: sql`${orders.metadata} - 'checkoutDispatch'` })
      .where(
        and(eq(orders.id, orderId), sql`${orders.metadata} #>> '{checkoutDispatch,id}' = ${id}`),
      );
  }

  /** Atomically bind a pending order before any remote provider request. */
  async bindPaymentProvider(
    orderId: string,
    preferredProvider: PaymentProviderName,
  ): Promise<PaymentProviderName> {
    return db.transaction(async (tx) => {
      const [order] = await tx
        .select({
          id: orders.id,
          status: orders.status,
          currency: orders.currency,
          totalInCents: orders.totalInCents,
          paymentProvider: orders.paymentProvider,
        })
        .from(orders)
        .where(eq(orders.id, orderId))
        .for("update")
        .limit(1);
      if (!order) throw new DomainError("not_found", "Order not found for provider binding.");

      // Orders created by the previous release may already have a payment row
      // but no provider binding. Preserve that ownership on retry. Multiple
      // same-provider rows can be historical Stripe aliases; mismatched money
      // snapshots or providers require explicit reconciliation.
      const existingPayments = await tx
        .select({
          provider: payments.provider,
          amountInCents: payments.amountInCents,
          currency: payments.currency,
        })
        .from(payments)
        .where(eq(payments.orderId, orderId))
        .for("update");
      let historicalProvider: PaymentProviderName | null = null;
      for (const payment of existingPayments) {
        if (
          (payment.provider !== "stripe" && payment.provider !== "conekta") ||
          payment.amountInCents !== order.totalInCents ||
          payment.currency.trim().toUpperCase() !== order.currency.trim().toUpperCase() ||
          (historicalProvider !== null && historicalProvider !== payment.provider)
        ) {
          throw new DomainError(
            "payment_snapshot_conflict",
            "Existing payment rows disagree with the order snapshot or provider binding.",
          );
        }
        historicalProvider = payment.provider;
      }

      const storedProvider = order.paymentProvider as PaymentProviderName | null;
      if (storedProvider && historicalProvider && storedProvider !== historicalProvider) {
        throw new DomainError(
          "payment_snapshot_conflict",
          "The bound provider disagrees with the order's existing payment rows.",
        );
      }
      const provider = storedProvider ?? historicalProvider ?? preferredProvider;

      if (!providerSupportsCurrency(provider, order.currency)) {
        throw new DomainError(
          "provider_currency_unsupported",
          `${provider} does not support the order currency ${order.currency}.`,
        );
      }

      // Settled legacy orders need no new provider session. Pending orders bind
      // exactly once under this row lock; competing provider preferences cannot
      // open sessions for the same order.
      if (order.status !== "pending_payment") return provider;
      if (storedProvider === provider) return provider;

      const [bound] = await tx
        .update(orders)
        .set({ paymentProvider: provider, updatedAt: new Date() })
        .where(and(eq(orders.id, orderId), isNull(orders.paymentProvider)))
        .returning({ paymentProvider: orders.paymentProvider });
      const result = (bound?.paymentProvider ?? provider) as PaymentProviderName;
      if (result !== provider) {
        throw new DomainError(
          "payment_snapshot_conflict",
          "The order was concurrently bound to a different provider.",
        );
      }
      return result;
    });
  }

  async getOrderById(orderId: string) {
    const order = await db.query.orders.findFirst({
      where: (o, { eq }) => eq(o.id, orderId),
      with: {
        items: true,
        addresses: true,
        payments: true,
      },
    });

    return order ?? null;
  }

  /**
   * Finds the newest order for one checkout attempt family: the original cart
   * key or any `key_r_<cancelledOrderId>` retry derived from it.
   */
  async getLatestOrderByIdempotencyPrefix(prefix: string) {
    const retryPrefix = `${prefix}_r_`;
    const [order] = await db
      .select()
      .from(orders)
      .where(
        or(
          eq(orders.idempotencyKey, prefix),
          sql`left(${orders.idempotencyKey}, ${retryPrefix.length}) = ${retryPrefix}`,
        ),
      )
      .orderBy(desc(orders.createdAt))
      .limit(1);

    return order ?? null;
  }

  /**
   * Cancels only a `pending_payment` order and releases everything it holds in
   * a single transaction: reserved stock **and** the pending booking holds
   * linked to it (#296 AC-03).
   *
   * A webhook may have settled the order between the provider failure and this
   * call; the conditional status update then matches nothing, so nothing is
   * cancelled, released or un-booked. Lock order is `order → cart → booking`,
   * matching the payment recovery sweep; the expiry sweep and checkout take
   * `cart → booking`, and no path in this repository takes an order lock while
   * holding a cart or booking lock (checkout inserts a new order instead), so
   * the two sequences cannot deadlock.
   */
  async cancelPendingOrderAndReleaseStock(
    orderId: string,
    dispatchId?: string,
  ): Promise<boolean>;
  async cancelPendingOrderAndReleaseStock(
    orderId: string,
    existingTx: DrizzleTx,
  ): Promise<boolean>;
  async cancelPendingOrderAndReleaseStock(
    orderId: string,
    dispatchIdOrTx?: string | DrizzleTx,
  ): Promise<boolean> {
    // Two landed callers: checkout scopes the cancellation to its dispatch
    // claim (string), the recovery sweep passes its own order-locked
    // transaction (DrizzleTx) so the decision and release commit together.
    const dispatchId = typeof dispatchIdOrTx === "string" ? dispatchIdOrTx : undefined;
    const existingTx = typeof dispatchIdOrTx === "string" ? undefined : dispatchIdOrTx;
    const cancelPendingOrder = async (tx: DrizzleTx): Promise<boolean> => {
      const [cancelled] = await tx
        .update(orders)
        .set({ status: "cancelled", updatedAt: new Date() })
        .where(
          and(
            eq(orders.id, orderId),
            eq(orders.status, "pending_payment"),
            dispatchId === undefined
              ? undefined
              : sql`${orders.metadata} #>> '{checkoutDispatch,id}' = ${dispatchId}`,
          ),
        )
        .returning({ id: orders.id });

      if (!cancelled) return false;

      const items = await tx
        .select({ variantId: orderItems.variantId, quantity: orderItems.quantity })
        .from(orderItems)
        .where(eq(orderItems.orderId, orderId));

      await inventoryService.releaseReservation(
        items
          .filter((item): item is typeof item & { variantId: string } => Boolean(item.variantId))
          .map((item) => ({ variantId: item.variantId, quantity: item.quantity })),
        tx,
      );

      await cancelPendingBookingHoldsForOrder(orderId, tx);

      return true;
    };

    // The recovery sweep and checkout compensation already hold the order row
    // lock; reusing their transaction keeps the decision and its release atomic.
    return existingTx ? cancelPendingOrder(existingTx) : db.transaction(cancelPendingOrder);
  }

  async getOrderByNumber(orderNumber: string) {
    const order = await db.query.orders.findFirst({
      where: (o, { eq }) => eq(o.orderNumber, orderNumber),
      with: {
        items: true,
        addresses: true,
        payments: true,
      },
    });

    return order ?? null;
  }

  async listUserOrders(userId: string) {
    return db.query.orders.findMany({
      where: (o, { eq }) => eq(o.userId, userId),
      with: {
        items: true,
      },
      orderBy: (o, { desc }) => [desc(o.createdAt)],
    });
  }

  async updateOrderStatus(orderId: string, status: OrderStatus, tx?: DrizzleTx) {
    const client = tx ?? db;
    const [updated] = await client
      .update(orders)
      .set({ status, updatedAt: new Date() })
      .where(eq(orders.id, orderId))
      .returning();

    return updated ?? null;
  }
}

export const orderService = new OrderService();
