import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { describe, expect, it, vi } from "vitest";
import {
  bookingConfigs,
  bookings,
  collaboratorAvailability,
  collaboratorProfiles,
  inventoryLevels,
  products,
  productVariants,
  users,
} from "@/infrastructure/db/schema";
import { providerIdempotencyKey } from "@/modules/payments/checkout";
import type { PaymentProviderName } from "@/modules/payments/types";
import { checkoutFixture, hosted, intercept } from "../helpers/checkout-attempt";
import { fixtureCategoryId } from "../helpers/catalog-fixtures";
import { postgresError } from "../helpers/postgres-error";

const fixture = checkoutFixture();
const created = { code: "session_created", redirectUrl: hosted };
const pending = { code: "payment_pending" };
const failed = { code: "payment_failed" };
const unavailable = { code: "payment_not_configured" };

function delayReply(provider: PaymentProviderName) {
  let resume!: (reply: Response) => void;
  const paused = new Promise<Response>((resolve) => {
    resume = resolve;
  });
  const requests = intercept(provider, () => paused);
  return {
    requests,
    reached: () => vi.waitFor(() => expect(requests).toHaveLength(1), { timeout: 5000 }),
    finish: (total: number) => {
      const id = randomUUID();
      resume(
        Response.json(
          provider === "stripe"
            ? { id, amount_total: total, currency: "MXN", url: hosted }
            : { id, amount: total, currency: "MXN", checkout: { url: hosted } },
        ),
      );
    },
    reject: (ambiguous: boolean) =>
      resume(ambiguous ? Response.json(null) : new Response(null, { status: 402 })),
  };
}

for (const provider of ["stripe", "conekta"] as const) {
  for (const transport of ["web", "api"] as const) {
    describe(`R-03 ${provider} MXN ${transport}`, () => {
      it.each(["increase", "replace"])(
        "consumes one unit once after %s, preserving new selections and SKUs",
        async (edit) => {
          const shop = await fixture.basket(provider);
          const { cartId, variantId, lineId: id } = shop;
          await fixture.cart.updateItemQuantity(cartId, id, 1);
          const [start] = await shop.lines();
          const snapshot = [{ id, quantity: 1 }];
          const key = await shop.key();
          const remote = delayReply(provider);
          const first = shop.submit(transport);
          let otherId: string, siblingId: string, retainedId: string;
          try {
            await remote.reached();
            expect(await shop.submit(transport)).toEqual(pending);
            expect(await shop.saved()).toMatchObject([
              {
                order: { totalInCents: 6242 },
                item: { quantity: 1, unitPriceInCents: 4950 },
                payment: null,
              },
            ]);
            if (edit === "replace") await fixture.cart.removeItem(cartId, id);
            await fixture.cart.addItem(cartId, {
              variantId,
              quantity: 1,
              selectedOptions: start!.selectedOptions,
            });
            const [retained] = await shop.lines();
            retainedId = retained!.id;
            expect(retainedId === id).toBe(edit === "increase");
            expect(retained!.quantity).toBe(edit === "increase" ? 2 : 1);
            otherId = (await shop.add(1)).id;
            await fixture.cart.addItem(cartId, { variantId, quantity: 1 });
            const during = await shop.lines();
            expect(during).toHaveLength(3);
            siblingId = during.find((line) => line.id !== retainedId && line.id !== otherId)!.id;
            expect(during.reduce((n, line) => n + line.quantity, 0)).toBe(
              edit === "increase" ? 4 : 3,
            );
          } finally {
            remote.finish(6242);
            await first;
          }
          expect(await first).toEqual(created);
          const saved = await shop.saved();
          expect(saved).toMatchObject([
            {
              order: { status: "pending_payment" },
              payment: { amountInCents: 6242, provider, status: "pending" },
            },
          ]);
          expect(saved[0]!.order.idempotencyKey === key).toBe(true);
          expect(remote.requests).toHaveLength(1);
          expect(remote.requests[0]!.key === providerIdempotencyKey(saved[0]!.order.id)).toBe(true);
          expect(await shop.stock()).toMatchObject({ availableStock: 3, reservedStock: 1 });
          const after = await shop.lines();
          expect(after.map((row) => row.quantity)).toEqual([1, 1, 1]);
          expect(after).toEqual(
            expect.arrayContaining([
              expect.objectContaining({ id: otherId, quantity: 1 }),
              expect.objectContaining({ id: siblingId, variantId, selectedOptions: {} }),
            ]),
          );
          const remainder = after.find((line) => line.id !== siblingId && line.id !== otherId)!;
          expect(remainder).toMatchObject({ variantId, selectedOptions: start!.selectedOptions });
          expect(remainder.id === id).toBe(false);
          if (edit === "replace") expect(remainder.id === retainedId).toBe(true);
          // Stale writes and even concurrent cleanup must not target the remainder.
          await Promise.all([
            fixture.cart.clearCheckoutSnapshot(cartId, snapshot),
            fixture.cart.clearCheckoutSnapshot(cartId, snapshot),
          ]);
          expect(await fixture.cart.updateItemQuantity(cartId, id, 0)).toBeNull();
          expect(await shop.lines()).toEqual(expect.arrayContaining(after));
          expect((await fixture.cart.getCart(cartId))?.subtotalInCents).toBe(9401);
          await fixture.cart.removeItem(cartId, siblingId);
          await fixture.cart.removeItem(cartId, otherId);
          // Exactly the same SKU, options and quantity constitute a *new* basket.
          expect((await shop.key()) === key).toBe(false);
          expect(await shop.submit(transport)).toEqual(created);
          const orders = await shop.saved();
          expect(orders).toHaveLength(2);
          expect(remote.requests).toHaveLength(2);
          expect(remote.requests[0]!.key === remote.requests[1]!.key).toBe(false);
          expect(await shop.lines()).toEqual([]);
          expect(await shop.stock()).toMatchObject({ reservedStock: 2, availableStock: 2 });
        },
      );

      it("consumes once on same-key recovery after an ambiguous first reply", async () => {
        const shop = await fixture.basket(provider);
        const { cartId, lineId: id } = shop;
        await fixture.cart.updateItemQuantity(cartId, id, 1);
        const first = intercept(provider, () => Response.json(null));
        expect(await shop.submit(transport)).toEqual(pending);
        expect(await shop.lines()).toMatchObject([{ id, quantity: 1 }]);
        const retry = delayReply(provider);
        const response = shop.submit(transport);
        try {
          await retry.reached();
          expect(retry.requests[0]!.key === first[0]!.key).toBe(true);
          await fixture.cart.updateItemQuantity(cartId, id, 3);
          expect(await shop.lines()).toMatchObject([{ id, quantity: 3 }]);
        } finally {
          retry.finish(6242);
          await response;
        }
        expect(await response).toEqual(created);
        expect(await shop.saved()).toMatchObject([
          {
            order: { status: "pending_payment" },
            item: { quantity: 1 },
            payment: { amountInCents: 6242 },
          },
        ]);
        expect(await shop.stock()).toMatchObject({ reservedStock: 1, availableStock: 3 });
        const remainder = await shop.lines();
        expect(remainder).toMatchObject([{ quantity: 2 }]);
        expect(remainder[0]!.id === id).toBe(false);
        await fixture.cart.clearCheckoutSnapshot(cartId, [{ id, quantity: 1 }]);
        expect(await shop.lines()).toEqual(remainder);
      });

      it.each(["ambiguous", "declined"])(
        "leaves original and later units on %s result",
        async (kind) => {
          const shop = await fixture.basket(provider);
          await fixture.cart.updateItemQuantity(shop.cartId, shop.lineId, 1);
          const remote = delayReply(provider);
          const submitted = shop.submit(transport);
          const ambiguous = kind === "ambiguous";
          try {
            await remote.reached();
            await fixture.cart.updateItemQuantity(shop.cartId, shop.lineId, 2);
            await shop.add(1);
          } finally {
            remote.reject(ambiguous);
            await submitted;
          }
          expect(await submitted).toEqual(ambiguous ? pending : failed);
          const lines = await shop.lines();
          expect(lines.map((l) => l.quantity).sort()).toEqual([1, 2]);
          expect(lines.find((l) => l.id === shop.lineId)?.quantity).toBe(2);
          expect(await shop.saved()).toMatchObject([
            { order: { status: ambiguous ? "pending_payment" : "cancelled" }, payment: null },
          ]);
          expect(await shop.stock()).toMatchObject({ reservedStock: ambiguous ? 1 : 0 });
          expect(fixture.cookies.has("commerce_order_proofs")).toBe(false);
        },
      );

      it.each(["fresh", "pending"])(
        "keeps later additions on a %s submit without credentials",
        async (state) => {
          const shop = await fixture.basket(provider);
          const requests = intercept(provider, () => Response.json(null));
          const retry = state === "pending";
          if (retry) expect(await shop.submit(transport)).toEqual(pending);
          // A pending retry must not switch to the other configured adapter.
          if (!retry || provider === "stripe") vi.stubEnv("STRIPE_SECRET_KEY", " ");
          if (!retry || provider === "conekta") vi.stubEnv("CONEKTA_PRIVATE_KEY", "");
          const before = await shop.saved();
          const { result } = await fixture.atLookup(
            1,
            () => shop.submit(transport),
            async () => {
              await shop.add(1);
            },
          );
          expect(await result).toEqual(unavailable);
          expect((await shop.lines()).map((row) => row.quantity).sort()).toEqual([1, 2]);
          expect(await shop.saved()).toEqual(before);
          expect(before).toHaveLength(retry ? 1 : 0);
          expect(requests).toHaveLength(retry ? 1 : 0);
          expect(await shop.stock()).toMatchObject({ reservedStock: retry ? 2 : 0 });
          expect(fixture.cookies.has("commerce_order_proofs")).toBe(false);
        },
      );

      it("retains a newly linked booking while paying for goods", async () => {
        const { createSessionToken } = await import("@/modules/identity/service");
        const { reserveSlotForCheckout } = await import("@/modules/booking/service");
        const db = fixture.connection;
        const userId = randomUUID(),
          collaboratorId = randomUUID(),
          productId = randomUUID(),
          variantId = randomUUID();
        await db.insert(users).values([
          { id: userId, email: `${userId}@merchant.test`, role: "customer" },
          { id: collaboratorId, email: `${collaboratorId}@merchant.test`, role: "collaborator" },
        ]);
        const token = await createSessionToken(userId, db);
        const shop = await fixture.basket(
          provider,
          "MXN",
          transport === "api" ? { userId, token } : undefined,
        );
        if (transport === "web") fixture.cookies.set("commerce_session_user", { value: token });
        await db.insert(products).values({
          id: productId,
          slug: productId,
          title: "Visit",
          categoryId: await fixtureCategoryId(db),
          productType: "booking",
        });
        await db.insert(productVariants).values({
          id: variantId,
          productId,
          sku: variantId,
          name: "Visit",
          priceInCents: 1000,
          currency: "MXN",
        });
        await db.insert(inventoryLevels).values({ variantId, availableStock: 4, totalStock: 4 });
        await db
          .insert(bookingConfigs)
          .values({ variantId, durationMinutes: 30, bufferMinutes: 0, assigneeMode: "any" });
        await db
          .insert(collaboratorProfiles)
          .values({ userId: collaboratorId, displayName: "Specialist", isAcceptingBookings: true });
        await db.insert(collaboratorAvailability).values(
          Array.from({ length: 7 }, (_, dayOfWeek) => ({
            collaboratorId,
            dayOfWeek,
            startMinutes: 540,
            endMinutes: 1020,
          })),
        );
        const remote = delayReply(provider);
        const submit = shop.submit(transport);
        let holdId: string, lineId: string;
        try {
          await remote.reached();
          const hold = await reserveSlotForCheckout({
            variantId,
            customerId: userId,
            collaboratorId,
            scheduledStartAt: new Date("2099-01-02T12:00:00Z"),
            scheduledEndAt: new Date("2099-01-02T12:30:00Z"),
          });
          holdId = hold.id;
          const during = await fixture.cart.addItem(
            shop.cartId,
            { variantId, quantity: 1 },
            { userId, bookingNumber: hold.bookingNumber },
          );
          expect(during.items).toHaveLength(2);
          lineId = during.items.find((l) => l.bookingNumber === hold.bookingNumber)!.id;
        } finally {
          remote.finish(11984);
          await submit;
        }
        expect(await submit).toEqual(created);
        expect(await shop.saved()).toMatchObject([
          { order: { userId, totalInCents: 11984 }, payment: { provider, amountInCents: 11984 } },
        ]);
        await fixture.cart.clearCheckoutSnapshot(shop.cartId, [{ id: shop.lineId, quantity: 2 }]);
        expect(await shop.lines()).toMatchObject([{ id: lineId, variantId, quantity: 1 }]);
        expect(await db.select().from(bookings).where(eq(bookings.id, holdId))).toMatchObject([
          { userId, cartItemId: lineId, orderId: null, orderItemId: null, status: "pending" },
        ]);
        expect(await shop.stock(variantId)).toMatchObject({ reservedStock: 0, availableStock: 4 });
      });
    });
  }
}

it("consumes at most the remaining units when the buyer reduces a purchased line", async () => {
  const shop = await fixture.basket("stripe");
  const remote = delayReply("stripe");
  const submitted = shop.submit("web");
  try {
    await remote.reached();
    await fixture.cart.updateItemQuantity(shop.cartId, shop.lineId, 1);
    expect(await shop.lines()).toMatchObject([{ quantity: 1 }]);
  } finally {
    remote.finish(11984);
    await submitted;
  }
  expect(await submitted).toEqual(created);
  expect(await shop.lines()).toEqual([]);
  expect(await shop.saved()).toMatchObject([
    { item: { quantity: 2 }, payment: { amountInCents: 11984 } },
  ]);
  expect(await shop.stock()).toMatchObject({ reservedStock: 2, availableStock: 2 });
});

it("scopes cleanup to the original cart, even when given another owner's line ID", async () => {
  const shop = await fixture.basket("stripe");
  const other = await fixture.basket("stripe");
  const before = await other.lines();
  await fixture.cart.clearCheckoutSnapshot(shop.cartId, [
    { id: other.lineId, quantity: 1 },
    { id: shop.lineId, quantity: 2 },
  ]);
  expect(await shop.lines()).toEqual([]);
  expect(await other.lines()).toEqual(before);
});

it("A8: a deferred SQL failure after immediate cart deletion rolls back the entire purchase", async () => {
  const shop = await fixture.basket("stripe");
  const db = fixture.client;
  const { orderService } = await import("@/modules/orders/service");
  const before = await shop.lines();
  await db`create function fail_immediate_clear() returns trigger language plpgsql as $$
    begin
      if exists (select 1 from cart_items where cart_id=old.cart_id) or
         not exists (select 1 from order_items where variant_id=old.variant_id) or
         (select reserved_stock from inventory_levels where variant_id=old.variant_id) <> old.quantity
      then raise exception 'checkout did not reach the expected barrier'; end if;
      raise exception 'rollback after immediate clear' using errcode='P0290';
    end $$`;
  await db`create constraint trigger on_immediate_clear after delete on cart_items
    deferrable initially deferred for each row execute function fail_immediate_clear()`;
  try {
    const result = await orderService
      .checkout({
        cartId: shop.cartId,
        idempotencyKey: await shop.key(),
        guestEmail: "buyer@merchant.test",
        shippingAddress: shop.address,
        billingAddress: shop.address,
        clearCart: true,
      })
      .then(
        () => "unexpected_commit",
        (error: unknown) => postgresError(error).code,
      );
    expect(result).toBe("P0290");
  } finally {
    await db`drop trigger on_immediate_clear on cart_items`;
    await db`drop function fail_immediate_clear()`;
  }
  expect(await shop.lines()).toEqual(before);
  expect(await shop.stock()).toMatchObject({ reservedStock: 0, availableStock: 4 });
  expect(await shop.saved()).toEqual([]);
  const [count] =
    await db`select count(*)::int as n from orders where idempotency_key=${await shop.key()}`;
  expect(count?.n).toBe(0);
});
