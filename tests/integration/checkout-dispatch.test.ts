import { randomUUID } from "node:crypto";
import { expect, it, vi } from "vitest";
import { providerIdempotencyKey } from "@/modules/payments/checkout";
import { checkoutFixture, hosted, intercept } from "../helpers/checkout-attempt";

const fixture = checkoutFixture();
const pending = { code: "payment_pending" };
const created = { code: "session_created", redirectUrl: hosted };

it("does not open a session when cancellation wins just before dispatch", async () => {
  const shop = await fixture.basket("stripe");
  const requests = intercept("stripe");
  const { orderService } = await import("@/modules/orders/service");
  const bind = orderService.bindPaymentProvider.bind(orderService);
  // Commit cancellation on the other side of the real binding transaction.
  vi.spyOn(orderService, "bindPaymentProvider").mockImplementationOnce(async (id, provider) => {
    const bound = await bind(id, provider);
    expect(await orderService.cancelPendingOrderAndReleaseStock(id)).toBe(true);
    return bound;
  });
  expect(await shop.submit("api")).toEqual({ code: "payment_failed" });
  expect(requests).toHaveLength(0);
  expect(await shop.saved()).toMatchObject([{ order: { status: "cancelled" }, payment: null }]);
  expect(await shop.lines()).toMatchObject([{ quantity: 2 }]);
  expect(await shop.stock()).toMatchObject({ reservedStock: 0, availableStock: 4 });
});

it.each(["success", "decline"])(
  "fences a late %s after dispatch ownership changes",
  async (reply) => {
    const shop = await fixture.basket("stripe");
    const { orderService } = await import("@/modules/orders/service");
    let resume!: (r: Response) => void;
    const paused = new Promise<Response>((resolve) => {
      resume = resolve;
    });
    const requests = intercept("stripe", () => paused);
    const initial = shop.submit("api");
    let successor: string | null = null;
    try {
      await vi.waitFor(() => expect(requests).toHaveLength(1));
      const { order } = (await shop.saved())[0]!;
      expect(await orderService.claimCheckoutDispatch(order.id)).toBeNull();
      // Stand in for a dead worker. Change only this order's lease, not the
      // process clock or the signed webhook / provider timeout policies.
      await fixture.client`update orders set metadata = jsonb_set(metadata,
      '{checkoutDispatch,expiresAt}',to_jsonb(clock_timestamp() - interval '1 second'))
      || '{"unrelated":true}'::jsonb where id=${order.id}`;
      successor = await orderService.claimCheckoutDispatch(order.id);
      expect(Boolean(successor)).toBe(true);
    } finally {
      resume(
        reply === "success"
          ? Response.json({ id: randomUUID(), amount_total: 11984, currency: "MXN", url: hosted })
          : new Response(null, { status: 402 }),
      );
      await initial;
    }
    expect(await initial).toEqual(pending);
    // The old holder could not write, cancel or release the new holder's work.
    expect(await shop.submit("api")).toEqual(pending);
    expect(requests).toHaveLength(1);
    const rows = await shop.saved();
    expect(rows).toMatchObject([{ order: { status: "pending_payment" }, payment: null }]);
    expect(await shop.lines()).toMatchObject([{ quantity: 2 }]);
    const { order } = rows[0]!;
    await orderService.releaseCheckoutDispatch(order.id, successor!);
    expect(await shop.submit("web")).toEqual(created);
    expect(requests).toHaveLength(2);
    expect(requests.every((r) => r.key === providerIdempotencyKey(order.id))).toBe(true);
    expect(await shop.stock()).toMatchObject({ reservedStock: 2, availableStock: 2 });
    const saved = await shop.saved();
    expect(saved).toMatchObject([{ order: { id: order.id }, payment: { status: "pending" } }]);
    expect(saved[0]!.order.metadata).toEqual({ unrelated: true });
  },
);

it("keeps a committed redirect even if releasing the dispatch lease fails", async () => {
  const shop = await fixture.basket("conekta");
  const requests = intercept("conekta");
  const db = fixture.client;
  await db`create function abort_release() returns trigger language plpgsql as $$
    begin raise exception 'forced dispatch release rollback'; end $$`;
  await db`create trigger fail_release after update on orders for each row
    when (old.metadata ? 'checkoutDispatch' and not (new.metadata ? 'checkoutDispatch'))
    execute function abort_release()`;
  try {
    expect(await shop.submit("api")).toEqual(created);
  } finally {
    await db`drop trigger fail_release on orders`;
    await db`drop function abort_release()`;
  }
  expect(requests).toHaveLength(1);
  expect(await shop.saved()).toMatchObject([
    { order: { status: "pending_payment" }, payment: { status: "pending", provider: "conekta" } },
  ]);
  expect(await shop.lines()).toEqual([]);
  expect(await shop.stock()).toMatchObject({ reservedStock: 2, availableStock: 2 });
});

it("rolls back line consumption if the increment cannot be saved after session persistence", async () => {
  const shop = await fixture.basket("conekta");
  const { cartId, lineId } = shop;
  const db = fixture.client;
  await fixture.cart.updateItemQuantity(cartId, lineId, 1);
  // Abort only the reinsert, after the purchased row has been deleted.
  await db`create function abort_remainder() returns trigger language plpgsql as $$
    begin raise exception 'forced remainder rollback'; end $$`;
  await db`create trigger fail_remainder after insert on cart_items for each row
    execute function abort_remainder()`;
  const requests = intercept("conekta", async () => {
    await fixture.cart.updateItemQuantity(cartId, lineId, 2);
    return Response.json({
      id: randomUUID(),
      amount: 6242,
      currency: "MXN",
      checkout: { url: hosted },
    });
  });
  try {
    expect(await shop.submit("api")).toEqual(pending);
    expect(await shop.lines()).toMatchObject([{ id: lineId, quantity: 2 }]);
    expect(await shop.saved()).toMatchObject([
      { item: { quantity: 1 }, payment: { status: "pending", amountInCents: 6242 } },
    ]);
  } finally {
    await db`drop trigger fail_remainder on cart_items`;
    await db`drop function abort_remainder()`;
  }
  // Recover only the known snapshot. The changed basket is not a resubmit.
  const cleanup = () => fixture.cart.clearCheckoutSnapshot(cartId, [{ id: lineId, quantity: 1 }]);
  await cleanup();
  const after = await shop.lines();
  expect(after).toMatchObject([{ quantity: 1 }]);
  expect(after[0]!.id === lineId).toBe(false);
  await cleanup();
  expect(await shop.lines()).toEqual(after);
  expect(requests).toHaveLength(1);
  expect(await shop.stock()).toMatchObject({ reservedStock: 1, availableStock: 3 });
});

it("projects only a replay hint for a pending web basket after retirement and policy removal", async () => {
  const shop = await fixture.basket("stripe");
  const requests = intercept("stripe", () => Response.json(null));
  const { readCartAction } = await import("@/app/actions/commerce");
  expect(await readCartAction()).toMatchObject({ ok: true, cart: { replay: false } });
  expect(await shop.submit("web")).toEqual(pending);
  await fixture.client`update product_variants set is_active=false where id=${shop.variantId}`;
  await fixture.client`update store_currency_settings set shipping_policies='{}'::jsonb where id=1`;
  const receipt = await readCartAction();
  expect(receipt).toMatchObject({
    ok: true,
    cart: { replay: true, shippingPolicy: null, items: [{ isActive: false }] },
  });
  expect(Object.keys(receipt).sort()).toEqual(["cart", "ok"]);
  if (!receipt.ok || !receipt.cart) throw Error("Missing checked receipt");
  expect(Object.keys(receipt.cart).sort()).toEqual([
    "currency",
    "itemCount",
    "items",
    "replay",
    "shippingPolicy",
    "subtotalInCents",
  ]);
  expect(await shop.submit("web")).toEqual(created);
  expect(requests).toHaveLength(2);
  expect(requests[0]!.key === requests[1]!.key).toBe(true);
  expect(await shop.saved()).toMatchObject([{ payment: { amountInCents: 11984 } }]);
  expect(await readCartAction()).toMatchObject({ ok: true, cart: { replay: false, items: [] } });
});

it("does not append an unrelated pending session to an already settled intent", async () => {
  const shop = await fixture.basket("stripe");
  const { paymentService } = await import("@/modules/payments/service");
  const { emailService } = await import("@/modules/email/service");
  const { StripeAdapter } = await import("@/modules/payments/stripe");
  const notify = vi.spyOn(emailService, "sendOrderConfirmation");
  const intentId = randomUUID(),
    secret = randomUUID();
  const requests = intercept("stripe", async () => {
    const { order } = (await shop.saved())[0]!;
    const rawBody = JSON.stringify({
      id: randomUUID(),
      type: "payment_intent.succeeded",
      data: {
        object: {
          id: intentId,
          currency: "MXN",
          amount: 11984,
          amount_received: 11984,
          metadata: { orderId: order.id },
        },
      },
    });
    await paymentService.processWebhook({
      provider: "stripe",
      rawBody,
      signatureHeader: StripeAdapter.generateSignatureHeader(rawBody, secret),
      secret,
    });
    // No explicit alias between the paid intent and this session. Never
    // infer one from the order ID or start tracking another pending payment.
    return Response.json({ id: randomUUID(), amount_total: 11984, currency: "MXN", url: hosted });
  });
  const result = await shop.submit("api");
  expect(notify).toHaveBeenCalledTimes(1);
  await expect(notify.mock.results[0]!.value).resolves.toMatchObject({
    provider: "mailpit",
    success: true,
  });
  expect(result).toEqual({ code: "already_settled", redirectUrl: null });
  expect(requests).toHaveLength(1);
  expect(await shop.stock()).toMatchObject({ totalStock: 2, reservedStock: 0, availableStock: 2 });
  const rows = await shop.saved();
  expect(rows).toHaveLength(1);
  expect(rows[0]!.payment?.externalId === intentId).toBe(true);
  expect(rows[0]!.payment?.status).toBe("succeeded");
  expect(rows[0]!.payment?.payload).not.toHaveProperty("redirectUrl");
});
