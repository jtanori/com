import { eq } from "drizzle-orm";
import { db, type DrizzleTx } from "@/infrastructure/db/client";
import { orders } from "@/infrastructure/db/schema";
import type { PaymentProviderName } from "./types";

/**
 * #296 / PAY-SESSION AC-01 — the durable record of one outbound payment
 * attempt.
 *
 * A missing local `payments` row is **not** evidence that the provider never
 * received a request: the create call is a network write whose reply can be
 * lost after the provider accepted it, and the local persistence step can fail
 * after a successful create. Without a marker written *before* the request,
 * every crash between "order created" and "session persisted" looks identical
 * to "nothing was ever sent", so a recovery sweep could release stock for an
 * order the buyer could still pay.
 *
 * The marker lives in `orders.metadata` rather than a new table: it is
 * order-scoped, written only under the order row lock (the same lock webhooks,
 * checkout retries and the recovery sweep take), and therefore needs no new
 * migration, no new uniqueness constraint, and no second state machine. It is
 * bookkeeping for recovery, never an alternative source of payment truth —
 * only a signed provider event settles an order.
 */
export const PAYMENT_ATTEMPT_METADATA_KEY = "paymentAttempt";
export const PAYMENT_RECOVERY_METADATA_KEY = "paymentRecovery";

export type PaymentAttemptStatus =
  /** The request may have reached the provider; the outcome is unknown. */
  | "dispatching"
  /** The provider returned a session, but the local payment row is not proven. */
  | "session_created"
  /** The provider session is stored locally; signed webhooks own the outcome. */
  | "persisted"
  /** A proven pre-send failure: no request left this process. */
  | "not_sent"
  /** Definitive terminal no-payment evidence: reservations were released. */
  | "no_payment"
  /** Settled or otherwise terminal through the normal settlement path. */
  | "settled";

export interface PaymentAttemptRecord {
  status: PaymentAttemptStatus;
  provider: PaymentProviderName;
  /** The provider idempotency key used for this attempt (`checkout_<orderId>`). */
  idempotencyKey: string;
  startedAt: string;
  updatedAt: string;
  /** Known only once the provider replied (or a lookup recovered it). */
  externalId?: string;
  /** Last structured provider/internal error code, for operator triage. */
  lastErrorCode?: string;
  /**
   * Provider-hosted return/cancel URLs used for this attempt. Recovery replays
   * the provider request with the original idempotency key, which needs the
   * same hosted URL pair a buyer retry would send.
   */
  successUrl?: string;
  cancelUrl?: string;
  /**
   * SHA-256 of the provider request projection this attempt dispatched with
   * (`id, total, currency, email, name, line items, hosted URLs`).
   *
   * Recovery replays that request. A provider rejection only proves anything
   * about the *original* dispatch when the replay is byte-identical, so the
   * sweep compares this fingerprint before treating a rejection as evidence.
   * Absent on markers written by a build that predates the fingerprint; such an
   * attempt is never released on a replay rejection.
   */
  requestFingerprint?: string;
}

export interface PaymentRecoveryRecord {
  /** Number of bounded reconciliation passes claimed for this attempt. */
  runs: number;
  /** Lease marker; a second worker skips an attempt claimed this recently. */
  claimedAt: string | null;
  /**
   * First observation of definitive terminal no-payment evidence. The sweep
   * waits a quiet window after this timestamp before releasing reservations,
   * because an asynchronous payment method can still settle afterwards.
   */
  firstTerminalObservedAt: string | null;
  lastRunAt: string | null;
  outcome: string | null;
  /** Set when automation must stop and an operator has to decide. */
  requiresOperator: boolean;
  /**
   * Identity of the worker that currently holds the lease. A worker that resumes
   * after its lease expired finds a different claim id (or none) and must not
   * apply its stale provider evidence or clear the successor's lease.
   */
  claimId: string | null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function readRecord(metadata: unknown, key: string): Record<string, unknown> | null {
  if (!isRecord(metadata)) return null;
  const value = metadata[key];
  return isRecord(value) ? value : null;
}

/** Checkout evidence writers must still own the dispatch under the order lock.
 * Calls without a dispatch ID retain the recovery/legacy helper contract. */
function ownsCheckoutDispatch(metadata: unknown, dispatchId: string | undefined): boolean {
  return dispatchId === undefined || readRecord(metadata, "checkoutDispatch")?.id === dispatchId;
}

/** Typed read of the persisted attempt marker; null when none was written. */
export function readPaymentAttempt(metadata: unknown): PaymentAttemptRecord | null {
  const value = readRecord(metadata, PAYMENT_ATTEMPT_METADATA_KEY);
  if (!value) return null;
  if (typeof value.status !== "string") return null;
  if (typeof value.provider !== "string") return null;
  if (typeof value.idempotencyKey !== "string") return null;
  if (typeof value.startedAt !== "string" || typeof value.updatedAt !== "string") return null;
  return {
    status: value.status as PaymentAttemptStatus,
    provider: value.provider as PaymentProviderName,
    idempotencyKey: value.idempotencyKey,
    startedAt: value.startedAt,
    updatedAt: value.updatedAt,
    ...(typeof value.externalId === "string" ? { externalId: value.externalId } : {}),
    ...(typeof value.lastErrorCode === "string" ? { lastErrorCode: value.lastErrorCode } : {}),
    ...(typeof value.successUrl === "string" ? { successUrl: value.successUrl } : {}),
    ...(typeof value.cancelUrl === "string" ? { cancelUrl: value.cancelUrl } : {}),
    ...(typeof value.requestFingerprint === "string"
      ? { requestFingerprint: value.requestFingerprint }
      : {}),
  };
}

export function readPaymentRecovery(metadata: unknown): PaymentRecoveryRecord | null {
  const value = readRecord(metadata, PAYMENT_RECOVERY_METADATA_KEY);
  if (!value) return null;
  return {
    runs: typeof value.runs === "number" && Number.isSafeInteger(value.runs) ? value.runs : 0,
    claimedAt: typeof value.claimedAt === "string" ? value.claimedAt : null,
    firstTerminalObservedAt:
      typeof value.firstTerminalObservedAt === "string" ? value.firstTerminalObservedAt : null,
    lastRunAt: typeof value.lastRunAt === "string" ? value.lastRunAt : null,
    outcome: typeof value.outcome === "string" ? value.outcome : null,
    requiresOperator: value.requiresOperator === true,
    claimId: typeof value.claimId === "string" ? value.claimId : null,
  };
}

type MetadataWriter = Pick<DrizzleTx, "select" | "update">;

/**
 * Read-modify-write of `orders.metadata.paymentAttempt`.
 *
 * Every caller holds the order row lock (`SELECT ... FOR UPDATE`) in the same
 * transaction, which is what makes a plain read-merge-write safe here: webhook
 * settlement, checkout retries, the recovery sweep and order cancellation all
 * serialize on that row.
 */
async function writeAttempt(
  client: MetadataWriter,
  orderId: string,
  attempt: PaymentAttemptRecord,
): Promise<void> {
  const [row] = await client
    .select({ metadata: orders.metadata })
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1);
  const metadata = isRecord(row?.metadata) ? row.metadata : {};
  await client
    .update(orders)
    .set({ metadata: { ...metadata, [PAYMENT_ATTEMPT_METADATA_KEY]: attempt } })
    .where(eq(orders.id, orderId));
}

async function writeRecovery(
  client: MetadataWriter,
  orderId: string,
  recovery: PaymentRecoveryRecord,
): Promise<void> {
  const [row] = await client
    .select({ metadata: orders.metadata })
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1);
  const metadata = isRecord(row?.metadata) ? row.metadata : {};
  await client
    .update(orders)
    .set({ metadata: { ...metadata, [PAYMENT_RECOVERY_METADATA_KEY]: recovery } })
    .where(eq(orders.id, orderId));
}

/**
 * Commit "a request is about to leave this process" **before** the network
 * call. Returning `false` means the order was no longer `pending_payment` (a
 * signed event settled it, or another worker cancelled it) and the caller must
 * not open a provider session.
 */
export async function beginPaymentDispatch(params: {
  /** Internal checkout lease identity; not a provider idempotency key. */
  dispatchId?: string;
  orderId: string;
  provider: PaymentProviderName;
  idempotencyKey: string;
  successUrl?: string;
  cancelUrl?: string;
  /** Fingerprint of the exact request about to be sent (see `PaymentAttemptRecord`). */
  requestFingerprint?: string;
  now?: Date;
}): Promise<boolean> {
  const now = (params.now ?? new Date()).toISOString();
  return db.transaction(async (tx) => {
    const [order] = await tx
      .select({
        status: orders.status,
        paymentProvider: orders.paymentProvider,
        metadata: orders.metadata,
      })
      .from(orders)
      .where(eq(orders.id, params.orderId))
      .for("update")
      .limit(1);
    if (!order || order.status !== "pending_payment") return false;
    if (!ownsCheckoutDispatch(order.metadata, params.dispatchId)) return false;
    if (order.paymentProvider !== params.provider) {
      // The binding is written before this marker; a disagreement means the
      // caller and the stored order disagree and no request may be sent.
      return false;
    }
    // A retry for the *same* idempotency key is a retry of the same request, not
    // a new one: the provider will replay its original answer, so the evidence
    // that describes it (when the first attempt started, and the exact request
    // snapshot the sweep compares replays against) must be carried forward, not
    // overwritten by whatever the retry happens to build today.
    const previous = readPaymentAttempt(order.metadata);
    const sameAttempt = previous !== null && previous.idempotencyKey === params.idempotencyKey;
    await writeAttempt(tx, params.orderId, {
      status: "dispatching",
      provider: params.provider,
      idempotencyKey: params.idempotencyKey,
      startedAt: sameAttempt ? previous.startedAt : now,
      updatedAt: now,
      ...(sameAttempt && previous.successUrl
        ? { successUrl: previous.successUrl }
        : params.successUrl
          ? { successUrl: params.successUrl }
          : {}),
      ...(sameAttempt && previous.cancelUrl
        ? { cancelUrl: previous.cancelUrl }
        : params.cancelUrl
          ? { cancelUrl: params.cancelUrl }
          : {}),
      ...(sameAttempt
        ? previous.requestFingerprint
          ? { requestFingerprint: previous.requestFingerprint }
          : {}
        : params.requestFingerprint
          ? { requestFingerprint: params.requestFingerprint }
          : {}),
    });
    return true;
  });
}

/** Record that the provider returned a session, before attempting to store it. */
export async function markPaymentSessionCreated(params: {
  /** Internal checkout lease identity; not a provider idempotency key. */
  dispatchId?: string;
  orderId: string;
  provider: PaymentProviderName;
  externalId: string;
  idempotencyKey: string;
  now?: Date;
}): Promise<void> {
  const now = (params.now ?? new Date()).toISOString();
  await db.transaction(async (tx) => {
    const [row] = await tx
      .select({ metadata: orders.metadata, status: orders.status })
      .from(orders)
      .where(eq(orders.id, params.orderId))
      .for("update")
      .limit(1);
    if (!row || !ownsCheckoutDispatch(row.metadata, params.dispatchId)) return;
    if (params.dispatchId !== undefined && row.status !== "pending_payment") return;
    const existing = readPaymentAttempt(row.metadata);
    await writeAttempt(tx, params.orderId, {
      status: "session_created",
      provider: params.provider,
      idempotencyKey: existing?.idempotencyKey ?? params.idempotencyKey,
      externalId: params.externalId,
      startedAt: existing?.startedAt ?? now,
      updatedAt: now,
      ...(existing?.successUrl ? { successUrl: existing.successUrl } : {}),
      ...(existing?.cancelUrl ? { cancelUrl: existing.cancelUrl } : {}),
      ...(existing?.requestFingerprint ? { requestFingerprint: existing.requestFingerprint } : {}),
    });
  });
}

/**
 * Mark the attempt persisted inside the transaction that writes the `payments`
 * row, so "the session is stored" and "the marker says stored" commit together.
 */
export async function markPaymentAttemptPersisted(
  tx: DrizzleTx,
  params: {
    orderId: string;
    provider: PaymentProviderName;
    idempotencyKey: string;
    externalId: string;
    now?: Date;
  },
): Promise<void> {
  const now = (params.now ?? new Date()).toISOString();
  const [row] = await tx
    .select({ metadata: orders.metadata })
    .from(orders)
    .where(eq(orders.id, params.orderId))
    .for("update")
    .limit(1);
  const existing = readPaymentAttempt(row?.metadata);
  await writeAttempt(tx, params.orderId, {
    status: "persisted",
    provider: params.provider,
    idempotencyKey: existing?.idempotencyKey ?? params.idempotencyKey,
    startedAt: existing?.startedAt ?? now,
    updatedAt: now,
    externalId: params.externalId,
  });
}

/**
 * Record the *specific* failure evidence on the attempt.
 *
 * - `not_sent`: the adapter proved no request left the process.
 * - `dispatching`: the request may have been accepted; the outcome is unknown.
 *
 * This never decides whether to release reservations; that is
 * `paymentFailureDisposition` (first attempt) and the recovery sweep (later).
 */
export async function markPaymentAttemptFailure(params: {
  /** Internal checkout lease identity; not a provider idempotency key. */
  dispatchId?: string;
  orderId: string;
  provider: PaymentProviderName;
  idempotencyKey: string;
  externalId?: string;
  dispatched: boolean;
  code: string;
  now?: Date;
}): Promise<void> {
  const now = (params.now ?? new Date()).toISOString();
  await db.transaction(async (tx) => {
    const [row] = await tx
      .select({ metadata: orders.metadata, status: orders.status })
      .from(orders)
      .where(eq(orders.id, params.orderId))
      .for("update")
      .limit(1);
    if (!row || !ownsCheckoutDispatch(row.metadata, params.dispatchId)) return;
    if (params.dispatchId !== undefined && row.status !== "pending_payment") return;
    const existing = readPaymentAttempt(row.metadata);
    await writeAttempt(tx, params.orderId, {
      status: params.dispatched ? "dispatching" : "not_sent",
      provider: params.provider,
      idempotencyKey: existing?.idempotencyKey ?? params.idempotencyKey,
      startedAt: existing?.startedAt ?? now,
      updatedAt: now,
      ...(params.externalId ? { externalId: params.externalId } : {}),
      ...(existing?.successUrl ? { successUrl: existing.successUrl } : {}),
      ...(existing?.cancelUrl ? { cancelUrl: existing.cancelUrl } : {}),
      ...(existing?.requestFingerprint ? { requestFingerprint: existing.requestFingerprint } : {}),
      lastErrorCode: params.code,
    });
  });
}

/** Close the attempt after a definitive outcome (release, or settled). */
export async function markPaymentAttemptTerminal(params: {
  orderId: string;
  status: Extract<PaymentAttemptStatus, "no_payment" | "settled">;
  externalId?: string;
  /** Provider/internal error code that justified the terminal outcome. */
  errorCode?: string;
  now?: Date;
  /** Reuse a caller's order-locked transaction (webhook settlement). */
  tx?: DrizzleTx;
}): Promise<void> {
  const now = (params.now ?? new Date()).toISOString();
  const closeAttempt = async (tx: DrizzleTx) => {
    const [row] = await tx
      .select({ metadata: orders.metadata })
      .from(orders)
      .where(eq(orders.id, params.orderId))
      .for("update")
      .limit(1);
    if (!row) return;
    const existing = readPaymentAttempt(row.metadata);
    if (!existing) return;
    await writeAttempt(tx, params.orderId, {
      ...existing,
      status: params.status,
      updatedAt: now,
      ...(params.externalId ? { externalId: params.externalId } : {}),
      ...(params.errorCode ? { lastErrorCode: params.errorCode } : {}),
    });
  };

  await (params.tx ? closeAttempt(params.tx) : db.transaction(closeAttempt));
}

/** Update the recovery bookkeeping for one attempt (sweep-owned). */
export async function writePaymentRecovery(
  client: MetadataWriter,
  orderId: string,
  recovery: PaymentRecoveryRecord,
): Promise<void> {
  await writeRecovery(client, orderId, recovery);
}

/**
 * #292 AC-03 / #296 AC-03 — record an outcome that automation must not resolve
 * on its own: funds were confirmed but the order's session could not be
 * confirmed (it was cancelled or its slot may already be resold), or a
 * definitive no-payment outcome disagreed with the provider.
 *
 * The flag is bookkeeping for operator recovery. It never changes the order
 * status, never re-confirms a cancelled hold and never releases a reservation.
 */
export async function recordSettlementConflict(
  tx: DrizzleTx,
  params: { orderId: string; reason: string; eventId?: string; now?: Date },
): Promise<void> {
  const now = (params.now ?? new Date()).toISOString();
  const [row] = await tx
    .select({ metadata: orders.metadata })
    .from(orders)
    .where(eq(orders.id, params.orderId))
    .for("update")
    .limit(1);
  if (!row) return;
  const metadata = isRecord(row.metadata) ? row.metadata : {};
  const existing = isRecord(metadata.settlementConflict) ? metadata.settlementConflict : {};
  await tx
    .update(orders)
    .set({
      metadata: {
        ...metadata,
        settlementConflict: {
          ...existing,
          reason: params.reason,
          detectedAt: now,
          ...(params.eventId ? { eventId: params.eventId } : {}),
        },
      },
    })
    .where(eq(orders.id, params.orderId));
}
