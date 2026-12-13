import { DomainError } from "@/infrastructure/errors/domain-error";
import { db } from "@/infrastructure/db/client";
import {
  users,
  orders,
  orderItems,
  orderAddresses,
  collaboratorProfiles,
  collaboratorAvailability,
  availabilityExceptions,
  bookings,
} from "@/infrastructure/db/schema";
import { eq, desc, and, count, exists, ilike, inArray, or, sql, type SQL } from "drizzle-orm";
import { assertCan, isStaff } from "@/modules/auth/permissions";
import { searchPattern } from "@/lib/pagination";
import { sessionWindowConditions } from "@/modules/booking/session-query";

export interface WeeklyWindowInput {
  dayOfWeek: number;
  startMinutes: number;
  endMinutes: number;
  isActive: boolean;
}

/**
 * Operational-only order view for Collaborators.
 * Explicitly excludes store revenue/financial totals and scopes strictly to assigned orders.
 */
export interface OperationalAssignedOrder {
  id: string;
  orderNumber: string;
  status: string;
  assignedToUserId: string | null;
  createdAt: Date;
  customerName: string;
  shippingCity: string;
  shippingCountry: string;
  items: {
    id: string;
    productTitle: string;
    variantName: string;
    sku: string;
    quantity: number;
  }[];
}

type OrderRow = typeof orders.$inferSelect;
type OrderItemRow = typeof orderItems.$inferSelect;
type OrderAddressRow = typeof orderAddresses.$inferSelect;
type BookingRow = typeof bookings.$inferSelect;

export interface AssignedOrderListOptions {
  status?: string;
  search?: string;
  limit?: number;
  offset?: number;
  /**
   * Adds one `count(*)` with the same predicates. Pages use the
   * `PAGE_SIZE + 1` existence probe instead; API envelopes report the total.
   */
  includeTotal?: boolean;
}

export interface AssignedOrderPage {
  orders: OperationalAssignedOrder[];
  total?: number;
}

export interface CollaboratorSessionListOptions {
  status?: string;
  from?: Date;
  to?: Date;
  limit?: number;
  offset?: number;
  includeTotal?: boolean;
}

export interface CollaboratorSessionPage {
  sessions: BookingRow[];
  total?: number;
}

function toOperationalAssignedOrder(
  order: OrderRow,
  items: OrderItemRow[],
  shipping: OrderAddressRow | undefined,
): OperationalAssignedOrder {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status,
    assignedToUserId: order.assignedToUserId ?? null,
    createdAt: order.createdAt,
    customerName: shipping?.fullName ?? "Customer",
    shippingCity: shipping?.city ?? "-",
    shippingCountry: shipping?.country ?? "-",
    items: items.map((item) => ({
      id: item.id,
      productTitle: item.productTitle,
      variantName: item.variantName,
      sku: item.sku,
      quantity: item.quantity,
    })),
  };
}

/**
 * postgres.js rejects a statement with more than 65,535 bound parameters. Child
 * reads bind one parameter per order id, so an unbounded caller with a very
 * large assignment set could fail before rendering. Five thousand ids per chunk
 * stays far below the driver limit and leaves ordinary pages at one chunk.
 */
const CHILD_READ_CHUNK_SIZE = 5_000;

async function readInChunks<T>(
  ids: string[],
  read: (chunk: string[]) => Promise<T[]>,
): Promise<T[]> {
  const rows: T[] = [];
  for (let start = 0; start < ids.length; start += CHILD_READ_CHUNK_SIZE) {
    // Append one row at a time: `push(...rows)` passes every row as an argument
    // and can overflow the call stack for a large result set.
    for (const row of await read(ids.slice(start, start + CHILD_READ_CHUNK_SIZE))) {
      rows.push(row);
    }
  }
  return rows;
}

/**
 * Read an assigned-order page and its filtered total from one read-only
 * snapshot, so a concurrent reassignment cannot return a row the total excludes.
 */
async function readOrderPage(
  database: typeof db,
  where: SQL | undefined,
  options: { limit?: number; offset?: number },
): Promise<{ rows: OrderRow[]; total: number }> {
  return database.transaction(
    async (tx) => {
      const rows = await tx
        .select()
        .from(orders)
        .where(where)
        .orderBy(desc(orders.createdAt), desc(orders.id))
        .limit(options.limit ?? 2147483647)
        .offset(options.offset ?? 0);
      const counted = await tx.select({ value: count() }).from(orders).where(where);
      return { rows, total: Number(counted[0]?.value ?? 0) };
    },
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );
}

/** Same snapshot contract for the collaborator-scoped session list. */
async function readSessionPage(
  database: typeof db,
  where: SQL | undefined,
  options: { limit?: number; offset?: number },
): Promise<{ sessions: BookingRow[]; total: number }> {
  return database.transaction(
    async (tx) => {
      const sessions = await tx
        .select()
        .from(bookings)
        .where(where)
        .orderBy(desc(bookings.scheduledStartAt), desc(bookings.id))
        .limit(options.limit ?? 2147483647)
        .offset(options.offset ?? 0);
      const counted = await tx.select({ value: count() }).from(bookings).where(where);
      return { sessions, total: Number(counted[0]?.value ?? 0) };
    },
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );
}

export class CollaboratorService {
  async ensureCollaboratorProfile(userId: string, fallbackName?: string) {
    const [existing] = await db
      .select()
      .from(collaboratorProfiles)
      .where(eq(collaboratorProfiles.userId, userId))
      .limit(1);

    if (existing) return existing;

    const [user] = await db.select().from(users).where(eq(users.id, userId)).limit(1);
    const defaultName =
      fallbackName || (user?.email ? (user.email.split("@")[0] ?? "Collaborator") : "Collaborator");

    const [created] = await db
      .insert(collaboratorProfiles)
      .values({
        userId,
        displayName: defaultName,
        bio: "Session specialist & technical collaborator.",
        timezone: "America/New_York",
        isAcceptingBookings: true,
      })
      .returning();

    // Seed default Mon–Fri (1..5) 09:00 (540m) to 17:00 (1020m) availability if none exists
    const existingWindows = await db
      .select()
      .from(collaboratorAvailability)
      .where(eq(collaboratorAvailability.collaboratorId, userId));

    if (existingWindows.length === 0) {
      for (const day of [1, 2, 3, 4, 5]) {
        await db.insert(collaboratorAvailability).values({
          collaboratorId: userId,
          dayOfWeek: day,
          startMinutes: 540,
          endMinutes: 1020,
          isActive: true,
        });
      }
    }

    return created!;
  }

  async getCollaboratorProfile(userId: string) {
    const [profile] = await db
      .select()
      .from(collaboratorProfiles)
      .where(eq(collaboratorProfiles.userId, userId))
      .limit(1);
    return profile ?? null;
  }

  async updateCollaboratorProfile(
    userId: string,
    input: {
      displayName: string;
      bio?: string;
      timezone: string;
      isAcceptingBookings?: boolean;
    },
  ) {
    const existing = await this.ensureCollaboratorProfile(userId, input.displayName);
    const [updated] = await db
      .update(collaboratorProfiles)
      .set({
        displayName: input.displayName,
        bio: input.bio ?? null,
        timezone: input.timezone,
        isAcceptingBookings: input.isAcceptingBookings ?? existing.isAcceptingBookings,
        updatedAt: new Date(),
      })
      .where(eq(collaboratorProfiles.userId, userId))
      .returning();

    return updated!;
  }

  async getWeeklyAvailability(collaboratorId: string) {
    return db
      .select()
      .from(collaboratorAvailability)
      .where(eq(collaboratorAvailability.collaboratorId, collaboratorId));
  }

  async replaceWeeklyAvailability(collaboratorId: string, windows: WeeklyWindowInput[]) {
    await db
      .delete(collaboratorAvailability)
      .where(eq(collaboratorAvailability.collaboratorId, collaboratorId));

    if (windows.length > 0) {
      await db.insert(collaboratorAvailability).values(
        windows.map((w) => ({
          collaboratorId,
          dayOfWeek: w.dayOfWeek,
          startMinutes: w.startMinutes,
          endMinutes: w.endMinutes,
          isActive: w.isActive,
        })),
      );
    }
  }

  async getExceptions(collaboratorId: string, window?: { limit: number; offset: number }) {
    return db
      .select()
      .from(availabilityExceptions)
      .where(eq(availabilityExceptions.collaboratorId, collaboratorId))
      .orderBy(desc(availabilityExceptions.startsAt), desc(availabilityExceptions.id))
      .limit(window?.limit ?? 2147483647)
      .offset(window?.offset ?? 0);
  }

  async addException(
    collaboratorId: string,
    input: { startsAt: Date; endsAt: Date; type: "blocked" | "custom_open"; reason?: string },
  ) {
    const [created] = await db
      .insert(availabilityExceptions)
      .values({
        collaboratorId,
        startsAt: input.startsAt,
        endsAt: input.endsAt,
        type: input.type,
        reason: input.reason ?? null,
      })
      .returning();
    return created!;
  }

  async removeException(collaboratorId: string, exceptionId: string) {
    await db
      .delete(availabilityExceptions)
      .where(
        and(
          eq(availabilityExceptions.id, exceptionId),
          eq(availabilityExceptions.collaboratorId, collaboratorId),
        ),
      );
  }

  /**
   * Returns strictly operational order data for orders assigned to this collaborator.
   * No monetary fields (subtotalInCents/totalInCents) or unassigned orders are returned.
   *
   * Scoping, filtering, paging and search all happen in SQL (ISS-302): the
   * previous implementation loaded every assigned order and then ran two child
   * queries per row. Child rows are now fetched in two batched reads, and an
   * empty page performs none.
   */
  async getAssignedOrdersForCollaborator(
    collaboratorId: string,
    options: AssignedOrderListOptions = {},
    database: typeof db = db,
  ): Promise<AssignedOrderPage> {
    const conditions: SQL[] = [eq(orders.assignedToUserId, collaboratorId)];

    if (options.status) {
      conditions.push(eq(orders.status, options.status));
    }
    const search = options.search?.trim();
    if (search) {
      // `searchPattern` keeps a literal `%` or `_` literal. Customer-name
      // search is an EXISTS against the shipping address, which matches the
      // old behaviour without joining (and therefore without duplicating an
      // order that has more than one address row).
      const pattern = searchPattern(search);
      conditions.push(
        or(
          ilike(orders.orderNumber, pattern),
          exists(
            database
              .select({ present: sql`1` })
              .from(orderAddresses)
              .where(
                and(
                  eq(orderAddresses.orderId, orders.id),
                  eq(orderAddresses.type, "shipping"),
                  ilike(orderAddresses.fullName, pattern),
                ),
              ),
          ),
        )!,
      );
    }

    const where = and(...conditions);

    let rows: OrderRow[];
    let total: number | undefined;
    if (options.includeTotal) {
      // Rows and total must describe the same snapshot: a reassignment between
      // the two reads would otherwise return a row with a count that excludes it.
      const snapshot = await readOrderPage(database, where, options);
      rows = snapshot.rows;
      total = snapshot.total;
    } else {
      rows = await database
        .select()
        .from(orders)
        .where(where)
        .orderBy(desc(orders.createdAt), desc(orders.id))
        .limit(options.limit ?? 2147483647)
        .offset(options.offset ?? 0);
    }

    let items: OrderItemRow[] = [];
    let addresses: OrderAddressRow[] = [];
    const orderIds = rows.map((row) => row.id);
    if (orderIds.length > 0) {
      [items, addresses] = await Promise.all([
        readInChunks(orderIds, (chunk) =>
          database.select().from(orderItems).where(inArray(orderItems.orderId, chunk)),
        ),
        readInChunks(orderIds, (chunk) =>
          database
            .select()
            .from(orderAddresses)
            .where(
              and(inArray(orderAddresses.orderId, chunk), eq(orderAddresses.type, "shipping")),
            ),
        ),
      ]);
    }

    const itemsByOrder = new Map<string, OrderItemRow[]>();
    for (const item of items) {
      const bucket = itemsByOrder.get(item.orderId) ?? [];
      bucket.push(item);
      itemsByOrder.set(item.orderId, bucket);
    }
    const shippingByOrder = new Map<string, OrderAddressRow>();
    for (const address of addresses) {
      if (!shippingByOrder.has(address.orderId)) shippingByOrder.set(address.orderId, address);
    }

    return {
      orders: rows.map((row) =>
        toOperationalAssignedOrder(
          row,
          itemsByOrder.get(row.id) ?? [],
          shippingByOrder.get(row.id),
        ),
      ),
      ...(total === undefined ? {} : { total }),
    };
  }

  /**
   * Collaborator-scoped detail. Both "not assigned to me" and "does not exist"
   * return null, so the route's 404 cannot distinguish the two.
   */
  async getAssignedOrderForCollaborator(
    collaboratorId: string,
    orderNumber: string,
    database: typeof db = db,
  ): Promise<{ summary: OperationalAssignedOrder; addresses: OrderAddressRow[] } | null> {
    const [order] = await database
      .select()
      .from(orders)
      .where(and(eq(orders.orderNumber, orderNumber), eq(orders.assignedToUserId, collaboratorId)))
      .limit(1);
    if (!order) return null;

    const [items, addresses] = await Promise.all([
      database.select().from(orderItems).where(eq(orderItems.orderId, order.id)),
      database.select().from(orderAddresses).where(eq(orderAddresses.orderId, order.id)),
    ]);

    return {
      summary: toOperationalAssignedOrder(
        order,
        items,
        addresses.find((address) => address.type === "shipping"),
      ),
      addresses,
    };
  }

  async assignOrder(
    actor: { id: string; role: string },
    orderId: string,
    collaboratorId: string | null,
  ) {
    assertCan(actor, "orders:assign");

    const [updated] = await db
      .update(orders)
      .set({
        assignedToUserId: collaboratorId,
        updatedAt: new Date(),
      })
      .where(eq(orders.id, orderId))
      .returning();

    return updated!;
  }

  async updateAssignedOrderStatus(
    actor: { id: string; role: string },
    orderId: string,
    nextStatus: "paid" | "fulfilled" | "cancelled",
  ) {
    assertCan(actor, "orders:update_assigned");

    const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
    if (!order) {
      throw new DomainError("not_found", "Order not found");
    }

    if (!isStaff(actor.role) && order.assignedToUserId !== actor.id) {
      throw new DomainError("forbidden", "Forbidden: order is not assigned to this collaborator");
    }

    const [updated] = await db
      .update(orders)
      .set({
        status: nextStatus,
        updatedAt: new Date(),
      })
      .where(eq(orders.id, orderId))
      .returning();

    return updated!;
  }

  /**
   * Collaborator-scoped session list. The collaborator's id is applied in SQL,
   * and the same window the admin list uses (status/from/to) plus limit/offset
   * is honored here instead of filtering the full set in the route (ISS-302).
   */
  async getCollaboratorSessions(
    collaboratorId: string,
    options: CollaboratorSessionListOptions = {},
    database: typeof db = db,
  ): Promise<CollaboratorSessionPage> {
    const conditions = sessionWindowConditions({
      collaboratorId,
      status: options.status,
      from: options.from,
      to: options.to,
    });
    const where = and(...conditions);

    if (options.includeTotal) {
      // One snapshot for the page and the total, for the same reason as orders.
      return readSessionPage(database, where, options);
    }

    const sessions = await database
      .select()
      .from(bookings)
      .where(where)
      .orderBy(desc(bookings.scheduledStartAt), desc(bookings.id))
      .limit(options.limit ?? 2147483647)
      .offset(options.offset ?? 0);

    return { sessions };
  }
}

export const collaboratorService = new CollaboratorService();
