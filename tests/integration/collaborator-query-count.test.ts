import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { inArray } from "drizzle-orm";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "@/infrastructure/db/schema";
import { bookings, orderAddresses, orderItems, orders, users } from "@/infrastructure/db/schema";
import { collaboratorService } from "@/modules/collaborators/service";
import type {
  AssignedOrderListOptions,
  CollaboratorSessionListOptions,
} from "@/modules/collaborators/service";
import { createDisposableDatabase } from "../helpers/disposable-database";

/**
 * Collaborator order/session scoping and statement counts (ISS-302).
 *
 * A test-owned disposable database, not the shared fixture: the point is the
 * SQL the service issues, measured with postgres.js `debug` at two table sizes.
 * The previous implementation loaded every assigned order and ran two child
 * queries per row, so a regression fails here instead of in a benchmark.
 *
 * Every service call passes this fixture's connection explicitly; the default
 * `db` in the service points at the shared application database, which this
 * test never touches.
 *
 * Driver introspection is excluded for the same reason as the catalog suite:
 * a fresh connection reads `pg_catalog.pg_type` once, which is constant per
 * connection and not a statement this module issues.
 */
const DRIVER_INTROSPECTION = /pg_catalog\.pg_type/;

let fixture: Awaited<ReturnType<typeof createDisposableDatabase>>;
let collabAId: string;
let collabBId: string;

const NOW = new Date("2026-12-01T12:00:00.000Z");

async function measure<T>(
  run: (database: never) => Promise<T>,
): Promise<{ result: T; statements: string[] }> {
  const statements: string[] = [];
  const client = postgres(fixture.url, {
    max: 4,
    prepare: false,
    onnotice: () => {},
    debug: (_connection, query) => {
      if (!DRIVER_INTROSPECTION.test(query)) statements.push(query);
    },
  });
  try {
    const database = drizzle(client, { schema });
    const result = await run(database as never);
    return { result, statements };
  } finally {
    await client.end({ timeout: 5 });
  }
}

function assignedOrders(
  collaboratorId: string,
  options: AssignedOrderListOptions = {},
  database: typeof fixture.connection = fixture.connection,
) {
  return collaboratorService.getAssignedOrdersForCollaborator(collaboratorId, options, database);
}

function collaboratorSessions(
  collaboratorId: string,
  options: CollaboratorSessionListOptions = {},
  database: typeof fixture.connection = fixture.connection,
) {
  return collaboratorService.getCollaboratorSessions(collaboratorId, options, database);
}

beforeAll(async () => {
  fixture = await createDisposableDatabase();
  await fixture.migrateThrough();

  const [collabA, collabB] = await fixture.connection
    .insert(users)
    .values([
      {
        email: `iss302-a-${Date.now()}@example.com`,
        passwordHash: "h",
        role: "collaborator" as const,
      },
      {
        email: `iss302-b-${Date.now()}@example.com`,
        passwordHash: "h",
        role: "collaborator" as const,
      },
    ])
    .returning();

  collabAId = collabA!.id;
  collabBId = collabB!.id;

  const inserted = await fixture.connection
    .insert(orders)
    .values([
      {
        orderNumber: "ORD-302-A1",
        guestEmail: "ada@example.com",
        assignedToUserId: collabAId,
        status: "paid",
        subtotalInCents: 1000,
        totalInCents: 1200,
        createdAt: new Date(NOW.getTime() - 4 * 60_000),
      },
      {
        orderNumber: "ORD-302-100%",
        guestEmail: "wool@example.com",
        assignedToUserId: collabAId,
        status: "fulfilled",
        subtotalInCents: 2000,
        totalInCents: 2400,
        createdAt: new Date(NOW.getTime() - 3 * 60_000),
      },
      {
        orderNumber: "ORD-302-A3",
        guestEmail: "alan@example.com",
        assignedToUserId: collabAId,
        status: "paid",
        subtotalInCents: 3000,
        totalInCents: 3600,
        createdAt: new Date(NOW.getTime() - 2 * 60_000),
      },
      {
        orderNumber: "ORD-302-A4",
        guestEmail: "barbara@example.com",
        assignedToUserId: collabAId,
        status: "paid",
        subtotalInCents: 4000,
        totalInCents: 4800,
        createdAt: new Date(NOW.getTime() - 60_000),
      },
      {
        orderNumber: "ORD-302-B1",
        guestEmail: "other@example.com",
        assignedToUserId: collabBId,
        status: "paid",
        subtotalInCents: 5000,
        totalInCents: 6000,
        createdAt: NOW,
      },
    ])
    .returning({ id: orders.id, orderNumber: orders.orderNumber });

  const byNumber = new Map(inserted.map((row) => [row.orderNumber, row.id]));
  const firstId = byNumber.get("ORD-302-A1")!;
  const secondId = byNumber.get("ORD-302-100%")!;

  await fixture.connection.insert(orderItems).values([
    {
      orderId: firstId,
      productTitle: "Consultation",
      variantName: "60 min",
      sku: "ISS302-A1",
      unitPriceInCents: 1000,
      quantity: 1,
      totalPriceInCents: 1000,
    },
    {
      orderId: secondId,
      productTitle: "Consultation",
      variantName: "30 min",
      sku: "ISS302-100",
      unitPriceInCents: 2000,
      quantity: 1,
      totalPriceInCents: 2000,
    },
  ]);

  await fixture.connection.insert(orderAddresses).values([
    // Two shipping rows for the same order: the list must not duplicate it.
    {
      orderId: firstId,
      type: "shipping",
      fullName: "Ada Lovelace",
      line1: "1 Analytical Way",
      city: "Austin",
      state: "TX",
      postalCode: "78701",
      country: "US",
    },
    {
      orderId: firstId,
      type: "shipping",
      fullName: "Ada Lovelace",
      line1: "2 Analytical Way",
      city: "Austin",
      state: "TX",
      postalCode: "78701",
      country: "US",
    },
    {
      orderId: firstId,
      type: "billing",
      fullName: "Ada Billing",
      line1: "3 Analytical Way",
      city: "Austin",
      state: "TX",
      postalCode: "78701",
      country: "US",
    },
    {
      orderId: secondId,
      type: "shipping",
      fullName: "100% Wool",
      line1: "9 Loom Street",
      city: "Derby",
      state: "DBY",
      postalCode: "DE1",
      country: "GB",
    },
  ]);

  await fixture.connection.insert(bookings).values([
    {
      bookingNumber: "BK-302-A1",
      collaboratorId: collabAId,
      status: "confirmed",
      scheduledStartAt: new Date(NOW.getTime() - 2 * 60 * 60_000),
      scheduledEndAt: new Date(NOW.getTime() - 90 * 60_000),
      durationMinutes: 30,
    },
    {
      bookingNumber: "BK-302-A2",
      collaboratorId: collabAId,
      status: "pending",
      scheduledStartAt: new Date(NOW.getTime() + 60 * 60_000),
      scheduledEndAt: new Date(NOW.getTime() + 90 * 60_000),
      durationMinutes: 30,
    },
    {
      bookingNumber: "BK-302-A3",
      collaboratorId: collabAId,
      status: "confirmed",
      scheduledStartAt: new Date(NOW.getTime() + 3 * 60 * 60_000),
      scheduledEndAt: new Date(NOW.getTime() + 210 * 60_000),
      durationMinutes: 30,
    },
    {
      bookingNumber: "BK-302-B1",
      collaboratorId: collabBId,
      status: "confirmed",
      scheduledStartAt: new Date(NOW.getTime() + 60 * 60_000),
      scheduledEndAt: new Date(NOW.getTime() + 90 * 60_000),
      durationMinutes: 30,
    },
  ]);
});

afterAll(async () => {
  if (fixture) await fixture.close();
});

describe("ISS-302 collaborator order scoping", () => {
  it("returns only assigned orders, once each, and never money fields", async () => {
    const { orders: rows } = await assignedOrders(collabAId, { limit: 10 });

    expect(rows).toHaveLength(4);
    expect(new Set(rows.map((row) => row.id)).size).toBe(4);
    for (const row of rows) {
      expect(row.assignedToUserId).toBe(collabAId);
      expect(row).not.toHaveProperty("totalInCents");
      expect(row).not.toHaveProperty("subtotalInCents");
    }
  });

  it("pages in SQL and reports the filtered total, not the page length", async () => {
    const first = (await assignedOrders(collabAId, { limit: 2, offset: 0 })).orders;
    const second = (await assignedOrders(collabAId, { limit: 2, offset: 2 })).orders;
    const withTotal = await assignedOrders(collabAId, { limit: 2, offset: 2, includeTotal: true });

    expect(first).toHaveLength(2);
    expect(second).toHaveLength(2);
    expect(new Set([...first, ...second].map((row) => row.id)).size).toBe(4);
    expect(withTotal.total).toBe(4);
  });

  it("filters by status in SQL", async () => {
    const { orders: fulfilled } = await assignedOrders(collabAId, {
      status: "fulfilled",
      limit: 10,
    });
    expect(fulfilled.map((row) => row.orderNumber)).toEqual(["ORD-302-100%"]);
  });

  it("matches the customer name without joining and keeps LIKE metacharacters literal", async () => {
    const byName = (await assignedOrders(collabAId, { search: "ada", limit: 10 })).orders;
    expect(byName).toHaveLength(1);
    expect(byName[0]!.orderNumber).toBe("ORD-302-A1");

    // A search for "%" must match a literal percent sign, not every row.
    const percent = (await assignedOrders(collabAId, { search: "%", limit: 10 })).orders;
    expect(percent.map((row) => row.orderNumber)).toEqual(["ORD-302-100%"]);

    const underscore = (await assignedOrders(collabAId, { search: "_", limit: 10 })).orders;
    expect(underscore).toHaveLength(0);
  });

  it("returns the assigned detail and hides unassigned rows behind the same null", async () => {
    const assigned = await collaboratorService.getAssignedOrderForCollaborator(
      collabAId,
      "ORD-302-A1",
      fixture.connection,
    );
    expect(assigned?.summary.orderNumber).toBe("ORD-302-A1");
    expect(assigned?.addresses.filter((row) => row.type === "shipping")).toHaveLength(2);

    expect(
      await collaboratorService.getAssignedOrderForCollaborator(
        collabAId,
        "ORD-302-B1",
        fixture.connection,
      ),
    ).toBeNull();
    expect(
      await collaboratorService.getAssignedOrderForCollaborator(
        collabAId,
        "ORD-302-MISSING",
        fixture.connection,
      ),
    ).toBeNull();
  });

  it("scopes sessions to the collaborator and honors status and the time window", async () => {
    const all = await collaboratorSessions(collabAId, { limit: 10, includeTotal: true });
    expect(all.sessions.map((row) => row.bookingNumber).sort()).toEqual([
      "BK-302-A1",
      "BK-302-A2",
      "BK-302-A3",
    ]);
    expect(all.total).toBe(3);

    const confirmed = await collaboratorSessions(collabAId, { status: "confirmed", limit: 10 });
    expect(confirmed.sessions).toHaveLength(2);

    const window = await collaboratorSessions(collabAId, {
      from: new Date(NOW.getTime() + 30 * 60_000),
      to: new Date(NOW.getTime() + 2 * 60 * 60_000),
      limit: 10,
    });
    expect(window.sessions.map((row) => row.bookingNumber)).toEqual(["BK-302-A2"]);
  });
});

describe("ISS-302 statement counts", () => {
  const pageOptions = { limit: 2, offset: 0 };

  it("uses one snapshot for the page and total, plus two batched child reads", async () => {
    // begin + isolation setup + page + count + commit + items + shipping
    // addresses. The page and count share a read-only repeatable-read snapshot
    // so a concurrent reassignment cannot return a row the total excludes.
    const withTotal = await measure((database) =>
      assignedOrders(collabAId, { ...pageOptions, includeTotal: true }, database),
    );
    expect(withTotal.statements).toHaveLength(7);

    const withoutTotal = await measure((database) =>
      assignedOrders(collabAId, pageOptions, database),
    );
    expect(withoutTotal.statements).toHaveLength(3);
  });

  it("performs no child reads for an empty page", async () => {
    // begin + isolation setup + empty page + count + commit; no child query is
    // issued.
    const { statements } = await measure((database) =>
      assignedOrders(collabBId, { limit: 25, offset: 100, includeTotal: true }, database),
    );
    expect(statements).toHaveLength(5);
  });

  it("keeps the count flat as assigned rows grow", async () => {
    const before = await measure((database) =>
      assignedOrders(collabAId, { ...pageOptions, includeTotal: true }, database),
    );

    const extra = await fixture.connection
      .insert(orders)
      .values(
        Array.from({ length: 20 }, (_, index) => ({
          orderNumber: `ORD-302-GROW-${index}`,
          assignedToUserId: collabAId,
          status: "paid",
          subtotalInCents: 100,
          totalInCents: 120,
          createdAt: NOW,
        })),
      )
      .returning({ id: orders.id });

    const after = await measure((database) =>
      assignedOrders(collabAId, { ...pageOptions, includeTotal: true }, database),
    );
    expect(after.statements).toHaveLength(before.statements.length);

    await fixture.connection.delete(orders).where(
      inArray(
        orders.id,
        extra.map((row) => row.id),
      ),
    );
  });

  it("reads detail in three statements and rejects an unassigned row in one", async () => {
    const assigned = await measure((database) =>
      collaboratorService.getAssignedOrderForCollaborator(collabAId, "ORD-302-A1", database),
    );
    expect(assigned.statements).toHaveLength(3);

    const unassigned = await measure((database) =>
      collaboratorService.getAssignedOrderForCollaborator(collabAId, "ORD-302-B1", database),
    );
    expect(unassigned.statements).toHaveLength(1);
  });

  it("reads a session page and its count in one snapshot", async () => {
    // begin + isolation setup + page + count + commit.
    const withTotal = await measure((database) =>
      collaboratorSessions(collabAId, { limit: 2, includeTotal: true }, database),
    );
    expect(withTotal.statements).toHaveLength(5);

    const withoutTotal = await measure((database) =>
      collaboratorSessions(collabAId, { limit: 2 }, database),
    );
    expect(withoutTotal.statements).toHaveLength(1);
  });
});
