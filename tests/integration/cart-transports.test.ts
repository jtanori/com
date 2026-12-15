import enMessages from "../../messages/en.json";
import { randomBytes, randomUUID } from "node:crypto";
import { NextRequest } from "next/server";
import { and, eq, inArray } from "drizzle-orm";
import { afterAll, beforeAll, expect, it, vi } from "vitest";
import {
  bookingConfigs,
  bookings,
  cartItems,
  carts,
  collaboratorAvailability,
  collaboratorProfiles,
  inventoryLevels,
  products,
  productOptions,
  productOptionValues,
  productVariants,
  sessions,
  users,
} from "@/infrastructure/db/schema";
import { signSessionToken } from "@/modules/auth/session-token";
import { fixtureCategoryId } from "../helpers/catalog-fixtures";
import { createDisposableDatabase } from "../helpers/disposable-database";

// Isolate fault injection and currency changes from the shared seed. Only the Next
// request store is simulated; auth, projections, both transports and transactions are real.
let fixture: Awaited<ReturnType<typeof createDisposableDatabase>>;
let web: typeof import("@/app/actions/commerce");
let picker: typeof import("@/app/actions/booking");
let cart: typeof import("@/modules/cart/service").cartService;
let api: typeof import("@/app/api/v1/cart/route");
let reserve: typeof import("@/app/api/v1/booking/reserve/route").POST;
const cookies = new Map<string, { value: string }>();
const guestCookie = "commerce_guest_session";
const staff = randomUUID();
const context = { params: Promise.resolve({}) };

beforeAll(async () => {
  vi.resetModules();
  fixture = await createDisposableDatabase();
  await fixture.migrateThrough();
  const db = fixture.connection;
  vi.doMock("@/infrastructure/db/client", () => ({ db, sql: fixture.client }));
  vi.doMock("next/headers", () => ({
    cookies: async () => ({ get: (key: string) => cookies.get(key) }),
  }));
  web = await import("@/app/actions/commerce");
  picker = await import("@/app/actions/booking");
  api = await import("@/app/api/v1/cart/route");
  reserve = (await import("@/app/api/v1/booking/reserve/route")).POST;
  cart = (await import("@/modules/cart/service")).cartService;
  await db.insert(users).values({ id: staff, email: "staff@merchant.test", role: "collaborator" });
  await db
    .insert(collaboratorProfiles)
    .values({ userId: staff, displayName: "Specialist", isAcceptingBookings: true });
  await db.insert(collaboratorAvailability).values(
    Array.from({ length: 7 }, (_, dayOfWeek) => ({
      collaboratorId: staff,
      dayOfWeek,
      startMinutes: 540,
      endMinutes: 1020,
    })),
  );
});

afterAll(async () => {
  vi.doUnmock("next/headers");
  vi.doUnmock("@/infrastructure/db/client");
  vi.resetModules();
  await fixture?.close();
});

function form(fields: Record<string, string | number>) {
  const data = new FormData();
  for (const [name, value] of Object.entries(fields)) data.set(name, String(value));
  return data;
}

async function store(currency: "USD" | "MXN" = "USD", booking = false) {
  await fixture.configureCheckout(currency);
  const db = fixture.connection;
  // A UUID can be entirely numeric. Ensure the opaque ID and upper-case
  // UUID controls always compare two different spellings.
  const guest = `guest_${randomUUID()}`;
  const caseableId = () => `a${randomUUID().slice(1)}`;
  const userId = caseableId();
  const token = randomBytes(32).toString("hex");
  await db.insert(users).values({ id: userId, email: `${userId}@merchant.test`, role: "customer" });
  await db.insert(sessions).values({ userId, token, expiresAt: new Date(Date.now() + 600000) });
  cookies.set(guestCookie, { value: guest });
  const signed = signSessionToken(token);
  cookies.set("commerce_session_user", { value: signed });
  const productId = randomUUID();
  const variantId = caseableId();
  const text = caseableId(),
    finish = caseableId(),
    premium = caseableId();
  await db.insert(products).values({
    id: productId,
    title: "Cart fixture",
    slug: productId,
    categoryId: await fixtureCategoryId(db),
    productType: booking ? "booking" : "physical",
  });
  await db.insert(productVariants).values({
    id: variantId,
    productId,
    name: "Original",
    sku: variantId,
    priceInCents: 1200,
    currency,
  });
  await db.insert(inventoryLevels).values({ variantId, totalStock: 4, availableStock: 4 });
  if (booking)
    await db
      .insert(bookingConfigs)
      .values({ variantId, durationMinutes: 30, bufferMinutes: 0, assigneeMode: "any" });
  else {
    await db.insert(productOptions).values([
      { id: text, productId, name: "Engraving", type: "text" },
      { id: finish, productId, name: "Finish", type: "select", sortOrder: 1 },
    ]);
    await db
      .insert(productOptionValues)
      .values({ id: premium, optionId: finish, value: "Premium", priceDeltaInCents: 200 });
  }
  const request = (
    method: "GET" | "PATCH" | "POST" | "DELETE",
    body?: object,
    options: { user?: boolean; header?: string; hold?: boolean } = {},
  ) => {
    const req = new NextRequest(
      `http://localhost:3000/api/v1/${options.hold ? "booking/reserve" : "cart"}`,
      {
        method,
        body: body && JSON.stringify(body),
        headers: {
          "content-type": "application/json",
          cookie: `${guestCookie}=${guest}`,
          ...(options.user ? { authorization: `Bearer ${signed}` } : {}),
          ...(options.header ? { "X-Cart-Id": options.header } : {}),
        },
      },
    );
    return (options.hold ? reserve : api[method])(req, context);
  };
  const retire = () =>
    db.update(productVariants).set({ isActive: false }).where(eq(productVariants.id, variantId));
  return { db, userId, guest, variantId, text, finish, premium, request, retire };
}

for (const currency of ["USD", "MXN"] as const) {
  it(`${currency}: returns safe priced receipts, keeping signed-in web, API user and API header carts distinct`, async () => {
    const { db, guest, userId, variantId, text, finish, premium, request } = await store(currency);
    const selections = {
      [text]: { text: "  First  " },
      [finish]: { valueId: premium, priceDeltaInCents: 0 },
    };
    const added = await web.addToCartAction(
      form({
        variantId,
        quantity: 1,
        selectedOptions: JSON.stringify(selections),
        unitPriceInCents: 1,
      }),
    );
    const [row] = await db.select().from(carts).where(eq(carts.guestSessionId, guest));
    expect(row?.userId).toBeNull();
    const [line] = await db.select().from(cartItems).where(eq(cartItems.cartId, row!.id));
    const itemId = line!.id;
    expect(added).toMatchObject({
      ok: true,
      cartItemId: itemId,
      cart: {
        currency,
        itemCount: 1,
        subtotalInCents: 1400,
        items: [
          {
            id: itemId,
            variantId,
            quantity: 1,
            currency,
            unitPriceInCents: 1200,
            optionsDeltaInCents: 200,
            totalPriceInCents: 1400,
            selectedOptions: [
              { optionId: text, text: "First" },
              { optionId: finish, valueId: premium, valueLabel: "Premium", priceDeltaInCents: 200 },
            ],
          },
        ],
      },
    });
    const edited = await web.updateCartItemAction(
      form({ itemId: itemId.toUpperCase(), quantity: 2 }),
    );
    expect(edited).toMatchObject({
      ok: true,
      cart: { itemCount: 2, subtotalInCents: 2800, items: [{ id: itemId, quantity: 2 }] },
    });
    const cookieRead = await request("GET");
    expect(cookieRead.headers.get("X-Cart-Id")).toBe(row!.id);
    expect(await cookieRead.json()).toMatchObject({
      data: { itemCount: 2, subtotalInCents: 2800 },
    });
    const header = await cart.getOrCreateGuestCart(randomUUID());
    const headerRead = await request("GET", undefined, { header: header.toUpperCase() });
    expect(headerRead.headers.get("X-Cart-Id")).toBe(header);
    const userAdd = await request(
      "POST",
      { variantId, unitPriceInCents: 1, selectedOptions: selections },
      { header, user: true },
    );
    const { data } = await userAdd.json();
    expect(data).toMatchObject({ userId, currency, subtotalInCents: 1400 });
    expect([header, row!.id]).not.toContain(data.cartId);
    expect(JSON.stringify(data)).not.toContain(guest);
    const removed = await web.removeCartItemAction(form({ itemId }));
    expect(removed).toMatchObject({
      ok: true,
      cart: { currency, items: [], itemCount: 0, subtotalInCents: 0 },
    });
    for (const receipt of [added, edited, removed, await web.readCartAction()]) {
      const encoded = JSON.stringify(receipt);
      // Safe web snapshots may carry the cart id and user id needed for
      // revision reconciliation, but never a session secret or internal id.
      expect(encoded).not.toMatch(/guestSessionId|bookingId|checkoutOrderId/);
      expect(encoded).not.toContain(guest);
    }
    expect((await cart.getCart(data.cartId))?.itemCount).toBe(1);
  });

  it(`${currency}: serializes customized sibling adds and edits against four available, including uppercase aliases`, async () => {
    const { guest, variantId, text, request } = await store(currency);
    const add = (label: string, quantity: number, id: string = variantId) => ({
      variantId: id,
      quantity,
      selectedOptions: { [text]: { text: label } },
    });
    const created = await cart.addItemForGuestSession(guest, add("First", 2));
    const a = created.cartItemId;
    const results = await Promise.all([
      request("POST", add("Second", 2)),
      request("POST", add("Third", 2, variantId.toUpperCase())),
    ]);
    expect(results.map((r) => r.status).sort()).toEqual([200, 409]);
    const id = created.cartId;
    const before = await cart.getCart(id);
    expect(before?.itemCount).toBe(4);
    const b = before!.items.find((line) => line.id !== a)!.id;
    const refusal = await request("POST", add("First", 1, variantId.toUpperCase()));
    expect(refusal.status).toBe(409);
    expect(await refusal.json()).toMatchObject({ error: { code: "insufficient_stock" } });
    expect(await cart.getCart(id)).toEqual(before);
    await cart.updateItemQuantity(id, a, 1);
    const edits = await Promise.all([
      request("PATCH", { itemId: a, quantity: 2 }),
      request("PATCH", { itemId: b, quantity: 3 }),
    ]);
    expect(edits.map((r) => r.status).sort()).toEqual([200, 409]);
    expect((await cart.getCart(id))?.itemCount).toBe(4);
  });

  it(`${currency}: merges normalized aliases, rejects ambiguous keys and refuses deleted UUIDs even after replacement`, async () => {
    const { guest, variantId, text, finish, premium, request } = await store(currency);
    const input = {
      variantId,
      selectedOptions: { [text]: { text: "First" }, [finish]: { valueId: premium } },
    };
    const initial = await cart.addItemForGuestSession(guest, input);
    const alias = {
      variantId: variantId.toUpperCase(),
      selectedOptions: {
        [finish.toUpperCase()]: { valueId: premium.toUpperCase() },
        [text.toUpperCase()]: { text: " First " },
      },
    };
    const result = await request("POST", alias);
    expect(result.status).toBe(200);
    expect((await result.json()).data).toMatchObject({
      items: [{ id: initial.cartItemId, quantity: 2, totalPriceInCents: 2800 }],
    });
    expect(
      (
        await request("POST", {
          variantId,
          selectedOptions: { ...input.selectedOptions, ...alias.selectedOptions },
        })
      ).status,
    ).toBe(400);
    await cart.removeItem(initial.cartId, initial.cartItemId);
    const replacement = await cart.addItemForGuestSession(guest, input);
    expect(initial.cartItemId).not.toBe(replacement.cartItemId);
    const stale = form({
      itemId: initial.cartItemId,
      variantId,
      quantity: 3,
      selectedOptions: JSON.stringify(input.selectedOptions),
    });
    expect(await web.updateCartItemAction(stale)).toMatchObject({ ok: false, code: "not_found" });
    expect(await web.removeCartItemAction(stale)).toMatchObject({ ok: false, code: "not_found" });
    expect((await request("DELETE", { itemId: initial.cartItemId })).status).toBe(404);
    expect(await cart.getCart(initial.cartId)).toEqual(replacement.cart);
  });

  it(`${currency}: no partial totals, relabeling or changes on incompatible add, edit, read or merge`, async () => {
    const { db, guest, userId, variantId, request } = await store(currency);
    const source = await cart.addItemForGuestSession(guest, { variantId });
    const target = await cart.addItemForUser(userId, { variantId });
    const ids = [source.cartId, target.cartId];
    await db
      .update(carts)
      .set({ currency: currency === "USD" ? "MXN" : "USD" })
      .where(eq(carts.id, source.cartId));
    const snapshot = async () => ({
      owners: await db.select().from(carts).where(inArray(carts.id, ids)).orderBy(carts.id),
      lines: await db
        .select()
        .from(cartItems)
        .where(inArray(cartItems.cartId, ids))
        .orderBy(cartItems.id),
    });
    const before = await snapshot();
    const error = { code: "currency_mismatch" };
    expect(await (await request("GET")).json()).toEqual({ error: expect.objectContaining(error) });
    expect(await web.addToCartAction(form({ variantId }))).toMatchObject({ ok: false, ...error });
    expect(
      await web.updateCartItemAction(form({ itemId: source.cartItemId, quantity: 2 })),
    ).toMatchObject({ ok: false, ...error });
    await expect(cart.mergeGuestCart(guest, userId)).rejects.toMatchObject(error);
    expect(await snapshot()).toEqual(before);
  });
}

it("blocks retired web/API adds and increases; refuses a merge on either side without losing either cart", async () => {
  const { db, guest, userId, variantId, request, retire } = await store();
  const source = await cart.addItemForGuestSession(guest, { variantId });
  const target = await cart.addItemForUser(userId, { variantId });
  const itemId = source.cartItemId;
  await retire();
  const snapshot = async () =>
    db.select().from(cartItems).where(eq(cartItems.variantId, variantId)).orderBy(cartItems.id);
  const before = await snapshot();
  expect(await web.addToCartAction(form({ variantId }))).toMatchObject({
    ok: false,
    code: "not_found",
  });
  expect((await request("POST", { variantId })).status).toBe(404);
  expect(await web.updateCartItemAction(form({ itemId, quantity: 2 }))).toMatchObject({
    ok: false,
    code: "variant_inactive",
  });
  const increase = await request("PATCH", { itemId, quantity: 2 });
  expect(increase.status).toBe(409);
  expect(await increase.json()).toMatchObject({
    error: { code: "variant_inactive", details: { variantId } },
  });
  await expect(cart.mergeGuestCart(guest, userId)).rejects.toMatchObject({
    code: "variant_inactive",
  });
  expect(await snapshot()).toEqual(before);
  expect(await web.removeCartItemAction(form({ itemId }))).toMatchObject({
    ok: true,
    cart: { items: [] },
  });
  await expect(cart.mergeGuestCart(guest, userId)).rejects.toMatchObject({
    code: "variant_inactive",
  });
  expect((await request("DELETE", { itemId: target.cartItemId }, { user: true })).status).toBe(200);
  expect(await snapshot()).toEqual([]);
});

let nextSlot = 0;
async function bookingStore() {
  const shop = await store("USD", true);
  const { variantId, request, db } = shop;
  const window = () => {
    const start = new Date(Date.UTC(2099, 0, ++nextSlot, 12));
    return {
      variantId,
      scheduledStartAt: start.toISOString(),
      scheduledEndAt: new Date(+start + 1800000).toISOString(),
    };
  };
  const hold = async () => {
    const { scheduledStartAt: start, scheduledEndAt: end } = window();
    const result = await picker.reserveBookingSlotAction(form({ variantId, start, end }));
    expect(result.success).toBe(true);
    return result.bookingNumber!;
  };
  const read = (number: string) =>
    db.query.bookings.findFirst({ where: eq(bookings.bookingNumber, number) });
  const lines = () => db.select().from(cartItems).where(eq(cartItems.variantId, variantId));
  const attach = async (transport: "web" | "api", bookingNumber: string) => {
    const body = { variantId: variantId.toUpperCase(), bookingNumber, quantity: 1 };
    if (transport === "web") return web.addToCartAction(form(body));
    const res = await request("POST", body, { user: true });
    const { data, error } = await res.json();
    if (error) expect(res.status).toBe(409);
    return error ? { ok: false, code: error.code, ...error.details } : { ok: true, cart: data };
  };
  return { ...shop, window, hold, read, lines, attach };
}

it("does not offer or reserve a retired booking through web or API", async () => {
  const { window, variantId, retire, request, db } = await bookingStore();
  const input = window();
  const slotsRoute = (await import("@/app/api/v1/booking/slots/route")).GET;
  const query = new URLSearchParams({
    variantId,
    start: input.scheduledStartAt,
    end: input.scheduledEndAt,
  });
  const lookup = () =>
    slotsRoute(new NextRequest(`http://localhost:3000/api/v1/booking/slots?${query}`), context);
  expect(await (await lookup()).json()).toMatchObject({ meta: { count: 1 } });
  await retire();
  expect((await lookup()).status).toBe(404);
  const res = await request("POST", input, { user: true, hold: true });
  expect(res.status).toBe(404);
  expect(
    await picker.reserveBookingSlotAction(
      form({ variantId, start: input.scheduledStartAt, end: input.scheduledEndAt }),
    ),
  ).toMatchObject({ success: false, code: "not_found" });
  const slots = await picker.getAvailableBookingSlotsAction(
    variantId,
    input.scheduledStartAt,
    input.scheduledEndAt,
  );
  expect(slots.slots).toEqual([]);
  expect(await db.select().from(bookings).where(eq(bookings.variantId, variantId))).toEqual([]);
});

for (const transport of ["web", "api"] as const) {
  it(`${transport}: retirement after the hold releases only that provisional reservation, not another or a replay`, async () => {
    const { hold, read, lines, retire, attach } = await bookingStore();
    const linked = await hold();
    expect(await attach(transport, linked)).toMatchObject({
      ok: true,
      cart: { items: [{ bookingNumber: linked, quantity: 1 }] },
    });
    const before = await lines();
    const pending = await hold(),
      other = await hold();
    await retire();
    expect(await attach(transport, pending)).toMatchObject({
      ok: false,
      code: "booking_cart_add_failed",
      holdReleased: true,
    });
    expect(await read(pending)).toMatchObject({
      status: "cancelled",
      cancelReason: "cart_add_failed",
      cartItemId: null,
    });
    expect(await attach(transport, linked)).toMatchObject({ ok: false, code: "booking_conflict" });
    expect(await read(linked)).toMatchObject({ status: "pending", cartItemId: before[0]!.id });
    expect(await read(other)).toMatchObject({ status: "pending", cartItemId: null });
    expect(await lines()).toEqual(before);
  });

  it(`${transport}: expiry is not authorization to release a slot; failed compensation preserves the known rollback`, async () => {
    const { db, variantId, hold, attach, read, lines, retire } = await bookingStore();
    const expired = await hold(),
      pending = await hold();
    await db
      .update(bookings)
      .set({ createdAt: new Date(Date.now() - 16 * 60000) })
      .where(eq(bookings.bookingNumber, expired));
    expect(await attach(transport, expired)).toMatchObject({ ok: false, code: "booking_conflict" });
    await retire();
    // Only in this disposable database: force the separate recovery write to fail.
    const sql = fixture.client;
    await sql`create or replace function fail_release() returns trigger language plpgsql as $$
      begin raise exception 'fixture recovery error'; end $$`;
    await sql`create trigger reject_release before update of status on bookings for each row execute function fail_release()`;
    try {
      expect(await attach(transport, pending)).toMatchObject({
        ok: false,
        code: "booking_cart_add_failed",
        holdReleased: false,
      });
    } finally {
      await sql`drop trigger reject_release on bookings`;
    }
    expect(await lines()).toEqual([]);
    expect(
      await db
        .select()
        .from(bookings)
        .where(and(eq(bookings.variantId, variantId), eq(bookings.status, "pending"))),
    ).toHaveLength(2);
    for (const number of [expired, pending])
      expect(await read(number)).toMatchObject({ status: "pending", cartItemId: null });
  });
}

it("a sign-in or booking number never authorizes someone else's provisional hold", async () => {
  const { hold, read, lines, variantId, window, request, userId } = await bookingStore();
  const number = await hold();
  const before = await read(number);
  cookies.delete("commerce_session_user");
  const input = window();
  expect(
    await picker.reserveBookingSlotAction(
      form({ variantId, start: input.scheduledStartAt, end: input.scheduledEndAt }),
    ),
  ).toMatchObject({ success: false, code: "authentication_required" });
  expect((await request("POST", input, { hold: true })).status).toBe(401);
  const add = { variantId, bookingNumber: number };
  expect((await request("POST", add)).status).toBe(401);
  expect(await web.addToCartAction(form(add))).toMatchObject({ ok: false, code: "forbidden" });
  const other = await store();
  expect(await web.addToCartAction(form(add))).toMatchObject({ ok: false, code: "not_found" });
  expect((await other.request("POST", add, { user: true })).status).toBe(404);
  await expect(
    cart.addItemForUser(other.userId, { variantId }, { userId, bookingNumber: number }),
  ).rejects.toMatchObject({ code: "forbidden" });
  expect(await read(number)).toEqual(before);
  expect(await lines()).toEqual([]);
});

it("two stale tabs racing to link the same hold create a single line and preserve that exact reference through checkout and replay", async () => {
  const { hold, read, lines, attach, userId } = await bookingStore();
  const pending = await hold(),
    other = await hold();
  const outcomes = await Promise.all([attach("web", pending), attach("api", pending)]);
  expect(outcomes.filter((result) => result.ok)).toHaveLength(1);
  expect(outcomes.find((result) => !result.ok)).toMatchObject({ code: "booking_conflict" });
  const saved = await lines();
  expect(saved).toHaveLength(1);
  const [line] = saved;
  expect(await read(pending)).toMatchObject({ userId, status: "pending", cartItemId: line!.id });
  const address = {
    fullName: "Fixture",
    line1: "Calle 1",
    city: "Nogales",
    state: "Sonora",
    postalCode: "84000",
    country: "MX",
  };
  const { orderService } = await import("@/modules/orders/service");
  const input = {
    userId,
    cartId: line!.cartId,
    shippingAddress: address,
    billingAddress: address,
    clearCart: false,
    idempotencyKey: randomUUID(),
  };
  await expect(orderService.checkout({ ...input, userId: staff })).rejects.toMatchObject({
    code: "booking_conflict",
  });
  const order = await orderService.checkout(input);
  const again = await orderService.checkout(input);
  expect(again.id).toBe(order.id);
  const savedOrder = await orderService.getOrderById(again.id);
  expect(savedOrder?.items).toHaveLength(1);
  expect(await read(pending)).toMatchObject({
    userId,
    status: "pending",
    cartItemId: line!.id,
    orderId: order.id,
    orderItemId: savedOrder!.items[0]!.id,
  });
  expect(await read(other)).toMatchObject({
    status: "pending",
    cartItemId: null,
    orderId: null,
    orderItemId: null,
  });
});

for (const transport of ["web", "api"] as const) {
  it(`${transport}: lost COMMIT acknowledgement never compensates an accepted booking`, async () => {
    const { db, variantId, hold, read, lines, request, attach } = await bookingStore();
    const bookingNumber = await hold();
    const run = db.transaction.bind(db);
    const lost = vi.spyOn(db, "transaction").mockImplementationOnce(async (callback, options) => {
      await run(callback, options);
      throw new Error("fixture acknowledgement lost");
    });
    const input = { variantId, bookingNumber };
    try {
      if (transport === "web") {
        expect(await web.addToCartAction(form(input))).toEqual({
          ok: false,
          code: "cart_outcome_unknown",
        });
      } else {
        const response = await request("POST", input, { user: true });
        expect(response.status).toBe(500);
        expect(await response.json()).toEqual({
          error: { code: "internal_error", message: enMessages.ApiErrors.internal_error },
        });
      }
      expect(lost).toHaveBeenCalledTimes(1);
    } finally {
      lost.mockRestore();
    }
    const saved = await lines();
    expect(saved).toHaveLength(1);
    const state =
      transport === "web"
        ? await web.readCartAction()
        : { cart: (await (await request("GET", undefined, { user: true })).json()).data };
    expect(state).toMatchObject({
      cart: { items: [{ id: saved[0]!.id, bookingNumber, quantity: 1 }] },
    });
    expect(await attach(transport, bookingNumber)).toMatchObject({
      ok: false,
      code: "booking_conflict",
    });
    expect(await read(bookingNumber)).toMatchObject({
      cartItemId: saved[0]!.id,
      status: "pending",
      orderId: null,
    });
    expect(await lines()).toEqual(saved);
  });
}

it("a reservation started during an uncommitted retirement waits and rejects after the editor wins", async () => {
  const { db, request, window, variantId } = await bookingStore();
  const sql = fixture.client;
  let response!: Promise<Response>;
  try {
    await sql.begin(async (tx) => {
      const [writer] =
        await tx`update product_variants set is_active=false where id=${variantId} returning pg_backend_pid() as pid`;
      response = request("POST", window(), { user: true, hold: true });
      await vi.waitFor(
        async () => {
          const waiting =
            await sql`select query from pg_stat_activity where datname=current_database() and ${writer!.pid}=any(pg_blocking_pids(pid))`;
          expect(waiting).toHaveLength(1);
          expect(waiting[0]!.query).toMatch(/from "product_variants".*for share/i);
        },
        { timeout: 4000 },
      );
    });
  } finally {
    await response;
  }
  expect((await response).status).toBe(404);
  expect(await db.select().from(bookings).where(eq(bookings.variantId, variantId))).toEqual([]);
});

it("read and stale edit actions neither create a basket nor reuse a user-owned row by guest cookie", async () => {
  const { guest, db, userId, variantId, request } = await store();
  const all = () => db.select().from(carts).where(eq(carts.guestSessionId, guest));
  const existing = await cart.addItemForUser(userId, { variantId });
  await db.update(carts).set({ guestSessionId: guest }).where(eq(carts.id, existing.cartId));
  const before = await all();
  expect(await web.readCartAction()).toEqual({ ok: true, cart: null });
  expect(await web.removeCartItemAction(form({ itemId: existing.cartItemId }))).toMatchObject({
    ok: false,
    code: "not_found",
  });
  expect(await all()).toEqual(before);
  expect((await request("GET", undefined, { header: existing.cartId })).status).toBe(404);
  const res = await request("GET");
  expect(res.status).toBe(200);
  expect((await res.json()).data).toMatchObject({ itemCount: 0, userId: null });
  expect(res.headers.get("X-Cart-Id")).not.toBe(existing.cartId);
  expect(await cart.getCart(existing.cartId)).toMatchObject({
    items: [{ id: existing.cartItemId }],
  });
});

it("normalizes reservation owner UUIDs without normalizing opaque guest IDs", async () => {
  const { hold, variantId, read, guest, userId } = await bookingStore();
  const bookingNumber = await hold();
  const attached = await cart.addItemForGuestSession(
    guest,
    { variantId: variantId.toUpperCase() },
    {
      authenticatedUserId: userId,
      bookingReservation: { userId: userId.toUpperCase(), bookingNumber },
    },
  );
  expect(await read(bookingNumber)).toMatchObject({ userId, cartItemId: attached.cartItemId });
  expect(await cart.findGuestCartId(guest.toUpperCase())).toBeNull();
});

// Observe two independent waiters on the same advisory key, not just a delay
// during which one client might not have connected yet. This fixture has four
// connections: gate, two writers, observer.
for (const owner of ["guest", "user"] as const) {
  it(`${owner}: two get-or-create callers block on one owner and return the same new cart`, async () => {
    const { guest, userId, db } = await store();
    const sql = fixture.client;
    const key = `cart:${owner}:${owner === "guest" ? guest : userId}`;
    const create = (upper: boolean) =>
      owner === "guest"
        ? cart.getOrCreateGuestCart(guest)
        : cart.getOrCreateUserCart(upper ? userId.toUpperCase() : userId);
    const pending: Promise<string>[] = [];
    try {
      await sql.begin(async (tx) => {
        const [gate] =
          await tx`select pg_backend_pid() as pid, pg_advisory_xact_lock(hashtextextended(${key},0))`;
        pending.push(create(false), create(true));
        void Promise.allSettled(pending);
        await vi.waitFor(
          async () => {
            const blocked =
              await sql`select pid from pg_stat_activity where datname=current_database()
            and wait_event='advisory' and ${gate!.pid}=any(pg_blocking_pids(pid))`;
            expect(new Set(blocked.map((row) => row.pid)).size).toBe(2);
          },
          { timeout: 4000 },
        );
      });
    } finally {
      await Promise.allSettled(pending);
    }
    const [first, second] = await Promise.all(pending);
    expect(first).toBe(second);
    const rows = await db
      .select({ id: carts.id })
      .from(carts)
      .where(owner === "guest" ? eq(carts.guestSessionId, guest) : eq(carts.userId, userId));
    expect(rows).toEqual([{ id: first }]);
  });
}

it("a valid attachment between rollback and compensation cannot be cancelled by the losing request", async () => {
  const { db, variantId, hold, read, lines, attach } = await bookingStore();
  const number = await hold();
  // Only schedule the second request. Use the actual transaction and wait
  // until the failing quantity-two add has rolled back before it runs.
  const run = db.transaction.bind(db);
  const race = vi.spyOn(db, "transaction").mockImplementationOnce(async (callback, options) => {
    try {
      return await run(callback, options);
    } catch (failure) {
      expect(await attach("api", number)).toMatchObject({ ok: true });
      throw failure;
    }
  });
  try {
    expect(
      await web.addToCartAction(form({ variantId, quantity: 2, bookingNumber: number })),
    ).toEqual({
      ok: false,
      code: "booking_cart_add_failed",
      holdReleased: false,
    });
  } finally {
    race.mockRestore();
  }
  const saved = await lines();
  expect(saved).toMatchObject([{ quantity: 1 }]);
  expect(await read(number)).toMatchObject({
    status: "pending",
    cartItemId: saved[0]!.id,
    cancelReason: null,
  });
});

it("a booking merge preserves the owned hold and line UUID, and refuses a different customer", async () => {
  const { guest, userId, hold, read, lines, attach } = await bookingStore();
  const number = await hold();
  expect(await attach("web", number)).toMatchObject({ ok: true });
  const [line] = await lines();
  const before = await read(number);
  const other = await store();
  await expect(cart.mergeGuestCart(guest, other.userId)).rejects.toMatchObject({
    code: "booking_conflict",
  });
  expect(await lines()).toEqual([line]);
  expect(await read(number)).toEqual(before);
  const id = await cart.mergeGuestCart(guest, userId.toUpperCase());
  expect(await cart.findGuestCartId(guest)).toBeNull();
  expect(await cart.getCart(id)).toMatchObject({
    userId,
    items: [{ id: line!.id, bookingNumber: number, quantity: 1 }],
  });
  expect(await read(number)).toEqual(before);
});

it.each(["POST", "PATCH"] as const)(
  "%s waits for an in-flight stock reduction before accepting an increase",
  async (method) => {
    const { guest, variantId, request } = await store();
    const original = await cart.addItemForGuestSession(guest, { variantId });
    const sql = fixture.client;
    let response!: Promise<Response>;
    try {
      await sql.begin(async (tx) => {
        const [stock] =
          await tx`update inventory_levels set total_stock=1, available_stock=1 where variant_id=${variantId} returning pg_backend_pid() as pid`;
        response =
          method === "POST"
            ? request(method, { variantId })
            : request(method, { itemId: original.cartItemId, quantity: 2 });
        await vi.waitFor(
          async () => {
            const waiting =
              await sql`select query from pg_stat_activity where datname=current_database() and ${stock!.pid}=any(pg_blocking_pids(pid))`;
            expect(waiting).toHaveLength(1);
            expect(waiting[0]!.query).toMatch(/from "inventory_levels".*order by.*for share/i);
          },
          { timeout: 4000 },
        );
      });
    } finally {
      await response;
    }
    expect((await response).status).toBe(409);
    expect(await (await response).json()).toMatchObject({
      error: { code: "insufficient_stock", details: { available: 1, requested: 2 } },
    });
    expect((await cart.getCart(original.cartId))?.items).toMatchObject([
      { id: original.cartItemId, quantity: 1 },
    ]);
  },
);
