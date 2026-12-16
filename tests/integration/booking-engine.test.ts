import { afterAll, beforeAll, describe, it, expect } from "vitest";
import { testCategoryId } from "./helpers/catalog-fixtures";
import { and, eq, inArray } from "drizzle-orm";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "../../src/infrastructure/db/schema";
import { db } from "../../src/infrastructure/db/client";
import { runtimeDatabaseUrl } from "../../src/infrastructure/db/urls";
import { postgresError } from "../helpers/postgres-error";
import {
  users,
  collaboratorProfiles,
  collaboratorAvailability,
  products,
  productVariants,
  bookingConfigs,
  bookings,
  carts,
  inventoryLevels,
  orders,
} from "../../src/infrastructure/db/schema";
import {
  compensateProvisionalBookingCartAddFailure,
  generateBookingNumber,
  getAvailableSlotsForVariant,
  reserveSlotForCheckout,
} from "../../src/modules/booking/service";
import { requireStoreCurrency } from "../../src/modules/store-currency/service";
import { cartService, ProvisionalBookingCartAddFailure } from "../../src/modules/cart/service";
import { orderService } from "../../src/modules/orders/service";
import { processExpiredPendingBookings } from "../../src/modules/booking/jobs";
import { paymentService } from "../../src/modules/payments/service";
import { StripeAdapter } from "../../src/modules/payments/stripe";
import type { StoreCurrency } from "../../src/modules/store-currency/types";

describe("Booking Engine Integration", () => {
  let productId: string;
  let variantId: string;
  let storeCurrency: StoreCurrency;
  let customerId: string;
  let collaboratorId: string;
  let inactiveCollaboratorId: string | undefined;
  const cartIds = new Set<string>();
  const orderIds = new Set<string>();

  beforeAll(async () => {
    storeCurrency = await requireStoreCurrency();
    // Landed checkout contract: a new order needs the active-currency shipping
    // policy configured (orders service rejects `shipping_unconfigured`).
    await db
      .update(schema.storeCurrencySettings)
      .set({
        shippingPolicies: {
          [storeCurrency]: { freeThresholdInCents: 10000, standardInCents: 500 },
        },
      })
      .where(eq(schema.storeCurrencySettings.id, 1));
    // 1. Create collaborator & availability
    const [collab] = await db
      .insert(users)
      .values({ email: `test-collab-${Date.now()}@example.com`, role: "collaborator" })
      .returning();

    collaboratorId = collab!.id;
    await db.insert(collaboratorProfiles).values({
      userId: collaboratorId,
      displayName: "Test Specialist",
      isAcceptingBookings: true,
    });

    for (let day = 0; day <= 6; day++) {
      await db.insert(collaboratorAvailability).values({
        collaboratorId: collab!.id,
        dayOfWeek: day,
        startMinutes: 540,
        endMinutes: 1020,
      });
    }

    // 2. Create customer
    const [cust] = await db
      .insert(users)
      .values({ email: `test-cust-${Date.now()}@example.com`, role: "customer" })
      .returning();
    customerId = cust!.id;

    // 3. Create booking product & variant
    const [prod] = await db
      .insert(products)
      .values({
        slug: `test-consult-${Date.now()}`,
        title: "Test Consultation",
        productType: "booking",
        categoryId: await testCategoryId(),
      })
      .returning();
    productId = prod!.id;

    const [variant] = await db
      .insert(productVariants)
      .values({
        productId: prod!.id,
        sku: `SKU-${Date.now()}`,
        name: "Standard Session",
        priceInCents: 5000,
        currency: storeCurrency,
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
      totalStock: 10,
      reservedStock: 0,
      availableStock: 10,
    });
  });

  afterAll(async () => {
    for (const orderId of orderIds) {
      await orderService.cancelPendingOrderAndReleaseStock(orderId);
    }
    if (cartIds.size > 0) await db.delete(carts).where(inArray(carts.id, [...cartIds]));
    if (variantId) {
      await db.delete(bookings).where(eq(bookings.variantId, variantId));
      await db.delete(bookingConfigs).where(eq(bookingConfigs.variantId, variantId));
      await db.delete(productVariants).where(eq(productVariants.id, variantId));
    }
    if (orderIds.size > 0) await db.delete(orders).where(inArray(orders.id, [...orderIds]));
    if (productId) await db.delete(products).where(eq(products.id, productId));
    const collaboratorIds = [collaboratorId, inactiveCollaboratorId].filter((id): id is string =>
      Boolean(id),
    );
    if (collaboratorIds.length) {
      await db
        .delete(collaboratorAvailability)
        .where(inArray(collaboratorAvailability.collaboratorId, collaboratorIds));
      await db
        .delete(collaboratorProfiles)
        .where(inArray(collaboratorProfiles.userId, collaboratorIds));
    }
    const userIds = [...collaboratorIds, customerId].filter((id): id is string => Boolean(id));
    if (userIds.length) await db.delete(users).where(inArray(users.id, userIds));
  });

  it("calculates available slots and reserves a pending slot cleanly", async () => {
    const start = new Date();
    const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);

    const slots = await getAvailableSlotsForVariant({
      variantId,
      startDate: start,
      endDate: end,
      collaboratorId,
    });

    expect(slots.length).toBeGreaterThan(0);

    const slotToBook = slots[0]!;
    const reserved = await reserveSlotForCheckout({
      variantId,
      customerId,
      scheduledStartAt: slotToBook.start,
      scheduledEndAt: slotToBook.end,
    });

    expect(reserved.bookingNumber).toBeDefined();
    expect(reserved.status).toBe("pending");

    // An explicitly selected collaborator must not bypass the same collision
    // check used by auto-assignment.
    await expect(
      reserveSlotForCheckout({
        variantId,
        customerId,
        scheduledStartAt: slotToBook.start,
        scheduledEndAt: slotToBook.end,
        collaboratorId: reserved.collaboratorId,
      }),
    ).rejects.toMatchObject({ code: "booking_conflict" });

    await expect(
      reserveSlotForCheckout({
        variantId,
        customerId,
        scheduledStartAt: slotToBook.start,
        scheduledEndAt: slotToBook.start,
      }),
    ).rejects.toMatchObject({ code: "booking_conflict" });
    await expect(
      reserveSlotForCheckout({
        variantId,
        customerId,
        scheduledStartAt: slotToBook.start,
        scheduledEndAt: new Date(slotToBook.start.getTime() + 15 * 60 * 1000),
      }),
    ).rejects.toMatchObject({ code: "booking_conflict" });

    const selectedCollaboratorId = slotToBook.availableCollaboratorIds[0]!;
    const explicitSlot = slots.find(
      (slot) =>
        slot.start.getTime() !== slotToBook.start.getTime() &&
        slot.availableCollaboratorIds.includes(selectedCollaboratorId),
    )!;
    const explicitReservation = await reserveSlotForCheckout({
      variantId,
      customerId,
      scheduledStartAt: explicitSlot.start,
      scheduledEndAt: explicitSlot.end,
      collaboratorId: selectedCollaboratorId.toUpperCase(),
    });
    expect(explicitReservation.collaboratorId).toBe(selectedCollaboratorId);
  });

  it("revalidates slot availability on the reservation's single database connection", async () => {
    const singleConnection = postgres(runtimeDatabaseUrl(), { max: 1, prepare: false });
    const singleConnectionDb = drizzle(singleConnection, { schema });
    try {
      const start = new Date();
      const slots = await getAvailableSlotsForVariant({
        variantId,
        startDate: start,
        endDate: new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000),
        collaboratorId,
        connection: singleConnectionDb,
      });
      const slot = slots[0];
      expect(slot).toBeDefined();
      const reserved = await reserveSlotForCheckout({
        variantId,
        customerId,
        scheduledStartAt: slot!.start,
        scheduledEndAt: slot!.end,
        collaboratorId,
        connection: singleConnectionDb,
      });
      expect(reserved.status).toBe("pending");
    } finally {
      await singleConnection.end();
    }
  });

  it("rejects an incompatible booking currency before creating a reservation", async () => {
    const legacyCurrency: StoreCurrency = storeCurrency === "USD" ? "MXN" : "USD";
    const before = await db
      .select({ id: bookings.id })
      .from(bookings)
      .where(eq(bookings.variantId, variantId));
    await db
      .update(productVariants)
      .set({ currency: legacyCurrency })
      .where(eq(productVariants.id, variantId));

    try {
      const start = new Date("2099-01-01T12:00:00.000Z");
      await expect(
        reserveSlotForCheckout({
          variantId,
          customerId,
          scheduledStartAt: start,
          scheduledEndAt: new Date(start.getTime() + 30 * 60 * 1000),
        }),
      ).rejects.toMatchObject({ code: "currency_mismatch" });
      const after = await db
        .select({ id: bookings.id })
        .from(bookings)
        .where(eq(bookings.variantId, variantId));
      expect(after.map((booking) => booking.id).sort()).toEqual(
        before.map((booking) => booking.id).sort(),
      );
    } finally {
      await db
        .update(productVariants)
        .set({ currency: storeCurrency })
        .where(eq(productVariants.id, variantId));
    }
  });

  it("compensates only an owned, unlinked provisional booking hold", async () => {
    const start = new Date();
    const slots = await getAvailableSlotsForVariant({
      variantId,
      startDate: start,
      endDate: new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000),
      collaboratorId,
    });
    const slot = slots[0];
    expect(slot).toBeDefined();
    const reservation = await reserveSlotForCheckout({
      variantId,
      customerId,
      scheduledStartAt: slot!.start,
      scheduledEndAt: slot!.end,
    });

    const released = await compensateProvisionalBookingCartAddFailure({
      bookingId: reservation.id,
      bookingNumber: reservation.bookingNumber,
      userId: customerId,
      variantId,
    });
    expect(released.status).toBe("cancelled");
    expect(released.cancelReason).toBe("cart_add_failed");
    await expect(
      compensateProvisionalBookingCartAddFailure({
        bookingId: reservation.id,
        bookingNumber: reservation.bookingNumber,
        userId: `${customerId}-other`,
        variantId,
      }),
    ).rejects.toMatchObject({ code: "not_found" });
  });

  it("reserves a midnight slot advertised for an explicit collaborator", async () => {
    const midnight = new Date();
    midnight.setUTCDate(midnight.getUTCDate() + 1);
    midnight.setUTCHours(0, 0, 0, 0);
    await db.insert(collaboratorAvailability).values({
      collaboratorId,
      dayOfWeek: midnight.getUTCDay(),
      startMinutes: 0,
      endMinutes: 60,
    });
    const dayEnd = new Date(midnight.getTime() + 24 * 60 * 60 * 1000 - 1);
    const slots = await getAvailableSlotsForVariant({
      variantId,
      startDate: midnight,
      endDate: dayEnd,
      collaboratorId,
    });
    const midnightSlot = slots.find((slot) => slot.start.getTime() === midnight.getTime());
    expect(midnightSlot).toBeDefined();
    const midnightCollaboratorId = midnightSlot!.availableCollaboratorIds[0]!;
    const reserved = await reserveSlotForCheckout({
      variantId,
      customerId,
      scheduledStartAt: midnightSlot!.start,
      scheduledEndAt: midnightSlot!.end,
      collaboratorId: midnightCollaboratorId,
    });
    expect(reserved.scheduledStartAt.getTime()).toBe(midnight.getTime());

    // This test adds a temporary 00:00-01:00 daily availability window for the
    // shared fixture. Remove it so later slot queries see only the baseline 09:00-17:00 rule.
    await db
      .delete(collaboratorAvailability)
      .where(
        and(
          eq(collaboratorAvailability.collaboratorId, collaboratorId),
          eq(collaboratorAvailability.startMinutes, 0),
        ),
      );
  });

  it("ignores inactive weekly rules for listing and reservation (ISS-301)", async () => {
    const start = new Date();
    const end = new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000);
    const active = await getAvailableSlotsForVariant({
      variantId,
      startDate: start,
      endDate: end,
      collaboratorId,
    });
    expect(active.length).toBeGreaterThan(0);
    const target = active[0]!;

    await db
      .update(collaboratorAvailability)
      .set({ isActive: false })
      .where(eq(collaboratorAvailability.collaboratorId, collaboratorId));
    try {
      const inactive = await getAvailableSlotsForVariant({
        variantId,
        startDate: start,
        endDate: end,
        collaboratorId,
      });
      expect(inactive).toEqual([]);

      // Reservation revalidation uses the same predicate: an inactive-only
      // window cannot create a hold.
      await expect(
        reserveSlotForCheckout({
          variantId,
          customerId,
          scheduledStartAt: target.start,
          scheduledEndAt: target.end,
          collaboratorId: target.availableCollaboratorIds[0],
        }),
      ).rejects.toMatchObject({ code: "booking_conflict" });
    } finally {
      await db
        .update(collaboratorAvailability)
        .set({ isActive: true })
        .where(eq(collaboratorAvailability.collaboratorId, collaboratorId));
    }
  });

  it("keeps slots inside the exact requested UTC window", async () => {
    const start = new Date("2099-01-01T12:00:00.000Z");
    const end = new Date("2099-01-02T10:00:00.000Z");
    const slots = await getAvailableSlotsForVariant({
      variantId,
      startDate: start,
      endDate: end,
      collaboratorId,
    });
    expect(slots.length).toBeGreaterThan(0);
    expect(slots.every((slot) => slot.start >= start && slot.end <= end)).toBe(true);
  });

  it("allows adjacent active slots and ignores cancelled overlaps", async () => {
    // The first slot across all collaborators may have a booked neighbour
    // (including a confirmation from an earlier run). Use this fixture's
    // 09:00–10:00 window, away from today's and tomorrow's reservations.
    const start = new Date();
    start.setUTCDate(start.getUTCDate() + 2);
    start.setUTCHours(9, 0, 0, 0);
    const slots = await getAvailableSlotsForVariant({
      variantId,
      collaboratorId,
      startDate: start,
      endDate: new Date(start.getTime() + 60 * 60 * 1000),
    });
    expect(slots).toHaveLength(2);
    const firstSlot = slots[0]!;
    expect(firstSlot.availableCollaboratorIds).toEqual([collaboratorId]);
    const adjacent = slots.find(
      (candidate) =>
        candidate.start.getTime() === firstSlot.end.getTime() &&
        candidate.availableCollaboratorIds.includes(collaboratorId),
    );
    expect(adjacent).toBeDefined();

    const inserted = await db
      .insert(bookings)
      .values([
        {
          bookingNumber: generateBookingNumber(),
          variantId,
          userId: customerId,
          collaboratorId,
          status: "pending",
          scheduledStartAt: firstSlot.start,
          scheduledEndAt: firstSlot.end,
        },
        {
          bookingNumber: generateBookingNumber(),
          variantId,
          userId: customerId,
          collaboratorId,
          status: "confirmed",
          scheduledStartAt: adjacent!.start,
          scheduledEndAt: adjacent!.end,
        },
        {
          bookingNumber: generateBookingNumber(),
          variantId,
          userId: customerId,
          collaboratorId,
          status: "cancelled",
          scheduledStartAt: firstSlot.start,
          scheduledEndAt: firstSlot.end,
        },
      ])
      .returning();

    try {
      expect(inserted.map((row) => row.status).sort()).toEqual([
        "cancelled",
        "confirmed",
        "pending",
      ]);
    } finally {
      await db.delete(bookings).where(
        inArray(
          bookings.id,
          inserted.map((row) => row.id),
        ),
      );
    }
  });

  it("rolls back a new guest cart when its first booking add fails stock validation", async () => {
    const start = new Date();
    const slots = await getAvailableSlotsForVariant({
      variantId,
      startDate: start,
      endDate: new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000),
      collaboratorId,
    });
    const slot = slots[0];
    expect(slot).toBeDefined();
    const hold = await reserveSlotForCheckout({
      variantId,
      customerId,
      scheduledStartAt: slot!.start,
      scheduledEndAt: slot!.end,
      collaboratorId,
    });
    const guestSession = `booking-cart-reject-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const [originalStock] = await db
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, variantId));
    if (!originalStock) throw new Error("Booking test inventory row is missing");

    let addError: unknown;
    let cartsAfterFailure: Array<{ id: string }> = [];
    let bookingAfterFailure: typeof bookings.$inferSelect | undefined;
    try {
      await db
        .update(inventoryLevels)
        .set({ totalStock: 0, reservedStock: 0, availableStock: 0 })
        .where(eq(inventoryLevels.variantId, variantId));
      try {
        await cartService.addItemForGuestSession(
          guestSession,
          { variantId, quantity: 1 },
          {
            bookingReservation: { bookingNumber: hold.bookingNumber, userId: customerId },
            authenticatedUserId: customerId,
          },
        );
      } catch (error) {
        addError = error;
      }

      cartsAfterFailure = await db
        .select({ id: carts.id })
        .from(carts)
        .where(eq(carts.guestSessionId, guestSession));
      [bookingAfterFailure] = await db.select().from(bookings).where(eq(bookings.id, hold.id));
    } finally {
      await db
        .update(inventoryLevels)
        .set({
          totalStock: originalStock.totalStock,
          reservedStock: originalStock.reservedStock,
          availableStock: originalStock.availableStock,
        })
        .where(eq(inventoryLevels.variantId, variantId));
      await db.delete(carts).where(eq(carts.guestSessionId, guestSession));
      await db.delete(bookings).where(eq(bookings.id, hold.id));
    }

    expect(addError).toBeInstanceOf(ProvisionalBookingCartAddFailure);
    expect(addError).toMatchObject({ bookingId: hold.id, holdReleased: true });
    expect(cartsAfterFailure).toEqual([]);
    expect(bookingAfterFailure).toMatchObject({ status: "cancelled", cartItemId: null });
  });

  it("keeps booking cart lines linked to live holds and removes them after the order expires", async () => {
    const start = new Date();
    const slots = await getAvailableSlotsForVariant({
      variantId,
      startDate: start,
      endDate: new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000),
      collaboratorId,
    });
    const slot = slots[0];
    expect(slot).toBeDefined();
    const hold = await reserveSlotForCheckout({
      variantId,
      customerId,
      scheduledStartAt: slot!.start,
      scheduledEndAt: slot!.end,
      collaboratorId,
    });

    const guestSession = `booking-cart-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const added = await cartService.addItemForGuestSession(
      guestSession,
      { variantId, quantity: 1 },
      {
        bookingReservation: { bookingNumber: hold.bookingNumber, userId: customerId },
        authenticatedUserId: customerId,
      },
    );
    const guestCartId = added.cartId;
    cartIds.add(guestCartId);
    expect(added.cart.items).toHaveLength(1);
    expect(added.cart.items[0]).toMatchObject({
      bookingId: hold.id,
      bookingNumber: hold.bookingNumber,
    });
    await expect(
      compensateProvisionalBookingCartAddFailure({
        bookingId: hold.id,
        bookingNumber: hold.bookingNumber,
        userId: customerId,
        variantId,
      }),
    ).rejects.toMatchObject({ code: "booking_conflict" });

    const userCartId = await cartService.getOrCreateUserCart(customerId);
    cartIds.add(userCartId);
    const mergedCartId = await cartService.mergeGuestCart(guestSession, customerId);
    expect(mergedCartId).toBe(userCartId);
    const mergedCart = await cartService.getCart(userCartId);
    expect(mergedCart?.items).toHaveLength(1);
    expect(mergedCart?.items[0]).toMatchObject({
      bookingId: hold.id,
      bookingNumber: hold.bookingNumber,
    });

    const address = {
      fullName: "Booking Checkout Test",
      line1: "123 Coastal Road",
      city: "Puerto Peñasco",
      state: "Sonora",
      postalCode: "83550",
      country: "MX",
    };
    const order = await orderService.checkout({
      cartId: userCartId,
      userId: customerId,
      idempotencyKey: `booking-checkout-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      shippingAddress: address,
      billingAddress: address,
      clearCart: false,
    });
    orderIds.add(order.id);

    const [linked] = await db.select().from(bookings).where(eq(bookings.id, hold.id));
    expect(linked).toMatchObject({ orderId: order.id, status: "pending" });
    expect(linked?.orderItemId).toBeTruthy();
    expect(linked?.cartItemId).toBe(mergedCart?.items[0]?.id);

    await cartService.clearCart(userCartId);
    const [afterShopperClear] = await db.select().from(bookings).where(eq(bookings.id, hold.id));
    expect(afterShopperClear).toMatchObject({
      orderId: order.id,
      status: "pending",
      cartItemId: null,
    });
    expect((await cartService.getCart(userCartId))?.items).toHaveLength(0);

    await db
      .update(bookings)
      .set({ createdAt: new Date(Date.now() - 16 * 60 * 1000) })
      .where(eq(bookings.id, hold.id));
    await processExpiredPendingBookings();
    const [stillHeld] = await db.select().from(bookings).where(eq(bookings.id, hold.id));
    expect(stillHeld?.status).toBe("pending");
    expect((await cartService.getCart(userCartId))?.items).toHaveLength(0);

    await expect(orderService.cancelPendingOrderAndReleaseStock(order.id)).resolves.toBe(true);
    await processExpiredPendingBookings();
    const [expired] = await db.select().from(bookings).where(eq(bookings.id, hold.id));
    expect(expired?.status).toBe("cancelled");
    expect((await cartService.getCart(userCartId))?.items).toHaveLength(0);
  });

  it("clears only the checkout snapshot when another booking is added during the provider round trip", async () => {
    const start = new Date();
    const slots = await getAvailableSlotsForVariant({
      variantId,
      startDate: start,
      endDate: new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000),
      collaboratorId,
    });
    const firstSlot = slots[0];
    const secondSlot = slots.find((slot) => slot.start.getTime() !== firstSlot?.start.getTime());
    if (!firstSlot || !secondSlot) throw new Error("Expected two distinct booking slots");

    const purchasedHold = await reserveSlotForCheckout({
      variantId,
      customerId,
      scheduledStartAt: firstSlot.start,
      scheduledEndAt: firstSlot.end,
      collaboratorId,
    });
    const cartId = await cartService.getOrCreateGuestCart(
      `booking-roundtrip-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    );
    cartIds.add(cartId);
    const originalCart = await cartService.addItem(
      cartId,
      { variantId, quantity: 1 },
      { bookingNumber: purchasedHold.bookingNumber, userId: customerId },
    );
    const purchasedLine = originalCart.items[0];
    if (!purchasedLine) throw new Error("Expected the original booking line");

    const address = {
      fullName: "Booking Roundtrip Test",
      line1: "123 Coastal Road",
      city: "Puerto Peñasco",
      state: "Sonora",
      postalCode: "83550",
      country: "MX",
    };
    const provider = storeCurrency === "MXN" ? "conekta" : "stripe";
    const order = await orderService.checkout({
      cartId,
      userId: customerId,
      paymentProvider: provider,
      idempotencyKey: `booking-roundtrip-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      shippingAddress: address,
      billingAddress: address,
      clearCart: false,
    });
    orderIds.add(order.id);

    const addedHold = await reserveSlotForCheckout({
      variantId,
      customerId,
      scheduledStartAt: secondSlot.start,
      scheduledEndAt: secondSlot.end,
      collaboratorId,
    });
    const cartAfterNewBooking = await cartService.addItem(
      cartId,
      { variantId, quantity: 1 },
      { bookingNumber: addedHold.bookingNumber, userId: customerId },
    );
    const addedLine = cartAfterNewBooking.items.find(
      (item) => item.bookingNumber === addedHold.bookingNumber,
    );
    if (!addedLine) throw new Error("Expected the new booking line");

    // This call occurs after order creation, standing in for the provider
    // request finishing. It must remove only the purchased line captured above.
    await cartService.clearCheckoutSnapshot(cartId, [
      { id: purchasedLine.id, quantity: purchasedLine.quantity },
    ]);
    const afterCheckoutCleanup = await cartService.getCart(cartId);
    expect(afterCheckoutCleanup?.items).toMatchObject([
      { id: addedLine.id, bookingNumber: addedHold.bookingNumber },
    ]);
    const [purchasedBooking] = await db
      .select()
      .from(bookings)
      .where(eq(bookings.id, purchasedHold.id));
    expect(purchasedBooking).toMatchObject({
      orderId: order.id,
      status: "pending",
      cartItemId: null,
    });

    await cartService.clearCart(cartId);
    const [stillOrderOwned] = await db
      .select()
      .from(bookings)
      .where(eq(bookings.id, purchasedHold.id));
    expect(stillOrderOwned).toMatchObject({ orderId: order.id, status: "pending" });
    expect((await cartService.getCart(cartId))?.items).toHaveLength(0);
  });

  it("rolls back a guest-cart merge when a linked booking hold has expired", async () => {
    const start = new Date();
    const slots = await getAvailableSlotsForVariant({
      variantId,
      startDate: start,
      endDate: new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000),
      collaboratorId,
    });
    const slot = slots[0];
    expect(slot).toBeDefined();
    const hold = await reserveSlotForCheckout({
      variantId,
      customerId,
      scheduledStartAt: slot!.start,
      scheduledEndAt: slot!.end,
      collaboratorId,
    });
    const guestSession = `booking-expired-merge-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const guestCartId = await cartService.getOrCreateGuestCart(guestSession);
    cartIds.add(guestCartId);
    await cartService.addItem(
      guestCartId,
      { variantId, quantity: 1 },
      { bookingNumber: hold.bookingNumber, userId: customerId },
    );
    await db
      .update(bookings)
      .set({ createdAt: new Date(Date.now() - 16 * 60 * 1000) })
      .where(eq(bookings.id, hold.id));
    const userCartId = await cartService.getOrCreateUserCart(customerId);
    const userCartBefore = await cartService.getCart(userCartId);

    await expect(cartService.mergeGuestCart(guestSession, customerId)).rejects.toMatchObject({
      code: "booking_conflict",
    });
    expect((await cartService.getCart(guestCartId))?.items).toHaveLength(1);
    const userCartAfter = await cartService.getCart(userCartId);
    expect(userCartAfter?.items.map((item) => item.id)).toEqual(
      userCartBefore?.items.map((item) => item.id),
    );
  });

  it("confirms the linked booking atomically when the payment webhook settles its order", async () => {
    const start = new Date();
    const slots = await getAvailableSlotsForVariant({
      variantId,
      startDate: start,
      endDate: new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000),
      collaboratorId,
    });
    const slot = slots[0];
    expect(slot).toBeDefined();
    const hold = await reserveSlotForCheckout({
      variantId,
      customerId,
      scheduledStartAt: slot!.start,
      scheduledEndAt: slot!.end,
      collaboratorId,
    });
    const guestSession = `booking-paid-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    const cartId = await cartService.getOrCreateGuestCart(guestSession);
    cartIds.add(cartId);
    await cartService.addItem(
      cartId,
      { variantId, quantity: 1 },
      { bookingNumber: hold.bookingNumber, userId: customerId },
    );

    const address = {
      fullName: "Booking Payment Test",
      line1: "123 Coastal Road",
      city: "Puerto Peñasco",
      state: "Sonora",
      postalCode: "83550",
      country: "MX",
    };
    const order = await orderService.checkout({
      cartId,
      userId: customerId,
      paymentProvider: "stripe",
      idempotencyKey: `booking-paid-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      shippingAddress: address,
      billingAddress: address,
    });
    orderIds.add(order.id);
    const paymentIntentId = `pi_booking_paid_${Date.now()}`;
    await paymentService.persistPaymentSession({
      orderId: order.id,
      provider: "stripe",
      session: {
        status: "created",
        provider: "stripe",
        externalId: `session_booking_${order.id}`,
        clientSecret: null,
        redirectUrl: `https://checkout.example.test/${order.id}`,
        amountInCents: order.totalInCents,
        currency: order.currency,
        providerStatus: "unpaid",
        raw: { id: `session_booking_${order.id}`, payment_intent: paymentIntentId },
      },
    });

    const webhookSecret = "booking_payment_webhook_secret_123";
    const rawBody = JSON.stringify({
      id: `evt_booking_paid_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      type: "payment_intent.succeeded",
      data: {
        object: {
          id: paymentIntentId,
          amount: order.totalInCents,
          amount_received: order.totalInCents,
          currency: order.currency.toLowerCase(),
          metadata: { orderId: order.id },
        },
      },
    });
    await paymentService.processWebhook({
      provider: "stripe",
      rawBody,
      signatureHeader: StripeAdapter.generateSignatureHeader(rawBody, webhookSecret),
      secret: webhookSecret,
    });

    const [settledOrder] = await db.select().from(orders).where(eq(orders.id, order.id));
    const [confirmedBooking] = await db.select().from(bookings).where(eq(bookings.id, hold.id));
    expect(settledOrder?.status).toBe("paid");
    expect(confirmedBooking).toMatchObject({
      orderId: order.id,
      status: "confirmed",
    });
    expect(confirmedBooking?.meetingUrl).toMatch(/^https:\/\//);
    expect(confirmedBooking?.voiceOnlyUrl).toMatch(/^https:\/\//);
  });

  it("rejects one of two concurrent reservations for the same slot", async () => {
    const start = new Date();
    const slots = await getAvailableSlotsForVariant({
      variantId,
      startDate: start,
      endDate: new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000),
      collaboratorId,
    });
    const slot = slots[0]!;

    const attempts = await Promise.allSettled(
      [0, 1].map(() =>
        reserveSlotForCheckout({
          variantId,
          customerId,
          scheduledStartAt: slot.start,
          scheduledEndAt: slot.end,
          collaboratorId,
        }),
      ),
    );

    expect(attempts.filter((attempt) => attempt.status === "fulfilled")).toHaveLength(1);
    const rejected = attempts.find((attempt) => attempt.status === "rejected");
    expect(rejected?.status).toBe("rejected");
    if (rejected?.status === "rejected") {
      expect(rejected.reason).toMatchObject({ code: "booking_conflict" });
    }
  });

  it("enforces active-slot overlap exclusion at the database under concurrent inserts", async () => {
    const start = new Date();
    const slots = await getAvailableSlotsForVariant({
      variantId,
      startDate: start,
      endDate: new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000),
      collaboratorId,
    });
    const slot = slots[0]!;

    const concurrentSql = postgres(runtimeDatabaseUrl(), { max: 2, prepare: false });
    const concurrentDb = drizzle(concurrentSql, { schema });
    const bookingNumbers = [generateBookingNumber(), generateBookingNumber()];
    const exactAttemptNumber = generateBookingNumber();
    let waiting = 0;
    let settled = false;
    let releaseGate!: () => void;
    let rejectGate!: (reason: unknown) => void;
    const gate = new Promise<void>((resolve, reject) => {
      releaseGate = resolve;
      rejectGate = reject;
    });
    const deadline = setTimeout(() => {
      if (!settled) {
        settled = true;
        rejectGate(new Error("Concurrent insert gate timed out"));
      }
    }, 8_000);
    const failGate = (error: unknown) => {
      if (!settled) {
        settled = true;
        rejectGate(error);
      }
    };
    const insertConcurrently = (bookingNumber: string) =>
      concurrentDb
        .transaction(async (tx) => {
          waiting += 1;
          if (waiting === 2 && !settled) {
            settled = true;
            releaseGate();
          }
          await gate;
          return tx
            .insert(bookings)
            .values({
              bookingNumber,
              variantId,
              userId: customerId,
              collaboratorId,
              status: "pending",
              scheduledStartAt: slot.start,
              scheduledEndAt: slot.end,
            })
            .returning();
        })
        .catch((error: unknown) => {
          failGate(error);
          throw error;
        });

    try {
      const attempts = await Promise.allSettled(bookingNumbers.map(insertConcurrently));
      expect(attempts.filter((attempt) => attempt.status === "fulfilled")).toHaveLength(1);

      // A committed conflicting row deterministically exercises the named
      // exclusion violation independently of PostgreSQL's concurrent wait order.
      let rejectedInsert: unknown;
      try {
        await db.insert(bookings).values({
          bookingNumber: exactAttemptNumber,
          variantId,
          userId: customerId,
          collaboratorId,
          status: "pending",
          scheduledStartAt: slot.start,
          scheduledEndAt: slot.end,
        });
      } catch (error) {
        rejectedInsert = error;
      }
      expect(rejectedInsert).toBeDefined();
      const exactError = postgresError(rejectedInsert);
      expect(exactError.code).toBe("23P01");
      expect(exactError.constraint_name ?? exactError.constraint).toBe(
        "bookings_no_overlapping_active_collaborator",
      );
    } finally {
      clearTimeout(deadline);
      // Promise.allSettled above guarantees both transactions have completed;
      // close the dedicated two-connection pool only after both settle.
      await concurrentSql.end({ timeout: 5 });
      await db
        .delete(bookings)
        .where(inArray(bookings.bookingNumber, [...bookingNumbers, exactAttemptNumber]));
    }
  });

  it("does not offer inactive collaborators even if their profile accepts bookings", async () => {
    const [inactive] = await db
      .insert(users)
      .values({
        email: `test-inactive-collab-${Date.now()}@example.com`,
        role: "collaborator",
        isActive: false,
      })
      .returning();
    expect(inactive).toBeDefined();
    inactiveCollaboratorId = inactive!.id;

    await db.insert(collaboratorProfiles).values({
      userId: inactive!.id,
      displayName: "Inactive Specialist",
      isAcceptingBookings: true,
    });
    for (let day = 0; day <= 6; day++) {
      await db.insert(collaboratorAvailability).values({
        collaboratorId: inactive!.id,
        dayOfWeek: day,
        startMinutes: 540,
        endMinutes: 1020,
      });
    }

    const start = new Date();
    const slots = await getAvailableSlotsForVariant({
      variantId,
      startDate: start,
      endDate: new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000),
    });

    expect(slots.length).toBeGreaterThan(0);
    expect(slots.some((slot) => slot.availableCollaboratorIds.includes(inactive!.id))).toBe(false);
  });
});
