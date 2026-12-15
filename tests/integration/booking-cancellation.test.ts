import { randomUUID } from "node:crypto";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { and, eq, inArray } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import {
  availabilityExceptions,
  bookingConfigs,
  bookings,
  cartItems,
  carts,
  collaboratorAvailability,
  collaboratorProfiles,
  inventoryLevels,
  legalSettings,
  orderItems,
  orders,
  payments,
  products,
  productVariants,
  storeCurrencySettings,
  users,
} from "@/infrastructure/db/schema";
import { testCategoryId } from "./helpers/catalog-fixtures";
import { seedLegalDefaults } from "@/modules/compliance/seed";
import { cancelBooking, reserveSlotForCheckout } from "@/modules/booking/service";
import { cartService } from "@/modules/cart/service";
import { orderService } from "@/modules/orders/service";
import { paymentService } from "@/modules/payments/service";
import { StripeAdapter } from "@/modules/payments/stripe";
import { inventoryService } from "@/modules/inventory/service";
import { processExpiredPendingBookings } from "@/modules/booking/jobs";

/**
 * #292 / BOOK-CANCEL AC-01…AC-05 — booking cancellation coordinated with the
 * linked cart line and the payment state of its order.
 *
 * Real PostgreSQL and the real services. Provider evidence is a signed Stripe
 * fixture (no live charge, no provider network call).
 */
const WEBHOOK_SECRET = "whsec_booking_cancel_fixture";
const address = {
  fullName: "Booking Cancel Fixture",
  line1: "1 Slot Street",
  city: "Test",
  state: "Sonora",
  postalCode: "83550",
  country: "US",
};

let originalProfile: typeof storeCurrencySettings.$inferSelect;
let originalLegal: typeof legalSettings.$inferSelect;
let collaboratorId: string;
let customerId: string;
let variantId: string;
let productId: string;
const cartIds: string[] = [];
const orderIds: string[] = [];

beforeAll(async () => {
  vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_booking_cancel_fixture");
  vi.stubEnv("STRIPE_WEBHOOK_SECRET", WEBHOOK_SECRET);
  [originalProfile] = (await db.select().from(storeCurrencySettings)) as [typeof originalProfile];
  await db
    .update(storeCurrencySettings)
    .set({
      currency: "USD",
      currencyLockedAt: null,
      shippingPolicies: { USD: { freeThresholdInCents: 10000, standardInCents: 500 } },
    })
    .where(eq(storeCurrencySettings.id, 1));
  await seedLegalDefaults(db);
  [originalLegal] = (await db.select().from(legalSettings)) as [typeof originalLegal];
  await db
    .update(legalSettings)
    .set({ complianceMode: "demo", jurisdictionPacks: [] })
    .where(eq(legalSettings.id, 1));

  const [collaborator] = await db
    .insert(users)
    .values({ email: `cancel-collab-${randomUUID()}@example.com`, role: "collaborator" })
    .returning();
  collaboratorId = collaborator!.id;
  await db.insert(collaboratorProfiles).values({
    userId: collaboratorId,
    displayName: "Cancel Specialist",
    isAcceptingBookings: true,
  });
  for (let day = 0; day <= 6; day += 1) {
    await db.insert(collaboratorAvailability).values({
      collaboratorId,
      dayOfWeek: day,
      startMinutes: 540,
      endMinutes: 1020,
    });
  }

  const [customer] = await db
    .insert(users)
    .values({ email: `cancel-cust-${randomUUID()}@example.com`, role: "customer" })
    .returning();
  customerId = customer!.id;

  const [product] = await db
    .insert(products)
    .values({
      slug: `cancel-consult-${randomUUID()}`,
      title: "Cancel Test Consultation",
      productType: "booking",
      categoryId: await testCategoryId(),
    })
    .returning();
  productId = product!.id;
  const [variant] = await db
    .insert(productVariants)
    .values({
      productId,
      sku: `SKU-CANCEL-${randomUUID()}`,
      name: "Session",
      priceInCents: 5000,
      currency: "USD",
      isActive: true,
    })
    .returning();
  variantId = variant!.id;
  await db.insert(bookingConfigs).values({
    variantId,
    durationMinutes: 30,
    bufferMinutes: 0,
    assigneeMode: "any",
  });
  await db.insert(inventoryLevels).values({
    variantId,
    totalStock: 50,
    reservedStock: 0,
    availableStock: 50,
  });
});

afterEach(async () => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.stubEnv("STRIPE_SECRET_KEY", "sk_test_booking_cancel_fixture");
  vi.stubEnv("STRIPE_WEBHOOK_SECRET", WEBHOOK_SECRET);
});

afterAll(async () => {
  for (const orderId of orderIds.splice(0)) {
    await db.delete(payments).where(eq(payments.orderId, orderId));
    await db.delete(orderItems).where(eq(orderItems.orderId, orderId));
    await db.delete(bookings).where(eq(bookings.orderId, orderId));
    await db.delete(orders).where(eq(orders.id, orderId));
  }
  for (const cartId of cartIds.splice(0)) {
    await db.delete(cartItems).where(eq(cartItems.cartId, cartId));
    await db.delete(carts).where(eq(carts.id, cartId));
  }
  await db.delete(bookings).where(eq(bookings.variantId, variantId));
  await db.delete(bookingConfigs).where(eq(bookingConfigs.variantId, variantId));
  await db.delete(inventoryLevels).where(eq(inventoryLevels.variantId, variantId));
  await db.delete(productVariants).where(eq(productVariants.id, variantId));
  await db.delete(products).where(eq(products.id, productId));
  await db
    .delete(collaboratorAvailability)
    .where(eq(collaboratorAvailability.collaboratorId, collaboratorId));
  await db
    .delete(availabilityExceptions)
    .where(eq(availabilityExceptions.collaboratorId, collaboratorId));
  await db.delete(collaboratorProfiles).where(eq(collaboratorProfiles.userId, collaboratorId));
  await db.delete(users).where(inArray(users.id, [collaboratorId, customerId]));
  if (originalProfile)
    await db
      .update(storeCurrencySettings)
      .set(originalProfile)
      .where(eq(storeCurrencySettings.id, 1));
  if (originalLegal)
    await db.update(legalSettings).set(originalLegal).where(eq(legalSettings.id, 1));
  vi.unstubAllEnvs();
});

/** Each fixture takes its own far-future hour so holds never collide. */
let slotOffset = 0;

/** Books a far-future slot (outside the 24h cancellation cutoff) and links it to a cart. */
async function holdWithCartLine() {
  slotOffset += 1;
  const start = new Date(Date.now() + (3 + slotOffset) * 24 * 60 * 60 * 1000);
  start.setUTCHours(14, 0, 0, 0);
  const end = new Date(start.getTime() + 30 * 60 * 1000);

  const booking = await reserveSlotForCheckout({
    variantId,
    customerId,
    scheduledStartAt: start,
    scheduledEndAt: end,
  });

  const session = `cancel-${randomUUID()}`;
  const cartId = await cartService.getOrCreateGuestCart(session);
  cartIds.push(cartId);
  await cartService.addItem(
    cartId,
    { variantId, quantity: 1 },
    {
      bookingNumber: booking.bookingNumber,
      userId: customerId,
    },
  );
  // An unrelated physical line keeps the cart non-empty and proves AC-01's
  // "preserves unrelated lines" clause.
  const [otherProduct] = await db
    .insert(products)
    .values({
      slug: `cancel-other-${randomUUID()}`,
      title: "Unrelated Product",
      productType: "physical",
      categoryId: await testCategoryId(),
    })
    .returning();
  const [otherVariant] = await db
    .insert(productVariants)
    .values({
      productId: otherProduct!.id,
      sku: `SKU-OTHER-${randomUUID()}`,
      name: "Other",
      priceInCents: 1000,
      currency: "USD",
      isActive: true,
    })
    .returning();
  await db.insert(inventoryLevels).values({
    variantId: otherVariant!.id,
    totalStock: 10,
    reservedStock: 0,
    availableStock: 10,
  });
  await cartService.addItem(cartId, { variantId: otherVariant!.id, quantity: 1 });

  const cart = (await cartService.getCart(cartId))!;
  const linked = cart.items.find((item) => item.bookingId === booking.id)!;
  const other = cart.items.find((item) => item.variantId === otherVariant!.id)!;
  return {
    booking,
    cartId,
    cartItemId: linked.id,
    otherItemId: other.id,
    cartRevision: cart.revision,
    otherVariantId: otherVariant!.id,
    otherProductId: otherProduct!.id,
  };
}

async function bookingRow(bookingNumber: string) {
  const [row] = await db
    .select()
    .from(bookings)
    .where(eq(bookings.bookingNumber, bookingNumber))
    .limit(1);
  return row!;
}

async function checkedOutOrder(fixture: Awaited<ReturnType<typeof holdWithCartLine>>) {
  const order = await orderService.checkout({
    cartId: fixture.cartId,
    userId: customerId,
    idempotencyKey: `idem_cancel_${randomUUID()}`,
    paymentProvider: "stripe",
    shippingAddress: address,
    billingAddress: address,
    taxRateBps: 0,
    clearCart: false,
  });
  orderIds.push(order.id);
  return order;
}

function signedSuccess(order: { id: string; totalInCents: number; currency: string }) {
  const rawBody = JSON.stringify({
    id: `evt_cancel_${randomUUID()}`,
    type: "payment_intent.succeeded",
    data: {
      object: {
        id: `pi_cancel_${randomUUID()}`,
        amount_received: order.totalInCents,
        currency: order.currency.toLowerCase(),
        metadata: { orderId: order.id },
      },
    },
  });
  return {
    provider: "stripe" as const,
    rawBody,
    signatureHeader: StripeAdapter.generateSignatureHeader(rawBody, WEBHOOK_SECRET),
    secret: WEBHOOK_SECRET,
  };
}

describe("Integration: booking cancellation coordination (#292)", () => {
  it.each(["compensation", "webhook"] as const)(
    "resolves booking cart custody before stock release, atomically: %s",
    async (path) => {
      const fixture = await holdWithCartLine();
      const order = await checkedOutOrder(fixture);
      const originalRelease = inventoryService.releaseReservation.bind(inventoryService);
      const stockFailure = new Error("stock release interrupted");
      let rejectRelease = true;
      const release = vi
        .spyOn(inventoryService, "releaseReservation")
        .mockImplementation(async (items, tx) => {
          expect(tx).toBeDefined();
          // Observe the same transaction, not a separate connection that cannot
          // see its writes. The helper retains cart/booking locks until commit.
          const [hold] = await tx!
            .select()
            .from(bookings)
            .where(eq(bookings.bookingNumber, fixture.booking.bookingNumber));
          expect(hold!.status).toBe("cancelled");
          expect(
            await tx!.select().from(cartItems).where(eq(cartItems.id, fixture.cartItemId)),
          ).toHaveLength(0);
          if (rejectRelease) throw stockFailure;
          return originalRelease(items, tx);
        });
      const rawBody = JSON.stringify({
        id: `evt_lock_order_${randomUUID()}`,
        type: "checkout.session.expired",
        data: {
          object: {
            id: `cs_lock_order_${randomUUID()}`,
            amount_total: order.totalInCents,
            currency: order.currency.toLowerCase(),
            metadata: { orderId: order.id },
          },
        },
      });
      const cancel = () =>
        path === "compensation"
          ? orderService.cancelPendingOrderAndReleaseStock(order.id)
          : paymentService.processWebhook({
              provider: "stripe",
              rawBody,
              signatureHeader: StripeAdapter.generateSignatureHeader(rawBody, WEBHOOK_SECRET),
              secret: WEBHOOK_SECRET,
            });
      try {
        await expect(cancel()).rejects.toThrow(stockFailure);
        expect((await bookingRow(fixture.booking.bookingNumber)).status).toBe("pending");
        expect(
          await db.select().from(cartItems).where(eq(cartItems.id, fixture.cartItemId)),
        ).toHaveLength(1);
        expect(await db.select().from(orders).where(eq(orders.id, order.id))).toMatchObject([
          { status: "pending_payment" },
        ]);
        rejectRelease = false;
        await cancel();
        expect(release).toHaveBeenCalledTimes(2);
        expect((await bookingRow(fixture.booking.bookingNumber)).status).toBe("cancelled");
      } finally {
        release.mockRestore();
      }
    },
  );

  it("removes only the matching cart line of an unordered hold and keeps its audit record", async () => {
    const fixture = await holdWithCartLine();
    const before = await bookingRow(fixture.booking.bookingNumber);
    expect(before.status).toBe("pending");
    expect(before.cartItemId).toBe(fixture.cartItemId);

    const cancelled = await cancelBooking({
      bookingNumber: fixture.booking.bookingNumber,
      reason: "changed my mind",
      userId: customerId,
      role: "customer",
    });

    expect(cancelled).toMatchObject({
      status: "cancelled",
      cancelledBy: "customer",
      cancelReason: "customer_cancelled_with_cart_line",
    });

    // Only the booking line is gone; the unrelated line and the currency stay.
    const remaining = await db
      .select({ id: cartItems.id, variantId: cartItems.variantId })
      .from(cartItems)
      .where(eq(cartItems.cartId, fixture.cartId));
    expect(remaining.map((line) => line.id)).toEqual([fixture.otherItemId]);

    const [cartRow] = await db.select().from(carts).where(eq(carts.id, fixture.cartId));
    expect(cartRow).toMatchObject({ currency: "USD" });
    expect(cartRow!.revision).toBeGreaterThan(fixture.cartRevision);

    // The booking row survives as the audit record (the FK nulls the link).
    const after = await bookingRow(fixture.booking.bookingNumber);
    expect(after).toMatchObject({ status: "cancelled", cancelledBy: "customer" });
    expect(after.cartItemId).toBeNull();

    // Repeated cancellation is idempotent: same terminal state, no new revision.
    const [revisionBeforeRepeat] = await db
      .select({ revision: carts.revision })
      .from(carts)
      .where(eq(carts.id, fixture.cartId));
    await cancelBooking({
      bookingNumber: fixture.booking.bookingNumber,
      userId: customerId,
      role: "customer",
    });
    const [revisionAfterRepeat] = await db
      .select({ revision: carts.revision })
      .from(carts)
      .where(eq(carts.id, fixture.cartId));
    expect(revisionAfterRepeat!.revision).toBe(revisionBeforeRepeat!.revision);
    expect((await bookingRow(fixture.booking.bookingNumber)).status).toBe("cancelled");
  });

  it("refuses to cancel a hold attached to an order that is still awaiting payment", async () => {
    const fixture = await holdWithCartLine();
    const order = await checkedOutOrder(fixture);

    const linked = db.select().from(bookings).where(eq(bookings.orderId, order.id));
    const linkedBefore = (await linked)[0]!;
    expect(linkedBefore.status).toBe("pending");

    await expect(
      cancelBooking({
        bookingNumber: fixture.booking.bookingNumber,
        userId: customerId,
        role: "customer",
      }),
    ).rejects.toMatchObject({
      code: "booking_payment_pending",
      status: 409,
      publicMessage: expect.stringContaining("awaiting payment"),
    });

    // Nothing changed: hold, cart line, order status and stock reservation.
    const after = await bookingRow(fixture.booking.bookingNumber);
    expect(after).toMatchObject({ status: "pending", orderId: order.id });
    expect(
      await db.select().from(cartItems).where(eq(cartItems.id, fixture.cartItemId)),
    ).toHaveLength(1);
    const [orderRow] = await db.select().from(orders).where(eq(orders.id, order.id));
    expect(orderRow!.status).toBe("pending_payment");
    const [stock] = await db
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, variantId));
    expect(stock!.reservedStock).toBe(1);

    // Cleanup through the product path: release the pending order.
    await orderService.cancelPendingOrderAndReleaseStock(order.id);
  });

  it("allows cancellation once the linked order is no longer payable", async () => {
    const fixture = await holdWithCartLine();
    const order = await checkedOutOrder(fixture);
    await orderService.cancelPendingOrderAndReleaseStock(order.id);

    // The definitive release already resolved the hold (#296 AC-03).
    const released = await bookingRow(fixture.booking.bookingNumber);
    expect(released).toMatchObject({
      status: "cancelled",
      cancelledBy: "system",
      cancelReason: "payment_not_completed",
    });
    expect(
      await db.select().from(cartItems).where(eq(cartItems.id, fixture.cartItemId)),
    ).toHaveLength(0);

    // A subsequent customer cancellation is a harmless no-op, not a resurrection.
    const repeat = await cancelBooking({
      bookingNumber: fixture.booking.bookingNumber,
      userId: customerId,
      role: "customer",
    });
    expect(repeat?.status).toBe("cancelled");
  });

  it("confirms the linked hold on settlement and never leaves a paid order unbooked", async () => {
    const fixture = await holdWithCartLine();
    const order = await checkedOutOrder(fixture);

    const result = await paymentService.processWebhook(signedSuccess(order));
    expect(result.status).toBe("processed");

    const [orderRow] = await db.select().from(orders).where(eq(orders.id, order.id));
    expect(orderRow!.status).toBe("paid");
    const confirmed = await bookingRow(fixture.booking.bookingNumber);
    expect(confirmed).toMatchObject({ status: "confirmed" });
    expect(confirmed.meetingUrl).toBeTruthy();
    expect((orderRow!.metadata as Record<string, unknown>).settlementConflict).toBeUndefined();
  });

  it("flags a paid order whose cancelled sibling could not be confirmed", async () => {
    const fixture = await holdWithCartLine();
    // A second hold on the same cart/order, cancelled before payment landed.
    slotOffset += 1;
    const secondStart = new Date(Date.now() + (3 + slotOffset) * 24 * 60 * 60 * 1000);
    secondStart.setUTCHours(16, 0, 0, 0);
    const secondHold = await reserveSlotForCheckout({
      variantId,
      customerId,
      scheduledStartAt: secondStart,
      scheduledEndAt: new Date(secondStart.getTime() + 30 * 60 * 1000),
    });
    await cartService.addItem(
      fixture.cartId,
      { variantId, quantity: 1 },
      { bookingNumber: secondHold.bookingNumber, userId: customerId },
    );

    const order = await checkedOutOrder(fixture);

    // The second hold is cancelled while the order is still awaiting payment: staff
    // may cancel past the payable-order guard, which is exactly the divergence the
    // settlement check has to surface later.
    const [admin] = await db
      .insert(users)
      .values({ email: `cancel-sibling-admin-${randomUUID()}@example.com`, role: "admin" })
      .returning();
    await cancelBooking({
      bookingNumber: secondHold.bookingNumber,
      userId: admin!.id,
      role: "admin",
    });
    await db.delete(users).where(eq(users.id, admin!.id));

    const result = await paymentService.processWebhook(signedSuccess(order));
    expect(result.status).toBe("processed");

    const [orderRow] = await db.select().from(orders).where(eq(orders.id, order.id));
    expect(orderRow!.status).toBe("paid");
    // The surviving hold confirms...
    expect(await bookingRow(fixture.booking.bookingNumber)).toMatchObject({ status: "confirmed" });
    // ...and the cancelled sibling is *not* masked by its confirmed sibling.
    expect(await bookingRow(secondHold.bookingNumber)).toMatchObject({ status: "cancelled" });
    expect((orderRow!.metadata as Record<string, unknown>).settlementConflict).toMatchObject({
      reason: "paid_without_confirmable_booking",
    });
  });

  it("flags a late success after a definitive release instead of resurrecting the hold", async () => {
    const fixture = await holdWithCartLine();
    const order = await checkedOutOrder(fixture);
    // Definitive no-payment outcome: order cancelled, stock and hold released.
    await orderService.cancelPendingOrderAndReleaseStock(order.id);
    expect((await bookingRow(fixture.booking.bookingNumber)).status).toBe("cancelled");

    const [stockAfterRelease] = await db
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, variantId));

    // Signed evidence arrives afterwards that funds were collected.
    const result = await paymentService.processWebhook(signedSuccess(order));
    expect(result.status).toBe("processed");

    const [orderRow] = await db.select().from(orders).where(eq(orders.id, order.id));
    expect(orderRow!.status).toBe("cancelled");
    const metadata = orderRow!.metadata as Record<string, unknown>;
    expect(metadata.settlementConflict).toMatchObject({ reason: "paid_after_cancellation" });

    // The payment row keeps the money evidence; the hold is not re-confirmed and
    // its slot is not silently re-reserved.
    const [payment] = await db.select().from(payments).where(eq(payments.orderId, order.id));
    expect(payment).toMatchObject({ status: "succeeded" });
    expect((await bookingRow(fixture.booking.bookingNumber)).status).toBe("cancelled");
    const [stockAfterWebhook] = await db
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, variantId));
    expect(stockAfterWebhook!.reservedStock).toBe(stockAfterRelease!.reservedStock);
    expect(stockAfterWebhook!.availableStock).toBe(stockAfterRelease!.availableStock);
  });

  it("releases the hold on a definitive provider failure without waiting for the expiry sweep", async () => {
    const fixture = await holdWithCartLine();
    const order = await checkedOutOrder(fixture);

    const failedBody = JSON.stringify({
      id: `evt_cancel_failed_${randomUUID()}`,
      type: "checkout.session.expired",
      data: {
        object: {
          id: `cs_cancel_${randomUUID()}`,
          amount_total: order.totalInCents,
          currency: order.currency.toLowerCase(),
          metadata: { orderId: order.id },
        },
      },
    });
    const result = await paymentService.processWebhook({
      provider: "stripe",
      rawBody: failedBody,
      signatureHeader: StripeAdapter.generateSignatureHeader(failedBody, WEBHOOK_SECRET),
      secret: WEBHOOK_SECRET,
    });
    expect(result.status).toBe("processed");

    const [orderRow] = await db.select().from(orders).where(eq(orders.id, order.id));
    expect(orderRow!.status).toBe("cancelled");
    const hold = await bookingRow(fixture.booking.bookingNumber);
    expect(hold).toMatchObject({
      status: "cancelled",
      cancelledBy: "system",
      cancelReason: "payment_not_completed",
    });
    expect(
      await db.select().from(cartItems).where(eq(cartItems.id, fixture.cartItemId)),
    ).toHaveLength(0);

    // The expiry sweep is now a no-op for this hold.
    await processExpiredPendingBookings();
    expect((await bookingRow(fixture.booking.bookingNumber)).status).toBe("cancelled");
  });

  it("requires ownership or staff authority, not merely a non-customer role", async () => {
    const fixture = await holdWithCartLine();
    const assignedCollaboratorId = (await bookingRow(fixture.booking.bookingNumber)).collaboratorId;
    const [otherCollaborator] = await db
      .insert(users)
      .values({ email: `cancel-collab-${randomUUID()}@example.com`, role: "collaborator" })
      .returning();

    // A signed-in collaborator who is *not* the assignee must not be able to act on
    // somebody else's hold — the storefront action forwards whatever role the session
    // carries, so "not a customer" is not authority.
    await expect(
      cancelBooking({
        bookingNumber: fixture.booking.bookingNumber,
        userId: otherCollaborator!.id,
        role: "collaborator",
      }),
    ).rejects.toMatchObject({ code: "not_found" });
    expect((await bookingRow(fixture.booking.bookingNumber)).status).toBe("pending");
    expect(
      await db.select().from(cartItems).where(eq(cartItems.id, fixture.cartItemId)),
    ).toHaveLength(1);

    // The assigned collaborator gets past the ownership gate (the refusal is the
    // session-state policy, not `not_found`) and never touches the customer's cart.
    const assigned = assignedCollaboratorId ?? null;
    if (assigned) {
      await expect(
        cancelBooking({
          bookingNumber: fixture.booking.bookingNumber,
          userId: assigned,
          role: "collaborator",
        }),
      ).rejects.toMatchObject({ code: "booking_conflict" });
      expect(
        await db.select().from(cartItems).where(eq(cartItems.id, fixture.cartItemId)),
      ).toHaveLength(1);
    }

    // An admin may cancel and, as staff, may also remove the cart line.
    const second = await holdWithCartLine();
    const [admin] = await db
      .insert(users)
      .values({ email: `cancel-admin-${randomUUID()}@example.com`, role: "admin" })
      .returning();
    const cancelledByAdmin = await cancelBooking({
      bookingNumber: second.booking.bookingNumber,
      userId: admin!.id,
      role: "admin",
    });
    expect(cancelledByAdmin?.status).toBe("cancelled");
    expect(cancelledByAdmin?.cancelledBy).toBe("staff");
    expect(
      await db.select().from(cartItems).where(eq(cartItems.id, second.cartItemId)),
    ).toHaveLength(0);

    // An already-cancelled booking is an idempotent repeat: nothing is re-written
    // (in particular the cart is not touched again) and the customer is not
    // notified a second time.
    const emailSpy = vi.spyOn(await import("@/modules/booking/email"), "sendBookingEmail");
    emailSpy.mockResolvedValue(undefined);
    const repeat = await cancelBooking({
      bookingNumber: second.booking.bookingNumber,
      userId: admin!.id,
      role: "admin",
    });
    expect(repeat?.status).toBe("cancelled");
    expect(repeat?.cancelledBy).toBe("staff");
    expect(emailSpy).not.toHaveBeenCalled();
    emailSpy.mockRestore();

    await db.delete(users).where(inArray(users.id, [otherCollaborator!.id, admin!.id]));
  });

  it("keeps another customer's booking hidden and unchanged", async () => {
    const fixture = await holdWithCartLine();
    const [stranger] = await db
      .insert(users)
      .values({ email: `cancel-stranger-${randomUUID()}@example.com`, role: "customer" })
      .returning();

    await expect(
      cancelBooking({
        bookingNumber: fixture.booking.bookingNumber,
        userId: stranger!.id,
        role: "customer",
      }),
    ).rejects.toMatchObject({ code: "not_found" });

    expect((await bookingRow(fixture.booking.bookingNumber)).status).toBe("pending");
    expect(
      await db
        .select()
        .from(cartItems)
        .where(and(eq(cartItems.id, fixture.cartItemId), eq(cartItems.cartId, fixture.cartId))),
    ).toHaveLength(1);
    await db.delete(users).where(eq(users.id, stranger!.id));
  });
});
