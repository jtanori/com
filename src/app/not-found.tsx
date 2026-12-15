import { localePath, storefront } from "@/i18n/paths";
import { getTranslations } from "next-intl/server";
import { headers } from "next/headers";
import Link from "next/link";
import { ErrorTemplate } from "@/components/surfaces/error-template";
import { buttonVariants } from "@/components/ui/button";

/**
 * Global 404. Nonce-based CSP (ISS-161) requires this boundary to render per
 * request; a build-time `/_not-found` ships inline bootstrap scripts without a
 * nonce and the browser blocks them. `headers()` opts it into dynamic rendering.
 */
export default async function NotFound() {
  await headers();
  const locale = storefront.defaultLocale;
  const t = await getTranslations({ locale, namespace: "errors" });
  const common = await getTranslations({ locale, namespace: "common" });

  return (
    <ErrorTemplate
      title={t("notFoundTitle")}
      description={t("notFoundBody")}
      actions={
        <Link href={localePath(locale)} className={buttonVariants({ variant: "outline" })}>
          {common("backToHome")}
        </Link>
      }
    />
  );
}
