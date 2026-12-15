"use client";

import { localePath } from "@/i18n/paths";
import Link from "next/link";
import { useLocale, useTranslations } from "next-intl";

export function BrandStory() {
  const t = useTranslations("Home");
  const locale = useLocale();

  return (
    <section className="bg-surface-inverse py-20 text-fg-inverse">
      <div className="mx-auto max-w-page px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="text-xs font-semibold uppercase tracking-widest text-fg-inverse/70">
            {t("storyBadge")}
          </span>
          <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{t("storyTitle")}</h2>
          <p className="mt-4 text-base leading-relaxed text-fg-inverse/80">{t("storyBody")}</p>
          <div className="mt-8">
            <Link
              href={localePath(locale, "/about")}
              className="inline-flex items-center rounded-lg bg-surface-card px-5 py-2.5 text-sm font-semibold text-fg-default hover:bg-surface-hover"
            >
              {t("storyCta")}
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
