import { eq, and } from "drizzle-orm";
import { DomainError } from "@/infrastructure/errors/domain-error";
import { db, type Database, type DrizzleTx } from "../../infrastructure/db/client";
import {
  payments,
  processedWebhookEvents,
  orders,
  orderItems,
} from "../../infrastructure/db/schema";
import { inventoryService } from "../inventory/service";
import { emailService } from "../email/service";
import { stripeAdapter } from "./stripe";
import { conektaAdapter } from "./conekta";
import {
  PaymentOrderInput,
  PaymentProviderAdapter,
  PaymentProviderError,
  WebhookValidationError,
  PaymentProviderName,
  PaymentSessionCreated,
  PaymentSessionResult,
  ParsedWebhookEvent,
  providerSupportsCurrency,
  validatePaymentOrder,
} from "./types";
import { createLogger } from "@/infrastructure/logging/logger";

const logger = createLogger("payments");

export interface PaymentRecordValues {
  orderId: string;
  provider: PaymentProviderName;
  status: string;
  amountInCents: number;
  currency: string;
  payload: Record<string, unknown>;
}

export interface PaymentStoreRow {
  id: string;
  status: string;
  payload: Record<string, unknown>;
}

export interface PaymentStore {
  findPaymentByExternalId(externalId: string): Promise<PaymentStoreRow | null>;
  updatePayment(id: string, values: PaymentRecordValues): Promise<void>;
  insertPayment(values: PaymentRecordValues & { externalId: string }): Promise<void>;
}

const TERMINAL_PAYMENT_STATUSES = new Set(["succeeded", "failed", "refunded"]);

/** Reject a signed provider event unless it matches the immutable order snapshot. */
export function validateWebhookOrderSnapshot(
  event: Pick<ParsedWebhookEvent, "provider" | "amountInCents" | "currency">,
  order: { totalInCents: number; currency: string },
): void {
  const eventCurrency = event.currency.trim().toUpperCase();
  if (
    !Number.isSafeInteger(event.amountInCents) ||
    event.amountInCents < 0 ||
    !eventCurrency ||
    !providerSupportsCurrency(event.provider, order.currency) ||
    !providerSupportsCurrency(event.provider, eventCurrency) ||
    eventCurrency !== order.currency.trim().toUpperCase() ||
    event.amountInCents !== order.totalInCents
  ) {
    throw new WebhookValidationError();
  }
}

export function createDrizzlePaymentStore(client: Database | DrizzleTx): PaymentStore {
  return {
    async findPaymentByExternalId(externalId) {
      const [row] = await client
        .select({ id: payments.id, status: payments.status, payload: payments.payload })
        .from(payments)
        .where(eq(payments.externalId, externalId))
        .limit(1);

      if (!row) return null;
      return {
        id: row.id,
        status: row.status,
        payload: (row.payload ?? {}) as Record<string, unknown>,
      };
    },
    async updatePayment(id, values) {
      await client.update(payments).set(values).where(eq(payments.id, id));
    },
    async insertPayment(values) {
      await client.insert(payments).values(values);
    },
  };
}

/**
 * Update-or-insert by external_id. This is the only write path for payment rows:
 * checkout stores the created session, and webhooks update the same row rather
 * than inserting a duplicate (external_id is UNIQUE).
 */
export async function upsertPaymentRecord(
  input: PaymentRecordValues & { externalId: string },
  store: PaymentStore
): Promise<void> {
  const existing = await store.findPaymentByExternalId(input.externalId);
  if (!existing) {
    await store.insertPayment(input);
    return;
  }

  const status =
    TERMINAL_PAYMENT_STATUSES.has(existing.status) && input.status === "pending"
      ? existing.status
      : input.status;

  await store.updatePayment(existing.id, {
    orderId: input.orderId,
    provider: input.provider,
    status,
    amountInCents: input.amountInCents,
    currency: input.currency,
    payload: { ...existing.payload, ...input.payload },
  });
}

export class PaymentService {
  private adapters = new Map<PaymentProviderName, PaymentProviderAdapter>();

  constructor() {
    this.adapters.set("stripe", stripeAdapter);
    this.adapters.set("conekta", conektaAdapter);
  }

  getAdapter(provider: PaymentProviderName): PaymentProviderAdapter {
    const adapter = this.adapters.get(provider);
    if (!adapter) {
      throw new Error(`Payment provider adapter '${provider}' is not registered.`);
    }
    return adapter;
  }

  isConfigured(provider: PaymentProviderName): boolean {
    return this.getAdapter(provider).isConfigured();
  }

  /**
   * Opens an outbound payment session through the selected adapter.
   * Persistence is intentionally separate so checkout can decide when a session
   * is ready to be recorded.
   */
  async createPaymentSession(
    provider: PaymentProviderName,
    order: PaymentOrderInput,
    idempotencyKey: string
  ): Promise<PaymentSessionResult> {
    validatePaymentOrder(provider, order);
    const session = await this.getAdapter(provider).createPaymentSession(order, idempotencyKey);
    if (session.status === "not_configured") return session;

    const sessionCurrency =
      typeof session.currency === "string" ? session.currency.trim().toUpperCase() : "";
    if (
      session.provider !== provider ||
      typeof session.externalId !== "string" ||
      !session.externalId.trim() ||
      !Number.isSafeInteger(session.amountInCents) ||
      !sessionCurrency ||
      session.amountInCents !== order.totalInCents ||
      sessionCurrency !== order.currency.trim().toUpperCase()
    ) {
      throw new PaymentProviderError({
        provider,
        code: "invalid_response",
        message: "Payment provider session does not match the immutable order amount and currency",
      });
    }
    return session;
  }

  /**
   * Persists the created session in payments.payload, keyed by external_id.
   * clientSecret/redirectUrl live only in payload; no schema columns are added.
   */
  async persistPaymentSession(params: {
    orderId: string;
    provider: PaymentProviderName;
    session: PaymentSessionCreated;
  }): Promise<void> {
    const { orderId, provider, session } = params;
    if (
      typeof session.externalId !== "string" ||
      !session.externalId.trim() ||
      typeof session.currency !== "string" ||
      !session.currency.trim() ||
      !Number.isSafeInteger(session.amountInCents)
    ) {
      throw new PaymentProviderError({
        provider,
        code: "invalid_response",
        message: "Payment session is missing an explicit identifier, integer amount, or currency",
      });
    }

    const externalId = session.externalId.trim();
    const sessionCurrency = session.currency.trim().toUpperCase();

    await db.transaction(async (tx) => {
      // Webhook processing takes the same order lock. Whichever writer wins
      // re-reads the other writer's payment row before inserting, preventing
      // session persistence and an early webhook from creating two rows.
      const [order] = await tx
        .select({ totalInCents: orders.totalInCents, currency: orders.currency })
        .from(orders)
        .where(eq(orders.id, orderId))
        .for("update")
        .limit(1);
      if (!order) throw new DomainError("not_found", "Order not found for payment session.");

      if (
        session.provider !== provider ||
        !providerSupportsCurrency(provider, order.currency) ||
        session.amountInCents !== order.totalInCents ||
        sessionCurrency !== order.currency.trim().toUpperCase()
      ) {
        throw new PaymentProviderError({
          provider,
          code: "invalid_response",
          message: "Payment session does not match the immutable order amount and currency",
        });
      }

      const [byExternalId] = await tx
        .select()
        .from(payments)
        .where(eq(payments.externalId, externalId))
        .for("update")
        .limit(1);
      if (
        byExternalId &&
        (byExternalId.orderId !== orderId ||
          byExternalId.provider !== provider ||
          byExternalId.amountInCents !== order.totalInCents ||
          byExternalId.currency.toUpperCase() !== order.currency.toUpperCase())
      ) {
        throw new PaymentProviderError({
          provider,
          code: "external_id_conflict",
          message: "Payment provider reused an external identifier for a different order snapshot",
        });
      }

      const orderPayments = await tx
        .select()
        .from(payments)
        .where(eq(payments.orderId, orderId))
        .for("update");
      if (orderPayments.length > 1) {
        throw new PaymentProviderError({
          provider,
          code: "payment_snapshot_conflict",
          message: "Order already has multiple payment rows; refusing to create another session",
        });
      }
      const existingForOrder = orderPayments[0];
      for (const payment of orderPayments) {
        if (
          payment.provider !== provider ||
          payment.amountInCents !== order.totalInCents ||
          payment.currency.toUpperCase() !== order.currency.toUpperCase()
        ) {
          throw new PaymentProviderError({
            provider,
            code: "payment_snapshot_conflict",
            message: "A payment already exists with a different provider or order currency snapshot",
          });
        }
      }

      const payload = {
        provider,
        externalId,
        providerSessionExternalId: externalId,
        providerStatus: session.providerStatus,
        clientSecret: session.clientSecret,
        redirectUrl: session.redirectUrl,
        session: session.raw,
      };

      // A payment-intent webhook can arrive before the checkout-session row is
      // persisted and use a different provider identifier. Keep one payment row
      // for this order/provider and retain the session identifier in its payload.
      if (existingForOrder && existingForOrder.externalId !== externalId) {
        if (byExternalId) {
          throw new PaymentProviderError({
            provider,
            code: "external_id_conflict",
            message: "Payment session identifier is already attached to another payment row",
          });
        }
        await tx
          .update(payments)
          .set({ payload: { ...existingForOrder.payload, ...payload } })
          .where(eq(payments.id, existingForOrder.id));
        return;
      }

      await upsertPaymentRecord(
        {
          orderId,
          provider,
          externalId,
          status: "pending",
          amountInCents: order.totalInCents,
          currency: order.currency,
          payload,
        },
        createDrizzlePaymentStore(tx),
      );
    });
  }

  /**
   * Atomically processes incoming payment webhooks with deduplication replay protection.
   */
  async processWebhook(params: {
    provider: PaymentProviderName;
    rawBody: string;
    signatureHeader: string;
    secret?: string;
  }): Promise<{
    status: "processed" | "already_processed";
    eventId: string;
    orderId?: string;
    paymentStatus?: string;
  }> {
    const adapter = this.getAdapter(params.provider);
    const event = adapter.parseWebhookEvent(
      params.rawBody,
      params.signatureHeader,
      params.secret
    );

    // 1. Idempotency Check: check if event was already processed
    const [existingEvent] = await db
      .select()
      .from(processedWebhookEvents)
      .where(
        and(
          eq(processedWebhookEvents.provider, event.provider),
          eq(processedWebhookEvents.eventId, event.eventId)
        )
      )
      .limit(1);

    if (existingEvent) {
      return {
        status: "already_processed",
        eventId: event.eventId,
        orderId: event.orderId,
      };
    }

    // 2. Atomic processing transaction. The order row serializes webhook
    // updates; amount/currency must match its immutable checkout snapshot before
    // the event is recorded or stock/order state is touched.
    let transitionedToPaid = false;
    await db.transaction(async (tx) => {
      const [order] = await tx
        .select({
          id: orders.id,
          currency: orders.currency,
          totalInCents: orders.totalInCents,
          status: orders.status,
        })
        .from(orders)
        .where(eq(orders.id, event.orderId))
        .for("update")
        .limit(1);

      if (!order || event.provider !== params.provider) {
        throw new WebhookValidationError();
      }
      validateWebhookOrderSnapshot(event, order);

      const [paymentByExternalId] = await tx
        .select()
        .from(payments)
        .where(eq(payments.externalId, event.externalPaymentId))
        .for("update")
        .limit(1);
      const orderPayments = await tx
        .select()
        .from(payments)
        .where(eq(payments.orderId, order.id))
        .for("update");

      if (
        paymentByExternalId &&
        (paymentByExternalId.orderId !== order.id ||
          paymentByExternalId.provider !== event.provider ||
          paymentByExternalId.amountInCents !== order.totalInCents ||
          paymentByExternalId.currency.trim().toUpperCase() !== order.currency.trim().toUpperCase())
      ) {
        throw new WebhookValidationError();
      }
      if (
        orderPayments.some(
          (payment) =>
            payment.provider !== event.provider ||
            payment.amountInCents !== order.totalInCents ||
            payment.currency.trim().toUpperCase() !== order.currency.trim().toUpperCase(),
        )
      ) {
        throw new WebhookValidationError();
      }

      const existingPayment =
        paymentByExternalId ?? orderPayments.find((payment) => payment.provider === event.provider);
      if (existingPayment && orderPayments.some((payment) => payment.id !== existingPayment.id)) {
        // One order can have several webhook identifiers (for example, a Stripe
        // Checkout Session and its PaymentIntent), but not several payment rows.
        throw new WebhookValidationError();
      }

      // Only fully validated events enter the replay ledger. A mismatched signed
      // event can be corrected by the provider and resent without being hidden
      // behind an idempotency record.
      await tx.insert(processedWebhookEvents).values({
        provider: event.provider,
        eventId: event.eventId,
        eventType: event.eventType,
        payload: event.rawPayload,
      });

      if (existingPayment) {
        const status =
          TERMINAL_PAYMENT_STATUSES.has(existingPayment.status) && event.status === "pending"
            ? existingPayment.status
            : event.status;
        await tx
          .update(payments)
          .set({
            status,
            amountInCents: order.totalInCents,
            currency: order.currency,
            payload: { ...existingPayment.payload, ...event.rawPayload },
          })
          .where(eq(payments.id, existingPayment.id));
      } else {
        await tx.insert(payments).values({
          orderId: order.id,
          provider: event.provider,
          externalId: event.externalPaymentId,
          status: event.status,
          amountInCents: order.totalInCents,
          currency: order.currency,
          payload: event.rawPayload,
        });
      }

      const items = await tx
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, order.id));
      const stockItems = items
        .filter((item): item is typeof item & { variantId: string } => Boolean(item.variantId))
        .map((item) => ({ variantId: item.variantId, quantity: item.quantity }));

      if (event.status === "succeeded" && order.status === "pending_payment") {
        await tx
          .update(orders)
          .set({ status: "paid", updatedAt: new Date() })
          .where(and(eq(orders.id, order.id), eq(orders.status, "pending_payment")));
        await inventoryService.commitStock(stockItems, tx);
        transitionedToPaid = true;
      } else if (event.status === "failed" && order.status === "pending_payment") {
        await tx
          .update(orders)
          .set({ status: "cancelled", updatedAt: new Date() })
          .where(and(eq(orders.id, order.id), eq(orders.status, "pending_payment")));
        await inventoryService.releaseReservation(stockItems, tx);
      }
    });

    // 3. Dispatch transactional confirmation email (asynchronous / non-blocking)
    if (transitionedToPaid) {
      emailService.sendOrderConfirmation(event.orderId).catch((err) => {
        logger.warn("Failed to send order confirmation email", {
          orderId: event.orderId,
          error: err,
        });
      });
    }

    return {
      status: "processed",
      eventId: event.eventId,
      orderId: event.orderId,
      paymentStatus: event.status,
    };
  }
}

export const paymentService = new PaymentService();
