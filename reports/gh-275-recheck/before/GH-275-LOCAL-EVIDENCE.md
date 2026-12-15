# command: npm run test:e2e:locales 2>&1
# revision: 4701399 (+1 dirty)
# runner: sandbox
# date: 2026-12-13T10:45:29.654Z
# exit: 0

# GH-275 — LOCAL-EVIDENCE

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

## Command

- **command**: `npm run test:e2e:locales 2>&1`
- **date**: 2026-12-13T10:45:29.654Z
- **exit**: 0

```text

> commerce-starter@0.1.0 test:e2e:locales
> bash scripts/i18n/e2e-profiles.sh


--> Storefront locales: en, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 55ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 870ms
  Running TypeScript ...
  Finished TypeScript in 4.6s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 131ms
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


Running 6 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.0s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (562ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:347:5 › en prefixed › keeps admin and account authorization on canonical URLs (2.6s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:428:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.0s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Release smoke › checks the built page profile, disabled URLs and admin login (891ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (566ms)

  6 passed (17.4s)

--> Storefront locales: en, prefix: never

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 47ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 974ms
  Running TypeScript ...
  Finished TypeScript in 5.2s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 120ms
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


Running 6 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › en omitted › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.2s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › en omitted › serves canonical pages, preserves legacy queries and rejects disabled paths (778ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:347:5 › en omitted › keeps admin and account authorization on canonical URLs (2.6s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:428:5 › en omitted › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Release smoke › checks the built page profile, disabled URLs and admin login (888ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (739ms)

  6 passed (18.2s)

--> Storefront locales: es-MX, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 59ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1018ms
  Running TypeScript ...
  Finished TypeScript in 4.7s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 132ms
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


Running 6 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.2s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (630ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:347:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (2.6s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:428:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Release smoke › checks the built page profile, disabled URLs and admin login (823ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (581ms)

  6 passed (17.9s)

--> Storefront locales: es-MX, prefix: never

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 67ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1153ms
  Running TypeScript ...
  Finished TypeScript in 5.4s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 126ms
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


Running 6 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › es-MX omitted › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.4s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › es-MX omitted › serves canonical pages, preserves legacy queries and rejects disabled paths (880ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:347:5 › es-MX omitted › keeps admin and account authorization on canonical URLs (2.8s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:428:5 › es-MX omitted › sends the chosen language and a working canonical opt-out link via local Mailpit (1.2s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Release smoke › checks the built page profile, disabled URLs and admin login (965ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (578ms)

  6 passed (18.9s)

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
✓ Compiled successfully in 1286ms
  Running TypeScript ...
  Finished TypeScript in 5.1s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 213ms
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


Running 10 tests using 1 worker

  ✓   1 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.6s)
  ✓   2 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (363ms)
  ✓   3 [chromium] › tests/e2e/locale-profiles.spec.ts:347:5 › en prefixed › keeps admin and account authorization on canonical URLs (2.6s)
  ✓   4 [chromium] › tests/e2e/locale-profiles.spec.ts:428:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓   5 [chromium] › tests/e2e/locale-profiles.spec.ts:81:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (3.6s)
  ✓   6 [chromium] › tests/e2e/locale-profiles.spec.ts:231:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (292ms)
  ✓   7 [chromium] › tests/e2e/locale-profiles.spec.ts:347:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (2.6s)
  ✓   8 [chromium] › tests/e2e/locale-profiles.spec.ts:428:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓   9 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Release smoke › checks the built page profile, disabled URLs and admin login (861ms)
  ✓  10 [chromium] › tests/e2e/storefront-smoke.spec.ts:11:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (810ms)

  10 passed (25.9s)
```

## Appended 2026-12-13T10:45:53.255Z

- **command**: `bash "$W/rehearse" 2>&1`
- **exit**: 1

```text
Building earlier profile: es-MX:never

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 69ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1917ms
  Running TypeScript ...
  Finished TypeScript in 4.7s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 137ms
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

Building replacement profile: en,es-MX:always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 55ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1325ms
  Running TypeScript ...
  Finished TypeScript in 5.2s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 125ms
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

LOCAL rehearsal only: two production builds, plus maintenance, migrated disposable PostgreSQL; simulated control plane, no public DNS/TLS or delivery-fence change.
Source revision: 4701399f61ee770ebe1163bae10b987c08c61e4b
Compiled profile precondition, local app: dpl_earlier_spanish expected: en,es-MX:always
Mismatched declaration/build quarantined before simulated promotion.
Compiled profile precondition, local app: dpl_later_starter expected: en,es-MX:always
[release:vercel] autoAssignCustomDomains is enabled; verify Vercel production-branch auto-deploy behavior before the next production push. This workflow does not change the project setting.
[release:vercel] promoted and verified dpl_later_starter (4701399f61ee770ebe1163bae10b987c08c61e4b) serving shop.example.com https://later-test-build.vercel.app
[PASS] deployment-target-before-smoke: dpl_later_starter (4701399f61ee770ebe1163bae10b987c08c61e4b) owns configured aliases
[PASS] storefront-profile: en,es-MX:always (verified deployment)
[PASS] compiled-storefront: expected en,es-MX:always
[PASS] health: status 200; final host shop.example.com
[PASS] ready: status 200, database ok; final host shop.example.com
[PASS] page:/en: status 200 (expected 200)
[PASS] page:/en/privacy: status 200 (expected 200)
[PASS] page:/en/terms: status 200 (expected 200)
[PASS] page:/en/cookies: status 200 (expected 200)
[PASS] page:/en/shipping: status 200 (expected 200)
[PASS] page:/en/refunds: status 200 (expected 200)
[PASS] page:/en/accessibility: status 200 (expected 200)
[PASS] page:/es-MX: status 200 (expected 200)
[PASS] page:/es-MX/privacy: status 200 (expected 200)
[PASS] page:/es-MX/terms: status 200 (expected 200)
[PASS] page:/es-MX/cookies: status 200 (expected 200)
[PASS] page:/es-MX/shipping: status 200 (expected 200)
[PASS] page:/es-MX/refunds: status 200 (expected 200)
[PASS] page:/es-MX/accessibility: status 200 (expected 200)
[PASS] admin-redirect: status 307; expected 307 from /en/admin to /en/login on the same verified HTTPS origin
[PASS] admin-login: status 200 (expected 200)
[PASS] cron:GET: status 401; final host shop.example.com
[PASS] cron:POST: status 401; final host shop.example.com
[PASS] production-host: final host shop.example.com
[PASS] header:strict-transport-security: present
[PASS] header:x-content-type-options: present
[PASS] header:referrer-policy: present
[PASS] header:content-security-policy: present
[PASS] migration-count: 23/23 applied
[PASS] deployment-target-after-smoke: dpl_later_starter (4701399f61ee770ebe1163bae10b987c08c61e4b) remained active
[release:smoke] passed
CHECK dpl_later_starter passed: 30 checks; 21 local HTTP requests
Compiled profile precondition, local app: dpl_earlier_spanish expected: es-MX:never
Simulated rollback: dpl_later_starter -> dpl_earlier_spanish same SHA; runner still configured with en,es-MX:always
[PASS] deployment-target-before-smoke: dpl_earlier_spanish (4701399f61ee770ebe1163bae10b987c08c61e4b) owns configured aliases
[PASS] storefront-profile: es-MX:never (verified deployment)
[PASS] compiled-storefront: expected es-MX:never
[PASS] health: status 200; final host shop.example.com
[PASS] ready: status 200, database ok; final host shop.example.com
[PASS] page:/: status 200 (expected 200)
[PASS] alias:/es-MX: status 308; expected 308 to /
[PASS] disabled:/en: status 404 (expected 404, no redirect)
[PASS] page:/privacy: status 200 (expected 200)
[PASS] alias:/es-MX/privacy: status 308; expected 308 to /privacy
[PASS] disabled:/en/privacy: status 404 (expected 404, no redirect)
[PASS] page:/terms: status 200 (expected 200)
[PASS] alias:/es-MX/terms: status 308; expected 308 to /terms
[PASS] disabled:/en/terms: status 404 (expected 404, no redirect)
[PASS] page:/cookies: status 200 (expected 200)
[PASS] alias:/es-MX/cookies: status 308; expected 308 to /cookies
[PASS] disabled:/en/cookies: status 404 (expected 404, no redirect)
[PASS] page:/shipping: status 200 (expected 200)
[PASS] alias:/es-MX/shipping: status 308; expected 308 to /shipping
[PASS] disabled:/en/shipping: status 404 (expected 404, no redirect)
[PASS] page:/refunds: status 200 (expected 200)
[PASS] alias:/es-MX/refunds: status 308; expected 308 to /refunds
[PASS] disabled:/en/refunds: status 404 (expected 404, no redirect)
[PASS] page:/accessibility: status 200 (expected 200)
[PASS] alias:/es-MX/accessibility: status 308; expected 308 to /accessibility
[PASS] disabled:/en/accessibility: status 404 (expected 404, no redirect)
[PASS] page:/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o: status 200 (expected 200)
[FAIL] alias:/es-MX/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o: status 308; expected 308 to /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o
[PASS] disabled:/en/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o: status 404 (expected 404, no redirect)
[PASS] alias:/es-MX/admin: status 308; expected 308 to /admin
[PASS] disabled:/en/admin: status 404 (expected 404, no redirect)
[PASS] alias:/es-MX/: status 308; expected 308 to /
[PASS] disabled:/en/: status 404 (expected 404, no redirect)
[FAIL] alias:/es-MX/catalog/?q=tv%2Bhd&sort=newest&q=ni%C3%B1o: status 308; expected 308 to /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o
[PASS] disabled:/en/catalog/?q=tv%2Bhd&sort=newest&q=ni%C3%B1o: status 404 (expected 404, no redirect)
[PASS] alias:/es-MX/admin/: status 308; expected 308 to /admin
[PASS] disabled:/en/admin/: status 404 (expected 404, no redirect)
[PASS] admin-redirect: status 307; expected 307 from /admin to /login on the same verified HTTPS origin
[PASS] admin-login: status 200 (expected 200)
[PASS] cron:GET: status 401; final host shop.example.com
[PASS] cron:POST: status 401; final host shop.example.com
[PASS] production-host: final host shop.example.com
[PASS] header:strict-transport-security: present
[PASS] header:x-content-type-options: present
[PASS] header:referrer-policy: present
[PASS] header:content-security-policy: present
[PASS] migration-count: 23/23 applied
[PASS] deployment-target-after-smoke: dpl_earlier_spanish (4701399f61ee770ebe1163bae10b987c08c61e4b) remained active
[release:smoke] FAILED
Closed local apps and removed test-owned database.
Local rollback rehearsal failed: CLI failed: 1
```

## Appended 2026-12-13T10:45:53.255Z

- **command**: `cat "$W/rehearse" "$W/rehearse.cjs" 2>&1`
- **exit**: 0

```text
set -euo pipefail
# Run from a clean tracked checkout at the review SHA with the local disposable
# development fixture only. W is a private scratch directory, also for the harness.
: "${W:?}" "${CHECK_REVISION:?}"
[[ $(git rev-parse HEAD) == "$CHECK_REVISION" ]]
git diff --quiet HEAD --
export LOCAL_SMOKE_DIR=$(mktemp -d "$W/drill-XXXXXXX")
save_build(){
 local build="$LOCAL_SMOKE_DIR/$1"
 mkdir -p "$build/.next"
 tar -cf - --exclude=.next/cache .next | tar -xf - -C "$build"
 for source in node_modules public src messages package.json next.config.ts tsconfig.json;do
  if [[ -e "$source" ]];then ln -s "$PWD/$source" "$build/$source"; fi
 done
}
export NEXT_PUBLIC_STOREFRONT_LOCALES=es-MX NEXT_PUBLIC_LOCALE_PREFIX=never
printf 'Building earlier profile: %s:%s\n' "$NEXT_PUBLIC_STOREFRONT_LOCALES" "$NEXT_PUBLIC_LOCALE_PREFIX"
npm run build
save_build older;save_build contract
export NEXT_PUBLIC_STOREFRONT_LOCALES=en,es-MX NEXT_PUBLIC_LOCALE_PREFIX=always
printf 'Building replacement profile: %s:%s\n' "$NEXT_PUBLIC_STOREFRONT_LOCALES" "$NEXT_PUBLIC_LOCALE_PREFIX"
npm run build
save_build later
node --require tsx/cjs "$W/rehearse.cjs"
// Additional local cross-build check. Never call Vercel or follow a Location.
const assert = require("node:assert/strict"),
  path = require("node:path"),
  net = require("node:net");
const { execFileSync, spawn } = require("node:child_process"),
  { once } = require("node:events"),
  { setTimeout: delay } = require("node:timers/promises");
const r = process.cwd(),
  repo = (f) => require(path.resolve(r, f));
const { createDisposableDatabase } = repo(
  "tests/helpers/disposable-database.ts",
);
const { seedLegalDefaults } = repo("src/modules/compliance/seed.ts");
const { main: smoke } = repo("scripts/deploy/smoke.ts");
const { main: checkMaintenance } = repo("scripts/deploy/maintenance-check.ts");
const { readState } = repo("scripts/deploy/state.ts");
const {
  main: deploy,
  rollbackAndVerifyProductionTarget,
  createVercelApiClient,
} = repo("scripts/deploy/vercel.ts");
const sha = execFileSync("git", ["rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
assert.equal(sha, process.env.CHECK_REVISION);
const tag = "v275-local",
  projectId = "prj_local",
  origin = "https://shop.example.com",
  alias = new URL(origin).host;
const base = process.env.LOCAL_SMOKE_DIR;
assert(base && base.startsWith(`${process.env.W}/drill-`));
const originalFetch = global.fetch,
  originalExit = process.exit;
const servers = [];
const previous = "dpl_earlier_spanish",
  candidate = "dpl_later_starter";
const markers = { [candidate]: "en,es-MX:always", [previous]: "es-MX:never" };
const deploymentUrl = {
  [candidate]: "later-test-build.vercel.app",
  [previous]: "earlier-test-build.vercel.app",
};
const attempts = [];
let active = previous,
  maintenance = false,
  wrongBuild = true;
async function start(build, marker, paused, dbUrl) {
  // Deliberately contradict the compiled profile at runtime, as in the Playwright fixture.
  const [locales, prefix] = (
    marker === markers[candidate] ? markers[previous] : markers[candidate]
  ).split(":");
  const probe = net.createServer().listen(0, "127.0.0.1");
  await once(probe, "listening");
  const port = probe.address().port;
  await new Promise((res) => probe.close(res));
  const directory = path.resolve(base, build);
  const server = spawn(
    process.execPath,
    [
      path.resolve("node_modules/next/dist/bin/next"),
      "start",
      directory,
      "--hostname",
      "0.0.0.0",
      "--port",
      String(port),
    ],
    {
      cwd: directory,
      env: {
        ...process.env,
        APP_URL: origin,
        NEXT_PUBLIC_APP_URL: origin,
        NEXT_PUBLIC_STOREFRONT_LOCALES: locales,
        NEXT_PUBLIC_LOCALE_PREFIX: prefix,
        MAINTENANCE_MODE: String(paused),
        DATABASE_URL: dbUrl,
        DATABASE_URL_UNPOOLED: dbUrl,
        STRIPE_SECRET_KEY: "",
        CONEKTA_PRIVATE_KEY: "",
        RESEND_API_KEY: "",
        CRON_SECRET: "local-smoke-guard-only",
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  servers.push(server);
  server.stderr.resume();
  await new Promise((resolve, reject) => {
    let done = false;
    const timer = setTimeout(
      () => reject(new Error("Local app startup deadline")),
      30000,
    );
    timer.unref();
    server.stdout.on("data", (d) => {
      if (!done && String(d).includes("Ready")) {
        done = true;
        clearTimeout(timer);
        resolve();
      }
    });
    server.on("exit", (code) => {
      if (!done) reject(new Error("Local server exited " + code));
    });
  });
  const local = "http://localhost:" + port;
  const resp = await originalFetch(local + "/api/health", {
    redirect: "manual",
    signal: AbortSignal.timeout(5000),
  });
  assert.equal(resp.status, 200);
  await resp.text();
  return local;
}
async function stopAll() {
  for (const child of servers) {
    if (child.exitCode != null || child.signalCode != null) continue;
    const end = once(child, "exit");
    child.kill("SIGTERM");
    await Promise.race([end, delay(5000, undefined, { ref: false })]);
    if (child.exitCode == null && child.signalCode == null) {
      child.kill("SIGKILL");
      await end;
    }
  }
}
async function run() {
  const db = await createDisposableDatabase();
  try {
    await db.migrateThrough();
    await seedLegalDefaults(db.connection);
    const urls = {
      [previous]: await start("older", markers[previous], false, db.url),
      [candidate]: await start("later", markers[candidate], false, db.url),
      contract: await start("contract", markers[previous], true, db.url),
    };
    console.log(
      "LOCAL rehearsal only: two production builds, plus maintenance, migrated disposable PostgreSQL; simulated control plane, no public DNS/TLS or delivery-fence change.",
    );
    const requestCount = {};
    global.fetch = async (input, init = {}) => {
      const url = new URL(input);
      const { origin: host, pathname, search } = url;
      if (host === "https://api.vercel.com") {
        if (init.method === "POST") {
          attempts.push(pathname);
          if (pathname === "/v13/deployments") {
            const body = JSON.parse(init.body);
            assert.equal(body.autoAssignCustomDomains, false);
            assert.equal(body.meta.commerceStorefront, markers[candidate]);
            assert.equal(body.gitSource.ref, sha);
            return Response.json({
              id: candidate,
              url: deploymentUrl[candidate],
            });
          }
          if (pathname === `/v10/projects/${projectId}/promote/${candidate}`) {
            assert(!wrongBuild);
            assert.equal(active, previous);
            active = candidate;
            return Response.json({});
          }
          if (pathname === `/v9/projects/${projectId}/rollback/${previous}`) {
            assert.equal(active, candidate);
            active = previous;
            return Response.json({});
          }
          throw new Error("Unexpected simulated mutation");
        }
        assert.equal(init.method ?? "GET", "GET");
        if (pathname === `/v9/projects/${projectId}`)
          return Response.json({
            id: projectId,
            name: "fixture",
            link: { repoId: 123 },
            autoAssignCustomDomains: true,
            gitProviderOptions: { createDeployments: "disabled" },
            targets: { production: { id: active, alias: [alias] } },
          });
        const id = pathname.split("/").at(-1);
        if (markers[id] && pathname === `/v13/deployments/${id}`)
          return Response.json({
            id,
            url: deploymentUrl[id],
            projectId,
            readyState: "READY",
            readySubstate: id === active ? "PROMOTED" : "STAGED",
            target: "production",
            gitSource: { sha },
            meta: { commerceStorefront: markers[id] },
          });
        throw new Error("Refusing unexpected control-plane request");
      }
      let id = maintenance ? "contract" : active;
      const build = Object.keys(deploymentUrl).find(
        (key) => host === "https://" + deploymentUrl[key],
      );
      if (build) {
        assert.equal(pathname, "/api/health");
        assert.equal(init.credentials, "omit");
        assert.equal(init.redirect, "manual");
        assert.equal(init.cache, "no-store");
        assert(!init.headers);
        id = wrongBuild ? previous : build;
        console.log(
          "Compiled profile precondition, local app:",
          id,
          "expected:",
          markers[build],
        );
      } else assert.equal(host, origin);
      const local = urls[id];
      assert(local.startsWith("http://localhost:"));
      if (!pathname.startsWith("/api/")) assert.equal(init.redirect, "manual");
      requestCount[id] = (requestCount[id] || 0) + 1;
      // Transport bridge only. Preserve status, body, headers, Location, pathname and query verbatim.
      const reply = await originalFetch(local + pathname + search, {
        ...init,
        redirect: "manual",
      });
      const actual = new URL(reply.url);
      assert.equal(actual.origin, local);
      Object.defineProperty(reply, "url", {
        value: host + actual.pathname + actual.search,
      });
      return reply;
    };
    process.exit = (code) => {
      throw new Error("CLI failed: " + code);
    };
    delete process.env.GITHUB_OUTPUT;
    Object.assign(process.env, {
      APP_URL: origin,
      NEXT_PUBLIC_APP_URL: origin,
      VERCEL_TOKEN: "fixture-only",
      VERCEL_PROJECT_ID: projectId,
      VERCEL_ORG_ID: "",
      DATABASE_URL_UNPOOLED: db.url,
      RELEASE_STATE_DIR: base + "/state",
      PROD_NEXT_PUBLIC_STOREFRONT_LOCALES: "en,es-MX",
      PROD_NEXT_PUBLIC_LOCALE_PREFIX: "always",
    });
    console.log("Source revision:", sha);
    process.argv = [
      "node",
      "vercel.ts",
      "--tag",
      tag + "-mismatch",
      "--sha",
      sha,
    ];
    await assert.rejects(deploy(), /compiled storefront build profile/);
    assert.equal(
      readState(tag + "-mismatch").deployment.status,
      "promotion-unverified",
    );
    assert.deepEqual(attempts, ["/v13/deployments"]);
    assert.equal(active, previous);
    console.log(
      "Mismatched declaration/build quarantined before simulated promotion.",
    );
    wrongBuild = false;
    process.argv = ["node", "vercel.ts", "--tag", tag, "--sha", sha];
    await deploy();
    const info = readState(tag).deployment;
    assert.equal(info.status, "verified");
    assert.equal(info.previousId, previous);
    assert.equal(info.storefrontProfile, markers[candidate]);
    assert.equal(active, candidate);
    assert.equal(attempts.length, 3);
    async function check(id) {
      process.argv = [
        "node",
        "smoke.ts",
        "--tag",
        tag,
        "--sha",
        sha,
        "--base-url",
        origin,
        ...(maintenance
          ? ["--contract"]
          : [
              "--allowed-hosts",
              alias,
              "--deployment-id",
              id,
              "--tested-sha",
              sha,
            ]),
      ];
      if (maintenance) await checkMaintenance();
      await smoke();
      const outcome = readState(tag).smoke;
      assert(outcome.passed);
      assert(!outcome.verificationFailed);
      const count = (pattern) =>
        outcome.checks.filter((c) => pattern.test(c.name)).length;
      assert.equal(
        count(
          /^page:\/(?:[a-zA-Z-]+\/)?(?:privacy|terms|shipping|cookies|accessibility|refunds)$/,
        ),
        id === candidate ? 12 : 6,
      );
      assert.equal(count(/^disabled:/), id === candidate ? 0 : 12);
      assert.equal(count(/^alias:/), id === candidate ? 0 : 12);
      assert.equal(count(/^compiled-storefront$/), 1);
      assert.equal(count(/^header:/), 4);
      assert.equal(count(/^admin-/), 2);
      assert.match(
        outcome.checks.find((c) => c.name === "migration-count").detail,
        /^\d+\/\d+ applied/,
      );
      if (!maintenance) {
        assert.equal(count(/^deployment-target-/), 2);
        assert.equal(outcome.testedDeploymentId, id);
        assert(
          outcome.checks
            .find((c) => c.name === "storefront-profile")
            .detail.startsWith(markers[id] + " (verified deployment)"),
        );
      }
      console.log(
        "CHECK",
        id,
        "passed:",
        outcome.checks.length,
        "checks;",
        requestCount[id],
        "local HTTP requests",
      );
    }
    await check(candidate);
    const target = await rollbackAndVerifyProductionTarget({
      client: createVercelApiClient(projectId, "", "fixture-only"),
      projectId,
      targetId: previous,
      expectedCurrentId: candidate,
      expectedHosts: [alias],
      timeoutMs: 3000,
      pollMs: 20,
    });
    assert.equal(target.deploymentId, previous);
    assert.equal(target.sha, sha);
    assert.equal(attempts.length, 4);
    console.log(
      "Simulated rollback:",
      candidate,
      "->",
      target.deploymentId,
      "same SHA; runner still configured with",
      markers[candidate],
    );
    await check(target.deploymentId);
    assert.equal(readState(tag).deployment.id, candidate);
    maintenance = true;
    Object.assign(process.env, {
      PROD_NEXT_PUBLIC_STOREFRONT_LOCALES: "es-MX",
      PROD_NEXT_PUBLIC_LOCALE_PREFIX: "never",
    });
    await check("contract");
    assert.equal(attempts.length, 4);
  } finally {
    global.fetch = originalFetch;
    process.exit = originalExit;
    await stopAll();
    await db.close();
    console.log("Closed local apps and removed test-owned database.");
  }
}
run().catch((err) => {
  console.error(
    "Local rollback rehearsal failed:",
    String(err.message).replace(/postgres(ql)?:\/\/[^\s]+/g, "[redacted]"),
  );
  process.exitCode = 1;
});
```

## Appended 2026-12-13T10:46:35.528Z

- **command**: `node --require tsx/cjs "$W/query.cjs" 2>&1`
- **exit**: 1

```text
compiled es-MX:never runtime es-MX:never
GET /es-MX/catalog 308 target /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2
HEAD /es-MX/catalog 308 target /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2
GET /es-MX/catalog/ 308 target /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2
HEAD /es-MX/catalog/ 308 target /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2
compiled es-MX:never runtime en:always
GET /es-MX/catalog 308 target /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2
HEAD /es-MX/catalog 308 target /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2
GET /es-MX/catalog/ 308 target /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2
HEAD /es-MX/catalog/ 308 target /catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2
compiled es-MX:never runtime en,es-MX:always
GET /es-MX/catalog 308 target /catalog?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1+2
HEAD /es-MX/catalog 308 target /catalog?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1+2
GET /es-MX/catalog/ 308 target /catalog?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1+2
HEAD /es-MX/catalog/ 308 target /catalog?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1+2
Failed exact redirects: 4
```

## Appended 2026-12-13T10:46:35.528Z

- **command**: `cat "$W/query.cjs" 2>&1`
- **exit**: 0

```text
// Additional local cross-build check. Never call Vercel or follow a Location.
const assert = require("node:assert/strict"),
  path = require("node:path"),
  net = require("node:net");
const { execFileSync, spawn } = require("node:child_process"),
  { once } = require("node:events"),
  { setTimeout: delay } = require("node:timers/promises");
const r = process.cwd(),
  repo = (f) => require(path.resolve(r, f));
const { createDisposableDatabase } = repo(
  "tests/helpers/disposable-database.ts",
);
const { seedLegalDefaults } = repo("src/modules/compliance/seed.ts");
const { main: smoke } = repo("scripts/deploy/smoke.ts");
const { main: checkMaintenance } = repo("scripts/deploy/maintenance-check.ts");
const { readState } = repo("scripts/deploy/state.ts");
const {
  main: deploy,
  rollbackAndVerifyProductionTarget,
  createVercelApiClient,
} = repo("scripts/deploy/vercel.ts");
const sha = execFileSync("git", ["rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
assert.equal(sha, process.env.CHECK_REVISION);
const tag = "v275-local",
  projectId = "prj_local",
  origin = "https://shop.example.com",
  alias = new URL(origin).host;
const base = process.env.LOCAL_SMOKE_DIR;
assert(base && base.startsWith(`${process.env.W}/drill-`));
const originalFetch = global.fetch,
  originalExit = process.exit;
const servers = [];
const previous = "dpl_earlier_spanish",
  candidate = "dpl_later_starter";
const markers = { [candidate]: "en,es-MX:always", [previous]: "es-MX:never" };
const deploymentUrl = {
  [candidate]: "later-test-build.vercel.app",
  [previous]: "earlier-test-build.vercel.app",
};
const attempts = [];
let active = previous,
  maintenance = false,
  wrongBuild = true;
async function start(build, marker, paused, dbUrl) {
  // Deliberately contradict the compiled profile at runtime, as in the Playwright fixture.
  const [locales, prefix] = (
    marker
  ).split(":");
  const probe = net.createServer().listen(0, "127.0.0.1");
  await once(probe, "listening");
  const port = probe.address().port;
  await new Promise((res) => probe.close(res));
  const directory = path.resolve(base, build);
  const server = spawn(
    process.execPath,
    [
      path.resolve("node_modules/next/dist/bin/next"),
      "start",
      directory,
      "--hostname",
      "0.0.0.0",
      "--port",
      String(port),
    ],
    {
      cwd: directory,
      env: {
        ...process.env,
        APP_URL: origin,
        NEXT_PUBLIC_APP_URL: origin,
        NEXT_PUBLIC_STOREFRONT_LOCALES: locales,
        NEXT_PUBLIC_LOCALE_PREFIX: prefix,
        MAINTENANCE_MODE: String(paused),
        DATABASE_URL: dbUrl,
        DATABASE_URL_UNPOOLED: dbUrl,
        STRIPE_SECRET_KEY: "",
        CONEKTA_PRIVATE_KEY: "",
        RESEND_API_KEY: "",
        CRON_SECRET: "local-smoke-guard-only",
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  servers.push(server);
  server.stderr.resume();
  await new Promise((resolve, reject) => {
    let done = false;
    const timer = setTimeout(
      () => reject(new Error("Local app startup deadline")),
      30000,
    );
    timer.unref();
    server.stdout.on("data", (d) => {
      if (!done && String(d).includes("Ready")) {
        done = true;
        clearTimeout(timer);
        resolve();
      }
    });
    server.on("exit", (code) => {
      if (!done) reject(new Error("Local server exited " + code));
    });
  });
  const local = "http://localhost:" + port;
  const resp = await originalFetch(local + "/api/health", {
    redirect: "manual",
    signal: AbortSignal.timeout(5000),
  });
  assert.equal(resp.status, 200);
  await resp.text();
  return local;
}
async function stopAll() {
  for (const child of servers) {
    if (child.exitCode != null || child.signalCode != null) continue;
    const end = once(child, "exit");
    child.kill("SIGTERM");
    await Promise.race([end, delay(5000, undefined, { ref: false })]);
    if (child.exitCode == null && child.signalCode == null) {
      child.kill("SIGKILL");
      await end;
    }
  }
}
async function run(){
 const db=await createDisposableDatabase();
 try {
   await db.migrateThrough();await seedLegalDefaults(db.connection);
   const q='?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2';let fails=0;
   for (const runtime of ['es-MX:never','en:always','en,es-MX:always']){
     const local=await start('older',runtime,false,db.url);
     const health=await originalFetch(local+'/api/health');console.log('compiled',health.headers.get('x-commerce-storefront'),'runtime',runtime);
     for(const path of ['/es-MX/catalog','/es-MX/catalog/'])for(const method of ['GET','HEAD']){
       const res=await originalFetch(local+path+q,{method,redirect:'manual'});
       const loc=res.headers.get('location');const url=new URL(loc,local);
       console.log(method,path,res.status,'target',url.pathname+url.search);
       if(res.status!==308||!loc||url.href!==local+'/catalog'+q)fails++;
     }
     await stopAll();
   }
   console.log('Failed exact redirects:',fails);if(fails)process.exitCode=1;
 } finally {await stopAll();await db.close()}
}
run().catch(e=>{console.error('Harness failed',e.name);process.exitCode=2});
```

## Appended 2026-12-13T10:53:54.245Z

- **command**: `git rev-parse HEAD; git diff --name-only HEAD; export NEXT_PUBLIC_STOREFRONT_LOCALES=es-MX NEXT_PUBLIC_LOCALE_PREFIX=never; npm run build && npm run test:e2e -- tests/e2e/storefront-smoke.spec.ts --retries=0 2>&1`
- **exit**: 1

```text
4701399f61ee770ebe1163bae10b987c08c61e4b
tests/e2e/storefront-smoke.spec.ts
tests/helpers/legal-app.ts

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 58ms

  Creating an optimized production build ...
✓ Compiled successfully in 1198ms
  Running TypeScript ...
  Finished TypeScript in 6.8s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 132ms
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
> playwright test tests/e2e/storefront-smoke.spec.ts --retries=0


Running 3 tests using 1 worker

  ✘  1 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (59ms)
  ✓  2 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (981ms)
  ✓  3 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (732ms)


  1) [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count

    Error: GET /es-MX/catalog

    expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34635/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34635/catalog?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1+2"

      35 |           expect
      36 |             .soft(new URL(response.headers.get("location")!, url).href, label)
    > 37 |             .toBe(url + target);
         |              ^
      38 |         }
      39 |       }
      40 |     }
        at /home/user/com/tests/e2e/storefront-smoke.spec.ts:37:14

    Error: HEAD /es-MX/catalog

    expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34635/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34635/catalog?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1+2"

      35 |           expect
      36 |             .soft(new URL(response.headers.get("location")!, url).href, label)
    > 37 |             .toBe(url + target);
         |              ^
      38 |         }
      39 |       }
      40 |     }
        at /home/user/com/tests/e2e/storefront-smoke.spec.ts:37:14

    Error: GET /es-MX/catalog/

    expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34635/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34635/catalog?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1+2"

      35 |           expect
      36 |             .soft(new URL(response.headers.get("location")!, url).href, label)
    > 37 |             .toBe(url + target);
         |              ^
      38 |         }
      39 |       }
      40 |     }
        at /home/user/com/tests/e2e/storefront-smoke.spec.ts:37:14

    Error: HEAD /es-MX/catalog/

    expect(received).toBe(expected) // Object.is equality

    Expected: "http://localhost:34635/catalog?q=tv%2Bhd&sort=newest&q=ni%C3%B1o&blank=&plus=1+2"
    Received: "http://localhost:34635/catalog?q=tv%2Bhd&q=ni%C3%B1o&sort=newest&blank=&plus=1+2"

      35 |           expect
      36 |             .soft(new URL(response.headers.get("location")!, url).href, label)
    > 37 |             .toBe(url + target);
         |              ^
      38 |         }
      39 |       }
      40 |     }
        at /home/user/com/tests/e2e/storefront-smoke.spec.ts:37:14

    Error Context: test-results/storefront-smoke-keeps-the-7fe19-es-a-different-locale-count-chromium/error-context.md

  1 failed
    [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count
  2 passed (9.7s)

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
```

## Appended 2026-12-13T10:54:33.908Z

- **command**: `git rev-parse HEAD; git diff --name-only HEAD; NEXT_PUBLIC_STOREFRONT_LOCALES=es-MX NEXT_PUBLIC_LOCALE_PREFIX=never npm run test:e2e -- tests/e2e/storefront-smoke.spec.ts --retries=0 2>&1`
- **exit**: 0

```text
4701399f61ee770ebe1163bae10b987c08c61e4b
.env.example
README.md
docs/operations/DEPLOYMENT.md
next.config.ts
scripts/doctor.sh
tests/e2e/storefront-smoke.spec.ts
tests/helpers/legal-app.ts

> commerce-starter@0.1.0 test:e2e
> playwright test tests/e2e/storefront-smoke.spec.ts --retries=0


Running 3 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (54ms)
  ✓  2 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (901ms)
  ✓  3 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (641ms)

  3 passed (9.6s)
```

## Appended 2026-12-13T10:54:33.908Z

- **command**: `node_modules/.bin/tsc -p "$W/e2e.json" --noEmit 2>&1`
- **exit**: 0

```text

```
