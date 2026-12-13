import { randomUUID } from "node:crypto";
import { describe, expect, it, vi } from "vitest";
import { users } from "@/infrastructure/db/schema";
import { nextOrderAttemptKey, providerIdempotencyKey } from "@/modules/payments/checkout";
import { hosted, intercept, checkoutFixture } from "../helpers/checkout-attempt";

const fixture = checkoutFixture();
const { basket, cookies } = fixture;

// Pause between the service's first read and attempt lookup. Wait for real
// blocked PostgreSQL backends; no application hooks or ordering by sleeps.
async function atLookup<T>(count: number, start: () => Promise<T>, during?: () => Promise<void>) {
  let result!: Promise<T>;
  await fixture.client.begin(async (tx) => {
    await tx`set local lock_timeout='4s'`;
    await tx`lock table orders in access exclusive mode`;
    result = start();
    void result.catch(() => {});
    await vi.waitFor(
      async () => {
        const [r] =
          await tx`select count(distinct pid)::int n from pg_locks where relation='orders'::regclass
        and database=(select oid from pg_database where datname=current_database()) and mode='AccessShareLock' and not granted`;
        expect(r?.n).toBe(count);
      },
      { timeout: 4500 },
    );
    await during?.();
  });
  return { result };
}

const lost = () => {
  throw new TypeError("Lost acknowledgement after serialization");
};
const created = { code: "session_created", redirectUrl: hosted };
const pending = { code: "payment_pending" };

for (const [provider, currency] of [
  ["stripe", "USD"],
  ["stripe", "MXN"],
  ["conekta", "MXN"],
] as const) {
  it.each([
    [9999, 1600, 500, 12099],
    [10000, 1600, 0, 11600],
    [10001, 1600, 0, 11601],
    [10004, 1601, 0, 11605],
  ] as const)(
    `${provider} ${currency}: serializes %i + %i tax + %i shipping = %i on both attempts`,
    async (subtotal, tax, shipping, total) => {
      const shop = await basket(provider, currency);
      const extra = await shop.add(subtotal - 9900);
      const expectedKey = await shop.key();
      const requests = intercept(provider, lost);
      expect(await shop.submit("api")).toEqual(pending);
      const rows = await shop.saved();
      expect(rows).toHaveLength(1);
      const { order, item, payment } = rows[0]!;
      expect(order.idempotencyKey === expectedKey).toBe(true);
      expect(order).toMatchObject({
        status: "pending_payment",
        paymentProvider: provider,
        currency,
        subtotalInCents: subtotal,
        shippingInCents: shipping,
        taxInCents: tax,
        totalInCents: total,
      });
      expect(item).toMatchObject({ unitPriceInCents: 4950, quantity: 2, totalPriceInCents: 9900 });
      expect(payment).toBeNull();
      expect(await shop.lines()).toHaveLength(2);
      expect(await shop.submit("api")).toEqual(created);
      expect(requests).toHaveLength(2);
      const expectedLines = [9900, subtotal - 9900, tax, ...(shipping ? [shipping] : [])].sort(
        (a, b) => a - b,
      );
      for (const request of requests) {
        expect(request.key === providerIdempotencyKey(order.id)).toBe(true);
        expect(request.currencies).toEqual(expectedLines.map(() => currency));
        expect(request.lines.sort((a, b) => a - b)).toEqual(expectedLines);
      }
      expect(await shop.saved()).toMatchObject([
        {
          order: { id: order.id },
          payment: { provider, status: "pending", amountInCents: total, currency },
        },
      ]);
      expect(await shop.lines()).toEqual([]);
      expect(await shop.stock()).toMatchObject({ availableStock: 2, reservedStock: 2 });
      expect(await shop.stock(extra.variantId)).toMatchObject({
        availableStock: 3,
        reservedStock: 1,
      });
    },
  );
}

for (const provider of ["stripe", "conekta"] as const) {
  for (const transport of ["web", "api"] as const) {
    describe(`${provider} MXN ${transport}`, () => {
      it.each(["JSON null", "invalid JSON", "missing ID", "wrong amount", "wrong currency"])(
        "keeps %s pending and recovers on the original key",
        async (kind) => {
          const shop = await basket(provider);
          const key = await shop.key();
          const requests = intercept(provider, () => {
            if (kind === "JSON null") return Response.json(null);
            if (kind === "invalid JSON") return new Response("{");
            const id = kind === "missing ID" ? undefined : randomUUID();
            const amount = kind === "wrong amount" ? 11983 : 11984;
            const currency = kind === "wrong currency" ? "USD" : "MXN";
            return Response.json(
              provider === "stripe"
                ? { id, amount_total: amount, currency, url: hosted }
                : { id, amount, currency, checkout: { url: hosted } },
            );
          });
          expect(await shop.submit(transport)).toEqual(pending);
          expect(cookies.has("commerce_order_proofs")).toBe(false);
          const rows = await shop.saved();
          expect(rows).toMatchObject([
            {
              order: {
                status: "pending_payment",
                paymentProvider: provider,
                totalInCents: 11984,
                currency: "MXN",
              },
              payment: null,
            },
          ]);
          const { order } = rows[0]!;
          expect(order.idempotencyKey === key).toBe(true);
          expect(await shop.lines()).toMatchObject([{ quantity: 2 }]);
          expect(await shop.stock()).toMatchObject({ reservedStock: 2, availableStock: 2 });
          expect(
            await shop.submit(transport, provider === "stripe" ? "conekta" : "stripe"),
          ).toEqual(created);
          expect(await shop.saved()).toMatchObject([
            {
              order: {
                id: order.id,
                paymentProvider: provider,
                consentAcceptedAt: order.consentAcceptedAt,
              },
              payment: { status: "pending", provider, amountInCents: 11984, currency: "MXN" },
            },
          ]);
          expect(requests).toHaveLength(2);
          expect(requests.every((r) => r.key === providerIdempotencyKey(order.id))).toBe(true);
          expect(await shop.stock()).toMatchObject({ reservedStock: 2, availableStock: 2 });
          expect(await shop.lines()).toEqual([]);
        },
      );

      it("releases a definitive rejection, then validates a fresh attempt", async () => {
        const shop = await basket(provider);
        const key = await shop.key();
        const requests = intercept(provider, () =>
          Response.json({ error: "rejected" }, { status: 402 }),
        );
        expect(await shop.submit(transport)).toEqual({ code: "payment_failed" });
        expect(await shop.saved()).toMatchObject([
          { order: { status: "cancelled" }, payment: null },
        ]);
        expect(await shop.stock()).toMatchObject({ reservedStock: 0, availableStock: 4 });
        expect(await shop.lines()).toMatchObject([{ quantity: 2 }]);
        expect(await shop.submit(transport)).toEqual(created);
        const rows = await shop.saved();
        expect(rows).toMatchObject([
          { order: { status: "cancelled" }, payment: null },
          { order: { status: "pending_payment" }, payment: { provider, amountInCents: 11984 } },
        ]);
        const original = rows[0]!.order,
          retry = rows[1]!.order;
        expect(retry.idempotencyKey === nextOrderAttemptKey(key, original.id)).toBe(true);
        expect(requests).toHaveLength(2);
        expect(requests.every((r, i) => r.key === providerIdempotencyKey(rows[i]!.order.id))).toBe(
          true,
        );
        expect(await shop.stock()).toMatchObject({ reservedStock: 2, availableStock: 2 });
      });

      it.each(["increase", "decrease", "remove", "empty"] as const)(
        "rejects %s after the initial read without placing or reserving",
        async (change) => {
          const shop = await basket(provider);
          const extra = change === "remove" ? await shop.add(99) : null;
          const penny = extra ? await shop.add(1) : null;
          const before = await shop.key();
          const requests = intercept(provider, lost);
          const { result } = await atLookup(
            1,
            () => shop.submit(transport),
            async () => {
              if (penny) await fixture.cart.removeItem(shop.cartId, penny.id);
              else
                await fixture.cart.updateItemQuantity(
                  shop.cartId,
                  shop.lineId,
                  change === "increase" ? 3 : change === "decrease" ? 1 : 0,
                );
            },
          );
          expect(await result).toEqual({ code: "cart_changed" });
          expect(await shop.saved()).toEqual([]);
          expect(await shop.stock()).toMatchObject({ availableStock: 4, reservedStock: 0 });
          expect(requests).toHaveLength(0);
          expect(cookies.has("commerce_order_proofs")).toBe(false);
          if (!penny) return;
          // 10,000 → 9,999, then one lost provider response, then a retry.
          const current = await shop.key();
          expect(current === before).toBe(false);
          expect(await shop.submit(transport)).toEqual(pending);
          expect(await shop.lines()).toHaveLength(2);
          expect(await shop.submit(transport)).toEqual(created);
          const rows = await shop.saved();
          expect(rows).toMatchObject([
            {
              order: {
                currency: "MXN",
                subtotalInCents: 9999,
                taxInCents: 1600,
                shippingInCents: 500,
                totalInCents: 12099,
              },
              payment: { amountInCents: 12099, currency: "MXN" },
            },
          ]);
          const { order } = rows[0]!;
          expect(order.idempotencyKey === current).toBe(true);
          expect(requests).toHaveLength(2);
          expect(
            requests.every(
              (r) =>
                r.key === providerIdempotencyKey(order.id) &&
                r.lines.reduce((a, b) => a + b, 0) === 12099,
            ),
          ).toBe(true);
          expect(await shop.stock(penny.variantId)).toMatchObject({
            availableStock: 4,
            reservedStock: 0,
          });
          expect(await shop.stock(extra!.variantId)).toMatchObject({
            availableStock: 3,
            reservedStock: 1,
          });
          expect(await shop.stock()).toMatchObject({ availableStock: 2, reservedStock: 2 });
        },
      );

      it("serializes simultaneous fresh submits after two lookup misses", async () => {
        const shop = await basket(provider);
        const key = await shop.key();
        // Keep the winner at the HTTP boundary until the competing caller
        // returns. A fast local reply must not turn this into a later replay.
        let finish!: () => void;
        const waiting = new Promise<void>((resolve) => {
          finish = resolve;
        });
        const requests = intercept(provider, async () => {
          await waiting;
          const id = randomUUID();
          return Response.json(
            provider === "stripe"
              ? { id, amount_total: 11984, currency: "MXN", url: hosted }
              : { id, amount: 11984, currency: "MXN", checkout: { url: hosted } },
          );
        });
        const { result } = await fixture.client.begin(async (gate) => {
          await gate`select variant_id from inventory_levels where variant_id=${shop.variantId} for update`;
          const calls = await atLookup(2, async () => {
            const both = [shop.submit(transport), shop.submit(transport)];
            try {
              await Promise.race(both);
            } finally {
              finish();
              await Promise.allSettled(both);
            }
            return Promise.all(both);
          });
          // Winner waits at stock; loser waits at the same cart row. This
          // proves both missed the initial order lookup before either commit.
          await vi.waitFor(
            async () => {
              const [row] = await gate`select count(distinct pid)::int as n from pg_locks
             where locktype='transactionid' and not granted and pid in
              (select pid from pg_stat_activity where datname=current_database())`;
              expect(row?.n).toBe(2);
            },
            { timeout: 4500 },
          );
          return calls;
        });
        const replies = await result;
        expect(replies).toHaveLength(2);
        expect(replies).toContainEqual(created);
        expect(replies).toContainEqual(pending);
        const rows = await shop.saved();
        expect(rows).toMatchObject([
          {
            order: { paymentProvider: provider, shippingInCents: 500, totalInCents: 11984 },
            item: { unitPriceInCents: 4950, quantity: 2 },
            payment: { amountInCents: 11984, provider },
          },
        ]);
        const { order } = rows[0]!;
        expect(order.idempotencyKey === key).toBe(true);
        expect(requests).toHaveLength(1);
        expect(requests[0]?.key === providerIdempotencyKey(order.id)).toBe(true);
        expect(await shop.stock()).toMatchObject({ reservedStock: 2, availableStock: 2 });
        expect(await shop.lines()).toEqual([]);
      });
    });
  }
}

// A second request can also arrive *after* order commit but before the
// first provider call completes. It must not send another HTTP request.
it.each(["stripe", "conekta"] as const)(
  "%s: the committed order has only one in-flight session request",
  async (provider) => {
    const shop = await basket(provider);
    let finish!: () => void;
    const waiting = new Promise<void>((resolve) => {
      finish = resolve;
    });
    const requests = intercept(provider, async () => {
      await waiting;
      return lost();
    });
    const first = shop.submit("web");
    try {
      await vi.waitFor(() => expect(requests).toHaveLength(1));
      expect(await shop.submit("api", provider === "stripe" ? "conekta" : "stripe")).toEqual(
        pending,
      );
      expect(await shop.saved()).toMatchObject([
        { order: { status: "pending_payment", paymentProvider: provider }, payment: null },
      ]);
      expect(await shop.lines()).toMatchObject([{ quantity: 2 }]);
      expect(requests).toHaveLength(1);
    } finally {
      finish();
      await first;
    }
    expect(await first).toEqual(pending);
    expect(await shop.submit("api")).toEqual(created);
    expect(requests).toHaveLength(2);
    const rows = await shop.saved();
    expect(rows).toMatchObject([{ payment: { provider, amountInCents: 11984 } }]);
    expect(requests.every((r) => r.key === providerIdempotencyKey(rows[0]!.order.id))).toBe(true);
    expect(await shop.stock()).toMatchObject({ reservedStock: 2, availableStock: 2 });
  },
);

it("does not issue a receipt or proof for a different guest on the same cart", async () => {
  const shop = await basket("stripe");
  const requests = intercept("stripe", lost);
  expect(await shop.submit("api")).toEqual(pending);
  expect(await shop.submit("web", "stripe", "other@merchant.test")).toEqual({
    code: "cart_changed",
  });
  expect(await shop.submit("api", "stripe", "other@merchant.test")).toEqual({
    code: "cart_changed",
  });
  expect(cookies.has("commerce_order_proofs")).toBe(false);
  expect(requests).toHaveLength(1);
  expect(await shop.submit("web", "stripe", "Shopper@merchant.test")).toEqual(created);
  expect(cookies.has("commerce_order_proofs")).toBe(true);
});

it("will not replay a signed-in order or issue its proof to another buyer on the same web cart", async () => {
  const shop = await basket("stripe");
  const db = fixture.connection;
  async function signIn() {
    const id = randomUUID();
    const { createSessionToken } = await import("@/modules/identity/service");
    await db.insert(users).values({ id, email: `${id}@merchant.test`, role: "customer" });
    const token = await createSessionToken(id, db);
    cookies.set("commerce_session_user", { value: token });
    return id;
  }
  const requests = intercept("stripe", lost);
  const userId = await signIn();
  expect(await shop.submit("web")).toEqual(pending);
  expect(await shop.saved()).toMatchObject([
    { order: { userId, status: "pending_payment" }, payment: null },
  ]);
  await signIn();
  expect(await shop.submit("web")).toEqual({ code: "cart_changed" });
  cookies.delete("commerce_session_user");
  expect(await shop.submit("web")).toEqual({ code: "cart_changed" });
  expect(await shop.submit("api")).toEqual({ code: "cart_changed" });
  expect(cookies.has("commerce_order_proofs")).toBe(false);
  expect(await shop.lines()).toHaveLength(1);
  expect(requests).toHaveLength(1);
  expect(await shop.stock()).toMatchObject({ availableStock: 2, reservedStock: 2 });
});

it.each([
  ["stripe", "checkout.session.completed", true],
  ["conekta", "order.paid", true],
  ["stripe", "checkout.session.expired", false],
  ["conekta", "order.expired", false],
] as const)(
  "%s: signed %s and duplicate delivery win over a late session response",
  async (provider, type, paid) => {
    const shop = await basket(provider);
    const { paymentService } = await import("@/modules/payments/service");
    const { emailService } = await import("@/modules/email/service");
    const { StripeAdapter } = await import("@/modules/payments/stripe");
    const { ConektaAdapter } = await import("@/modules/payments/conekta");
    const notify = vi.spyOn(emailService, "sendOrderConfirmation");
    let release!: (response: Response) => void;
    const paused = new Promise<Response>((resolve) => {
      release = resolve;
    });
    const requests = intercept(provider, () => paused);
    const submit = shop.submit("api");
    const id = randomUUID(),
      secret = randomUUID();
    const stripe = provider === "stripe";
    try {
      await vi.waitFor(() => expect(requests).toHaveLength(1));
      const { order } = (await shop.saved())[0]!;
      expect(order.status).toBe("pending_payment");
      const rawBody = JSON.stringify({
        id: randomUUID(),
        type,
        data: {
          object: {
            id,
            metadata: { orderId: order.id },
            currency: "MXN",
            [stripe ? "amount_total" : "amount"]: 11984,
          },
        },
      });
      const signatureHeader = (stripe ? StripeAdapter : ConektaAdapter).generateSignatureHeader(
        rawBody,
        secret,
      );
      const event = { provider, rawBody, signatureHeader, secret };
      expect(await paymentService.processWebhook(event)).toMatchObject({ status: "processed" });
      expect(await paymentService.processWebhook(event)).toMatchObject({
        status: "already_processed",
      });
      expect(notify).toHaveBeenCalledTimes(paid ? 1 : 0);
      if (paid) {
        await expect(notify.mock.results[0]!.value).resolves.toMatchObject({
          provider: "mailpit",
          success: true,
        });
        expect(await shop.submit("web")).toEqual({ code: "already_settled", redirectUrl: null });
      }
    } finally {
      release(
        Response.json(
          stripe
            ? { id, amount_total: 11984, currency: "MXN", url: hosted }
            : { id, amount: 11984, currency: "MXN", checkout: { url: hosted } },
        ),
      );
      await submit;
    }
    expect(await submit).toEqual(
      paid ? { code: "already_settled", redirectUrl: null } : { code: "payment_failed" },
    );
    expect(requests).toHaveLength(1);
    expect(await shop.saved()).toMatchObject([
      {
        order: { status: paid ? "paid" : "cancelled" },
        payment: { externalId: id, status: paid ? "succeeded" : "failed", amountInCents: 11984 },
      },
    ]);
    expect(await shop.stock()).toMatchObject({
      reservedStock: 0,
      totalStock: paid ? 2 : 4,
      availableStock: paid ? 2 : 4,
    });
    expect(await shop.lines()).toMatchObject(paid ? [] : [{ quantity: 2 }]);
  },
);

it("reconciles a persisted session after a cart cleanup rollback without a second provider request", async () => {
  const shop = await basket("stripe");
  const requests = intercept("stripe");
  // A real PostgreSQL failure after the payment write. The trigger lives only
  // on this disposable database and must be removed before retrying.
  const db = fixture.client;
  await db`create function abort_cleanup() returns trigger language plpgsql as $$
   begin raise exception 'forced checkout cleanup rollback'; end $$`;
  await db`create trigger fail_cleanup after delete on cart_items for each row execute function abort_cleanup()`;
  try {
    expect(await shop.submit("api")).toEqual(pending);
    expect(await shop.lines()).toMatchObject([{ quantity: 2 }]);
    expect(await shop.saved()).toMatchObject([
      {
        order: { status: "pending_payment" },
        payment: { status: "pending", amountInCents: 11984 },
      },
    ]);
  } finally {
    await db`drop trigger fail_cleanup on cart_items`;
    await db`drop function abort_cleanup()`;
  }
  expect(await shop.submit("web")).toEqual(created);
  expect(requests).toHaveLength(1);
  expect(await shop.lines()).toEqual([]);
  expect(await shop.saved()).toHaveLength(1);
  expect(await shop.stock()).toMatchObject({ availableStock: 2, reservedStock: 2 });
});
