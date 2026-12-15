import { randomUUID } from "node:crypto";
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
import { paymentRequestFingerprint } from "./checkout";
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
 * Wall-clock budget for one sweep pass. Provider calls are individually bounded
 * (30 s), but the cron route also has to run booking maintenance, deletion and
 * retention, so the sweep stops claiming new orders once this much time has been
 * spent. Unclaimed orders stay eligible for the next pass; nothing is skipped.
 */
export const PAYMENT_RECOVERY_BUDGET_MS = 60_000;
/**
 * How old a `dispatching` marker may be before its replay stops being evidence.
 *
 * A create replay only speaks for the *original* request while the provider still
 * remembers its idempotency key. Stripe documents pruning of idempotency keys
 * after at least 24 hours; once pruned, the same key and body create a **new**
 * session, and verifying that session cannot say whether the original was paid.
 * So the sweep refuses to replay an attempt older than this window and surfaces it
 * to an operator instead of inventing a successor session. (Conekta's retention
 * window has not been established; the same bound is applied conservatively.)
 */
export const PAYMENT_RECOVERY_MAX_REPLAY_AGE_MS = 24 * 60 * 60_000;
/**
 * From when is the *absence* of a marker proof that no request was sent?
 *
 * Only from the moment every writer that can create a `pending_payment` order
 * actually records a dispatch marker. A calendar date cannot establish that: a
 * previous release serving checkout after that date would create unmarked,
 * payable orders, and the sweep would release them without ever asking the
 * provider. So the answer is an operational fact, supplied explicitly through
 * `PAYMENT_ATTEMPT_MARKER_EPOCH` (ISO-8601) once marker-writing coverage has been
 * confirmed live and every pre-marker order has had a chance to reach a terminal
 * state.
 *
 * Default: **no epoch**, which means a marker-less order is always surfaced to an
 * operator and never auto-released.
 */
export function resolvePaymentAttemptMarkerEpoch(
  env: NodeJS.ProcessEnv = process.env,
): Date | null {
  const raw = env.PAYMENT_ATTEMPT_MARKER_EPOCH?.trim();
  if (!raw) return null;
  const parsed = new Date(raw);
  return Number.isFinite(parsed.getTime()) ? parsed : null;
}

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
  /** Candidates this pass actually claimed and acted on. */
  processed: number;
  sessionRecovered: number;
  released: number;
  awaitingQuietWindow: number;
  paidRequiresSettlement: number;
  unknown: number;
  requiresOperator: number;
  superseded: number;
  /** Candidates whose own processing threw; they stay claimed for the next pass. */
  failed: number;
}

export interface PaymentRecoveryOptions {
  now?: Date;
  limit?: number;
  /** Stop claiming new orders after this much measured time (see the constant). */
  budgetMs?: number;
  /** Defaults to `resolvePaymentAttemptMarkerEpoch()`; `null` disables release. */
  markerEpoch?: Date | null;
  /** Defaults to `PAYMENT_RECOVERY_MAX_REPLAY_AGE_MS`. */
  maxReplayAgeMs?: number;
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
  /** This worker's lease identity; a successor's claim invalidates it. */
  claimId: string;
  /** Attempt snapshot taken under the lock; a later change means "superseded". */
  attemptUpdatedAt: string | null;
  createdAt: Date;
}

type NetworkResult =
  | { kind: "lookup"; lookup: PaymentSessionLookup; idempotencyKey: string }
  | {
      kind: "replayed_session";
      session: PaymentSessionCreated;
      /** The replay identified a session; this is what the provider says it is *now*. */
      verification: PaymentSessionLookup | null;
      idempotencyKey: string;
    }
  /** The replay would not have been byte-identical, so it proves nothing. */
  | { kind: "replay_diverged"; reason: string }
  /**
   * The attempt is older than the provider's idempotency retention, so a replay
   * could create a *successor* session instead of identifying the original.
   */
  | { kind: "replay_expired"; reason: string }
  | { kind: "not_configured" }
  | { kind: "replay_not_sent"; error: PaymentProviderError }
  | { kind: "replay_rejected"; error: PaymentProviderError }
  | { kind: "lookup_error"; error: PaymentProviderError };

function emptyRecovery(): PaymentRecoveryRecord {
  return {
    runs: 0,
    claimedAt: null,
    firstTerminalObservedAt: null,
    lastRunAt: null,
    outcome: null,
    requiresOperator: false,
    claimId: null,
  };
}

function emptySummary(): PaymentRecoverySummary {
  return {
    scanned: 0,
    processed: 0,
    sessionRecovered: 0,
    released: 0,
    awaitingQuietWindow: 0,
    paidRequiresSettlement: 0,
    unknown: 0,
    failed: 0,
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
        // Records already handed to an operator must not occupy the bounded,
        // oldest-first batch forever and starve newer payments.
        sql`coalesce(${orders.metadata} -> 'paymentRecovery' ->> 'requiresOperator', 'false') <> 'true'`,
      ),
    )
    .orderBy(orders.createdAt)
    .limit(params.limit);

  // Orders with no marker at all. Whether that proves "no request was sent"
  // depends on when the order was created, so the decision stays in the
  // per-order claim (see `resolvePaymentAttemptMarkerEpoch`), not in this
  // filter: a pre-marker order is always *surfaced* to an operator.
  const unmarked = await db
    .select({ id: orders.id })
    .from(orders)
    .where(
      and(
        eq(orders.status, "pending_payment"),
        sql`${orders.createdAt} < ${ageThreshold.toISOString()}::timestamptz`,
        sql`${orders.metadata} -> 'paymentAttempt' is null`,
        sql`coalesce(${orders.metadata} -> 'paymentRecovery' ->> 'requiresOperator', 'false') <> 'true'`,
        ...(params.onlyOrderIds ? [inArray(orders.id, params.onlyOrderIds)] : []),
      ),
    )
    .orderBy(orders.createdAt)
    .limit(params.limit);

  return [...new Set([...rows, ...unmarked].map((row) => row.id))].slice(0, params.limit);
}

type ClaimResult =
  | { kind: "claimed"; claim: Claim }
  /** The run budget is now durably exhausted; an operator owns the order. */
  | { kind: "exhausted" }
  | { kind: "skipped" };

/**
 * Claims one attempt under the order row lock. The lease stops two workers (or a
 * worker and a buyer retry) from acting on the same unknown outcome twice, and
 * the claim id fences a worker that resumes after its lease expired.
 */
async function claimAttempt(params: {
  orderId: string;
  now: Date;
  leaseMs: number;
  maxRuns: number;
}): Promise<ClaimResult> {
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
    if (!order || order.status !== "pending_payment") return { kind: "skipped" };

    const settled = await tx
      .select({ id: payments.id })
      .from(payments)
      .where(
        and(eq(payments.orderId, order.id), inArray(payments.status, ["succeeded", "refunded"])),
      )
      .limit(1);
    if (settled.length > 0) return { kind: "skipped" };

    const attempt = readPaymentAttempt(order.metadata);
    const recovery = readPaymentRecovery(order.metadata) ?? emptyRecovery();
    if (recovery.requiresOperator) return { kind: "skipped" };
    // The lease is checked *before* the run budget: a worker holding a live claim
    // is still deciding this attempt, and its run has already been counted. If
    // exhaustion were evaluated first, a peer would clear the live `claimId` and
    // flag the record while that worker's result is still on its way.
    if (recovery.claimedAt) {
      const claimedAt = new Date(recovery.claimedAt).getTime();
      if (Number.isFinite(claimedAt) && params.now.getTime() - claimedAt < params.leaseMs) {
        return { kind: "skipped" };
      }
    }
    if (recovery.runs >= params.maxRuns) {
      // The budget is spent with no terminal outcome and no worker is on it. Do
      // not let the record keep re-entering the bounded, oldest-first batch:
      // persist the operator flag now, in the transaction that would otherwise
      // have claimed it.
      await writePaymentRecovery(tx, order.id, {
        ...recovery,
        claimedAt: null,
        claimId: null,
        requiresOperator: true,
        outcome: recovery.outcome ?? "unknown_outcome",
      });
      return { kind: "exhausted" };
    }
    const provider = attempt?.provider ?? (order.paymentProvider as PaymentProviderName | null);
    if (!provider) {
      // No marker and no provider binding: nothing can be checked out or verified,
      // and every pass would select it again (oldest first) without ever deciding
      // it. Surface it to an operator so it leaves the batch.
      if (!attempt) {
        await writePaymentRecovery(tx, order.id, {
          ...recovery,
          claimedAt: null,
          claimId: null,
          requiresOperator: true,
          outcome: recovery.outcome ?? "unknown_outcome",
        });
        return { kind: "exhausted" };
      }
      return { kind: "skipped" };
    }

    const claimId = randomUUID();
    const next: PaymentRecoveryRecord = {
      ...recovery,
      runs: recovery.runs + 1,
      claimedAt: params.now.toISOString(),
      lastRunAt: params.now.toISOString(),
      claimId,
    };
    await writePaymentRecovery(tx, order.id, next);

    return {
      kind: "claimed",
      claim: {
        orderId: order.id,
        provider,
        attempt,
        recovery: next,
        claimId,
        attemptUpdatedAt: attempt?.updatedAt ?? null,
        createdAt: order.createdAt,
      },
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

async function runNetworkStep(
  claim: Claim,
  options: { now: Date; maxReplayAgeMs: number },
): Promise<NetworkResult> {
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

  // No provider id yet: replay the original request with the original key — but
  // only while that key can still identify the original attempt.
  const startedAtMs = new Date(attempt.startedAt).getTime();
  if (
    Number.isFinite(startedAtMs) &&
    options.now.getTime() - startedAtMs > options.maxReplayAgeMs
  ) {
    return { kind: "replay_expired", reason: "attempt_older_than_idempotency_retention" };
  }

  const paymentOrder = await buildPaymentOrder(claim, attempt);
  if (!paymentOrder) return { kind: "not_configured" };
  const replayFingerprint = paymentRequestFingerprint(paymentOrder);
  if (!attempt.requestFingerprint) {
    // A marker written before the fingerprint existed: this replay cannot be
    // proven byte-identical, so it can never be read as evidence about the first
    // dispatch. Replay anyway (it heals a lost reply) but decide nothing on it.
    logger.warn("Payment attempt has no request fingerprint; replay is not evidence", {
      orderId: claim.orderId,
    });
  } else if (attempt.requestFingerprint !== replayFingerprint) {
    return { kind: "replay_diverged", reason: "request_fingerprint_mismatch" };
  }
  try {
    const result = await paymentService.createPaymentSession(
      claim.provider,
      paymentOrder,
      attempt.idempotencyKey,
    );
    if (result.status === "not_configured") return { kind: "not_configured" };
    // Identification is not verification: a create replay tells us the session
    // exists, not whether it is payable or already paid.
    let verification: PaymentSessionLookup | null = null;
    try {
      verification = await paymentService
        .getAdapter(claim.provider)
        .retrievePaymentSession(result.externalId);
    } catch (error) {
      if (!(error instanceof PaymentProviderError)) throw error;
      verification = null;
    }
    return {
      kind: "replayed_session",
      session: result,
      verification,
      idempotencyKey: attempt.idempotencyKey,
    };
  } catch (error) {
    if (!(error instanceof PaymentProviderError)) throw error;
    if (!error.dispatched) return { kind: "replay_not_sent", error };
    // A rejection of the *same* request can be evidence about the original
    // dispatch. Two things break that inference, so neither is treated as
    // definitive: credentials that reject the current worker (401/403 say
    // nothing about the earlier request), and a marker from before the
    // fingerprint existed (`replayFingerprint` comparison above).
    const rejectedCurrentCredentials = error.statusCode === 401 || error.statusCode === 403;
    if (
      !attempt.requestFingerprint ||
      rejectedCurrentCredentials ||
      error.retryable ||
      error.statusCode === undefined
    ) {
      return { kind: "lookup_error", error };
    }
    return { kind: "replay_rejected", error };
  }
}

async function finish(
  claim: Claim,
  params: {
    outcome: PaymentRecoveryOutcome;
    firstTerminalObservedAt?: string | null;
    failed?: boolean;
    requiresOperator?: boolean;
    /** Run budget, so exhaustion always ends in a durable operator flag. */
    maxRuns: number;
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
    // Lease fencing: a worker that resumes after its lease expired must not clear
    // a successor's claim or overwrite its newer evidence.
    if (current.claimId !== claim.claimId) {
      logger.warn("Payment recovery finished without holding the lease; result discarded", {
        orderId: claim.orderId,
        claimId: claim.claimId,
      });
      return;
    }
    const recovery: PaymentRecoveryRecord = {
      ...current,
      claimedAt: null,
      claimId: null,
      runs: params.failed ? Math.max(0, current.runs - 1) : current.runs,
      outcome: params.outcome,
      firstTerminalObservedAt:
        params.firstTerminalObservedAt !== undefined
          ? params.firstTerminalObservedAt
          : current.firstTerminalObservedAt,
      // The run budget is spent: hand the record to an operator instead of
      // letting it drop out of the sweep silently.
      requiresOperator: params.requiresOperator === true || current.runs >= params.maxRuns,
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
      // The clock only counts *continuous* terminal evidence: an unavailable or
      // unknown answer in between invalidates the earlier observation.
      firstTerminalObservedAt: null,
      requiresOperator: claim.recovery.runs >= options.maxRuns,
      maxRuns: options.maxRuns,
    });
    return "lookup_unavailable";
  }

  if (result.kind === "replay_diverged") {
    // The replay could not reproduce the original request (or the marker predates
    // the fingerprint), so a success or a rejection says nothing provable about
    // the first dispatch. Never release on it; surface it instead.
    await finish(claim, {
      outcome: "unknown_outcome",
      requiresOperator: true,
      maxRuns: options.maxRuns,
    });
    logger.warn("Payment recovery replay diverged from the original request", {
      orderId: claim.orderId,
      reason: result.reason,
    });
    return "unknown_outcome";
  }

  if (result.kind === "replay_expired") {
    // Replaying now would open a second session for an attempt whose original
    // request can no longer be identified. An operator decides; nothing is
    // created, released or verified on a successor's behalf.
    await finish(claim, {
      outcome: "unknown_outcome",
      firstTerminalObservedAt: null,
      requiresOperator: true,
      maxRuns: options.maxRuns,
    });
    logger.error("Payment attempt is too old to replay; operator review required", {
      orderId: claim.orderId,
      reason: result.reason,
    });
    return "unknown_outcome";
  }

  if (result.kind === "replay_not_sent" || result.kind === "lookup_error") {
    // The provider was not reachable / the replay could not be expressed. The
    // original request's fate is still unknown.
    await finish(claim, {
      outcome: "lookup_unavailable",
      // The clock only counts *continuous* terminal evidence: an unavailable or
      // unknown answer in between invalidates the earlier observation.
      firstTerminalObservedAt: null,
      requiresOperator: claim.recovery.runs >= options.maxRuns,
      maxRuns: options.maxRuns,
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
      const current = readPaymentRecovery(order?.metadata ?? null) ?? claim.recovery;
      if (current.claimId === claim.claimId) {
        await writePaymentRecovery(tx, claim.orderId, {
          ...claim.recovery,
          claimedAt: null,
          claimId: null,
          outcome: "superseded",
        });
      }
      return "superseded";
    }
    // Lease fencing: never apply provider evidence gathered under an expired lease.
    const locked = readPaymentRecovery(order.metadata);
    if (locked && locked.claimId !== claim.claimId) return "superseded";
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
      if (current.claimId !== claim.claimId) return "superseded" as const;
      await writePaymentRecovery(tx, claim.orderId, {
        ...current,
        claimedAt: null,
        claimId: null,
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
        // An unavailable answer breaks the continuity of terminal evidence.
        firstTerminalObservedAt: null,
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
        firstTerminalObservedAt: null,
        requiresOperator: claim.recovery.runs >= options.maxRuns,
      });
      return "unknown_outcome";
    }

    // A replayed create identified a session. Store it, then decide from the
    // *verified* state: identification is not evidence that the session is open.
    if (result.kind === "replayed_session") {
      await paymentService.persistPaymentSession({
        orderId: order.id,
        provider: claim.provider,
        session: result.session,
        tx,
      });
      const verification = result.verification;
      // Identification is not verification: the session is only "recovered" when
      // the provider confirms it is payable now. Every other verification answer
      // keeps the attempt in the sweep instead of ending recovery on a guess.
      if (verification?.status === "found") {
        if (verification.paymentState === "paid") {
          await settle("paid_requires_settlement", {
            firstTerminalObservedAt: null,
            requiresOperator: true,
          });
          logger.error("Recovered payment session is already paid; settlement required", {
            orderId: order.id,
            provider: claim.provider,
            externalId: result.session.externalId,
          });
          return "paid_requires_settlement";
        }
        if (verification.paymentState === "terminal_unpaid") {
          // The stored redirect is dead: release only through the same quiet
          // window as any other terminal observation.
          return releaseThroughQuietWindow(tx, order.id, claim, options, settle);
        }
        if (
          verification.paymentState === "open" &&
          verification.amountInCents === order.totalInCents &&
          verification.currency !== null &&
          verification.currency === order.currency.trim().toUpperCase()
        ) {
          await settle("session_recovered", { firstTerminalObservedAt: null });
          return "session_recovered";
        }
      }
      // Unavailable, unknown, or a session that does not match this order: the
      // session row is stored (that is real evidence) but recovery is not over.
      await settle("lookup_unavailable", {
        firstTerminalObservedAt: null,
        requiresOperator: claim.recovery.runs >= options.maxRuns,
      });
      logger.warn("Recovered payment session could not be verified", {
        orderId: order.id,
        provider: claim.provider,
        externalId: result.session.externalId,
      });
      return "lookup_unavailable";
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

  // Revalidate under the lock that authorizes the release: a checkout retry may
  // have committed a new dispatch since this worker took its snapshot. Releasing
  // then would free stock and the hold for an order whose request can still
  // succeed (and a later signed success does not restore either reservation).
  const [guard] = await tx
    .select({ metadata: orders.metadata })
    .from(orders)
    .where(eq(orders.id, orderId))
    .for("update")
    .limit(1);
  if ((readPaymentAttempt(guard?.metadata ?? null)?.updatedAt ?? null) !== claim.attemptUpdatedAt) {
    return settle("superseded");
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
  // An explicit `null` is a decision ("do not release marker-less orders"), not an
  // absent value: only `undefined` falls back to the environment.
  const markerEpoch =
    options.markerEpoch !== undefined ? options.markerEpoch : resolvePaymentAttemptMarkerEpoch();
  const limit = options.limit ?? PAYMENT_RECOVERY_BATCH;
  const minAgeMs = options.minAgeMs ?? PAYMENT_RECOVERY_MIN_AGE_MS;
  const leaseMs = options.leaseMs ?? PAYMENT_RECOVERY_LEASE_MS;
  const quietMs = options.quietMs ?? PAYMENT_RECOVERY_QUIET_MS;
  const maxRuns = options.maxRuns ?? PAYMENT_RECOVERY_MAX_RUNS;
  const budgetMs = options.budgetMs ?? PAYMENT_RECOVERY_BUDGET_MS;
  const maxReplayAgeMs = options.maxReplayAgeMs ?? PAYMENT_RECOVERY_MAX_REPLAY_AGE_MS;
  const startedAt = Date.now();
  const summary = emptySummary();

  const candidates = await selectCandidates({
    now,
    limit,
    minAgeMs,
    ...(options.onlyOrderIds ? { onlyOrderIds: options.onlyOrderIds } : {}),
  });
  summary.scanned = candidates.length;

  for (const orderId of candidates) {
    // Leave room for the rest of the cron route; the remaining candidates are
    // picked up by the next pass.
    if (Date.now() - startedAt >= budgetMs) {
      logger.warn("Payment recovery sweep reached its time budget", {
        scanned: summary.scanned,
        remaining: candidates.length - summary.processed,
      });
      break;
    }
    // One order's failure is not the batch's failure. The claim, the lease and the
    // `claimId` fence still bound it: the record keeps its claim and is retried by a
    // later pass (where the run budget eventually hands it to an operator) instead
    // of stopping every other reservation from being reconciled.
    try {
      await options.afterSelect?.(orderId);
      const claimed = await claimAttempt({ orderId, now, leaseMs, maxRuns });
      if (claimed.kind === "exhausted") {
        summary.requiresOperator += 1;
        logger.warn("Payment recovery run budget exhausted; operator review required", { orderId });
        continue;
      }
      if (claimed.kind === "skipped") continue;
      const claim = claimed.claim;
      summary.processed += 1;

      // A marker-less order is only releasable once an operator has proven that
      // every writer records a marker; until then it is surfaced, not released.
      if (!claim.attempt) {
        if (markerEpoch === null || claim.createdAt.getTime() < markerEpoch.getTime()) {
          await finish(claim, {
            outcome: "unknown_outcome",
            requiresOperator: true,
            maxRuns,
          });
          summary.requiresOperator += 1;
          logger.warn(
            "Pending order predates the payment attempt marker; operator review required",
            {
              orderId,
            },
          );
          continue;
        }
        const released = await db.transaction(async (tx) => {
          // The absence of a marker is the whole proof here, so it must be re-read
          // under the lock that authorizes the release: a concurrent checkout retry
          // can commit `dispatching` between the claim and this transaction.
          const [guard] = await tx
            .select({ metadata: orders.metadata })
            .from(orders)
            .where(eq(orders.id, orderId))
            .for("update")
            .limit(1);
          if (!guard || readPaymentAttempt(guard.metadata) !== null) return false;
          const locked = readPaymentRecovery(guard.metadata);
          if (locked && locked.claimId !== claim.claimId) return false;
          const cancelled = await orderService.cancelPendingOrderAndReleaseStock(orderId, tx);
          if (cancelled) await markPaymentAttemptTerminal({ orderId, status: "no_payment", tx });
          return cancelled;
        });
        await finish(claim, {
          outcome: released ? "released_no_request_sent" : "superseded",
          maxRuns,
        });
        if (released) summary.released += 1;
        else summary.superseded += 1;
        continue;
      }

      let result: NetworkResult;
      try {
        result = await runNetworkStep(claim, { now, maxReplayAgeMs });
      } catch (error) {
        logger.warn("Payment recovery step failed", { orderId, error });
        await finish(claim, {
          outcome: "lookup_unavailable",
          // An exception is a non-terminal observation: it breaks the quiet
          // window just like an unavailable answer, so a stale terminal reading
          // can never mature into a release through the error path.
          firstTerminalObservedAt: null,
          // A recurring internal error must not refund its run: that would let it
          // repeat below the limit forever without an operator handoff.
          requiresOperator: claim.recovery.runs >= maxRuns,
          maxRuns,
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
    } catch (error) {
      summary.failed += 1;
      logger.error("Payment recovery failed for one order", {
        orderId,
        error: error instanceof Error ? error.message : String(error),
      });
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
