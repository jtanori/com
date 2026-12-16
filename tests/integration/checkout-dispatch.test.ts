import { randomUUID } from "node:crypto";
import { NextRequest } from "next/server";
import { expect, it, vi } from "vitest";
import { postgresError } from "../helpers/postgres-error";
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
    let successorMetadata: unknown;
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
      successorMetadata = (await shop.saved())[0]!.order.metadata;
    } finally {
      resume(
        reply === "success"
          ? Response.json({ id: randomUUID(), amount_total: 11984, currency: "MXN", url: hosted })
          : new Response(null, { status: 402 }),
      );
      await initial;
    }
    expect(await initial).toEqual(pending);
    expect((await shop.saved())[0]!.order.metadata).toEqual(successorMetadata);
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
    expect(saved[0]!.order.metadata).toMatchObject({
      unrelated: true,
      paymentAttempt: {
        provider: "stripe",
        status: "persisted",
        idempotencyKey: providerIdempotencyKey(order.id),
      },
    });
    expect(saved[0]!.order.metadata).not.toHaveProperty("checkoutDispatch");
  },
);

it("does not dispatch when a successor takes ownership before the attempt marker", async () => {
  const shop = await fixture.basket("stripe");
  const requests = intercept("stripe");
  const attempts = await import("@/modules/payments/attempts");
  const { orderService } = await import("@/modules/orders/service");
  const begin = attempts.beginPaymentDispatch;
  let successor: string | null = null;
  let successorMetadata: unknown;
  vi.spyOn(attempts, "beginPaymentDispatch").mockImplementationOnce(async (params) => {
    expect(params.dispatchId).toEqual(expect.any(String));
    await fixture.client`update orders set metadata = jsonb_set(metadata,
      '{checkoutDispatch,expiresAt}',to_jsonb(clock_timestamp() - interval '1 second'))
      where id=${params.orderId}`;
    successor = await orderService.claimCheckoutDispatch(params.orderId);
    expect(successor).not.toBeNull();
    successorMetadata = (await shop.saved())[0]!.order.metadata;
    return begin(params);
  });

  expect(await shop.submit("api")).toEqual(pending);
  expect(requests).toHaveLength(0);
  expect((await shop.saved())[0]!.order.metadata).toEqual(successorMetadata);
  expect(await shop.lines()).toMatchObject([{ quantity: 2 }]);
  const { order } = (await shop.saved())[0]!;
  await orderService.releaseCheckoutDispatch(order.id, successor!);
});

it("rejects a second purchase sharing a changed line before two snapshots can consume it", async () => {
  const shop = await fixture.basket("stripe");
  const { cartId, lineId } = shop;
  await fixture.cart.updateItemQuantity(cartId, lineId, 1);
  // If a second request escapes, hold *both* replies. Complete A before B
  // so that the regression (both orders accepted, a ghost remainder) is visible.
  let releaseA!: () => void, releaseB!: () => void, signalB!: () => void;
  const first = new Promise<void>((resolve) => {
    releaseA = resolve;
  });
  const second = new Promise<void>((resolve) => {
    releaseB = resolve;
  });
  const reachedB = new Promise<void>((resolve) => {
    signalB = resolve;
  });
  const session = (total: number) =>
    Response.json({
      id: randomUUID(),
      amount_total: total,
      currency: "MXN",
      url: hosted,
    });
  const requests = intercept(
    "stripe",
    async () => {
      await first;
      return session(6242);
    },
    async () => {
      const quantity = (await shop.lines())[0]!.quantity;
      signalB();
      await second;
      return session(quantity === 2 ? 11984 : 6242);
    },
  );
  const a = shop.submit("web");
  let b: ReturnType<typeof shop.submit> | undefined;
  try {
    await vi.waitFor(() => expect(requests).toHaveLength(1));
    await fixture.cart.updateItemQuantity(cartId, lineId, 2);
    b = shop.submit("api");
    await Promise.race([reachedB, b]);
  } finally {
    releaseA();
    try {
      await a;
    } finally {
      releaseB();
    }
  }
  const result = await b!;
  expect(await a).toEqual(created);
  const [line] = await shop.lines();
  expect({
    second: result.code,
    requests: requests.length,
    purchased: (await shop.saved()).map(({ item }) => item.quantity),
    reserved: (await shop.stock()).reservedStock,
    remainder: line?.quantity,
  }).toEqual({
    second: "checkout_reconciliation_required",
    requests: 1,
    purchased: [1],
    reserved: 1,
    remainder: 1,
  });
  expect(line!.id).not.toBe(lineId);
  expect(line!.checkoutOrderId).toBeNull();
  // That fresh UUID is now an independent, purchasable unit.
  expect(await shop.submit("api")).toEqual(created);
  expect(await shop.lines()).toEqual([]);
  expect(await shop.stock()).toMatchObject({ reservedStock: 2 });
});

it("keeps a committed redirect even if releasing the dispatch lease fails", async () => {
  const shop = await fixture.basket("conekta");
  const requests = intercept("conekta");
  const db = fixture.client;
  const { orderService } = await import("@/modules/orders/service");
  const release = vi.spyOn(orderService, "releaseCheckoutDispatch");
  await db`create function abort_release() returns trigger language plpgsql as $$
    begin raise exception 'forced dispatch release rollback' using errcode = 'P0341'; end $$`;
  await db`create trigger fail_release after update on orders for each row
    when (old.metadata ? 'checkoutDispatch' and not (new.metadata ? 'checkoutDispatch'))
    execute function abort_release()`;
  try {
    expect(await shop.submit("api")).toEqual(created);
    expect(release).toHaveBeenCalledOnce();
    const failure = await release.mock.results[0]!.value.catch(postgresError);
    expect(failure).toMatchObject({ code: "P0341" });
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
  // A normal resubmit of the changed basket used to dispatch and hold two
  // more units. Neither transport may turn this into a second purchase.
  for (const transport of ["web", "api"] as const) {
    const second = await shop.submit(transport);
    expect({
      result: second.code,
      orders: (await shop.saved()).length,
      requests: requests.length,
      reserved: (await shop.stock()).reservedStock,
    }).toEqual({ result: "checkout_reconciliation_required", orders: 1, requests: 1, reserved: 1 });
  }
  // Recover only the known snapshot. The changed basket is not a resubmit.
  const orderId = (await shop.saved())[0]!.order.id;
  const snapshot = [{ id: lineId, quantity: 1 }];
  await fixture.cart.clearCheckoutSnapshot(cartId, snapshot, randomUUID());
  expect(await shop.lines()).toMatchObject([{ id: lineId, quantity: 2, checkoutOrderId: orderId }]);
  const cleanup = () => fixture.cart.clearCheckoutSnapshot(cartId, snapshot, orderId);
  await cleanup();
  const after = await shop.lines();
  expect(after).toMatchObject([{ quantity: 1 }]);
  expect(after[0]!.id === lineId).toBe(false);
  await cleanup();
  expect(await shop.lines()).toEqual(after);
  expect(requests).toHaveLength(1);
  expect(await shop.stock()).toMatchObject({ reservedStock: 1, availableStock: 3 });
});

it("cancellation permits a changed order; a late cleanup cannot take its claim", async () => {
  const shop = await fixture.basket("stripe");
  const { orderService } = await import("@/modules/orders/service");
  const requests = intercept(
    "stripe",
    () => Response.json(null),
    () => Response.json(null),
  );
  expect(await shop.submit("api")).toEqual(pending);
  const first = (await shop.saved())[0]!.order;
  await fixture.cart.updateItemQuantity(shop.cartId, shop.lineId, 1);
  const guest = fixture.cookies.get("commerce_guest_session")!.value;
  const owner = randomUUID();
  await fixture.client`insert into users(id,email) values(${owner},${`${owner}@merchant.test`})`;
  await expect(fixture.cart.mergeGuestCart(guest, owner)).rejects.toMatchObject({
    code: "checkout_reconciliation_required",
  });
  expect(await shop.submit("web")).toEqual({ code: "checkout_reconciliation_required" });
  expect(requests).toHaveLength(1);
  expect(await orderService.cancelPendingOrderAndReleaseStock(first.id)).toBe(true);
  expect(await shop.submit("web")).toEqual(pending);
  const second = (await shop.saved())[1]!.order;
  expect(second.id).not.toBe(first.id);
  await fixture.cart.clearCheckoutSnapshot(
    shop.cartId,
    [{ id: shop.lineId, quantity: 2 }],
    first.id,
  );
  expect(await shop.lines()).toMatchObject([
    { id: shop.lineId, quantity: 1, checkoutOrderId: second.id },
  ]);
  expect(await shop.stock()).toMatchObject({ reservedStock: 1, availableStock: 3 });
  expect(await shop.submit("api")).toEqual(created);
  expect(await shop.lines()).toEqual([]);
  expect(requests).toHaveLength(3);
  expect(requests[1]!.key).toBe(requests[2]!.key);
});

it("preserves persisted attempt evidence when reusing a session after interrupted cleanup", async () => {
  const shop = await fixture.basket("stripe");
  const requests = intercept("stripe");
  vi.spyOn(fixture.cart, "clearCheckoutSnapshot").mockRejectedValueOnce(new Error("interrupted"));

  expect(await shop.submit("web")).toEqual(pending);
  const before = (await shop.saved())[0]!.order.metadata;
  expect(before).toMatchObject({
    paymentAttempt: { status: "persisted", provider: "stripe", externalId: expect.any(String) },
  });

  expect(await shop.submit("web")).toEqual(created);
  expect(requests).toHaveLength(1);
  expect((await shop.saved())[0]!.order.metadata).toEqual(before);
  expect(await shop.lines()).toEqual([]);
});

it.each(["refunded", "cancelled", "paid", "takeover"] as const)(
  "revalidates saved-session custody atomically before cart consumption: %s",
  async (outcome) => {
    const shop = await fixture.basket("stripe");
    const requests = intercept("stripe");
    const { paymentService } = await import("@/modules/payments/service");
    const { orderService } = await import("@/modules/orders/service");
    vi.spyOn(fixture.cart, "clearCheckoutSnapshot").mockRejectedValueOnce(new Error("interrupted"));
    expect(await shop.submit("web")).toEqual(pending);
    const { order } = (await shop.saved())[0]!;
    const before = await shop.lines();
    const savedRedirect = paymentService.savedCheckoutRedirect.bind(paymentService);
    let transition: Promise<unknown> | undefined;
    let successor: string | null = null;
    // Schedule a concurrent status/ownership writer after reading the saved
    // session. The cleanup wrapper waits for it before taking the real lock.
    vi.spyOn(paymentService, "savedCheckoutRedirect").mockImplementationOnce((rows, provider) => {
      const redirect = savedRedirect(rows, provider);
      transition = (async () => {
        if (outcome === "takeover") {
          await fixture.client`update orders set metadata = jsonb_set(metadata,
            '{checkoutDispatch,expiresAt}',to_jsonb(clock_timestamp() - interval '1 second'))
            where id=${order.id}`;
          successor = await orderService.claimCheckoutDispatch(order.id);
          expect(successor).not.toBeNull();
        } else {
          await fixture.client`update orders set status=${outcome} where id=${order.id}`;
        }
      })();
      return redirect;
    });
    // Pause the finalization transaction before it reads/locks the order.
    const { db } = await import("@/infrastructure/db/client");
    const transaction = db.transaction.bind(db);
    // Binding/lease operations happen earlier; wait at the transaction entered
    // only after savedCheckoutRedirect has scheduled the competing writer.
    const gate = vi.spyOn(db, "transaction").mockImplementation(async (...args) => {
      if (transition) await transition;
      return transaction(...args);
    });
    try {
      const result = await shop.submit("web");
      expect(result).toEqual(
        outcome === "paid"
          ? { code: "already_settled", redirectUrl: null }
          : outcome === "refunded"
            ? { code: "refunded", redirectUrl: null }
            : outcome === "cancelled"
              ? { code: "payment_failed" }
              : pending,
      );
      expect(requests).toHaveLength(1);
      expect(await shop.lines()).toEqual(outcome === "paid" ? [] : before);
    } finally {
      gate.mockRestore();
      await transition;
      if (successor) await orderService.releaseCheckoutDispatch(order.id, successor);
    }
  },
);

it("keeps a failed saved-session conflict pending without creating another session", async () => {
  const shop = await fixture.basket("stripe");
  const requests = intercept("stripe");
  vi.spyOn(fixture.cart, "clearCheckoutSnapshot").mockRejectedValueOnce(new Error("interrupted"));
  expect(await shop.submit("web")).toEqual(pending);
  const { order } = (await shop.saved())[0]!;
  const before = await shop.lines();
  await fixture.client`update payments set status='failed' where order_id=${order.id}`;
  expect(await shop.submit("api")).toEqual(pending);
  expect(requests).toHaveLength(1);
  expect(await shop.lines()).toEqual(before);
  expect(await shop.stock()).toMatchObject({ reservedStock: 2 });
});

it("does not adopt unclaimed cart lines on legacy refunded replay", async () => {
  const shop = await fixture.basket("stripe");
  const requests = intercept("stripe");
  vi.spyOn(fixture.cart, "clearCheckoutSnapshot").mockRejectedValueOnce(new Error("interrupted"));
  expect(await shop.submit("web")).toEqual(pending);
  const { order } = (await shop.saved())[0]!;
  await fixture.client`update orders set status='refunded' where id=${order.id}`;
  await fixture.client`update cart_items set checkout_order_id=null where cart_id=${shop.cartId}`;
  const before = await shop.lines();
  expect(await shop.submit("web")).toEqual({ code: "refunded", redirectUrl: null });
  expect(await shop.lines()).toEqual(before);
  expect(requests).toHaveLength(1);
});

it.each([
  "before lookup",
  "during binding",
  "retryable decline",
  "charge decline then delayed event",
  "legacy paid",
  "legacy pending",
])("recovers a persisted Stripe session after interrupted cleanup: %s", async (timing) => {
  const shop = await fixture.basket("stripe");
  const { paymentService } = await import("@/modules/payments/service");
  const { orderService } = await import("@/modules/orders/service");
  const { emailService } = await import("@/modules/email/service");
  const { StripeAdapter } = await import("@/modules/payments/stripe");
  const notify = vi.spyOn(emailService, "sendOrderConfirmation");
  const intentId = randomUUID();
  const requests = intercept("stripe", () =>
    Response.json({
      id: randomUUID(),
      payment_intent: intentId,
      amount_total: 11984,
      currency: "MXN",
      url: hosted,
    }),
  );
  vi.spyOn(fixture.cart, "clearCheckoutSnapshot").mockRejectedValueOnce(new Error("interrupted"));
  expect(await shop.submit("web")).toEqual(pending);
  expect(await shop.lines()).toMatchObject([{ id: shop.lineId, quantity: 2 }]);
  const { order } = (await shop.saved())[0]!;
  const charge = timing === "charge decline then delayed event";
  const decline = charge || timing === "retryable decline";
  const replay = decline || timing === "legacy pending";
  if (timing.startsWith("legacy")) {
    // Emulate an N-1 session persisted before migration 0034, with no claim.
    await fixture.client`update cart_items set checkout_order_id=null where id=${shop.lineId}`;
  }
  const secret = randomUUID();
  const rawBody = JSON.stringify({
    id: randomUUID(),
    type: charge
      ? "charge.failed"
      : decline
        ? "payment_intent.payment_failed"
        : "payment_intent.succeeded",
    data: {
      object: {
        ...(charge ? { id: randomUUID(), payment_intent: intentId } : { id: intentId }),
        amount: 11984,
        currency: "MXN",
        metadata: { orderId: order.id },
      },
    },
  });
  const event = async () => {
    await paymentService.processWebhook({
      provider: "stripe",
      rawBody,
      signatureHeader: StripeAdapter.generateSignatureHeader(rawBody, secret),
      secret,
    });
    if (!decline)
      await expect(notify.mock.results[0]!.value).resolves.toMatchObject({ success: true });
  };
  if (timing === "during binding") {
    const bind = orderService.bindPaymentProvider.bind(orderService);
    vi.spyOn(orderService, "bindPaymentProvider").mockImplementationOnce(async (id, provider) => {
      await event();
      return bind(id, provider);
    });
  } else if (timing !== "legacy pending") await event();
  if (timing === "retryable decline") {
    // Legacy failed aliases only have the signed latestWebhookEvent.
    await fixture.client`update payments set payload=payload-'lastFailureType' where order_id=${order.id}`;
  }
  if (charge) {
    // A delayed non-terminal event must not erase the cause of the failed
    // alias. It stays in the audit ledger and never downgrades the order.
    const delayed = JSON.stringify({
      id: randomUUID(),
      type: "payment_intent.created",
      data: {
        object: { id: intentId, amount: 11984, currency: "MXN", metadata: { orderId: order.id } },
      },
    });
    await paymentService.processWebhook({
      provider: "stripe",
      rawBody: delayed,
      signatureHeader: StripeAdapter.generateSignatureHeader(delayed, secret),
      secret,
    });
  }
  if (decline) {
    const row = (await shop.saved())[0]!.payment!;
    expect(row.status).toBe("failed");
    for (const invalid of [
      { ...row, provider: "conekta" },
      { ...row, payload: { ...row.payload, redirectUrl: `${hosted}/other` } },
      { ...row, payload: { ...row.payload, providerSessionExternalId: randomUUID() } },
    ]) {
      expect(() => paymentService.savedCheckoutRedirect([row, invalid], "stripe")).toThrow(
        expect.objectContaining({ code: "payment_snapshot_conflict" }),
      );
    }
  }
  if (timing === "before lookup") {
    vi.spyOn(fixture.cart, "clearCheckoutSnapshot").mockRejectedValueOnce(new Error("interrupted"));
    expect(await shop.submit("api")).toEqual(pending);
    expect(await shop.lines()).toMatchObject([{ checkoutOrderId: order.id, quantity: 2 }]);
  }
  expect(await shop.submit("api")).toEqual(
    replay ? created : { code: "already_settled", redirectUrl: null },
  );
  expect((await shop.lines()).length).toBe(0);
  expect(requests).toHaveLength(1);
  expect(await shop.saved()).toMatchObject([
    {
      order: { id: order.id, status: replay ? "pending_payment" : "paid" },
      payment: { status: decline ? "failed" : replay ? "pending" : "succeeded" },
    },
  ]);
  expect(await shop.stock()).toMatchObject({ reservedStock: replay ? 2 : 0, availableStock: 2 });
});

it("projects only readiness flags for a pending web basket after retirement and policy removal", async () => {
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
  const orderId = (await shop.saved())[0]!.order.id;
  expect(await shop.lines()).toMatchObject([{ checkoutOrderId: orderId }]);
  const { GET } = await import("@/app/api/v1/cart/route");
  const response = await GET(
    new NextRequest("http://localhost/api/v1/cart", {
      headers: { "X-Cart-Id": shop.cartId },
    }),
    { params: Promise.resolve({}) },
  );
  expect(response.status).toBe(200);
  for (const surface of [receipt.cart, (await response.json()).data]) {
    expect(surface.items).toMatchObject([{ id: shop.lineId }]);
    expect(surface.items[0]).not.toHaveProperty("checkoutOrderId");
    expect(JSON.stringify(surface).includes(orderId)).toBe(false);
  }
  expect(Object.keys(receipt.cart).sort()).toEqual([
    "currency",
    "itemCount",
    "items",
    "needsReconciliation",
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
