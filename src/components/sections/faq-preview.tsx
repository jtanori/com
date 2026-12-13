"use client";

import { localePath } from "@/i18n/paths";
import Link from "next/link";
import type { SlotPropsMap } from "@/themes/slot-contracts";
import { useLocale, useTranslations } from "next-intl";

export function FaqPreview({ faqs }: SlotPropsMap["FaqPreview"]) {
  const t = useTranslations("Home");
  const locale = useLocale();

  return (
    <section
      data-testid="faq-preview"
      className="border-t border-border-subtle bg-surface-page py-16"
    >
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold text-fg-default">{t("faqTitle")}</h2>
            <p className="mt-1 text-sm text-fg-muted">{t("faqSubtitle")}</p>
          </div>
          <Link
            href={localePath(locale, "/faq")}
            className="text-sm font-semibold text-fg-default hover:underline"
          >
            {t("faqViewAll")} →
          </Link>
        </div>
        <div className="mt-8 divide-y divide-border-subtle rounded-xl border border-border-subtle bg-surface-card">
          {faqs.map((item) => (
            <div key={item.q} className="p-6">
              <h3 className="text-sm font-bold text-fg-default">{item.q}</h3>
              <p className="mt-2 text-sm text-fg-muted">
                {item.href ? (
                  <Link className="text-fg-link underline" href={item.href}>
                    {item.a}
                  </Link>
                ) : (
                  item.a
                )}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
