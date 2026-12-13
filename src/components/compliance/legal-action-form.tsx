"use client";

import { localePath } from "@/i18n/paths";
import { useActionState, useEffect, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";
import type { LegalActionState } from "@/app/actions/legal";
import { Button } from "@/components/ui/button";

export function LegalActionForm({
  action,
  children,
  label,
  testId,
}: {
  action: (previous: LegalActionState, form: FormData) => Promise<LegalActionState>;
  children?: ReactNode;
  label: string;
  testId: string;
}) {
  const [state, submit, pending] = useActionState(action, { status: "idle" });
  const router = useRouter();
  const locale = useLocale();
  const t = useTranslations("LegalAdmin");
  useEffect(() => {
    if (state.status === "success") router.refresh();
  }, [state, router]);
  const messages = {
    saved: t("saved"),
    conflict: t("conflict"),
    invalid: t("invalid"),
    not_found: t("notFound"),
    review_required: t("reviewRequired"),
    currency_unconfigured: t("currencyRequired"),
    unavailable: t("unavailable"),
  };
  return (
    <form action={submit} data-testid={testId} className="flex flex-col gap-4">
      <fieldset disabled={pending} className="flex flex-col gap-4">
        {children}
        <div>
          <Button type="submit" variant="primary" size="sm" loading={pending}>
            {pending ? t("saving") : label}
          </Button>
        </div>
      </fieldset>
      {state.code && (
        <p
          role="status"
          className={
            state.status === "error" ? "text-sm text-status-error" : "text-sm text-status-success"
          }
        >
          {messages[state.code]} {state.fields?.join(", ")}
          {state.code === "currency_unconfigured" && (
            <Link
              href={localePath(locale, "/admin/settings/currency")}
              className="ml-2 font-semibold text-fg-link underline underline-offset-2 hover:text-fg-link-hover"
            >
              {t("openCurrencySettings")}
            </Link>
          )}
        </p>
      )}
    </form>
  );
}
