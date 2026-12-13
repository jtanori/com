import { afterAll, beforeAll, describe, it, expect } from "vitest";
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
} from "../../src/infrastructure/db/schema";
import {
  generateBookingNumber,
  getAvailableSlotsForVariant,
  releasePendingBookingReservation,
  reserveSlotForCheckout,
} from "../../src/modules/booking/service";
import { requireStoreCurrency } from "../../src/modules/store-currency/service";
import type { StoreCurrency } from "../../src/modules/store-currency/types";

describe("Booking Engine Integration", () => {
  let productId: string;
  let variantId: string;
  let storeCurrency: StoreCurrency;
  let customerId: string;
  let collaboratorId: string;
  let inactiveCollaboratorId: string | undefined;

  beforeAll(async () => {
    storeCurrency = await requireStoreCurrency();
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
  });

  afterAll(async () => {
    if (variantId) {
      await db.delete(bookings).where(eq(bookings.variantId, variantId));
      await db.delete(bookingConfigs).where(eq(bookingConfigs.variantId, variantId));
      await db.delete(productVariants).where(eq(productVariants.id, variantId));
    }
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

  it("releases a provisional hold when its cart line cannot be saved", async () => {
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

    const released = await releasePendingBookingReservation({
      bookingNumber: reservation.bookingNumber,
      userId: customerId,
    });
    expect(released.status).toBe("cancelled");
    await expect(
      releasePendingBookingReservation({
        bookingNumber: reservation.bookingNumber,
        userId: `${customerId}-other`,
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
    const start = new Date();
    const slots = await getAvailableSlotsForVariant({
      variantId,
      startDate: start,
      endDate: new Date(start.getTime() + 7 * 24 * 60 * 60 * 1000),
      collaboratorId,
    });
    const first = slots.find((slot) =>
      slot.availableCollaboratorIds.some((availableCollaboratorId) =>
        slots.some(
          (candidate) =>
            candidate.start.getTime() === slot.end.getTime() &&
            candidate.availableCollaboratorIds.includes(availableCollaboratorId),
        ),
      ),
    );
    expect(first).toBeDefined();
    const firstSlot = first!;
    const selectedCollaboratorId = firstSlot.availableCollaboratorIds.find(
      (availableCollaboratorId) =>
        slots.some(
          (candidate) =>
            candidate.start.getTime() === firstSlot.end.getTime() &&
            candidate.availableCollaboratorIds.includes(availableCollaboratorId),
        ),
    )!;
    const adjacent = slots.find(
      (candidate) =>
        candidate.start.getTime() === firstSlot.end.getTime() &&
        candidate.availableCollaboratorIds.includes(selectedCollaboratorId),
    );
    expect(adjacent).toBeDefined();

    const [pending, confirmed, cancelled] = await db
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

    expect([pending, confirmed, cancelled].every(Boolean)).toBe(true);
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
