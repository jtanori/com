import {
  CONTACT_DELIVERY_FREEZE_GENERATION_KEY,
  CONTACT_DELIVERY_FREEZE_KEY,
} from "../src/modules/contact/delivery-lock";

export interface DeliveryFreezeState {
  frozen: boolean;
  generation: string | null;
}

export function readDeliveryFreeze(
  configuration: Record<string, unknown> | undefined,
): DeliveryFreezeState {
  const rawGeneration = configuration?.[CONTACT_DELIVERY_FREEZE_GENERATION_KEY];
  return {
    frozen: configuration?.[CONTACT_DELIVERY_FREEZE_KEY] === true,
    generation:
      typeof rawGeneration === "string" && rawGeneration.length > 0 ? rawGeneration : null,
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
