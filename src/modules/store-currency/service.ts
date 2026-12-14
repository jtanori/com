import "server-only";
import { eq, sql } from "drizzle-orm";
import {
  adminAuditLog,
  carts,
  cartItems,
  legalSettings,
  storeCurrencySettings,
} from "@/infrastructure/db/schema";
import { DomainError } from "@/infrastructure/errors/domain-error";
import { db, type Database, type DrizzleTx } from "@/infrastructure/db/client";
import { can } from "@/modules/auth/permissions";
import type { CurrentUser } from "@/modules/auth/service";
import {
  ShippingPolicySchema,
  StoreCurrencyProfileInputSchema,
  StoreCurrencySchema,
  type ShippingPolicies,
  type ShippingPolicy,
  type StoreCurrency,
} from "./types";

export type StoreCurrencyDatabase = Database | DrizzleTx;
export type StoreCurrencyProfile = typeof storeCurrencySettings.$inferSelect;

const PROFILE_ID = 1;

export function normalizeShippingPolicies(value: unknown): ShippingPolicies {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  const source = value as Record<string, unknown>;
  const result: ShippingPolicies = {};
  for (const currency of ["USD", "MXN"] as const) {
    const parsed = ShippingPolicySchema.safeParse(source[currency]);
    if (parsed.success) result[currency] = parsed.data;
  }
  return result;
}

async function selectProfile(
  database: StoreCurrencyDatabase,
): Promise<StoreCurrencyProfile | null> {
  const [profile] = await database
    .select()
    .from(storeCurrencySettings)
    .where(eq(storeCurrencySettings.id, PROFILE_ID))
    .limit(1);
  return profile ?? null;
}

/** Uncached database read. Currency is money policy, never a locale-derived value. */
export async function getStoreCurrencyProfile(
  database: StoreCurrencyDatabase = db,
): Promise<StoreCurrencyProfile | null> {
  return selectProfile(database);
}

export async function requireStoreCurrency(
  database: StoreCurrencyDatabase = db,
): Promise<StoreCurrency> {
  const profile = await selectProfile(database);
  const parsed = StoreCurrencySchema.safeParse(profile?.currency);
  if (!parsed.success) {
    throw new DomainError(
      "currency_unconfigured",
      "Store currency has not been explicitly configured.",
    );
  }
  return parsed.data;
}

export function configuredShippingPolicy(
  profile: Pick<StoreCurrencyProfile, "shippingPolicies"> | null | undefined,
  currency: StoreCurrency | null | undefined,
): ShippingPolicy | null {
  if (!currency) return null;
  return normalizeShippingPolicies(profile?.shippingPolicies)[currency] ?? null;
}

export async function getShippingPolicy(
  currency: StoreCurrency,
  database: StoreCurrencyDatabase = db,
): Promise<ShippingPolicy> {
  const profile = await selectProfile(database);
  const policy = configuredShippingPolicy(profile, currency);
  if (!policy) {
    throw new DomainError(
      "shipping_unconfigured",
      `Shipping policy is not configured for ${currency}.`,
    );
  }
  return policy;
}

/**
 * Read and hold a shared lock on the singleton profile inside checkout's order
 * transaction. An owner edit/go-live lock waits until this transaction commits,
 * and this read bypasses all settings caches.
 */
export async function lockStoreCurrencyForCheckout(tx: DrizzleTx): Promise<{
  currency: StoreCurrency;
  shippingPolicies: ShippingPolicies;
}> {
  const [profile] = await tx
    .select()
    .from(storeCurrencySettings)
    .where(eq(storeCurrencySettings.id, PROFILE_ID))
    .limit(1)
    .for("share");
  const parsed = StoreCurrencySchema.safeParse(profile?.currency);
  if (!profile || !parsed.success) {
    throw new DomainError(
      "currency_unconfigured",
      "Store currency has not been explicitly configured.",
    );
  }
  return {
    currency: parsed.data,
    shippingPolicies: normalizeShippingPolicies(profile.shippingPolicies),
  };
}

/** Same singleton share lock for price writes, preventing a currency change
 * while product variants are being accepted for the current store. */
export const lockStoreCurrencyForProductWrite = lockStoreCurrencyForCheckout;

function requireOwner(actor: CurrentUser | null): CurrentUser {
  if (!actor || !can(actor.role, "legal:manage")) {
    throw new DomainError("forbidden", "Only an owner can change store currency policy.");
  }
  return actor;
}

/**
 * Save the store currency and/or denomination-specific shipping values under
 * one row lock, revision check, and audit trail. Currency changes after go-live
 * require a separate explicit owner confirmation and are recorded as a distinct
 * audit action; no amounts are converted. Shipping schedules remain editable,
 * but checkout takes a shared row lock and sees one complete schedule snapshot.
 */
export async function updateStoreCurrencyProfile(input: {
  actor: CurrentUser | null;
  raw: unknown;
  database?: StoreCurrencyDatabase;
}): Promise<StoreCurrencyProfile> {
  const actor = requireOwner(input.actor);
  const parsedInput = StoreCurrencyProfileInputSchema.parse(input.raw);
  if (
    parsedInput.currency === undefined &&
    Object.keys(parsedInput.shippingPolicies ?? {}).length === 0 &&
    parsedInput.clearShippingPolicies.length === 0
  ) {
    throw new DomainError("currency_conflict", "No store currency settings were submitted.");
  }

  const database = input.database ?? db;
  return database.transaction(async (tx) => {
    const [before] = await tx
      .select()
      .from(storeCurrencySettings)
      .where(eq(storeCurrencySettings.id, PROFILE_ID))
      .limit(1)
      .for("update");
    if (!before) {
      throw new DomainError(
        "currency_unconfigured",
        "Store currency profile has not been initialized.",
      );
    }
    if (before.revision !== parsedInput.expectedRevision) {
      throw new DomainError(
        "currency_conflict",
        "Store currency profile changed while it was being edited.",
      );
    }

    const currencyChanged =
      parsedInput.currency !== undefined && parsedInput.currency !== before.currency;
    const postLiveCurrencyChange = currencyChanged && before.currencyLockedAt !== null;
    if (currencyChanged && !parsedInput.confirmExistingPrices) {
      throw new DomainError(
        "currency_conflict",
        "Confirm that existing prices have been reviewed; no amounts are converted automatically.",
      );
    }
    if (postLiveCurrencyChange && !parsedInput.confirmPostLiveCurrencyChange) {
      throw new DomainError(
        "currency_locked",
        "Changing currency after go-live requires the explicit audited owner override.",
      );
    }

    const oldPolicies = normalizeShippingPolicies(before.shippingPolicies);
    const nextPolicies: ShippingPolicies = { ...oldPolicies };
    for (const currency of parsedInput.clearShippingPolicies) {
      delete nextPolicies[currency];
    }
    for (const [currency, policy] of Object.entries(parsedInput.shippingPolicies ?? {})) {
      const currencyCode = StoreCurrencySchema.parse(currency);
      nextPolicies[currencyCode] = ShippingPolicySchema.parse(policy);
    }

    const currencyAfter = parsedInput.currency ?? before.currency;
    let nextLockedAt = before.currencyLockedAt;

    // A migrated legacy store may already be live. Its explicit owner
    // reconciliation establishes the profile and locks it immediately; it is
    // never assigned a currency from prior defaults or product rows.
    if (parsedInput.currency !== undefined && !nextLockedAt) {
      const [legal] = await tx
        .select({ mode: legalSettings.complianceMode })
        .from(legalSettings)
        .where(eq(legalSettings.id, 1))
        .limit(1);
      if (legal?.mode === "live") nextLockedAt = new Date();
    }
    const currencyOrLockChanged =
      currencyAfter !== before.currency ||
      nextLockedAt?.getTime() !== before.currencyLockedAt?.getTime();
    const policyChanges = (["USD", "MXN"] as const).filter(
      (currency) =>
        JSON.stringify(oldPolicies[currency] ?? null) !==
        JSON.stringify(nextPolicies[currency] ?? null),
    );
    const configuredCurrency = StoreCurrencySchema.safeParse(currencyAfter);
    if (configuredCurrency.success) {
      // Empty carts contain no historical money, so keep their persisted
      // compatibility label aligned with the explicit profile. Populated carts
      // are never relabeled here.
      await tx
        .update(carts)
        .set({
          currency: configuredCurrency.data,
          revision: sql`${carts.revision} + 1`,
          updatedAt: new Date(),
        })
        .where(
          sql`${carts.currency} IS DISTINCT FROM ${configuredCurrency.data}
            AND NOT EXISTS (
              SELECT 1 FROM ${cartItems}
              WHERE ${cartItems.cartId} = ${carts.id}
            )`,
        );
    }
    if (!currencyOrLockChanged && policyChanges.length === 0) return before;

    const [after] = await tx
      .update(storeCurrencySettings)
      .set({
        currency: currencyAfter,
        currencyLockedAt: nextLockedAt,
        shippingPolicies: nextPolicies,
        revision: sql`${storeCurrencySettings.revision} + 1`,
        updatedBy: actor.id,
        updatedAt: new Date(),
      })
      .where(eq(storeCurrencySettings.id, PROFILE_ID))
      .returning();
    if (!after) throw new Error("Store currency profile update failed");

    if (currencyOrLockChanged) {
      await tx.insert(adminAuditLog).values({
        actorUserId: actor.id,
        action: postLiveCurrencyChange
          ? "store.currency.changed_after_live"
          : nextLockedAt && !before.currencyLockedAt
            ? "store.currency.locked"
            : "store.currency.updated",
        entityType: "store_currency_settings",
        entityId: String(PROFILE_ID),
        before: {
          currency: before.currency,
          lockedAt: before.currencyLockedAt?.toISOString() ?? null,
          revision: before.revision,
        },
        after: {
          currency: after.currency,
          lockedAt: after.currencyLockedAt?.toISOString() ?? null,
          revision: after.revision,
          confirmedExistingPrices: parsedInput.confirmExistingPrices,
          confirmedPostLiveCurrencyChange: parsedInput.confirmPostLiveCurrencyChange,
        },
      });
    }
    for (const currency of policyChanges) {
      await tx.insert(adminAuditLog).values({
        actorUserId: actor.id,
        action: "store.shipping_policy.updated",
        entityType: "store_currency_settings",
        entityId: `${PROFILE_ID}:${currency}`,
        before: { currency, policy: oldPolicies[currency] ?? null },
        after: { currency, policy: nextPolicies[currency] ?? null },
      });
    }

    return after;
  });
}

/** Lock currency atomically with setup go-live; existing live stores reconcile explicitly first. */
export async function lockStoreCurrencyForGoLive(
  actor: CurrentUser | null,
  tx: DrizzleTx,
): Promise<StoreCurrencyProfile> {
  const owner = requireOwner(actor);
  const [before] = await tx
    .select()
    .from(storeCurrencySettings)
    .where(eq(storeCurrencySettings.id, PROFILE_ID))
    .limit(1)
    .for("update");
  const parsed = StoreCurrencySchema.safeParse(before?.currency);
  if (!before || !parsed.success) {
    throw new DomainError("currency_unconfigured", "Choose a store currency before going live.");
  }
  if (before.currencyLockedAt) return before;

  const now = new Date();
  const [after] = await tx
    .update(storeCurrencySettings)
    .set({
      currencyLockedAt: now,
      revision: sql`${storeCurrencySettings.revision} + 1`,
      updatedBy: owner.id,
      updatedAt: now,
    })
    .where(eq(storeCurrencySettings.id, PROFILE_ID))
    .returning();
  if (!after) throw new Error("Store currency lock failed");

  await tx.insert(adminAuditLog).values({
    actorUserId: owner.id,
    action: "store.currency.locked",
    entityType: "store_currency_settings",
    entityId: String(PROFILE_ID),
    before: {
      currency: before.currency,
      lockedAt: null,
      revision: before.revision,
    },
    after: {
      currency: after.currency,
      lockedAt: after.currencyLockedAt?.toISOString() ?? null,
      revision: after.revision,
    },
  });
  return after;
}
