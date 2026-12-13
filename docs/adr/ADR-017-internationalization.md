# ADR-017: Internationalization (i18n)
- **Status:** Accepted
- **Context:** Storefront must be multilingual with localized routing, dates, and number formats from day one.
- **Decision:** `next-intl` with JSON catalogs per locale (`en`, `es-MX`). Currency format is explicit and decoupled from locale.
- **Consequences:** Locale routing (`/[locale]/...`) is handled via middleware; missing translation keys are detected during build.

## Implementation note — #275

`[locale]` remains the internal route. The [public page profile](../../README.md#storefront-language-and-page-urls)
can enable one catalog and omit its public prefix without changing the default
bilingual site. These are build-time configuration variables (ADR-035), not
an additional locale resolver or a currency policy. Both catalogs and legal
evaluations remain required. The [approved smoke decision](../operations/DEPLOYMENT.md#storefront-language-rollout-275)
changes the URL probes for a single-language deployment, not legal readiness.
Bare mode normalizes the legacy page prefix and slash in the same middleware
redirect to preserve the raw query. The liveness header identifies the profile
compiled into a build independently of release metadata; it is not a runtime
selector or a substitute for probing the actual legal and login pages.
