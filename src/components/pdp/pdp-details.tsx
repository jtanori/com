import React, { useState } from "react";
import Link from "next/link";
import type { ShoppingInfo } from "@/themes/slot-contracts";
import { useTranslations } from "next-intl";

export interface PdpDetailsProps {
  product: {
    description: string;
    productType?: string;
    attributes?: Readonly<Record<string, string>>;
  };
  region: "specifications" | "supplemental";
  shoppingInfo?: ShoppingInfo;
}

/** Product facts and trust/disclosure content; contains no commerce mutations. */
export function PdpDetails({ product, region, shoppingInfo }: PdpDetailsProps) {
  const t = useTranslations("pdp");
  const tNav = useTranslations("Navigation");
  const [open, setOpen] = useState(true);

  if (region === "specifications") {
    if (!product.attributes || Object.keys(product.attributes).length === 0) return null;
    return (
      <section className="mt-8" data-testid="product-attributes">
        <h2 className="text-xs font-bold uppercase tracking-wider text-fg-default">
          {t("specTitle")}
        </h2>
        <dl className="mt-3 grid grid-cols-1 gap-x-8 gap-y-2 sm:grid-cols-2">
          {Object.entries(product.attributes).map(([key, value]) => (
            <div
              key={key}
              className="flex items-baseline justify-between gap-4 border-b border-border-subtle pb-1.5"
            >
              <dt className="text-xs font-medium text-fg-muted">{key}</dt>
              <dd className="text-sm font-medium text-fg-default">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    );
  }

  const policies = product.productType === "physical" ? (shoppingInfo?.policies ?? []) : [];
  const provider = shoppingInfo?.checkoutProvider;
  if (!product.description && !policies.length && !provider) return null;
  return (
    <section className="mt-6" aria-label={t("description")}>
      {(provider || policies.length > 0) && (
        <div className="flex flex-wrap gap-4 border-y border-border-subtle py-4 text-xs text-fg-muted">
          {provider && <span>{tNav("checkoutProvider", { provider })}</span>}
          {policies.map(({ key, title, href }) => (
            <Link key={key} href={href} className="text-fg-link underline">
              {title}
            </Link>
          ))}
        </div>
      )}
      {product.description && (
        <div className="mt-6 py-3">
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-expanded={open}
            className="flex w-full items-center justify-between text-left text-sm font-bold text-fg-default"
          >
            <span>{t("description")}</span>
            <span aria-hidden="true">{open ? "−" : "+"}</span>
          </button>
          {open && (
            <p className="mt-2 text-xs leading-relaxed text-fg-muted">{product.description}</p>
          )}
        </div>
      )}
    </section>
  );
}
