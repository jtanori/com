import { and, gte, lt } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import { bookings } from "@/infrastructure/db/schema";

/**
 * Count bookings scheduled for today (local midnight window). ISS-117
 * DASH-P1-AC-05. Route-local because no other surface needs this window.
 */
export async function countTodaySessions(): Promise<number> {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const end = new Date(start);
  end.setDate(end.getDate() + 1);

  const rows = await db
    .select({ id: bookings.id })
    .from(bookings)
    .where(and(gte(bookings.scheduledStartAt, start), lt(bookings.scheduledStartAt, end)));
  return rows.length;
}
