import {
  CONTACT_DELIVERY_FREEZE_GENERATION_KEY,
  CONTACT_DELIVERY_FREEZE_KEY,
  CONTACT_DELIVERY_FREEZE_STATUS_KEY,
  CONTACT_DELIVERY_FREEZE_TARGET_KEY,
} from "../src/modules/contact/delivery-lock";

export interface DeliveryFreezeState {
  frozen: boolean;
  generation: string | null;
  target: string | null;
  status: string | null;
}

export function readDeliveryFreeze(
  configuration: Record<string, unknown> | undefined,
): DeliveryFreezeState {
  const stringValue = (key: string): string | null => {
    const value = configuration?.[key];
    return typeof value === "string" && value.length > 0 ? value : null;
  };
  return {
    frozen: configuration?.[CONTACT_DELIVERY_FREEZE_KEY] === true,
    generation: stringValue(CONTACT_DELIVERY_FREEZE_GENERATION_KEY),
    target: stringValue(CONTACT_DELIVERY_FREEZE_TARGET_KEY),
    status: stringValue(CONTACT_DELIVERY_FREEZE_STATUS_KEY),
  };
}

/** A thaw is valid only for the generation the operator verified. */
export function thawProblem(current: DeliveryFreezeState, expected: string): string | null {
  if (!current.frozen) return "Delivery is not frozen";
  if (!current.generation) return "Freeze has no generation; reconcile it manually";
  if (current.generation !== expected) {
    return "Delivery freeze generation changed; re-verify the live build before thawing";
  }
  return null;
}

/** A repeat rollback must not replace an unresolved promotion record. */
export function unknownRollbackProblem(current: DeliveryFreezeState): string | null {
  if (!current.frozen || current.status !== "unknown") return null;
  const target = current.target ?? "unknown target";
  return `Previous rollback ${current.generation ?? "(no generation)"} to ${target} has an unknown outcome; verify the live deployment and thaw it before retrying`;
}
