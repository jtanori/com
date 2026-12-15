import { and, eq, inArray, isNull, sql } from "drizzle-orm";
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
import { isRetryableStripeDecline, stripeAdapter } from "./stripe";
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
  isSecureProviderUrl,
  providerSupportsCurrency,
  validatePaymentOrder,
} from "./types";
import { createLogger } from "@/infrastructure/logging/logger";
import {
  confirmPendingBookingsForOrder,
  dispatchConfirmedBookingNotifications,
} from "@/modules/booking/service";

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

export type PaymentRecordUpdate = Pick<PaymentRecordValues, "status" | "payload">;

export interface PaymentStore {
  findPaymentByExternalId(externalId: string): Promise<PaymentStoreRow | null>;
  updatePayment(id: string, values: PaymentRecordUpdate): Promise<void>;
  insertPayment(values: PaymentRecordValues & { externalId: string }): Promise<void>;
}

const TERMINAL_PAYMENT_STATUSES = new Set(["succeeded", "failed", "refunded"]);
type PaymentRow = typeof payments.$inferSelect;

export function nextPaymentStatus(existingStatus: string | null, incomingStatus: string): string {
  if (existingStatus === "refunded") return "refunded";
  if (incomingStatus === "refunded") return "refunded";
  if (existingStatus === "succeeded" && incomingStatus !== "refunded") return "succeeded";
  if (TERMINAL_PAYMENT_STATUSES.has(existingStatus ?? "") && incomingStatus === "pending") {
    return existingStatus ?? incomingStatus;
  }
  return incomingStatus;
}

function addIdentifier(ids: Set<string>, value: unknown): void {
  if (typeof value === "string" && value.trim()) ids.add(value.trim());
}

/** Identifiers explicitly connected by one provider session or signed event. */
function addProviderObjectIdentifiers(ids: Set<string>, value: unknown): void {
  if (!value || typeof value !== "object" || Array.isArray(value)) return;
  const record = value as Record<string, unknown>;
  addIdentifier(ids, record.id);
  addIdentifier(ids, record.payment_intent);
  addIdentifier(ids, record.latest_charge);
}

function payloadPaymentIdentifiers(payload: Record<string, unknown>): Set<string> {
  const ids = new Set<string>();
  addIdentifier(ids, payload.externalId);
  addIdentifier(ids, payload.providerSessionExternalId);
  const aliases = payload.externalPaymentAliases;
  if (Array.isArray(aliases)) aliases.forEach((value) => addIdentifier(ids, value));

  addProviderObjectIdentifiers(ids, payload.session);
  for (const key of ["data", "latestWebhookEvent"]) {
    const event = payload[key];
    if (event && typeof event === "object" && !Array.isArray(event)) {
      const object = (event as Record<string, unknown>).data;
      if (object && typeof object === "object" && !Array.isArray(object)) {
        addProviderObjectIdentifiers(ids, (object as Record<string, unknown>).object);
      }
    }
  }
  return ids;
}

function paymentRowIdentifiers(payment: PaymentRow): Set<string> {
  const payload = (payment.payload ?? {}) as Record<string, unknown>;
  const ids = payloadPaymentIdentifiers(payload);
  addIdentifier(ids, payment.externalId);
  return ids;
}

function eventPaymentIdentifiers(event: ParsedWebhookEvent): Set<string> {
  const ids = new Set<string>([event.externalPaymentId]);
  for (const alias of event.externalPaymentAliases ?? []) addIdentifier(ids, alias);
  return ids;
}

function paymentRowsMatchingIdentifiers(
  identifiers: Set<string>,
  rows: PaymentRow[],
): PaymentRow[] {
  return rows.filter((payment) => {
    const rowIds = paymentRowIdentifiers(payment);
    return [...identifiers].some((id) => rowIds.has(id));
  });
}

function mergeProviderIdentifiers(payment: PaymentRow, identifiers: Set<string>): string[] {
  const known = paymentRowIdentifiers(payment);
  for (const id of identifiers) addIdentifier(known, id);
  known.delete(payment.externalId);
  return [...known];
}

function mergeSessionPayload(
  payment: PaymentRow,
  session: PaymentSessionCreated,
  providerSessionId: string,
  identifiers: Set<string>,
): Record<string, unknown> {
  const payload = (payment.payload ?? {}) as Record<string, unknown>;
  return {
    ...payload,
    provider: session.provider,
    externalId: payload.externalId ?? providerSessionId,
    providerSessionExternalId: providerSessionId,
    providerStatus: session.providerStatus,
    clientSecret: session.clientSecret,
    redirectUrl: session.redirectUrl,
    session: session.raw,
    externalPaymentAliases: mergeProviderIdentifiers(payment, identifiers),
  };
}

// Recover the signed cause even for a session persisted before we started
// retaining it separately. A delayed pending event can replace the raw latest
// event, but nextPaymentStatus keeps the existing failure.
function failureType(payment: PaymentRow): unknown {
  if (payment.status !== "failed") return undefined;
  const { lastFailureType, latestWebhookEvent: event } = payment.payload;
  if (lastFailureType !== undefined) return lastFailureType;
  return event && typeof event === "object" && "type" in event ? event.type : undefined;
}

function mergeEventPayload(
  payment: PaymentRow,
  event: ParsedWebhookEvent,
): Record<string, unknown> {
  const payload = (payment.payload ?? {}) as Record<string, unknown>;
  const providerEventIds = new Set<string>();
  if (Array.isArray(payload.providerEventIds)) {
    payload.providerEventIds.forEach((id) => addIdentifier(providerEventIds, id));
  }
  addIdentifier(providerEventIds, event.eventId);
  const lastFailureType = event.status === "failed" ? event.eventType : failureType(payment);
  return {
    ...payload,
    ...(lastFailureType ? { lastFailureType } : {}),
    latestWebhookEvent: event.rawPayload,
    providerEventIds: [...providerEventIds],
    externalPaymentAliases: mergeProviderIdentifiers(payment, eventPaymentIdentifiers(event)),
  };
}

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
 * Store-level upsert by external_id. Hosted checkout and webhooks use the
 * locked, alias-aware persistence paths in PaymentService below.
 */
export async function upsertPaymentRecord(
  input: PaymentRecordValues & { externalId: string },
  store: PaymentStore,
): Promise<void> {
  const existing = await store.findPaymentByExternalId(input.externalId);
  if (!existing) {
    await store.insertPayment(input);
    return;
  }

  await store.updatePayment(existing.id, {
    status: nextPaymentStatus(existing.status, input.status),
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
    idempotencyKey: string,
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
      !isSecureProviderUrl(session.redirectUrl) ||
      !Number.isSafeInteger(session.amountInCents) ||
      !sessionCurrency ||
      session.amountInCents !== order.totalInCents ||
      sessionCurrency !== order.currency.trim().toUpperCase()
    ) {
      throw new PaymentProviderError({
        provider,
        code: "invalid_response",
        message: "Payment provider session does not match the immutable order amount and currency",
        retryable: true,
      });
    }
    return session;
  }

  /** A previous call may have committed the session but lost the cleanup
   * acknowledgement. Only a single, explicitly persisted hosted session is
   * replayable. Binding has already checked provider, amount and currency.
   * A webhook-only row is not a hosted session. */
  savedCheckoutRedirect(rows: PaymentRow[], provider: PaymentProviderName): string | null {
    let saved: { id: string; url: string } | undefined;
    for (const row of rows) {
      const { providerSessionExternalId: id, redirectUrl } = row.payload;
      if (id === undefined) continue;
      // A declined Stripe attempt can share an alias with the open Checkout
      // Session. The order is still pending; retain the failed event for audit.
      const retryableDecline = provider === "stripe" && isRetryableStripeDecline(failureType(row));
      if (
        typeof id !== "string" ||
        !id.trim() ||
        !isSecureProviderUrl(redirectUrl) ||
        row.provider !== provider ||
        (row.status !== "pending" && !retryableDecline) ||
        (saved && (saved.id !== id || saved.url !== redirectUrl))
      ) {
        throw new PaymentProviderError({
          provider,
          code: "payment_snapshot_conflict",
          message: "A stored checkout session needs reconciliation",
          retryable: true,
        });
      }
      saved = { id, url: redirectUrl };
    }
    return saved?.url ?? null;
  }

  /**
   * Persists the created session in payments.payload, keyed by external_id.
   * clientSecret/redirectUrl live only in payload; no schema columns are added.
   */
  async persistPaymentSession(params: {
    orderId: string;
    provider: PaymentProviderName;
    session: PaymentSessionCreated;
    /** Checkout must still own the remote request under the order lock. */
    dispatchId?: string;
  }): Promise<string> {
    const { orderId, provider, session } = params;
    if (
      typeof session.externalId !== "string" ||
      !session.externalId.trim() ||
      typeof session.currency !== "string" ||
      !session.currency.trim() ||
      !Number.isSafeInteger(session.amountInCents) ||
      session.amountInCents < 0 ||
      !isSecureProviderUrl(session.redirectUrl)
    ) {
      throw new PaymentProviderError({
        provider,
        code: "invalid_response",
        message:
          "Payment session is missing an explicit identifier, integer amount, currency, or HTTPS URL",
        retryable: true,
      });
    }

    const externalId = session.externalId.trim();
    const sessionCurrency = session.currency.trim().toUpperCase();
    const sessionIdentifiers = payloadPaymentIdentifiers({
      externalId,
      providerSessionExternalId: externalId,
      session: session.raw,
    });
    addIdentifier(sessionIdentifiers, externalId);

    return db.transaction(async (tx) => {
      // Webhooks and outbound persistence take the same order lock. The provider
      // binding is committed before the network request, so a conflicting retry
      // is rejected without creating a second remote session.
      const [order] = await tx
        .select({
          totalInCents: orders.totalInCents,
          currency: orders.currency,
          status: orders.status,
          dispatchId: sql<string | null>`${orders.metadata} #>> '{checkoutDispatch,id}'`,
          paymentProvider: orders.paymentProvider,
        })
        .from(orders)
        .where(eq(orders.id, orderId))
        .for("update")
        .limit(1);
      if (!order) throw new DomainError("not_found", "Order not found for payment session.");

      if (params.dispatchId !== undefined && params.dispatchId !== order.dispatchId) {
        throw new PaymentProviderError({
          provider,
          code: "stale_dispatch",
          message: "Checkout request no longer owns this order",
          retryable: true,
        });
      }
      if (order.paymentProvider !== provider) {
        throw new PaymentProviderError({
          provider,
          code: "provider_binding_conflict",
          message: "The order is not bound to the provider that created this session",
          retryable: true,
        });
      }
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
          retryable: true,
        });
      }

      // A signed expiry may have released stock while HTTP was in flight.
      if (order.status === "cancelled") return order.status;

      // Check every explicit provider ID globally before linking any rows. A
      // session ID or alias already assigned to another order is a hard conflict.
      const externalRows = await tx
        .select()
        .from(payments)
        .where(inArray(payments.externalId, [...sessionIdentifiers]))
        .for("update");
      if (
        externalRows.some((payment) => payment.orderId !== orderId || payment.provider !== provider)
      ) {
        throw new PaymentProviderError({
          provider,
          code: "external_id_conflict",
          message: "Payment provider reused an external identifier for a different order",
          retryable: true,
        });
      }

      const orderPayments = await tx
        .select()
        .from(payments)
        .where(eq(payments.orderId, orderId))
        .for("update");
      if (
        orderPayments.some(
          (payment) =>
            payment.provider !== provider ||
            payment.amountInCents !== order.totalInCents ||
            payment.currency.trim().toUpperCase() !== order.currency.trim().toUpperCase(),
        )
      ) {
        throw new PaymentProviderError({
          provider,
          code: "payment_snapshot_conflict",
          message: "An existing payment conflicts with the provider or immutable order snapshot",
          retryable: true,
        });
      }

      const matchingPayments = paymentRowsMatchingIdentifiers(sessionIdentifiers, orderPayments);
      if (matchingPayments.length === 0) {
        // A signed settlement may concern a different provider identifier.
        // Never append a new pending payment to a settled order, or infer an
        // alias without evidence. Explicit matches below can still be enriched.
        if (order.status !== "pending_payment") return order.status;
        await tx.insert(payments).values({
          orderId,
          provider,
          externalId,
          status: "pending",
          amountInCents: session.amountInCents,
          currency: sessionCurrency,
          payload: {
            provider,
            externalId,
            providerSessionExternalId: externalId,
            providerStatus: session.providerStatus,
            clientSecret: session.clientSecret,
            redirectUrl: session.redirectUrl,
            session: session.raw,
            externalPaymentAliases: [...sessionIdentifiers].filter((id) => id !== externalId),
          },
        });
        return order.status;
      }

      // Older releases could store a Checkout Session and PaymentIntent as
      // separate rows. Explicit Stripe IDs in the session/event payload prove
      // their relationship; enrich every linked row without deleting history
      // or rewriting its external ID, amount, or currency snapshot.
      for (const payment of matchingPayments) {
        await tx
          .update(payments)
          .set({
            payload: mergeSessionPayload(payment, session, externalId, sessionIdentifiers),
          })
          .where(eq(payments.id, payment.id));
      }
      return order.status;
    });
  }

  /**
   * Atomically processes signed provider events against the immutable order
   * snapshot. Explicit aliases may reconcile historical Stripe session/intent
   * rows; unrelated attempts are never selected by order/provider alone.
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
    const event = adapter.parseWebhookEvent(params.rawBody, params.signatureHeader, params.secret);

    const [existingEvent] = await db
      .select()
      .from(processedWebhookEvents)
      .where(
        and(
          eq(processedWebhookEvents.provider, event.provider),
          eq(processedWebhookEvents.eventId, event.eventId),
        ),
      )
      .limit(1);
    if (existingEvent) {
      return {
        status: "already_processed",
        eventId: event.eventId,
        orderId: event.orderId,
      };
    }

    let transitionedToPaid = false;
    let alreadyProcessed = false;
    let confirmedBookings: Awaited<ReturnType<typeof confirmPendingBookingsForOrder>> = [];
    await db.transaction(async (tx) => {
      const [order] = await tx
        .select({
          id: orders.id,
          currency: orders.currency,
          totalInCents: orders.totalInCents,
          status: orders.status,
          paymentProvider: orders.paymentProvider,
        })
        .from(orders)
        .where(eq(orders.id, event.orderId))
        .for("update")
        .limit(1);
      if (!order || event.provider !== params.provider) throw new WebhookValidationError();
      validateWebhookOrderSnapshot(event, order);

      // The early read avoids a transaction for ordinary replays. Re-check
      // while holding the order lock so concurrent deliveries remain idempotent.
      const [replayedEvent] = await tx
        .select({ id: processedWebhookEvents.id })
        .from(processedWebhookEvents)
        .where(
          and(
            eq(processedWebhookEvents.provider, event.provider),
            eq(processedWebhookEvents.eventId, event.eventId),
          ),
        )
        .limit(1);
      if (replayedEvent) {
        alreadyProcessed = true;
        return;
      }

      const orderPayments = await tx
        .select()
        .from(payments)
        .where(eq(payments.orderId, order.id))
        .for("update");
      if (
        (order.paymentProvider && order.paymentProvider !== event.provider) ||
        orderPayments.some(
          (payment) =>
            payment.provider !== event.provider ||
            payment.amountInCents !== order.totalInCents ||
            payment.currency.trim().toUpperCase() !== order.currency.trim().toUpperCase(),
        )
      ) {
        throw new WebhookValidationError();
      }

      // A legacy order can be bound by its first valid signed event. Once bound,
      // later events from another provider cannot mutate it.
      if (!order.paymentProvider) {
        await tx
          .update(orders)
          .set({ paymentProvider: event.provider, updatedAt: new Date() })
          .where(and(eq(orders.id, order.id), isNull(orders.paymentProvider)));
      }

      const eventIdentifiers = eventPaymentIdentifiers(event);
      const externalRows = await tx
        .select()
        .from(payments)
        .where(inArray(payments.externalId, [...eventIdentifiers]))
        .for("update");
      if (
        externalRows.some(
          (payment) =>
            payment.orderId !== order.id ||
            payment.provider !== event.provider ||
            payment.amountInCents !== order.totalInCents ||
            payment.currency.trim().toUpperCase() !== order.currency.trim().toUpperCase(),
        )
      ) {
        throw new WebhookValidationError();
      }

      const matchingPayments = paymentRowsMatchingIdentifiers(eventIdentifiers, orderPayments);

      // Only fully validated events enter the replay ledger. A mismatched signed
      // event can be corrected and resent without being hidden by an idempotency
      // record, and payment/order writes commit atomically with this insert.
      await tx.insert(processedWebhookEvents).values({
        provider: event.provider,
        eventId: event.eventId,
        eventType: event.eventType,
        payload: event.rawPayload,
      });

      if (matchingPayments.length > 0) {
        for (const payment of matchingPayments) {
          await tx
            .update(payments)
            .set({
              status: nextPaymentStatus(payment.status, event.status),
              payload: mergeEventPayload(payment, event),
            })
            .where(eq(payments.id, payment.id));
        }
      } else {
        await tx.insert(payments).values({
          orderId: order.id,
          provider: event.provider,
          externalId: event.externalPaymentId,
          status: event.status,
          amountInCents: event.amountInCents,
          currency: event.currency.trim().toUpperCase(),
          payload: {
            latestWebhookEvent: event.rawPayload,
            providerEventIds: [event.eventId],
            externalPaymentAliases: [...eventIdentifiers].filter(
              (id) => id !== event.externalPaymentId,
            ),
          },
        });
      }

      const items = await tx.select().from(orderItems).where(eq(orderItems.orderId, order.id));
      const stockItems = items
        .filter((item): item is typeof item & { variantId: string } => Boolean(item.variantId))
        .map((item) => ({ variantId: item.variantId, quantity: item.quantity }));

      const matchingSuccess = matchingPayments.some(
        (payment) => nextPaymentStatus(payment.status, event.status) === "succeeded",
      );
      if (
        event.status === "succeeded" &&
        order.status === "pending_payment" &&
        !matchingPayments.some((payment) => payment.status === "refunded")
      ) {
        await tx
          .update(orders)
          .set({ status: "paid", updatedAt: new Date() })
          .where(and(eq(orders.id, order.id), eq(orders.status, "pending_payment")));
        await inventoryService.commitStock(stockItems, tx);
        confirmedBookings = await confirmPendingBookingsForOrder(order.id, tx);
        transitionedToPaid = true;
      } else if (
        event.status === "failed" &&
        !event.retryableFailure &&
        !matchingSuccess &&
        order.status === "pending_payment"
      ) {
        await tx
          .update(orders)
          .set({ status: "cancelled", updatedAt: new Date() })
          .where(and(eq(orders.id, order.id), eq(orders.status, "pending_payment")));
        await inventoryService.releaseReservation(stockItems, tx);
      }
    });

    if (alreadyProcessed) {
      return {
        status: "already_processed",
        eventId: event.eventId,
        orderId: event.orderId,
      };
    }

    if (transitionedToPaid) {
      emailService.sendOrderConfirmation(event.orderId).catch((err) => {
        logger.warn("Failed to send order confirmation email", {
          orderId: event.orderId,
          error: err,
        });
      });
      void dispatchConfirmedBookingNotifications(confirmedBookings).catch((err) => {
        logger.warn("Failed to dispatch booking confirmation notices", {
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
