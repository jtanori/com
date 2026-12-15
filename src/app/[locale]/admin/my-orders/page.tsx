import { localePath } from "@/i18n/paths";
import { withListBoundary } from "../_list-boundary";
import { AdminEmptyState } from "@/components/surfaces/admin/admin-empty-state";
import { PAGE_SIZE, pageNumber, paginationFooter, type ListQuery } from "../_pagination";
import { getTranslations } from "next-intl/server";
import { requirePortalPage } from "@/modules/auth/page-guard";
import type { CurrentUser } from "@/modules/auth/service";
import { collaboratorService } from "@/modules/collaborators/service";
import { updateOrderStatusAction } from "@/app/actions/portal";
import { AdminTemplate } from "@/components/surfaces/admin/admin-template";
import { AdminFormSection } from "@/components/surfaces/admin/admin-form-section";
import { AdminStatusBadge } from "@/components/surfaces/admin/admin-status-badge";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";

type MyOrdersProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<ListQuery>;
  user: CurrentUser;
};

async function CollaboratorMyOrdersContent({ params, searchParams, user }: MyOrdersProps) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Collaborator" });

  const query = await searchParams;
  const page = pageNumber(query.page);
  const result = await collaboratorService.getAssignedOrdersForCollaborator(user.id, {
    limit: PAGE_SIZE + 1,
    offset: (page - 1) * PAGE_SIZE,
  });
  const assignedOrders = result.orders.slice(0, PAGE_SIZE);
  const footer = await paginationFooter(
    locale,
    localePath(locale, "/admin/my-orders"),
    query,
    page,
    result.orders.length > PAGE_SIZE,
  );

  return (
    <AdminTemplate
      title={t("myOrders")}
      description={t("ordersSubtitle")}
      data-testid="collaborator-orders"
    >
      {assignedOrders.length === 0 ? (
        // State 4 — the collaborator's task queue is empty.
        <AdminEmptyState
          data-testid="my-orders-empty"
          title={t("noAssignedOrders")}
          description={t("noAssignedOrdersHint")}
        />
      ) : (
        <div className="space-y-4">
          {assignedOrders.map((ord) => (
            <AdminFormSection key={ord.id}>
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="font-mono text-sm font-semibold text-fg-default">
                    {ord.orderNumber}
                  </p>
                  <p className="text-xs text-fg-muted">
                    {ord.customerName} · {ord.shippingCity}, {ord.shippingCountry}
                  </p>
                </div>
                <form action={updateOrderStatusAction} className="flex items-center gap-2">
                  <input type="hidden" name="orderId" value={ord.id} />
                  <Select
                    name="status"
                    size="sm"
                    defaultValue={ord.status}
                    aria-label={t("markFulfilled")}
                    className="w-max"
                  >
                    <option value="paid">paid</option>
                    <option value="fulfilled">fulfilled</option>
                  </Select>
                  <Button type="submit" variant="primary" size="sm">
                    {t("markFulfilled")}
                  </Button>
                </form>
              </div>
              <ul className="divide-y divide-border-subtle border-t-control border-border-subtle pt-2 text-xs text-fg-muted">
                {ord.items.map((item) => (
                  <li key={item.id} className="flex justify-between py-1">
                    <span>
                      {item.productTitle} ({item.variantName})
                    </span>
                    <span className="font-mono">
                      SKU: {item.sku} × {item.quantity}
                    </span>
                  </li>
                ))}
              </ul>
            </AdminFormSection>
          ))}
        </div>
      )}
      {footer}
    </AdminTemplate>
  );
}

const MyOrdersBoundary = withListBoundary(CollaboratorMyOrdersContent);

// The guard runs in this outer route, before the Suspense boundary can stream a
// loading fallback, so a denied render never starts the list read.
export default async function CollaboratorMyOrdersRoute({
  params,
  searchParams,
}: Omit<MyOrdersProps, "user">) {
  const { locale } = await params;
  const user = await requirePortalPage(locale, "orders:view_assigned");
  return <MyOrdersBoundary params={params} searchParams={searchParams} user={user} />;
}
