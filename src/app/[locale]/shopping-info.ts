import "server-only";
import { cache } from "react";
import { getTranslations } from "next-intl/server";
import { brandConfig } from "@/config/brand";
import { getLegalBundle } from "@/config/legal";
import { localePath } from "@/i18n/paths";
import { createLogger } from "@/infrastructure/logging/logger";
import {
  configuredShippingPolicy,
  getStoreCurrencyProfile,
} from "@/modules/store-currency/service";
import { StoreCurrencySchema, type StoreCurrency } from "@/modules/store-currency/types";
import { configuredCheckoutProvider } from "@/modules/checkout/service";
import { isPlaceholder, statutoryIdentityState } from "@/modules/compliance/identity";
import { interpolateLegalDocument } from "@/modules/compliance/interpolate";
import { evaluateCompliance } from "@/modules/compliance/readiness";
import type { LegalBundle } from "@/modules/compliance/types";
import { invalidIdentityFields } from "@/modules/compliance/validation";
import type { ShoppingInfo, StorefrontFaq } from "@/themes/slot-contracts";

const providerNames = { stripe: "Stripe", conekta: "Conekta" } as const;

// Share only the public, per-render projection. Checkout always re-reads and
// locks the authoritative profile; /status skips this database read entirely.
export const getStorefrontCurrency = cache(async () => {
  const profile = await getStoreCurrencyProfile().catch(() => {
    createLogger("theme").warn("Store currency profile unavailable; hiding monetary claims");
    return null;
  });
  const parsed = StoreCurrencySchema.safeParse(profile?.currency);
  const currency = parsed.success ? parsed.data : null;
  return { currency, shippingPolicy: configuredShippingPolicy(profile, currency) };
});

/** Public claims require a reviewed store. Don't parse prose for windows,
 * guarantees or product eligibility: point to the reviewed policy itself. */
export function shoppingInfo(bundle: LegalBundle, currency: StoreCurrency | null): ShoppingInfo {
  // canRelease permits demo checkouts with drafts. It is not permission
  // to advertise an integration or a return policy to shoppers.
  const reviewed = bundle.mode === "live" && evaluateCompliance(bundle).ready;
  const provider = reviewed && currency ? configuredCheckoutProvider(currency) : null;
  const policies = reviewed
    ? (["shipping", "refunds"] as const).map((key) => ({
        key,
        title: interpolateLegalDocument(bundle.documents[key], bundle.identity).document.title,
        href: localePath(bundle.locale, `/${key}`),
      }))
    : [];
  return { checkoutProvider: provider ? providerNames[provider] : null, policies };
}

// Per-render memoization; the existing legal tag owns publication invalidation.
export const getShoppingInfo = cache(async (locale: string) => {
  const [bundle, { currency, shippingPolicy }] = await Promise.all([
    getLegalBundle(locale),
    getStorefrontCurrency(),
  ]);
  return shoppingInfo(bundle, shippingPolicy ? currency : null);
});

/** Single list for the preview, FAQ page and its JSON-LD. */
export async function getStorefrontFaq(locale: string): Promise<StorefrontFaq[]> {
  const [t, { checkoutProvider, policies }] = await Promise.all([
    getTranslations({ locale, namespace: "Home" }),
    getShoppingInfo(locale),
  ]);
  const contact = localePath(locale, "/contact");
  const items: StorefrontFaq[] = [
    { q: t("faq1Q"), a: t("faq1A") },
    checkoutProvider
      ? { q: t("faq2Q"), a: t("faq2Provider", { provider: checkoutProvider }) }
      : { q: t("faq2Q"), a: t("faq2A"), href: contact },
  ];
  for (const policy of policies) {
    items.push({
      q: policy.key === "shipping" ? t("faqShippingQ") : t("faqRefundsQ"),
      a: t("faqReadPolicy", { title: policy.title }),
      href: policy.href,
    });
  }
  if (!policies.length) items.push({ q: t("faq3Q"), a: t("faq3A"), href: contact });
  return items;
}

/** Do not substitute starter addresses, a different locale's hours or invalid
 * contact details if the store's identity is incomplete. */
export function publicContact(bundle: LegalBundle) {
  const configured = brandConfig.contactHours?.[bundle.locale];
  const hours = typeof configured === "string" ? configured.trim() : "";
  const { identity } = statutoryIdentityState(bundle);
  const invalid = invalidIdentityFields(identity, bundle.jurisdictionPacks);
  return {
    hours: hours && !isPlaceholder(hours) ? hours : undefined,
    email:
      identity.contactEmail && !invalid.includes("contactEmail")
        ? identity.contactEmail
        : undefined,
    phone: identity.phone && !invalid.includes("phone") ? identity.phone : undefined,
    address:
      identity.addressLine1 &&
      !isPlaceholder(identity.address) &&
      !invalid.some((field) =>
        ["addressLine1", "addressLine2", "city", "state", "postalCode", "country"].includes(field),
      )
        ? identity.address
        : undefined,
  };
}
