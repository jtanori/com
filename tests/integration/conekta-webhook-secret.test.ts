import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { NextRequest } from "next/server";
import { db } from "../../src/infrastructure/db/client";
import { orders } from "../../src/infrastructure/db/schema";
import { POST as conektaWebhookHandler } from "../../src/app/api/webhooks/conekta/route";
import { ConektaAdapter } from "../../src/modules/payments/conekta";

/**
 * ISS-122 production-parity evidence: with ONLY the documented
 * `CONEKTA_WEBHOOK_SECRET` set (`CONEKTA_SECRET_KEY` unset/empty), the live
 * route handler must verify a webhook signed with that value (200) and stay
 * fail-closed on mismatch (400). Before the fix the adapter read
 * `CONEKTA_SECRET_KEY`, so a deployment configured per `.env.example` would
 * have verified against the public dev-default secret.
 *
 * The order fixture is explicitly MXN and bound to Conekta. It must not model
 * a USD legacy order as eligible for a provider that only accepts MXN.
 */
describe("Integration: Conekta webhook secret resolution (ISS-122 production parity)", () => {
  const PARITY_SECRET = "whsec_prod_parity_secret_A";
  const WRONG_SECRET = "key_forged_secret_B";

  beforeEach(() => {
    // Production-parity env: the documented name is set, the legacy name is not.
    vi.stubEnv("CONEKTA_WEBHOOK_SECRET", PARITY_SECRET);
    vi.stubEnv("CONEKTA_SECRET_KEY", "");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  async function createPendingOrder(emailPrefix: string) {
    const token = `${emailPrefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    const [order] = await db
      .insert(orders)
      .values({
        orderNumber: `ORD-ISS122-${token}`,
        guestEmail: `${token}@commerce.local`,
        status: "pending_payment",
        currency: "MXN",
        paymentProvider: "conekta",
        subtotalInCents: 5500,
        taxInCents: 0,
        shippingInCents: 0,
        totalInCents: 5500,
        idempotencyKey: `idem_iss122_${token}`,
      })
      .returning();
    if (!order) throw new Error("Failed to create MXN Conekta webhook fixture");
    return order;
  }

  function parityPayload(orderId: string, amountInCents: number) {
    return JSON.stringify({
      id: `evt_parity_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
      type: "order.paid",
      data: {
        object: {
          id: `ord_parity_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          amount: amountInCents,
          currency: "mxn",
          metadata: { orderId },
        },
      },
    });
  }

  it("accepts a webhook signed with CONEKTA_WEBHOOK_SECRET when the legacy var is unset", async () => {
    const order = await createPendingOrder("conekta_parity_ok");
    const rawBody = parityPayload(order.id, order.totalInCents);
    const signature = ConektaAdapter.generateSignatureHeader(rawBody, PARITY_SECRET);

    const response = await conektaWebhookHandler(
      new NextRequest("http://localhost:3000/api/webhooks/conekta", {
        method: "POST",
        headers: { "x-conekta-signature": signature },
        body: rawBody,
      }),
    );

    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.status).toBe("processed");
    expect(data.orderId).toBe(order.id);
  });

  it("stays fail-closed (400) for a signature from any other secret", async () => {
    const order = await createPendingOrder("conekta_parity_bad");
    const rawBody = parityPayload(order.id, order.totalInCents);
    const forged = ConektaAdapter.generateSignatureHeader(rawBody, WRONG_SECRET);

    const response = await conektaWebhookHandler(
      new NextRequest("http://localhost:3000/api/webhooks/conekta", {
        method: "POST",
        headers: { "x-conekta-signature": forged },
        body: rawBody,
      }),
    );

    expect(response.status).toBe(400);
  });
});
