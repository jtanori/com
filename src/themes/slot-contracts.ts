import type { ReactNode } from "react";
import type { StorefrontCategory } from "@/modules/catalog/browse";
import type { LegalIdentity } from "@/modules/compliance/types";
import type { ShippingPolicy } from "@/modules/store-currency/types";

export interface HeroSlotProps {
  title?: string;
  subtitle?: string;
  ctaText?: string;
  ctaHref?: string;
  secondaryCtaText?: string;
  secondaryCtaHref?: string;
  badge?: string;
}

export interface ProductCardSlotProps {
  /** Active page language for display-only formatting in a slot override. */
  locale?: string;
  id: string;
  slug: string;
  title: string;
  description?: string | null;
  priceInCents: number;
  currency: string | null;
  /** Display-only "was" price (ISS-113). Never feeds checkout or providers. */
  compareAtPriceInCents?: number | null;
  thumbnailUrl?: string | null;
  productType?: "physical" | "digital" | "service" | "booking";
  /** Omitted for display-only fallback; zero is an active, sold-out choice. */
  availableStock?: number;
  badge?: string;
  onAddToCart?: () => void;
}

export interface NavbarSlotProps {
  brandName: string;
  logoUrl?: string;
  cartCount: number;
  currentLocale: string;
  onOpenCart?: () => void;
}

/** Public projection only: no credentials, legal review records or draft copy. */
export interface ShoppingInfo {
  /** Name of the configured default checkout integration, never a list of methods. */
  checkoutProvider: "Stripe" | "Conekta" | null;
  /** Canonical links to reviewed documents; not per-item guarantees. */
  policies: readonly { key: "shipping" | "refunds"; title: string; href: string }[];
}

export interface StorefrontFaq {
  q: string;
  a: string;
  href?: string;
}

export interface FooterSlotProps {
  checkoutProvider?: ShoppingInfo["checkoutProvider"];
  /** Server-resolved public identity; never read DB/env from a client slot.
   * The mandatory MX block (or unavailable-identity region on unknown settings)
   * is rendered outside the Footer override;
   * do not hide or replace it with theme-authored business data (ISS-126). */
  legalIdentity?: LegalIdentity;
  brandName: string;
  currentYear: number;
  /** Active category destinations supplied by the shell. Empty on /status. */
  categories?: StorefrontCategory[];
  socialLinks?: Array<{ label: string; href: string }>;
  /** Canonical public page hrefs. Do not add another locale prefix.
   * `labelKey` resolves through the `Navigation` footer catalog when present. */
  policyLinks?: Array<{ label: string; labelKey?: string; href: string }>;
}

/** CartDrawer is a client slot; implementations read the shared cart context. */
export type CartDrawerSlotProps = Record<string, never>;

export interface PdpSlotProps {
  product: {
    id: string;
    slug: string;
    title: string;
    description: string;
    priceInCents: number;
    currency: string | null;
    productType?: "physical" | "digital" | "service" | "booking";
    images?: Array<{ url: string; altText: string }>;
  };
  children?: ReactNode;
}

export type SlotPropsMap = {
  /** An explicit, matched pair supplied by the server, never inferred from locale. */
  PromoBar: { currency?: string | null; shippingPolicy?: ShippingPolicy | null };
  Header: NavbarSlotProps;
  Footer: FooterSlotProps;
  HeroSection: HeroSlotProps;
  FeaturedGrid: {
    products: Array<{
      id: string;
      slug: string;
      title: string;
      description?: string | null;
      priceInCents: number;
      currency: string | null;
      thumbnailUrl?: string | null;
      /** As on ProductCard, no inactive inventory is offered. */
      availableStock?: number;
    }>;
  };
  FeaturedCategories: { locale: string; categories?: StorefrontCategory[] };
  TrustStrip: Partial<ShoppingInfo>;
  BrandStory: Record<string, never>;
  FaqPreview: { faqs: readonly StorefrontFaq[] };
  NewsletterSection: Record<string, never>;
  ProductCard: ProductCardSlotProps;
  PdpMediaGallery: PdpSlotProps;
  BookingSlotPicker: { variantId: string; durationMinutes: number };
  CartDrawer: CartDrawerSlotProps;
};
