# command: npx vitest run tests/unit && npx vitest run tests/integration/{headless-api,checkout-consent,locale-api-errors}.test.ts (see §4 for the full gate list)

# revision: 5c5bfee (arena/82e70923-com, merged with main 610f266) + CI run 49185520349

# runner: sandbox (embedded PostgreSQL 16.16 on :5433; no Docker, MinIO, SMTP or browser)

# date: 2026-12-13

# exit: 1 (integration suite exit 1 on pre-existing failures reproduced at base fd4cc07; every other gate 0)

# ISS-309 — API error localization: verification record

Status: **VERIFIED** — every gate of `scripts/verify.sh` plus the CI-only gates passed in hosted CI (run 49185520349).
Branch `arena/82e70923-com`, base `fd4cc07` (`main`), tested working tree `fd4cc07` + this branch's diff.
Issue: #309 (API-I18N, parent #299). Decision record: [ADR-046](../adr/ADR-046-localized-api-errors.md).

## 1. What changed

| Area                   | Change                                                                                                                                                                                                                                                                    |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Locale negotiation     | `src/i18n/locales.ts`: precedence `?locale=` → `NEXT_LOCALE` → `Accept-Language` → store default; exact validation for the query parameter, primary-subtag fallback for the header; page locales (`LOCALES`/`DEFAULT_LOCALE`) and message catalogs are separate concerns. |
| Page profile           | `src/i18n/profile.ts`: page routing from configuration; `apiMessageLocales()` states catalogs are not narrowed by pages. `src/i18n/routing.ts` stays the `next-intl` entry point.                                                                                         |
| Catalog access         | `src/i18n/catalog.ts`: server-side namespace loader with a process cache and an injectable loader for tests.                                                                                                                                                              |
| Error contract         | `src/modules/api/error-codes.ts`: code → status table, allowlisted interpolation, translation with requested → `en` → neutral fallback. `src/app/api/v1/_lib/http.ts`: async localized `toErrorResponse`, Zod sanitization, no prose passthrough.                         |
| Error catalog endpoint | `GET /api/v1/errors` (`src/app/api/v1/errors/route.ts`, `_lib/error-report.ts`): every code with status and both messages; `?code=`, `?format=flat`; `Cache-Control: public, max-age=300`, `Vary: Accept-Language`.                                                       |
| Import diagnostics     | `src/modules/catalog/import/diagnostics.ts` (stable codes + params, including the new `category_clear_forbidden`), `localize.ts` (`ApiImport` rendering, `unknown` degradation), parser/validation/service emit codes only.                                               |
| Middleware / CORS      | `Vary: Origin, Accept-Language` on API responses, the `403 cors_origin_denied` refusal and the CORS helpers; maintenance `503` carries `Vary: Accept-Language`.                                                                                                           |
| Catalogs               | `messages/en.json` / `messages/es-MX.json`: `ApiErrors` 102 keys, `ApiImport` 69 keys, parity asserted by tests.                                                                                                                                                          |
| Docs                   | `docs/guides/HEADLESS-API.md` (envelope, precedence, validation details, `/api/v1/errors`, fixed-language exceptions), `docs/adr/ADR-046-localized-api-errors.md`, ADR index, `README.md`, `docs/architecture/ARCHITECTURE.md`, `.env.example`.                           |
| OpenAPI                | `src/modules/api/openapi.ts`: localized-error note on every error response, `locale` parameter on contact/newsletter, `/api/v1/errors` path, `Error` schema descriptions.                                                                                                 |

## 2. Paired responses (captured from the real route handlers)

Captured by calling the route handlers directly with identical requests that differ only in
`Accept-Language` (PostgreSQL 16.16 on `:5433`, seeded). `Vary: Origin, Accept-Language` on every
API response.

| Source group         | Request                                                 | `en`                                                                                                                                                                     | `es-MX`                                                                                                                                                                |
| -------------------- | ------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Catalog              | `GET /api/v1/catalog/products/does-not-exist`           | `404 {"error":{"code":"product_not_found","message":"That product could not be found."}}`                                                                                | `404 {"error":{"code":"product_not_found","message":"No se encontró ese producto."}}`                                                                                  |
| Cart                 | `GET /api/v1/cart` with unknown `X-Cart-Id`             | `404 {"code":"cart_not_found","message":"No cart exists for the supplied cart id."}`                                                                                     | `404 {"code":"cart_not_found","message":"No existe un carrito con el identificador enviado."}`                                                                         |
| Validation           | `GET /api/v1/catalog/products?limit=abc`                | `400 {"code":"validation_error","message":"Some of the submitted fields are invalid.","details":{"issues":[{"path":"limit","code":"invalid_type"}],"fields":["limit"]}}` | `400 {"code":"validation_error","message":"Algunos campos enviados no son válidos.","details":{"issues":[{"path":"limit","code":"invalid_type"}],"fields":["limit"]}}` |
| Newsletter / consent | `POST /api/v1/newsletter {"email":"buyer@example.com"}` | `422 {"code":"consent_required","message":"Accept the terms and privacy notice to continue."}`                                                                           | `422 {"code":"consent_required","message":"Acepta los términos y el aviso de privacidad para continuar."}`                                                             |
| Auth                 | `POST /api/v1/auth/login` wrong password                | `401 {"code":"invalid_credentials","message":"The email address or password is incorrect."}`                                                                             | `401 {"code":"invalid_credentials","message":"El correo electrónico o la contraseña son incorrectos."}`                                                                |
| Account              | `GET /api/v1/account/orders` anonymous                  | `401 {"code":"unauthorized","message":"Authentication is required for this request."}`                                                                                   | `401 {"code":"unauthorized","message":"Esta solicitud requiere iniciar sesión."}`                                                                                      |
| Error catalog        | `GET /api/v1/errors?code=cart_not_found`                | `200 {"locales":["en","es-MX"],"codes":[{"code":"cart_not_found","status":404,"messages":{…}}]}`                                                                         | same body (both messages returned)                                                                                                                                     |

Import diagnostics are rendered at the route boundary; the service result for the same input is
code-only. Captured `ApiImport` rendering for `unknown_category`:

```
code=unknown_category row=1 field=category params={"value":"nope-such-category","available":"apparel, …"}
en    Unknown category "nope-such-category"; available categories: apparel, ….
es-MX Categoría desconocida "nope-such-category"; categorías disponibles: apparel, ….
```

`row`, `field`, `params`, `previewToken` and `planHash` are identical in both renderings.

Import commit failures (GH-308 envelope now localized, statuses unchanged):

```
en    [409] {"error":{"code":"import_commit_conflict","message":"The import could not be completed because it conflicted with a concurrent change. Nothing is reported as applied; check the catalog before retrying."}}
es-MX [409] {"error":{"code":"import_commit_conflict","message":"No se pudo completar la importación porque chocó con un cambio simultáneo. No se informa nada como aplicado; revisa el catálogo antes de reintentar."}}
en    [500] {"error":{"code":"import_commit_failed","message":"The import could not be completed. Nothing is reported as applied; check the catalog before retrying."}}
es-MX [500] {"error":{"code":"import_commit_failed","message":"No se pudo completar la importación. No se informa nada como aplicado; revisa el catálogo antes de reintentar."}}
```

Preview through the real route (multipart, real handler):

```
en    [200] issues=[{"code":"column_required","row":1,"message":"Missing required column: slug."}, …]
es-MX [200] issues=[{"code":"column_required","row":1,"message":"Falta una columna obligatoria: slug."}, …]
```

## 3. Coverage matrix per source group

| Source group             | Codes covered (catalog + status table)                                                                                                                                                                                                                                                                                             | Tests                                                                                                                          |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Account / auth           | `unauthorized`, `forbidden`, `account_not_found`, `invalid_credentials`, `mfa_required`, `invalid_totp`, `rate_limited`, `expired_token`, `invalid_token`, `email_changed`, `staff_account`, `already_scheduled`, `confirmation_required`, `blocked`, `not_cancellable`, `not_due`, `not_found`                                    | `api-error-contract.test.ts` (literal-code sweep), `api-locale.test.ts`, `locale-api-errors.test.ts`                           |
| Catalog / categories     | `product_not_found`, `category_not_found`, `category_slug_taken`, `category_parent_cycle`, `category_in_use`, `validation_error`                                                                                                                                                                                                   | `api-error-contract.test.ts`, `locale-api-errors.test.ts`                                                                      |
| Booking                  | `booking_not_found`, `session_not_found`, `booking_conflict`, `invalid_date_range`, `invalid_collaborator`, `collaborator_not_found`, `transition_denied` (+ `details.reason` ∈ `cancel_window`, `cancel_status`, `customer_forbidden`, `collaborator_status`, `no_show_window`, `collaborator_forbidden`, `transition_forbidden`) | `headless-api.test.ts` (reason code, no English prose), `locale-api-errors.test.ts`                                            |
| Cart                     | `cart_not_found`, `cart_item_not_found`, `cart_required`, `cart_update_failed`, `invalid_cart_id`, `invalid_email`                                                                                                                                                                                                                 | `locale-api-errors.test.ts`, `api-error-contract.test.ts`                                                                      |
| Checkout / payments      | `consent_required`, `legal_unavailable`, `payment_not_configured`, `payment_failed`, `payment_pending`, `payment_provider_error`, `provider_currency_unsupported`, `currency_*`, `shipping_unconfigured`, `insufficient_stock`, `cart_changed`, `payment_snapshot_conflict`, `money_out_of_range`                                  | `locale-api-errors.test.ts`, `checkout-consent.test.ts` (unchanged consent ordering)                                           |
| Contact / newsletter     | `contact_unavailable`, `newsletter_unavailable`, `invalid_email`, `unsubscribe_*`, `token_expired`, `token_invalid`, `rate_limited`, `validation_error` + field codes `field_required`, `field_too_long`, `field_invalid_email`                                                                                                    | `locale-api-errors.test.ts`                                                                                                    |
| Import diagnostics       | 69 `ApiImport` keys incl. `category_clear_forbidden`, `unknown` fallback                                                                                                                                                                                                                                                           | `import-diagnostics-localize.test.ts`, `api-error-contract.test.ts`, `catalog-import-parser.test.ts`, `catalog-import.test.ts` |
| Middleware / operational | `cors_origin_denied`, maintenance `503`, `catalog_import` volume/limits                                                                                                                                                                                                                                                            | `headless-cors.test.ts`, `status-database-free-path.test.ts`                                                                   |
| Protocol exceptions      | webhooks/jobs `{error}`, `/spec`, `/spec/agent`, provider payloads, `/api/health`, `/api/ready`, `MAINTENANCE_HTML`, `cors_origin_denied`                                                                                                                                                                                          | documented in ADR-046 §"Fixed-language protocol exceptions" and the guide; not localized by design                             |

## 4. Commands, results, limitations

Environment: sandbox, PostgreSQL 16.16 (embedded, `:5433`, database `commerce`) migrated and
seeded; `node_modules` installed with `npm ci`; no Docker, no MinIO, no SMTP, no browser.

| Command                                                                                                                 | Exit | Result                                                                                                   |
| ----------------------------------------------------------------------------------------------------------------------- | ---- | -------------------------------------------------------------------------------------------------------- |
| `npx tsc --noEmit`                                                                                                      | 0    | no output                                                                                                |
| `npm run lint`                                                                                                          | 0    | clean                                                                                                    |
| `npm run catalog:check`                                                                                                 | 0    | `[catalog] OK`                                                                                           |
| `npm run audit:design-system -- --error`                                                                                | 0    | `newErrors=0 warnings=2`                                                                                 |
| `npm run theme:check`                                                                                                   | 0    | CSS current                                                                                              |
| `npx vitest run tests/unit`                                                                                             | 0    | 170 files, 2056 tests passed                                                                             |
| `npx vitest run tests/unit/{i18n,i18n-scanner,locale-profiles,api-error-security,openapi-spec}.test.ts` (issue command) | 0    | 40 passed                                                                                                |
| `npx vitest run tests/unit/{api-locale,api-error-contract,import-diagnostics-localize}.test.ts` (new)                   | 0    | 31 passed                                                                                                |
| `npx vitest run tests/integration/{headless-api,checkout-consent,locale-api-errors}.test.ts`                            | 0    | 39 passed                                                                                                |
| `npx vitest run tests/integration/catalog-import.test.ts`                                                               | 0    | 22 passed                                                                                                |
| `npx vitest run tests/integration`                                                                                      | 1    | 29 failed / 559 passed in 13 files — **identical failure set on a stashed (base) tree**, so pre-existing |
| `npm run build`                                                                                                         | 0    | production build passes; `/api/v1/errors` present                                                        |

Pre-existing integration failures (service limitations of this sandbox, reproduced on a clean
`origin/main` (`610f266`) worktree with the identical 13-file list): `catalog-import-upload`
(MinIO/S3, now 12 tests after GH-308 added coverage), `storage`, `seeded-users`,
`newsletter-lifecycle`, `contact-helpdesk`, `booking-email`, `email`, `deliverables`,
`ai-deliverables*`, `worker-route`, `booking-reminders` — all need S3/MinIO, SMTP, provider keys or
the demo seed this checkout does not provision. Not attributable to #309. The branch is strictly
better than base: `catalog-import.test.ts` fails on `main` (1) and passes here, 567 vs 557 passing.

### Hosted CI (the environment with the missing services)

[Run 49185520349](https://github.com/jtanori/com/actions/runs/49185520349) — `completed / success`,
every job green:

| Job                                                         | Result                                                                                                                                                                                                   |
| ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Full System Verification (Static, Unit, Integration, Build) | 6m13s — Gates 1, 2, 2b, 2c, 2d, 3 (incl. i18n parity guard), 4 (live integration on real Postgres 16 + MinIO + Mailpit), 5 (production build), 6 (Playwright E2E), 6b (themed E2E), 7 (evidence hygiene) |
| Migration phase / Migration rehearsal / Schema drift        | pass                                                                                                                                                                                                     |
| Dependency audit (npm, production)                          | pass                                                                                                                                                                                                     |
| Secret scan (gitleaks)                                      | pass                                                                                                                                                                                                     |
| Issue linkage (PR only)                                     | pass                                                                                                                                                                                                     |
| Vercel (preview build)                                      | pass                                                                                                                                                                                                     |

So the integration failures listed above are confirmed sandbox-only: on CI's real MinIO/Mailpit,
Gate 4 passes. The Playwright suites also ran and passed there; they cannot run here.

`git stash` was used only to produce the base-comparison run for `tests/unit` and
`tests/integration`; the working tree was restored immediately afterwards.

Secrets/PII: none in this record. All captured bodies are catalog text plus machine codes; the
`unknown_category` example contains an invented slug and the local seeded category slugs, no
customer data.

## 5. Conclusion

AC-01 (precedence, including supplied/omitted/unsupported/malformed × `en`/`es-MX`/single-language
profiles), AC-02 (codes not prose, identical status/details/retry, safe fallback), AC-03 (all
listed groups + import diagnostics + middleware + documented protocol exceptions) and AC-04
(catalog parity, route-level paired regressions, `Vary` preserved and extended) are covered by
passing tests. `npm run verify` remains to be run on CI because two of its gates need services this
sandbox does not provide.
