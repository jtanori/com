# SEO Plans — index and review status

**Created:** 2026-12-11 · **Branch:** `arena/fa72d569-com` (from `main` @ `50ea5f1`)
**Source register:** [`../SEO-ISSUE-REGISTER.md`](../SEO-ISSUE-REGISTER.md)
**Epic:** EPIC-015 — First-class SEO authoring ([`../EPICS.md`](../EPICS.md))
**Method:** each plan is a self-contained, step-by-step evaluation of one
issue against its goal, following the template in [`_TEMPLATE.md`](./_TEMPLATE.md).

> **Status of this index.** Every plan below has been written and then reviewed
> against the audit (§7 of each plan). The **review findings** from that pass are
> consolidated in [`./REVIEW.md`](./REVIEW.md); the per-plan "Review outcome"
> line states what that pass changed.

## Plans

| Plan                                                        | Issue                                              | Severity          | Release | Review outcome  |
| ----------------------------------------------------------- | -------------------------------------------------- | ----------------- | ------- | --------------- |
| [`ISS-219`](./ISS-219-pdp-not-found-status.md)              | PDP soft-404 → real 404                            | H                 | R1      | 2 fixes applied |
| [`ISS-220`](./ISS-220-page-metadata-completion.md)          | Legal/auth/cart metadata                           | M                 | R1      | 2 fixes applied |
| [`ISS-230`](./ISS-230-status-guard.md)                      | Status-code sweep guard                            | M                 | R1      | 2 fixes applied |
| [`ISS-233`](./ISS-233-single-pdp-read.md)                   | One product read per PDP                           | M                 | R2      | 1 fix applied   |
| [`ISS-221`](./ISS-221-product-seo-authoring.md)             | Product SEO fields + resolver + tab                | M                 | R2      | 3 fixes applied |
| [`ISS-229`](./ISS-229-slug-redirects.md)                    | Slug-history 308 redirects                         | M                 | R2      | 2 fixes applied |
| [`ISS-223`](./ISS-223-seo-settings-templates.md)            | `seo.*` settings + templates                       | M                 | R2      | 2 fixes applied |
| [`ISS-224`](./ISS-224-sale-structured-data.md)              | Sale price structured data                         | M                 | R3      | 2 fixes applied |
| [`ISS-226`](./ISS-226-institutional-and-conditional-seo.md) | Institutional SEO + conditional rules              | M                 | R3      | 3 fixes applied |
| [`ISS-228`](./ISS-228-image-designation.md)                 | Image designation (`og`/`seo`)                     | M                 | R3      | 1 fix applied   |
| [`ISS-225`](./ISS-225-default-og-image.md)                  | Default OG image + icons                           | M                 | R3      | 1 fix applied   |
| [`ISS-222`](./ISS-222-organization-schema.md)               | Organization/WebSite JSON-LD                       | M                 | R4      | 1 fix applied   |
| [`ISS-231`](./ISS-231-category-landing-pages.md)            | Category landing pages                             | M                 | R4      | 3 fixes applied |
| [`ISS-232`](./ISS-232-title-h1-consistency.md)              | Title ↔ `<h1>` test                                | L                 | R4      | 1 fix applied   |
| [`ISS-227`](./ISS-227-crawler-control.md)                   | robots/`spec`/alternateLocale                      | L                 | R4      | 1 fix applied   |
| [`ISS-234`](./ISS-234-legal-doc-metadata.md)                | Legal document metadata                            | L                 | R4      | 2 fixes applied |
| [`ISS-235`](./ISS-235-catalog-product-model-expansion.md)   | Catalog model expansion (featured, brand, GTIN, …) | — (investigation) | R5      | 2 fixes applied |
| [`ISS-236`](./ISS-236-deferred-seo-surfaces.md)             | Far-future: deferred SEO surfaces                  | — (backlog)       | —       | 1 fix applied   |

**18 issues** = 16 in the register (`ISS-219`…`ISS-234`) + `ISS-235` (catalog
model expansion — an **investigation**, because `isFeatured` is blocked on data
that does not exist) + `ISS-236` (the far-future parking lot for surfaces that
were deliberately excluded). `ISS-219`…`ISS-236` is the full planned range.

## What the review pass changed (summary)

The adversarial pass is not ceremony — it changed real decisions. The full list
is in [`./REVIEW.md`](./REVIEW.md); the highest-impact corrections were:

1. **`catalog:manage`, not `products:write`.** The register invented a
   capability that does not exist. `src/modules/auth/permissions.ts` has
   `catalog:manage`; every plan now uses it.
2. **ISS-220 must not re-source legal copy.** `legal_documents` already stores
   `title`/`summary` per locale in the DB. The plan originally proposed new
   i18n keys — that would have created a second source of truth for legal
   wording. It now reads the bundle.
3. **ISS-231 must reuse the catalog loader, not fork it.** The plan originally
   proposed a new query module; the catalog page already owns
   `loadCatalogData` with pagination and filters. Forking it would have created
   two divergent browse implementations.
4. **ISS-230's sweep cannot run in R1 as originally scoped.** It asserts every
   sitemap URL is 2xx/3xx, but six legal pages are `200` with a default title
   until ISS-220 lands — so the sweep would fail on its own precondition. The
   assertion set was split.
5. **`isFeatured` does not belong in ISS-236.** It is blocked on a _merchandising
   model_, not deferred by choice — it moved to ISS-235, where the columns are
   actually added.
