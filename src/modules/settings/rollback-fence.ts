import { eq, sql } from "drizzle-orm";
import type { DrizzleTx } from "../../infrastructure/db/client";
import { appSettings } from "../../infrastructure/db/schema";
import { CONFIGURATION_KEY } from "./registry";

// Keep both identities stable for older contact senders and the operator's
// generation-checked thaw. Image cleanup has the same rollback boundary.
export const ROLLBACK_LOCK_KEY = 734001;
export const ROLLBACK_FREEZE_KEY = "contact.deliveryFreeze";

/** Call inside the transaction creating work that an older build would miss.
 * Rollback holds this key exclusively from its drain check through promotion.
 * Read in a separate statement *after* acquiring the lock so even a queued
 * writer sees a freeze committed while it waited (READ COMMITTED). */
export async function rollbackWritesFrozen(tx: DrizzleTx): Promise<boolean> {
  await tx.execute(sql`select pg_advisory_xact_lock_shared(${ROLLBACK_LOCK_KEY})`);
  const [configuration] = await tx
    .select({ value: appSettings.value })
    .from(appSettings)
    .where(eq(appSettings.key, CONFIGURATION_KEY))
    .limit(1);
  return configuration?.value?.[ROLLBACK_FREEZE_KEY] === true;
}
