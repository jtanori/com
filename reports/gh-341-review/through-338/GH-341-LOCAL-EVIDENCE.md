# command: node_modules/.bin/tsx scripts/check-migration-safety.ts && env NEXT_PUBLIC_STOREFRONT_LOCALES=es-MX NEXT_PUBLIC_LOCALE_PREFIX=never DEFAULT_LOCALE=en node_modules/.bin/vitest run tests/integration/account-mfa.test.tsx tests/integration/admin-page-guards.test.tsx --reporter=verbose && env NEXT_PUBLIC_STOREFRONT_LOCALES=es-MX NEXT_PUBLIC_LOCALE_PREFIX=always DEFAULT_LOCALE=en node_modules/.bin/vitest run tests/integration/account-mfa.test.tsx tests/integration/admin-page-guards.test.tsx --reporter=verbose && node_modules/.bin/vitest run tests/integration/account-mfa.test.tsx tests/integration/admin-page-guards.test.tsx tests/integration/admin-list-pagination.test.tsx tests/integration/auth.test.ts tests/integration/auth-mfa.test.ts tests/integration/auth-session.test.ts tests/integration/admin-actions.test.ts tests/integration/admin-rbac.test.ts tests/integration/account-deletion.test.ts tests/integration/account-export.test.ts tests/integration/checkout-dispatch.test.ts tests/integration/checkout-consumption.test.ts tests/integration/cart.test.ts tests/integration/cart-transports.test.ts tests/integration/locale-payment-urls.test.ts tests/unit/rate-limit-buckets.test.ts tests/unit/totp.test.ts tests/unit/locale-profiles.test.ts tests/unit/surfaces/palette-gate.test.ts --reporter=verbose && npm run test:e2e:locales
# revision: 50afaf6 (dirty: main 937931e integration, tracked tree 2aa43d1c6381bcf824782f50c6c7ec9adf5f58d0; separate untracked issue draft)
# runner: sandbox
# date: 2026-12-14T01:32:19.647Z
# exit: 0

# GH-341 — LOCAL-EVIDENCE

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `node_modules/.bin/tsx scripts/check-migration-safety.ts`
- **date**: 2026-12-14T01:32:19.647Z
- **exit**: 0

```text
[PASS] migration-journal (block): 34 journal entries match their SQL + snapshot files
[PASS] migration-phase (block): Every non-legacy migration declares expand or contract
[PASS] migration-destructive-ops (block): No unphased destructive/blocking statements
[PASS] migration-url (warn): Migration URL uses a direct endpoint (127.0.0.1/commerce)
[PASS] migration-applied (block): All 34 journaled migrations are applied
Migration safety: passed
```

### Command 2

- **command**: `env NEXT_PUBLIC_STOREFRONT_LOCALES=es-MX NEXT_PUBLIC_LOCALE_PREFIX=never DEFAULT_LOCALE=en node_modules/.bin/vitest run tests/integration/account-mfa.test.tsx tests/integration/admin-page-guards.test.tsx --reporter=verbose`
- **date**: 2026-12-14T01:32:19.891Z
- **exit**: 0

```text
RUN  v3.2.7 /home/user/com

 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > keeps login and security redirects on the storefront for an invalid form locale 68ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > never renders the active factor secret 85ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > requires the current password before changing it 99ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > changes the password with proof and signs out other sessions 184ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > enrolls in two steps and does not enable on the first step 177ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > binds a pending setup to the session that proved the password 115ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > requires password and factor to disable, and clears both 137ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > replaces an active factor only after proving the old one 149ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > cancels only the enrollment the form was rendered for 96ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > invalidates a pending setup when the factor changes or the account is deactivated 236ms
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > redirects every personal page to login without a live session 4ms
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > denies a customer on all five pages without reading or writing portal data 3ms
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > allows a collaborator and creates the profile only after authorization 12ms
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > keeps the booking-disabled redirect for authorized collaborators 2ms
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > allows staff dashboards and personal views through their capabilities 2ms

 Test Files  2 passed (2)
      Tests  15 passed (15)
   Start at  01:32:20
   Duration  3.45s (transform 735ms, setup 24ms, collect 1.65s, tests 1.39s, environment 0ms, prepare 125ms)
```

### Command 3

- **command**: `env NEXT_PUBLIC_STOREFRONT_LOCALES=es-MX NEXT_PUBLIC_LOCALE_PREFIX=always DEFAULT_LOCALE=en node_modules/.bin/vitest run tests/integration/account-mfa.test.tsx tests/integration/admin-page-guards.test.tsx --reporter=verbose`
- **date**: 2026-12-14T01:32:23.803Z
- **exit**: 0

```text
RUN  v3.2.7 /home/user/com

 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > keeps login and security redirects on the storefront for an invalid form locale 69ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > never renders the active factor secret 84ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > requires the current password before changing it 97ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > changes the password with proof and signs out other sessions 218ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > enrolls in two steps and does not enable on the first step 200ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > binds a pending setup to the session that proved the password 143ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > requires password and factor to disable, and clears both 181ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > replaces an active factor only after proving the old one 221ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > cancels only the enrollment the form was rendered for 109ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > invalidates a pending setup when the factor changes or the account is deactivated 280ms
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > redirects every personal page to login without a live session 7ms
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > denies a customer on all five pages without reading or writing portal data 6ms
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > allows a collaborator and creates the profile only after authorization 15ms
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > keeps the booking-disabled redirect for authorized collaborators 3ms
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > allows staff dashboards and personal views through their capabilities 2ms

 Test Files  2 passed (2)
      Tests  15 passed (15)
   Start at  01:32:24
   Duration  3.96s (transform 815ms, setup 24ms, collect 1.79s, tests 1.66s, environment 0ms, prepare 91ms)
```

### Command 4

- **command**: `node_modules/.bin/vitest run tests/integration/account-mfa.test.tsx tests/integration/admin-page-guards.test.tsx tests/integration/admin-list-pagination.test.tsx tests/integration/auth.test.ts tests/integration/auth-mfa.test.ts tests/integration/auth-session.test.ts tests/integration/admin-actions.test.ts tests/integration/admin-rbac.test.ts tests/integration/account-deletion.test.ts tests/integration/account-export.test.ts tests/integration/checkout-dispatch.test.ts tests/integration/checkout-consumption.test.ts tests/integration/cart.test.ts tests/integration/cart-transports.test.ts tests/integration/locale-payment-urls.test.ts tests/unit/rate-limit-buckets.test.ts tests/unit/totp.test.ts tests/unit/locale-profiles.test.ts tests/unit/surfaces/palette-gate.test.ts --reporter=verbose`
- **date**: 2026-12-14T01:32:28.319Z
- **exit**: 0

```text
RUN  v3.2.7 /home/user/com

 ✓ tests/unit/surfaces/palette-gate.test.ts > AC-06 — zero palette classes > scans a non-trivial set of owned files 2ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > AC-06 — zero palette classes > contains no Tailwind palette utility in any owned file 7ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > AC-06 — zero palette classes > contains no hex colours in an owned .tsx file 4ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > AC-06 — zero palette classes > contains no dark: variants (mode is a token concern, not a class prefix) 5ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > AC-07 — no admin page over 250 lines without extraction > keeps every owned admin/account page under the ceiling 3ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > surface import boundary (§5.2 rule 5) > never lets a surface import modules, infrastructure, app code, or env 2ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > surface import boundary (§5.2 rule 5) > never reads env directly, which the import check cannot see 1ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > surface import boundary (§5.2 rule 5) > declares no density prop on a surface (density is the root html attribute) 1ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > surface import boundary (§5.2 rule 5) > keeps `"use client"` to the control that owns browser state 1ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > catalog integration (ISS-203 §6 handoff) > keeps every surface entry reachable from the generated catalog 1ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > catalog integration (ISS-203 §6 handoff) > keeps the advertised planned list honest 1ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > e2e selector contract (ISS-203 migration guard) > still renders every test id the e2e suites assert on 8ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > e2e selector contract (ISS-203 migration guard) > still renders every test id the e2e suites assert on 7ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > e2e selector contract (ISS-203 migration guard) > renders data-testid on the surfaces that forward it 17ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > e2e selector contract (ISS-203 migration guard) > keeps the required marker out of the accessible label text 1ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > e2e selector contract (ISS-203 migration guard) > keeps the known migration regression fixed (legal-readiness) 0ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > route responsibilities stay in the route (§5.7) > keeps the session/authorization decision in every admin page 1ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > route responsibilities stay in the route (§5.7) > does not move a server action call into a surface 1ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > consumes one unit once after increase, preserving new selections and SKUs 389ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > consumes one unit once after replace, preserving new selections and SKUs 283ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > consumes once on same-key recovery after an ambiguous first reply 152ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > leaves original and later units on ambiguous result 135ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > leaves original and later units on declined result 132ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > keeps later additions on a fresh submit without credentials 133ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > keeps later additions on a pending submit without credentials 158ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > retains a newly linked booking while paying for goods 134ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > consumes one unit once after increase, preserving new selections and SKUs 281ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > consumes one unit once after replace, preserving new selections and SKUs 256ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > consumes once on same-key recovery after an ambiguous first reply 130ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > leaves original and later units on ambiguous result 113ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > leaves original and later units on declined result 107ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > keeps later additions on a fresh submit without credentials 90ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > keeps later additions on a pending submit without credentials 121ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > retains a newly linked booking while paying for goods 107ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > consumes one unit once after increase, preserving new selections and SKUs 222ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > consumes one unit once after replace, preserving new selections and SKUs 218ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > consumes once on same-key recovery after an ambiguous first reply 155ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > leaves original and later units on ambiguous result 141ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > leaves original and later units on declined result 115ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > keeps later additions on a fresh submit without credentials 101ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > keeps later additions on a pending submit without credentials 135ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > retains a newly linked booking while paying for goods 124ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > consumes one unit once after increase, preserving new selections and SKUs 303ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > consumes one unit once after replace, preserving new selections and SKUs 291ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > consumes once on same-key recovery after an ambiguous first reply 213ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > leaves original and later units on ambiguous result 116ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > leaves original and later units on declined result 179ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > keeps later additions on a fresh submit without credentials 95ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > keeps later additions on a pending submit without credentials 128ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > retains a newly linked booking while paying for goods 118ms
 ✓ tests/integration/checkout-consumption.test.ts > consumes at most the remaining units when the buyer reduces a purchased line 112ms
 ✓ tests/integration/checkout-consumption.test.ts > scopes cleanup to the original cart, even when given another owner's line ID 43ms
 ✓ tests/integration/checkout-consumption.test.ts > A8: a deferred SQL failure after immediate cart deletion rolls back the entire purchase 47ms
 ✓ tests/integration/cart-transports.test.ts > USD: returns safe priced receipts, keeping signed-in web, API user and API header carts distinct 99ms
 ✓ tests/integration/cart-transports.test.ts > USD: serializes customized sibling adds and edits against four available, including uppercase aliases 106ms
 ✓ tests/integration/cart-transports.test.ts > USD: merges normalized aliases, rejects ambiguous keys and refuses deleted UUIDs even after replacement 89ms
 ✓ tests/integration/cart-transports.test.ts > USD: no partial totals, relabeling or changes on incompatible add, edit, read or merge 61ms
 ✓ tests/integration/cart-transports.test.ts > MXN: returns safe priced receipts, keeping signed-in web, API user and API header carts distinct 84ms
 ✓ tests/integration/cart-transports.test.ts > MXN: serializes customized sibling adds and edits against four available, including uppercase aliases 98ms
 ✓ tests/integration/cart-transports.test.ts > MXN: merges normalized aliases, rejects ambiguous keys and refuses deleted UUIDs even after replacement 106ms
 ✓ tests/integration/cart-transports.test.ts > MXN: no partial totals, relabeling or changes on incompatible add, edit, read or merge 65ms
 ✓ tests/integration/cart-transports.test.ts > blocks retired web/API adds and increases; refuses a merge on either side without losing either cart 122ms
 ✓ tests/integration/cart-transports.test.ts > does not offer or reserve a retired booking through web or API 30ms
 ✓ tests/integration/cart-transports.test.ts > web: retirement after the hold releases only that provisional reservation, not another or a replay 71ms
 ✓ tests/integration/cart-transports.test.ts > web: expiry is not authorization to release a slot; failed compensation preserves the known rollback 34ms
 ✓ tests/integration/cart-transports.test.ts > api: retirement after the hold releases only that provisional reservation, not another or a replay 56ms
 ✓ tests/integration/cart-transports.test.ts > api: expiry is not authorization to release a slot; failed compensation preserves the known rollback 36ms
 ✓ tests/integration/cart-transports.test.ts > a sign-in or booking number never authorizes someone else's provisional hold 29ms
 ✓ tests/integration/cart-transports.test.ts > two stale tabs racing to link the same hold create a single line and preserve that exact reference through checkout and replay 71ms
 ✓ tests/integration/cart-transports.test.ts > web: lost COMMIT acknowledgement never compensates an accepted booking 39ms
 ✓ tests/integration/cart-transports.test.ts > api: lost COMMIT acknowledgement never compensates an accepted booking 44ms
 ✓ tests/integration/cart-transports.test.ts > a reservation started during an uncommitted retirement waits and rejects after the editor wins 60ms
 ✓ tests/integration/cart-transports.test.ts > read and stale edit actions neither create a basket nor reuse a user-owned row by guest cookie 39ms
 ✓ tests/integration/cart-transports.test.ts > normalizes reservation owner UUIDs without normalizing opaque guest IDs 28ms
 ✓ tests/integration/cart-transports.test.ts > guest: two get-or-create callers block on one owner and return the same new cart 20ms
 ✓ tests/integration/cart-transports.test.ts > user: two get-or-create callers block on one owner and return the same new cart 63ms
 ✓ tests/integration/cart-transports.test.ts > a valid attachment between rollback and compensation cannot be cancelled by the losing request 37ms
 ✓ tests/integration/cart-transports.test.ts > a booking merge preserves the owned hold and line UUID, and refuses a different customer 67ms
 ✓ tests/integration/cart-transports.test.ts > POST waits for an in-flight stock reduction before accepting an increase 81ms
 ✓ tests/integration/cart-transports.test.ts > PATCH waits for an in-flight stock reduction before accepting an increase 78ms
 ✓ tests/integration/checkout-dispatch.test.ts > does not open a session when cancellation wins just before dispatch 77ms
 ✓ tests/integration/checkout-dispatch.test.ts > fences a late success after dispatch ownership changes 122ms
 ✓ tests/integration/checkout-dispatch.test.ts > fences a late decline after dispatch ownership changes 117ms
{"level":"warn","time":"2026-12-14T01:32:40.318Z","scope":"checkout","msg":"Checkout dispatch release failed; waiting for expiry"}
 ✓ tests/integration/checkout-dispatch.test.ts > rejects a second purchase sharing a changed line before two snapshots can consume it 148ms
 ✓ tests/integration/checkout-dispatch.test.ts > keeps a committed redirect even if releasing the dispatch lease fails 56ms
 ✓ tests/integration/checkout-dispatch.test.ts > rolls back line consumption if the increment cannot be saved after session persistence 116ms
 ✓ tests/integration/checkout-dispatch.test.ts > cancellation permits a changed order; a late cleanup cannot take its claim 137ms
 ✓ tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: before lookup 138ms
 ✓ tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: during binding 104ms
 ✓ tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: retryable decline 82ms
 ✓ tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: charge decline then delayed event 98ms
 ✓ tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: legacy paid 91ms
 ✓ tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: legacy pending 75ms
 ✓ tests/integration/checkout-dispatch.test.ts > projects only readiness flags for a pending web basket after retirement and policy removal 94ms
 ✓ tests/integration/checkout-dispatch.test.ts > does not append an unrelated pending session to an already settled intent 66ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > keeps login and security redirects on the storefront for an invalid form locale 60ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > never renders the active factor secret 74ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > requires the current password before changing it 104ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > changes the password with proof and signs out other sessions 185ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > enrolls in two steps and does not enable on the first step 179ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > binds a pending setup to the session that proved the password 138ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > requires password and factor to disable, and clears both 144ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > replaces an active factor only after proving the old one 144ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > cancels only the enrollment the form was rendered for 101ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > invalidates a pending setup when the factor changes or the account is deactivated 200ms
 ✓ tests/integration/locale-payment-urls.test.ts > en,es-MX/always, API en: checkout redirects, verification mail and both compliance checks 197ms
 ✓ tests/integration/locale-payment-urls.test.ts > en,es-MX/always, API es-MX: checkout redirects, verification mail and both compliance checks 176ms
 ✓ tests/integration/locale-payment-urls.test.ts > en/always, API es-MX: checkout redirects, verification mail and both compliance checks 182ms
 ✓ tests/integration/locale-payment-urls.test.ts > es-MX/always, API default: checkout redirects, verification mail and both compliance checks 185ms
 ✓ tests/integration/locale-payment-urls.test.ts > en/never, API en: checkout redirects, verification mail and both compliance checks 168ms
 ✓ tests/integration/locale-payment-urls.test.ts > es-MX/never, API es-MX: checkout redirects, verification mail and both compliance checks 173ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > product browse moves from first 25 to remaining records 52ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > order browse moves from first 25 to remaining records 68ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > customer browse moves from first 25 to remaining records 30ms
stderr | tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > session browse moves from first 25 to remaining records
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > customer browse moves from first 25 to remaining records 45ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > subscriber browse moves from first 25 to remaining records 32ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > session browse moves from first 25 to remaining records 51ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > file browse moves from first 25 to remaining records 50ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > contact browse moves from first 25 to remaining records 73ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > associates each independent pager with its own collection 17ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > associates each independent pager with its own collection 11ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > inventory windows variants with their product relation, not joined duplicate rows 19ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > keeps filters on actual product next links and supports empty and out-of-range recovery 22ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > customer histories page independently 20ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > collaborator windows stay assigned-only and money-free 45ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > calendar exception history pages without truncating the weekly editor 23ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > literal product searches do not treat percent as a wildcard 5ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > contact all includes spam, while open does not 51ms
 ✓ tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition throw error 1ms
 ✓ tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition begin error 2ms
 ✓ tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition query error 0ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > creates a guest cart and adds items with stock validation 16ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > keeps empty-cart persistence readable by N-1 without treating its fallback as store truth 32ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > consumes the checked-out quantity once and gives the increment its own identity 66ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > serializes a user-cart lookup with the first item add 127ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > serializes a guest-cart lookup with its first item add 76ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > uses one user key for mixed-case merge, creation and first add 154ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > resolves legacy composite IDs but rejects stale persisted cart UUIDs 60ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > merges guest cart into authenticated user cart upon login 73ms
 ✓ tests/integration/auth-mfa.test.ts > Integration: MFA enforcement at sign-in (ISS-101) > AC1: signs in with email + password only when MFA is disabled 89ms
 ✓ tests/integration/auth-mfa.test.ts > Integration: MFA enforcement at sign-in (ISS-101) > AC2: rejects an MFA-enabled user who submits no TOTP code (fail closed, no session) 91ms
 ✓ tests/integration/auth-mfa.test.ts > Integration: MFA enforcement at sign-in (ISS-101) > AC2: rejects a TOTP code outside the ±1 step drift window 87ms
 ✓ tests/integration/auth-mfa.test.ts > Integration: MFA enforcement at sign-in (ISS-101) > AC2: fails closed when MFA is enabled but the secret is missing 88ms
 ✓ tests/integration/auth-mfa.test.ts > Integration: MFA enforcement at sign-in (ISS-101) > AC3: signs in with a valid current TOTP code and issues a working session 92ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "" / "always" 3ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings " " / "never" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en," / "always" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en,en" / "never" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en,es-MX" / "never" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "es-MX,en" / "never" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "es-MX,en" / "always" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "es" / "always" 3ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en,fr" / "always" 3ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en" / "" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en" / "as-needed" 4ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "es-MX" / "false" 2ms
 ✓ tests/unit/locale-profiles.test.ts > defaults to both prefixed locales, English by default, with negotiation 66ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (always) > uses one canonical public path for metadata, pagination, email and API documentation 26ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (always) > rejects disabled paths; ignores conflicting headers and cookies, preserving the exact query 17ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (always) > keeps API, spec, CSP, status, headless and maintenance contracts separate from page prefixes 18ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (never) > uses one canonical public path for metadata, pagination, email and API documentation 8ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (never) > rejects disabled paths; ignores conflicting headers and cookies, preserving the exact query 18ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (never) > keeps API, spec, CSP, status, headless and maintenance contracts separate from page prefixes 14ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (always) > uses one canonical public path for metadata, pagination, email and API documentation 6ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (always) > rejects disabled paths; ignores conflicting headers and cookies, preserving the exact query 16ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (always) > keeps API, spec, CSP, status, headless and maintenance contracts separate from page prefixes 22ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (never) > uses one canonical public path for metadata, pagination, email and API documentation 15ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (never) > rejects disabled paths; ignores conflicting headers and cookies, preserving the exact query 14ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (never) > keeps API, spec, CSP, status, headless and maintenance contracts separate from page prefixes 15ms
 ✓ tests/unit/locale-profiles.test.ts > Page profiles and message locales (API-I18N-AC-01) > serves both pages and both catalogs in the bilingual profile 2ms
 ✓ tests/unit/locale-profiles.test.ts > Page profiles and message locales (API-I18N-AC-01) > keeps both message catalogs available in an es-MX-only page profile 2ms
 ✓ tests/unit/locale-profiles.test.ts > Page profiles and message locales (API-I18N-AC-01) > keeps both message catalogs available in an en-only page profile 2ms
 ✓ tests/unit/locale-profiles.test.ts > Page profiles and message locales (API-I18N-AC-01) > resolves the request locale independently of the page profile 2ms
 ✓ tests/unit/locale-profiles.test.ts > Page profiles and message locales (API-I18N-AC-01) > rejects a page profile that names a locale without a catalog 2ms
 ✓ tests/unit/locale-profiles.test.ts > Page profiles and message locales (API-I18N-AC-01) > falls back to the shipped default when DEFAULT_LOCALE is unknown 2ms
 ✓ tests/unit/locale-profiles.test.ts > Page profiles and message locales (API-I18N-AC-01) > keeps a single-language default inside its own profile 2ms
 ✓ tests/unit/locale-profiles.test.ts > uses the compiled default but keeps both API catalogs under always 3ms
 ✓ tests/unit/locale-profiles.test.ts > uses the compiled default but keeps both API catalogs under never 3ms
 ✓ tests/integration/auth-session.test.ts > Integration: Storefront Auth Credentials & Session Flow > registers a customer account, hashes password with scrypt, and verifies login credentials 146ms
 ✓ tests/integration/auth-session.test.ts > Integration: Storefront Auth Credentials & Session Flow > refuses credentials, issuance, and API login for a deactivated account 204ms
 ✓ tests/integration/auth-session.test.ts > Session token validation (real database) > rejects forged and unknown tokens 3ms
 ✓ tests/integration/auth-session.test.ts > Session token validation (real database) > rejects sessions for inactive users and expired sessions 58ms
 ✓ tests/integration/auth.test.ts > Identity & RBAC Integration Tests (Real Database) > registers a new customer user and hashes password with scrypt 54ms
 ✓ tests/integration/auth.test.ts > Identity & RBAC Integration Tests (Real Database) > authenticates registered user and issues a valid session token 47ms
 ✓ tests/integration/auth.test.ts > Identity & RBAC Integration Tests (Real Database) > rejects invalid password authentication 42ms
 ✓ tests/integration/auth.test.ts > Identity & RBAC Integration Tests (Real Database) > rejects a deactivated account and issues no session row 96ms
 ✓ tests/integration/auth.test.ts > Identity & RBAC Integration Tests (Real Database) > enforces role guards server-side (prevents customer from acting as admin) 48ms
 ✓ tests/integration/auth.test.ts > Identity & RBAC Integration Tests (Real Database) > invalidates session token upon logout 51ms
 ✓ tests/integration/account-deletion.test.ts > Integration: account deletion lifecycle > blocks deletion while an order is open and does not create a request 4ms
 ✓ tests/integration/account-deletion.test.ts > Integration: account deletion lifecycle > rejects staff accounts 1ms
 ✓ tests/integration/account-deletion.test.ts > Integration: account deletion lifecycle > requires the typed confirmation and password re-authentication 89ms
 ✓ tests/integration/account-deletion.test.ts > Integration: account deletion lifecycle > schedules, exposes through the API, rejects duplicates, and cancels 67ms
 ✓ tests/integration/account-deletion.test.ts > Integration: account deletion lifecycle > does not execute before the grace period 6ms
 ✓ tests/integration/account-deletion.test.ts > Integration: account deletion lifecycle > anonymizes after the grace period while preserving financial records and files 22ms
 ✓ tests/integration/account-deletion.test.ts > Integration: account deletion lifecycle > is idempotent after completion 1ms
 ✓ tests/integration/admin-actions.test.ts > Integration: product action RBAC + update flow (ISS-117 / ISS-116) > rejects a collaborator calling updateProductAction 1ms
 ✓ tests/integration/admin-actions.test.ts > Integration: product action RBAC + update flow (ISS-117 / ISS-116) > rejects a collaborator calling archiveProductAction 0ms
 ✓ tests/integration/admin-actions.test.ts > Integration: product action RBAC + update flow (ISS-117 / ISS-116) > rejects an anonymous caller 0ms
 ✓ tests/integration/admin-actions.test.ts > Integration: product action RBAC + update flow (ISS-117 / ISS-116) > updates scalars and deactivates (never deletes) variants 24ms
 ✓ tests/integration/admin-actions.test.ts > Integration: order status actions (ISS-117 DASH-P1-AC-02) > persists fulfill and cancel transitions for an admin actor 7ms
 ✓ tests/integration/admin-actions.test.ts > Integration: order status actions (ISS-117 DASH-P1-AC-02) > rejects a collaborator moving an order that is not assigned to them 6ms
 ✓ tests/integration/admin-actions.test.ts > Integration: order status actions (ISS-117 DASH-P1-AC-02) > rejects an anonymous caller 0ms
 ✓ tests/integration/admin-actions.test.ts > Integration: jobs retry re-enqueue (ISS-117 DASH-P3-AC-01) > re-enqueues a failed job through the jobs service and keeps the failed record 4ms
 ✓ tests/integration/admin-actions.test.ts > Integration: jobs retry re-enqueue (ISS-117 DASH-P3-AC-01) > rejects retrying a job that is not failed 2ms
 ✓ tests/integration/admin-actions.test.ts > Integration: jobs retry re-enqueue (ISS-117 DASH-P3-AC-01) > denies collaborators and anonymous callers 2ms
 ✓ tests/integration/admin-actions.test.ts > Integration: session assignment (ISS-117 DASH-P2-AC-01) > reassigns a session to another active collaborator 6ms
 ✓ tests/integration/admin-actions.test.ts > Integration: session assignment (ISS-117 DASH-P2-AC-01) > returns an inline conflict when reassignment overlaps another active session 5ms
 ✓ tests/integration/admin-actions.test.ts > Integration: session assignment (ISS-117 DASH-P2-AC-01) > refuses to assign a session to a non-collaborator 1ms
 ✓ tests/integration/admin-actions.test.ts > Integration: session assignment (ISS-117 DASH-P2-AC-01) > denies anonymous callers 0ms
 ✓ tests/integration/admin-actions.test.ts > Integration: newsletter CSV export route (ISS-117 DASH-P3-AC-03) > streams text/csv with the subscriber rows for an admin 3ms
 ✓ tests/integration/admin-actions.test.ts > Integration: newsletter CSV export route (ISS-117 DASH-P3-AC-03) > returns 403 for collaborators and anonymous callers 0ms
 ✓ tests/integration/admin-actions.test.ts > Integration: booking status transitions enforce the state machine (F7) > lets a collaborator complete a confirmed session 9ms
 ✓ tests/integration/admin-actions.test.ts > Integration: booking status transitions enforce the state machine (F7) > denies a collaborator cancelling, leaving the row unchanged 5ms
 ✓ tests/integration/admin-actions.test.ts > Integration: booking status transitions enforce the state machine (F7) > allows no_show only after the 10-minute grace period 6ms
 ✓ tests/integration/admin-actions.test.ts > Integration: booking status transitions enforce the state machine (F7) > rejects a status string outside the enum 2ms
 ✓ tests/integration/admin-actions.test.ts > Integration: booking status transitions enforce the state machine (F7) > returns an inline conflict when activation overlaps another active session 5ms
 ✓ tests/integration/admin-actions.test.ts > Integration: booking status transitions enforce the state machine (F7) > lets an admin cancel any session (unrestricted) 3ms
 ✓ tests/integration/admin-actions.test.ts > Integration: collaborator availability save guard > preserves the stored schedule when the submitted form is invalid 7ms
 ✓ tests/integration/admin-actions.test.ts > Session revocation server action authorization > rejects collaborator and anonymous callers for both actions 1ms
 ✓ tests/integration/admin-rbac.test.ts > Integration: forged role cannot escalate (OWN-AC-02) > ignores a role field on public registration and creates a customer 47ms
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > redirects every personal page to login without a live session 3ms
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > denies a customer on all five pages without reading or writing portal data 2ms
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > allows a collaborator and creates the profile only after authorization 9ms
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > keeps the booking-disabled redirect for authorized collaborators 4ms
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > allows staff dashboards and personal views through their capabilities 1ms
 ✓ tests/integration/account-export.test.ts > Integration: account data export > returns only the signed-in user's bundle 8ms
 ✓ tests/integration/account-export.test.ts > Integration: account data export > includes order, booking, deliverable, newsletter, and consent data 6ms
 ✓ tests/integration/account-export.test.ts > Integration: account data export > omits the newsletter until the address is verified 8ms
 ✓ tests/integration/account-export.test.ts > Integration: account data export > requires authentication 0ms
 ✓ tests/unit/rate-limit-buckets.test.ts > Unit: fixed-window alignment (ISS-127 AC-12) > aligns a timestamp down to the start of its window 0ms
 ✓ tests/unit/rate-limit-buckets.test.ts > Unit: fixed-window alignment (ISS-127 AC-12) > computes the same window on every instance, with no coordination 0ms
 ✓ tests/unit/rate-limit-buckets.test.ts > Unit: fixed-window alignment (ISS-127 AC-12) > rejects nonsense inputs instead of producing a bucket at epoch zero 0ms
 ✓ tests/unit/rate-limit-buckets.test.ts > Unit: rate-limit decision (ISS-127 AC-12) > allows the first `max` attempts and denies after them 0ms
 ✓ tests/unit/rate-limit-buckets.test.ts > Unit: rate-limit decision (ISS-127 AC-12) > counts down the retry hint from the window end 0ms
 ✓ tests/unit/rate-limit-buckets.test.ts > Unit: rate-limit decision (ISS-127 AC-12) > returns the window start so callers can reason about the bucket 0ms
 ✓ tests/unit/rate-limit-buckets.test.ts > Unit: rate-limit decision (ISS-127 AC-12) > publishes one policy per scope, sharing the ceiling across public forms 0ms
 ✓ tests/unit/rate-limit-buckets.test.ts > Unit: limiter keys (ISS-127 AC-12, PII) > keeps the scope and fingerprint kind so a bucket stays classifiable 0ms
 ✓ tests/unit/rate-limit-buckets.test.ts > Unit: limiter keys (ISS-127 AC-12, PII) > stores no cleartext address, because buckets outlive the request 0ms
 ✓ tests/unit/rate-limit-buckets.test.ts > Unit: limiter keys (ISS-127 AC-12, PII) > normalizes case and whitespace so a client cannot buy budget by shouting 0ms
 ✓ tests/unit/rate-limit-buckets.test.ts > Unit: limiter keys (ISS-127 AC-12, PII) > hashes the full fingerprint and bounds the stored digest 0ms
 ✓ tests/unit/totp.test.ts > Unit: TOTP MFA utilities > generates a secret and verifies its current code 0ms
 ✓ tests/unit/totp.test.ts > Unit: TOTP MFA utilities > tolerates one time-step of clock drift in both directions 0ms
 ✓ tests/unit/totp.test.ts > Unit: TOTP MFA utilities > rejects codes two or more steps away 0ms
 ✓ tests/unit/totp.test.ts > Unit: TOTP MFA utilities > rejects codes from another secret and malformed input 0ms
 ✓ tests/unit/totp.test.ts > Unit: TOTP MFA utilities > enrolls an authenticator-compatible base32 secret 1ms
 ✓ tests/unit/totp.test.ts > Unit: TOTP MFA utilities > still verifies a legacy unprefixed hex secret 0ms
 ✓ tests/unit/totp.test.ts > Unit: TOTP MFA utilities > builds an otpauth URI from the bare secret 0ms
 ✓ tests/unit/totp.test.ts > Unit: TOTP MFA utilities > rejects an unreadable secret instead of verifying against an empty key 0ms

 Test Files  19 passed (19)
      Tests  248 passed (248)
   Start at  01:32:28
   Duration  20.43s (transform 1.85s, setup 50ms, collect 2.69s, tests 17.06s, environment 1ms, prepare 198ms)
```

### Command 5

- **command**: `npm run test:e2e:locales`
- **date**: 2026-12-14T01:32:51.015Z
- **exit**: 0

```text
> commerce-starter@0.1.0 test:e2e:locales
> bash scripts/i18n/e2e-profiles.sh


--> Storefront locales: en, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 65ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 4.4s
  Running TypeScript ...
  Finished TypeScript in 24.0s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 139ms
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

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:83:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.8s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:247:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (752ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:378:5 › en prefixed › keeps admin and account authorization on canonical URLs (3.2s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:479:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (41ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (1.0s)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (550ms)

  7 passed (22.9s)

--> Storefront locales: en, prefix: never

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 57ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1142ms
  Running TypeScript ...
  Finished TypeScript in 5.5s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 122ms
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

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:83:5 › en omitted › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.7s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:247:5 › en omitted › serves canonical pages, preserves legacy queries and rejects disabled paths (902ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:378:5 › en omitted › keeps admin and account authorization on canonical URLs (3.4s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:479:5 › en omitted › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (53ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (927ms)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (568ms)

  7 passed (22.5s)

--> Storefront locales: es-MX, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 51ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1092ms
  Running TypeScript ...
  Finished TypeScript in 5.2s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 138ms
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

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:83:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (5.7s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:247:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (904ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:378:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (3.7s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:479:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.6s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (183ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (1.2s)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (930ms)

  7 passed (25.8s)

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
✓ Compiled successfully in 1449ms
  Running TypeScript ...
  Finished TypeScript in 6.1s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 129ms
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

  ✓  1 [chromium] › tests/e2e/locale-profiles.spec.ts:83:5 › es-MX omitted › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (6.1s)
  ✓  2 [chromium] › tests/e2e/locale-profiles.spec.ts:247:5 › es-MX omitted › serves canonical pages, preserves legacy queries and rejects disabled paths (832ms)
  ✓  3 [chromium] › tests/e2e/locale-profiles.spec.ts:378:5 › es-MX omitted › keeps admin and account authorization on canonical URLs (3.7s)
  ✓  4 [chromium] › tests/e2e/locale-profiles.spec.ts:479:5 › es-MX omitted › sends the chosen language and a working canonical opt-out link via local Mailpit (1.1s)
  ✓  5 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (90ms)
  ✓  6 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (992ms)
  ✓  7 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (788ms)

  7 passed (25.3s)

--> Storefront locales: en,es-MX, prefix: always

> commerce-starter@0.1.0 build
> next build

▲ Next.js 16.5.1 (Turbopack)
✓ Running next.config.ts took 45ms

⚠ The "middleware" file convention is deprecated. Please use "proxy" instead.

  To migrate automatically, run:
  npx @next/codemod@canary middleware-to-proxy .

  Learn more: https://nextjs.org/docs/messages/middleware-to-proxy
  Creating an optimized production build ...
✓ Compiled successfully in 1451ms
  Running TypeScript ...
  Finished TypeScript in 6.2s ...
  Collecting page data using 1 worker ...
  Generating static pages using 1 worker (0/25) ...
  Generating static pages using 1 worker (6/25)
  Generating static pages using 1 worker (12/25)
  Generating static pages using 1 worker (18/25)
✓ Generating static pages using 1 worker (25/25) in 166ms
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

  ✓   1 [chromium] › tests/e2e/locale-profiles.spec.ts:83:5 › en prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (5.8s)
  ✓   2 [chromium] › tests/e2e/locale-profiles.spec.ts:247:5 › en prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (595ms)
  ✓   3 [chromium] › tests/e2e/locale-profiles.spec.ts:378:5 › en prefixed › keeps admin and account authorization on canonical URLs (4.3s)
  ✓   4 [chromium] › tests/e2e/locale-profiles.spec.ts:479:5 › en prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.4s)
  ✓   5 [chromium] › tests/e2e/locale-profiles.spec.ts:83:5 › es-MX prefixed › keeps shopper URLs, SSR, navigation, search, SEO and checkout consistent (4.6s)
  ✓   6 [chromium] › tests/e2e/locale-profiles.spec.ts:247:5 › es-MX prefixed › serves canonical pages, preserves legacy queries and rejects disabled paths (284ms)
  ✓   7 [chromium] › tests/e2e/locale-profiles.spec.ts:378:5 › es-MX prefixed › keeps admin and account authorization on canonical URLs (3.1s)
  ✓   8 [chromium] › tests/e2e/locale-profiles.spec.ts:479:5 › es-MX prefixed › sends the chosen language and a working canonical opt-out link via local Mailpit (1.4s)
  ✓   9 [chromium] › tests/e2e/storefront-smoke.spec.ts:7:1 › keeps the built redirect and raw query when next start sees a different locale count (217ms)
  ✓  10 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Release smoke › checks the built page profile, disabled URLs and admin login (1.2s)
  ✓  11 [chromium] › tests/e2e/storefront-smoke.spec.ts:50:5 › Contract smoke › checks the built page profile, disabled URLs and admin login (687ms)

  11 passed (35.3s)
```
