import { createHmac, timingSafeEqual } from "node:crypto";
import { resolveSigningKey } from "@/modules/auth/session-token";

interface BookingCartHandoffState {
  id: string;
  bookingNumber: string;
  updatedAt: Date;
  scheduledStartAt: Date;
  scheduledEndAt: Date;
  collaboratorId: string;
  cartItemId: string | null;
  status: string;
}

interface BookingCartHandoffOwner {
  userId: string;
  variantId: string;
}

const PREFIX = "booking-cart-handoff.v1";
export const BOOKING_CART_HANDOFF_PATTERN = /^[A-Za-z0-9_-]{43}$/;

function version(booking: BookingCartHandoffState, owner: BookingCartHandoffOwner): string {
  return JSON.stringify([
    PREFIX,
    booking.id.toLowerCase(),
    booking.bookingNumber.trim(),
    owner.userId.toLowerCase(),
    owner.variantId.toLowerCase(),
    booking.updatedAt.getTime(),
    booking.scheduledStartAt.getTime(),
    booking.scheduledEndAt.getTime(),
    booking.collaboratorId.toLowerCase(),
    booking.cartItemId?.toLowerCase() ?? null,
    booking.status,
  ]);
}

/** Opaque, server-issued version proof; ownership and role are still checked separately. */
export function issueBookingCartHandoff(
  booking: BookingCartHandoffState,
  owner: BookingCartHandoffOwner,
): string {
  return createHmac("sha256", resolveSigningKey())
    .update(version(booking, owner))
    .digest("base64url");
}

/** The current row must still match the version handed to the browser. */
export function matchesBookingCartHandoff(
  handoff: string,
  booking: BookingCartHandoffState,
  owner: BookingCartHandoffOwner,
): boolean {
  if (!BOOKING_CART_HANDOFF_PATTERN.test(handoff)) return false;
  const expected = issueBookingCartHandoff(booking, owner);
  return timingSafeEqual(Buffer.from(handoff), Buffer.from(expected));
}
