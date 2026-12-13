import { z } from "zod";
import { collaboratorService } from "@/modules/collaborators/service";
import { listOrdersForAdmin, type AdminOrderListOptions } from "@/modules/api/admin-orders";
import { toCollaboratorOrderResponse, toOrderSummary } from "@/modules/api/projections";
import { handleApi, json } from "../../_lib/http";
import { requireApiUser, requireCapability } from "../../_lib/auth";

const QuerySchema = z.object({
  search: z.string().trim().max(200).optional(),
  status: z.string().trim().max(50).optional(),
  limit: z.coerce.number().int().min(1).max(200).optional(),
  offset: z.coerce.number().int().min(0).optional(),
});

export const GET = handleApi(async (request) => {
  const user = await requireApiUser(request);
  const url = new URL(request.url);
  const query = QuerySchema.parse(Object.fromEntries(url.searchParams));

  if (user.role === "collaborator") {
    requireCapability(user, "orders:view_assigned");
    // Scope, status, search and paging are applied in SQL (ISS-302); the route
    // no longer loads every assigned order and slices it in memory.
    const { orders: rows, total } = await collaboratorService.getAssignedOrdersForCollaborator(
      user.id,
      {
        status: query.status,
        search: query.search,
        limit: query.limit ?? 50,
        offset: query.offset ?? 0,
        includeTotal: true,
      },
    );
    return json({
      data: rows.map(toCollaboratorOrderResponse),
      meta: {
        count: total ?? rows.length,
        limit: query.limit ?? 50,
        offset: query.offset ?? 0,
        revenueVisible: false,
      },
    });
  }

  requireCapability(user, "orders:view_all");
  const options: AdminOrderListOptions = {
    search: query.search,
    status: query.status,
    limit: query.limit,
    offset: query.offset,
  };
  const { rows, total } = await listOrdersForAdmin(options);

  return json({
    data: rows.map((order) => toOrderSummary(order, { includeMoney: true })),
    meta: {
      count: total,
      limit: query.limit ?? 50,
      offset: query.offset ?? 0,
      revenueVisible: true,
    },
  });
});
