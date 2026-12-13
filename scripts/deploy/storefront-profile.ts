import { readLocaleProfile, type LocaleProfile } from "../../src/i18n/profile";

/** Deployment creation and the maintenance window use the preflight copies.
 * A missing optional GitHub secret is delivered as "". Local/preview builds
 * use the ordinary build variables, where an explicit blank is invalid. */
export function configuredStorefrontProfile(
  env: Readonly<Record<string, string | undefined>> = process.env,
): LocaleProfile {
  return readLocaleProfile(
    env.PROD_NEXT_PUBLIC_STOREFRONT_LOCALES || env.NEXT_PUBLIC_STOREFRONT_LOCALES,
    env.PROD_NEXT_PUBLIC_LOCALE_PREFIX || env.NEXT_PUBLIC_LOCALE_PREFIX,
  );
}

/** Public, canonical deployment metadata, not a copy of the environment. */
export function profileKey(profile: LocaleProfile): string {
  return `${profile.locales.join(",")}:${profile.localePrefix}`;
}

/** Never infer a smaller test set from HTTP responses, a failed release's
 * settings or the SHA alone. A previous deployment of the same commit can
 * have different build settings. Unmarked pre-#275 targets get all 12 URLs. */
export function targetStorefrontProfile(marker: unknown, expected?: string): LocaleProfile {
  if (expected !== undefined && marker !== expected) {
    throw new Error("Storefront profile does not match the verified deployment record");
  }
  if (marker === undefined) return readLocaleProfile();
  if (typeof marker === "string") {
    const [languages, prefix] = marker.split(":");
    const profile = readLocaleProfile(languages, prefix);
    if (marker === profileKey(profile)) return profile;
  }
  throw new Error("Invalid storefront profile on the verified deployment");
}
