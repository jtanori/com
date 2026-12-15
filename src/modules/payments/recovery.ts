import { and, eq, inArray, sql } from "drizzle-orm";
import { db, type DrizzleTx } from "@/infrastructure/db/client";
import { orderItems, orders, orderAddresses, payments } from "@/infrastructure/db/schema";
import { orderService } from "@/modules/orders/service";
import { createLogger } from "@/infrastructure/logging/logger";
import {
  PAYMENT_RECOVERY_METADATA_KEY,
  markPaymentAttemptTerminal,
  readPaymentAttempt,
  readPaymentRecovery,
  writePaymentRecovery,
  type PaymentAttemptRecord,
  type PaymentRecoveryRecord,
} from "./attempts";
import { paymentService } from "./service";
import {
  PaymentProviderError,
  type PaymentOrderInput,
  type PaymentProviderName,
  type PaymentSessionCreated,
  type PaymentSessionLookup,
} from "./types";

const logger = createLogger("payments");

/**
 * #296 — bounded, idempotent recovery for `pending_payment` orders that have no
 * usable local provider session.
 *
 * Every decision here rests on *evidence*, never on elapsed time or a missing
 * row:
 *
 * - `dispatching` — a request may have left the process, so the original
 *   provider request is replayed with the **same** idempotency key. That is the
 *   buyer's own retry path, not a second attempt, and providers that honour the
 *   key return the first session instead of creating another.
 * - `session_created` — the provider answered with a session but the local row
 *   did not commit; the session is looked up by its provider id.
 * - no marker at all — proof that no request was sent **only** for orders
 *   created after this release, because the marker is committed before the
 *   network call. Older orders are surfaced for an operator instead.
 *
 * Reservations are released only on definitive terminal no-payment evidence,
 * and only after a quiet window: an asynchronous payment method can still
 * settle a session that already looks expired.
 */
export const PAYMENT_RECOVERY_MIN_AGE_MS = 5 * 60_000;
export const PAYMENT_RECOVERY_LEASE_MS = 2 * 60_000;
export const PAYMENT_RECOVERY_QUIET_MS = 30 * 60_000;
export const PAYMENT_RECOVERY_MAX_RUNS = 6;
export const PAYMENT_RECOVERY_BATCH = 10;
/**
 * Orders created before the attempt marker shipped cannot be distinguished from
 * a lost in-flight attempt, so they are never released automatically. Update
 * this constant (not the code) if the marker is ever backfilled.
 */
export const PAYMENT_ATTEMPT_MARKER_EPOCH = new Date("2026-12-15T00:00:00.000Z");

export type PaymentRecoveryOutcome =
  | "session_recovered"
  | "released_definitive_no_payment"
  | "released_no_request_sent"
  | "awaiting_quiet_window"
  | "paid_requires_settlement"
  | "lookup_unavailable"
  | "unknown_outcome"
  | "superseded";

export interface PaymentRecoverySummary {
  scanned: number;
  sessionRecovered: number;
  released: number;
  awaitingQuietWindow: number;
  paidRequiresSettlement: number;
  unknown: number;
  requiresOperator: number;
  superseded: number;
}

export interface PaymentRecoveryOptions {
  now?: Date;
  limit?: number;
  markerEpoch?: Date;
  minAgeMs?: number;
  leaseMs?: number;
  quietMs?: number;
  maxRuns?: number;
  /**
   * Operator/test seam: reconcile only these orders instead of the bounded
   * global batch. A targeted run is safe because every decision is still made
   * under the order row lock.
   */
  onlyOrderIds?: string[];
  /**
   * Test seam: runs after candidate selection and before an attempt is claimed,
   * so a suite can deterministically interleave a webhook or a checkout retry.
   */
  afterSelect?: (orderId: string) => Promise<void>;
}

interface Claim {
  orderId: string;
  provider: PaymentProviderName;
  attempt: PaymentAttemptRecord | null;
  recovery: PaymentRecoveryRecord;
  /** Attempt snapshot taken under the lock; a later change means "superseded". */
  attemptUpdatedAt: string | null;
  createdAt: Date;
}

type NetworkResult =
  | { kind: "lookup"; lookup: PaymentSessionLookup; idempotencyKey: string }
  | { kind: "replayed_session"; session: PaymentSessionCreated; idempotencyKey: string }
  | { kind: "not_configured" }
  | { kind: "replay_not_sent"; error: PaymentProviderError }
  | { kind: "replay_rejected"; error: PaymentProviderError }
  | { kind: "lookup_error"; error: PaymentProviderError };

function emptySummary(): PaymentRecoverySummary {
  return {
    scanned: 0,
    sessionRecovered: 0,
    released: 0,
    awaitingQuietWindow: 0,
    paidRequiresSettlement: 0,
    unknown: 0,
    requiresOperator: 0,
    superseded: 0,
  };
}

/**
 * Selects a bounded batch of orders whose payment outcome is genuinely unknown.
 * A persisted session is excluded: signed webhooks own that order's outcome.
 */
async function selectCandidates(params: {
  now: Date;
  limit: number;
  minAgeMs: number;
  onlyOrderIds?: string[];
}): Promise<string[]> {
  const ageThreshold = new Date(params.now.getTime() - params.minAgeMs);
  const rows = await db
    .select({ id: orders.id })
    .from(orders)
    .where(
      and(
        eq(orders.status, "pending_payment"),
        sql`${orders.createdAt} < ${ageThreshold.toISOString()}::timestamptz`,
        ...(params.onlyOrderIds ? [inArray(orders.id, params.onlyOrderIds)] : []),
        // Unknown-outcome attempts.
        sql`coalesce(${orders.metadata} -> 'paymentAttempt' ->> 'status', '') in ('dispatching', 'session_created')`,
      ),
    )
    .orderBy(orders.createdAt)
    .limit(params.limit);

  // Orders with no marker at all. Whether that proves "no request was sent"
  // depends on when the order was created (see `PAYMENT_ATTEMPT_MARKER_EPOCH`),
  // so the decision stays in the per-order claim, not in this filter: a
  // pre-marker order must still be *surfaced*, never silently ignored.
  const unmarked = await db
    .select({ id: orders.id })
    .from(orders)
    .where(
      and(
        eq(orders.status, "pending_payment"),
        sql`${orders.createdAt} < ${ageThreshold.toISOString()}::timestamptz`,
        sql`${orders.metadata} -> 'paymentAttempt' is null`,
        ...(params.onlyOrderIds ? [inArray(orders.id, params.onlyOrderIds)] : []),
      ),
    )
    .orderBy(orders.createdAt)
    .limit(params.limit);

  return [...new Set([...rows, ...unmarked].map((row) => row.id))].slice(0, params.limit);
}

/**
 * Claims one attempt under the order row lock. The lease stops two workers (or a
 * worker and a buyer retry) from acting on the same unknown outcome twice.
 */
async function claimAttempt(params: {
  orderId: string;
  now: Date;
  leaseMs: number;
  maxRuns: number;
}): Promise<Claim | null> {
  return db.transaction(async (tx) => {
    const [order] = await tx
      .select({
        id: orders.id,
        status: orders.status,
        paymentProvider: orders.paymentProvider,
        metadata: orders.metadata,
        createdAt: orders.createdAt,
      })
      .from(orders)
      .where(eq(orders.id, params.orderId))
      .for("update")
      .limit(1);
    if (!order || order.status !== "pending_payment") return null;

    const settled = await tx
      .select({ id: payments.id })
      .from(payments)
      .where(
        and(eq(payments.orderId, order.id), inArray(payments.status, ["succeeded", "refunded"])),
      )
      .limit(1);
    if (settled.length > 0) return null;

    const attempt = readPaymentAttempt(order.metadata);
    const recovery = readPaymentRecovery(order.metadata) ?? {
      runs: 0,
      claimedAt: null,
      firstTerminalObservedAt: null,
      lastRunAt: null,
      outcome: null,
      requiresOperator: false,
    };
    if (recovery.requiresOperator) return null;
    if (recovery.runs >= params.maxRuns) return null;
    if (recovery.claimedAt) {
      const claimedAt = new Date(recovery.claimedAt).getTime();
      if (Number.isFinite(claimedAt) && params.now.getTime() - claimedAt < params.leaseMs) {
        return null;
      }
    }
    const provider = attempt?.provider ?? (order.paymentProvider as PaymentProviderName | null);
    if (!provider) return null;

    const next: PaymentRecoveryRecord = {
      ...recovery,
      runs: recovery.runs + 1,
      claimedAt: params.now.toISOString(),
      lastRunAt: params.now.toISOString(),
    };
    await writePaymentRecovery(tx, order.id, next);

    return {
      orderId: order.id,
      provider,
      attempt,
      recovery: next,
      attemptUpdatedAt: attempt?.updatedAt ?? null,
      createdAt: order.createdAt,
    };
  });
}

/** Rebuilds the provider projection a buyer retry would send for this order. */
async function buildPaymentOrder(claim: Claim, attempt: PaymentAttemptRecord) {
  const [order] = await db.select().from(orders).where(eq(orders.id, claim.orderId)).limit(1);
  if (!order) return null;
  const items = await db.select().from(orderItems).where(eq(orderItems.orderId, claim.orderId));
  const addresses = await db
    .select()
    .from(orderAddresses)
    .where(eq(orderAddresses.orderId, claim.orderId));
  const shipping = addresses.find((address) => address.type === "shipping");

  const lines: NonNullable<PaymentOrderInput["items"]> = items.map((item) => ({
    title: item.productTitle,
    unitPriceInCents: item.unitPriceInCents,
    quantity: item.quantity,
  }));
  if (order.shippingInCents > 0) {
    lines.push({
      title: "Shipping",
      unitPriceInCents: order.shippingInCents,
      quantity: 1,
      kind: "shipping",
    });
  }
  if (order.taxInCents > 0) {
    lines.push({
      title: "Tax",
      unitPriceInCents: order.taxInCents,
      quantity: 1,
      kind: "tax",
    });
  }

  const paymentOrder: PaymentOrderInput = {
    id: order.id,
    orderNumber: order.orderNumber,
    totalInCents: order.totalInCents,
    currency: order.currency,
    customerEmail: order.guestEmail ?? null,
    customerName: shipping?.fullName ?? null,
    items: lines,
    // The attempt keeps the hosted URLs it dispatched with, so a replay sends
    // the same request the buyer's retry would and cannot invent new ones.
    ...(attempt.successUrl ? { successUrl: attempt.successUrl } : {}),
    ...(attempt.cancelUrl ? { cancelUrl: attempt.cancelUrl } : {}),
  };
  return paymentOrder;
}

async function runNetworkStep(claim: Claim): Promise<NetworkResult> {
  const attempt = claim.attempt;
  if (!attempt) return { kind: "not_configured" };

  if (attempt.externalId) {
    try {
      const lookup = await paymentService
        .getAdapter(claim.provider)
        .retrievePaymentSession(attempt.externalId);
      return { kind: "lookup", lookup, idempotencyKey: attempt.idempotencyKey };
    } catch (error) {
      if (error instanceof PaymentProviderError) {
        return { kind: "lookup_error", error };
      }
      throw error;
    }
  }

  // No provider id yet: replay the original request with the original key.
  const paymentOrder = await buildPaymentOrder(claim, attempt);
  if (!paymentOrder) return { kind: "not_configured" };
  try {
    const result = await paymentService.createPaymentSession(
      claim.provider,
      paymentOrder,
      attempt.idempotencyKey,
    );
    if (result.status === "not_configured") return { kind: "not_configured" };
    return {
      kind: "replayed_session",
      session: result,
      idempotencyKey: attempt.idempotencyKey,
    };
  } catch (error) {
    if (!(error instanceof PaymentProviderError)) throw error;
    if (!error.dispatched) return { kind: "replay_not_sent", error };
    // A non-retryable provider answer to an idempotent replay is stored
    // evidence about the *original* request (Stripe keeps the reply for the
    // key's lifetime). Retryable answers leave the outcome unknown.
    if (!error.retryable && error.statusCode !== undefined) {
      return { kind: "replay_rejected", error };
    }
    return { kind: "lookup_error", error };
  }
}

async function finish(
  claim: Claim,
  params: {
    outcome: PaymentRecoveryOutcome;
    firstTerminalObservedAt?: string | null;
    failed?: boolean;
    requiresOperator?: boolean;
  },
): Promise<void> {
  await db.transaction(async (tx) => {
    const [order] = await tx
      .select({ metadata: orders.metadata })
      .from(orders)
      .where(eq(orders.id, claim.orderId))
      .for("update")
      .limit(1);
    if (!order) return;
    const current = readPaymentRecovery(order.metadata) ?? claim.recovery;
    const recovery: PaymentRecoveryRecord = {
      ...current,
      claimedAt: null,
      runs: params.failed ? Math.max(0, current.runs - 1) : current.runs,
      outcome: params.outcome,
      firstTerminalObservedAt:
        params.firstTerminalObservedAt !== undefined
          ? params.firstTerminalObservedAt
          : current.firstTerminalObservedAt,
      requiresOperator: params.requiresOperator === true,
    };
    await writePaymentRecovery(tx, claim.orderId, recovery);
  });
}

async function applyNetworkResult(
  claim: Claim,
  result: NetworkResult,
  options: Required<Pick<PaymentRecoveryOptions, "now" | "quietMs" | "maxRuns">>,
): Promise<PaymentRecoveryOutcome> {
  if (result.kind === "not_configured") {
    // A missing provider configuration is a store problem, never evidence that
    // the buyer did not pay.
    await finish(claim, {
      outcome: "lookup_unavailable",
      requiresOperator: claim.recovery.runs >= options.maxRuns,
    });
    return "lookup_unavailable";
  }

  if (result.kind === "replay_not_sent" || result.kind === "lookup_error") {
    // The provider was not reachable / the replay could not be expressed. The
    // original request's fate is still unknown.
    await finish(claim, {
      outcome: "lookup_unavailable",
      requiresOperator: claim.recovery.runs >= options.maxRuns,
    });
    return "lookup_unavailable";
  }

  const decided = await db.transaction(async (tx): Promise<PaymentRecoveryOutcome> => {
    const [order] = await tx
      .select({
        id: orders.id,
        status: orders.status,
        metadata: orders.metadata,
        totalInCents: orders.totalInCents,
        currency: orders.currency,
      })
      .from(orders)
      .where(eq(orders.id, claim.orderId))
      .for("update")
      .limit(1);
    if (!order || order.status !== "pending_payment") {
      await writePaymentRecovery(tx, claim.orderId, {
        ...claim.recovery,
        claimedAt: null,
        outcome: "superseded",
      });
      return "superseded";
    }
    // A retry renewed the attempt while this worker was on the network.
    const currentAttempt = readPaymentAttempt(order.metadata);
    if ((currentAttempt?.updatedAt ?? null) !== claim.attemptUpdatedAt) {
      await writePaymentRecovery(tx, claim.orderId, {
        ...claim.recovery,
        claimedAt: null,
        outcome: "superseded",
      });
      return "superseded";
    }

    const settle = async (
      outcome: PaymentRecoveryOutcome,
      extra: { firstTerminalObservedAt?: string | null; requiresOperator?: boolean } = {},
    ) => {
      const current = readPaymentRecovery(order.metadata) ?? claim.recovery;
      await writePaymentRecovery(tx, claim.orderId, {
        ...current,
        claimedAt: null,
        runs: current.runs,
        outcome,
        firstTerminalObservedAt:
          extra.firstTerminalObservedAt !== undefined
            ? extra.firstTerminalObservedAt
            : current.firstTerminalObservedAt,
        requiresOperator: extra.requiresOperator === true,
      });
      return outcome;
    };

    if (result.kind === "replay_rejected") {
      // The provider refused the same idempotent request it already answered:
      // no session exists for this attempt.
      const released = await orderService.cancelPendingOrderAndReleaseStock(order.id, tx);
      if (!released) return settle("superseded");
      await markPaymentAttemptTerminal({
        orderId: order.id,
        status: "no_payment",
        errorCode: result.error.code,
        tx,
      });
      await settle("released_definitive_no_payment", { firstTerminalObservedAt: null });
      return "released_definitive_no_payment";
    }

    if (result.kind === "lookup" && result.lookup.status === "not_found") {
      // The provider answered and holds no such session. Definitive for a
      // session id we recorded, but still routed through the quiet window so a
      // provider replication lag cannot release a live reservation.
      return releaseThroughQuietWindow(tx, order.id, claim, options, settle);
    }

    if (result.kind === "lookup" && result.lookup.status === "unavailable") {
      await settle("lookup_unavailable", {
        requiresOperator: claim.recovery.runs >= options.maxRuns,
      });
      return "lookup_unavailable";
    }

    if (result.kind === "lookup" && result.lookup.status === "found") {
      const lookup = result.lookup;
      if (lookup.paymentState === "paid") {
        // Funds are confirmed, but settlement belongs to the signed-webhook
        // path. Never release, never settle here: flag for an operator.
        await settle("paid_requires_settlement", { requiresOperator: true });
        logger.error("Payment session reports paid without a settled order", {
          orderId: order.id,
          provider: claim.provider,
          externalId: lookup.externalId,
        });
        return "paid_requires_settlement";
      }
      if (lookup.paymentState === "terminal_unpaid") {
        return releaseThroughQuietWindow(tx, order.id, claim, options, settle);
      }
      if (
        lookup.paymentState === "open" &&
        lookup.amountInCents === order.totalInCents &&
        lookup.currency !== null &&
        lookup.currency === order.currency.trim().toUpperCase() &&
        lookup.redirectUrl
      ) {
        // Heal the lost-write case: the session exists, so store it exactly as a
        // successful checkout would have. The buyer's retry then replays it.
        await paymentService.persistPaymentSession({
          orderId: order.id,
          provider: claim.provider,
          session: sessionFromLookup(lookup),
          tx,
        });
        await settle("session_recovered", { firstTerminalObservedAt: null });
        return "session_recovered";
      }
      await settle("unknown_outcome", {
        requiresOperator: claim.recovery.runs >= options.maxRuns,
      });
      return "unknown_outcome";
    }

    // A replayed create returned a session: store it and let the buyer retry.
    if (result.kind === "replayed_session") {
      await paymentService.persistPaymentSession({
        orderId: order.id,
        provider: claim.provider,
        session: result.session,
        tx,
      });
      await settle("session_recovered", { firstTerminalObservedAt: null });
      return "session_recovered";
    }

    await settle("unknown_outcome", {
      requiresOperator: claim.recovery.runs >= options.maxRuns,
    });
    return "unknown_outcome";
  });

  return decided;
}

/**
 * Releases only after the same definitive state has been observed across the
 * quiet window. Async payment methods can settle a session that already looks
 * expired, so the first observation only starts the clock.
 */
async function releaseThroughQuietWindow(
  tx: DrizzleTx,
  orderId: string,
  claim: Claim,
  options: Required<Pick<PaymentRecoveryOptions, "now" | "quietMs" | "maxRuns">>,
  settle: (
    outcome: PaymentRecoveryOutcome,
    extra?: { firstTerminalObservedAt?: string | null; requiresOperator?: boolean },
  ) => Promise<PaymentRecoveryOutcome>,
): Promise<PaymentRecoveryOutcome> {
  const [row] = await tx
    .select({ metadata: orders.metadata })
    .from(orders)
    .where(eq(orders.id, orderId))
    .limit(1);
  const recovery = readPaymentRecovery(row?.metadata) ?? claim.recovery;
  const firstObserved = recovery.firstTerminalObservedAt;

  if (!firstObserved) {
    await settle("awaiting_quiet_window", {
      firstTerminalObservedAt: options.now.toISOString(),
    });
    return "awaiting_quiet_window";
  }

  const elapsed = options.now.getTime() - new Date(firstObserved).getTime();
  if (!Number.isFinite(elapsed) || elapsed < options.quietMs) {
    await settle("awaiting_quiet_window", { firstTerminalObservedAt: firstObserved });
    return "awaiting_quiet_window";
  }

  const released = await orderService.cancelPendingOrderAndReleaseStock(orderId, tx);
  if (!released) return settle("superseded");
  await markPaymentAttemptTerminal({ orderId, status: "no_payment", tx });
  await settle("released_definitive_no_payment", { firstTerminalObservedAt: firstObserved });
  return "released_definitive_no_payment";
}

function sessionFromLookup(lookup: Extract<PaymentSessionLookup, { status: "found" }>) {
  return {
    status: "created" as const,
    provider: lookup.provider,
    externalId: lookup.externalId,
    clientSecret: null,
    redirectUrl: lookup.redirectUrl,
    amountInCents: lookup.amountInCents ?? 0,
    currency: lookup.currency ?? "",
    providerStatus: lookup.providerStatus,
    raw: lookup.raw,
  } satisfies PaymentSessionCreated;
}

/**
 * Runs one bounded recovery pass. Safe to call concurrently and repeatedly:
 * claims are leased, every state change is conditional on the order still being
 * `pending_payment`, and no path here settles an order or opens a second
 * provider attempt.
 */
export async function reconcilePendingPaymentAttempts(
  options: PaymentRecoveryOptions = {},
): Promise<PaymentRecoverySummary> {
  const now = options.now ?? new Date();
  const markerEpoch = options.markerEpoch ?? PAYMENT_ATTEMPT_MARKER_EPOCH;
  const limit = options.limit ?? PAYMENT_RECOVERY_BATCH;
  const minAgeMs = options.minAgeMs ?? PAYMENT_RECOVERY_MIN_AGE_MS;
  const leaseMs = options.leaseMs ?? PAYMENT_RECOVERY_LEASE_MS;
  const quietMs = options.quietMs ?? PAYMENT_RECOVERY_QUIET_MS;
  const maxRuns = options.maxRuns ?? PAYMENT_RECOVERY_MAX_RUNS;
  const summary = emptySummary();

  const candidates = await selectCandidates({
    now,
    limit,
    minAgeMs,
    ...(options.onlyOrderIds ? { onlyOrderIds: options.onlyOrderIds } : {}),
  });
  summary.scanned = candidates.length;

  for (const orderId of candidates) {
    await options.afterSelect?.(orderId);
    const claim = await claimAttempt({ orderId, now, leaseMs, maxRuns });
    if (!claim) continue;

    // Orders created before the marker existed cannot be proven request-free.
    if (!claim.attempt) {
      if (claim.createdAt.getTime() < markerEpoch.getTime()) {
        await finish(claim, { outcome: "unknown_outcome", requiresOperator: true });
        summary.requiresOperator += 1;
        logger.warn("Pending order predates the payment attempt marker; operator review required", {
          orderId,
        });
        continue;
      }
      const released = await db.transaction(async (tx) => {
        const cancelled = await orderService.cancelPendingOrderAndReleaseStock(orderId, tx);
        if (cancelled) await markPaymentAttemptTerminal({ orderId, status: "no_payment", tx });
        return cancelled;
      });
      await finish(claim, {
        outcome: released ? "released_no_request_sent" : "superseded",
      });
      if (released) summary.released += 1;
      else summary.superseded += 1;
      continue;
    }

    let result: NetworkResult;
    try {
      result = await runNetworkStep(claim);
    } catch (error) {
      logger.warn("Payment recovery step failed", { orderId, error });
      await finish(claim, {
        outcome: "lookup_unavailable",
        failed: true,
        requiresOperator: claim.recovery.runs >= maxRuns,
      });
      if (claim.recovery.runs >= maxRuns) summary.requiresOperator += 1;
      continue;
    }

    const outcome = await applyNetworkResult(claim, result, { now, quietMs, maxRuns });
    switch (outcome) {
      case "session_recovered":
        summary.sessionRecovered += 1;
        break;
      case "released_definitive_no_payment":
      case "released_no_request_sent":
        summary.released += 1;
        break;
      case "awaiting_quiet_window":
        summary.awaitingQuietWindow += 1;
        break;
      case "paid_requires_settlement":
        summary.paidRequiresSettlement += 1;
        break;
      case "lookup_unavailable":
        summary.unknown += 1;
        break;
      case "unknown_outcome":
        summary.unknown += 1;
        break;
      case "superseded":
        summary.superseded += 1;
        break;
    }
    if (claim.recovery.runs >= maxRuns && outcome !== "released_definitive_no_payment") {
      summary.requiresOperator += 1;
    }
  }

  if (summary.scanned > 0) {
    logger.info("Payment recovery sweep completed", { ...summary });
  }
  return summary;
}

/** Exposed for the runbook and tests: the metadata keys this sweep owns. */
export const PAYMENT_RECOVERY_KEYS = {
  attempt: "paymentAttempt",
  recovery: PAYMENT_RECOVERY_METADATA_KEY,
} as const;
