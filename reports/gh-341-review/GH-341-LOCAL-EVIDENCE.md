# command: npm run test:e2e:locales && env NEXT_PUBLIC_STOREFRONT_LOCALES=en NEXT_PUBLIC_LOCALE_PREFIX=always LOCALES=es-MX DEFAULT_LOCALE=es-MX node_modules/.bin/vitest run tests/unit/catalog-browse-filters.test.ts tests/unit/components/form-controls.test.tsx tests/unit/contact-newsletter-actions.test.ts tests/unit/api-locale.test.ts --reporter=verbose && env NEXT_PUBLIC_STOREFRONT_LOCALES=es-MX NEXT_PUBLIC_LOCALE_PREFIX=never LOCALES=en DEFAULT_LOCALE=en node_modules/.bin/vitest run tests/unit/catalog-browse-filters.test.ts tests/unit/components/form-controls.test.tsx tests/unit/contact-newsletter-actions.test.ts tests/unit/api-locale.test.ts --reporter=verbose
# revision: ea8a344 (dirty: main integration, tracked content matches tree 3aea30091c01a8db9dcfb656faf9af69b87e3e83 for command 1, 81de1817d7988a6168bfb6dd9204390e73aee601 for commands 2 and 3; separate untracked issue draft)
# runner: sandbox
# date: 2026-12-14T01:06:11.765Z
# exit: 0

# GH-341 — LOCAL-EVIDENCE

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `npm run test:e2e:locales`
- **date**: 2026-12-14T01:06:11.765Z
- **exit**: 0

```text
> commerce-starter@0.1.0 test:e2e:locales
> bash scripts/i18n/e2e-profiles.sh


--> Storefront locales: en, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 53ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 6.5s
  Running TypeScript ...
  Finished TypeScript in 37.2s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 152ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /_not-found
├ ƒ /[locale]
├ ƒ /[locale]/about
├ ƒ /[locale]/accessibility
├ ƒ /[locale]/account
├ ƒ /[locale]/account/verify-email
├ ƒ /[locale]/admin
├ ƒ /[locale]/admin/arco
├ ƒ /[locale]/admin/arco/[id]/rectify
├ ƒ /[locale]/admin/arco/templates
├ ƒ /[locale]/admin/bookings
├ ƒ /[locale]/admin/categories
├ ƒ /[locale]/admin/categories/[id]/edit
├ ƒ /[locale]/admin/categories/new
├ ƒ /[locale]/admin/compliance
├ ƒ /[locale]/admin/contact
├ ƒ /[locale]/admin/contact/[id]
├ ƒ /[locale]/admin/contact/export
├ ƒ /[locale]/admin/customers
├ ƒ /[locale]/admin/customers/[id]
├ ƒ /[locale]/admin/deliverables
├ ƒ /[locale]/admin/inventory
├ ƒ /[locale]/admin/jobs
├ ƒ /[locale]/admin/llm-costs
├ ƒ /[locale]/admin/my-calendar
├ ƒ /[locale]/admin/my-orders
├ ƒ /[locale]/admin/my-profile
├ ƒ /[locale]/admin/my-sessions
├ ƒ /[locale]/admin/newsletter
├ ƒ /[locale]/admin/newsletter/export
├ ƒ /[locale]/admin/orders
├ ƒ /[locale]/admin/orders/[orderNumber]
├ ƒ /[locale]/admin/products
├ ƒ /[locale]/admin/products/[id]/edit
├ ƒ /[locale]/admin/products/import
├ ƒ /[locale]/admin/products/new
├ ƒ /[locale]/admin/sessions
├ ƒ /[locale]/admin/settings/configuration
├ ƒ /[locale]/admin/settings/currency
├ ƒ /[locale]/admin/settings/legal
├ ƒ /[locale]/admin/setup
├ ƒ /[locale]/admin/users
├ ƒ /[locale]/cart
├ ƒ /[locale]/catalog
├ ƒ /[locale]/checkout
├ ƒ /[locale]/contact
├ ƒ /[locale]/cookies
├ ƒ /[locale]/faq
├ ƒ /[locale]/login
├ ƒ /[locale]/orders/[orderNumber]
├ ƒ /[locale]/owner-setup
├ ƒ /[locale]/privacy
├ ƒ /[locale]/products/[slug]
├ ƒ /[locale]/refunds
├ ƒ /[locale]/register
├ ƒ /[locale]/shipping
├ ƒ /[locale]/status
├ ƒ /[locale]/terms
├ ƒ /[locale]/unsubscribe
├ ƒ /api/csp-report
├ ƒ /api/health
├ ƒ /api/jobs/process
├ ƒ /api/ready
├ ƒ /api/v1/account/bookings
├ ƒ /api/v1/account/bookings/[bookingNumber]/cancel
├ ƒ /api/v1/account/bookings/[bookingNumber]/reschedule
├ ƒ /api/v1/account/deletion
├ ƒ /api/v1/account/deliverables/[id]/download
├ ƒ /api/v1/account/email
├ ƒ /api/v1/account/email-verification
├ ƒ /api/v1/account/email-verification/confirm
├ ƒ /api/v1/account/export
├ ƒ /api/v1/account/orders
├ ƒ /api/v1/account/orders/[orderNumber]
├ ƒ /api/v1/account/privacy-requests
├ ƒ /api/v1/admin/categories
├ ƒ /api/v1/admin/categories/[id]
├ ƒ /api/v1/admin/inventory/[variantId]/adjust
├ ƒ /api/v1/admin/orders
├ ƒ /api/v1/admin/orders/[orderNumber]
├ ƒ /api/v1/admin/orders/[orderNumber]/cancel
├ ƒ /api/v1/admin/orders/[orderNumber]/fulfill
├ ƒ /api/v1/admin/products
├ ƒ /api/v1/admin/products/[id]
├ ƒ /api/v1/admin/products/[id]/images
├ ƒ /api/v1/admin/products/[id]/images/[imageId]
├ ƒ /api/v1/admin/products/[id]/prompts
├ ƒ /api/v1/admin/products/import
├ ƒ /api/v1/admin/products/import/upload
├ ƒ /api/v1/admin/sessions
├ ƒ /api/v1/admin/sessions/[bookingNumber]
├ ƒ /api/v1/admin/sessions/[bookingNumber]/reassign
├ ƒ /api/v1/auth/login
├ ƒ /api/v1/auth/logout
├ ƒ /api/v1/auth/me
├ ƒ /api/v1/auth/register
├ ƒ /api/v1/booking/reserve
├ ƒ /api/v1/booking/slots
├ ƒ /api/v1/cart
├ ƒ /api/v1/catalog/products
├ ƒ /api/v1/catalog/products/[slug]
├ ƒ /api/v1/checkout
├ ƒ /api/v1/contact
├ ƒ /api/v1/errors
├ ƒ /api/v1/newsletter
├ ƒ /api/v1/newsletter/unsubscribe
├ ƒ /api/v1/products/[id]/images/[imageId]
├ ƒ /api/webhooks/conekta
├ ƒ /api/webhooks/stripe
├ ○ /robots.txt
├ ƒ /sitemap.xml
├ ƒ /spec
└ ƒ /spec/agent


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand


> commerce-starter@0.1.0 test:e2e
> playwright test tests/e2e/locale-profiles.spec.ts tests/e2e/storefront-smoke.spec.ts --retries=0


Running 7 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:83:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (5.8s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:247:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (691ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:378:5 › en prefixed › keeps admin and account authorization on canonical URLs (3.5s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:470:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.2s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (264ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (1.1s)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (598ms)

  7 passed (25.0s)

--> Storefront locales: en, prefix: never

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 50ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 2.0s
  Running TypeScript ...
  Finished TypeScript in 6.0s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 117ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /_not-found
├ ƒ /[locale]
├ ƒ /[locale]/about
├ ƒ /[locale]/accessibility
├ ƒ /[locale]/account
├ ƒ /[locale]/account/verify-email
├ ƒ /[locale]/admin
├ ƒ /[locale]/admin/arco
├ ƒ /[locale]/admin/arco/[id]/rectify
├ ƒ /[locale]/admin/arco/templates
├ ƒ /[locale]/admin/bookings
├ ƒ /[locale]/admin/categories
├ ƒ /[locale]/admin/categories/[id]/edit
├ ƒ /[locale]/admin/categories/new
├ ƒ /[locale]/admin/compliance
├ ƒ /[locale]/admin/contact
├ ƒ /[locale]/admin/contact/[id]
├ ƒ /[locale]/admin/contact/export
├ ƒ /[locale]/admin/customers
├ ƒ /[locale]/admin/customers/[id]
├ ƒ /[locale]/admin/deliverables
├ ƒ /[locale]/admin/inventory
├ ƒ /[locale]/admin/jobs
├ ƒ /[locale]/admin/llm-costs
├ ƒ /[locale]/admin/my-calendar
├ ƒ /[locale]/admin/my-orders
├ ƒ /[locale]/admin/my-profile
├ ƒ /[locale]/admin/my-sessions
├ ƒ /[locale]/admin/newsletter
├ ƒ /[locale]/admin/newsletter/export
├ ƒ /[locale]/admin/orders
├ ƒ /[locale]/admin/orders/[orderNumber]
├ ƒ /[locale]/admin/products
├ ƒ /[locale]/admin/products/[id]/edit
├ ƒ /[locale]/admin/products/import
├ ƒ /[locale]/admin/products/new
├ ƒ /[locale]/admin/sessions
├ ƒ /[locale]/admin/settings/configuration
├ ƒ /[locale]/admin/settings/currency
├ ƒ /[locale]/admin/settings/legal
├ ƒ /[locale]/admin/setup
├ ƒ /[locale]/admin/users
├ ƒ /[locale]/cart
├ ƒ /[locale]/catalog
├ ƒ /[locale]/checkout
├ ƒ /[locale]/contact
├ ƒ /[locale]/cookies
├ ƒ /[locale]/faq
├ ƒ /[locale]/login
├ ƒ /[locale]/orders/[orderNumber]
├ ƒ /[locale]/owner-setup
├ ƒ /[locale]/privacy
├ ƒ /[locale]/products/[slug]
├ ƒ /[locale]/refunds
├ ƒ /[locale]/register
├ ƒ /[locale]/shipping
├ ƒ /[locale]/status
├ ƒ /[locale]/terms
├ ƒ /[locale]/unsubscribe
├ ƒ /api/csp-report
├ ƒ /api/health
├ ƒ /api/jobs/process
├ ƒ /api/ready
├ ƒ /api/v1/account/bookings
├ ƒ /api/v1/account/bookings/[bookingNumber]/cancel
├ ƒ /api/v1/account/bookings/[bookingNumber]/reschedule
├ ƒ /api/v1/account/deletion
├ ƒ /api/v1/account/deliverables/[id]/download
├ ƒ /api/v1/account/email
├ ƒ /api/v1/account/email-verification
├ ƒ /api/v1/account/email-verification/confirm
├ ƒ /api/v1/account/export
├ ƒ /api/v1/account/orders
├ ƒ /api/v1/account/orders/[orderNumber]
├ ƒ /api/v1/account/privacy-requests
├ ƒ /api/v1/admin/categories
├ ƒ /api/v1/admin/categories/[id]
├ ƒ /api/v1/admin/inventory/[variantId]/adjust
├ ƒ /api/v1/admin/orders
├ ƒ /api/v1/admin/orders/[orderNumber]
├ ƒ /api/v1/admin/orders/[orderNumber]/cancel
├ ƒ /api/v1/admin/orders/[orderNumber]/fulfill
├ ƒ /api/v1/admin/products
├ ƒ /api/v1/admin/products/[id]
├ ƒ /api/v1/admin/products/[id]/images
├ ƒ /api/v1/admin/products/[id]/images/[imageId]
├ ƒ /api/v1/admin/products/[id]/prompts
├ ƒ /api/v1/admin/products/import
├ ƒ /api/v1/admin/products/import/upload
├ ƒ /api/v1/admin/sessions
├ ƒ /api/v1/admin/sessions/[bookingNumber]
├ ƒ /api/v1/admin/sessions/[bookingNumber]/reassign
├ ƒ /api/v1/auth/login
├ ƒ /api/v1/auth/logout
├ ƒ /api/v1/auth/me
├ ƒ /api/v1/auth/register
├ ƒ /api/v1/booking/reserve
├ ƒ /api/v1/booking/slots
├ ƒ /api/v1/cart
├ ƒ /api/v1/catalog/products
├ ƒ /api/v1/catalog/products/[slug]
├ ƒ /api/v1/checkout
├ ƒ /api/v1/contact
├ ƒ /api/v1/errors
├ ƒ /api/v1/newsletter
├ ƒ /api/v1/newsletter/unsubscribe
├ ƒ /api/v1/products/[id]/images/[imageId]
├ ƒ /api/webhooks/conekta
├ ƒ /api/webhooks/stripe
├ ○ /robots.txt
├ ƒ /sitemap.xml
├ ƒ /spec
└ ƒ /spec/agent


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand


> commerce-starter@0.1.0 test:e2e
> playwright test tests/e2e/locale-profiles.spec.ts tests/e2e/storefront-smoke.spec.ts --retries=0


Running 7 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:83:5 › en omitted › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.6s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:247:5 › en omitted › serves canonical pages, preserves legacy queries and rejects disabled paths (875ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:378:5 › en omitted › keeps admin and account authorization on canonical URLs (3.3s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:470:5 › en omitted › sends the chosen language and a working canonical opt-out link via local Mailpit (1.2s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (49ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (829ms)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (544ms)

  7 passed (22.4s)

--> Storefront locales: es-MX, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 63ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1083ms
  Running TypeScript ...
  Finished TypeScript in 5.0s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 120ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /_not-found
├ ƒ /[locale]
├ ƒ /[locale]/about
├ ƒ /[locale]/accessibility
├ ƒ /[locale]/account
├ ƒ /[locale]/account/verify-email
├ ƒ /[locale]/admin
├ ƒ /[locale]/admin/arco
├ ƒ /[locale]/admin/arco/[id]/rectify
├ ƒ /[locale]/admin/arco/templates
├ ƒ /[locale]/admin/bookings
├ ƒ /[locale]/admin/categories
├ ƒ /[locale]/admin/categories/[id]/edit
├ ƒ /[locale]/admin/categories/new
├ ƒ /[locale]/admin/compliance
├ ƒ /[locale]/admin/contact
├ ƒ /[locale]/admin/contact/[id]
├ ƒ /[locale]/admin/contact/export
├ ƒ /[locale]/admin/customers
├ ƒ /[locale]/admin/customers/[id]
├ ƒ /[locale]/admin/deliverables
├ ƒ /[locale]/admin/inventory
├ ƒ /[locale]/admin/jobs
├ ƒ /[locale]/admin/llm-costs
├ ƒ /[locale]/admin/my-calendar
├ ƒ /[locale]/admin/my-orders
├ ƒ /[locale]/admin/my-profile
├ ƒ /[locale]/admin/my-sessions
├ ƒ /[locale]/admin/newsletter
├ ƒ /[locale]/admin/newsletter/export
├ ƒ /[locale]/admin/orders
├ ƒ /[locale]/admin/orders/[orderNumber]
├ ƒ /[locale]/admin/products
├ ƒ /[locale]/admin/products/[id]/edit
├ ƒ /[locale]/admin/products/import
├ ƒ /[locale]/admin/products/new
├ ƒ /[locale]/admin/sessions
├ ƒ /[locale]/admin/settings/configuration
├ ƒ /[locale]/admin/settings/currency
├ ƒ /[locale]/admin/settings/legal
├ ƒ /[locale]/admin/setup
├ ƒ /[locale]/admin/users
├ ƒ /[locale]/cart
├ ƒ /[locale]/catalog
├ ƒ /[locale]/checkout
├ ƒ /[locale]/contact
├ ƒ /[locale]/cookies
├ ƒ /[locale]/faq
├ ƒ /[locale]/login
├ ƒ /[locale]/orders/[orderNumber]
├ ƒ /[locale]/owner-setup
├ ƒ /[locale]/privacy
├ ƒ /[locale]/products/[slug]
├ ƒ /[locale]/refunds
├ ƒ /[locale]/register
├ ƒ /[locale]/shipping
├ ƒ /[locale]/status
├ ƒ /[locale]/terms
├ ƒ /[locale]/unsubscribe
├ ƒ /api/csp-report
├ ƒ /api/health
├ ƒ /api/jobs/process
├ ƒ /api/ready
├ ƒ /api/v1/account/bookings
├ ƒ /api/v1/account/bookings/[bookingNumber]/cancel
├ ƒ /api/v1/account/bookings/[bookingNumber]/reschedule
├ ƒ /api/v1/account/deletion
├ ƒ /api/v1/account/deliverables/[id]/download
├ ƒ /api/v1/account/email
├ ƒ /api/v1/account/email-verification
├ ƒ /api/v1/account/email-verification/confirm
├ ƒ /api/v1/account/export
├ ƒ /api/v1/account/orders
├ ƒ /api/v1/account/orders/[orderNumber]
├ ƒ /api/v1/account/privacy-requests
├ ƒ /api/v1/admin/categories
├ ƒ /api/v1/admin/categories/[id]
├ ƒ /api/v1/admin/inventory/[variantId]/adjust
├ ƒ /api/v1/admin/orders
├ ƒ /api/v1/admin/orders/[orderNumber]
├ ƒ /api/v1/admin/orders/[orderNumber]/cancel
├ ƒ /api/v1/admin/orders/[orderNumber]/fulfill
├ ƒ /api/v1/admin/products
├ ƒ /api/v1/admin/products/[id]
├ ƒ /api/v1/admin/products/[id]/images
├ ƒ /api/v1/admin/products/[id]/images/[imageId]
├ ƒ /api/v1/admin/products/[id]/prompts
├ ƒ /api/v1/admin/products/import
├ ƒ /api/v1/admin/products/import/upload
├ ƒ /api/v1/admin/sessions
├ ƒ /api/v1/admin/sessions/[bookingNumber]
├ ƒ /api/v1/admin/sessions/[bookingNumber]/reassign
├ ƒ /api/v1/auth/login
├ ƒ /api/v1/auth/logout
├ ƒ /api/v1/auth/me
├ ƒ /api/v1/auth/register
├ ƒ /api/v1/booking/reserve
├ ƒ /api/v1/booking/slots
├ ƒ /api/v1/cart
├ ƒ /api/v1/catalog/products
├ ƒ /api/v1/catalog/products/[slug]
├ ƒ /api/v1/checkout
├ ƒ /api/v1/contact
├ ƒ /api/v1/errors
├ ƒ /api/v1/newsletter
├ ƒ /api/v1/newsletter/unsubscribe
├ ƒ /api/v1/products/[id]/images/[imageId]
├ ƒ /api/webhooks/conekta
├ ƒ /api/webhooks/stripe
├ ○ /robots.txt
├ ƒ /sitemap.xml
├ ƒ /spec
└ ƒ /spec/agent


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand


> commerce-starter@0.1.0 test:e2e
> playwright test tests/e2e/locale-profiles.spec.ts tests/e2e/storefront-smoke.spec.ts --retries=0


Running 7 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:83:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.7s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:247:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (684ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:378:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (2.9s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:470:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (42ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (1.1s)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (558ms)

  7 passed (21.8s)

--> Storefront locales: es-MX, prefix: never

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 59ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1219ms
  Running TypeScript ...
  Finished TypeScript in 6.2s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 123ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /_not-found
├ ƒ /[locale]
├ ƒ /[locale]/about
├ ƒ /[locale]/accessibility
├ ƒ /[locale]/account
├ ƒ /[locale]/account/verify-email
├ ƒ /[locale]/admin
├ ƒ /[locale]/admin/arco
├ ƒ /[locale]/admin/arco/[id]/rectify
├ ƒ /[locale]/admin/arco/templates
├ ƒ /[locale]/admin/bookings
├ ƒ /[locale]/admin/categories
├ ƒ /[locale]/admin/categories/[id]/edit
├ ƒ /[locale]/admin/categories/new
├ ƒ /[locale]/admin/compliance
├ ƒ /[locale]/admin/contact
├ ƒ /[locale]/admin/contact/[id]
├ ƒ /[locale]/admin/contact/export
├ ƒ /[locale]/admin/customers
├ ƒ /[locale]/admin/customers/[id]
├ ƒ /[locale]/admin/deliverables
├ ƒ /[locale]/admin/inventory
├ ƒ /[locale]/admin/jobs
├ ƒ /[locale]/admin/llm-costs
├ ƒ /[locale]/admin/my-calendar
├ ƒ /[locale]/admin/my-orders
├ ƒ /[locale]/admin/my-profile
├ ƒ /[locale]/admin/my-sessions
├ ƒ /[locale]/admin/newsletter
├ ƒ /[locale]/admin/newsletter/export
├ ƒ /[locale]/admin/orders
├ ƒ /[locale]/admin/orders/[orderNumber]
├ ƒ /[locale]/admin/products
├ ƒ /[locale]/admin/products/[id]/edit
├ ƒ /[locale]/admin/products/import
├ ƒ /[locale]/admin/products/new
├ ƒ /[locale]/admin/sessions
├ ƒ /[locale]/admin/settings/configuration
├ ƒ /[locale]/admin/settings/currency
├ ƒ /[locale]/admin/settings/legal
├ ƒ /[locale]/admin/setup
├ ƒ /[locale]/admin/users
├ ƒ /[locale]/cart
├ ƒ /[locale]/catalog
├ ƒ /[locale]/checkout
├ ƒ /[locale]/contact
├ ƒ /[locale]/cookies
├ ƒ /[locale]/faq
├ ƒ /[locale]/login
├ ƒ /[locale]/orders/[orderNumber]
├ ƒ /[locale]/owner-setup
├ ƒ /[locale]/privacy
├ ƒ /[locale]/products/[slug]
├ ƒ /[locale]/refunds
├ ƒ /[locale]/register
├ ƒ /[locale]/shipping
├ ƒ /[locale]/status
├ ƒ /[locale]/terms
├ ƒ /[locale]/unsubscribe
├ ƒ /api/csp-report
├ ƒ /api/health
├ ƒ /api/jobs/process
├ ƒ /api/ready
├ ƒ /api/v1/account/bookings
├ ƒ /api/v1/account/bookings/[bookingNumber]/cancel
├ ƒ /api/v1/account/bookings/[bookingNumber]/reschedule
├ ƒ /api/v1/account/deletion
├ ƒ /api/v1/account/deliverables/[id]/download
├ ƒ /api/v1/account/email
├ ƒ /api/v1/account/email-verification
├ ƒ /api/v1/account/email-verification/confirm
├ ƒ /api/v1/account/export
├ ƒ /api/v1/account/orders
├ ƒ /api/v1/account/orders/[orderNumber]
├ ƒ /api/v1/account/privacy-requests
├ ƒ /api/v1/admin/categories
├ ƒ /api/v1/admin/categories/[id]
├ ƒ /api/v1/admin/inventory/[variantId]/adjust
├ ƒ /api/v1/admin/orders
├ ƒ /api/v1/admin/orders/[orderNumber]
├ ƒ /api/v1/admin/orders/[orderNumber]/cancel
├ ƒ /api/v1/admin/orders/[orderNumber]/fulfill
├ ƒ /api/v1/admin/products
├ ƒ /api/v1/admin/products/[id]
├ ƒ /api/v1/admin/products/[id]/images
├ ƒ /api/v1/admin/products/[id]/images/[imageId]
├ ƒ /api/v1/admin/products/[id]/prompts
├ ƒ /api/v1/admin/products/import
├ ƒ /api/v1/admin/products/import/upload
├ ƒ /api/v1/admin/sessions
├ ƒ /api/v1/admin/sessions/[bookingNumber]
├ ƒ /api/v1/admin/sessions/[bookingNumber]/reassign
├ ƒ /api/v1/auth/login
├ ƒ /api/v1/auth/logout
├ ƒ /api/v1/auth/me
├ ƒ /api/v1/auth/register
├ ƒ /api/v1/booking/reserve
├ ƒ /api/v1/booking/slots
├ ƒ /api/v1/cart
├ ƒ /api/v1/catalog/products
├ ƒ /api/v1/catalog/products/[slug]
├ ƒ /api/v1/checkout
├ ƒ /api/v1/contact
├ ƒ /api/v1/errors
├ ƒ /api/v1/newsletter
├ ƒ /api/v1/newsletter/unsubscribe
├ ƒ /api/v1/products/[id]/images/[imageId]
├ ƒ /api/webhooks/conekta
├ ƒ /api/webhooks/stripe
├ ○ /robots.txt
├ ƒ /sitemap.xml
├ ƒ /spec
└ ƒ /spec/agent


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand


> commerce-starter@0.1.0 test:e2e
> playwright test tests/e2e/locale-profiles.spec.ts tests/e2e/storefront-smoke.spec.ts --retries=0


Running 7 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:83:5 › es-MX omitted › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (5.8s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:247:5 › es-MX omitted › serves canonical pages, preserves legacy queries and rejects disabled paths (1.1s)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:378:5 › es-MX omitted › keeps admin and account authorization on canonical URLs (3.3s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:470:5 › es-MX omitted › sends the chosen language and a working canonical opt-out link via local Mailpit (1.5s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (175ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (1.4s)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (715ms)

  7 passed (25.5s)

--> Storefront locales: en,es-MX, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 52ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1387ms
  Running TypeScript ...
  Finished TypeScript in 6.2s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 132ms
  Finalizing page optimization ...

Route (app)
┌ ƒ /_not-found
├ ƒ /[locale]
├ ƒ /[locale]/about
├ ƒ /[locale]/accessibility
├ ƒ /[locale]/account
├ ƒ /[locale]/account/verify-email
├ ƒ /[locale]/admin
├ ƒ /[locale]/admin/arco
├ ƒ /[locale]/admin/arco/[id]/rectify
├ ƒ /[locale]/admin/arco/templates
├ ƒ /[locale]/admin/bookings
├ ƒ /[locale]/admin/categories
├ ƒ /[locale]/admin/categories/[id]/edit
├ ƒ /[locale]/admin/categories/new
├ ƒ /[locale]/admin/compliance
├ ƒ /[locale]/admin/contact
├ ƒ /[locale]/admin/contact/[id]
├ ƒ /[locale]/admin/contact/export
├ ƒ /[locale]/admin/customers
├ ƒ /[locale]/admin/customers/[id]
├ ƒ /[locale]/admin/deliverables
├ ƒ /[locale]/admin/inventory
├ ƒ /[locale]/admin/jobs
├ ƒ /[locale]/admin/llm-costs
├ ƒ /[locale]/admin/my-calendar
├ ƒ /[locale]/admin/my-orders
├ ƒ /[locale]/admin/my-profile
├ ƒ /[locale]/admin/my-sessions
├ ƒ /[locale]/admin/newsletter
├ ƒ /[locale]/admin/newsletter/export
├ ƒ /[locale]/admin/orders
├ ƒ /[locale]/admin/orders/[orderNumber]
├ ƒ /[locale]/admin/products
├ ƒ /[locale]/admin/products/[id]/edit
├ ƒ /[locale]/admin/products/import
├ ƒ /[locale]/admin/products/new
├ ƒ /[locale]/admin/sessions
├ ƒ /[locale]/admin/settings/configuration
├ ƒ /[locale]/admin/settings/currency
├ ƒ /[locale]/admin/settings/legal
├ ƒ /[locale]/admin/setup
├ ƒ /[locale]/admin/users
├ ƒ /[locale]/cart
├ ƒ /[locale]/catalog
├ ƒ /[locale]/checkout
├ ƒ /[locale]/contact
├ ƒ /[locale]/cookies
├ ƒ /[locale]/faq
├ ƒ /[locale]/login
├ ƒ /[locale]/orders/[orderNumber]
├ ƒ /[locale]/owner-setup
├ ƒ /[locale]/privacy
├ ƒ /[locale]/products/[slug]
├ ƒ /[locale]/refunds
├ ƒ /[locale]/register
├ ƒ /[locale]/shipping
├ ƒ /[locale]/status
├ ƒ /[locale]/terms
├ ƒ /[locale]/unsubscribe
├ ƒ /api/csp-report
├ ƒ /api/health
├ ƒ /api/jobs/process
├ ƒ /api/ready
├ ƒ /api/v1/account/bookings
├ ƒ /api/v1/account/bookings/[bookingNumber]/cancel
├ ƒ /api/v1/account/bookings/[bookingNumber]/reschedule
├ ƒ /api/v1/account/deletion
├ ƒ /api/v1/account/deliverables/[id]/download
├ ƒ /api/v1/account/email
├ ƒ /api/v1/account/email-verification
├ ƒ /api/v1/account/email-verification/confirm
├ ƒ /api/v1/account/export
├ ƒ /api/v1/account/orders
├ ƒ /api/v1/account/orders/[orderNumber]
├ ƒ /api/v1/account/privacy-requests
├ ƒ /api/v1/admin/categories
├ ƒ /api/v1/admin/categories/[id]
├ ƒ /api/v1/admin/inventory/[variantId]/adjust
├ ƒ /api/v1/admin/orders
├ ƒ /api/v1/admin/orders/[orderNumber]
├ ƒ /api/v1/admin/orders/[orderNumber]/cancel
├ ƒ /api/v1/admin/orders/[orderNumber]/fulfill
├ ƒ /api/v1/admin/products
├ ƒ /api/v1/admin/products/[id]
├ ƒ /api/v1/admin/products/[id]/images
├ ƒ /api/v1/admin/products/[id]/images/[imageId]
├ ƒ /api/v1/admin/products/[id]/prompts
├ ƒ /api/v1/admin/products/import
├ ƒ /api/v1/admin/products/import/upload
├ ƒ /api/v1/admin/sessions
├ ƒ /api/v1/admin/sessions/[bookingNumber]
├ ƒ /api/v1/admin/sessions/[bookingNumber]/reassign
├ ƒ /api/v1/auth/login
├ ƒ /api/v1/auth/logout
├ ƒ /api/v1/auth/me
├ ƒ /api/v1/auth/register
├ ƒ /api/v1/booking/reserve
├ ƒ /api/v1/booking/slots
├ ƒ /api/v1/cart
├ ƒ /api/v1/catalog/products
├ ƒ /api/v1/catalog/products/[slug]
├ ƒ /api/v1/checkout
├ ƒ /api/v1/contact
├ ƒ /api/v1/errors
├ ƒ /api/v1/newsletter
├ ƒ /api/v1/newsletter/unsubscribe
├ ƒ /api/v1/products/[id]/images/[imageId]
├ ƒ /api/webhooks/conekta
├ ƒ /api/webhooks/stripe
├ ○ /robots.txt
├ ƒ /sitemap.xml
├ ƒ /spec
└ ƒ /spec/agent


ƒ Proxy (Middleware)

○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand


> commerce-starter@0.1.0 test:e2e
> playwright test tests/e2e/locale-profiles.spec.ts tests/e2e/storefront-smoke.spec.ts --retries=0


Running 11 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/locale-profiles.spec.ts:83:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (6.1s)
  ✓   2 [chromium] › tests/e2e/locale-profiles.spec.ts:247:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (459ms)
  ✓   3 [chromium] › tests/e2e/locale-profiles.spec.ts:378:5 › en prefixed › keeps admin and account authorization on canonical URLs (4.3s)
  ✓   4 [chromium] › tests/e2e/locale-profiles.spec.ts:470:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.4s)
  ✓   5 [chromium] › tests/e2e/locale-profiles.spec.ts:83:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.9s)
  ✓   6 [chromium] › tests/e2e/locale-profiles.spec.ts:247:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (356ms)
  ✓   7 [chromium] › tests/e2e/locale-profiles.spec.ts:378:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (3.0s)
  ✓   8 [chromium] › tests/e2e/locale-profiles.spec.ts:470:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.6s)
  ✓   9 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (51ms)
  ✓  10 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (1.2s)
  ✓  11 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (627ms)

  11 passed (35.6s)
```

### Command 2

- **command**: `env NEXT_PUBLIC_STOREFRONT_LOCALES=en NEXT_PUBLIC_LOCALE_PREFIX=always LOCALES=es-MX DEFAULT_LOCALE=es-MX node_modules/.bin/vitest run tests/unit/catalog-browse-filters.test.ts tests/unit/components/form-controls.test.tsx tests/unit/contact-newsletter-actions.test.ts tests/unit/api-locale.test.ts --reporter=verbose`
- **date**: 2026-12-14T01:09:54.842Z
- **exit**: 0

```text
RUN  v3.2.7 /home/user/com

 ✓ tests/unit/api-locale.test.ts > API locale precedence (API-I18N-AC-01) > prefers an explicit supported query value, case-insensitively 1ms
 ✓ tests/unit/api-locale.test.ts > API locale precedence (API-I18N-AC-01) > ignores unsupported or malformed explicit values instead of failing 1ms
 ✓ tests/unit/api-locale.test.ts > API locale precedence (API-I18N-AC-01) > resolves query over cookie over Accept-Language over the default 1ms
 ✓ tests/unit/api-locale.test.ts > API locale precedence (API-I18N-AC-01) > negotiates Accept-Language with exact match, then primary subtag, then q order 1ms
 ✓ tests/unit/api-locale.test.ts > API locale precedence (API-I18N-AC-01) > parses junk quality values without throwing 1ms
 ✓ tests/unit/api-locale.test.ts > API locale precedence (API-I18N-AC-01) > reads the same precedence from a real request object 4ms
 ✓ tests/unit/api-locale.test.ts > API locale precedence (API-I18N-AC-01) > keeps the message catalogs independent of the page profile 0ms
 ✓ tests/unit/api-locale.test.ts > API error catalog parity (API-I18N-AC-02) > ships every known code in both languages 7ms
 ✓ tests/unit/api-locale.test.ts > API error catalog parity (API-I18N-AC-02) > has no duplicate or orphan keys between the two catalogs 1ms
 ✓ tests/unit/api-locale.test.ts > API error catalog parity (API-I18N-AC-02) > keeps identical interpolation placeholders in both languages 2ms
 ✓ tests/unit/api-locale.test.ts > API error catalog parity (API-I18N-AC-02) > falls back to the English catalog, then to neutral text, never to exception prose 5ms
 ✓ tests/unit/api-locale.test.ts > API error catalog parity (API-I18N-AC-02) > uses each locale's own message for a known code 0ms
 ✓ tests/unit/api-locale.test.ts > API error catalog parity (API-I18N-AC-02) > does not interpolate values that are not allowlisted by the template 0ms
 ✓ tests/unit/api-locale.test.ts > API error catalog parity (API-I18N-AC-02) > keeps status, code and details identical across languages for one error 4ms
 ✓ tests/unit/api-locale.test.ts > API error catalog parity (API-I18N-AC-02) > names the catalog namespace both catalogs actually define 0ms
 ✓ tests/unit/contact-newsletter-actions.test.ts > communication server action boundaries > passes the request IP to both submission services 3ms
 ✓ tests/unit/contact-newsletter-actions.test.ts > communication server action boundaries > rejects customer from every admin contact mutation 4ms
 ✓ tests/unit/contact-newsletter-actions.test.ts > communication server action boundaries > rejects collaborator from every admin contact mutation 1ms
 ✓ tests/unit/contact-newsletter-actions.test.ts > communication server action boundaries > applies bulk actions for staff and reports the counts 1ms
 ✓ tests/unit/contact-newsletter-actions.test.ts > communication server action boundaries > passes reply, note, assignment and tag inputs to the service for staff 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > renders a native input with the shared control frame 7ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > accepts the text type 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > accepts the email type 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > accepts the password type 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > accepts the number type 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > accepts the search type 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > accepts the tel type 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > accepts the url type 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > maps size sm to its control height 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > maps size md to its control height 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > maps size lg to its control height 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > maps invalid to aria-invalid and an error border 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > respects aria-invalid passed through rest props 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > does not emit aria-invalid when valid 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > marks disabled inputs 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > renders adornments without naming the control from them 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > merges className last 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > forwards rest props 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Textarea > renders rows and the resize contract 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Textarea > defaults to 3 rows and vertical resize 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Textarea > maps resize=none 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Textarea > maps resize=vertical 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Textarea > maps resize=horizontal 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Textarea > maps resize=both 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Textarea > maps invalid and disabled 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Select > renders a native select with options 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Select > renders a disabled placeholder option so a required select cannot default silently 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Select > accepts grouped children instead of options 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Select > maps invalid and size 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Select > supports disabled options 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Checkbox and Radio > keeps native checkbox semantics 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Checkbox and Radio > maps invalid to aria-invalid 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Checkbox and Radio > does not render its own label (links must stay outside the toggle target) 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Checkbox and Radio > keeps native radio semantics and grouping 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Checkbox and Radio > marks radio invalid visually but never puts aria-invalid on role=radio 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Switch > uses role=switch on a native checkbox 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Switch > names the switch from its visible label 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Switch > hides the label visually while keeping it in the accessibility tree 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Switch > supports checked and disabled states 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Label > associates through htmlFor and marks required aria-hidden 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Label > renders id only when the caller owns the association 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Field — label/control/error association (AC-03) > generates one id and wires label, aria-describedby, and the error 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Field — label/control/error association (AC-03) > omits aria-describedby when there is no hint or error 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Field — label/control/error association (AC-03) > lists only the hint when valid 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Field — label/control/error association (AC-03) > appends caller-owned description ids after the field's own 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Field — label/control/error association (AC-03) > honours an explicit control id instead of generating one 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Field — label/control/error association (AC-03) > supports the render-function form for controls that own their DOM 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Field — label/control/error association (AC-03) > does not drop the control's own className when cloning 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Field — label/control/error association (AC-03) > marks required on both the marker, the label, and the control 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Field — label/control/error association (AC-03) > never renders the error as HTML 1ms
 ✓ tests/unit/components/form-controls.test.tsx > ConsentCheckbox > keeps the complete label separate from the notice and starts unchecked 3ms
 ✓ tests/unit/components/form-controls.test.tsx > ConsentCheckbox > describes refusal without removing the policy link or preselecting acceptance 2ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > defaults to the unfiltered first page 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > round-trips one merchant category query value including reserved characters and Unicode 1ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > normalizes and trims the scalar filters 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > uses the last value of a repeated text parameter 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > rejects malformed, unsafe and repeated page values 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > clamps a valid page beyond the cap instead of restarting at page 1 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > whitelists sort values and falls back to featured 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > whitelists product types and falls back to no filter 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > treats only ?inStock=1 as the stock filter 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > caps q length 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > rejects over-length attribute facets instead of truncating them 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > keeps an at-limit attribute facet filterable 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > collects attr_* facets and drops empty ones 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > does not treat a page beyond the end as an active filter 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > accepts injection-shaped search terms without changing them 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog page hrefs (ISS-190 SR-AC-05) > preserves every filter and facet across pages 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog page hrefs (ISS-190 SR-AC-05) > omits page=1 and default sort so the canonical URL stays clean 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog page hrefs (ISS-190 SR-AC-05) > keeps explicit sort values and extras 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog page hrefs (ISS-190 SR-AC-05) > resets to the bare locale catalog path 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog range math (ISS-190 SR-AC-05/06) > reports the visible window and next/previous 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog range math (ISS-190 SR-AC-05/06) > flags a page past the end without inventing rows 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog range math (ISS-190 SR-AC-05/06) > does not call the final page at the cap out of range 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog query typing > accepts the Next.js searchParams shape 0ms

 Test Files  4 passed (4)
      Tests  95 passed (95)
   Start at  01:09:55
   Duration  1.14s (transform 375ms, setup 27ms, collect 618ms, tests 83ms, environment 0ms, prepare 68ms)
```

### Command 3

- **command**: `env NEXT_PUBLIC_STOREFRONT_LOCALES=es-MX NEXT_PUBLIC_LOCALE_PREFIX=never LOCALES=en DEFAULT_LOCALE=en node_modules/.bin/vitest run tests/unit/catalog-browse-filters.test.ts tests/unit/components/form-controls.test.tsx tests/unit/contact-newsletter-actions.test.ts tests/unit/api-locale.test.ts --reporter=verbose`
- **date**: 2026-12-14T01:09:56.430Z
- **exit**: 0

```text
RUN  v3.2.7 /home/user/com

 ✓ tests/unit/components/form-controls.test.tsx > Input > renders a native input with the shared control frame 7ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > accepts the text type 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > accepts the email type 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > accepts the password type 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > accepts the number type 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > accepts the search type 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > accepts the tel type 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > accepts the url type 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > maps size sm to its control height 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > maps size md to its control height 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > maps size lg to its control height 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > maps invalid to aria-invalid and an error border 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > respects aria-invalid passed through rest props 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > does not emit aria-invalid when valid 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > marks disabled inputs 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > renders adornments without naming the control from them 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > merges className last 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Input > forwards rest props 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Textarea > renders rows and the resize contract 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Textarea > defaults to 3 rows and vertical resize 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Textarea > maps resize=none 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Textarea > maps resize=vertical 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Textarea > maps resize=horizontal 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Textarea > maps resize=both 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Textarea > maps invalid and disabled 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Select > renders a native select with options 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Select > renders a disabled placeholder option so a required select cannot default silently 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Select > accepts grouped children instead of options 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Select > maps invalid and size 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Select > supports disabled options 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Checkbox and Radio > keeps native checkbox semantics 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Checkbox and Radio > maps invalid to aria-invalid 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Checkbox and Radio > does not render its own label (links must stay outside the toggle target) 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Checkbox and Radio > keeps native radio semantics and grouping 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Checkbox and Radio > marks radio invalid visually but never puts aria-invalid on role=radio 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Switch > uses role=switch on a native checkbox 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Switch > names the switch from its visible label 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Switch > hides the label visually while keeping it in the accessibility tree 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Switch > supports checked and disabled states 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Label > associates through htmlFor and marks required aria-hidden 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Label > renders id only when the caller owns the association 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Field — label/control/error association (AC-03) > generates one id and wires label, aria-describedby, and the error 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Field — label/control/error association (AC-03) > omits aria-describedby when there is no hint or error 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Field — label/control/error association (AC-03) > lists only the hint when valid 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Field — label/control/error association (AC-03) > appends caller-owned description ids after the field's own 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Field — label/control/error association (AC-03) > honours an explicit control id instead of generating one 0ms
 ✓ tests/unit/components/form-controls.test.tsx > Field — label/control/error association (AC-03) > supports the render-function form for controls that own their DOM 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Field — label/control/error association (AC-03) > does not drop the control's own className when cloning 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Field — label/control/error association (AC-03) > marks required on both the marker, the label, and the control 1ms
 ✓ tests/unit/components/form-controls.test.tsx > Field — label/control/error association (AC-03) > never renders the error as HTML 1ms
 ✓ tests/unit/components/form-controls.test.tsx > ConsentCheckbox > keeps the complete label separate from the notice and starts unchecked 5ms
 ✓ tests/unit/components/form-controls.test.tsx > ConsentCheckbox > describes refusal without removing the policy link or preselecting acceptance 2ms
 ✓ tests/unit/api-locale.test.ts > API locale precedence (API-I18N-AC-01) > prefers an explicit supported query value, case-insensitively 0ms
 ✓ tests/unit/api-locale.test.ts > API locale precedence (API-I18N-AC-01) > ignores unsupported or malformed explicit values instead of failing 0ms
 ✓ tests/unit/api-locale.test.ts > API locale precedence (API-I18N-AC-01) > resolves query over cookie over Accept-Language over the default 1ms
 ✓ tests/unit/api-locale.test.ts > API locale precedence (API-I18N-AC-01) > negotiates Accept-Language with exact match, then primary subtag, then q order 1ms
 ✓ tests/unit/api-locale.test.ts > API locale precedence (API-I18N-AC-01) > parses junk quality values without throwing 1ms
 ✓ tests/unit/api-locale.test.ts > API locale precedence (API-I18N-AC-01) > reads the same precedence from a real request object 5ms
 ✓ tests/unit/api-locale.test.ts > API locale precedence (API-I18N-AC-01) > keeps the message catalogs independent of the page profile 0ms
 ✓ tests/unit/api-locale.test.ts > API error catalog parity (API-I18N-AC-02) > ships every known code in both languages 9ms
 ✓ tests/unit/api-locale.test.ts > API error catalog parity (API-I18N-AC-02) > has no duplicate or orphan keys between the two catalogs 0ms
 ✓ tests/unit/api-locale.test.ts > API error catalog parity (API-I18N-AC-02) > keeps identical interpolation placeholders in both languages 2ms
 ✓ tests/unit/api-locale.test.ts > API error catalog parity (API-I18N-AC-02) > falls back to the English catalog, then to neutral text, never to exception prose 1ms
 ✓ tests/unit/api-locale.test.ts > API error catalog parity (API-I18N-AC-02) > uses each locale's own message for a known code 0ms
 ✓ tests/unit/api-locale.test.ts > API error catalog parity (API-I18N-AC-02) > does not interpolate values that are not allowlisted by the template 0ms
 ✓ tests/unit/api-locale.test.ts > API error catalog parity (API-I18N-AC-02) > keeps status, code and details identical across languages for one error 3ms
 ✓ tests/unit/api-locale.test.ts > API error catalog parity (API-I18N-AC-02) > names the catalog namespace both catalogs actually define 0ms
 ✓ tests/unit/contact-newsletter-actions.test.ts > communication server action boundaries > passes the request IP to both submission services 3ms
 ✓ tests/unit/contact-newsletter-actions.test.ts > communication server action boundaries > rejects customer from every admin contact mutation 3ms
 ✓ tests/unit/contact-newsletter-actions.test.ts > communication server action boundaries > rejects collaborator from every admin contact mutation 1ms
 ✓ tests/unit/contact-newsletter-actions.test.ts > communication server action boundaries > applies bulk actions for staff and reports the counts 1ms
 ✓ tests/unit/contact-newsletter-actions.test.ts > communication server action boundaries > passes reply, note, assignment and tag inputs to the service for staff 1ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > defaults to the unfiltered first page 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > round-trips one merchant category query value including reserved characters and Unicode 1ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > normalizes and trims the scalar filters 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > uses the last value of a repeated text parameter 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > rejects malformed, unsafe and repeated page values 1ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > clamps a valid page beyond the cap instead of restarting at page 1 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > whitelists sort values and falls back to featured 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > whitelists product types and falls back to no filter 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > treats only ?inStock=1 as the stock filter 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > caps q length 1ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > rejects over-length attribute facets instead of truncating them 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > keeps an at-limit attribute facet filterable 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > collects attr_* facets and drops empty ones 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > does not treat a page beyond the end as an active filter 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > accepts injection-shaped search terms without changing them 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog page hrefs (ISS-190 SR-AC-05) > preserves every filter and facet across pages 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog page hrefs (ISS-190 SR-AC-05) > omits page=1 and default sort so the canonical URL stays clean 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog page hrefs (ISS-190 SR-AC-05) > keeps explicit sort values and extras 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog page hrefs (ISS-190 SR-AC-05) > resets to the bare locale catalog path 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog range math (ISS-190 SR-AC-05/06) > reports the visible window and next/previous 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog range math (ISS-190 SR-AC-05/06) > flags a page past the end without inventing rows 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog range math (ISS-190 SR-AC-05/06) > does not call the final page at the cap out of range 0ms
 ✓ tests/unit/catalog-browse-filters.test.ts > catalog query typing > accepts the Next.js searchParams shape 0ms

 Test Files  4 passed (4)
      Tests  95 passed (95)
   Start at  01:09:56
   Duration  1.12s (transform 359ms, setup 25ms, collect 617ms, tests 84ms, environment 0ms, prepare 132ms)
```
