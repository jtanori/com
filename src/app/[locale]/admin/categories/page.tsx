import Link from "next/link";
import { redirect } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/modules/auth/service";
import { can } from "@/modules/auth/permissions";
import { listCategories } from "@/modules/catalog/categories";
import { db } from "@/infrastructure/db/client";
import { categories } from "@/infrastructure/db/schema";
import { AdminDataTable } from "@/components/surfaces/admin/admin-data-table";
import { AdminFilterBar } from "@/components/surfaces/admin/admin-filter-bar";
import { AdminStatusBadge } from "@/components/surfaces/admin/admin-status-badge";
import { AdminTemplate } from "@/components/surfaces/admin/admin-template";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TableCell, TableRow } from "@/components/ui/table";
import { withListBoundary } from "../_list-boundary";
import { PAGE_SIZE, pageNumber, paginationFooter } from "../_pagination";

export const dynamic = "force-dynamic";

interface AdminCategoriesPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{
    q?: string;
    active?: string;
    page?: string;
    success?: string;
    error?: string;
  }>;
}

async function AdminCategoriesPage({ params, searchParams }: AdminCategoriesPageProps) {
  const { locale } = await params;
  const query = await searchParams;
  const { q = "", active = "", success, error } = query;
  const page = pageNumber(query.page);
  const t = await getTranslations({ locale, namespace: "Admin" });
  const tCommon = await getTranslations({ locale, namespace: "common" });

  const activeFilter = active === "1" ? true : active === "0" ? false : undefined;
  const { rows, hasMore } = await listCategories({
    q,
    active: activeFilter,
    page,
    pageSize: PAGE_SIZE,
  });
  const [anyCategory] = await db.select({ id: categories.id }).from(categories).limit(1);
  const hasAnyCategory = Boolean(anyCategory);
  const footer = await paginationFooter(
    locale,
    `/${locale}/admin/categories`,
    query,
    page,
    hasMore,
  );

  return (
    <AdminTemplate
      title={t("categories")}
      actions={
        <Button asChild variant="primary" size="sm">
          <Link href={`/${locale}/admin/categories/new`}>+ {t("newCategory")}</Link>
        </Button>
      }
      toolbar={
        <AdminFilterBar
          submitLabel={t("filter")}
          resetHref={`/${locale}/admin/categories`}
          resetLabel={tCommon("resetFilters")}
          controls={[
            {
              kind: "search",
              name: "q",
              label: t("categorySearchPlaceholder"),
              placeholder: t("categorySearchPlaceholder"),
              defaultValue: q,
            },
            {
              kind: "select",
              name: "active",
              label: t("categoryStatus"),
              defaultValue: active,
              options: [
                { value: "", label: t("allCategories") },
                { value: "1", label: t("activeCategories") },
                { value: "0", label: t("inactiveCategories") },
              ],
            },
          ]}
        />
      }
    >
      {success === "activated" && (
        <Alert tone="success" className="mb-4">
          {t("categoryActivated")}
        </Alert>
      )}
      {success === "deactivated" && (
        <Alert tone="success" className="mb-4">
          {t("categoryDeactivated")}
        </Alert>
      )}
      {error && (
        <Alert tone="danger" live="assertive" className="mb-4">
          {error === "category_in_use" ? t("categoryInUse") : t("categorySaveFailed")}
        </Alert>
      )}

      <AdminDataTable
        caption={t("categories")}
        columns={[
          { id: "name", header: t("categoryName") },
          { id: "slug", header: t("categorySlug") },
          { id: "parent", header: t("categoryParent") },
          { id: "products", header: t("categoryProducts"), align: "end" },
          { id: "status", header: t("categoryStatus") },
          { id: "actions", header: t("actions"), align: "end" },
        ]}
        rows={rows}
        footer={footer}
        rowKey={(category) => category.id}
        emptyTitle={hasAnyCategory ? t("noCategoriesFound") : t("categoryPrerequisiteTitle")}
        emptyDescription={hasAnyCategory ? tCommon("resetFilters") : t("categoryPrerequisiteBody")}
        emptyAction={
          hasAnyCategory ? (
            <Button asChild variant="outline" size="sm">
              <Link href={`/${locale}/admin/categories`}>{tCommon("resetFilters")}</Link>
            </Button>
          ) : (
            <Button asChild variant="primary" size="sm">
              <Link href={`/${locale}/admin/categories/new`}>{t("firstCategoryCta")}</Link>
            </Button>
          )
        }
        renderRow={(category) => (
          <TableRow>
            <TableCell>
              <Link
                href={`/${locale}/admin/categories/${category.id}/edit`}
                className="font-medium text-fg-default hover:underline"
              >
                {category.name}
              </Link>
            </TableCell>
            <TableCell className="text-fg-muted">{category.slug}</TableCell>
            <TableCell className="text-fg-muted">
              {category.parentName ?? t("categoryNoParent")}
            </TableCell>
            <TableCell className="text-end">{category.productCount ?? 0}</TableCell>
            <TableCell>
              <AdminStatusBadge status={category.isActive ? "active" : "inactive"} />
            </TableCell>
            <TableCell className="text-end">
              <Button asChild size="sm" variant="outline">
                <Link href={`/${locale}/admin/categories/${category.id}/edit`}>{t("edit")}</Link>
              </Button>
            </TableCell>
          </TableRow>
        )}
      />
    </AdminTemplate>
  );
}

const AuthorizedList = withListBoundary(AdminCategoriesPage);

export default async function AuthorizedAdminCategoriesPage(
  props: Parameters<typeof AdminCategoriesPage>[0],
) {
  const { locale } = await props.params;
  const actor = await getCurrentUser();
  if (!actor || !can(actor.role, "catalog:manage")) redirect(`/${locale}/admin`);
  return <AuthorizedList {...props} />;
}
