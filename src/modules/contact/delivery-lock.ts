// Compatibility names for the guarded rollback and operator thaw scripts.
export {
  ROLLBACK_LOCK_KEY as CONTACT_DELIVERY_LOCK_KEY,
  ROLLBACK_FREEZE_KEY as CONTACT_DELIVERY_FREEZE_KEY,
} from "../settings/rollback-fence";

/** Identifies the rollback that set the freeze; a stale thaw must not clear a newer one. */
export const CONTACT_DELIVERY_FREEZE_GENERATION_KEY = "contact.deliveryFreezeGeneration";

/** Durable promotion intent, readable without the runner's state file. */
export const CONTACT_DELIVERY_FREEZE_TARGET_KEY = "contact.deliveryFreezeTarget";
export const CONTACT_DELIVERY_FREEZE_STATUS_KEY = "contact.deliveryFreezeStatus";
