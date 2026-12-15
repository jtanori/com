# command: python3 "$D/verify.py" && python3 "$D/derive.py" && bash "$D/run" --conditions=react-server --require tsx/cjs "$D/money.cjs" 2>&1 && bash "$D/run" --conditions=react-server --require tsx/cjs "$D/invalid.cjs" 2>&1 && bash "$D/run" --conditions=react-server --require tsx/cjs "$D/cart.cjs" 2>&1 && bash "$D/run" --conditions=react-server --require tsx/cjs "$D/orders.cjs" 2>&1 && bash "$D/run" --conditions=react-server --require tsx/cjs "$D/concurrency.cjs" 2>&1 && bash "$D/run" --conditions=react-server --require tsx/cjs "$D/booking.cjs" 2>&1 && bash "$D/run" --require tsx/cjs "$D/build.cjs" 2>&1 && bash "$D/run" --require tsx/cjs "$D/commerce-browser-red.cjs" 2>&1 && bash "$D/run" --require tsx/cjs "$D/profile.cjs" 2>&1 && bash "$D/run" --require tsx/cjs "$D/issued.cjs" 2>&1 && set -e; for file in verify.py run isolated.cjs build.cjs issued.cjs derive.py; do echo "BEGIN-$file"; cat "$D/$file"; echo "END-$file"; done
# revision: 54a2bd4 (+1 dirty)
# runner: sandbox
# date: 2026-12-13T09:42:34.025Z
# exit: 1

# GH-275 — REVIEW

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `python3 "$D/verify.py" && python3 "$D/derive.py"`
- **date**: 2026-12-13T09:42:34.025Z
- **exit**: 0

```text
Review checkout 54a2bd453d48c251aa91c8a1e23e5a82ccddde01 ?? docs/planning/issues/GH-275-shared-storefront.md
Source under test: PR #280 f836d2e6b4824f3c691a36667943c940228d887f
PR file hashes checked: 147 #275 paths: 256 common: 57 identical: 0
Same package-lock.json: yes
```

### Command 2

- **command**: `bash "$D/run" --conditions=react-server --require tsx/cjs "$D/money.cjs" 2>&1`
- **date**: 2026-12-13T09:42:36.005Z
- **exit**: 0

```text
Stand-alone PR 280 f836d2e6b4824f3c691a36667943c940228d887f | Node v22.22.3 | synthetic data; outbound payment keys absent
Verified disposable db 16.16 migrations 27
R-01: serialized line totals on initial submit and retry. First response lost. Second is a synthetic echo, not a charge.
R-01 {"provider":"stripe","currency":"USD","subtotal":9999,"tax":1600,"shipping":500,"saved":12099,"sentBoth":12099,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":12099,"remaining":0} PASS
R-01 {"provider":"stripe","currency":"USD","subtotal":10000,"tax":1600,"shipping":0,"saved":11600,"sentBoth":11600,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":11600,"remaining":0} PASS
R-01 {"provider":"stripe","currency":"USD","subtotal":10001,"tax":1600,"shipping":0,"saved":11601,"sentBoth":11601,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":11601,"remaining":0} PASS
R-01 {"provider":"stripe","currency":"USD","subtotal":10004,"tax":1601,"shipping":0,"saved":11605,"sentBoth":11605,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":11605,"remaining":0} PASS
R-01 {"provider":"stripe","currency":"MXN","subtotal":9999,"tax":1600,"shipping":500,"saved":12099,"sentBoth":12099,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":12099,"remaining":0} PASS
R-01 {"provider":"stripe","currency":"MXN","subtotal":10000,"tax":1600,"shipping":0,"saved":11600,"sentBoth":11600,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":11600,"remaining":0} PASS
R-01 {"provider":"stripe","currency":"MXN","subtotal":10001,"tax":1600,"shipping":0,"saved":11601,"sentBoth":11601,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":11601,"remaining":0} PASS
R-01 {"provider":"stripe","currency":"MXN","subtotal":10004,"tax":1601,"shipping":0,"saved":11605,"sentBoth":11605,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":11605,"remaining":0} PASS
R-01 {"provider":"conekta","currency":"MXN","subtotal":9999,"tax":1600,"shipping":500,"saved":12099,"sentBoth":12099,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":12099,"remaining":0} PASS
R-01 {"provider":"conekta","currency":"MXN","subtotal":10000,"tax":1600,"shipping":0,"saved":11600,"sentBoth":11600,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":11600,"remaining":0} PASS
R-01 {"provider":"conekta","currency":"MXN","subtotal":10001,"tax":1600,"shipping":0,"saved":11601,"sentBoth":11601,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":11601,"remaining":0} PASS
R-01 {"provider":"conekta","currency":"MXN","subtotal":10004,"tax":1601,"shipping":0,"saved":11605,"sentBoth":11605,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":11605,"remaining":0} PASS
Completed 12 two-request fixtures. Nonzero means at least one invariant failed.
Closed only the migrated test database.
```

### Command 3

- **command**: `bash "$D/run" --conditions=react-server --require tsx/cjs "$D/invalid.cjs" 2>&1`
- **date**: 2026-12-13T09:42:37.502Z
- **exit**: 1

```text
Stand-alone PR 280 f836d2e6b4824f3c691a36667943c940228d887f | Node v22.22.3 | synthetic data; outbound payment keys absent
Verified disposable db 16.16 migrations 27
A7/R-01 stripe bad json {"code":"payment_pending","status":"pending_payment","avail":3,"held":1,"orders":1,"payments":0,"units":1,"retry":"session_created","sameKey":true} PASS
A7/R-01 stripe no id {"code":"payment_pending","status":"pending_payment","avail":3,"held":1,"orders":1,"payments":0,"units":1,"retry":"session_created","sameKey":true} PASS
A7/R-01 stripe wrong amount {"code":"payment_pending","status":"pending_payment","avail":3,"held":1,"orders":1,"payments":0,"units":1,"retry":"session_created","sameKey":true} PASS
A7/R-01 stripe wrong currency {"code":"payment_pending","status":"pending_payment","avail":3,"held":1,"orders":1,"payments":0,"units":1,"retry":"session_created","sameKey":true} PASS
A7/R-01 stripe json null {"code":"TypeError","status":"pending_payment","avail":3,"held":1,"orders":1,"payments":0,"units":1,"retry":"session_created","sameKey":true} FAIL
A7/R-01 conekta bad json {"code":"payment_pending","status":"pending_payment","avail":3,"held":1,"orders":1,"payments":0,"units":1,"retry":"session_created","sameKey":true} PASS
A7/R-01 conekta no id {"code":"payment_pending","status":"pending_payment","avail":3,"held":1,"orders":1,"payments":0,"units":1,"retry":"session_created","sameKey":true} PASS
A7/R-01 conekta wrong amount {"code":"payment_pending","status":"pending_payment","avail":3,"held":1,"orders":1,"payments":0,"units":1,"retry":"session_created","sameKey":true} PASS
A7/R-01 conekta wrong currency {"code":"payment_pending","status":"pending_payment","avail":3,"held":1,"orders":1,"payments":0,"units":1,"retry":"session_created","sameKey":true} PASS
A7/R-01 conekta json null {"code":"TypeError","status":"pending_payment","avail":3,"held":1,"orders":1,"payments":0,"units":1,"retry":"session_created","sameKey":true} FAIL
Closed only the migrated test database.
```

### Command 4

- **command**: `bash "$D/run" --conditions=react-server --require tsx/cjs "$D/cart.cjs" 2>&1`
- **date**: 2026-12-13T09:42:38.831Z
- **exit**: 1

```text
Stand-alone PR 280 f836d2e6b4824f3c691a36667943c940228d887f | Node v22.22.3 | synthetic data; outbound payment keys absent
Verified disposable db 16.16 migrations 27
HIGH-02 owner creation {"kind":"guest","waiting":2,"distinctIds":2,"cartRows":2} FAIL
HIGH-02 owner creation {"kind":"user","waiting":2,"distinctIds":2,"cartRows":2} FAIL
HIGH-02 identity-first parallel adds {"kind":"guest","distinct":1,"units":2,"lines":1} PASS
HIGH-02 identity-first parallel adds {"kind":"user","distinct":1,"units":2,"lines":1} PASS
HIGH-02 incompatible add {"currency":"USD","other":"MXN","code":"currency_mismatch","kept":4999} PASS
HIGH-02 mixed rows read/edit/merge {"currency":"USD","errors":["currency_mismatch","currency_mismatch","currency_mismatch"],"guest":2,"target":0} PASS
HIGH-02 incompatible add {"currency":"MXN","other":"USD","code":"currency_mismatch","kept":4999} PASS
HIGH-02 mixed rows read/edit/merge {"currency":"MXN","errors":["currency_mismatch","currency_mismatch","currency_mismatch"],"guest":2,"target":0} PASS
HIGH-02 aggregate stock 2+2, stock 4 {"incError":"InsufficientStockError","addError":"InsufficientStockError","count":4} PASS
F02.3 server sibling edits {"results":[[1,2],[2,2],[0,2]]} PASS
HIGH-02 same variant, uppercase second POST {"status":200,"lines":2,"units":5,"stock":4} FAIL
F02.4 stale valid UUID after delete/re-add {"accepted":true,"replacementUnits":0} FAIL
Closed only the migrated test database.
```

### Command 5

- **command**: `bash "$D/run" --conditions=react-server --require tsx/cjs "$D/orders.cjs" 2>&1`
- **date**: 2026-12-13T09:42:40.223Z
- **exit**: 1

```text
Stand-alone PR 280 f836d2e6b4824f3c691a36667943c940228d887f | Node v22.22.3 | synthetic data; outbound payment keys absent
Verified disposable db 16.16 migrations 27
R-03 unconfigured {"status":402,"code":"payment_not_configured","avail":4,"held":0,"orders":0,"payments":0,"units":1} PASS
HIGH-06 direct inactive POST {"status":404,"units":0} PASS
HIGH-06 retired increase {"status":200,"units":2} FAIL
HIGH-06 retired merge {"moved":2,"retained":"deleted"} FAIL
HIGH-06 retired new checkout, intercepted provider {"status":200,"code":"session_created","avail":2,"held":2,"orders":1,"payments":1,"units":0,"requests":1} FAIL
A8 fail after transactional clear {"called":true,"avail":4,"held":0,"orders":0,"payments":0,"units":1} PASS
R-02 fee after 10000 to 9999 {"sub":9999,"fee":500} PASS
R-02 API lost response + retry {"one":[409,"payment_pending"],"two":[200,"session_created"],"stale":true,"correct":false,"avail":2,"held":2,"orders":2,"payments":1,"units":0,"providerKeys":2} FAIL
R-03 changes before session returns {"provider":"stripe","status":200,"code":"session_created","mid":3,"left":[0,0]} FAIL
R-03 changes before session returns {"provider":"conekta","status":200,"code":"session_created","mid":3,"left":[0,0]} FAIL
Closed only the migrated test database.
```

### Command 6

- **command**: `bash "$D/run" --conditions=react-server --require tsx/cjs "$D/concurrency.cjs" 2>&1`
- **date**: 2026-12-13T09:42:41.201Z
- **exit**: 1

```text
Stand-alone PR 280 f836d2e6b4824f3c691a36667943c940228d887f | Node v22.22.3 | synthetic data; outbound payment keys absent
Verified disposable db 16.16 migrations 27
R-02 simultaneous API submits, lost provider response {"observed":{"waiters":2,"our_block":true,"chain":true},"responses":[[409,"payment_pending"],[500,"internal_error"]],"avail":3,"held":1,"orders":1,"payments":0,"units":1,"providerKeys":1} FAIL
Closed only the migrated test database.
```

### Command 7

- **command**: `bash "$D/run" --conditions=react-server --require tsx/cjs "$D/booking.cjs" 2>&1`
- **date**: 2026-12-13T09:42:42.239Z
- **exit**: 1

```text
Stand-alone PR 280 f836d2e6b4824f3c691a36667943c940228d887f | Node v22.22.3 | synthetic data; outbound payment keys absent
Verified disposable db 16.16 migrations 27
R-03 new booking while paying for goods {"status":200,"code":"session_created","atResponse":{"status":"pending","linked":true,"ordered":false},"after":{"status":"pending","linked":false,"ordered":false},"left":0} FAIL
A6 retirement between hold and attach {"error":"not_found","existing":{"status":"pending","linked":false,"ordered":false}} FAIL
A6 new hold after retirement {"status":"pending"} FAIL
Closed only the migrated test database.
```

### Command 8

- **command**: `bash "$D/run" --require tsx/cjs "$D/build.cjs" 2>&1`
- **date**: 2026-12-13T09:42:50.304Z
- **exit**: 0

```text
Stand-alone PR 280 f836d2e6b4824f3c691a36667943c940228d887f | Node v22.22.3 | synthetic data; outbound payment keys absent

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 49ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 487ms
  Running TypeScript ...
  Finished TypeScript in 5.0s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/24) ...
  Generating static pages using 1 worker (6/24)
  Generating static pages using 1 worker (12/24)
  Generating static pages using 1 worker (18/24)
✓ Generating static pages using 1 worker (24/24) in 160ms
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

Removed only the build fixture.
```

### Command 9

- **command**: `bash "$D/run" --require tsx/cjs "$D/commerce-browser-red.cjs" 2>&1`
- **date**: 2026-12-13T09:43:01.035Z
- **exit**: 1

```text
Stand-alone PR 280 f836d2e6b4824f3c691a36667943c940228d887f | Node v22.22.3 | synthetic data; outbound payment keys absent
LOCAL ONLY: Chromium 158.0.8127.0 production bilingual Next, isolated migrated PostgreSQL, no payment providers, no contact or checkout submits
Fixture shipping [ 500, 0, 0 ]
HIGH-06 en {"allInactive":true,"buttonEnabled":true,"inStockOffer":true} invariant: FAIL
HIGH-04 en {"instantDelivery":true,"instantTrust":true,"returnTrust":true,"badges":true,"faqPreview":true,"faq":true,"faqLd":true,"hours":true,"dispatch":true,"returns":true} invariant: FAIL
HIGH-02 ordinary en {"added":200,"update":200,"remove":200,"same":true,"two":2,"db":2,"unlocked":true,"gone":true} invariant: PASS
F02.2/.4 insufficient stock en {"localized":true,"after":1,"actual":1,"cache":1,"goal":false} invariant: PASS
unconfigured checkout en {"noPayment":true,"disabled":true} invariant: PASS
F02.4/.6 accepted but response lost en {"upstream":200,"qtyAtDrop":2,"onLoss":1,"unchanged":true,"full":2,"reopened":1,"shipping":false,"subtotal":"$100.00"} invariant: FAIL
HIGH-06 es-MX {"allInactive":true,"buttonEnabled":true,"inStockOffer":true} invariant: FAIL
HIGH-04 es-MX {"instantDelivery":true,"instantTrust":true,"returnTrust":true,"badges":true,"faqPreview":true,"faq":true,"faqLd":true,"hours":true,"dispatch":true,"returns":true} invariant: FAIL
HIGH-02 ordinary es-MX {"added":200,"update":200,"remove":200,"same":true,"two":2,"db":2,"unlocked":true,"gone":true} invariant: PASS
F02.2/.4 insufficient stock es-MX {"localized":true,"after":1,"actual":1,"cache":1,"goal":false} invariant: PASS
unconfigured checkout es-MX {"noPayment":true,"disabled":true} invariant: PASS
F02.4/.6 accepted but response lost es-MX {"upstream":200,"qtyAtDrop":2,"onLoss":1,"unchanged":true,"full":2,"reopened":1,"shipping":false,"subtotal":"USD 100.00"} invariant: FAIL
Completed checks; nonzero means open storefront regressions.
Closed browser and local server; removed test-owned DB and cache.
```

### Command 10

- **command**: `bash "$D/run" --require tsx/cjs "$D/profile.cjs" 2>&1`
- **date**: 2026-12-13T09:43:33.199Z
- **exit**: 1

```text
Stand-alone PR 280 f836d2e6b4824f3c691a36667943c940228d887f | Node v22.22.3 | synthetic data; outbound payment keys absent
LOCAL ONLY: Chromium 158.0.8127.0 production bilingual Next, isolated migrated PostgreSQL, no payment providers, no contact or checkout submits
HIGH-02 happy amount + drawer eligibility USD-en {"amounts":[9999,10000,10001,10000,9999],"flags":[0,1,1,1,0]} invariant: PASS
F02.6 localized format USD-en {"first":["$99.99","$99.99","$99.99"]} invariant: PASS
F02.3 happy path USD-en {"matrix":[[1,1],[2,1],[1,1],[0,1]]} invariant: PASS
F02.5 two tabs, increase reply after removal USD-en {"before":2,"dbLines":0,"shown":1,"stale":2} invariant: FAIL
HIGH-02 happy amount + drawer eligibility USD-es-MX {"amounts":[9999,10000,10001,10000,9999],"flags":[0,1,1,1,0]} invariant: PASS
F02.6 localized format USD-es-MX {"first":["USD 99.99","$99.99","USD 99.99"]} invariant: FAIL
F02.3 happy path USD-es-MX {"matrix":[[1,1],[2,1],[1,1],[0,1]]} invariant: PASS
F02.5 two tabs, increase reply after removal USD-es-MX {"before":2,"dbLines":0,"shown":1,"stale":2} invariant: FAIL
HIGH-02 happy amount + drawer eligibility MXN-en {"amounts":[9999,10000,10001,10000,9999],"flags":[0,1,1,1,0]} invariant: PASS
F02.6 localized format MXN-en {"first":["MX$99.99","MX$99.99","MX$99.99"]} invariant: PASS
F02.3 happy path MXN-en {"matrix":[[1,1],[2,1],[1,1],[0,1]]} invariant: PASS
F02.5 two tabs, increase reply after removal MXN-en {"before":2,"dbLines":0,"shown":1,"stale":2} invariant: FAIL
HIGH-02 happy amount + drawer eligibility MXN-es-MX {"amounts":[9999,10000,10001,10000,9999],"flags":[0,1,1,1,0]} invariant: PASS
F02.6 localized format MXN-es-MX {"first":["$99.99","MX$99.99","$99.99"]} invariant: FAIL
F02.3 happy path MXN-es-MX {"matrix":[[1,1],[2,1],[1,1],[0,1]]} invariant: PASS
F02.5 two tabs, increase reply after removal MXN-es-MX {"before":2,"dbLines":0,"shown":1,"stale":2} invariant: FAIL
Completed checks; nonzero means open storefront regressions.
Closed browser and local server; removed test-owned DB and cache.
```

### Command 11

- **command**: `bash "$D/run" --require tsx/cjs "$D/issued.cjs" 2>&1`
- **date**: 2026-12-13T09:44:21.616Z
- **exit**: 1

```text
Stand-alone PR 280 f836d2e6b4824f3c691a36667943c940228d887f | Node v22.22.3 | synthetic data; outbound payment keys absent
npm run db:seed exit 0
node_modules/.bin/tsx scripts/seed.ts exit 0
npm run db:seed:legal exit 0

Running 4 tests using 1 worker

  ✓  1 [chromium] › tests/e2e/checkout-payment-states.spec.ts:27:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_failed banner and keeps the form retryable (1.3s)
  ✓  2 [chromium] › tests/e2e/checkout-payment-states.spec.ts:41:3 › Checkout payment states (ISS-105 client half) › renders the translated payment_pending banner (861ms)
  ✓  3 [chromium] › tests/e2e/checkout-payment-states.spec.ts:51:3 › Checkout payment states (ISS-105 client half) › ignores payment params outside the allowlist (836ms)
  ✘  4 [chromium] › tests/e2e/checkout-payment-states.spec.ts:57:3 › Checkout payment states (ISS-105 client half) › unconfigured checkout lands on confirmation with the not-configured notice (21.1s)


  1) [chromium] › tests/e2e/checkout-payment-states.spec.ts:57:3 › Checkout payment states (ISS-105 client half) › unconfigured checkout lands on confirmation with the not-configured notice

    TimeoutError: page.waitForURL: Timeout 20000ms exceeded.
    =========================== logs ===========================
    waiting for navigation until "load"
    ============================================================

      66 |
      67 |     await Promise.all([
    > 68 |       page.waitForURL(/\/orders\/ORD-/, { timeout: 20000 }),
         |            ^
      69 |       page.locator('button[type="submit"]').click(),
      70 |     ]);
      71 |
        at /tmp/com-275-280-compare.4hz9vWvu/pr/tests/e2e/checkout-payment-states.spec.ts:68:12

    attachment #1: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/checkout-payment-states-Ch-b1ffe-h-the-not-configured-notice-chromium/test-failed-1.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/checkout-payment-states-Ch-b1ffe-h-the-not-configured-notice-chromium/error-context.md

  1 failed
    [chromium] › tests/e2e/checkout-payment-states.spec.ts:57:3 › Checkout payment states (ISS-105 client half) › unconfigured checkout lands on confirmation with the not-configured notice
  3 passed (25.5s)
Removed only the E2E fixture.
```

### Command 12

- **command**: `set -e; for file in verify.py run isolated.cjs build.cjs issued.cjs derive.py; do echo "BEGIN-$file"; cat "$D/$file"; echo "END-$file"; done`
- **date**: 2026-12-13T09:44:21.628Z
- **exit**: 0

```text
BEGIN-verify.py
from pathlib import Path
import subprocess,hashlib
D=Path(__file__).parent
rows=[x.split('\t')[:2] for x in (D/'files.tsv').read_text().splitlines()]
pr=dict(rows);assert len(pr)==len(rows)==147
for name,oid in rows:
 data=(D/'pr'/name).read_bytes()
 assert hashlib.sha1(b'blob '+str(len(data)).encode()+b'\0'+data).hexdigest()==oid,name
git=lambda *a:subprocess.check_output(['git',*a],text=True).strip()
assert git('rev-parse','HEAD')=='54a2bd453d48c251aa91c8a1e23e5a82ccddde01'
base='0c6222f0b5a6d673c84584450bb53b348629bb4a'
ours=set(git('diff','--name-only',base+'...HEAD').splitlines())
shared=ours&pr.keys()
same={n for n in shared if git('rev-parse','HEAD:'+n)==pr[n]}
print('Review checkout',git('rev-parse','HEAD'),git('status','--porcelain'))
print('Source under test: PR #280 f836d2e6b4824f3c691a36667943c940228d887f')
print('PR file hashes checked:',len(pr),'#275 paths:',len(ours),'common:',len(shared),'identical:',len(same))
assert Path('package-lock.json').read_bytes()==(D/'pr/package-lock.json').read_bytes()
print('Same package-lock.json: yes')
END-verify.py
BEGIN-run
set -eu
cd "$D/pr"
export BROWSERS="${BROWSERS:-}"
exec env -i PATH="$PATH" HOME="$D/home" LANG=C.UTF-8 TZ=UTC NEXT_TELEMETRY_DISABLED=1 npm_config_offline=true LD_LIBRARY_PATH="${LIBS:-}" PLAYWRIGHT_BROWSERS_PATH="$BROWSERS" EMAIL_PROVIDER=mailpit EMAIL_ALLOW_MAILPIT_IN_PRODUCTION=true \
  node --require "$D/isolated.cjs" "$@"
END-run
BEGIN-isolated.cjs
const {randomBytes}=require('node:crypto');
for (const key of ['ORDER_PROOF_SECRET','BETTER_AUTH_SECRET','UNSUBSCRIBE_SECRET','STRIPE_WEBHOOK_SECRET','CONEKTA_WEBHOOK_SECRET']) process.env[key]=randomBytes(32).toString('hex');
process.env.NEXT_PUBLIC_APP_URL='http://localhost:3000';
console.log('Stand-alone PR 280 f836d2e6b4824f3c691a36667943c940228d887f | Node',process.version,'| synthetic data; outbound payment keys absent');
END-isolated.cjs
BEGIN-build.cjs
const repo=file=>require(require('node:path').resolve(file));
const {createDisposableDatabase}=repo('tests/helpers/disposable-database.ts');
const {spawnSync}=require('node:child_process');
(async()=>{
 const f=await createDisposableDatabase();
 try {
  await f.migrateThrough();
  await f.client`update store_currency_settings set currency='USD' where id=1`;
  await repo('src/modules/compliance/seed.ts').seedLegalDefaults(f.connection);
  const result=spawnSync('npm',['run','build'],{stdio:'inherit',env:{...process.env,DATABASE_URL:f.url,DATABASE_URL_UNPOOLED:f.url}});
  process.exitCode=result.status??2;
 } finally { await f.close();console.log('Removed only the build fixture.'); }
})().catch(e=>{console.error(e.name,e.code);process.exitCode=2});
END-build.cjs
BEGIN-issued.cjs
const repo=file=>require(require('node:path').resolve(file));
const {createDisposableDatabase}=repo('tests/helpers/disposable-database.ts');
const {spawnSync}=require('node:child_process');
(async()=>{
 const f=await createDisposableDatabase();
 try {
  await f.migrateThrough();
  await f.client`update store_currency_settings set currency='USD' where id=1`;
  const env={...process.env,DATABASE_URL:f.url,DATABASE_URL_UNPOOLED:f.url,PLAYWRIGHT_DISABLE_VIDEO:'1',CI:'1'};
  for(const [cmd,...args] of [['npm','run','db:seed'],['node_modules/.bin/tsx','scripts/seed.ts'],['npm','run','db:seed:legal']]){
   const result=spawnSync(cmd,args,{env});console.log(cmd,args.join(' '),'exit',result.status);
   if(result.status!==0)throw new Error('seed failed');
  }
  const r=spawnSync('node_modules/.bin/playwright',['test','tests/e2e/checkout-payment-states.spec.ts','--project=chromium','--retries=0','--reporter=list'],{stdio:'inherit',env});
  process.exitCode=r.status??2;
 } finally {await f.close();console.log('Removed only the E2E fixture.');}
})().catch(e=>{console.error(e.name,e.code);process.exitCode=2});
END-issued.cjs
BEGIN-derive.py
# From #275 at 54a2bd4 (diagnostics only). Run at the review checkout root.
from pathlib import Path
D=Path(__file__).parent
log=Path('reports/GH-275-REVIEW.md').read_text()
def extract(n):return log.split('BEGIN-'+n+'.cjs\n',1)[1].split('END-'+n+'.cjs\n',1)[0]
a=extract('post-reservation'); c=extract('commerce-red'); b=extract('commerce-browser-red')
start=a[:a.index('    console.log("HIGH-06:')]
start=start.replace('storePolicy.shipping = { freeThresholdInCents: 10000, standardInCents: 500 };','''
    const setProfile = currency => sql`update store_currency_settings set currency=${currency}, shipping_policies='{"USD":{"freeThresholdInCents":10000,"standardInCents":500},"MXN":{"freeThresholdInCents":10000,"standardInCents":500}}'::jsonb where id=1`;
    await setProfile('USD');
    const [meta]=await sql`select current_setting('server_version') as pg,(select count(*)::int from drizzle.__drizzle_migrations) as applied`;
    console.log('Verified disposable db',meta.pg,'migrations',meta.applied);
    assert.equal(meta.applied,27);''')
end=a[a.rindex('  } finally {'):].replace('s.includes("post-reservation.cjs")','s.includes(process.argv[1])')
matrix=a[a.index('    console.log(\n      "R-01:'):a.rindex('  } finally {')]
matrix=matrix.replace('        const { cartId } = await makeCart(currency);','        await setProfile(currency);\n        const { cartId } = await makeCart(currency);')
matrix=matrix.replace('        const matched =','''        assert.equal(result.paymentStatus,'session_created');
        assert.deepEqual(requests[0].lines.map(l=>[l.unit,l.qty]).sort(),
          [[4950,2],[subtotal-9900,1],[tax,1],...(shipping?[[shipping,1]]:[])].sort());
        const matched =''')
(D/'money.cjs').write_text(start+matrix+end)
common='''
const {orderService:o}=repo('src/modules/orders/service.ts');
const {stableCheckoutIdempotencyKey:key}=repo('src/modules/payments/checkout.ts');
const c=cart,pg=sql,problem=check,pause=require('node:timers/promises').setTimeout;
const guest=()=>c.getOrCreateGuestCart(id());
const sku=async(p,currency='USD')=>(await makeVariant(currency,p)).variantId;
const add=(cartId,variantId,quantity=1)=>c.addItem(cartId,{variantId,quantity});
const post=async (cartId,paymentProvider='stripe')=>{
 const r=await checkoutApi.POST(request(cartId,'checkout','POST',{...input,paymentProvider}),context);
 const json=await r.json();return [r.status,json.error?.code??json.data?.paymentStatus];
};
const state=async(v)=>(await sql`select available_stock as avail,reserved_stock as held,
 (select count(distinct order_id)::int from order_items where variant_id=${v}) as orders,
 (select count(*)::int from payments p join order_items oi on oi.order_id=p.order_id where oi.variant_id=${v}) as payments,
 coalesce((select sum(quantity)::int from cart_items where variant_id=${v}),0) as units
 from inventory_levels where variant_id=${v}`)[0];
const enable=()=>Object.assign(process.env,{STRIPE_SECRET_KEY:id(),CONEKTA_PRIVATE_KEY:id()});
const sent=[];
const respond=async(url,init)=>{
 const stripe=url==='https://api.stripe.com/v1/checkout/sessions';
 assert.ok(stripe||url==='https://api.conekta.io/orders');
 const f=stripe?new URLSearchParams(init.body):JSON.parse(init.body);
 const orderId=stripe?f.get('metadata[orderId]'):f.metadata.orderId;
 const [r]=await sql`select total_in_cents as amount, currency,subtotal_in_cents as sub, shipping_in_cents as ship,idempotency_key as family from orders where id=${orderId}`;
 sent.push({...r,orderId,key:new Headers(init.headers).get('Idempotency-Key')});
 const hosted='https://checkout.example.test/demo';
 return Response.json(stripe?{id:id(),amount_total:r.amount,currency:r.currency,url:hosted}:{id:id(),amount:r.amount,currency:r.currency,checkout:{url:hosted}});
};
'''
owners=c[c.index('    for (const kind of ["guest"'):c.index('    const mixedCart =')]
cart='''
for(const kind of ['guest','user']){
 const owner=id(),v=await sku(4999);
 if(kind==='user')await db.insert(users).values({id:owner,email:'user-atomic@example.test'});
 const call=()=>c[kind==='guest'?'addItemForGuestSession':'addItemForUser'](owner,{variantId:v,quantity:1});
 const results=await Promise.all([call(),call()]);
 const distinct=new Set(results.map(r=>r.cartId)).size, after=await c.getCart(results[0].cartId);
 check('HIGH-02 identity-first parallel adds',{kind,distinct,units:after.itemCount,lines:after.items.length},distinct===1&&after.itemCount===2&&after.items.length===1);
}
for(const [currency,other] of [['USD','MXN'],['MXN','USD']]){
 await setProfile(currency);
 const g=id(),v=await sku(4999,currency),otherId=await sku(5001,other);
 const {cartId}=await c.addItemForGuestSession(g,{variantId:v,quantity:1});
 const apiAdd=async v=>cartApi.POST(request(cartId,'cart','POST',{variantId:v,quantity:1}),context);
 const bad=await apiAdd(otherId),code=(await bad.json()).error?.code;
 const ret=await c.getCart(cartId);
 check('HIGH-02 incompatible add',{currency,other,code,kept:ret.subtotalInCents},code==='currency_mismatch'&&ret.subtotalInCents===4999&&ret.itemCount===1);
 const userId=id();await db.insert(users).values({id:userId,email:id()+'@example.test'});
 const dest=await c.getOrCreateUserCart(userId);
 await sql`insert into cart_items(cart_id,variant_id,quantity) values (${cartId},${otherId},1)`;
 const calls=[()=>c.getCart(cartId),()=>c.updateItemQuantity(cartId,ret.items[0].id,2),()=>c.mergeGuestCart(g,userId)];
 const errors=[];for(const call of calls)errors.push(await call().then(()=>null,e=>e.code));
 const [left]=await sql`select coalesce(sum(quantity),0)::int units from cart_items where cart_id=${cartId}`;
 const target=(await c.getCart(dest)).itemCount;
 check('HIGH-02 mixed rows read/edit/merge',{currency,errors,guest:left.units,target},errors.every(e=>e==='currency_mismatch')&&target===0&&left.units===2);
}
await setProfile('USD');
{
 const {productId,variantId}=await makeVariant('USD',2500);const optionId=id(),cId=await guest();
 await db.insert(productOptions).values({id:optionId,productId,name:'Engraving',type:'text'});
 const pick=(text,quantity=1)=>c.addItem(cId,{variantId,quantity,selectedOptions:{[optionId]:{text}}});
 const one=(await pick(' A ')).items[0].id;
 const merged=await pick('A');assert.equal(merged.items.length,1);assert.equal(merged.items[0].id,one);
 const both=await pick('B',2);const two=both.items.find(x=>x.id!==one).id;
 const incError=await c.updateItemQuantity(cId,one,3).catch(e=>e.name),addError=await pick('B').catch(e=>e.name);
 const count=(await c.getCart(cId)).itemCount;
 check('HIGH-02 aggregate stock 2+2, stock 4',{incError,addError,count},incError==='InsufficientStockError'&&addError==='InsufficientStockError'&&count===4);
 const results=[];
 for(const call of [()=>c.updateItemQuantity(cId,one,1),()=>c.updateItemQuantity(cId,one,2),()=>c.removeItem(cId,one)]){
  const after=await call();results.push([one,two].map(ref=>after.items.find(x=>x.id===ref)?.quantity??0));
 }
 check('F02.3 server sibling edits',{results},JSON.stringify(results)==='[[1,2],[2,2],[0,2]]');
}
{
 const v=await sku(2500),a=await guest();await add(a,v,4);
 const r=await cartApi.POST(request(a,'cart','POST',{variantId:v.toUpperCase(),quantity:1}),context);
 const read=await c.getCart(a);check('HIGH-02 same variant, uppercase second POST',{status:r.status,lines:read.items.length,units:read.itemCount,stock:4},r.status>=400&&read.itemCount===4);
}
{
 const v=await sku(4500),a=await guest(),old=(await add(a,v)).items[0].id;await c.removeItem(a,old);
 const replacement=(await add(a,v)).items[0].id;assert.notEqual(old,replacement);
 const stale=await c.removeItem(a,old,{variantId:v,selectedOptions:{}});
 const left=(await c.getCart(a)).itemCount;
 check('F02.4 stale valid UUID after delete/re-add',{accepted:!!stale,replacementUnits:left},!stale&&left===1);
}
'''
(D/'cart.cjs').write_text(start+common+owners+cart+end)
failure='''
for(const provider of ['stripe','conekta']) {
 const currency=provider==='stripe'?'USD':'MXN';await setProfile(currency);
 for(const fault of ['bad json','no id','wrong amount','wrong currency','json null']) {
  const a=await guest(),v=await sku(9999,currency);await add(a,v);
  sent.length=0;global.fetch=async(...args)=>{
   const r=await respond(...args),body=await r.json();
   if(fault==='bad json')return new Response('{');
   if(fault==='json null')return Response.json(null);
   if(fault==='no id')delete body.id;
   if(fault==='wrong amount')body[provider==='stripe'?'amount_total':'amount']-=1;
   if(fault==='wrong currency')body.currency=currency==='USD'?'MXN':'USD';
   return Response.json(body);
  };
  const submit=()=>createCheckoutSession({...input,baseUrl:origin,cartId:a,paymentProvider:provider});
  const code=await submit().then(r=>r.paymentStatus,e=>e.code||e.name);
  assert.equal(sent.length,1);const s=await state(v);
  const [r]=await sql`select status from orders where id=${sent[0].orderId}`;
  global.fetch=respond;const retry=await submit().then(r=>r.paymentStatus,e=>e.code||e.name);
  const sameKey=sent.length===2&&sent[0].key===sent[1].key;
  check('A7/R-01 '+provider+' '+fault,{code,status:r.status,...s,retry,sameKey},
   code==='payment_pending'&&r.status==='pending_payment'&&s.held===1&&s.units===1&&s.orders===1&&!s.payments&&sameKey&&retry==='session_created');
 }
}
'''
(D/'invalid.cjs').write_text(start+common+'enable();\n'+failure+end)
checkout='''
{
 const a=await guest(),v=await sku(9999);await add(a,v);const [status,code]=await post(a);const s=await state(v);
 check('R-03 unconfigured',{status,code,...s},status===402&&code==='payment_not_configured'&&s.units===1&&!s.orders&&!s.held&&!s.payments);
}
const {variantId:off}=await makeVariant('USD',1000,false),g=await guest();
const rejected=await cartApi.POST(request(g,'cart','POST',{variantId:off,quantity:1}),context);
const units=(await c.getCart(g)).itemCount;
check('HIGH-06 direct inactive POST',{status:rejected.status,units},[404,409,422].includes(rejected.status)&&!units);
{
 const {cartId,guestSessionId}=await makeCart('USD'),v=await sku(1800),line=(await add(cartId,v)).items[0];
 await db.update(productVariants).set({isActive:false}).where(eq(productVariants.id,v));
 const edit=await cartApi.PATCH(request(cartId,'cart','PATCH',{itemId:line.id,quantity:2}),context);
 const count=(await c.getCart(cartId)).itemCount;
 check('HIGH-06 retired increase',{status:edit.status,units:count},edit.status>=400&&count===1);
 const userId=id();await db.insert(users).values({id:userId,email:'merge@example.test'});
 const target=await c.getOrCreateUserCart(userId);
 await c.mergeGuestCart(guestSessionId,userId).catch(e=>{if(!['not_found','variant_inactive'].includes(e.code))throw e});
 const moved=(await c.getCart(target)).itemCount,retained=(await c.getCart(cartId))?.itemCount;
 check('HIGH-06 retired merge',{moved,retained:retained??'deleted'},moved===0&&retained===count);
}
enable();global.fetch=respond;
{
 const a=await guest(),v=await sku(1200);await add(a,v,2);
 await db.update(productVariants).set({isActive:false}).where(eq(productVariants.id,v));
 const [status,code]=await post(a),s=await state(v);
 check('HIGH-06 retired new checkout, intercepted provider',{status,code,...s,requests:sent.length},status===409&&s.units===2&&!s.orders&&!s.held&&!s.payments&&!sent.length);
}
{
 const a=await guest(),v=await sku(1200);await add(a,v);
 const old=c.clearCartInTransaction;let called=false;
 c.clearCartInTransaction=async(...args)=>{await old.apply(c,args);called=true;throw new Error('rollback control')};
 try {await assert.rejects(o.checkout({cartId:a,idempotencyKey:id(),guestEmail:input.guestEmail,shippingAddress:input.shippingAddress,billingAddress:input.shippingAddress}),/rollback control/)}
 finally{c.clearCartInTransaction=old}
 const s=await state(v);check('A8 fail after transactional clear',{called,...s},called&&s.units===1&&!s.orders&&!s.held);
}
{
 const a=await guest(),v=await sku(9999),penny=await sku(1);await add(a,v);
 const first=await add(a,penny);const old=o.getLatestOrderByIdempotencyPrefix;let after;
 o.getLatestOrderByIdempotencyPrefix=async(...args)=>{
  if(!after)after=await c.removeItem(a,first.items.find(x=>x.variantId===penny).id);
  return old.apply(o,args);
 };
 sent.length=0;global.fetch=async(...args)=>{await respond(...args); throw new TypeError('lost response')};
 let one;try{one=await post(a);}finally{o.getLatestOrderByIdempotencyPrefix=old;global.fetch=respond}
 assert.equal(sent.length,1);const saved=sent[0];
 check('R-02 fee after 10000 to 9999',{sub:saved.sub,fee:saved.ship},saved.sub===9999&&saved.ship===500);
 const stale=saved.family===key(a,first.items),correct=saved.family===key(a,after.items);
 const two=await post(a);const s=await state(v);const keys=new Set(sent.map(x=>x.key)).size;
 check('R-02 API lost response + retry',{one,two,stale,correct,...s,providerKeys:keys},correct&&!stale&&s.orders===1&&s.held===1&&keys===1);
}
for(const provider of ['stripe','conekta']){
 const currency=provider==='stripe'?'USD':'MXN';await setProfile(currency);
 const a=await guest(),v=await sku(9999,currency),other=await sku(1,currency);await add(a,v);
 let mid;global.fetch=async(...args)=>{const r=await respond(...args);await add(a,v);mid=(await add(a,other)).itemCount;return r};
 const [status,code]=await post(a,provider);global.fetch=respond;const after=await c.getCart(a);
 const left=[v,other].map(ref=>after.items.find(x=>x.variantId===ref)?.quantity??0);
 check('R-03 changes before session returns',{provider,status,code,mid,left},status===200&&mid===3&&left[0]===1&&left[1]===1);
}
'''
(D/'orders.cjs').write_text(start+common+checkout+end)
booking='''
const {collaboratorProfiles,collaboratorAvailability,bookingConfigs}=repo('src/infrastructure/db/schema.ts');
const booking=repo('src/modules/booking/service.ts');
const customerId=id(),collaboratorId=id();
await db.insert(users).values([{id:customerId,email:'booking@example.test',role:'customer'},{id:collaboratorId,email:'calendar@example.test',role:'collaborator'}]);
await db.insert(collaboratorProfiles).values({userId:collaboratorId,displayName:'Fixture',isAcceptingBookings:true});
for(let dayOfWeek=0;dayOfWeek<=6;dayOfWeek++)await db.insert(collaboratorAvailability).values({collaboratorId,dayOfWeek,startMinutes:540,endMinutes:1020});
const {productId,variantId}=await makeVariant('USD',5000);
await db.update(products).set({productType:'booking'}).where(eq(products.id,productId));
await db.insert(bookingConfigs).values({variantId,durationMinutes:30,bufferMinutes:0,assigneeMode:'any'});
const slots=await booking.getAvailableSlotsForVariant({variantId,startDate:new Date(Date.now()+86400000),endDate:new Date(Date.now()+7*86400000),collaboratorId});
assert.ok(slots.length>=3);
const reserve=i=>booking.reserveSlotForCheckout({variantId,customerId,scheduledStartAt:slots[i].start,scheduledEndAt:slots[i].end,collaboratorId});
const attach=(a,h)=>c.addItemWithResult(a,{variantId,quantity:1},{bookingNumber:h.bookingNumber,userId:customerId});
const snapshot=async h=>(await sql`select status, cart_item_id is not null as linked, order_id is not null as ordered from bookings where id=${h.id}`)[0];
const a=await guest(),v=await sku(9100);await add(a,v);
const h=await reserve(0);enable();let atResponse;
global.fetch=async(...args)=>{const r=await respond(...args);await attach(a,h);atResponse=await snapshot(h);return r};
const [status,code]=await post(a);global.fetch=respond;
const after=await snapshot(h),left=(await c.getCart(a)).itemCount;
check('R-03 new booking while paying for goods',{status,code,atResponse,after,left},status===200&&atResponse.linked&&after.linked&&left===1);
const b=await guest(),valid=await reserve(1);
await db.update(productVariants).set({isActive:false}).where(eq(productVariants.id,variantId));
const error=await attach(b,valid).then(()=>null,e=>e.code??e.name);
const existing=await snapshot(valid);
check('A6 retirement between hold and attach',{error,existing},!!error&&existing.status==='cancelled');
const ret=await reserve(2).catch(e=>({error:e.code}));
check('A6 new hold after retirement',{status:ret.status,error:ret.error},!!ret.error&&!ret.status);
'''
(D/'booking.cjs').write_text(start+common+booking+end)
browser=b[:b.index('      const update = await post')]
browser=browser.replace('    await seedLegalDefaults(db);',"    await seedLegalDefaults(db);await pg`update store_currency_settings set currency='USD' where id=1`;")
browser=browser.replace('map(shippingForSubtotal)','map(n=>shippingForSubtotal(n,{freeThresholdInCents:10000,standardInCents:500}))').replace('commerce_drawer_cart_v1','commerce_drawer_cart_v2')
browser+="""
      const plus=drawer.getByRole('button',{name:t.Cart.increaseQuantity});
      const count=async()=>Number(await drawer.locator('span[aria-live="polite"]').textContent());
      const free=async()=>(await drawer.innerText()).includes(t.Cart.unlockedFreeShipping);
      const rows=()=>pg`select id,quantity from cart_items where variant_id=${variantId}`;
      const idle=()=>page.waitForFunction(()=>document.querySelector('[data-testid="cart-drawer"] li button:enabled'));
      const update=await post(plus);await idle();const [saved]=await rows();const two=await count();
      const same=(await stored())[0].id===saved.id,unlocked=await free();
      const remove=await post(drawer.getByRole('button',{name:t.Cart.remove,exact:true}));
      await drawer.getByTestId('cart-drawer-empty').waitFor();
      const gone=!(await rows()).length&&!(await stored()).length;
      observe('HIGH-02 ordinary '+locale,{added,update,remove,same,two,db:saved.quantity,unlocked,gone},same&&two===2&&saved.quantity===2&&unlocked&&gone);
      await drawer.locator('[data-cart-drawer-close]').click();await post(buy);await idle();
      await pg`update inventory_levels set total_stock=1,available_stock=1 where variant_id=${variantId}`;
      await post(plus);
      const alert=drawer.getByRole('alert');await alert.waitFor();await idle();
      const localized=(await alert.innerText()).includes(t.Cart.insufficientStock);
      const after=await count(),actual=(await rows())[0].quantity,cache=(await stored())[0].quantity,goal=await free();
      observe('F02.2/.4 insufficient stock '+locale,{localized,after,actual,cache,goal},localized&&after===1&&actual===1&&cache===1&&!goal);
      await alert.getByRole('button').click();await alert.waitFor({state:'hidden'});
      await pg`update inventory_levels set total_stock=4,available_stock=4 where variant_id=${variantId}`;
      let upstream=0,qtyAtDrop=0;
      await page.route('**/*',async route=>{
        if(upstream||route.request().method()!=='POST'||!route.request().headers()['next-action'])return route.fallback();
        const resp=await route.fetch();upstream=resp.status();qtyAtDrop=(await rows())[0].quantity;
        return route.abort('failed');
      });
      await plus.click();await alert.waitFor();await idle();
      const onLoss=await count(),unchanged=(await alert.innerText()).includes(t.Cart.cartMutationFailed);
      await get('/cart');await page.reload();
      await page.locator('div[hidden][id^="S:"]').first().waitFor({state:'detached'});
      const full=Number(await page.locator('main input[name=quantity]').inputValue());
      await page.getByTestId('cart-drawer-trigger').click();await idle();
      const reopened=await count(),shipping=await free();
      await get('/checkout');
      const subtotal=await page.getByText(t.Checkout.orderSubtotal,{exact:true}).evaluate(el=>el.nextElementSibling.textContent);
      const noPayment=await page.getByTestId('checkout-payment-unavailable').isVisible();
      const disabled=await page.getByRole('button',{name:t.Checkout.placeOrder}).isDisabled();
      observe('unconfigured checkout '+locale,{noPayment,disabled},noPayment&&disabled);
      observe('F02.4/.6 accepted but response lost '+locale,{upstream,qtyAtDrop,onLoss,unchanged,full,reopened,shipping,subtotal},
        upstream===200&&qtyAtDrop===2&&reopened===full&&full===2&&shipping&&!unchanged);
"""
browser+=b[b.index('      await context.close();'):]
(D/'commerce-browser-red.cjs').write_text(browser)
profile=browser[:browser.index('    console.log("Fixture shipping"')]
profile+="""
    for(const currency of ['USD','MXN'])for(const locale of ['en','es-MX']) {
      await pg`update store_currency_settings set currency=${currency}, shipping_policies='{"USD":{"freeThresholdInCents":10000,"standardInCents":500},"MXN":{"freeThresholdInCents":10000,"standardInCents":500}}'::jsonb where id=1`;
      const slug=currency+'-'+locale,base=await insert('base-'+slug,true),penny=await insert('penny-'+slug,true);
      await pg`update product_variants set currency=${currency},price_in_cents=9998 where id=${base}`;
      const [{p}]=await pg`update product_variants set currency=${currency},price_in_cents=1 where id=${penny} returning product_id as p`;
      const option=id();await db.insert(repo('src/infrastructure/db/schema.ts').productOptions).values({id:option,productId:p,type:'text',name:'Message'});
"""
profile+=browser[browser.index('      const t = repo('):browser.index('      const home =')]
profile+="""
      await get('/products/base-'+slug);
      const accepted=page.getByTestId('cookie-accept-all');if(await accepted.isVisible())await accepted.click();
      const buy=page.getByTestId('add-to-cart-button');
"""
profile+=browser[browser.index('      const post = async'):browser.index('      const update=await post')]
profile+="""
      const close=()=>drawer.locator('[data-cart-drawer-close]').click();await close();
      await get('/products/penny-'+slug);
      const choose=async text=>{await page.getByTestId('product-custom-options').locator('input').fill(text);await post(buy);await idle()};
      const act=async (op,txt='First')=>{await post(drawer.locator('li').filter({hasText:txt}).getByRole('button',{name:op,exact:true}));await idle()};
      await choose('First');const tab=await context.newPage();tab.setDefaultTimeout(10000);
      const getTab=async path=>{const r=await tab.goto(origin+'/'+locale+path);assert.equal(r.status(),200);await tab.locator('div[hidden][id^="S:"]').first().waitFor({state:'detached'})};
      const {formatMoney}=repo('src/lib/money.ts');const norm=x=>x.replace(/\\s/g,'');
      let amounts=[],flags=[],money=[],sameFormat=true,ok=true;
      for(const [i,n] of [9999,10000,10001,10000,9999].entries()){
        if(i)await act(i<3?t.Cart.increaseQuantity:t.Cart.decreaseQuantity);
        const threshold=await free();const drawerMoney=await drawer.getByText(t.Cart.subtotal,{exact:true}).evaluate(e=>e.nextElementSibling.textContent);
        await getTab('/cart');const full=await tab.getByText(t.Cart.subtotal+':',{exact:true}).evaluate(e=>e.nextElementSibling.textContent);
        await getTab('/checkout');const checkout=await tab.getByText(t.Checkout.orderSubtotal,{exact:true}).evaluate(e=>e.nextElementSibling.textContent);
        const [row]=await pg`select sum(i.quantity*v.price_in_cents)::int sub from cart_items i join product_variants v on v.id=i.variant_id where v.id in (${base},${penny})`;
        const expected=formatMoney(n,currency,locale);
        if(!i)money=[drawerMoney,full,checkout];amounts.push(row.sub);flags.push(+threshold);
        ok&&=row.sub===n&&threshold===(n>=10000)&&[drawerMoney,checkout].every(x=>norm(x)===norm(expected))&&[expected,formatMoney(n,currency)].map(norm).includes(norm(full));
        sameFormat&&=norm(full)===norm(expected);
      }
      observe('HIGH-02 happy amount + drawer eligibility '+slug,{amounts,flags},ok);
      observe('F02.6 localized format '+slug,{first:money},sameFormat);
      await close();await choose('Second');const matrix=[];
      for(const op of [null,t.Cart.increaseQuantity,t.Cart.decreaseQuantity,t.Cart.remove]){
        if(op)await act(op);
        const lines=await pg`select id,quantity,selected_options as opts from cart_items where variant_id=${penny}`;
        const cache=await stored();
        assert.ok(lines.every(y=>cache.some(x=>x.id===y.id&&x.quantity===y.quantity)));
        const pair=[];
        for(const label of ['First','Second']){
          const num=lines.find(x=>x.opts[option].text===label)?.quantity??0;
          const ui=drawer.locator('li').filter({hasText:label});
          assert.equal(await ui.count(),num?1:0);
          if(num)assert.equal(Number(await ui.locator('span[aria-live="polite"]').textContent()),num);
          pair.push(num);
        }matrix.push(pair);
      }
      observe('F02.3 happy path '+slug,{matrix},JSON.stringify(matrix)==='[[1,1],[2,1],[1,1],[0,1]]');
      const saved=await stored();
      await tab.evaluate(items=>sessionStorage.setItem('commerce_drawer_cart_v2',JSON.stringify(items)),saved);
      await getTab('/cart');await tab.getByTestId('cart-drawer-trigger').click();
      let noted,finish;const held=new Promise(r=>noted=r),release=new Promise(r=>finish=r);
      await page.route('**/*',async route=>{
        if(route.request().method()!=='POST'||!route.request().headers()['next-action'])return route.fallback();
        const resp=await route.fetch();noted(resp.status());await release;return route.fulfill({response:resp});
      });
      const pending=act(t.Cart.increaseQuantity,'Second');let before;
      try{
        assert.equal(await held,200);before=(await pg`select quantity from cart_items where variant_id=${penny}`)[0].quantity;
        const second=tab.getByTestId('cart-drawer').locator('li').filter({hasText:'Second'});
        const [res]=await Promise.all([tab.waitForResponse(r=>r.request().method()==='POST'&&!!r.request().headers()['next-action']),second.getByRole('button',{name:t.Cart.remove,exact:true}).click()]);
        await res.finished();assert.equal(res.status(),200);
      }finally{finish()}
      await pending;await close();await page.getByTestId('cart-drawer-trigger').click();await idle();
      const dbLines=(await pg`select id from cart_items where variant_id=${penny}`).length;
      const shown=await drawer.locator('li').filter({hasText:'Second'}).count();
      const stale=(await stored()).find(x=>x.variantId===penny)?.quantity??0;
      observe('F02.5 two tabs, increase reply after removal '+slug,{before,dbLines,shown,stale},before===2&&dbLines===0&&shown===0&&stale===0);
"""
profile+=browser[browser.index('      await context.close();'):].replace('commerce-browser-red.cjs','profile.cjs')
(D/'profile.cjs').write_text(profile)
concurrency='''
enable();
const a=await guest(),v=await sku(9999);await add(a,v);
global.fetch=async(...args)=>{await respond(...args);throw new TypeError('lost response')};
let one,two,observed;
await sql.begin(async tx=>{
 await tx`lock table orders in share mode`;
 const wait=async n=>{
  const until=Date.now()+8000;
  do{
   const [r]=await tx`with waiters as (select distinct pid,pg_blocking_pids(pid) blockers from pg_locks where not granted and pid in (select pid from pg_locks where database=(select oid from pg_database where datname=current_database()))) select count(*)::int as waiters,bool_or(pg_backend_pid()=any(blockers)) as our_block,exists(select 1 from waiters a join waiters b on a.pid=any(b.blockers) where pg_backend_pid()=any(a.blockers)) as chain from waiters`;
   if(r.waiters===n&&r.our_block&&(n===1||r.chain))return r;
   await pause(20);
  }while(Date.now()<until);throw new Error('barrier not observed');
 };
 one=post(a);await wait(1);two=post(a);observed=await wait(2);
});
const responses=await Promise.all([one,two]),s=await state(v);
check('R-02 simultaneous API submits, lost provider response',{observed,responses,...s,providerKeys:new Set(sent.map(x=>x.key)).size},responses.every(r=>r[1]==='payment_pending')&&s.held===1&&s.orders===1&&s.units===1);
'''
(D/'concurrency.cjs').write_text(start+common+concurrency+end)
END-derive.py
```

## Appended 2026-12-13T09:49:02.310Z

- **command**: `bash "$D/controls" branch 2>&1`
- **exit**: 1

```text
Isolated source: branch 54a2bd453d48c251aa91c8a1e23e5a82ccddde01
Test-owned database 16.16 23 migrations
A2 create with omitted positions [0,0] FAIL
A2 replacement 0,1 [0,1] PASS
A2 replacement 4,12 [4,12] FAIL
A2 replacement 0,0 [0,0] FAIL
A4 bilingual probe alone, synthetic login body at all legal URLs {"adminControls":2,"legal":12,"falsePasses":12} FAIL
Isolated #275 build es-MX:never, exit 0
A3 GET same origin [[308,"/es-MX/catalog?q=tv"],[200,"/catalog?q=tv"]] PASS
A3 GET same origin [[308,"/es-MX/catalog/?q=tv"],[308,"/es-MX/catalog?q=tv"],[200,"/catalog?q=tv"]] FAIL
A3 HEAD same origin [[308,"/es-MX/catalog?q=tv"],[200,"/catalog?q=tv"]] PASS
A3 HEAD same origin [[308,"/es-MX/catalog/?q=tv"],[308,"/es-MX/catalog?q=tv"],[200,"/catalog?q=tv"]] FAIL
Removed only test-owned DB.
```

## Appended 2026-12-13T09:49:03.354Z

- **command**: `bash "$D/controls" pr 2>&1`
- **exit**: 1

```text
Isolated source: pr f836d2e6b4824f3c691a36667943c940228d887f
Test-owned database 16.16 27 migrations
A2 create with omitted positions [0,0] FAIL
A2 replacement 0,1 [0,1] PASS
A2 replacement 4,12 [4,12] FAIL
A2 replacement 0,0 [0,0] FAIL
Removed only test-owned DB.
```

## Appended 2026-12-13T09:49:11.654Z

- **command**: `bash "$D/refresh" 2>&1`
- **exit**: 1

```text
Branch 54a2bd453d48c251aa91c8a1e23e5a82ccddde01 es-MX:never, production Next, Chromium 158.0.8127.0 test cache handler, no response rewrites
A1 control {"injected":false,"response":200,"saved":3011,"audits":1,"success":true,"pending":false,"retry":false}
A1 async fault {"injected":true,"response":500,"saved":3811,"audits":2,"success":false,"pending":false,"retry":false}
A1 FAIL: saved but refresh-pending recovery not presented
Closed test-owned app, browser and database.
```

## Appended 2026-12-13T09:49:11.908Z

- **command**: `set -eu; for file in controls controls.cjs refresh fault.cjs refresh.cjs; do echo "BEGIN-$file"; cat "$D/$file"; echo "END-$file"; done`
- **exit**: 0

```text
BEGIN-controls
set -eu
case "$1" in
  pr) src="$D/pr"; tag=f836d2e6b4824f3c691a36667943c940228d887f ;;
  branch) src="$D/branch"; tag=54a2bd453d48c251aa91c8a1e23e5a82ccddde01 ;;
  *) exit 2 ;;
esac
cd "$src"
echo "Isolated source: $1 $tag"
exec env -i PATH="$PATH" HOME="$D/home" LANG=C.UTF-8 TZ=UTC NEXT_TELEMETRY_DISABLED=1 npm_config_offline=true EMAIL_PROVIDER=mailpit EMAIL_ALLOW_MAILPIT_IN_PRODUCTION=true \
  node --conditions=react-server --require tsx/cjs "$D/controls.cjs" "$1"
END-controls
BEGIN-controls.cjs
const repo=file=>require(require('node:path').resolve(file));
const {createDisposableDatabase}=repo('tests/helpers/disposable-database.ts');
const {spawn,spawnSync}=require('node:child_process'),{once}=require('node:events'),assert=require('node:assert/strict');
const {randomBytes}=require('node:crypto');
const pr=process.argv[2]==='pr';
const check=(what,numbers,pass)=>{
  console.log(what,JSON.stringify(numbers),pass?'PASS':'FAIL');
  if(!pass)process.exitCode=1;
};
async function startApp(fixture){
  const probe=require('node:net').createServer().listen(0,'127.0.0.1');await once(probe,'listening');
  const port=probe.address().port;await new Promise(resolve=>probe.close(resolve));
  const origin=`http://localhost:${port}`;
  const env={...process.env,DATABASE_URL:fixture.url,DATABASE_URL_UNPOOLED:fixture.url,
    NEXT_PUBLIC_STOREFRONT_LOCALES:'es-MX',NEXT_PUBLIC_LOCALE_PREFIX:'never',APP_URL:origin,NEXT_PUBLIC_APP_URL:origin};
  for(const key of ['ORDER_PROOF_SECRET','BETTER_AUTH_SECRET','UNSUBSCRIBE_SECRET','STRIPE_WEBHOOK_SECRET','CONEKTA_WEBHOOK_SECRET'])env[key]=randomBytes(32).toString('hex');
  await repo('src/modules/compliance/seed.ts').seedLegalDefaults(fixture.connection);
  const built=spawnSync('npm',['run','build'],{env,stdio:'pipe'});
  console.log('Isolated #275 build es-MX:never, exit',built.status);assert.equal(built.status,0);
  const server=spawn('node_modules/.bin/next',['start','--hostname','0.0.0.0','--port',String(port)],{env,stdio:['ignore','pipe','pipe']});
  server.stderr.resume();
  try{
    await new Promise((resolve,reject)=>{
      const t=setTimeout(()=>reject(new Error('Deadline')),25000);t.unref();
      server.stdout.on('data',x=>{if(String(x).includes('Ready')){clearTimeout(t);resolve()}});
      server.once('exit',()=>reject(new Error('Failed to start')));
    });
    const get=(path,method='GET')=>fetch(origin+path,{method,redirect:'manual',signal:AbortSignal.timeout(10000)});
    const health=await get('/api/health');await health.text();assert.equal(health.status,200);
    for(const method of ['GET','HEAD'])for(const slash of ['', '/']){
      const input='/es-MX/catalog'+slash+'?q=tv';const chain=[];let next=input;
      for(let i=0;i<4;i++){
        const r=await get(next,method);await r.text();chain.push([r.status,next]);
        if(!r.headers.has('location'))break;
        const u=new URL(r.headers.get('location'),origin);assert.equal(u.origin,origin);
        next=u.pathname+u.search;
      }
      check('A3 '+method+' same origin',chain,chain.length===2&&chain[0][0]===308&&chain[1][1]==='/catalog?q=tv'&&chain[1][0]===200);
    }
  }finally{
    if(server.exitCode===null&&server.signalCode===null){const done=once(server,'exit');server.kill('SIGTERM');await done;}
  }
}
async function smokeControl(){
  const {probeStorefront,legalSmokePaths}=repo('scripts/deploy/storefront-smoke.ts');
  const {readLocaleProfile}=repo('src/i18n/profile.ts');
  const profile=readLocaleProfile(),baseUrl='https://shop.example.test',paths=legalSmokePaths(profile);
  assert.equal(paths.length,12);
  const {checks}=await probeStorefront({baseUrl,allowedHosts:['shop.example.test'],profile,maintenance:false,
    request:async(url,init)=>{
      assert.equal(init.redirect,'manual'); const path=new URL(url).pathname;
      const lang=path.startsWith('/es-MX')?'es-MX':'en';const isAdmin=path==='/en/admin';
      return {url,status:isAdmin?307:200,headers:new Headers(isAdmin?{Location:'/en/login'}:{}),
        text:async()=>`<html lang="${lang}"><body><form><input type="password"></form></body></html>`};
    }});
  const legal=checks.filter(s=>paths.includes(s.name.slice(5))&&s.name.startsWith('page:'));
  const admin=checks.filter(s=>s.name.startsWith('admin-')&&s.ok).length;
  assert.equal(admin,2);assert.equal(legal.length,12);
  check('A4 bilingual probe alone, synthetic login body at all legal URLs',
    {adminControls:admin,legal:legal.length,falsePasses:legal.filter(s=>s.ok).length},legal.every(s=>!s.ok));
}
async function run(){
  const f=await createDisposableDatabase();
  try{
    await f.migrateThrough();const sql=f.client;
    const [meta]=await sql`select current_setting('server_version') as pg,(select count(*)::int from drizzle.__drizzle_migrations) as migrations`;
    console.log('Test-owned database',meta.pg,meta.migrations,'migrations');assert.equal(meta.migrations,pr?27:23);
    if(pr)await sql`update store_currency_settings set currency='USD' where id=1`;
    process.env.DATABASE_URL=f.url;process.env.DATABASE_URL_UNPOOLED=f.url;global.conn=sql;
    const {catalogService:svc}=repo('src/modules/catalog/service.ts');
    const data={title:'Rank check',slug:'rank-check',variants:[{name:'Fixture',sku:'rank-test',currency:'USD',priceInCents:5000}]};
    const images=[{url:'https://store.example.test/one.png'},{url:'https://store.example.test/two.png'}];
    const product=await svc.createProduct({...data,images});
    const [v]=await sql`select id from product_variants where product_id=${product.id}`;
    const ranks=async label=>{
      const rows=await sql`select sort_order from product_images where product_id=${product.id} order by sort_order,id`;
      check('A2 '+label,rows.map(r=>r.sort_order),rows.length===2&&rows.every((r,i)=>r.sort_order===i));
    };
    await ranks('create with omitted positions');
    for(const positions of [[0,1],[4,12],[0,0]]){
      await svc.updateProduct(product.id,{...data,variants:[{...data.variants[0],id:v.id}],images:images.map((x,i)=>({...x,sortOrder:positions[i]}))});
      await ranks('replacement '+positions.join(','));
    }
    if(!pr){await smokeControl();await startApp(f);}
  }finally{delete global.conn;await f.close();console.log('Removed only test-owned DB.');}
}
run().catch(e=>{console.error('Harness error',e.name,e.code,String(e.message).replace(/postgres(ql)?:\x2f\x2f\S+/g,'local').slice(0,115),String(e.stack).split('\n').find(s=>s.includes('controls.cjs')));process.exitCode=2});
END-controls.cjs
BEGIN-refresh
set -eu
cd "$D/branch"
exec env -i PATH="$PATH" HOME="$D/home" LANG=C.UTF-8 TZ=UTC NEXT_TELEMETRY_DISABLED=1 npm_config_offline=true LD_LIBRARY_PATH="$LIBS" PLAYWRIGHT_BROWSERS_PATH="$BROWSERS" EMAIL_PROVIDER=mailpit EMAIL_ALLOW_MAILPIT_IN_PRODUCTION=true \
  node --require tsx/cjs "$D/refresh.cjs"
END-refresh
BEGIN-fault.cjs
// Isolated production test instance only. No response interception. Fail the second settings invalidation asynchronously.
const {default:FsCache}=require(require('node:path').resolve('node_modules/next/dist/server/lib/incremental-cache/file-system-cache.js'));
let count=0;
globalThis[Symbol.for('@next/cache-handlers')]={FetchCache:class extends FsCache {
  async revalidateTag(tags,...args){
    if([tags].flat().includes('settings')&&++count===2){
      await new Promise(resolve=>setImmediate(resolve));
      console.log('DEFERRED-SETTINGS-FAULT');
      throw new Error('Test-only async cache outage');
    }
    return super.revalidateTag(tags,...args);
  }
}};
END-fault.cjs
BEGIN-refresh.cjs
const path=require('node:path'),repo=file=>require(path.resolve(file));
const {createDisposableDatabase}=repo('tests/helpers/disposable-database.ts');
const {spawn}=require('node:child_process'),{once}=require('node:events'),assert=require('node:assert/strict');
const {randomBytes}=require('node:crypto'),{chromium}=repo('node_modules/playwright');
const {users,sessions,appSettings}=repo('src/infrastructure/db/schema.ts');
const {CONFIGURATION_KEY}=repo('src/modules/settings/registry.ts');
async function run(){
  const f=await createDisposableDatabase();let server,browser;
  try{
    await f.migrateThrough();await repo('src/modules/compliance/seed.ts').seedLegalDefaults(f.connection);
    const db=f.connection,sql=f.client;
    const probe=require('node:net').createServer().listen(0,'127.0.0.1');await once(probe,'listening');
    const port=probe.address().port;await new Promise(resolve=>probe.close(resolve));
    const origin=`http://localhost:${port}`;
    const env={...process.env,DATABASE_URL:f.url,DATABASE_URL_UNPOOLED:f.url,
      NEXT_PUBLIC_STOREFRONT_LOCALES:'es-MX',NEXT_PUBLIC_LOCALE_PREFIX:'never',APP_URL:origin,NEXT_PUBLIC_APP_URL:origin};
    for(const key of ['ORDER_PROOF_SECRET','BETTER_AUTH_SECRET','UNSUBSCRIBE_SECRET','STRIPE_WEBHOOK_SECRET','CONEKTA_WEBHOOK_SECRET'])env[key]=randomBytes(32).toString('hex');
    server=spawn(process.execPath,['--require',path.join(__dirname,'fault.cjs'),'node_modules/next/dist/bin/next','start','--hostname','0.0.0.0','--port',String(port)],{env,stdio:['ignore','pipe','pipe']});
    let injected=false,ready=false;
    server.stderr.resume();server.stdout.on('data',x=>{if(String(x).includes('DEFERRED-SETTINGS-FAULT'))injected=true});
    await new Promise((resolve,reject)=>{
      const t=setTimeout(()=>reject(new Error('Deadline')),25000);t.unref();
      server.stdout.on('data',x=>{if(String(x).includes('Ready')){ready=true;clearTimeout(t);resolve()}});
      server.once('exit',()=>{if(!ready)reject(new Error('Failed to start'))});
    });
    const health=await fetch(origin+'/api/health');await health.text();assert.equal(health.status,200);
    browser=await chromium.launch();
    console.log('Branch 54a2bd453d48c251aa91c8a1e23e5a82ccddde01 es-MX:never, production Next, Chromium',browser.version(),'test cache handler, no response rewrites');
    const [admin]=await db.insert(users).values({email:'settings-review@example.test',role:'admin'}).returning();
    const key='llm.dailyTokenBudget',initial={[key]:1267},token=randomBytes(32).toString('hex');
    await db.insert(sessions).values({userId:admin.id,token,expiresAt:new Date(Date.now()+600000)});
    await db.insert(appSettings).values({key:CONFIGURATION_KEY,value:initial}).onConflictDoUpdate({target:appSettings.key,set:{value:initial}});
    const context=await browser.newContext();await context.addCookies([{name:'commerce_session_user',value:token,url:origin}]);
    await context.route('**/*',r=>new URL(r.request().url()).origin===origin?r.continue():r.abort());
    const page=await context.newPage();page.setDefaultTimeout(10000);
    const uri=origin+'/admin/settings/configuration';
    const visible=async id=>page.getByTestId(id).isVisible();
    for(const [i,value] of [3011,3811].entries()){
      const doc=await page.goto(uri);assert.equal(doc.status(),200);assert.equal(page.url(),uri);
      await page.locator('div[hidden][id^="S:"]').first().waitFor({state:'detached'});
      await page.locator(`input[name="${key}"]`).fill(String(value));
      const [res]=await Promise.all([page.waitForResponse(r=>r.request().method()==='POST'&&r.url()===uri),page.getByTestId('settings-save').click()]);
      await res.finished();
      if(!i)await page.getByTestId('settings-saved').waitFor();
      else await page.getByTestId('settings-refresh-pending').waitFor({state:'visible',timeout:4000}).catch(()=>{});
      const [{saved,audits}]=await sql`select (value ->> ${key})::int saved,(select count(*)::int from admin_audit_log where entity_id=${key}) audits from app_settings where key=${CONFIGURATION_KEY}`;
      const success=await visible('settings-saved'),pending=await visible('settings-refresh-pending'),retry=await visible('settings-retry-refresh');
      console.log('A1 '+(i?'async fault':'control'),JSON.stringify({injected,response:res.status(),saved,audits,success,pending,retry}));
      assert.equal(saved,value);assert.equal(audits,i+1);assert.equal(injected,!!i);
      if(!i)assert.equal(success,true);
      if(i&&(!pending||!retry)){console.log('A1 FAIL: saved but refresh-pending recovery not presented');process.exitCode=1;}
    }
  }finally{
    if(browser)await browser.close();
    if(server&&server.exitCode===null&&server.signalCode===null){const done=once(server,'exit');server.kill('SIGTERM');await done;}
    await f.close();console.log('Closed test-owned app, browser and database.');
  }
}
run().catch(e=>{console.error('Harness error',e.name,e.code,String(e.stack).split('\n').find(s=>s.includes('refresh.cjs')));process.exitCode=2});
END-refresh.cjs
```
