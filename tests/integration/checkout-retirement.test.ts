import { randomUUID } from "node:crypto";
import { NextRequest } from "next/server";
import { eq, inArray } from "drizzle-orm";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import {
  bookings,
  cartItems,
  carts,
  inventoryLevels,
  orders,
  payments,
  products,
  productVariants,
  users,
} from "@/infrastructure/db/schema";
import { seedLegalDefaults } from "@/modules/compliance/seed";
import { stableCheckoutIdempotencyKey } from "@/modules/payments/checkout";
import { createDisposableDatabase } from "../helpers/disposable-database";
import { fixtureCategoryId, freshImportReceipt } from "../helpers/catalog-fixtures";

// Real migrations, catalog writers, API handlers, cart, order and inventory services.
// Eligible checkout requires a configured provider. Only the HTTP session reply
// is synthetic; no payment traffic leaves this process.
let fixture: Awaited<ReturnType<typeof createDisposableDatabase>>;
const actorId = randomUUID();
const address = {
  fullName: "Fixture",
  line1: "Calle 1",
  city: "Nogales",
  state: "Sonora",
  postalCode: "84000",
  country: "MX",
};
const context = { params: Promise.resolve({}) };

beforeAll(async () => {
  vi.resetModules();
  fixture = await createDisposableDatabase();
  await fixture.migrateThrough();
  await fixture.configureCheckout("USD");
  const db = fixture.connection;
  await seedLegalDefaults(db);
  await db.insert(users).values({ id: actorId, role: "admin", email: "editor@merchant.test" });
  vi.doMock("@/infrastructure/db/client", () => ({ db, sql: fixture.client }));
  vi.stubEnv("STRIPE_SECRET_KEY", "");
  vi.stubEnv("CONEKTA_PRIVATE_KEY", "");
  vi.stubEnv("EMAIL_PROVIDER", "mailpit");

  // A barrier *after* the winning write, inside its actual transaction. Only
  // our disposable DB has these triggers. No sleeps, changes to application
  // transactions or assertions based on which promise finishes first.
  const sql = fixture.client;
  await sql`create function hold_writer() returns trigger language plpgsql as $$
    begin
      perform pg_advisory_xact_lock(275, TG_ARGV[0]::integer);
      return new;
    end $$`;
  await sql`create trigger hold_retirement after update of is_active on product_variants
    for each row when (old.is_active and not new.is_active) execute function hold_writer('1')`;
  await sql`create trigger hold_order after insert on orders
    for each row execute function hold_writer('2')`;
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  vi.stubEnv("STRIPE_SECRET_KEY", "");
});
afterAll(async () => {
  vi.unstubAllEnvs();
  vi.doUnmock("@/infrastructure/db/client");
  vi.resetModules();
  await fixture?.close();
});

/** Exercise the real adapter and persistence against the expected USD checkout total. */
function captureCheckout(expectedTotal: number) {
  vi.stubEnv("STRIPE_SECRET_KEY", "fixture-only");
  const transport = vi.fn(async (url: string, init: RequestInit) => {
    if (url !== "https://api.stripe.com/v1/checkout/sessions" || init.method !== "POST") {
      throw new Error("Unexpected provider request");
    }
    return Response.json({
      id: `cs_test_${randomUUID()}`,
      amount_total: expectedTotal,
      currency: "usd",
      url: "https://checkout.example.test/session",
    });
  });
  // A signed success also queues local confirmation mail. Allow only loopback
  // Mailpit through. Every other request must hit the provider assertion above.
  const send = globalThis.fetch;
  const mail = `${process.env.MAILPIT_URL || "http://localhost:8026"}/api/v1/send`;
  vi.stubGlobal("fetch", (url: string, init: RequestInit) =>
    url === mail && ["localhost", "127.0.0.1", "[::1]"].includes(new URL(mail).hostname)
      ? send(url, init)
      : transport(url, init),
  );
  return transport;
}

async function prepare(mixed = true) {
  const db = fixture.connection;
  const { cartService } = await import("@/modules/cart/service");
  const { POST } = await import("@/app/api/v1/checkout/route");
  const { orderService } = await import("@/modules/orders/service");
  const id = randomUUID();
  const product = {
    title: "Original title",
    slug: `test-${id}`,
    categoryId: await fixtureCategoryId(db),
  };
  await db.insert(products).values({ ...product, id });
  const variant = (name: string, variantId: string) => ({
    id: variantId,
    name,
    sku: `${name}-${id}`,
    priceInCents: 1200,
    currency: "USD" as const,
  });
  // Insert and submit the admin edit in descending UUID order, not lock order.
  const ids = [randomUUID(), randomUUID()].sort();
  const target = variant("Target", ids[1]!);
  const other = variant("Other", ids[0]!);
  const variants = [target, other];
  await db.insert(productVariants).values(variants.map((v) => ({ ...v, productId: id })));
  await db
    .insert(inventoryLevels)
    .values(variants.map((v) => ({ variantId: v.id, availableStock: 4, totalStock: 4 })));
  const cartId = randomUUID();
  const guestSessionId = randomUUID();
  const guestEmail = `${id}@merchant.test`;
  await db.insert(carts).values({ id: cartId, guestSessionId, currency: "USD" });
  if (mixed) await cartService.addItem(cartId, { variantId: other.id, quantity: 1 });
  const cart = await cartService.addItem(cartId, { variantId: target.id, quantity: 2 });
  const orderInput = {
    cartId,
    guestEmail,
    shippingAddress: address,
    billingAddress: address,
    clearCart: false,
    idempotencyKey: stableCheckoutIdempotencyKey(cartId, cart!.items),
  };
  const submit = () =>
    POST(
      new NextRequest("http://localhost:3000/api/v1/checkout", {
        method: "POST",
        headers: { "X-Cart-Id": cartId, "Content-Type": "application/json" },
        body: JSON.stringify({
          guestEmail,
          shippingAddress: address,
          acceptPrivacy: true,
          acceptTerms: true,
        }),
      }),
      context,
    );
  const snapshot = async () => ({
    lines: await db
      .select()
      .from(cartItems)
      .where(eq(cartItems.cartId, cartId))
      .orderBy(cartItems.id),
    stock: await db
      .select()
      .from(inventoryLevels)
      .where(inArray(inventoryLevels.variantId, [target.id, other.id]))
      .orderBy(inventoryLevels.variantId),
    purchases: await db.select().from(orders).where(eq(orders.guestEmail, guestEmail)),
    payments: await db.select({ id: payments.id }).from(payments).orderBy(payments.id),
    bookings: await db
      .select({ id: bookings.id })
      .from(bookings)
      .where(inArray(bookings.variantId, [target.id, other.id])),
  });
  return { id, product, target, other, cartId, submit, snapshot, orderInput, orderService };
}

type Basket = Awaited<ReturnType<typeof prepare>>;

async function planRetirement(writer: "admin" | "import", { id, product, target, other }: Basket) {
  const edited = { ...product, title: "Updated title" };
  if (writer === "admin") {
    const { catalogService } = await import("@/modules/catalog/service");
    return async () => {
      await catalogService.updateProduct(id, {
        ...edited,
        variants: [
          { ...target, isActive: false },
          { ...other, id: other.id.toUpperCase() },
        ],
      });
    };
  }
  // Full replacement through the real preview/commit path: omit Target.
  const { commitCatalogImport, previewCatalogImport } =
    await import("@/modules/catalog/import/service");
  const { name, sku, priceInCents, currency } = other;
  const file = {
    filename: "products.json",
    text: JSON.stringify([{ ...edited, variants: [{ name, sku, priceInCents, currency }] }]),
  };
  const preview = await previewCatalogImport(file);
  expect(preview).toMatchObject({ ok: true, deactivations: [{ variantId: target.id }] });
  return async () => {
    const result = await commitCatalogImport({
      ...file,
      actorId,
      previewId: randomUUID(),
      expectedPlanHash: preview.planHash,
      confirmDeactivations: true,
    });
    expect(freshImportReceipt(result)).toMatchObject({
      ok: true,
      deactivatedVariants: 1,
      issues: [],
    });
  };
}

async function expectBlocked(response: Response, cart: Basket) {
  expect(response.status).toBe(409);
  expect(await response.json()).toEqual({
    error: {
      code: "variant_inactive",
      message: "Remove the unavailable variant from your cart to continue.",
      details: { variantId: cart.target.id },
    },
  });
}

it.each([false, true])(
  "rejects an inactive selection before payment (mixed cart: %s); removal works",
  async (mixed) => {
    const cart = await prepare(mixed);
    const db = fixture.connection;
    await db
      .update(productVariants)
      .set({ isActive: false })
      .where(
        mixed ? eq(productVariants.id, cart.target.id) : eq(productVariants.productId, cart.id),
      );
    const before = await cart.snapshot();
    const { paymentService } = await import("@/modules/payments/service");
    const create = vi.spyOn(paymentService, "createPaymentSession");
    const persist = vi.spyOn(paymentService, "persistPaymentSession");
    const network = vi.fn(async () => {
      throw new Error("No provider permitted");
    });
    vi.stubGlobal("fetch", network);
    vi.stubEnv("STRIPE_SECRET_KEY", "fixture-only");
    await expectBlocked(await cart.submit(), cart);
    expect(create).not.toHaveBeenCalled();
    expect(persist).not.toHaveBeenCalled();
    expect(network).not.toHaveBeenCalled();
    expect(await cart.snapshot()).toEqual(before);
    const itemId = before.lines.find((line) => line.variantId === cart.target.id)!.id;
    const { DELETE } = await import("@/app/api/v1/cart/route");
    const removal = await DELETE(
      new NextRequest("http://localhost:3000/api/v1/cart", {
        method: "DELETE",
        headers: { "X-Cart-Id": cart.cartId, "Content-Type": "application/json" },
        body: JSON.stringify({ itemId }),
      }),
      context,
    );
    expect(removal.status).toBe(200);
    expect((await cart.snapshot()).lines).toEqual(
      before.lines.filter((line) => line.id !== itemId),
    );
    if (mixed) {
      const transport = captureCheckout(1200 + 192 + 500);
      const accepted = await cart.submit();
      expect(accepted.status).toBe(200);
      expect((await accepted.json()).data.paymentStatus).toBe("session_created");
      expect(transport).toHaveBeenCalledTimes(1);
      const after = await cart.snapshot();
      expect(after.purchases).toHaveLength(1);
      expect(after.lines).toEqual([]);
      expect(after.stock.find((row) => row.variantId === cart.other.id)).toMatchObject({
        availableStock: 3,
        reservedStock: 1,
      });
      expect(after.stock.find((row) => row.variantId === cart.target.id)).toMatchObject({
        availableStock: 4,
        reservedStock: 0,
      });
    }
  },
);

it.each(["paid", "cancelled"] as const)(
  "retire after reservation: allow a %s transition, recheck only a fresh attempt",
  async (status) => {
    const cart = await prepare();
    const order = await cart.orderService.checkout(cart.orderInput);
    const retire = await planRetirement("admin", cart);
    await retire();
    if (status === "paid") {
      // Apply the local inventory/status transition, not a provider event.
      const { inventoryService } = await import("@/modules/inventory/service");
      const saved = await cart.orderService.getOrderById(order.id);
      await fixture.connection.transaction(async (tx) => {
        await inventoryService.commitStock(
          saved!.items.map(({ variantId, quantity }) => {
            if (!variantId) throw new Error("Retirement must preserve the order reference");
            return { variantId, quantity };
          }),
          tx,
        );
        await cart.orderService.updateOrderStatus(order.id, "paid", tx);
      });
    } else {
      expect(await cart.orderService.cancelPendingOrderAndReleaseStock(order.id)).toBe(true);
    }
    const before = await cart.snapshot();
    expect(before.purchases).toMatchObject([{ id: order.id, status }]);
    const remaining = status === "paid" ? 2 : 4;
    expect(before.stock.find((row) => row.variantId === cart.target.id)).toMatchObject({
      totalStock: remaining,
      availableStock: remaining,
      reservedStock: 0,
    });
    // No credentials needed for settled replay. Retired cancelled attempts
    // must fail eligibility even with a compatible provider available.
    const transport = status === "cancelled" ? captureCheckout(3600 + 576 + 500) : null;
    const response = await cart.submit();
    if (transport) expect(transport).not.toHaveBeenCalled();
    if (status === "paid") {
      expect(response.status).toBe(200);
      expect((await response.json()).data).toMatchObject({
        orderNumber: order.orderNumber,
        paymentStatus: "already_settled",
      });
    } else await expectBlocked(response, cart);
    expect(await cart.snapshot()).toEqual(before);
  },
);

it("checks the complete set before reserving even part of it, including missing rows", async () => {
  const cart = await prepare();
  const { inventoryService } = await import("@/modules/inventory/service");
  const unavailable = randomUUID();
  const before = await cart.snapshot();
  await expect(
    inventoryService.reserveStock([
      { variantId: cart.target.id, quantity: 1 },
      { variantId: unavailable, quantity: 1 },
    ]),
  ).rejects.toMatchObject({ name: "InsufficientStockError", variantId: unavailable, available: 0 });
  const retire = await planRetirement("admin", cart);
  await retire();
  await expect(
    cart.orderService.checkout({ ...cart.orderInput, clearCart: true }),
  ).rejects.toMatchObject({
    code: "variant_inactive",
    variantId: cart.target.id,
    sku: cart.target.sku,
  });
  expect(await cart.snapshot()).toEqual(before);
});

async function waitingFor(pid: number) {
  return vi.waitFor(
    async () => {
      const rows = await fixture.client`select pid, query, wait_event from pg_stat_activity
      where datname=current_database() and wait_event_type='Lock'
      and ${pid} = any(pg_blocking_pids(pid))`;
      expect(rows).toHaveLength(1);
      return rows[0]!;
    },
    { timeout: 4000 },
  );
}

/** Process a signed event for the saved session only after the competing
 * retirement has committed. Neither success nor expiry may reserve again. */
async function finishRetiredCheckout(
  cart: Basket,
  orderId: string,
  event: "completed" | "expired",
) {
  const { paymentService } = await import("@/modules/payments/service");
  const { StripeAdapter } = await import("@/modules/payments/stripe");
  const { emailService } = await import("@/modules/email/service");
  const notify = vi.spyOn(emailService, "sendOrderConfirmation");
  const sessions = () =>
    fixture.connection.select().from(payments).where(eq(payments.orderId, orderId));
  const pending = await sessions();
  expect(pending).toMatchObject([{ status: "pending", amountInCents: 4676, currency: "USD" }]);
  const rawBody = JSON.stringify({
    id: `evt_${randomUUID()}`,
    type: `checkout.session.${event}`,
    data: {
      object: {
        id: pending[0]!.externalId,
        amount_total: 4676,
        currency: "usd",
        metadata: { orderId },
        // FE-SETTLE evidence contract: settlement needs explicit payment evidence.
        payment_status: event === "completed" ? "paid" : "unpaid",
      },
    },
  });
  const secret = randomUUID();
  const signed = {
    provider: "stripe" as const,
    rawBody,
    secret,
    signatureHeader: StripeAdapter.generateSignatureHeader(rawBody, secret),
  };
  const paid = event === "completed";
  expect(await paymentService.processWebhook(signed)).toMatchObject({ status: "processed" });
  expect(await paymentService.processWebhook(signed)).toMatchObject({
    status: "already_processed",
  });
  // Drain the asynchronous notification before this suite restores fetch or closes its DB.
  expect(notify).toHaveBeenCalledTimes(paid ? 1 : 0);
  if (paid)
    await expect(notify.mock.results[0]!.value).resolves.toMatchObject({
      provider: "mailpit",
      success: true,
    });
  expect(await sessions()).toMatchObject([
    { id: pending[0]!.id, status: paid ? "succeeded" : "failed" },
  ]);
  const final = await cart.snapshot();
  expect(final.purchases).toMatchObject([{ id: orderId, status: paid ? "paid" : "cancelled" }]);
  expect(final.lines).toEqual([]);
  expect(final.bookings).toEqual([]);
  expect(final.stock).toMatchObject(
    [1, 2].map((quantity) => ({
      totalStock: paid ? 4 - quantity : 4,
      availableStock: paid ? 4 - quantity : 4,
      reservedStock: 0,
    })),
  );
}

for (const writer of ["admin", "import"] as const) {
  describe(`${writer} retirement vs API checkout with PostgreSQL lock witnesses`, () => {
    it.each([
      ["retirement", null],
      ["checkout", "completed"],
      ["checkout", "expired"],
    ] as const)("%s commits first; subsequent session event: %s", async (winner, event) => {
      const cart = await prepare();
      const retire = await planRetirement(writer, cart);
      const transport = captureCheckout(3600 + 576 + 500);
      const before = await cart.snapshot();
      expect(before.lines).toHaveLength(2);
      expect(before.stock).toMatchObject(
        [4, 4].map((totalStock) => ({ totalStock, availableStock: 4, reservedStock: 0 })),
      );
      expect(before.purchases).toEqual([]);
      expect(before.bookings).toEqual([]);
      const tasks: Promise<void>[] = [];
      const errors: unknown[] = [];
      let response: Response | undefined;
      function start(operation: typeof winner) {
        const work =
          operation === "retirement"
            ? retire()
            : cart.submit().then((res) => {
                response = res;
              });
        tasks.push(
          work.catch((error: unknown) => {
            errors.push(error);
          }),
        );
      }
      try {
        await fixture.client.begin(async (tx) => {
          const [gate] =
            await tx`select pg_backend_pid() as pid, pg_advisory_xact_lock(275, ${winner === "retirement" ? 1 : 2})`;
          start(winner);
          const first = await waitingFor(gate!.pid);
          expect(first.wait_event).toBe("advisory");
          start(winner === "retirement" ? "checkout" : "retirement");
          const second = await waitingFor(first.pid);
          expect(second.pid).not.toBe(first.pid);
          expect(second.query).toMatch(
            /from "product_variants".*order by "product_variants"\."id"/i,
          );
          expect(second.query).toContain(winner === "retirement" ? "for share" : "for update");
        });
      } finally {
        // Release the barrier even on a failed assertion, then drain both sessions.
        await Promise.all(tasks);
      }
      expect(errors).toEqual([]);
      const current = await fixture.connection
        .select({ id: productVariants.id, active: productVariants.isActive })
        .from(productVariants)
        .where(eq(productVariants.productId, cart.id))
        .orderBy(productVariants.id);
      expect(current).toEqual([
        { id: cart.other.id, active: true },
        { id: cart.target.id, active: false },
      ]);
      if (winner === "retirement") {
        expect(transport).not.toHaveBeenCalled();
        await expectBlocked(response!, cart);
        expect(await cart.snapshot()).toEqual(before);
      } else {
        expect(response!.status).toBe(200);
        const result = (await response!.json()).data;
        expect(result.paymentStatus).toBe("session_created");
        expect(transport).toHaveBeenCalledTimes(1);
        const after = await cart.snapshot();
        expect(after.purchases).toMatchObject([
          { orderNumber: result.orderNumber, status: "pending_payment", totalInCents: 4676 },
        ]);
        expect(after.payments.length - before.payments.length).toBe(1);
        expect(after.bookings).toEqual([]);
        expect(after.lines).toEqual([]);
        expect(after.stock.find((row) => row.variantId === cart.target.id)).toMatchObject({
          availableStock: 2,
          reservedStock: 2,
        });
        expect(after.stock.find((row) => row.variantId === cart.other.id)).toMatchObject({
          availableStock: 3,
          reservedStock: 1,
        });
        const replay = await cart.orderService.checkout(cart.orderInput);
        expect(replay.id).toBe(after.purchases[0]!.id);
        const saved = await cart.orderService.getOrderById(replay.id);
        expect(saved!.items).toHaveLength(2);
        expect(saved!.items.find((item) => item.variantId === cart.target.id)).toMatchObject({
          productTitle: cart.product.title,
          quantity: 2,
          sku: cart.target.sku,
        });
        expect(await cart.snapshot()).toEqual(after);
        await finishRetiredCheckout(cart, replay.id, event);
        expect(transport).toHaveBeenCalledTimes(1);
      }
    });
  });
}

describe("#275 A9: inventory lock order across existing holds and multi-SKU writers", () => {
  it.each(["commitStock", "releaseReservation", "import"] as const)(
    "%s waits on the lower UUID first even with descending input",
    async (operation) => {
      const { inventoryService } = await import("@/modules/inventory/service");
      const { previewCatalogImport, commitCatalogImport } =
        await import("@/modules/catalog/import/service");
      const { target: high, other: low, product, snapshot } = await prepare();
      const ordered = [low, high].map(({ id }) => ({ variantId: id, quantity: 1 }));
      await inventoryService.reserveStock([...ordered, ...ordered]);
      const descending = [...ordered].reverse();
      const file = {
        filename: "stock.json",
        text: JSON.stringify([
          {
            ...product,
            variants: [high, low].map(({ sku, priceInCents, name }) => ({
              sku,
              priceInCents,
              name,
              stock: 6,
            })),
          },
        ]),
      };
      const preview = await previewCatalogImport(file);
      expect(preview.ok).toBe(true);
      const first = async () => {
        if (operation !== "import") return inventoryService[operation](descending);
        const applied = await commitCatalogImport({
          ...file,
          actorId,
          previewId: randomUUID(),
          expectedPlanHash: preview.planHash,
        });
        expect(freshImportReceipt(applied)).toMatchObject({
          ok: true,
          stockChanges: 2,
          issues: [],
        });
      };
      const tasks: Promise<unknown>[] = [];
      const start = (writer: Promise<unknown>) => {
        // Observe an early rejection while the lock witness is polling. Keep
        // the original promise for the all-settled join below.
        void writer.catch(() => {});
        tasks.push(writer);
      };
      try {
        await fixture.client.begin(async (gate) => {
          const [barrier] = await gate`select pg_backend_pid() as pid from inventory_levels
            where variant_id = ${low.id} for update`;
          start(first());
          const blocked = await waitingFor(barrier!.pid);
          // A descending writer owns high while it waits for low. Prove the
          // inversion directly instead of relying on a deadlock timeout.
          const unlocked = await gate`select variant_id from inventory_levels
            where variant_id = ${high.id} for update skip locked`;
          expect.soft(unlocked).toHaveLength(1);
          start(
            operation === "import"
              ? inventoryService.releaseReservation(ordered)
              : inventoryService.reserveStock(ordered),
          );
          expect((await waitingFor(blocked.pid)).pid).not.toBe(blocked.pid);
        });
      } finally {
        const settled = await Promise.allSettled(tasks);
        const errors = settled.flatMap((result) =>
          result.status === "rejected" ? [result.reason] : [],
        );
        if (errors.length) throw new AggregateError(errors, "Inventory writers failed");
      }
      const expected =
        operation === "import"
          ? { totalStock: 6, reservedStock: 1, availableStock: 5 }
          : operation === "commitStock"
            ? { totalStock: 3, reservedStock: 2, availableStock: 1 }
            : { totalStock: 4, reservedStock: 2, availableStock: 2 };
      expect((await snapshot()).stock).toMatchObject([expected, expected]);
    },
  );

  it("aggregates repeated and case-varied UUIDs, then honors settlement and release after retirement", async () => {
    const { inventoryService } = await import("@/modules/inventory/service");
    const cart = await prepare();
    const { target, other } = cart;
    const lines = [target, other, target, other].map(({ id }, i) => ({
      variantId: i < 2 ? id.toUpperCase() : id,
      quantity: 1,
    }));
    await inventoryService.reserveStock(lines);
    const held = { totalStock: 4, reservedStock: 2, availableStock: 2 };
    expect((await cart.snapshot()).stock).toMatchObject([held, held]);
    await (
      await planRetirement("admin", cart)
    )();
    await inventoryService.commitStock(lines.filter((_, index) => index % 2 === 0));
    await inventoryService.releaseReservation(lines.filter((_, index) => index % 2 === 1));
    expect((await cart.snapshot()).stock).toMatchObject([
      { totalStock: 4, reservedStock: 0, availableStock: 4 },
      { totalStock: 2, reservedStock: 0, availableStock: 2 },
    ]);
  });
});
