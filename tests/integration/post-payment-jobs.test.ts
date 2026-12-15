import { describe, it, expect, beforeAll, vi } from "vitest";
import { db } from "@/infrastructure/db/client";
import { users, orders, orderItems, jobs } from "@/infrastructure/db/schema";
import { eq } from "drizzle-orm";
import { onOrderPaid } from "@/modules/orders/hooks";
import { paymentService } from "@/modules/payments/service";
import { StripeAdapter } from "@/modules/payments/stripe";
import { emailService } from "@/modules/email/service";

describe("Integration: Post-Payment Automatic Job Enqueuing", () => {
  const uniqueId = `${Date.now()}-pp`;
  let testUserId: string;
  let testOrderId: string;

  beforeAll(async () => {
    const [user] = await db
      .insert(users)
      .values({
        email: `pp-customer-${uniqueId}@example.com`,
        passwordHash: "dummy",
        role: "customer",
      })
      .returning({ id: users.id });
    testUserId = user!.id;

    const [order] = await db
      .insert(orders)
      .values({
        orderNumber: `ORD-PP-${uniqueId}`,
        userId: testUserId,
        status: "paid",
        subtotalInCents: 8000,
        taxInCents: 1280,
        shippingInCents: 0,
        totalInCents: 9280,
        currency: "USD",
      })
      .returning({ id: orders.id });
    testOrderId = order!.id;

    await db.insert(orderItems).values({
      orderId: testOrderId,
      productTitle: "Post-Payment Digital Guide",
      variantName: "Full Edition",
      sku: `SKU-PP-${uniqueId}`,
      unitPriceInCents: 8000,
      quantity: 1,
      totalPriceInCents: 8000,
    });
  });

  it("enqueues order confirmation email and AI deliverable jobs upon order payment", async () => {
    const result = await onOrderPaid(testOrderId);

    expect(result.notificationJobId).toBeDefined();
    expect(result.deliverableJobIds.length).toBe(1);

    // Verify notification job exists in notifications queue
    const notifJobs = await db.select().from(jobs).where(eq(jobs.id, result.notificationJobId));
    expect(notifJobs.length).toBe(1);
    expect(notifJobs[0]?.queue).toBe("notifications");

    // Verify deliverable job exists in deliverables queue
    const delivJobs = await db.select().from(jobs).where(eq(jobs.id, result.deliverableJobIds[0]!));
    expect(delivJobs.length).toBe(1);
    expect(delivJobs[0]?.queue).toBe("deliverables");
    expect(delivJobs[0]?.status).toBe("pending");
  });

  it("gates success confirmation dispatch on verified settlement (FE-SETTLE AC-04)", async () => {
    // The runtime dispatches the order confirmation only on the verified
    // settlement transition. Completion without payment evidence must not
    // notify, and duplicate settlement events must not notify twice.
    const token = `${Date.now()}-pp-settle`;
    const amountInCents = 4500;
    const [settleOrder] = await db
      .insert(orders)
      .values({
        orderNumber: `ORD-PP-SETTLE-${token}`,
        guestEmail: `pp-settle-${token}@commerce.local`,
        status: "pending_payment",
        currency: "USD",
        paymentProvider: "stripe",
        subtotalInCents: amountInCents,
        taxInCents: 0,
        shippingInCents: 0,
        totalInCents: amountInCents,
        idempotencyKey: `idem_pp_settle_${token}`,
      })
      .returning({ id: orders.id });
    const settleOrderId = settleOrder!.id;

    await db.insert(orderItems).values({
      orderId: settleOrderId,
      productTitle: "Post-Payment Settled Guide",
      variantName: "Full Edition",
      sku: `SKU-PP-SETTLE-${token}`,
      unitPriceInCents: amountInCents,
      quantity: 1,
      totalPriceInCents: amountInCents,
    });

    const webhookSecret = "post_payment_jobs_fixture_secret";
    const sessionId = `cs_pp_settle_${token}`;
    const paymentIntentId = `pi_pp_settle_${token}`;
    const deliver = (event: Record<string, unknown>) => {
      const rawBody = JSON.stringify(event);
      return paymentService.processWebhook({
        provider: "stripe",
        rawBody,
        signatureHeader: StripeAdapter.generateSignatureHeader(rawBody, webhookSecret),
        secret: webhookSecret,
      });
    };

    const confirmationSpy = vi.spyOn(emailService, "sendOrderConfirmation");
    try {
      await deliver({
        id: `evt_pp_unpaid_${token}`,
        type: "checkout.session.completed",
        data: {
          object: {
            id: sessionId,
            payment_intent: paymentIntentId,
            amount_total: amountInCents,
            payment_status: "unpaid",
            currency: "usd",
            metadata: { orderId: settleOrderId },
          },
        },
      });
      expect(confirmationSpy).not.toHaveBeenCalled();

      const successEvent = {
        id: `evt_pp_success_${token}`,
        type: "payment_intent.succeeded",
        data: {
          object: {
            id: paymentIntentId,
            amount_received: amountInCents,
            currency: "usd",
            metadata: { orderId: settleOrderId },
          },
        },
      };
      await deliver(successEvent);
      await deliver(successEvent);
      expect(confirmationSpy).toHaveBeenCalledTimes(1);
      expect(confirmationSpy).toHaveBeenCalledWith(settleOrderId);

      const [settledOrder] = await db.select().from(orders).where(eq(orders.id, settleOrderId));
      expect(settledOrder?.status).toBe("paid");
    } finally {
      confirmationSpy.mockRestore();
    }
  });
});
