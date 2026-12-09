/**
 * Advisory-lock key shared by contact claim creation and the rollback guard.
 *
 * Claim-creating transactions take `pg_advisory_xact_lock_shared`; the rollback
 * guard takes the same key with `pg_advisory_lock` in exclusive mode across the
 * claim check and the Vercel promotion handoff. No new claim can start while a
 * pre-claim build is being promoted.
 */
export const CONTACT_DELIVERY_LOCK_KEY = 734001;
