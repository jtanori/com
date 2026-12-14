# Domain: Catalog, Pricing Representation & Inventory

Sources: `modules/catalog/*`, `modules/inventory/*`, `modules/pricing/*`, table definitions in
`src/infrastructure/db/schema.ts`.

## Tables

- `categories`, `products`, `product_variants`, `product_images`, `inventory_levels`
- `product_options`, `product_option_values` (ISS-115, purchase-time customizations)
- Money is integer minor units (`price_in_cents`); no floating point.
- `products.product_type` distinguishes `physical`, `digital`, `booking`.
- Inventory lives in `inventory_levels(variant_id pk, total_stock, reserved_stock, available_stock)`.
- Sale pricing (ISS-113): `product_variants.compare_at_price_in_cents` is **display-only** — checkout,
  the pricing engine, and payment providers always charge `price_in_cents`; it never feeds money
  movement. `weight_grams` / `dimensions_json` (nullable) are reserved for future carrier
  integrations and are not used by any pricing or inventory math.
- Cross-reference (ISS-114): `newsletter_subscribers` (marketing/lead-capture table,
  `modules/marketing/*`, `actions/newsletter.ts`) is a sibling read-model — it is not catalog
  data, but the runtime sitemap enumerates **non-archived** `products` (`is_archived = false`),
  the same filter the catalog grid uses. Subscriber emails are normalized to lowercase and
  deduped by a `lower(email)` unique index; the address is never logged. See
  `docs/specs/PAGES_SPEC.md` §6.4 for the capture contract.

## Variant denomination

`catalogService` and import validation use the store profile, not the shopper locale.
Preview reads the configured currency; commit locks it. `isVariantCurrencyWriteAllowed`
requires the store currency for new and active prices. A legacy variant in another
supported currency may stay only as inactive with the same base price and currency.
Product edits normalize variant UUIDs to lowercase before matching the locked rows;
changing UUID case must not turn a stored variant into a new price. See
`tests/integration/catalog.test.ts` and `tests/integration/catalog-import.test.ts`.

## Titles and storefront eligibility

- `CreateProductSchema` and `UpdateProductSchema` share one title rule: trim the ends,
  then require 1–255 characters. Do not collapse internal whitespace or transliterate.
  Validation precedes the service writes. Preview and commit must both reject invalid
  import rows; a valid sibling row cannot commit on its own.
- `loadFeaturedProducts` excludes archived products and titles blank under JavaScript
  `trim()` **before** ordering and limiting. PostgreSQL `btrim` receives the explicit
  character set, including tabs, newlines, NBSP and BOM. Neither this filter nor an
  empty featured strip changes publication, unfiltered browse results or the sitemap.
- `loadStorefrontCategories` uses `EXISTS` across the catalog, not just the newest eight.
  A category must be active, have a nonblank name and a nonempty slug that round-trips
  through the filter, and contain at least one non-archived product with a nonblank
  title. This is a navigation rule, not a stock or purchase guarantee. The filter list
  uses the full result. The landing screen receives the first 12 by sort order, canonical
  name, then ID. The default tiles and footer each show up to two. Labels use the
  active locale; translation does not change the order or destination. When a shopper follows
  `?category=…`, `filterConditions` requires the same nonblank product title before
  counting and paging. A page of blank legacy rows cannot displace the named result.
  Inactive and missing categories do not match. Without a category filter, legacy
  untitled products and products with an inactive category remain visible if not
  archived. Public API list and detail also omit inactive category data. The write
  and migration rules below prevent new unassigned products.
- `displayVariantOrder` in `modules/catalog/browse.ts` is shared by catalog, featured
  products and product detail: active first, then creation time and UUID ascending.
  `displayVariantId` may identify a retired row. Keep its price, currency and inventory
  together for display, but never use raw stock alone as eligibility. No active variant
  means no positive stock badge, `inStock=1` result, booking picker or structured offer.
  The product stays browsable. This read rule does not validate cart or checkout writes.

Regression paths: `tests/integration/catalog-titles.test.ts`,
`tests/integration/catalog-storefront.test.ts`, `tests/e2e/iss-202-forms.spec.ts` and
`tests/e2e/catalog-promotions.spec.ts` (default, slot and screen packs).

## Categories (CAT-AC-01…09)

Every product has exactly **one** category (`products.category_id`, `NOT NULL` after migration
`0024`; `ON DELETE restrict`). This satisfies “at least one category” without a many-to-many
join; a join table can be added later without changing the product surface.

- **Admin CRUD** lives at `/admin/categories` (list/search, create, edit, deactivate) and
  `/api/v1/admin/categories`; all reads and writes require `catalog:manage`. Deactivation is the
  delete, but a category referenced by any product cannot be deactivated: the service and API
  return `category_in_use` (HTTP 409) until those products are reassigned. Every referenced
  category is therefore active, and new products cannot select an inactive one. The list’s
  product count includes archived products so it explains the guard.
- **Product edit recovery:** if legacy or out-of-band data leaves a product pointing at an
  inactive category, the edit form still shows that category (marked inactive) so it can be
  reassigned. Saving the inactive value unchanged is rejected with `invalid_category`; choosing
  an active category succeeds. When categories exist but none are active, the create/edit/import
  routes say “activate a category” and link to the inactive filter instead of claiming none exist.
- **Localization:** `categories.name` is the canonical (en) name and
  `categories.translations` is a JSONB map of overrides, currently `{ "es-MX": { name?, description? } }`.
  Storefront/catalog labels use the active locale with a canonical fallback; the admin form edits
  both. `en` is not duplicated in `translations`.
- **Token search:** `categories.search_tokens text[]` (GIN indexed) holds normalized,
  accent-folded tokens from the canonical name, slug, description, and every translation. The
  service recomputes it on every write; migration `0023` backfills legacy rows, accent-folded and
  including translations. Admin category search requires every query token to prefix-match a
  stored token. The GIN index supports exact array containment; the prefix query itself scans,
  which is acceptable at category scale.
- **Import resolution:** product import accepts `category`, `categorySlug`, `categoryName`, and
  `category_name`. Values resolve in this order: exact slug/name (any locale, case/accent/space
  insensitive) → slugified name → unique token containment against name/slug/localized names only.
  Descriptions feed admin search, never matching, so prose cannot silently pull products into a
  category. Ambiguous values name the candidates; unknown values name the available category slugs;
  a value that matches an inactive category reports `inactive_category` (not “unknown”). Nothing
  is auto-created. Rows with no category value use the wizard’s explicit default category; updates
  otherwise preserve the stored category only when it is active. A present-but-empty category is
  an explicit clear request, which is rejected (`category_required`) rather than silently
  preserving the old value; omitting the field is what preserves it. The wizard offers a per-value
  mapping select for unresolved values, and any category-selection change requires a fresh preview
  before the import button re-enables. The default and mappings reset on a new file and after a
  successful commit.
- **Empty state:** zero categories shows “create a category”; categories that all exist but are
  inactive show “activate a category”. Product create, edit, and import share the distinction.
- **Legacy data:** migration `0024` creates/uses an `uncategorized` category only when null
  products exist, keeps it active, assigns legacy rows, reactivates any category still referenced
  by a product, then sets `NOT NULL`. New products must choose a category explicitly; the
  empty-state gate never silently defaults them. Both seeders resolve the demo category by slug so
  either run order is safe.
- **Create/update contract:** `CreateProductSchema` and `UpdateProductSchema` require a category
  UUID. The admin API rejects missing, null or malformed values with `validation_error` (HTTP 400)
  and nonexistent or inactive categories with `invalid_category` (HTTP 422). The admin form has no
  “No category” option.

## JSON boundaries (authoritative 5-way distinction)

| Field / table                                         | Scope                        | Purpose                                                               | Examples                                        |
| ----------------------------------------------------- | ---------------------------- | --------------------------------------------------------------------- | ----------------------------------------------- |
| `products.metadata` (existing)                        | Internal / system            | Operational or integration data; never rendered as storefront filters | `{"erpId": "...", "taxCategory": "..."}`        |
| `products.attributes` (ISS-113)                       | Public product specs         | Customer-facing, filterable specifications                            | `{"material": "Merino Wool", "fit": "Regular"}` |
| `product_variants.options` (existing)                 | SKU-defining axes            | Variant dimensions that map to a SKU and inventory row                | `{"size": "M", "color": "Black"}`               |
| `product_options` + `product_option_values` (ISS-115) | Purchase-time customizations | Per-item personalization/add-ons, no separate inventory SKU           | "Engraving Text", "Gift Wrap (+$5.00)"          |
| `categories.translations` (CAT-AC-02)                 | Localized category copy      | Per-locale name/description overrides; canonical `name` is en         | `{"es-MX": {"name": "Ropa"}}`                   |

ISS-115 semantics (implemented):

- Option `type` is `select` (≥1 value, pick one), `checkbox` (exactly one value — the add-on
  label + delta), or `text` (no values; free text per line item, ≤200 chars after trim).
  Rules are enforced by `CreateProductSchema`.
- `cart_items.selected_options` stores option-id → `{ valueId } | { text }` references only.
  Compare validated UUIDs in lowercase; reject duplicate case aliases for one option.
  Trim text without folding its case. Non-booking adds combine only the same variant
  and normalized selections, independent of key order. Different customizations and
  separate holds are distinct lines (no uniqueness on `(cart_id, variant_id)`).
- **Money rule:** price deltas are computed server-side from `product_option_values` only —
  never from client input. Cart line totals and checkout totals use the effective unit price
  (base + per-unit deltas); `order_items.unit_price_in_cents` stores that effective price, so
  `unit * quantity === total` holds on every line.
- Checkout freezes the resolved selections into `order_items.options_snapshot` (ordered array —
  deliberate deviation from the original `default '{}'` sketch, which cannot express ordering):
  `{ optionId, optionName, valueType, valueId?, valueLabel?, text?, priceDeltaInCents }`.
  Older snapshots need not contain a value ID.
- Reads are defensive: a stored selection whose option/value no longer exists is skipped
  (writes are gated by validation, so this only happens after merchant deletions).

## Product image storage contract (ISS-218)

`product_images.url` is a historical column name with two permitted meanings:

- **Uploaded images:** a private object key (`products/<productId>/<ts>-<uuid>-<slug>.<ext>`). Readers
  resolve a stable public path, `/api/v1/products/{productId}/images/{imageId}`, which streams the
  object with a derived content type and a cache header. The bucket key is never returned to the
  storefront, Open Graph metadata, JSON-LD, or admin API.
- **Legacy create-form images:** an absolute `http(s)` URL. It is passed through unchanged; the public
  image route redirects to it if requested directly.

Uploads require `catalog:manage`, re-check the declared MIME against magic numbers, enforce the 5 MiB
file limit and the 10-image per-product cap, and read the request body through a bounded stream before
parsing multipart. The cap check and insert share a transaction-scoped advisory lock with detach,
product replacement and import (`modules/catalog/gallery.ts`). The lock hashes the validated,
lowercase product UUID, **before** product row locks. Import locks existing IDs in sorted order
before reclassifying the preview. Recheck the original UUID/slug pairs under row locks; if an
owner changed during the wait, return `preview_stale` rather than switching to an unlocked gallery.
Creation gets a new database-generated UUID in its own transaction.

New private keys and public paths use lowercase UUIDs. For a public read or an admin detach, the
row must match both product and image IDs. For a private reference, the `products/` scope and UUID
segment must also match and the remainder must be a single object name. A mismatch returns 404
without touching the object or changing the row. **Never lowercase a persisted key**: a legacy
mixed-case owner UUID and `CoverPhoto.PNG` must reach storage exactly as written. Archived products
are not public. A legacy HTTP(S) row redirects on public read and detaches without any storage call.

Create, replacement and import treat each supplied `sortOrder` as an ordering
hint (default 0). Sort ascending, preserve input order on ties and assign dense
positions starting at zero **before** hashing a preview or writing. An omitted
array preserves existing rows on update; `[]` removes the rows. Replacement
is not object garbage collection. Read existing ties in `(sort_order, id)` order,
including the metadata cover. Append checks the cap before writing and compacts
legacy gaps in that same order.

Explicit admin DELETE preflights private storage. An outage here leaves both
row and bytes intact. Detach, compaction and the private cleanup task commit
together. Only then may the request or [worker](../guides/BACKGROUND-JOBS.md#detached-product-images)
remove the exact key, after reacquiring the gallery lock and checking for
remaining references. A SQL rollback cannot resurrect a row without its bytes.
A 202 is a committed detach with cleanup pending; 204 requires no client action.
A [rollback freeze](../operations/DEPLOYMENT.md#rollback-with-private-images)
refuses a new private detach (`503 image_cleanup_frozen`) without losing the row or bytes.
These are origin semantics, not a guarantee that cached copies have been withdrawn. See the
[headless guide](../guides/HEADLESS-API.md#product-images) and [admin spec](../specs/ADMIN_SPEC.md).

## Admin create form (ISS-170)

The create route requires `catalog:manage` before reading categories; its action
checks the same capability before validation or writes. In addition to the legacy
single-variant fields it accepts `productType`, `categoryId`, `productAttributes`,
`metadata`, `images`, and `options`. The last four use JSON text; the schema validates
object/array shapes and option rules before the transactional catalog service runs.
Blank optional JSON fields use schema defaults, while malformed or schema-invalid JSON is rejected
instead of silently discarded. The action also accepts `attributes` as an alias and
`productMetadata`, `productImages`, and `productOptions` as aliases. For both
`images` and `productImages`, `createProductAction` passes normalized positions
to the service: even a lone image with `sortOrder: 2` occupies slot 0. See
[the action tests](../../tests/unit/product-create-action.test.ts) and
[the stored rows](../../tests/integration/dashboard-sprint0.test.ts).
This form does not configure booking duration, buffer, or assignee mode.
Example values for the four JSON fields are:

```json
{"material":"cotton"}
{"erpId":"123"}
[{"url":"https://example.com/product.jpg","altText":"Product","sortOrder":0}]
[{"name":"Size","type":"select","required":true,"values":[{"value":"Small","priceDeltaInCents":0}]}]
```

## Admin catalog import (ISS-213)

`/admin/products/import` accepts **CSV, TSV, JSON, and NDJSON** under
`catalog:manage` (plus `inventory:manage` when the file creates inventory or
changes stock). CSV/TSV use one row per variant with the product columns
repeated and JSON columns for `attributes`, `metadata`, `variantOptions`,
`optionDefinitions`, and `images`; JSON is an array of product objects; NDJSON is
one product object per line.

The wizard previews the file without writing catalog rows, reports row/field
issues, and commits only after confirmation. A commit is one transaction and
requires a short-lived signed token for the same actor, file hash, format, and
**plan hash**; a new preview starts a new import, while retrying the same
preview recovers the committed result from the audit record instead of
duplicating rows.

**Upsert rules (ISS-213a):**

- Product `slug` is the product key; variant `SKU` is matched
  case-insensitively. The stored SKU stays canonical. A SKU owned by a different
  product is a conflict.
- A file is a complete document for every product it contains. Existing products
  are updated; products not in the file are untouched.
- Variant reconciliation is full replacement per updated product: omitted
  existing variants are **deactivated, never deleted**, and the preview lists
  every deactivation. The commit requires an explicit acknowledgement.
- JSON: an absent key preserves the stored value; `null`/`""`/`{}`/`[]` clears
  the field where the field supports clearing. CSV: an absent column preserves;
  a present blank cell clears optional scalar/JSON fields. A blank `stock` cell
  means “no stock change”; use `0` to set zero. `options: []` does not delete
  stored options; omitted options/values are retained because cart selections
  reference their IDs.
- Images present in the file replace the product's image rows; `[]` clears them.
  URLs must be HTTP(S), `altText` is capped at 255, and a product is capped at
  ten images. Storage objects are not deleted by import.
- Stock uses `stockMode=set` (absolute target) or `stockMode=delta` (signed
  adjustment). A supplied stock without a mode means `set`. A blank/absent stock
  leaves existing stock unchanged; an explicit `0` sets zero. A new variant uses
  `initialStock`; `delta` is rejected on a new variant. Both modes lock the
  inventory row, reject a result below `reservedStock`, and reject a total
  outside the PostgreSQL integer range. An explicit `set` is applied even when
  it matches the current total.
- `isArchived` is preserved and cannot be changed by import; a file that supplies
  it is rejected. Variant `isActive` is supported; a new variant defaults
  active. Omitting an already-inactive variant does not re-list or rewrite it.
- Product metadata, public attributes, images, and purchase-time option
  definitions/values update through the same catalog service as the edit form.
- A delta applies once per preview. A fresh preview is a new import and may
  apply the delta again.

The limit is 5,000 records / 10 MB; the API route enforces the byte cap. A
case-insensitive unique index on `lower(sku)` enforces the SKU matching rule
under concurrent creates; writers trim SKUs. The release preflight must reject
existing case-only duplicates and untrimmed SKUs before applying migration
`0021`, and the migration repeats the check before building the index.

**Upload transport (GH-213b / ADR-045):**

- `POST /api/v1/admin/products/import/upload` (`catalog:manage`) issues a
  10-minute presigned S3/MinIO POST policy (`content-length-range` `1..10_000_000`,
  server-canonicalized `Content-Type`) scoped to
  `imports/<actorUserId>/<uuid>/<sanitized-filename>`.
- `POST /api/v1/admin/products/import` dispatches on `Content-Type`:
  `application/json` (`{ objectKey }`) or `multipart/form-data` (`file`),
  returning `415 unsupported_media_type` for other types.
- For JSON `mode=commit`, the route authenticates `previewToken` and checks
  `recoverCommittedImport` in `admin_audit_log` **before** calling storage so a
  lost-response retry replays cleanly even after commit cleanup deletes the
  object. Otherwise, the server validates actor key ownership (`404` on mismatch),
  calls `getObjectInfo` (`HeadObject`, distinguishing `404` from `503`), runs a
  bounded stream download (`downloadFileBounded`, max 10 MB), decodes UTF-8
  strictly, and deletes the object best-effort only after a successful commit.
- The wizard automatically falls back to `multipart/form-data` only for files
  `<= 4_000_000` bytes when storage is unavailable (`503` or upload failure) and
  keeps `previewTransport` consistent between preview and commit.

**Diagnostics vs. transport failures (GH-308):**

Both transports return the same status for the same outcome; the mapper lives in
`src/app/api/v1/admin/products/import/_lib/respond.ts`. The import service returns
a typed `ImportCommitOutcome` (`committed` | `invalid` | `failed`,
`src/modules/catalog/import/outcome.ts`) instead of one flat result object.

| Outcome     | HTTP          | Body                              | Meaning                                                                                                                                                                                                                                      |
| ----------- | ------------- | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Preview     | `200`         | `{ data: ImportPreview }`         | The file was read. `ok: false` plus `issues[]` means the operator must fix rows; the same applies to a clean file.                                                                                                                           |
| `committed` | `200`         | `{ data: ImportCommitResult }`    | Rows and the `catalog.import.commit` audit row exist. `replayed: true` says the receipt came from the audit row, so nothing was written again.                                                                                               |
| `invalid`   | `200`         | `{ data: { ok: false, issues } }` | An expected conflict or validation finding (`preview_stale`, `deactivations_unconfirmed`, `sku_conflict`/`slug_conflict`, `stock_out_of_range`, `stock_below_reserved`, category and currency codes). The transaction wrote nothing.         |
| `failed`    | `409` / `500` | `{ error: { code, message } }`    | Unexpected persistence failure. `409 import_commit_conflict` for a unique violation after the committed-audit check; `500 import_commit_failed` for any other throw; `500 import_commit_incomplete` when the transaction returned no result. |

Expected conflicts are **not** server faults, so they stay `200`: the operator
can act on the row/field codes. `stock_out_of_range`/`stock_below_reserved` are
caught in the transaction and reported as diagnostics; `preview_stale` means the
plan hash changed since preview and the wizard refreshes the preview instead of
retrying blindly. A `failed` outcome is ambiguous only until `findCommittedImport`
has been checked (before the response and again in the catch block), so no
response claims a rollback — it says nothing is _reported_ as applied. A lost
response retried with the same `previewId` returns the original receipt once
(`replayed: true`) without new products, stock or commit audit rows. Failure
envelopes carry a fixed code and message only: no SQL, driver text, raw file
rows, object keys, signed URLs or tokens are serialized or logged.

Request shapes are validated with Zod (`import/contract.ts`) before any storage
read, preview or write: `objectKey` (blank → `object_key_required`), `confirm`
(must be the literal `true` → `confirm_required`), `previewToken`
(`preview_required`), `categoryMap` (object, ≤ 500 keys →
`invalid_category_map`) and `defaultCategoryId` (`invalid_category`). Actor key
ownership stays a `404`, and `inventory:manage` is still required when the
previewed token or preview plan declares inventory changes.

Remaining #213 scope: the background-job path for very large files (GH-213c /
#227) and background-tier upload caps (#240).

## Cart writes before reservation

The [cart service](../../src/modules/cart/service.ts) follows the checkout lock
order where applicable. Lock the store profile first. Creation, including first
add and a merge destination, takes transaction advisory locks on owner keys
(`cart:guest:` + opaque session or `cart:user:` + canonical user UUID). For a
merge take both keys in sorted order, then lock cart rows in UUID order. A
single existing-cart mutation can go straight from profile to cart row.
[Session cleanup](payments.md#consuming-a-checkout-snapshot-290) takes that same
pair of locks. It does not reserve, release or reprice stock. Treat an increment
left after cleanup as a new line; refresh before sending another edit.
Quantity edits retain the line's checkout claim. Refuse a merge that would
move a guest line claimed by a non-cancelled order to a new identity.

Validate both populated carts and every line against the store denomination
before combining amounts. Do not convert, reinterpret or delete on mismatch.
An explicit clear is separate. Attachments lock the verified provisional hold
before the variant. A merge locks source holds in UUID order, then checks the
union of variants on both sides `FOR SHARE` in UUID order, then locks inventory.
A retired variant aborts the transfer, including creation of a new destination.
The ordinary non-booking stock cap during a successful merge is unchanged.

Direct adds require an active variant; an increase rechecks activity under a
share lock. Adds and edits count **all** lines of that variant against available
stock under the cart lock. Cart checks take `FOR SHARE` on inventory after
variant checks, so they wait for a stock edit already in progress without
serializing unrelated shoppers against each other. Reservation and import
retain `FOR UPDATE`. A shopper can still remove a retired line by its saved UUID.
Never recover a deleted UUID by matching a sibling's options.
These checks do not reserve stock or replace checkout validation.

## Concurrency-safe reservations

`inventoryService.reserveStock` aggregates positive quantities by variant ID.
Inside the order transaction it reads the selected `product_variants` in UUID
order `FOR SHARE`. This conflicts with deactivation, including a non-key update.
An inactive SKU rejects the whole attempt **before** locking or changing stock;
a missing variant fails as unavailable stock. An earlier PDP or cart read is not
purchase authorization. With the locks still held, take `inventory_levels` in
variant ID order `FOR UPDATE`, check all quantities, then move `available_stock`
to `reserved_stock`. Both locking reads use SQL `ORDER BY`; a sorted `IN` list
alone would not fix lock order. Standalone reservations use their own transaction.

Catalog writers keep the existing gallery → product lock order. The admin editor
locks the existing variants in ascending UUID order **before** processing form
rows. The omission pass compares canonical returned IDs with that pre-write set,
so it neither retires new inserts nor mistakes UUID case for omission. Synchronous
import commit locks existing variants across **all** affected products in that
same order, then locks the complete set of existing stock rows for set/delta
operations in variant UUID order **before** applying the plan in slug order.
Preview takes no write locks. Neither form nor file order controls the lock order.

If retirement commits first, the waiting reservation observes the inactive row.
If the order wins, it keeps its original line snapshots. Retirement cannot
prevent committing or releasing an existing hold. Reserve, commit and release
sum positive quantities per lowercase variant UUID and visit them in UUID
order, regardless of line order or case. Commit reduces `total_stock`
and `reserved_stock`; release reverses the reservation. Checkout still performs this
check independently of the cart checks above. The retry key is a separate concern.

## Public operations

`catalogService.listCategories/listProducts/getProductBySlug/getProductById/createProduct/updateProduct/archiveProduct/loadOptionDefinitions`;
`inventoryService.getStock/reserveStock/releaseReservation/commitStock/adjustStock/setStock`;
`catalog/customizations` pure helpers (`normalizeSelections/resolveSelections/computeOptionsDeltaInCents/stableSelectionsKey`);
`pricing` pure helpers (`calculateOrderTotals`, `formatMoney`).

## Tests

`tests/integration/catalog.test.ts` (6), `tests/integration/catalog-import.test.ts` (28),
`tests/integration/inventory-stock-safety.test.ts` (1), `tests/integration/inventory.test.ts` (3),
`tests/integration/admin-product.test.ts` (1), `tests/integration/product-customizations.test.ts` (5),
`tests/unit/catalog-import-parser.test.ts` (14), `tests/unit/catalog-import-outcome.test.ts` (5), `tests/unit/catalog-import-token.test.ts` (3),
`tests/unit/pricing.test.ts` (5), `tests/unit/product-customizations.test.ts` (10).

- `tests/integration/cart.test.ts` and `cart-transports.test.ts` cover owner locks,
  normalized sibling competition, stale UUIDs, incompatible currencies, retirement
  and exact booking attachment. `tests/e2e/cart-sync-{usd,mxn}.spec.ts` exercise
  the server-backed cart through the production storefront.

- `tests/integration/checkout-retirement.test.ts`: disposable PostgreSQL gates
  after a variant update or order insert, observing both blockers via
  `pg_blocking_pids`. Covers the editor, import preview/commit, replay, release,
  paid inventory transition, mixed baskets and removal. Browser counterpart:
  `tests/e2e/checkout-retirement.spec.ts`.

- `tests/integration/product-image-contract.test.ts`: authenticated route handlers, PostgreSQL
  lock waits, slug reassignment, real S3-compatible operations, legacy/mismatched keys and public metadata.
- `tests/integration/product-image-cleanup.test.ts`: detach commit rollback, pending receipts,
  reattached or shared keys, retries and concurrent request/worker claims.
- `tests/e2e/product-image-identity.spec.ts`: multipart upload, admin gallery, PDP metadata and
  JSON-LD, public bytes, removal and pending/unknown receipts on an isolated production app.
