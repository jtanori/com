import Link from "next/link";
import { useTranslations } from "next-intl";
import type { SlotPropsMap } from "@/themes/slot-contracts";

export function TrustStrip({ checkoutProvider, policies = [] }: SlotPropsMap["TrustStrip"]) {
  const t = useTranslations("Home");

  const features = [
    { name: t("trust1Title"), description: t("trust1Desc") },
    { name: t("trust2Title"), description: t("trust2Desc") },
  ];
  if (checkoutProvider) {
    features.push({
      name: t("trust3Title"),
      description: t("trust3Desc", { provider: checkoutProvider }),
    });
  }

  return (
    <div className="bg-surface-muted py-24 sm:py-32" data-testid="trust-strip">
      <div className="mx-auto max-w-page px-6 lg:px-8">
        <div className="mx-auto max-w-2xl lg:text-center">
          <h2 className="text-base font-semibold leading-7 text-fg-default">{t("trustTitle")}</h2>
          <p className="mt-2 text-3xl font-bold tracking-tight text-fg-default sm:text-4xl">
            {t("trustSubtitle")}
          </p>
        </div>
        <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-4xl">
          <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-10 lg:max-w-none lg:grid-cols-2 lg:gap-y-16">
            {features.map((feature) => (
              <div key={feature.name} className="relative pl-16">
                <dt className="text-base font-semibold leading-7 text-fg-default">
                  <div className="absolute left-0 top-0 flex h-10 w-10 items-center justify-center rounded-lg bg-brand-primary">
                    <svg
                      aria-hidden="true"
                      className="h-6 w-6 text-brand-primary-fg"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                  </div>
                  {feature.name}
                </dt>
                <dd className="mt-2 text-base leading-7 text-fg-muted">{feature.description}</dd>
              </div>
            ))}
            {policies.length > 0 && (
              <div className="relative pl-16">
                <dt className="text-base font-semibold leading-7 text-fg-default">
                  {t("trust4Title")}
                </dt>
                <dd className="mt-2 flex flex-col gap-2 text-base">
                  {policies.map(({ key, href, title }) => (
                    <Link key={key} href={href} className="text-fg-link underline">
                      {title}
                    </Link>
                  ))}
                </dd>
              </div>
            )}
          </dl>
        </div>
      </div>
    </div>
  );
}
