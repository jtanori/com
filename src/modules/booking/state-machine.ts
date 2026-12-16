import { isStaff } from "@/modules/auth/permissions";

export type BookingStatus = "pending" | "confirmed" | "completed" | "cancelled" | "no_show";

/**
 * Stable machine reasons for a denied transition (ISS-309). The English
 * `reason` string stays for existing UI copy and tests; API clients branch on
 * `code` and read a localized sentence from the `ApiErrors` / `ApiBooking`
 * catalogs.
 */
export type BookingTransitionReasonCode =
  | "cancel_window"
  | "cancel_status"
  | "customer_forbidden"
  | "collaborator_status"
  | "no_show_window"
  | "collaborator_forbidden"
  | "transition_forbidden";

export interface StateTransitionContext {
  role: "customer" | "collaborator" | "admin" | "owner" | "system";
  scheduledStartAt: Date;
  now?: Date;
}

export function validateBookingStatusTransition(
  currentStatus: BookingStatus,
  targetStatus: BookingStatus,
  context: StateTransitionContext,
): { allowed: boolean; reason?: string; code?: BookingTransitionReasonCode } {
  const now = context.now || new Date();

  if (currentStatus === targetStatus) {
    return { allowed: true };
  }

  // Administrative staff (admin, owner) and the system actor have unrestricted
  // authority. `isStaff` is the single definition of "staff", so a future
  // privileged role only has to be added there to inherit this branch.
  if (isStaff(context.role) || context.role === "system") {
    return { allowed: true };
  }

  // Customer logic
  if (context.role === "customer") {
    if (targetStatus === "cancelled") {
      if (currentStatus !== "confirmed" && currentStatus !== "pending") {
        return {
          allowed: false,
          reason: "Can only cancel pending or confirmed bookings.",
          code: "cancel_status",
        };
      }
      const cutoffMs = 24 * 60 * 60 * 1000;
      if (context.scheduledStartAt.getTime() - now.getTime() < cutoffMs) {
        return {
          allowed: false,
          reason: "Bookings cannot be cancelled within 24 hours of session start.",
          code: "cancel_window",
        };
      }
      return { allowed: true };
    }
    return {
      allowed: false,
      reason: "Customers cannot perform this status transition.",
      code: "customer_forbidden",
    };
  }

  // Collaborator logic
  if (context.role === "collaborator") {
    if (currentStatus !== "confirmed") {
      return {
        allowed: false,
        reason: "Collaborators can only update confirmed bookings.",
        code: "collaborator_status",
      };
    }
    if (targetStatus === "completed") {
      return { allowed: true };
    }
    if (targetStatus === "no_show") {
      const gracePeriodMs = 10 * 60 * 1000;
      if (now.getTime() < context.scheduledStartAt.getTime() + gracePeriodMs) {
        return {
          allowed: false,
          reason: "No-show can only be declared after 10 minutes past scheduled start time.",
          code: "no_show_window",
        };
      }
      return { allowed: true };
    }
    return {
      allowed: false,
      reason: "Collaborators can only set status to completed or no_show.",
      code: "collaborator_forbidden",
    };
  }

  return { allowed: false, reason: "Unauthorized transition.", code: "transition_forbidden" };
}
