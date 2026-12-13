import { collaboratorService } from "@/modules/collaborators/service";
import { AdminSessionListQuerySchema, listSessionsForAdmin } from "@/modules/api/admin-sessions";
import { toAdminSessionResponse } from "@/modules/api/projections";
import { handleApi, json } from "../../_lib/http";
import { requireApiUser, requireCapability } from "../../_lib/auth";

export const GET = handleApi(async (request) => {
  const user = await requireApiUser(request);
  const url = new URL(request.url);
  const query = AdminSessionListQuerySchema.parse(Object.fromEntries(url.searchParams));

  if (user.role === "collaborator") {
    requireCapability(user, "bookings:manage_own_schedule");
    // The own-scope is forced in SQL; the route honors the same status/window
    // and paging parameters as the admin branch without accepting a
    // collaboratorId override (ISS-302).
    const limit = query.limit ?? 50;
    const offset = query.offset ?? 0;
    const { sessions, total } = await collaboratorService.getCollaboratorSessions(user.id, {
      status: query.status,
      from: query.from ? new Date(query.from) : undefined,
      to: query.to ? new Date(query.to) : undefined,
      limit,
      offset,
      includeTotal: true,
    });
    return json({
      data: sessions.map(toAdminSessionResponse),
      meta: { count: total ?? sessions.length, limit, offset, scopedTo: "own" },
    });
  }

  requireCapability(user, "bookings:manage_all");
  const { rows, total } = await listSessionsForAdmin(query);
  return json({
    data: rows.map(toAdminSessionResponse),
    meta: { count: total, limit: query.limit ?? 50, offset: query.offset ?? 0 },
  });
});
