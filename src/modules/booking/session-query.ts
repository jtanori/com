import { eq, gte, lte, type SQL } from "drizzle-orm";
import { bookings } from "@/infrastructure/db/schema";

/**
 * Shared booking-session filter builder (ISS-302).
 *
 * The admin list and the collaborator's own list must apply the same window
 * semantics. The window is a **containment** filter, not an overlap test:
 * `from` is an inclusive lower bound on the session start, and `to` is an
 * inclusive upper bound on the session end. A session that starts before `from`
 * or ends after `to` is excluded, even if it overlaps the window.
 *
 * Pure function so both call sites stay in sync without either owning the other.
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
