/**
 * Shared owner-governance constants (ISS-124).
 *
 * Deliberately free of database/runtime imports so both the app modules
 * (`owner-governance.ts`, `owner-setup.ts`) and standalone scripts
 * (`scripts/promote-owner.ts`) can consume them without pulling in the
 * application database client.
 */

/** Key of the `app_settings` row used as the owner-mutation lock row. */
export const OWNER_GOVERNANCE_KEY = "owner_governance";

/**
 * Canonical `admin_audit_log.action` values for owner governance.
 * Append-only: no code path updates or deletes audit rows.
 */
export const AUDIT_ACTIONS = {
  roleChange: "user.role_change",
  activeChange: "user.active_change",
  ownerBootstrap: "owner.bootstrap",
  ownerPromoteCli: "owner.promote",
  ownerBreakGlass: "owner.break_glass",
} as const;