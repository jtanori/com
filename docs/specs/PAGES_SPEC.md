# Commerce Starter — Default Pages & Slots Specification (`PAGES_SPEC.md`)

**Version:** 1.0.0  
**Status:** Authoritative Standard  
**App Router Root:** `src/app/[locale]/*`

---

## 1. Purpose

This specification defines the **route structure, required data contracts, layout slots, and override hooks** for every default page in Commerce Starter. Any theme or downstream integration that adheres to this specification can customize or replace page sections without breaking navigation, SEO, i18n, cart state, or booking workflows.

---

### Public URL contract (#275, ADR-017)

`/[locale]` in this specification describes the **internal** App Router tree.
The [deployment profile](../../README.md#storefront-language-and-page-urls)
determines the public URL. In the default profile the header can change language;
with one language it hides that control, ignores language cookies/negotiation
and rejects the disabled prefix. `never` rewrites canonical bare pages internally
and redirects the enabled legacy prefix and any trailing page slash together
in one same-origin 308. Keep the raw query, including order and duplicates.
Eligibility checks (empty cart → cart, signed-out account/admin → login)
still run on the canonical destination. Personal portal pages check the live
session and capability before loading protected data. Password and MFA forms
return to the canonical security tab with a bounded status flag, not a secret.

Use `localePath(locale, "/catalog")` from `@/i18n/paths` for `next/link`,
router destinations, actions, email and SEO. Pass an **unprefixed** path and
encode dynamic parts. Do not add a second prefix to resolved props or feed a
public URL back to `next-intl`'s localized Link. Keep internal `revalidatePath`
keys, API/spec paths, assets and external URLs separate. Use the route locale
or next-intl context, not the browser's locale or the first URL segment, for
`lang`, translations, number/date formatting and the legal document version.

## 2. Global Storefront Shell (`src/app/[locale]/layout.tsx`)

Every public and customer-facing route is wrapped in the localized root shell:

| Slot / Provider                       | Component                                             | Responsibility                                                                                                                                                                                                                                                                                    |
| :------------------------------------ | :---------------------------------------------------- | :------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `NextIntlClientProvider`              | `next-intl`                                           | Supplies bilingual translations (`en`, `es-MX`)                                                                                                                                                                                                                                                   |
| Generated theme CSS + `ThemeProvider` | `src/app/layout.tsx`, `src/themes/theme-provider.tsx` | Root layout loads the checked-in preset CSS; the locale layout server-renders allowlisted `data-theme`, `data-mode`, and `data-density`. Activated pack presets override cookie and client selection; screens alone do not. The client provider is switcher context only and does not inject CSS. |
| `CookieConsentProvider`               | `src/components/consent/*`                            | Manages GDPR/Privacy consent state (`commerce_cookie_consent`)                                                                                                                                                                                                                                    |
| `CartProvider`                        | `src/providers/cart-provider.tsx`                     | Renders server-owned cart snapshots and receipts; serializes mutations, rejects stale revisions, and broadcasts same-session refresh signals across tabs. Checks the current server receipt on open, mutations and invalidation. No browser cart restore; legacy unconfirmed storage is discarded |
| `PromoBar` (Slot)                     | `src/components/layout/promo-bar.tsx`                 | Receives nullable store currency and its shipping policy; hides the threshold when either is unavailable                                                                                                                                                                                          |
| `Header` (Slot)                       | `src/components/layout/header.tsx`                    | `[BrandLogo] <-> [Nav Menu] <-> [Search, Locale, Cart, AccountPopover]`                                                                                                                                                                                                                           |
| `CartDrawer`                          | `src/components/cart/CartDrawer.tsx`                  | Slide-over cart with free-shipping progress bar & checkout trigger                                                                                                                                                                                                                                |
| `Footer` (Slot)                       | `src/components/layout/footer.tsx`                    | 4-column institutional links, newsletter, and copyright; copy and link labels resolve through the `Navigation` catalog (`footerTagline`, `footerCopyright`, `footerLinks.*`)                                                                                                                      |
| `CookieBanner`                        | `src/components/consent/cookie-banner.tsx`            | Non-intrusive bottom consent banner + granular modal                                                                                                                                                                                                                                              |

---

## 3. Storefront Page Specifications

### 3.1 Marketing Landing Page (`/[locale]`)

- **File:** `src/app/[locale]/page.tsx`
- **i18n Namespace:** `Home`
- **Ordered Layout Slots:**
  1. `HeroSection`: Headline, badge, subtitle, primary CTA (`/catalog`), secondary CTA (`/about`).
  2. `FeaturedGrid`: Up to eight non-archived products with nonblank titles.
  3. `FeaturedCategories`: Up to two real category links; omit the section when none qualify.
  4. `TrustStrip`: Stock and contact guidance; configured checkout provider and reviewed policy links when known.
  5. `BrandStory`: Editorial narrative section with link to `/about`.
  6. `FaqPreview`: Same answers as `/faq` and its `FAQPage` structured data; link to `/faq`.
  7. `NewsletterSection`: Email capture block.
- **Required empty state:** With no eligible featured products the default `FeaturedGrid`
  region keeps its heading and renders `Home.featuredEmptyTitle` / `featuredEmptyHint` with a
  `Home.featuredEmptyCta` link to the catalog, rather than an empty grid
  (`data-testid="featured-grid-empty"`). This is not evidence that the entire catalog is empty.
  The same localized empty state is supplied to `LandingScreen`, including `editorial-reference`.
- **Composition:** The legacy root `ThemePreset.layout` field and its page-visibility/style values were removed by ISS-200. Presets provide visual tokens only; they do not hide or reorder page regions. Use a `CommerceScreensPack` or typed slot override to customize a region while preserving route and business behavior.
- **Layout tokens:** The §3.3 container, gutter, header-height, and z-index values live separately in `ThemePreset.layoutTokens`. They style a surface; they do not configure which sections render.
- **Featured strip data (ISS-190):** one relational read, filtering before the limit and ordering
  by `created_at DESC, id DESC`, with display-ordered variants and inventory. A separate query
  selects up to 12 [eligible categories](../domains/catalog-inventory.md#titles-and-storefront-eligibility)
  by `sort_order, name, id`. `getCategoryPromotions(locale)` shares this window with the footer
  during the render. Tiles, footer and catalog filters use localized names with canonical fallback
  and keep the original slug. If the promotion query fails, keep the full catalog link. The page
  exports `dynamic = "force-dynamic"` for the same measured reason as the catalog.

#### Public shopping information

- `getShoppingInfo(locale)` provides the **name** of the configured checkout
  integration only for a **live, ready** legal bundle and a store currency
  with matching shipping policy and compatible provider. Demo checkout with
  drafts is not sufficient. Otherwise show no provider. Do not infer card
  brands, cash vouchers or test adapters. `/status` skips these shell reads.
  Keep permanent policy links and the statutory identity region outside
  optional promotions as specified above.
- The landing preview, FAQ page and `FAQPage` JSON-LD use `getStorefrontFaq`.
  When policies are live and ready, link to the reviewed shipping and refund
  documents by localized title. Otherwise suggest contacting the store. No
  fixed return window, refund amount, dispatch or instant delivery claim.
- `PdpDetails` displays real attributes and description. Active selections may
  show the configured provider name. Only physical products get the optional
  policy links; none of these facts imply item eligibility. Never generate
  substitute specifications. Product-inventory rules below still apply.
- The contact route filters placeholder/invalid support channels. Optional
  `brandConfig.contactHours` is a partial map keyed by `en` and `es-MX`;
  omit unknown/blank hours rather than borrowing another language. Always
  preserve the form, its consent checks and the stored vs sent distinction.
- `PromoBar` is silent without both the explicit currency and its matching
  policy. For an enabled, confirmed offer, show the threshold with `Money`,
  including equality. No minimum if standard shipping or the threshold is zero.
  The root passes the validated pair from the store profile, not untagged cents
  or a locale default. `/status` skips the profile read. Drawer progress uses
  the last checked subtotal and corresponding policy, not a pending quantity.
  The fee schedule is independent of the payment provider name. With a zero
  fee or threshold the drawer shows the same unconditional standard-shipping
  message as the announcement. Omit progress on a saved attempt, even if a
  policy change would now qualify it. Checkout revalidates a new order.

### 3.2 Filterable Catalog Page (`/[locale]/catalog`)

- **File:** `src/app/[locale]/catalog/page.tsx`
- **Route data:** `catalog-data.ts` is a thin adapter — parse (`parseCatalogFilters`) → query
  (`loadCatalogPage` in `src/modules/catalog/browse.ts`) → view model. Filtering, sorting, counting
  and paging live in SQL; the route composes. Loading renders through `StorefrontTemplate` with
  `state="loading"`; no-result renders pass `state="empty"` while keeping the header and filters.
- **Rendering mode (ISS-190, measured):** `export const dynamic = "force-dynamic"`. The route reads
  `searchParams` and the localized shell reads cookies, so it is request-time by construction and
  `revalidate` would be inert. CDN headers and tag invalidation are #83's scope. The filter bar uses
  the shared `Input`/`Select`/`Button` atoms — no raw controls.
- **Slot:** Every result card renders through `<StoreSlot name="ProductCard">` with a client fallback
  (`src/components/catalog/product-card-slot.tsx`). Slot props are serializable (no callbacks or server-only objects).
- **i18n Namespace:** `Catalog`
- **Search Params Contract (ISS-190 / #176):** every filter below is a SQL predicate; the route
  never loads a row it does not render.
  - `?q=<string>`: Case-insensitive keyword search on **title and description only**, capped at 100
    characters and wildcard-escaped — a literal `%` or `_` is a character, not a SQL wildcard.
  - `?category=<slug>`: Matches non-archived products with nonblank titles in an active
    category. Apply the promotion's title rule before both counting and paging. Unknown,
    deleted or inactive slugs match nothing. The select lists active, named categories with a
    usable destination, independently of the landing limit. Without this filter, legacy blank
    titles and products with inactive or missing categories remain discoverable. Migration `0024`
    assigns unclassified products to `uncategorized` and prevents deleting a referenced category.
  - `?type=physical|digital|booking|service`: Filter by product type; any other value means no type
    filter. The select for it is ISS-192 — the value is preserved across GET submissions meanwhile.
  - `?inStock=1`: Only products whose **active display variant** has `available_stock > 0`. Any other value
    (including `0`) disables the filter.
  - `?sort=featured|newest|price-asc|price-desc`: `featured` is **newest-first**
    (`created_at DESC, id DESC`) and `newest` is its explicit alias; the catalog has no
    merchandising column. `price-*` sorts on the display variant's price with `id` as the tie-break
    so equal prices never reorder between pages.
  - `?page=<n>`: 1-based. Absent, malformed, repeated or unsafe values fall back to 1; a valid page
    beyond `STOREFRONT_MAX_PAGE` (40,000) is clamped so the cap notice is visible instead of
    silently restarting at page 1.
- **Display variant (decision 5, #275 MED-05):** catalog, featured and product detail share
  `is_active DESC, created_at ASC, id ASC`. Neither lowest price nor positive stock overrides
  that order. With no active choice the earliest variant is **display only**. Keep its real
  price and currency; never turn its inventory into availability, a sale or an offer. The
  stock filter applies the same active-row condition to counts and pages before the limit.
- **Pagination:** 24 products per page (an even 3/4-column grid), constant two statements per page
  (count + page rows) plus the category filter list. The route-owned footer
  (`catalog-pagination.tsx`) renders Previous/Next and the current page; it preserves `q`,
  `category`, `type`, `inStock`, `sort` and every `attr_*`, and omits `page=1` so the canonical URL
  stays clean. No second pagination component exists — it reuses `Button` + `Link` and the shared
  bounded-page helpers in `src/lib/pagination.ts`.
- **Page-state contract:**

  | Condition                                 | UI                                                                         |
  | ----------------------------------------- | -------------------------------------------------------------------------- |
  | `totalCount === 0` and filters active     | `catalog-no-results` empty state with `Clear all filters`                  |
  | `totalCount === 0` and no filters         | `catalog-empty` empty state                                                |
  | `totalCount > 0` and no rows on this page | `catalog-page-out-of-range`: honest total + `Back to the first page`       |
  | page 40,000 with rows remaining           | `role="status"` cap notice instead of Next (ADR-039 wording), no Next link |
  | otherwise                                 | grid + `Showing {start}–{end} of {total} products` + Previous/Next         |

  The range line reports `Showing {total} products` (no range) on an out-of-range page, because a
  page with no rows has no range to report.
  - `?attr_<key>=<value>` (ISS-113): Narrows the grid to products whose public
    `products.attributes[key]` matches (case-insensitive exact match). Multiple `attr_` params
    combine with AND; the filter bar preserves active facets as hidden inputs across GET submissions.

- **Sale pricing (ISS-113):** Cards receive optional `compareAtPriceInCents` (display-only —
  checkout and providers always charge `priceInCents`). When strictly above the current price the
  fallback renders a `Catalog.sale` badge plus the strikethrough "was" price.
- **Currency display:** Product-card and PDP slot contracts may carry `currency: null`. Theme packs
  must render their localized unavailable-price state (or omit the price) instead of using USD,
  locale, or another product's currency. A formatted monetary value always has an explicit currency.
- **Required Empty State (state 2 — no results):** Two variants, because they need different next steps
  (DESIGN-SYSTEM_SPEC §5.4.1). With **any** active filter (`q`, `category`, `inStock=1`, or an `attr_`
  facet) the grid renders `Catalog.emptyFilteredTitle` / `emptyFilteredHint` with a
  `Catalog.clearFilters` link to the unfiltered catalog. With **no** active filter it renders
  `Catalog.emptyCatalogTitle` / `emptyCatalogHint` and **no** reset action, because resetting nothing
  sends the shopper in a circle. Both render through `EmptyState` inside the `grid` region with the
  page header and filter bar intact, and expose `data-testid="catalog-no-results"` or
  `"catalog-empty"` respectively.

### 3.3 Interactive Product Detail Page (`/[locale]/products/[slug]`)

- **Files:** `src/app/[locale]/products/[slug]/page.tsx`, `product-content.tsx`, `product-data.ts`
- **Route data (ISS-190):** `product-data.ts` owns one relational read — product, **every** variant
  with its inventory level, images, and customization options with values — in a constant number of
  statements regardless of variant count. The route retains activity for each option. Only
  active variants reach the screen's `product.variants` list and JSON-LD offers. A product
  with no active variants has no `offers` property. No aggregate inventory or price range.
  The page keeps metadata and `dynamic = "force-dynamic"`. It checks for a visible product
  before streaming `ProductPageContent` inside Suspense. That component runs the relational
  read, reads the CSP nonce for JSON-LD, and composes the slots and `CommerceScreen`. The client controller
  delegates to `PdpMediaGallery`, `PdpBuyBox`, `PdpDetails`, and `PdpBooking`.
- **i18n Namespaces:** `pdp`, `Catalog`, `BookingPicker`, `Cart`
- **Availability:** The default buy box shows inactive choices disabled and unpressed.
  An inactive or removed selection has no submitted variant ID, quantity/customization
  inputs or booking controls. The disabled add action and a localized status point to
  another option or the catalog. Refreshing data must not substitute another choice.
  This UI constraint does not replace transactional revalidation (HIGH-06).
- **Behavior by `product.productType`:**
  - `physical`: Renders variant pills, stock status badge, quantity stepper, and Add to Cart button.
  - `digital`: Uses the same variant controls and purchase eligibility as physical products.
  - `booking`: Renders session duration variant pills (e.g. 30-min vs 60-min) and mounts `<BookingSlotPicker />` (`src/components/pdp/booking-slot-picker.tsx`) to fetch live specialist availability via `getAvailableBookingSlotsAction`. Only active weekly rules for eligible collaborators produce slots; an inactive-only window shows none and cannot be reserved.
- **Slots:** The media gallery resolves through `<StoreSlot name="PdpMediaGallery">` on the server and is passed into
  the client PDP component as a node; the stock badge stays client-side. The default gallery,
  featured grid and catalog fallback reserve a 4:3 `aspect-product` frame. They still use initials
  by default (image sourcing is ISS-191). The gallery, Open Graph cover and
  JSON-LD read images in `(sort_order, id)` order. A direct image child fills the frame without pushing
  out the stock badge. Overrides own their layout. Booking products render
  `<StoreSlot name="BookingSlotPicker">` with `{ variantId, durationMinutes }` per active
  choice. Only the selected picker mounts; switching choices resets any slot selection.
  The buy box formats the selected variant's explicit currency, never a locale default.
  Use one reserve-and-add action, not an ordinary unreserved add. The fallback
  waits for a slot, available stock and required option references, then attaches
  the returned number as quantity one. Announce sign-in, refusal, confirmed release
  and uncertain outcome separately. Never retry a booking automatically.
- **Component inventory:** The generated `docs/specs/COMPONENT-CATALOG.md` records shared component
  layer, ownership, and token consumption. For example, `ProductDetailClient`'s root `gap-12` maps to
  the `space-12` token; this is styling metadata, not a page-specific layout override.
- **Sale pricing & specs (ISS-113):** The price block renders a `pdp.sale` badge and a strikethrough
  compare-at price when the selected active variant's `compare_at_price_in_cents` is strictly above its
  price (display-only; the cart charges `priceInCents`). Public `products.attributes` render as a
  spec list under the `pdp.specTitle` heading when non-empty.
- **Purchase-time customizations (ISS-115):** When the product has `product_options`, the PDP
  renders an input per option before the add or booking control — `select` (dropdown
  with `(+amount)` delta chips), `text` (free text, max 200 chars), `checkbox` (single-value
  add-on). Required options show a `pdp.requiredOptionHint` and gate the submit button until
  satisfied. Only option-id references / free text are sent to `addToCartAction`; labels and
  price deltas are re-resolved and re-priced server-side from `product_option_values`.

### 3.3b Cart (`/[locale]/cart`)

- **Files:** `src/app/[locale]/cart/page.tsx`, `src/components/cart/`,
  `src/providers/cart-provider.tsx`, `src/app/guest-cart.ts`.
- **i18n Namespace:** `Cart`
- **Identity:** use the HTTP-only guest cookie even when signed in, not an API cart ID.
  Establish it before a first add. Reading or reopening a basket does not create one.
  See [ADR-008](../adr/ADR-008-cart-guest-checkout.md#session-receipts-and-concurrent-writes-285).
- **Receipt:** `CartProvider` does not hydrate a basket from storage. Delete v1/v2 entries;
  keep only the in-memory server projection. Add, update and remove return priced receipts.
  Use line UUIDs for edits; never guess by variant. Count all customizations against stock.
  Render resolved labels/text, signed per-unit deltas, quantities, extended line totals
  and the server subtotal in its own currency. `CartReceipt` is editable on the cart
  and read-only at checkout. All three surfaces use `readWebCart` to distinguish
  a saved attempt from a new quote. Expose only `replay` and `needsReconciliation`
  on the web receipt, not the order, its key, the buyer or provider credentials.
- **Reconciliation:** re-read on open, initial load with a cookie, after every attempted
  mutation, and on focus, reconnect, page restoration or another tab's invalidation.
  Don't apply late mutation replies or superseded reads. Keep controls disabled while
  updating. Suppress drawer progress during updates. A rejected increase must not
  unlock shipping. Use `CartFeedback` with an assertive `Alert`, including in empty
  states, and distinguish refusal from an unknown outcome. If the read itself fails,
  offer a recheck instead of editing stale lines. A recheck never resubmits a write.
  The built-in PDP and checkout also show the recheck action and disable submission
  while the cart is unavailable. Refresh the checkout receipt without clearing the
  mounted contact and address fields.
- **Route changes:** never read the cart on `/status`. Check the current segment,
  not the first request for a shared layout. Resume reconciliation when leaving.
  On a successful cart edit remove the progressive `error` query parameter;
  a current read failure still takes precedence over an old refusal.
- **Drawer focus:** open on the close button. Escape still works while the cart
  is busy. If the opener is temporarily disabled, restore focus when it is
  enabled unless the shopper has already focused something else.
- **Recovery:** keep separate booking lines fixed at one. Offer explicit removal of
  retired variants in the drawer and on the page. A saved order may still be payable;
  only the server decides whether an existing attempt can be reused. If a
  hold is confirmed during a cart write, wait to attach its number rather than
  abandoning it or reserving the slot twice.

- **Required Empty State (state 3 — empty cart):** When the cart has no lines the `empty` region
  replaces both `lines` and `summary`: no subtotal, no checkout CTA. It renders `CartEmptyState`
  (`Cart.empty` + `Cart.emptyHint`) with "Continue Shopping" and "Browse the catalog"
  (`data-testid="cart-empty"`). The cart drawer renders the **same** component
  (`data-testid="cart-drawer-empty"`), so the two surfaces cannot describe an empty basket
  differently. `/checkout` never renders an empty-cart state; it redirects here (DESIGN-SYSTEM_SPEC
  §5.3 Cart region order).
- **Currency and recovery:** the cart service validates populated carts against the locked store
  currency; an empty cart has `currency: null` when the profile is unconfigured. Checkout redirect
  query errors are notices only when a fresh cart read succeeds. Only a current currency validation
  failure offers a destructive recovery action. On confirmed clear, reconcile remaining lines
  and return to the clean localized cart URL. A currency mismatch is never a partial total,
  a conversion or permission to relabel a line. The drawer consumes authoritative cart snapshots:
  server revision orders updates for the same cart, client mutations are serialized, and an
  uncertain write is reconciled with a fresh read before checkout is enabled. BroadcastChannel
  plus a storage-event fallback asks other tabs in the same browser session to refresh; it never
  shares cart contents or guest-session identifiers. Displayed line and subtotal amounts come
  from the server summary, and free-shipping progress uses the policy for the active store
  currency only.

### 3.4 Checkout & Order Confirmation (`/[locale]/checkout` & `/[locale]/orders/[orderNumber]`)

- **Files:** `src/app/[locale]/checkout/page.tsx`, `src/app/[locale]/orders/[orderNumber]/page.tsx`
- **i18n Namespaces:** `Checkout`, `orders`
- **Transactional Contract:**
  - `CheckoutForm` submits contact, shipping and consent to `checkoutAction(formData)`;
    the server resolves the cart. The country field starts empty, with localized examples
    rather than a default or length cap. Native required validation and server rejection
    both focus the invalid field and announce its associated error. The action returns
    `{ fieldError: "country" }` before payment navigation. Keep editable values only in
    the mounted form, never in the error, URL or logs. Consent is still mandatory.
    See [checkout countries](../guides/HEADLESS-API.md#checkout).
  - For a new order, a known retired line blocks submission and offers a localized
    link to review the cart. A reusable order keeps its saved terms. A variant can
    also retire after the page loads. On `{ fieldError: "variant", sku }`,
    `CheckoutForm` announces the SKU and removal instructions in an assertive
    `Alert` and focuses the localized cart link. Keep the current form values in
    memory. Never discard the basket, replace a line or show a payment error.
    The shopper removes the affected lines on the full cart page and can submit
    the remaining selection with fresh consent.
  - Customization selections (ISS-115) are snapshotted into `order_items.options_snapshot`
    (option name, purchased label/text, frozen price delta) during the checkout transaction;
    order totals include the server-computed deltas via the effective unit price. The order
    confirmation page and the confirmation email render the snapshot lines per item.
  - **Booking:** the signed-in PDP picker passes the provisional booking number
    with the matching variant. Each attached hold is a distinct quantity-one
    line. The order transaction checks ownership, linkage, state and age.
    A hold or redirect does not guarantee confirmation, a meeting link or an
    email. See [booking lifecycle](../domains/booking.md).
  - If cart contains a `booking` item (`bookingSlotStart`, `bookingSlotEnd`), `reserveSlotForCheckout` acquires a `SELECT ... FOR UPDATE` row lock on the specialist profile, verifies zero overlap, and creates a `pending` hold (no meeting links yet) that the checkout transaction links to the order. The hold is confirmed with Jitsi video/voice URLs and the booking-confirmation email only when the verified payment settles the order, and settlement only confirms holds still in `pending` — a hold staff confirmed early through the sessions API (no meeting links, no confirmation email) is skipped. A verified full refund of the `pending_payment` order cancels the pending hold in the payment transaction (`cancelledBy: "system"`, `cancelReason: "payment_refunded"`) and frees the slot. A definitive payment failure cancels the order and releases its stock but leaves the pending hold for the expiry sweep (which selects pending holds with no order or a `cancelled` order; the sweep sets only `status`/`updatedAt`, so a sweep-cancelled hold can have null `cancelledBy`/`cancelReason`).
  - `CheckoutForm` shows the explicit currency subtotal. For a new attempt with
    missing shipping policy or no compatible configured provider, show the
    translated blocker and disable submit. The server independently enforces
    these checks. Never hide the required consent controls or preselect them.
- **Payment Navigation Contract (ISS-105):** Successful `checkoutAction` results and thrown
  `CheckoutPaymentError`s resolve through `planCheckoutNavigation`
  (`src/modules/payments/checkout.ts`). A created provider session redirects the buyer to the
  provider `redirectUrl` (Stripe/Conekta hosted page). `payment_failed` / `payment_pending`
  re-render `/checkout?payment=<code>` with the translated `Checkout.paymentFailed` /
  `Checkout.paymentPending` banner (allowlisted codes only). The buyer can
  review the retained cart. An in-flight submit or unusable provider 2xx
  (including JSON `null`) shows the pending alert, not a confirmation or a
  decline. Do not resubmit automatically. Reconcile first; the same buyer and
  unchanged cart can retry on the bound order. `cart_changed` requests review
  when the basket changed or the buyer does not match; an empty checkout
  redirects to the cart. An overlapping changed basket (`checkout_reconciliation_required`)
  needs an order-status check, not a normal retry. Show the translated warning
  instead of the pending retry invitation. Block checkout and omit a new shipping
  quote in the drawer, cart and checkout. Do not issue a proof on conflict.
  See [payment failures](../domains/payments.md#configured-provider-failures).
  `payment_not_configured` returns to checkout, not to a placed order. Pending
  retries retain their original provider; settled replay goes to confirmation.
  A `session_created` result without a `redirectUrl`
  routes to the order page _without_ `placed=1` — an order that could not be sent for payment is
  never presented as placed. A `refunded` result (a terminal full refund of the order) routes to
  the order page _without_ `placed=1`; the page keys the `Checkout.paymentRefunded` notice and an
  `orders.refunded` heading (instead of `orders.confirmed`) on the loaded order status being
  `refunded`, so the refund state also shows on a direct visit and a query value alone can never
  present another status as refunded. A refunded order is never reopened or presented as a
  placed/paid confirmation.
- **Hosted handoff:** while a hydrated submit is pending, notify listening tabs
  on page departure, after a successful hosted checkout has consumed the original
  quantities. Send only a change signal, never a provider link or cart data.
  Keep the focus and page-restore reads: a browser can skip unload events.
- **Confirmation and later items (#290):** the order page checks order access
  or a valid signed proof for this order before showing its saved items.
  The proof demonstrates possession, not the current account identity. Without
  access or a matching proof, return the same not-found page as a missing order.
  `?placed=1` is not proof of access or payment. On first visit and revisit,
  `ClearCartOnMount` closes the drawer and requests the current server receipt.
  It never deletes lines. The server [consumes purchased units](../domains/payments.md#consuming-a-checkout-snapshot-290)
  after session persistence. Keep increments under new IDs, and keep other
  SKUs, option siblings, replacements and later bookings in the basket.

### 3.5 Institutional & Legal Pages

**Admin inbox:** `/admin/contact` lists persisted enquiries (capability
`contact:manage`), defaults to the `open` status, excludes spam, and exposes
audited transitions `open → read → replied` plus `spam ↔ open` (ISS-167).

Rows expose the notification and acknowledgment delivery state. A terminal
notification failure offers **Retry**; a retained notification or acknowledgment
claim shows pending/unknown, suppresses Retry, and blocks delete until it is
reconciled. Delete requires explicit confirmation and is audited without the
message content. Retained claims are resolved per delivery through the
documented reconciliation command, never by retrying an uncertain send. During a
guarded rollback, submissions are stored as pending/unknown with the
acknowledgment disabled and no Retry until the delivery freeze is cleared; after
clearing it, reconcile each frozen row to `failed` before Retry becomes
available.

**Inbox empty states (state 1 — inbox zero):** the empty region resolves through
`classifyContactInboxEmpty` (`src/app/[locale]/admin/contact/contact-inbox-empty.tsx`):

| Condition                                            | Region                                            | `data-inbox-state` |
| ---------------------------------------------------- | ------------------------------------------------- | ------------------ |
| the whole inbox has never received a message         | first-run copy                                    | `first-run`        |
| `?status=all` with history but nothing unhandled     | `Admin.inboxZeroAll` — an affirmative all-clear   | `inbox-zero`       |
| `?status=open` with nothing waiting on a person      | `Admin.inboxZero`                                 | `inbox-zero`       |
| any other status tab that is empty while mail exists | `Admin.contactEmpty` + a "view all messages" link | `filtered`         |

The distinction is the contract: an empty `spam` tab must never be announced as
inbox zero, or the operator stops trusting the badge.

There are nine institutional/legal routes. `/about`, `/contact`, and `/faq`
retain their existing `Pages` UI and `CommerceScreen` hooks. `/contact` posts to
`submitContactFormAction`, which persists to `contact_messages` **before**
notifying the store and renders one of four honest outcomes
(`contact-success`, `contact-stored`, `contact-rate-limited`, `contact-error`)
instead of an unconditional success banner (ISS-167). Its honeypot field is
hidden from both sighted users and assistive technology.

**Contact consent (ISS-127).** The form requires an explicit privacy-notice
checkbox before the submit control (`data-testid="contact-consent"`, policy link
outside the label). Both contact and newsletter use `ConsentCheckbox`: the localized label
or Space toggles, while activating the separate link opens the notice without changing consent.
An unchecked submit identifies the field and announces an error. Checking clears that error.
The server — not the browser's `required` attribute — refuses
a submission without acceptance (`consent_required`, nothing stored, no
rate-limit budget consumed), and stores the legal version the visitor was shown
plus the acceptance timestamp. The acknowledgement email is a separate
best-effort send with its own recorded state.

### Newsletter unsubscribe (`/[locale]/unsubscribe`)

- **File:** `src/app/[locale]/unsubscribe/page.tsx` · **i18n namespace:** `Unsubscribe`
- **Query:** `token` (signed, stateless; 180-day maximum age) and, after the
  action, `status`.
- **GET never mutates.** The page verifies the token and renders a confirmation
  with the address **masked**; a mail scanner or link-preview bot following the
  URL cannot unsubscribe anyone. Only the POST (`confirmUnsubscribeAction`)
  mutates, and it is idempotent — a reload shows the recorded result through
  `?status=` rather than re-submitting.
- **Outcomes, each with its own copy:** `unsubscribed`, `already_unsubscribed`,
  `not_found` (reported as success — the address is not on the list),
  `expired`, `invalid`, `unavailable`, `error`.
- **Not indexable:** `robots: noindex, nofollow`, so a one-time opt-out URL never
  appears in a search result.
- **API parity:** `GET /api/v1/newsletter/unsubscribe` verifies without mutating;
  `POST` is the idempotent unsubscribe. Both documented in the OpenAPI spec.

### Status page (`/[locale]/status`)

- **File:** `src/app/[locale]/status/page.tsx` · **i18n namespace:** `Status`
- **Public, no session, `force-dynamic`.** A cached status page is worse than
  none: it would confidently report "operational" from before the incident.
- **Four components in a fixed order** — storefront, database, email, storage —
  probed by `src/modules/status/health.ts` (pure) through
  `src/modules/status/service.ts` (real dependencies). See
  [ADR-044](../adr/ADR-044-status-page-reports-facts.md).
- **States:** `operational` / `degraded` / `outage` / `not_configured`. Overall is
  `outage` if any component is, else `degraded` if any is, else `ok`. A component
  that is not configured does **not** make the page look unwell.
- **Email is `degraded`, not green, when the transport cannot deliver** — Mailpit
  selected in production is the G-S04 defect made visible.
- **Survives maintenance mode** (`src/config/maintenance.ts` bypasses it) and
  **does not depend on the database it reports on**.
- **Linked from** the footer (`Navigation.footerLinks.zServiceStatus`) and every
  route error boundary (`Errors.statusLink`), so a visitor who already hit an
  error does not have to find the footer to learn whether it is them or the store.
- **Does not announce incidents.** It reports dependency facts; declaring a SEV is
  an operator decision recorded in `docs/operations/OPERATIONS.md`.
- **Drill:** `scripts/deploy/incident-drill.ts` asserts each phase
  (nominal → outage → maintenance → recovery); evidence in
  `reports/drills/incident-outage-2026-12-09.md`.

The six legal routes
use DB-backed `LegalDocumentPage` (ISS-125), with `Legal` UI labels and document
body copy in the registry/database, not message catalogs:

- `/[locale]/privacy` — integral privacy notice (`PrivacyScreen` supported).
- `/[locale]/terms` — purchase/service terms (`TermsScreen` supported).
- `/[locale]/cookies` — server-rendered cookie document plus a client preference button.
- `/[locale]/shipping` — delivery policy.
- `/[locale]/refunds` — returns/refunds and booking cancellation/rescheduling.
- `/[locale]/accessibility` — assistance and accessibility statement.

All six support `en` and `es-MX`. The footer links refunds/accessibility and renders
server-resolved legal identity. The simplified privacy notice is registry data
for current/future collection points, not an additional route.

Draft/demo/fallback content displays `data-testid="legal-draft-banner"` outside
replaceable screen content. Live mode requires a matching immutable reviewed
publication (content/version/reviewer/date), or uses verified history while a new
draft is edited. A mismatched published row never exposes unreviewed copy: it
shows safe history/draft with an integrity warning and blocks readiness. Archive
boundaries prevent restore-to-draft from reviving withdrawn publications.
Without publication, it renders
code defaults **as drafts**, not as a live policy. The layout uses the selected
version's date and pack/key/locale/version ID. Unknown/missing interpolation
values become localized pending-information markers, never raw tokens. All DB
content is escaped plain text; no raw HTML/MDX rendering.

`PrivacyScreen`/`TermsScreen` overrides receive safe document markup as `children`.
They must preserve the legal content/version information; the mandatory banner
remains outside the override. About/Contact/FAQ overrides also receive their
route-authored body as `children` through `toInstitutionalScreenProps`. See
`docs/domains/compliance.md` for caching, identity resolution, seeding and the
owner editor/consent scope.

---

## 4. Authenticated Portal Specifications

### 4.1 Customer Account Portal (`/[locale]/account`)

- **File:** `src/app/[locale]/account/page.tsx`
- **i18n Namespace:** `Account`
- **5-Tab Architecture (`?tab=`):**
  1. `overview`: Account email, role badge, and consultation summary metrics.
  2. `sessions`: Upcoming & past 1-on-1 consultations with **Join Video Room**, **Voice-Only Mode**, and self-serve **Cancel** (enforcing the 24-hour cutoff rule).
  3. `orders`: Order history list with status badges and totals.
  4. `deliverables`: Generated AI PDF digital deliverables ready for download.
  5. `security`: Password update (current password plus a current code when a factor is enabled), two-step TOTP enrollment/replacement (password proof → bounded pending secret and `otpauth://` link → code confirmation) and disable with fresh proof, **Download my data** (`GET /api/v1/account/export`, session-scoped JSON attachment), the email-verification/change panel (single-use token; the address changes only after confirmation), and the account-deletion request/cancel flow (`POST/DELETE /api/v1/account/deletion`; 30-day grace, open-commerce blockers, re-authentication). The emailed link lands on `/[locale]/account/verify-email` and confirms with a POST.

### 4.2 Shared Admin & Collaborator Portal (`/[locale]/admin/*`)

- **Directory:** `src/app/[locale]/admin/`
- **i18n Namespaces:** `Admin`, `Collaborator`
- **Role-Scoped Capabilities (`src/modules/auth/permissions.ts`):**
  - **Collaborator Views (`role === "collaborator"`):**
    - `/admin/my-sessions`: Launch Jitsi video room, mark `completed`, mark `no_show` (after 10-min grace period), and record private specialist notes. Hidden/redirects when the per-user booking preference is off. The headless `/api/v1/admin/sessions` list accepts `status`, `from`, `to`, `limit`, and `offset`; `meta.count` is the filtered total, while the page keeps the count-free `PAGE_SIZE + 1` lookahead.
    - `/admin/my-orders`: Strictly operational view of assigned orders (**zero revenue or financial fields exposed**).
    - `/admin/my-calendar`: Weekly recurring availability editor (Mon–Sun) and vacation/date exception manager. Hidden/redirects when the per-user booking preference is off.
    - `/admin/my-profile`: Specialist display name, bio, and specialties editor; hosts the always-reachable booking-preference toggle.
  - **Owner only (`legal:manage`):** `/admin/settings/currency` edits the store denomination
    and per-currency shipping policies using the profile revision. GO LIVE locks the currency;
    a later change requires explicit authorization and confirmation of price review.
    Shipping policies remain editable. No conversion is performed.
  - **Administrator Views (admin or owner):**
    - `/admin`: Store KPIs, revenue metrics, and inventory adjustment controls.
    - `/admin/categories`: Category list/search and create/edit/deactivate forms. Categories carry a canonical name plus optional `es-MX` translation, a slug, parent, sort order, and active state; products require one. A category with products cannot be deactivated (`category_in_use`); the list count includes archived products. Product edit shows a legacy inactive current category for recovery but rejects saving it unchanged.
    - `/admin/products/new`: Create `physical`, `digital`, `booking`, or `service` products with a **required active** category, initial variant/stock, and optional JSON attributes, metadata, images, and purchase-time options. With zero categories the route renders a create-category prerequisite instead of the form; with only inactive categories it renders an activate-category prerequisite that links to `/admin/categories?active=0`. Booking duration, buffer, and assignee configuration are not provided by this form.
    - `/admin/products/import`: Upload CSV/TSV/JSON/NDJSON, preview row-level errors and create/update classification, review the deactivation list, then commit a transactional create/update catalog import (`catalog:manage`; `inventory:manage` for inventory/stock writes). Existing products update by slug/SKU; omitted variants are deactivated only after confirmation. Category values resolve by slug, canonical/localized name, or slugified name (descriptions never match); unknown/ambiguous/inactive values block the preview, unknown values list the available categories, and unresolved values get a per-value mapping select. Rows without a category use an explicit default selected in the wizard; changing either selection requires a fresh preview before Import re-enables, and both reset on a new file and after commit. Zero categories blocks the wizard with a create-category link; only inactive categories blocks it with an activate-category link. The product list links to it beside New Product.
    - `/admin/orders`: All store orders with specialist assignment dropdown.
    - `/admin/bookings`: All store consultations with specialist reassignment (`<AdminBookingActions />`). `/admin/sessions` reports booking-overlap conflicts inline when staff reassigns a session or changes it to an active status; the database rejects the mutation and preserves the existing row.
    - `/admin/users`: User directory and governed role management; `users:manage` gates per-user and global session revocation controls. Global revocation includes the acting session but cannot prevent a sign-in already in progress from issuing a new session. Mutations are audited server-side.
    - `/admin/jobs`: Durable PostgreSQL job queue inspector.
    - `/admin/settings/configuration`: Admin/owner configuration by tier (`settings:manage`). `SettingsForm` submits edits or explicit resets only. An unreadable baseline shows a retry instead of editable defaults. Stale fields require review; a lost response requires reloading to confirm the values. A committed save with a refresh error offers refresh only. See [ADMIN_SPEC](./ADMIN_SPEC.md).
    - `/admin/arco`: Data-subject (ARCO) request inbox (`privacy:manage`). Records offline/email requests, lists access/rectification/cancellation/opposition requests with 20+15 business-day anchors, overdue highlighting, state transitions, and response summaries; every create/update writes an audit row, but the inbox does not display an audit history. Rectification requests open `/admin/arco/[id]/rectify` for staff-mediated correction of open order/booking contact data. `/admin/arco/templates` shows the approved response wording. Account holders create their own requests through `GET/POST /api/v1/account/privacy-requests`. Retention loads legal holds and skips held entities; the inbox does not yet expose a hold control.

**Shared portal composition (ISS-203):** `admin/layout.tsx` builds the role-aware
navigation once and renders one `AdminShell`; the shell receives already-filtered
links as props and never queries the database or makes authorization decisions.
Navigation is grouped **Overview → Catalog → Sales & Bookings → Customers &
Communication → Operations (collapsible) → Account**, with owner governance in a
labelled secondary group; the client nav list marks the current route with
`aria-current` (ISS-215).
Admin screen pages use `AdminTemplate` (`page-header` → optional
`toolbar` → `content`); `/admin/bookings` is a redirect-only alias, not a screen.
Create forms and the first-run wizard keep their route-specific content inside
that shared page contract. Routes own capability checks, data, query windows and
state decisions; `AdminDataTable`, `AdminFilterBar`, `AdminEmptyState`, `AdminFormSection`,
`AdminStatCard` and `AdminStatusBadge` are presentation contracts. Lists expose
loading/error/empty recovery, a route-owned pagination footer and stable table
semantics. Page structure, density and collaborator revenue contracts are specified
in [`ADMIN_SPEC.md`](./ADMIN_SPEC.md).

Density is root-scoped (`<html data-density="comfortable|compact">`), with a
`DensitySwitch` in admin-shell utilities. Selecting Compact updates the root
attribute and persists the `commerce_theme_density` cookie; no page or surface
accepts a separate density prop. Account uses `AccountSurface`, auth uses
`AuthTemplate`, and neither is nested inside admin chrome.

---

## 5. Layout Customization: Screen and Slot Overrides

Theme presets provide visual token values only. They cannot hide, reorder, or select page regions.
The legacy `ThemePreset.layout` composition field is removed; layout tokens live separately in
`ThemePreset.layoutTokens`. To change a storefront layout, choose the narrowest applicable override
while keeping route behavior and business rules intact:

- Use a typed `StorefrontSlotName` override to customize one region while the contracted screen keeps
  its order and states.
- Use a `CommerceScreensPack` when replacing a complete page surface. The screen receives its typed
  props plus the route fallback as `children` (unless the route supplied explicit children) and must
  preserve the route's data, navigation, SEO, consent, legal, checkout, inventory, and booking
  contracts. `OrderConfirmationScreen` additionally receives public deliverable metadata; rendering
  `children` retains the authorized download actions.

To replace one region without editing the route file:

```tsx
import { registerSlotOverride } from "@/themes";

function CustomEditorialHero({ title, subtitle }: { title: string; subtitle: string }) {
  return (
    <section className="bg-surface-elevated px-page-x py-section text-center text-fg-default">
      <h1 className="font-display text-5xl font-semibold tracking-tight">{title}</h1>
      <p className="mt-4 text-lg text-fg-muted">{subtitle}</p>
    </section>
  );
}

// Register from a statically bundled ThemePack during app initialization:
registerSlotOverride("HeroSection", CustomEditorialHero);
```

A full-page implementation belongs in a typed `CommerceScreensPack` (`src/themes/screen-registry.tsx`),
registered through the static screen-pack activation path. Do not add page-composition booleans or
visibility flags to a token preset.

## 6. SEO, Structured Data & Discovery (`ISS-114`)

Search/discovery is a first-class storefront concern. Everything below is
locale-aware (by default `/en` and `/es-MX`; see the public URL contract) and
honors the canonical base URL from `siteUrl()` (`APP_URL` → `NEXT_PUBLIC_APP_URL`
→ `http://localhost:3000`, no trailing slash) in `src/modules/seo/site-url.ts`
— the single source of truth for absolute URLs (SEO-AC-06).

### 6.1 Metadata contract (`generateMetadata`)

- **Shared builder:** `buildPageMetadata({ locale, path, title, description?, images?, type? })`
  in `src/modules/seo/metadata.ts` returns a Next `Metadata` object with:
  - `alternates.canonical` — absolute public URL for the current locale.
  - `alternates.languages` — one hreflang entry per routed locale **plus**
    `x-default` (pointing at the default locale).
  - `openGraph` — `type` (default `website`), `url`, `siteName` (from
    `brandConfig.name`), `title`, `description`, `locale` (e.g. `es_MX`),
    `alternateLocale` for other enabled locales only, and absolutized `images`.
  - `twitter` — `card` switches to `summary_large_image` when images exist,
    otherwise `summary`; plus `title`, `description`, `images`.
- **PDP** (`/[locale]/products/[slug]`): title = product title, description =
  product description, images = product image URLs. Archived/unknown slugs
  return empty metadata (the page 404s via `notFound()`).
- **Legal** (`/terms`, `/privacy`, `/cookies`, `/shipping`, `/refunds`,
  `/accessibility`): title and description come from the resolved
  `legal_documents` bundle, never duplicated into `messages/*.json` (ADR-032).
  Each page emits a canonical and one hreflang entry per enabled locale plus `x-default`.
- **Cart/auth** (`/cart`, `/login`, `/register`): explicit
  `robots: { index: false, follow: false }`; a shared URL must not be indexed even
  though robots.txt also disallows it.
- **Catalog** (`/[locale]/catalog`): title/description from the `Catalog`
  namespace; the canonical is the **unfiltered** `/[locale]/catalog` so faceted
  `?q=&category=&attr_*` URLs do not fragment indexability.

### 6.2 JSON-LD (structured data)

Pure, unit-tested builders live in `src/modules/seo/json-ld.ts` (no DB/Next
imports). All emit an explicit `@context: "https://schema.org"`.

- **Placement:** rendered as a raw inline `<script type="application/ld+json">`
  (not `next/script`) so the markup is guaranteed to be present in the SSR HTML
  for crawlers and rich-snippet validators. Payloads pass through
  `serializeJsonLd`, which escapes `<` as `\u003c` so a merchant-supplied value
  containing `</script>` can never break out of the tag.
- **PDP** uses `productPageJsonLd({ product, breadcrumb })` → a single
  `@graph` of **Product** (with nested **Offer** per variant) + **BreadcrumbList**
  (Home → Catalog → Product). Offer `price` is derived **only** from the
  variant's `priceInCents` (minor → major units); the display-only
  `compareAtPriceInCents` sale price is **never** emitted as an offer price.
  `availability` is `InStock` when `availableStock > 0`, else `OutOfStock`
  (SEO-AC-02).
- **Catalog** uses `itemListJsonLd(products)` → an **ItemList** over the visible
  grid with sequential `position` and absolute, canonical product URLs.

### 6.3 Sitemap & robots

- **`src/app/sitemap.ts`** (`MetadataRoute.Sitemap`): DB-driven at runtime.
  Emits the home, catalog, institutional and six legal URLs plus one entry per
  **non-archived** product PDP for **every** routed locale, each with
  `lastModified` from `products.updated_at` (product routes only) and
  `alternates.languages` hreflang parity (SEO-AC-01).
- **`src/app/robots.ts`** (`MetadataRoute.Robots`): allows `/`, disallows the
  sensitive routes (`/admin`, `/api`, `/checkout`, `/login`, `/account`,
  `/orders`, `/cart`, `/register`) expanded across every routed locale **and**
  an unprefixed fallback (deduplicated when `never`), and
  references the sitemap. Never exposes admin/API/order/booking internals.
  `Host` is not emitted (Yandex-only; no target market needs it).
- **`/spec` and `/spec/agent`** are public-but-not-indexed when
  `runtime.specPublicEnabled` is true: both send `X-Robots-Tag: noindex` instead
  of a robots `Disallow`, because blocking the crawl would prevent the header
  from being read. When the setting is false the routes stay auth-gated
  (401/403).

### 6.4 Newsletter lead capture

The default landing `NewsletterSection` (`featureFlags.enableNewsletter`) posts the email,
`source=footer` (legacy analytics value), locale and explicit privacy acceptance to
`subscribeNewsletterAction`. A filled honeypot silently drops the request. For normal
submissions the action rejects missing acceptance with `consent_required`, keeping the
email editable. A valid correction records the server-resolved version of the localized
notice. The control starts unchecked; visiting the link is not an opt-in.

The [communications contract](../domains/communications.md#newsletter-lifecycle)
covers normalization, rate limits, duplicate and repeat signup, unsubscribe and mail.
`subscribed` and `resubscribed` show the welcome status; `duplicate` has its own copy.
`invalid`, `rate_limited` and `error` do not show success. Keep labels, link and
refusal text in `Home.newsletter*` in both languages. Never log the address.

## 7. Admin Commerce Screens (`ISS-117` Phase 1 + `ISS-116` Prompts tab)

Shipped admin surfaces (all server components; capability re-checked per page —
see `ADMIN_SPEC.md`):

### 7.1 Orders (`/admin/orders`, `/admin/orders/[orderNumber]`)

List: status filter + search over order number and customer email; per-row
assign (`assignOrderAction`) and status (`updateOrderStatusAction`) controls.
Detail: the immutable purchase snapshot — line items with `options_snapshot`
(ISS-115 selections + price deltas), shipping/billing address snapshots, payment
records (provider/status/amount), and linked bookings — plus mark-fulfilled,
cancel, and assign actions. Refunds remain manual at the payment provider until
the payout integration lands; the detail page says so.

### 7.2 Products (`/admin/products`, `/admin/products/[id]/edit`)

List: search, productType/archive filters, stock badges highlighted at or below
`storeConfig.inventory.lowStockThreshold`. Edit: tab container with
_Details_ (scalars, attributes, variants, customization options — nested rows
serialized as JSON hidden fields consumed by `updateProductAction`), _Images_
(the [product gallery](../guides/HEADLESS-API.md#product-images), limited to ten images
per product regardless of UUID casing) and _Prompts_ (§7.3). A 202 removes the
row and announces pending file cleanup; a 204 announces removal. Check the
gallery on an unconfirmed response. Variants are reconciled, never deleted;
omitted variants are deactivated.

### 7.3 Prompts tab (`ISS-116`)

Renders the 5 deterministic drafts from `buildMarketingPrompts`
(`seo-meta-description`, `short-ad-copy`, `long-form-description`,
`email-announcement`, `bullet-features`) in the active locale (en / es-MX), each
with copy-to-clipboard (secure-context API + select-all fallback) and
download-as-`.txt`. Drafts embed merchant-supplied product text verbatim and are
rendered as plain text (no `dangerouslySetInnerHTML`); no LLM, no network, no new
tables. Capability: `catalog:manage`, enforced server-side in the page and the
actions.

## 7. Owner legal routes and required checkout consent (ISS-126)

- `/{locale}/admin/settings/legal`: owner-only Identity/Jurisdiction/Documents/
  Readiness tabs, structured draft editing, unsaved safe preview, explicit saved-
  version review/publication, archive, explicit **Restore to draft**, immutable
  publication/withdrawal history and conflict errors. Restore is audited/CAS-guarded,
  increments version and requires a new reviewed publication.
- `/{locale}/admin/compliance`: owner-only read-only both-locale checks with
  field/document edit links. Each page checks the current session capability
  before legal reads; admin/customer/collaborator cannot open either route.
- MX activation renders the statutory merchant identity outside the Footer slot
  and uses Spanish-primary bilingual drafts; disabling restores base selection.
  Unknown settings/outages retain an explicit unavailable-identity region with
  pending fields, including on cold starts; unknown is never treated as MX off.
- Checkout uses `components/consent/legal-consent.tsx`: two unchecked required
  controls with separate labels and locale-specific policy links connected by
  `aria-describedby`; opening a link must not toggle consent. Native validation is only a
  convenience: web action/shared service/API enforce both acceptances on server.
  Web errors return `?consent=consent_required|legal_unavailable` with localized
  text. API missing/false acceptance is 422; unknown/unready live state is 503.
- Server derives active document IDs/time; client versions are ignored. Known
  demo explicitly labels acceptance as demo-only. Product and booking checkout
  persist the same three order consent columns. Settled/pending replay retains
  them even if today's legal state is unready; only new orders resolve current
  readiness/versions. Acceptance and order-input validation still apply first.
- Custom checkout screens must retain these controls and call the shared server
  path. A theme cannot bypass server validation. Consent does not enable marketing.

Review and deployment procedure: `docs/guides/LEGAL-COMPLIANCE.md`.

## Admin browse pagination and detail status (ISS-203 / PR #141)

Admin browse lists use route-owned, filter-preserving server pagination: 25 visible
rows plus one lookahead, deterministic ID tie-breakers, and independent `page` /
`failedPage` windows for jobs and deliverables. Valid page values clamp at
`MAX_PAGE = 40_000` (offset ≤ 999,975); malformed, repeated, non-positive or unsafe
values normalize to page 1. At the cap, when the lookahead proves more rows exist,
a labelled `role="status"` notice replaces Next. This is an explicit depth limit,
not a successful empty result. Search/filter controls reach older rows only
when their predicates reduce the matching set. `/admin/contact` has status tabs
but no within-status search, so a status bucket with more than one million
messages remains capped. Current paginated views without operator-controlled
search/filter are `/admin/users`, `/admin/inventory`, `/admin/newsletter`,
`/admin/jobs` (recent and failed), `/admin/deliverables` (generated and failed
generations), `/admin/my-orders`, `/admin/my-sessions`, `/admin/my-calendar`
exceptions, and `/admin/customers/[id]` histories. If any such scoped result
needs rows beyond the cap, add a route-owned filter or cursor pagination before
approaching the bound. A true beyond-last page below the cap keeps the normal
empty state and Previous.
The bound and 13 measured browse indexes are documented in
[ADR-039](../adr/ADR-039-admin-pagination-work-bound.md); the performance budget
comes from a local PostgreSQL 16.16 benchmark and is not a production-latency
claim. See the route inventory and explicit bounded-preview/editor exceptions in
`docs/planning/ISS-203-LIST-INVENTORY.md` and the AC-02 closeout evidence.
Changing a filter resets its page. Pager links disable prefetch so pending client
navigation reaches the route's loading boundary.

List pages own Suspense boundaries; do not put inherited loading fallbacks above
customer, order or product detail lookups. Authorization and existence checks must
finish before streaming to preserve HTTP 404. The PDP has no route-level
`loading.tsx`: the page performs a cheap existence check, calls `notFound()` for
unknown/archived slugs, and only then renders the heavy read inside a
`<Suspense>` with `PdpSkeleton`. Route-level streaming commits the status before
guards run, so a loading boundary above the guard would turn a missing product
into a 200. Customer history streams only after the customer lookup. Generic
translated error recovery refreshes server data and resets the boundary in a
transition, without exposing SQL or private data.

The Users route likewise resolves `users:manage` before returning its list boundary;
it has no inherited loading fallback, so collaborator denial retains HTTP 307.

The same pre-stream capability rule applies to products, orders, customers,
inventory, jobs, newsletter, deliverables, sessions, contact and LLM costs. Their
route guard resolves before the page-local loading boundary; segment loading
must not wrap denial. Preserve existing redirect destinations (inventory: login;
other capability denials: admin), data queries, scoped pagination and frozen props.

Booking actions return fixed failure messages for unexpected errors rather than raw provider or database diagnostics.
