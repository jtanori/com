import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTranslations } from "next-intl/server";
import { getCurrentUser } from "@/modules/auth/service";
import { countAllOwners } from "@/modules/authorization/owner-governance";
import { isOwnerSetupConfigured } from "@/modules/authorization/owner-setup";
import { claimOwnerAction } from "@/app/actions/owner-setup";

/**
 * One-time owner bootstrap claim (ISS-124 §D).
 *
 * - Lives OUTSIDE /admin so the admin guard cannot block a signed-in
 *   customer/admin before an owner exists.
 * - Returns 404 (notFound) once any owner exists — the route is inert by the
 *   zero-owner invariant, not by a UI flag. The operator removes
 *   OWNER_SETUP_TOKEN from the deployment and redeploys afterwards.
 * - `noindex`: this is a bootstrap page, never search-engine content.
 */

export const dynamic = "force-dynamic";

interface OwnerSetupPageProps {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ error?: string }>;
}

export async function generateMetadata(): Promise<Metadata> {
  return {
    robots: { index: false, follow: false },
  };
}

export default async function OwnerSetupPage({ params, searchParams }: OwnerSetupPageProps) {
  const { locale } = await params;
  const { error } = await searchParams;
  const t = await getTranslations({ locale, namespace: "OwnerSetup" });

  if ((await countAllOwners()) > 0) {
    notFound();
  }

  const user = await getCurrentUser();
  const configured = isOwnerSetupConfigured();

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6 lg:px-8" data-testid="owner-setup">
      <div className="rounded-2xl border border-neutral-200 bg-white p-8 shadow-sm">
        <h1 className="text-2xl font-extrabold tracking-tight text-neutral-900">{t("title")}</h1>
        <p className="mt-2 text-sm text-neutral-600">{t("subtitle")}</p>

        {!user ? (
          <div className="mt-6 space-y-4">
            <p className="text-sm text-neutral-600">{t("signInPrompt")}</p>
            {error === "unauthenticated" && (
              <p
                data-testid="owner-setup-error"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {t("errorUnauthenticated")}
              </p>
            )}
            <Link
              href={`/${locale}/login`}
              className="inline-block rounded-lg bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800"
            >
              {t("signIn")}
            </Link>
          </div>
        ) : !configured ? (
          <div className="mt-6 space-y-3">
            <p className="text-sm font-semibold text-neutral-900">{t("cliFallbackTitle")}</p>
            <p className="text-sm text-neutral-600">{t("cliFallbackBody")}</p>
            <p className="text-xs text-neutral-500">{t("signedInAs", { email: user.email })}</p>
          </div>
        ) : (
          <form action={claimOwnerAction} className="mt-6 space-y-4">
            <input type="hidden" name="locale" value={locale} />
            <p className="text-xs text-neutral-500">{t("signedInAs", { email: user.email })}</p>
            <p className="text-sm text-neutral-600">{t("emailNote")}</p>

            {error === "invalid_token" && (
              <p
                data-testid="owner-setup-error"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {t("errorInvalidToken")}
              </p>
            )}
            {error === "email_mismatch" && (
              <p
                data-testid="owner-setup-error"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {t("errorEmailMismatch")}
              </p>
            )}
            {error === "rate_limited" && (
              <p
                data-testid="owner-setup-error"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {t("errorRateLimited")}
              </p>
            )}
            {error === "owner_exists" && (
              <p
                data-testid="owner-setup-error"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {t("errorOwnerExists")}
              </p>
            )}
            {error === "not_configured" && (
              <p
                data-testid="owner-setup-error"
                className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700"
              >
                {t("errorNotConfigured")}
              </p>
            )}

            <div>
              <label htmlFor="setupToken" className="block text-sm font-medium text-neutral-700">
                {t("tokenLabel")}
              </label>
              <input
                id="setupToken"
                name="setupToken"
                type="password"
                required
                autoComplete="off"
                data-testid="owner-setup-token"
                className="mt-1 block w-full rounded-lg border border-neutral-300 px-3 py-2 text-neutral-900 shadow-sm focus:border-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-600"
              />
              <p className="mt-1 text-xs text-neutral-500">{t("tokenHelp")}</p>
            </div>

            <button
              type="submit"
              data-testid="owner-setup-submit"
              className="w-full rounded-lg bg-neutral-900 px-4 py-2 text-sm font-semibold text-white hover:bg-neutral-800"
            >
              {t("submit")}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}