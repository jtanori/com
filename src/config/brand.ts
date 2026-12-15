import type { Locale } from "@/i18n/profile";

/** Brand identity and public contact details. */
export interface BrandConfig {
  name: string;
  tagline: string;
  email: string;
  phone: string;
  address: string;
  /** Approved public hours, including time zone, by language. No default. */
  contactHours?: Partial<Record<Locale, string>>;
  socials: { label: string; url: string }[];
}

export const brandConfig: BrandConfig = {
  name: "Commerce Starter",
  tagline: "Production-ready modular e-commerce",
  email: "support@commerce-starter.dev",
  phone: "+1 (555) 000-0000",
  address: "123 Architecture Ave, Suite 400, Austin, TX 78701",
  socials: [
    { label: "Twitter", url: "https://twitter.com" },
    { label: "GitHub", url: "https://github.com" },
    { label: "LinkedIn", url: "https://linkedin.com" },
  ],
};
