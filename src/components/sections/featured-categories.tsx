"use client";

import Link from "next/link";
import { useTranslations } from "next-intl";
import { catalogCategoryHref } from "@/modules/catalog/browse-filters";
import type { SlotPropsMap } from "@/themes/slot-contracts";

export function FeaturedCategories({
  locale,
  categories = [],
}: SlotPropsMap["FeaturedCategories"]) {
  const t = useTranslations("Home");
  if (!categories.length) return null;

  return (
    <section className="bg-surface-page py-16">
      <div className="mx-auto max-w-page px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold tracking-tight text-fg-default">
          {t("categoriesTitle")}
        </h2>
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2">
          {categories.slice(0, 2).map((category) => (
            <Link
              key={category.id}
              href={catalogCategoryHref(locale, category.slug)}
              className="group flex flex-col justify-between rounded-2xl border border-border-subtle bg-surface-muted p-8 transition hover:border-border-strong hover:shadow-md"
            >
              <h3 className="break-words text-xl font-bold text-fg-default">{category.name}</h3>
              <span className="mt-6 inline-flex items-center text-sm font-semibold text-fg-link transition-transform group-hover:translate-x-1">
                {t("exploreCategory")} →
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
