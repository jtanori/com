import { and, eq, inArray, isNull, or, sql, type SQL } from "drizzle-orm";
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
  cancelPendingBookingHoldsForOrder,
  releasePendingBookingHoldsForOrder,
  confirmPendingBookingsForOrder,
  dispatchConfirmedBookingNotifications,
  hasUnfulfilledLinkedBooking,
} from "@/modules/booking/service";
import {
  markPaymentAttemptPersisted,
  markPaymentAttemptTerminal,
  readPaymentAttempt,
  recordSettlementConflict,
} from "./attempts";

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

/**
 * PAY-TERM-AC-03 (#293): rows linked by explicit provider aliases describe one
 * payment, so they must not disagree about its terminal status. `nextPaymentStatus`
 * orders statuses as `pending < failed < succeeded < refunded`; folding it across
 * the evidence statuses yields the status all linked rows should hold.
 *
 * Callers exclude a linked row's `failed` status from the evidence — an attempt
 * outcome is not proof about the payment — but always include the incoming
 * event's own status, so a non-retryable `failed` event still fails a linked
 * pending row exactly as before. Returns null when there is no evidence.
 */
export function reconcileLinkedPaymentStatus(statuses: ReadonlyArray<string>): string | null {
  if (statuses.length === 0) return null;
  return statuses.reduce((reconciled, status) => nextPaymentStatus(reconciled, status));
}


function addIdentifier(ids: Set<string>, value: unknown): void {
  if (typeof value === "string" && value.trim()) ids.add(value.trim());
}

const PROVIDER_OBJECT_IDENTIFIER_FIELDS = ["id", "payment_intent", "latest_charge"] as const;

/**
 * Payload locations that may hold a provider session or signed-event object.
 * Shared by the in-memory matcher and the SQL ownership claim lookup so a
 * stored alias can never be seen by one and missed by the other (PAY-ALIAS-AC-01).
 */
const PAYLOAD_PROVIDER_OBJECT_PATHS: readonly (readonly string[])[] = [
  ["session"],
  ["data", "object"],
  ["latestWebhookEvent", "data", "object"],
];

/** Scalar payload keys that hold an identifier directly. */
const PAYLOAD_SCALAR_IDENTIFIER_PATHS: readonly (readonly string[])[] = [
  ["externalId"],
  ["providerSessionExternalId"],
];

/** Every payload path the ownership lookup must inspect, in a stable order. */
const PAYLOAD_IDENTIFIER_PATHS: readonly (readonly string[])[] = [
  ...PAYLOAD_SCALAR_IDENTIFIER_PATHS,
  ...PAYLOAD_PROVIDER_OBJECT_PATHS.flatMap((objectPath) =>
    PROVIDER_OBJECT_IDENTIFIER_FIELDS.map((field) => [...objectPath, field]),
  ),
];

function readPayloadPath(payload: unknown, path: readonly string[]): unknown {
  let current: unknown = payload;
  for (const key of path) {
    if (!current || typeof current !== "object" || Array.isArray(current)) return undefined;
    current = (current as Record<string, unknown>)[key];
  }
  return current;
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

  for (const path of PAYLOAD_PROVIDER_OBJECT_PATHS) {
    addProviderObjectIdentifiers(ids, readPayloadPath(payload, path));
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

/**
 * PAY-ALIAS-AC-01 (#297): every supported provider identifier — the primary
 * `external_id` and each alias recorded in `payments.payload` by
 * `payloadPaymentIdentifiers` — is an ownership claim. A lookup that only
 * checks `external_id` misses an identifier stored as a session/event alias.
 */
function jsonbPathLiteral(path: readonly string[]): SQL {
  return sql.raw(`'{${path.join(",")}}'`);
}

/**
 * Rows claiming any identifier, whether in `external_id` or as a payload alias.
 *
 * Primary `external_id` ownership is global (it backs the UNIQUE constraint).
 * Alias ownership is scoped to the claiming provider: a Stripe session and a
 * Conekta session can share alias text without being the same payment, so
 * aliases only conflict within the same provider namespace (#297).
 */
function providerIdentifierClaimCondition(
  provider: PaymentProviderName,
  identifiers: readonly string[],
): SQL | undefined {
  if (identifiers.length === 0) return undefined;
  const idList = sql.join(
    identifiers.map((identifier) => sql`${identifier}`),
    sql`, `,
  );
  const aliasConditions: SQL[] = [];
  for (const path of PAYLOAD_IDENTIFIER_PATHS) {
    const pathLiteral = jsonbPathLiteral(path);
    aliasConditions.push(
      sql`(jsonb_typeof(${payments.payload} #> ${pathLiteral}) = 'string' and btrim(${payments.payload} #>> ${pathLiteral}) in (${idList}))`,
    );
  }
  const aliasesLiteral = jsonbPathLiteral(["externalPaymentAliases"]);
  aliasConditions.push(
    sql`(jsonb_typeof(${payments.payload} #> ${aliasesLiteral}) = 'array' and exists (select 1 from jsonb_array_elements(${payments.payload} #> ${aliasesLiteral}) as alias(value) where jsonb_typeof(alias.value) = 'string' and btrim(alias.value #>> '{}') in (${idList})))`,
  );
  return or(
    inArray(payments.externalId, [...identifiers]),
    and(eq(payments.provider, provider), or(...aliasConditions)),
  );
}

/**
 * Serialize claims on the same provider identifiers, then return every row
 * claiming any of them (primary ID globally, payload alias within the same
 * provider) locked FOR UPDATE.
 *
 * The order row lock is already held by both callers. Two orders can each
 * claim the same unknown alias concurrently without either seeing an existing
 * owner row; the transaction-scoped advisory locks, taken in sorted (provider,
 * identifier) order, make the claim atomic under the same provider namespace
 * instead of relying on a unique constraint that only covers `external_id`
 * (PAY-ALIAS-AC-02).
 */
async function lockProviderIdentifierOwners(
  tx: DrizzleTx,
  provider: PaymentProviderName,
  identifiers: ReadonlySet<string>,
): Promise<PaymentRow[]> {
  const sorted = [...identifiers].sort();
  for (const identifier of sorted) {
    await tx.execute(
      sql`select pg_advisory_xact_lock(hashtextextended(${`payments.provider_identifier:${provider}:${identifier}`}, 0))`,
    );
  }
  const condition = providerIdentifierClaimCondition(provider, sorted);
  if (!condition) return [];
  return tx.select().from(payments).where(condition).orderBy(payments.id).for("update");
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

/**
 * PAY-TERM-AC-03 (#293): linked rows are matched transitively. A signed event
 * may carry only one identifier (for example a charge-only refund), while the
 * row holding that identifier is linked through an explicit alias to another
 * row of the same payment. Starting from the direct matches, keep adding rows
 * that share any explicit provider identifier with a matched row, so the full
 * linked set is reconciled together instead of leaving one row with a stale
 * status. Only explicit shared identifiers expand the set — unrelated attempts
 * on the same order stay out of it.
 */
function expandLinkedPaymentRows(
  identifiers: ReadonlySet<string>,
  rows: PaymentRow[],
): PaymentRow[] {
  const matched = new Set(paymentRowsMatchingIdentifiers(new Set(identifiers), rows));
  const linkedIdentifiers = new Set<string>(identifiers);
  for (const payment of matched) {
    for (const id of paymentRowIdentifiers(payment)) linkedIdentifiers.add(id);
  }
  let expanded = true;
  while (expanded) {
    expanded = false;
    for (const payment of rows) {
      if (matched.has(payment)) continue;
      const rowIds = paymentRowIdentifiers(payment);
      if ([...rowIds].some((id) => linkedIdentifiers.has(id))) {
        matched.add(payment);
        for (const id of rowIds) linkedIdentifiers.add(id);
        expanded = true;
      }
    }
  }
  return rows.filter((payment) => matched.has(payment));
}

function mergeProviderIdentifiers(payment: PaymentRow, identifiers: Set<string>): string[] {
  const known = paymentRowIdentifiers(payment);
  for (const id of identifiers) addIdentifier(known, id);
  known.delete(payment.externalId);
  // Sorted so a replayed link/event writes a byte-identical alias list.
  return [...known].sort();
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
    /** Provider idempotency key of the attempt, recorded with the stored session. */
    idempotencyKey?: string;
    /**
     * #296 — the recovery sweep persists an already-created session inside its
     * own order-locked transaction, so "store the session" and "record the
     * recovery outcome" commit or roll back together.
     */
    tx?: DrizzleTx;
  }): Promise<{ orderStatus: string }> {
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

    const storeSession = async (tx: DrizzleTx): Promise<{ orderStatus: string }> => {
      // Webhooks and outbound persistence take the same order lock. The provider
      // binding is committed before the network request, so a conflicting retry
      // is rejected without creating a second remote session.
      const [order] = await tx
        .select({
          status: orders.status,
          totalInCents: orders.totalInCents,
          currency: orders.currency,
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
      if (order.status === "cancelled") return { orderStatus: order.status };

      // Check every explicit provider ID globally before linking any rows. A
      // session ID or alias already assigned to another order — as a primary
      // external_id or recorded in that order's payment payload — is a hard
      // conflict. The claim is serialized per identifier (PAY-ALIAS-AC-01/02).
      const externalRows = await lockProviderIdentifierOwners(tx, provider, sessionIdentifiers);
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
        .orderBy(payments.id)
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

      const matchingPayments = expandLinkedPaymentRows(sessionIdentifiers, orderPayments);
      if (matchingPayments.length === 0) {
        // A session persisted after the order closed (refunded, settled or
        // cancelled while the provider request was in flight) must not create a
        // stale pending payment row. The caller uses the returned order status
        // to avoid handing off a live session for a refunded order.
        if (order.status === "pending_payment") {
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
        }
        await markPaymentAttemptPersisted(tx, {
          orderId,
          provider,
          idempotencyKey: params.idempotencyKey ?? "",
          externalId,
        });
        return { orderStatus: order.status };
      }

      // Older releases could store a Checkout Session and PaymentIntent as
      // separate rows. Explicit Stripe IDs in the session/event payload prove
      // their relationship; enrich every linked row without deleting history
      // or rewriting its external ID, amount, or currency snapshot.
      //
      // PAY-TERM-AC-03 (#293): because the session proves these rows are one
      // payment, they must not disagree about its terminal status. An earlier
      // webhook may have settled or refunded the intent row while the historical
      // session row stayed `pending`; reconcile the linked rows under the same
      // order lock. A linked row's `failed` status is an attempt outcome, not
      // payment truth, so it is never folded into the reconciled status.
      const reconciledStatus = reconcileLinkedPaymentStatus(
        matchingPayments.map((payment) => payment.status).filter((status) => status !== "failed"),
      );
      for (const payment of matchingPayments) {
        const payload = mergeSessionPayload(payment, session, externalId, sessionIdentifiers);
        const status =
          reconciledStatus === null
            ? payment.status
            : nextPaymentStatus(payment.status, reconciledStatus);
        await tx.update(payments).set({ payload, status }).where(eq(payments.id, payment.id));
      }
      await markPaymentAttemptPersisted(tx, {
        orderId,
        provider,
        idempotencyKey: params.idempotencyKey ?? "",
        externalId,
      });
      return { orderStatus: order.status };
    };

    return params.tx ? storeSession(params.tx) : db.transaction(storeSession);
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
    if (existingEvent && event.status !== "refunded") {
      return {
        status: "already_processed",
        eventId: event.eventId,
        orderId: event.orderId,
      };
    }

    let transitionedToPaid = false;
    let alreadyProcessed = false;
    let settlementConflict: string | null = null;
    let confirmedBookings: Awaited<ReturnType<typeof confirmPendingBookingsForOrder>> = [];
    await db.transaction(async (tx) => {
      const [order] = await tx
        .select({
          id: orders.id,
          currency: orders.currency,
          totalInCents: orders.totalInCents,
          status: orders.status,
          paymentProvider: orders.paymentProvider,
          metadata: orders.metadata,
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
        // PAY-TERM-AC-01 recovery (PR #354 review): a pre-#293 handler recorded
        // a verified full-refund event in the ledger and marked payment rows
        // `refunded`, but never closed the pending order or released its
        // reserved stock and pending booking holds. A ledgered refund event
        // whose order is still `pending_payment` is such a legacy
        // acknowledgment: let it fall through the normal refund transition
        // below (skipping the duplicate ledger insert) so capacity is
        // reconciled exactly once. A completed transition has already moved the
        // order out of `pending_payment`, so every other replay stays
        // `already_processed`.
        if (event.status !== "refunded" || order.status !== "pending_payment") {
          alreadyProcessed = true;
          return;
        }
      }

      // Lock order (#354 review): both entry points take the provider-identifier
      // advisory locks before any payment row lock. Taking the order's payment
      // rows first would let a conflicting session claim (advisory lock held,
      // waiting on a row) deadlock with this valid webhook (row held, waiting
      // on the advisory lock) instead of that claim returning
      // `external_id_conflict`.
      const eventIdentifiers = eventPaymentIdentifiers(event);
      const externalRows = await lockProviderIdentifierOwners(tx, event.provider, eventIdentifiers);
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

      const orderPayments = await tx
        .select()
        .from(payments)
        .where(eq(payments.orderId, order.id))
        .orderBy(payments.id)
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

      const matchingPayments = expandLinkedPaymentRows(eventIdentifiers, orderPayments);

      // Only fully validated events enter the replay ledger. A mismatched signed
      // event can be corrected and resent without being hidden by an idempotency
      // record, and payment/order writes commit atomically with this insert. The
      // legacy-refund recovery path above operates on an entry that already
      // exists, so it never inserts a second copy.
      if (!replayedEvent) {
        await tx.insert(processedWebhookEvents).values({
          provider: event.provider,
          eventId: event.eventId,
          eventType: event.eventType,
          payload: event.rawPayload,
        });
      }

      if (matchingPayments.length > 0) {
        // PAY-TERM-AC-03: linked rows describe one payment, so a signed event
        // reconciles all of them to the same terminal status instead of leaving
        // a linked session row pending beside a refunded/settled intent row.
        // The incoming event status is always part of the evidence.
        const reconciledStatus = reconcileLinkedPaymentStatus([
          ...matchingPayments
            .map((payment) => payment.status)
            .filter((status) => status !== "failed"),
          event.status,
        ]);
        for (const payment of matchingPayments) {
          await tx
            .update(payments)
            .set({
              status:
                reconciledStatus === null
                  ? nextPaymentStatus(payment.status, event.status)
                  : nextPaymentStatus(payment.status, reconciledStatus),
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
        // #292 AC-03: a paid order must not silently end up without a valid
        // session. Never re-confirm a cancelled hold (its slot may already be
        // resold); record the divergence for operator recovery instead. This
        // applies to *every* unfulfilled linked session, not only when nothing
        // could be confirmed: one confirmed sibling must not mask a cancelled one.
        if (await hasUnfulfilledLinkedBooking(order.id, tx)) {
          settlementConflict = "paid_without_confirmable_booking";
          await recordSettlementConflict(tx, {
            orderId: order.id,
            reason: settlementConflict,
            eventId: event.eventId,
          });
        }
        transitionedToPaid = true;
      } else if (event.status === "refunded" && order.status === "pending_payment") {
        // PAY-TERM-AC-01 (#293): a verified full refund of a pending order is a
        // terminal transition. Release the reservation and resolve linked
        // booking holds in this same transaction; the order is never fulfilled
        // or marked paid, and the payment rows above stay `refunded`.
        const [refundedOrder] = await tx
          .update(orders)
          .set({ status: "refunded", updatedAt: new Date() })
          .where(and(eq(orders.id, order.id), eq(orders.status, "pending_payment")))
          .returning({ id: orders.id });
        if (refundedOrder) {
          await inventoryService.releaseReservation(stockItems, tx);
          await releasePendingBookingHoldsForOrder(order.id, tx, "payment_refunded");
        }
      } else if (event.status === "succeeded" && order.status === "cancelled") {
        // #296 AC-03: the reservation was already released by a definitive
        // no-payment outcome, but signed evidence now says funds were
        // collected. The payment row keeps that evidence; the order is not
        // resurrected, its stock is not re-reserved and no cancelled hold is
        // re-confirmed. An operator decides how to refund or re-book.
        settlementConflict = "paid_after_cancellation";
        await recordSettlementConflict(tx, {
          orderId: order.id,
          reason: settlementConflict,
          eventId: event.eventId,
        });
      } else if (
        event.status === "failed" &&
        !event.retryableFailure &&
        !matchingSuccess &&
        order.status === "pending_payment"
      ) {
        // The signature and amount prove the event belongs to this order, not to
        // the *current* payable session. When the attempt knows its provider id,
        // an event for a different session is an older attempt's failure and must
        // not cancel an order whose successor can still be paid.
        const attemptExternalId = readPaymentAttempt(order.metadata)?.externalId ?? null;
        const belongsToCurrentSession =
          !attemptExternalId || eventIdentifiers.has(attemptExternalId);
        if (!belongsToCurrentSession) {
          settlementConflict = "failure_for_superseded_session";
          await recordSettlementConflict(tx, {
            orderId: order.id,
            reason: settlementConflict,
            eventId: event.eventId,
          });
        } else {
          await tx
            .update(orders)
            .set({ status: "cancelled", updatedAt: new Date() })
            .where(and(eq(orders.id, order.id), eq(orders.status, "pending_payment")));
          await inventoryService.releaseReservation(stockItems, tx);
          // #296 AC-03 — a definitive failure resolves the holds too, instead of
          // leaving the appointment slot reserved until the 15-minute sweep.
          await cancelPendingBookingHoldsForOrder(order.id, tx);
          await markPaymentAttemptTerminal({ orderId: order.id, status: "no_payment", tx });
        }
      }
    });

    if (settlementConflict) {
      logger.error("Settlement evidence conflicts with the order's booking/reservation state", {
        orderId: event.orderId,
        eventId: event.eventId,
        reason: settlementConflict,
      });
    }

    if (alreadyProcessed) {
      return {
        status: "already_processed",
        eventId: event.eventId,
        orderId: event.orderId,
      };
    }

    if (transitionedToPaid) {
      // #296 — the signed event is the terminal outcome for this attempt, so the
      // recovery sweep stops counting it as unknown.
      void markPaymentAttemptTerminal({
        orderId: event.orderId,
        status: "settled",
        externalId: event.externalPaymentId,
      }).catch((err) => {
        logger.warn("Failed to close the recovered payment attempt", {
          orderId: event.orderId,
          error: err,
        });
      });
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
