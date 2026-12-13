import { localePath } from "@/i18n/paths";
import Link from "next/link";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";

/**
 * Shared product-form prerequisite. There are two distinct empty states:
 * no categories at all (create one) and categories that are all inactive
 * (activate one). Keeping them separate prevents a misleading "create the
 * first category" message when the category already exists.
 *
 * Synchronous on purpose: the caller already has translations, and an async
 * child makes the route harder to render in the unit page tests.
 */
export function CategoryPrerequisite({
  locale,
  hasAny,
  testId,
  t,
}: {
  locale: string;
  hasAny: boolean;
  testId?: string;
  t: (key: string) => string;
}) {
  const href = localePath(locale, hasAny ? "/admin/categories?active=0" : "/admin/categories/new");

  return (
    <>
      <Alert tone="warning" className="mt-4">
        <p className="font-medium">
          {hasAny ? t("categoryActivatePrerequisiteTitle") : t("categoryPrerequisiteTitle")}
        </p>
        <p className="mt-1">
          {hasAny ? t("categoryActivatePrerequisiteBody") : t("categoryPrerequisiteBody")}
        </p>
      </Alert>
      <Button asChild variant="primary" className="mt-4">
        <Link href={href} data-testid={testId}>
          {hasAny ? t("activateCategory") : t("addCategory")}
        </Link>
      </Button>
    </>
  );
}
