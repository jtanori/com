import { and, count, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import { orders, payments } from "@/infrastructure/db/schema";
import { orderService } from "@/modules/orders/service";
import { collaboratorService } from "@/modules/collaborators/service";

export interface AdminOrderListOptions {
  search?: string;
  status?: string;
  limit?: number;
  offset?: number;
}

/**
 * Admin list envelope. `total` counts every row matching the filters, so the
 * API's `meta.count` means the same thing on the admin and collaborator
 * branches (ISS-302). Ordering adds the `id` tie-break the browse index uses.
 */
export async function listOrdersForAdmin(options: AdminOrderListOptions = {}) {
  const conditions: SQL[] = [];

  if (options.status) {
    conditions.push(eq(orders.status, options.status));
  }
  if (options.search) {
    // Escape LIKE metacharacters so a search for "%" or "_" matches literally
    // (Postgres LIKE treats backslash as the default escape character).
    const escaped = options.search.trim().replace(/[\\%_]/g, (char) => `\\${char}`);
    const term = `%${escaped}%`;
    conditions.push(or(ilike(orders.orderNumber, term), ilike(orders.guestEmail, term))!);
  }

  const where = and(...conditions);
  // Rows and total from one snapshot, so a concurrent status change cannot
  // return a row the count excludes.
  return db.transaction(
    async (tx) => {
      const rows = await tx
        .select()
        .from(orders)
        .where(where)
        .orderBy(desc(orders.createdAt), desc(orders.id))
        .limit(Math.min(Math.max(options.limit ?? 50, 1), 200))
        .offset(Math.max(options.offset ?? 0, 0));
      const totals = await tx.select({ value: count() }).from(orders).where(where);
      return { rows, total: Number(totals[0]?.value ?? 0) };
    },
    { isolationLevel: "repeatable read", accessMode: "read only" },
  );
}

export function getOrderForAdmin(orderNumber: string) {
  return orderService.getOrderByNumber(orderNumber);
}

/**
 * Collaborator-scoped detail: the operational summary already excludes every
 * monetary field, and this adds only the address/payment-status context that
 * operations needs — never payment amounts or provider payloads.
 */
export async function getAssignedOrderDetailForCollaborator(
  collaboratorId: string,
  orderNumber: string,
) {
  const detail = await collaboratorService.getAssignedOrderForCollaborator(
    collaboratorId,
    orderNumber,
  );
  if (!detail) return null;

  const paymentRows = await db
    .select({
      provider: payments.provider,
      status: payments.status,
      currency: payments.currency,
      createdAt: payments.createdAt,
    })
    .from(payments)
    .where(eq(payments.orderId, detail.summary.id));

  return { summary: detail.summary, addresses: detail.addresses, payments: paymentRows };
}

export async function updateAdminOrderStatus(
  orderNumber: string,
  status: "paid" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded",
) {
  const order = await orderService.getOrderByNumber(orderNumber);
  if (!order) return null;
  return orderService.updateOrderStatus(order.id, status);
}
