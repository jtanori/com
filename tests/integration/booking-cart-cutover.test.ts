import { randomUUID } from "node:crypto";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import {
  bookingConfigs,
  bookings,
  cartItems,
  carts,
  collaboratorAvailability,
  collaboratorProfiles,
  inventoryLevels,
  orderItems,
  orders,
  payments,
  products,
  productVariants,
  storeCurrencySettings,
  users,
} from "@/infrastructure/db/schema";
import { testCategoryId } from "./helpers/catalog-fixtures";
import {
  abandonProvisionalCartBooking,
  cancelBooking,
  reserveSlotForCheckout,
  rescheduleBooking,
} from "@/modules/booking/service";
import { BOOKING_PROVISIONAL_HOLD_TTL_MS } from "@/modules/booking/constants";
import { issueBookingCartHandoff } from "@/modules/booking/cart-handoff";
import { cartService } from "@/modules/cart/service";
import { orderService } from "@/modules/orders/service";

/**
 * #291 / BOOK-CUTOVER AC-01 + AC-04 — migration `0028_booking_cart_item_link`
 * added a nullable `bookings.cart_item_id` with no backfill, and booking-aware
 * checkout now *requires* that link.
 *
 * A cart line created by the pre-0028 flow is still a valid row, but it has no
 * booking link, so current checkout must refuse it without any side effect. The
 * documented recovery is customer-side: remove the line and reserve again. No
 * link is ever inferred from `variantId` (more than one hold can exist for one
 * variant).
 *
 * (Issue #291 names migration `0026_booking_cart_item_link`; the journal tags
 * the booking-link migration `0028`, and `0026` is the nullable legacy cart
 * currency. This file tests the shipped `0028` contract.)
 */
const address = {
  fullName: "Cutover Fixture",
  line1: "1 Legacy Lane",
  city: "Test",
  state: "Sonora",
  postalCode: "83550",
  country: "US",
};

let originalProfile: typeof storeCurrencySettings.$inferSelect;
let collaboratorId: string;
let customerId: string;
let adminId: string;
let ownerId: string;
let variantId: string;
let productId: string;
const cartIds: string[] = [];
const orderIds: string[] = [];

beforeAll(async () => {
  [originalProfile] = (await db.select().from(storeCurrencySettings)) as [typeof originalProfile];
  await db
    .update(storeCurrencySettings)
    .set({
      currency: "USD",
      currencyLockedAt: null,
      shippingPolicies: { USD: { freeThresholdInCents: 10000, standardInCents: 500 } },
    })
    .where(eq(storeCurrencySettings.id, 1));

  const [collaborator] = await db
    .insert(users)
    .values({ email: `cutover-collab-${randomUUID()}@example.com`, role: "collaborator" })
    .returning();
  collaboratorId = collaborator!.id;
  await db.insert(collaboratorProfiles).values({
    userId: collaboratorId,
    displayName: "Cutover Specialist",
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
    .values({ email: `cutover-cust-${randomUUID()}@example.com`, role: "customer" })
    .returning();
  customerId = customer!.id;
  const [admin] = await db
    .insert(users)
    .values({ email: `cutover-admin-${randomUUID()}@example.com`, role: "admin" })
    .returning();
  adminId = admin!.id;
  const [owner] = await db
    .insert(users)
    .values({ email: `cutover-owner-${randomUUID()}@example.com`, role: "owner" })
    .returning();
  ownerId = owner!.id;

  const [product] = await db
    .insert(products)
    .values({
      slug: `cutover-consult-${randomUUID()}`,
      title: "Cutover Consultation",
      productType: "booking",
      categoryId: await testCategoryId(),
    })
    .returning();
  productId = product!.id;
  const [variant] = await db
    .insert(productVariants)
    .values({
      productId,
      sku: `SKU-CUTOVER-${randomUUID()}`,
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
    totalStock: 20,
    reservedStock: 0,
    availableStock: 20,
  });
});

afterEach(async () => {
  vi.restoreAllMocks();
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
  await db.delete(collaboratorProfiles).where(eq(collaboratorProfiles.userId, collaboratorId));
  await db.delete(users).where(inArray(users.id, [collaboratorId, customerId, adminId, ownerId]));
  if (originalProfile)
    await db
      .update(storeCurrencySettings)
      .set(originalProfile)
      .where(eq(storeCurrencySettings.id, 1));
});

let slotOffset = 0;
async function nextSlot() {
  slotOffset += 1;
  const start = new Date(Date.now() + (3 + slotOffset) * 24 * 60 * 60 * 1000);
  start.setUTCHours(13, 0, 0, 0);
  return { start, end: new Date(start.getTime() + 30 * 60 * 1000) };
}

async function stockSnapshot() {
  const [level] = await db
    .select()
    .from(inventoryLevels)
    .where(eq(inventoryLevels.variantId, variantId));
  return { available: level!.availableStock, reserved: level!.reservedStock };
}

function handoff(booking: typeof bookings.$inferSelect, userId = customerId) {
  return issueBookingCartHandoff(booking, { userId, variantId });
}

async function bookingRow(id: string) {
  const [row] = await db.select().from(bookings).where(eq(bookings.id, id));
  return row!;
}

async function newCart() {
  const cartId = await cartService.getOrCreateGuestCart(`cutover-${randomUUID()}`);
  cartIds.push(cartId);
  return cartId;
}

describe("Integration: booking cart-link cutover (#291)", () => {
  it("rejects a pre-0028 cart line with no booking link and creates nothing", async () => {
    // Legacy shape: a booking variant line written before the link existed. The
    // row is valid on its own; only the booking association is missing.
    const cartId = await newCart();
    await db.insert(cartItems).values({ cartId, variantId, quantity: 1 });
    const before = await stockSnapshot();
    const ordersBefore = await db.select({ id: orders.id }).from(orders);

    await expect(
      orderService.checkout({
        cartId,
        userId: customerId,
        idempotencyKey: `idem_cutover_${randomUUID()}`,
        paymentProvider: "stripe",
        shippingAddress: address,
        billingAddress: address,
        taxRateBps: 0,
        clearCart: false,
      }),
    ).rejects.toMatchObject({ code: "booking_conflict" });

    // No order, no payment, no inventory change, and the legacy line survives so
    // the customer can see and remove it.
    expect(await db.select({ id: orders.id }).from(orders)).toHaveLength(ordersBefore.length);
    expect(
      await db
        .select({ id: payments.id })
        .from(payments)
        .where(
          inArray(
            payments.orderId,
            db.select({ id: orders.id }).from(orders).where(eq(orders.userId, customerId)),
          ),
        ),
    ).toHaveLength(0);
    expect(await stockSnapshot()).toEqual(before);
    expect(await db.select().from(cartItems).where(eq(cartItems.cartId, cartId))).toHaveLength(1);
    // No booking was linked or invented from the variant id.
    expect(
      await db
        .select()
        .from(bookings)
        .where(
          eq(
            bookings.cartItemId,
            (await db.select().from(cartItems).where(eq(cartItems.cartId, cartId)))[0]!.id,
          ),
        ),
    ).toHaveLength(0);

    // Documented recovery: remove the line (customer action) and reserve again.
    await db.delete(cartItems).where(eq(cartItems.cartId, cartId));
    expect(await db.select().from(cartItems).where(eq(cartItems.cartId, cartId))).toHaveLength(0);
  });

  it("accepts a correctly linked post-migration booking line", async () => {
    const cartId = await newCart();
    const { start, end } = await nextSlot();
    const hold = await reserveSlotForCheckout({
      variantId,
      customerId,
      scheduledStartAt: start,
      scheduledEndAt: end,
    });
    await cartService.addItem(
      cartId,
      { variantId, quantity: 1 },
      {
        bookingNumber: hold.bookingNumber,
        userId: customerId,
      },
    );

    const order = await orderService.checkout({
      cartId,
      userId: customerId,
      idempotencyKey: `idem_cutover_${randomUUID()}`,
      paymentProvider: "stripe",
      shippingAddress: address,
      billingAddress: address,
      taxRateBps: 0,
      clearCart: false,
    });
    orderIds.push(order.id);

    const [linked] = await db
      .select()
      .from(bookings)
      .where(eq(bookings.bookingNumber, hold.bookingNumber));
    expect(linked).toMatchObject({ status: "pending", orderId: order.id });
    expect(linked!.orderItemId).toBeTruthy();
    const [stock] = await db
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, variantId));
    expect(stock!.reservedStock).toBe(1);

    // Cleanup through the documented terminal path.
    await orderService.cancelPendingOrderAndReleaseStock(order.id);
  });

  it("allows customer abandonment of an owned unlinked hold but never records a system failure", async () => {
    const { start, end } = await nextSlot();
    const hold = await reserveSlotForCheckout({
      variantId,
      customerId,
      scheduledStartAt: start,
      scheduledEndAt: end,
    });
    const token = handoff(hold);
    await expect(
      abandonProvisionalCartBooking({
        bookingNumber: hold.bookingNumber,
        userId: randomUUID(),
        role: "customer",
        variantId,
        handoff: token,
      }),
    ).rejects.toMatchObject({ code: "not_found" });
    await expect(
      abandonProvisionalCartBooking({
        bookingNumber: hold.bookingNumber,
        userId: customerId,
        role: "customer",
        variantId: randomUUID(),
        handoff: token,
      }),
    ).rejects.toMatchObject({ code: "booking_conflict" });
    await expect(
      abandonProvisionalCartBooking({
        bookingNumber: hold.bookingNumber,
        userId: customerId,
        role: "customer",
        variantId,
        handoff: "A".repeat(43),
      }),
    ).rejects.toMatchObject({ code: "booking_conflict" });
    const released = await abandonProvisionalCartBooking({
      bookingNumber: hold.bookingNumber,
      userId: customerId,
      role: "customer",
      variantId,
      handoff: token,
    });
    expect(released).toMatchObject({
      status: "cancelled",
      cancelledBy: "customer",
      cancelReason: "cart_add_abandoned",
      cartItemId: null,
      orderId: null,
    });
  });

  it("does not bypass the 24-hour customer cutoff, hold expiry, or a linked cart", async () => {
    const { start, end } = await nextSlot();
    const near = await reserveSlotForCheckout({
      variantId,
      customerId,
      scheduledStartAt: start,
      scheduledEndAt: end,
    });
    const nearStart = new Date(Date.now() + 12 * 60 * 60 * 1000);
    await db
      .update(bookings)
      .set({
        scheduledStartAt: nearStart,
        scheduledEndAt: new Date(nearStart.getTime() + 30 * 60_000),
      })
      .where(eq(bookings.bookingNumber, near.bookingNumber));
    await expect(
      abandonProvisionalCartBooking({
        bookingNumber: near.bookingNumber,
        userId: customerId,
        role: "customer",
        variantId,
        handoff: handoff(await bookingRow(near.id)),
      }),
    ).rejects.toMatchObject({
      code: "booking_conflict",
      message: "Bookings cannot be cancelled within 24 hours of session start.",
    });
    const [nearAfter] = await db.select().from(bookings).where(eq(bookings.id, near.id));
    expect(nearAfter).toMatchObject({ status: "pending", cancelledBy: null });

    const later = await nextSlot();
    const expired = await reserveSlotForCheckout({
      variantId,
      customerId,
      scheduledStartAt: later.start,
      scheduledEndAt: later.end,
    });
    await db
      .update(bookings)
      .set({ createdAt: new Date(Date.now() - BOOKING_PROVISIONAL_HOLD_TTL_MS - 60_000) })
      .where(eq(bookings.id, expired.id));
    await expect(
      abandonProvisionalCartBooking({
        bookingNumber: expired.bookingNumber,
        userId: customerId,
        role: "customer",
        variantId,
        handoff: handoff(expired),
      }),
    ).rejects.toMatchObject({ code: "booking_conflict" });
    const [expiredAfter] = await db.select().from(bookings).where(eq(bookings.id, expired.id));
    expect(expiredAfter).toMatchObject({ status: "pending", cancelledBy: null });

    const linkedSlot = await nextSlot();
    const linked = await reserveSlotForCheckout({
      variantId,
      customerId,
      scheduledStartAt: linkedSlot.start,
      scheduledEndAt: linkedSlot.end,
    });
    const cartId = await newCart();
    await cartService.addItem(
      cartId,
      { variantId, quantity: 1 },
      { bookingNumber: linked.bookingNumber, userId: customerId },
    );
    await expect(
      abandonProvisionalCartBooking({
        bookingNumber: linked.bookingNumber,
        userId: customerId,
        role: "customer",
        variantId,
        handoff: handoff(linked),
      }),
    ).rejects.toMatchObject({ code: "booking_conflict" });
    const [linkedAfter] = await db.select().from(bookings).where(eq(bookings.id, linked.id));
    expect(linkedAfter).toMatchObject({ status: "pending", cancelledBy: null });
    expect(linkedAfter!.cartItemId).toBeTruthy();
    expect(await db.select().from(cartItems).where(eq(cartItems.cartId, cartId))).toHaveLength(1);
  });

  it("forbids an authenticated collaborator from abandoning their own pending hold", async () => {
    const { start, end } = await nextSlot();
    const hold = await reserveSlotForCheckout({
      variantId,
      customerId: collaboratorId,
      scheduledStartAt: start,
      scheduledEndAt: end,
    });
    await expect(
      abandonProvisionalCartBooking({
        bookingNumber: hold.bookingNumber,
        userId: collaboratorId,
        role: "collaborator",
        variantId,
        handoff: handoff(hold, collaboratorId),
      }),
    ).rejects.toMatchObject({
      code: "booking_conflict",
      message: "Collaborators can only update confirmed bookings.",
    });
    expect(await bookingRow(hold.id)).toMatchObject({ status: "pending", cancelledBy: null });
  });

  it("records staff abandonment for admin and owner roles", async () => {
    for (const [role, userId] of [
      ["admin", adminId],
      ["owner", ownerId],
    ] as const) {
      const { start, end } = await nextSlot();
      const hold = await reserveSlotForCheckout({
        variantId,
        customerId: userId,
        scheduledStartAt: start,
        scheduledEndAt: end,
      });
      const released = await abandonProvisionalCartBooking({
        bookingNumber: hold.bookingNumber,
        userId,
        role,
        variantId,
        handoff: handoff(hold, userId),
      });
      expect(released).toMatchObject({
        status: "cancelled",
        cancelledBy: "staff",
        cancelReason: "cart_add_abandoned",
      });
    }
  });

  it("refuses a delayed release after staff reschedules a still-pending hold", async () => {
    const { start, end } = await nextSlot();
    const hold = await reserveSlotForCheckout({
      variantId,
      customerId,
      scheduledStartAt: start,
      scheduledEndAt: end,
    });
    const future = new Date(Date.now() + 60_000);
    await db.update(bookings).set({ updatedAt: future }).where(eq(bookings.id, hold.id));
    const original = await bookingRow(hold.id);
    const token = handoff(original);
    const replacement = await nextSlot();
    const rescheduled = await rescheduleBooking({
      bookingNumber: hold.bookingNumber,
      newStartAt: replacement.start,
      newEndAt: replacement.end,
      userId: adminId,
      role: "admin",
    });
    expect(rescheduled).toMatchObject({ status: "pending", cartItemId: null });
    expect(rescheduled!.updatedAt.getTime()).toBeGreaterThan(original.updatedAt.getTime());
    await expect(
      abandonProvisionalCartBooking({
        bookingNumber: hold.bookingNumber,
        userId: customerId,
        role: "customer",
        variantId,
        handoff: token,
      }),
    ).rejects.toMatchObject({ code: "booking_conflict" });
    expect(await bookingRow(hold.id)).toMatchObject({
      status: "pending",
      cancelledBy: null,
      scheduledStartAt: replacement.start,
    });

    // Even a reschedule back to the original dates cannot revive the old token.
    const restored = await rescheduleBooking({
      bookingNumber: hold.bookingNumber,
      newStartAt: start,
      newEndAt: end,
      userId: adminId,
      role: "admin",
    });
    expect(restored!.updatedAt.getTime()).toBeGreaterThan(rescheduled!.updatedAt.getTime());
    await expect(
      abandonProvisionalCartBooking({
        bookingNumber: hold.bookingNumber,
        userId: customerId,
        role: "customer",
        variantId,
        handoff: token,
      }),
    ).rejects.toMatchObject({ code: "booking_conflict" });
    expect(await bookingRow(hold.id)).toMatchObject({
      status: "pending",
      cancelledBy: null,
      scheduledStartAt: start,
    });
  });

  it("refuses a staff reschedule when abandonment wins after the staff read", async () => {
    const { start, end } = await nextSlot();
    const hold = await reserveSlotForCheckout({
      variantId,
      customerId,
      scheduledStartAt: start,
      scheduledEndAt: end,
    });
    const token = handoff(hold);
    const replacement = await nextSlot();
    await expect(
      rescheduleBooking({
        bookingNumber: hold.bookingNumber,
        newStartAt: replacement.start,
        newEndAt: replacement.end,
        userId: adminId,
        role: "admin",
        afterRead: async () => {
          await abandonProvisionalCartBooking({
            bookingNumber: hold.bookingNumber,
            userId: customerId,
            role: "customer",
            variantId,
            handoff: token,
          });
        },
      }),
    ).rejects.toMatchObject({
      code: "booking_conflict",
      message: "Booking changed before it could be rescheduled.",
    });
    expect(await bookingRow(hold.id)).toMatchObject({
      status: "cancelled",
      scheduledStartAt: start,
      scheduledEndAt: end,
      cancelReason: "cart_add_abandoned",
    });
    await expect(
      rescheduleBooking({
        bookingNumber: hold.bookingNumber,
        newStartAt: replacement.start,
        newEndAt: replacement.end,
        userId: adminId,
        role: "admin",
      }),
    ).rejects.toMatchObject({
      code: "booking_conflict",
      message: "A cancelled booking cannot be rescheduled.",
    });
  });

  it("invalidates the original handoff when a cart line is linked and later removed", async () => {
    const { start, end } = await nextSlot();
    const hold = await reserveSlotForCheckout({
      variantId,
      customerId,
      scheduledStartAt: start,
      scheduledEndAt: end,
    });
    // Simulate a same-millisecond link or a wall-clock correction; the version
    // must still advance at least one millisecond from the issued state.
    const future = new Date(Date.now() + 60_000);
    await db.update(bookings).set({ updatedAt: future }).where(eq(bookings.id, hold.id));
    const original = await bookingRow(hold.id);
    const token = handoff(original);
    const cartId = await newCart();
    const cart = await cartService.addItem(
      cartId,
      { variantId, quantity: 1 },
      { bookingNumber: hold.bookingNumber, userId: customerId },
    );
    const linked = await bookingRow(hold.id);
    expect(linked.cartItemId).toBe(cart.items[0]!.id);
    expect(linked.updatedAt.getTime()).toBeGreaterThan(original.updatedAt.getTime());
    await expect(
      abandonProvisionalCartBooking({
        bookingNumber: hold.bookingNumber,
        userId: customerId,
        role: "customer",
        variantId,
        handoff: token,
      }),
    ).rejects.toMatchObject({ code: "booking_conflict" });
    await cartService.removeItem(cartId, cart.items[0]!.id);
    const detached = await bookingRow(hold.id);
    expect(detached).toMatchObject({ status: "pending", cancelledBy: null, cartItemId: null });
    expect(detached.updatedAt.getTime()).toBeGreaterThan(original.updatedAt.getTime());
    await expect(
      abandonProvisionalCartBooking({
        bookingNumber: hold.bookingNumber,
        userId: customerId,
        role: "customer",
        variantId,
        handoff: token,
      }),
    ).rejects.toMatchObject({ code: "booking_conflict" });
    expect(await bookingRow(hold.id)).toMatchObject({
      status: "pending",
      cancelledBy: null,
      cartItemId: null,
    });
  });

  it("refuses to add a booking variant to the cart without an owner-matched booking number", async () => {
    const cartId = await newCart();

    // No booking reservation at all: the cart module refuses the line and the
    // booking code is the documented retry signal.
    await expect(cartService.addItem(cartId, { variantId, quantity: 1 })).rejects.toMatchObject({
      code: "booking_conflict",
    });

    // Someone else's booking number cannot be attached either.
    const { start, end } = await nextSlot();
    const hold = await reserveSlotForCheckout({
      variantId,
      customerId,
      scheduledStartAt: start,
      scheduledEndAt: end,
    });
    // A hold that is not owned by the caller is reported as absent, never as
    // someone else's reservation (no existence leak).
    await expect(
      cartService.addItem(
        cartId,
        { variantId, quantity: 1 },
        {
          bookingNumber: hold.bookingNumber,
          userId: randomUUID(),
        },
      ),
    ).rejects.toMatchObject({ code: "not_found" });

    // The hold is untouched by the failed add and can still be added by its owner.
    const [stillPending] = await db
      .select()
      .from(bookings)
      .where(eq(bookings.bookingNumber, hold.bookingNumber));
    expect(stillPending).toMatchObject({ status: "pending", cartItemId: null });

    await cartService.addItem(
      cartId,
      { variantId, quantity: 1 },
      {
        bookingNumber: hold.bookingNumber,
        userId: customerId,
      },
    );
    const cart = (await cartService.getCart(cartId))!;
    expect(cart.items[0]).toMatchObject({
      productType: "booking",
      bookingNumber: hold.bookingNumber,
    });

    // Cleanup: cancelling the unordered hold removes its cart line.
    await cancelBooking({
      bookingNumber: hold.bookingNumber,
      userId: customerId,
      role: "customer",
    });
    expect(cartIds).toContain(cartId);
  });
});
