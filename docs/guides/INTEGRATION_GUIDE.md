# Commerce Starter — Downstream Project Integration Guide (`INTEGRATION_GUIDE.md`)

**Version:** 1.0.0  
**Target Audience:** Full-Stack Engineers, Agency Teams, and AI Coding Agents

---

## 1. Choosing Your Integration Pattern

Commerce Starter is architected as a **modular monolith** with strict boundaries between `src/modules/*` (headless domain logic), `src/themes/*` (design tokens & slot registry), and `src/app/*` (Next.js 16 App Router views). You can integrate it into new or existing systems using one of three patterns:

| Pattern | Best For | Effort | What You Reuse |
| :--- | :--- | :--- | :--- |
| **A. White-Label Fork / Template** | New standalone stores, SaaS storefronts, consultancy portals | **15 mins** | 100% of the repo; customize `store.config.ts` and theme preset |
| **B. Monorepo / Route-Group Mount** | Adding commerce & booking to an existing Next.js 16 app | **1–2 hours** | Copy `src/modules`, `src/infrastructure`, `src/themes`, and mount routes |
| **C. Headless Domain Modules** | Custom UI (e.g., Mobile app, custom React/Canvas frontend) | **2–4 hours** | Import `src/modules/booking`, `auth`, `pricing`, `collaborators` directly |

---

## 2. Pattern A: White-Label Standalone Store (Recommended)

> **Pulling starter updates later?** Each copy becomes its own repository. Keep this starter as an
> `upstream` remote and merge tagged releases (`v*`) — never `main`. The current anchor is
> [`STARTER_VERSION`](../../STARTER_VERSION) (`0.1.2`). Full procedure:
> [`STARTER-UPGRADES.md`](./STARTER-UPGRADES.md). For the complete fork-to-production runbook
> (repo, Vercel, domain, secrets, first release, theme), see
> [`FORK-TO-PRODUCTION.md`](./FORK-TO-PRODUCTION.md).

### Step 1: Clone & Configure Environment

Keep the default bilingual page URLs unless deliberately testing a
[one-language build](../../README.md#storefront-language-and-page-urls).
Apply the same profile to browser links, server redirects, mail and metadata;
never prefix a transport endpoint. Review the [release decision](../operations/DEPLOYMENT.md#storefront-language-rollout-275)
before changing production configuration.
1. Clone this repository into your new project directory.
2. Copy `.env.example` to `.env.local` (never overwrite existing production secrets) and configure:
   - `DATABASE_URL`: PostgreSQL 16 connection string.
   - `S3_ENDPOINT`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_BUCKET_NAME`: MinIO, AWS S3, or Cloudflare R2.
   - `EMAIL_PROVIDER`: Mailpit HTTP (local) or Resend (production). See [email providers](EMAIL-PROVIDERS.md).
   - `JITSI_BASE_URL`: Defaults to `https://meet.jit.si` (or your self-hosted Jitsi domain).

### Step 2: Customize Brand, Policy, Features, Navigation & Theme
Edit the focused config modules: `src/config/brand.ts`, `src/config/policy.ts` (inventory
thresholds), `src/config/features.ts`, `src/config/navigation.ts`, and `src/config/theme.ts`.
`src/config/store.config.ts` remains a compatibility aggregate; its static shipping threshold is
`null`. Use the [store currency profile](../../README.md#store-currency-and-legacy-upgrades),
not a theme constant. Pass the matching policy and currency to `CartProvider` and
`PromoBar`. Follow the [layout instructions](#step-3-mount-storefront--portal-routes)
for the cookie presence and status-page flags.
When a product price has no currency, omit `Money` or show localized unavailable copy.

Set optional `brandConfig.contactHours` only for languages with approved public
copy, including the time zone. There is no default. Keep governed policy text
in the legal editor; the starter's compatibility badges and return window are
not approvals. Render only the configured checkout provider name. Supply a
reviewed currency/policy pair before announcing a shipping threshold. See the
[display contract](../specs/PAGES_SPEC.md#public-shopping-information).

Keep the unfiltered catalog link in `footerShopLinks`. Category promotions are derived from
active categories with named, non-archived products, not `navigation.ts`. Supply the typed
category data to overrides; no demo slugs, availability promise or extra env setting is needed.

Use the display order from the catalog loader, including active options with no stock.
`ProductDetailScreen` gets active variants only. A price can remain when that list is
empty: retain the product link but never create an add action, booking or offer from it.

When mounting checkout, keep `CheckoutForm`, its blocked state and consent controls.
Handle `{ fieldError: "country" }` and `{ fieldError: "variant", sku }` before
payment navigation. The [headless contract](HEADLESS-API.md#checkout)
requires an assigned two-letter country code on shipping and on any supplied billing address.

Set the active theme preset in `src/config/theme.ts`:
~~~ts
export const activeThemeConfig = {
  activeTheme: "warm-editorial", // "minimal-mono" | "warm-editorial" | "cyber-modern"
  /** Bundled packs activated at server start; THEME_PACKS env overrides this for tests. */
  themePacks: [] as string[],
};
~~~
The preset must be in the generated bundle and the closed cookie allowlist before it can be selected —
see [`THEMING_SPEC.md` §4](../specs/THEMING_SPEC.md). There is no runtime-preview flag: previewing a
theme means selecting an allowlisted ID (the switch is server-rendered, not a dev-mode overlay).

**`atelier-sample` is a pack, not a core preset.** Its preset is registered only when the pack is
activated. Select it by pack name; `activeTheme` remains the unlocked default:

~~~ts
export const activeThemeConfig = {
  activeTheme: "minimal-mono",
  themePacks: ["atelier-sample"],
};
~~~
A nonblank `THEME_PACKS` replaces that list. Restart the server. The first selected
preset pack overrides a conflicting `commerce_theme` cookie and prevents client
preset changes without erasing the cookie. Verify `data-theme="atelier-sample"`
and the hero override together. Mode and density remain configurable. No pack or
only `editorial-reference` leaves theme switching enabled. Setting `activeTheme`
to the sample **without** its pack silently falls back to `minimal-mono` when
there is no valid cookie.
To import a pack instead of using a bundled preset, follow
[`THEME_IMPORT_PROMPT.md`](../prompts/THEME_IMPORT_PROMPT.md); `theme:import` validates but does not
register, so bundling is the reviewed step.

### Step 3: Replace Brand Logo & Translations
- **Logo:** Customize `src/components/layout/brand-logo.tsx` or register a `BrandLogo` override.
- **Copy & Translations:** Update `messages/en.json` and `messages/es-MX.json`. Run `npm run test:unit` to verify 100% bilingual key parity via `tests/unit/i18n.test.ts`.

### Step 4: Provision Database & Seed Initial Accounts
Follow the [migration and seed steps](../../README.md#3-run-migrations--seed-data) on a verified
local database. Demo accounts are not production credentials. For a live store follow the
[owner bootstrap](../../README.md#roles-and-owner-bootstrap-iss-124) instead. Review the currency
before pricing products. New checkout requires both shipping policy and provider support.

---

## 3. Pattern B: Mounting into an Existing Next.js 16 Monorepo

If you already have an existing Next.js 16 application and want to embed the Commerce & Consultation Booking engine:

### Step 1: Copy Domain & Infrastructure Layers
Copy the following directories into your host Next.js project:
- `src/infrastructure/db/*` (Drizzle schema and PostgreSQL client)
- `src/modules/*` (including `auth`, `booking`, `cart`, `checkout`, `orders`, `payments`, `store-currency` and their dependencies)
- `src/themes/*` (Token presets and slot registry)
- `src/app/actions/*` (Server Actions for auth, commerce, booking, contact, portal)
- `src/app/guest-cart.ts` (server-only web receipt and cookie lookup)

### Step 2: Merge Database Schema
Review the complete `src/infrastructure/db/schema.ts` and journaled migrations, including
`store_currency_settings`, `orders.payment_provider` and `bookings.cart_item_id`. Do not
copy a subset of tables or push a schema over a live database. Follow the
[migration and rollback guide](DATABASE-MIGRATIONS.md).

### Step 3: Mount Storefront & Portal Routes
Mount the route handlers under your localized App Router tree (`src/app/[locale]/...`) or under a dedicated `/store` prefix. Wrap the mounted layout with `<ThemeProvider>` and `<CartProvider>`.

Pass `CartProvider` the explicit `storeCurrency` and `shippingPolicy`, the guest
cookie's **presence** (`hasSession`), and `statusRoute` to skip reconciliation
on the incident page. Do not pass the cookie value. Reuse the drawer and cart
feedback with the [saved-line contract](../specs/PAGES_SPEC.md#33b-cart-localecart).
Use the receipt's `replay` flag to omit a fresh shipping quote for an existing
attempt. It does not authorize access to an order. After checkout, refetch
rather than clearing on return: increments can have new line IDs.
An API frontend must instead retain the ID from a successful guest GET and
[resolve identity](HEADLESS-API.md#cart-x-cart-id-never-a-required-cookie) on every request.

## 4. Pattern C: Consuming Headless Modules in Custom Frontends

All core business logic is decoupled from Next.js UI components and can be invoked from custom API routes, tRPC routers, or Server Actions:

### 4.1 Booking holds and settlement

Keep booking and checkout services on the server. For a custom client, use the
[headless example](HEADLESS-API.md#booking-slots--hold--checkout):

1. Query available slots. Reserve the selected UTC interval as the signed-in customer.
2. Add the returned `bookingNumber` with the same variant, quantity one, and the same
   authenticated session. Activity is checked at both steps. Only an explicit
   `holdReleased: true` confirms rollback compensation. Check the current cart and
   booking before retrying an uncertain add; don't repeat the reservation automatically.
3. Submit checkout with explicit consent within the 15-minute hold window. Do not confirm
   on order creation or provider redirect. The [settlement transaction](../domains/booking.md#reservation-and-lifecycle)
   confirms linked pending bookings. An active order changes expiry eligibility.

### 4.2 Role-Based Access & Operational Privacy
~~~ts
import { assertCan } from "@/modules/auth/permissions";
import { collaboratorService } from "@/modules/collaborators/service";

// Verify permission before executing sensitive action
assertCan(currentUser, "orders:view_assigned");

// Fetch strictly non-financial order items assigned to a collaborator
const operationalOrders = await collaboratorService.getAssignedOrdersForCollaborator(currentUser.id);
~~~

### 4.3 Background Cron / Worker Integration
Schedule the durable booking maintenance jobs in your cron runner (Vercel Cron, GitHub Actions, or BullMQ/pg-boss worker):
~~~ts
import { processExpiredPendingBookings, processUpcomingBookingReminders } from "@/modules/booking/jobs";

// Run every 5 minutes:
await processExpiredPendingBookings();   // Only holds older than 15 min with no order or a cancelled order
await processUpcomingBookingReminders(); // Sends -24h and -1h Jitsi reminder emails
~~~

---

## 5. Pre-Deployment Verification Checklist

Run `npm run verify` on disposable fixtures. Its nine stages include type checking,
lint, catalog freshness, design-system and theme checks, unit and integration suites,
the production build, Chromium journeys and both theme-pack runs. For storefront URL
changes also run `npm run test:e2e:locales` separately. Neither proves live payment
processing. See the [verification standard](../agent-workflow/VERIFICATION-STANDARD.md).
