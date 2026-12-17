import { sql } from "drizzle-orm";
import { bookings } from "@/infrastructure/db/schema";

/**
 * The cart handoff signs `updatedAt` as a JavaScript millisecond timestamp.
 * A link (and a staff reschedule) must invalidate the original handoff even
 * when two writes happen in the same millisecond or the DB clock moves back.
 * PostgreSQL can retain microseconds; a full millisecond guarantees a distinct
 * version after the row is read by the application.
 */
export function nextBookingVersionTimestamp() {
  return sql`greatest(clock_timestamp(), ${bookings.updatedAt} + interval '1 millisecond')`;
}
