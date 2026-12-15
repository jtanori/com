# ADR-046: Localized API errors keyed by stable machine codes

- **Status:** Proposed — implemented and CI-verified; owner acceptance pending
- **Date:** 2026-12-13
- **Issue:** #309 (API-I18N, parent #299; audit §§17, 19, 21 at `4f15342`)
- **Related:** ADR-015 (API contracts and validation), ADR-017 (internationalization), ADR-031 (headless API and spec contract), ADR-030 (documentation sync), #307 (API-INPUT), #308 (API-IMPORT)

## Context

The audit for #309 found 143 English expressions in the `/api/v1` surface (105 distinct
literals and templates): 116 in v1 routes, 16 in shared helpers, 9 in operations, 2 in
middleware, plus 13 forwarded provider/exception errors, 19 explicit Zod messages and 94
import-diagnostic construction sites.

Three problems followed from that shape:

1. **Language was not selectable.** Every sentence was English regardless of the caller, so
   `es-MX` clients had no contract to rely on, and the OpenAPI document could not describe a
   localized field honestly.
2. **Text was the contract.** Several route tests asserted English phrases (`/only update
confirmed bookings/i`), and no client could branch on a stable reason without string
   matching. Some branches forwarded `error.message` — exception prose, and in the worst case
   SQL, provider payloads or submitted values.
3. **The consent boundary was easy to cross.** Reading a locale could mean re-reading a body or
   doing extra work before `requireCheckoutConsent`, which would have weakened #295/ISS-127.

## Decision

1. **Negotiate a message locale, never a page locale.** `resolveMessageLocale` reads, in order,
   `?locale=`, the `NEXT_LOCALE` cookie, `Accept-Language`, then the store default
   (`src/i18n/locales.ts`). The explicit parameter is validated exactly (`es-MX` and `es-mx` are
   accepted; `es` is not, because a caller that writes the parameter is asking for one catalog)
   and an unsupported or malformed value is **ignored**, never a `400`. Header negotiation is
   forgiving: exact match, then primary subtag (`es`, `es-419` → `es-MX`), with `q=0` excluded.
   Resolution reads only the URL and headers, so it cannot re-read a body or reorder work before
   consent checks.
2. **The shipped catalogs are not narrowed by the page profile.** `src/i18n/profile.ts` owns the
   build-time page profile (see [ADR-017](ADR-017-internationalization.md)). The explicit
   public locale list takes precedence over legacy `LOCALES`. `DEFAULT_LOCALE` must be
   enabled to select the fallback. API messages ship in both languages. A single-language storefront still answers `?locale=es-MX` for a Spanish
   client; page availability must not decide which legal bundle a client may submit either.
3. **`{ error: { code, message, details? } }` is the only error envelope.** `code` is the
   contract; `status` comes from the code table (`src/modules/api/error-codes.ts`); `message` is
   always rendered from `ApiErrors` in the request locale, with fallback to the requested →
   default catalog → neutral sentence. `internalMessage` on `ApiError` is diagnostic and never
   sent. Unknown codes keep their own machine code and get neutral text, never exception prose.
4. **Validation details are structured, not prose.** Zod failures become
   `details:{ issues:[{path,code}], fields:[...] }`. No message, no reflected input, so a
   submitted address or token cannot appear in a response.
5. **Import diagnostics are codes plus allowlisted params.** The parser, classifier and commit
   path produce `{row, field, code, params}` from `src/modules/catalog/import/diagnostics.ts`;
   `localizeImportIssues` renders `ApiImport` once, at the request boundary, after all validation
   and consent reads. Row/field/params, `previewToken` and `planHash` are untouched. Unknown codes
   degrade to `ApiImport.unknown`.
6. **Interpolation is allowlisted.** `interpolateMessage` only substitutes values the template
   declares, so an accidental `{email}` or `{token}` in a details object cannot leak into text.
7. **`GET /api/v1/errors` publishes the contract.** Every code with its canonical status and its
   message per locale; `?code=` narrows, `?format=flat` returns `{ locale: { code: message } }`.
   Cached 300 s with `Vary: Accept-Language`. Clients and docs stop scraping prose.
8. **Vary includes the language.** Shared CORS/response helpers emit
   `Vary: Origin, Accept-Language`, preserving the existing `Origin` semantics (AC-04).
9. **Fixed-language protocol exceptions stay fixed-language and are documented** (below).
10. **Nothing about money, consent, or retries moves.** Provider codes, signed inputs, checkout
    snapshots, return destinations and retry values are unchanged by a locale.

## Fixed-language protocol exceptions

These responses deliberately do not localize. Each is a documented exception, not a gap:

| Surface                                                     | Shape / text                              | Rationale                                                                                                                                  |
| ----------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| Webhook and job results (`/api/v1/webhooks/*`, job runners) | `{ error: string }`                       | Consumed by providers and schedulers, not humans; the receiver contract is `2xx`/`4xx` plus its own retry logic.                           |
| Maintenance mode in `src/middleware.ts`                     | `503` + `MAINTENANCE_HTML`                | Rendered before any request context (including catalog access) exists; the page is a static operator-controlled notice.                    |
| `cors_origin_denied` in `src/middleware.ts`                 | `403` + `{ error: "cors_origin_denied" }` | Machine-to-machine refusal that must not depend on `Accept-Language`; the code is the message.                                             |
| `GET /spec`, `GET /spec/agent`                              | OpenAPI JSON / Markdown                   | Build artifacts for tooling; their prose is English documentation, and examples reference `/api/v1/errors` instead of embedding sentences. |
| Provider payloads (Stripe/Conekta errors)                   | provider objects                          | Never translated, never forwarded: the API substitutes `payment_provider_error` / `payment_failed`.                                        |
| `GET /api/health`, `GET /api/ready`                         | status probes                             | Machine-readable by design; no human text.                                                                                                 |

## Consequences

- Route tests assert codes and structured `details.reason` values (for example booking denials
  carry `cancel_window`, `collaborator_status`, `transition_forbidden`), so a wording change no
  longer breaks a contract test and an English phrase can no longer become an accidental API.
- Adding a code requires a catalog entry in **both** languages; `tests/unit/api-error-contract.test.ts`
  fails the build when a v1 route names a code the catalogs do not define, when the status table
  and the catalog diverge, or when an import diagnostic has no entry.
- The error surface is now enumerable (`/api/v1/errors`), which the OpenAPI document points at.
- Localization happens after consent and validation work, so #295 booking recovery guidance and
  the checkout consent ordering are preserved.
- Docs must ship with the code (ADR-030): `docs/guides/HEADLESS-API.md` and the spec describe the
  envelope, the precedence order and the exceptions above.
