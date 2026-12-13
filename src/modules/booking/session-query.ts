import { eq, gte, lte, type SQL } from "drizzle-orm";
import { bookings } from "@/infrastructure/db/schema";

/**
 * Shared booking-session filter builder (ISS-302).
 *
 * The admin list and the collaborator's own list must apply the same window
 * semantics: `from` starts at `scheduledStartAt`, `to` ends at
 * `scheduledEndAt` (so a session that starts before the window but overlaps it
 * is still included). Pure function so both call sites stay in sync without
 * either owning the other.
 */
export interface SessionWindowFilter {
  collaboratorId?: string;
  status?: string;
  from?: Date;
  to?: Date;
}

export function sessionWindowConditions(filter: SessionWindowFilter): SQL[] {
  const conditions: SQL[] = [];
  if (filter.collaboratorId) {
    conditions.push(eq(bookings.collaboratorId, filter.collaboratorId));
  }
  if (filter.status) {
    conditions.push(eq(bookings.status, filter.status));
  }
  if (filter.from) {
    conditions.push(gte(bookings.scheduledStartAt, filter.from));
  }
  if (filter.to) {
    conditions.push(lte(bookings.scheduledEndAt, filter.to));
  }
  return conditions;
}
