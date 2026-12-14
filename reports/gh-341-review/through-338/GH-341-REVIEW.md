# command: env NEXT_PUBLIC_STOREFRONT_LOCALES=es-MX NEXT_PUBLIC_LOCALE_PREFIX=never DEFAULT_LOCALE=en node_modules/.bin/vitest run tests/integration/account-mfa.test.tsx tests/integration/admin-page-guards.test.tsx --reporter=verbose && node_modules/.bin/vitest run tests/integration/account-mfa.test.tsx tests/integration/admin-page-guards.test.tsx tests/integration/admin-list-pagination.test.tsx tests/integration/auth.test.ts tests/integration/auth-mfa.test.ts tests/integration/auth-session.test.ts tests/integration/admin-actions.test.ts tests/integration/admin-rbac.test.ts tests/integration/account-deletion.test.ts tests/integration/account-export.test.ts tests/integration/checkout-dispatch.test.ts tests/integration/checkout-consumption.test.ts tests/integration/cart.test.ts tests/integration/cart-transports.test.ts tests/integration/locale-payment-urls.test.ts tests/unit/rate-limit-buckets.test.ts tests/unit/totp.test.ts tests/unit/locale-profiles.test.ts tests/unit/surfaces/palette-gate.test.ts --reporter=verbose
# revision: 50afaf6 (dirty: integrating main at 937931e, before canonical action and guard redirects in command 1 and before sharing the account query type in command 2; not the final tree)
# runner: sandbox
# date: 2026-12-14T01:30:26.947Z
# exit: 1

# GH-341 — REVIEW

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `env NEXT_PUBLIC_STOREFRONT_LOCALES=es-MX NEXT_PUBLIC_LOCALE_PREFIX=never DEFAULT_LOCALE=en node_modules/.bin/vitest run tests/integration/account-mfa.test.tsx tests/integration/admin-page-guards.test.tsx --reporter=verbose`
- **date**: 2026-12-14T01:30:26.947Z
- **exit**: 1

```text
RUN  v3.2.7 /home/user/com

 × tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > keeps login and security redirects on the storefront for an invalid form locale 13ms
   → expected '/not/a/locale/login' to be '/login' // Object.is equality
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > never renders the active factor secret 144ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > requires the current password before changing it 121ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > changes the password with proof and signs out other sessions 228ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > enrolls in two steps and does not enable on the first step 221ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > binds a pending setup to the session that proved the password 135ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > requires password and factor to disable, and clears both 155ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > replaces an active factor only after proving the old one 160ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > cancels only the enrollment the form was rendered for 99ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > invalidates a pending setup when the factor changes or the account is deactivated 207ms
 × tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > redirects every personal page to login without a live session 4ms
   → dashboard must redirect: expected [Function] to throw error including 'REDIRECT:/login' but got 'NEXT_REDIRECT:/es-MX/login'
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > denies a customer on all five pages without reading or writing portal data 3ms
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > allows a collaborator and creates the profile only after authorization 10ms
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > keeps the booking-disabled redirect for authorized collaborators 2ms
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > allows staff dashboards and personal views through their capabilities 2ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > keeps login and security redirects on the storefront for an invalid form locale
AssertionError: expected '/not/a/locale/login' to be '/login' // Object.is equality

Expected: "/login"
Received: "/not/a/locale/login"

 ❯ tests/integration/account-mfa.test.tsx:135:60
    133|       disableMfaAction,
    134|     ]) {
    135|       expect(await captureRedirect(action(form(invalid)))).toBe(`${pre…
       |                                                            ^
    136|     }
    137|

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > redirects every personal page to login without a live session
AssertionError: dashboard must redirect: expected [Function] to throw error including 'REDIRECT:/login' but got 'NEXT_REDIRECT:/es-MX/login'

Expected: "REDIRECT:/login"
Received: "NEXT_REDIRECT:/es-MX/login"

 ❯ tests/integration/admin-page-guards.test.tsx:145:7
    143|     actor.current = null;
    144|     for (const [name, page] of pages) {
    145|       await expect(page(props()), `${name} must redirect`).rejects.toT…
       |       ^
    146|         `REDIRECT:${pagePrefix}/login`,
    147|       );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  2 failed (2)
      Tests  2 failed | 13 passed (15)
   Start at  01:30:27
   Duration  4.02s (transform 996ms, setup 28ms, collect 2.02s, tests 1.53s, environment 0ms, prepare 125ms)
```

### Command 2

- **command**: `node_modules/.bin/vitest run tests/integration/account-mfa.test.tsx tests/integration/admin-page-guards.test.tsx tests/integration/admin-list-pagination.test.tsx tests/integration/auth.test.ts tests/integration/auth-mfa.test.ts tests/integration/auth-session.test.ts tests/integration/admin-actions.test.ts tests/integration/admin-rbac.test.ts tests/integration/account-deletion.test.ts tests/integration/account-export.test.ts tests/integration/checkout-dispatch.test.ts tests/integration/checkout-consumption.test.ts tests/integration/cart.test.ts tests/integration/cart-transports.test.ts tests/integration/locale-payment-urls.test.ts tests/unit/rate-limit-buckets.test.ts tests/unit/totp.test.ts tests/unit/locale-profiles.test.ts tests/unit/surfaces/palette-gate.test.ts --reporter=verbose`
- **date**: 2026-12-14T01:30:48.959Z
- **exit**: 1

```text
RUN  v3.2.7 /home/user/com

 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > consumes one unit once after increase, preserving new selections and SKUs 294ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > consumes one unit once after replace, preserving new selections and SKUs 250ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > consumes once on same-key recovery after an ambiguous first reply 132ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > leaves original and later units on ambiguous result 112ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > leaves original and later units on declined result 111ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > keeps later additions on a fresh submit without credentials 101ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > keeps later additions on a pending submit without credentials 127ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > retains a newly linked booking while paying for goods 142ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > consumes one unit once after increase, preserving new selections and SKUs 248ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > consumes one unit once after replace, preserving new selections and SKUs 212ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > consumes once on same-key recovery after an ambiguous first reply 128ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > leaves original and later units on ambiguous result 115ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > leaves original and later units on declined result 109ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > keeps later additions on a fresh submit without credentials 92ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > keeps later additions on a pending submit without credentials 117ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > retains a newly linked booking while paying for goods 110ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > consumes one unit once after increase, preserving new selections and SKUs 242ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > consumes one unit once after replace, preserving new selections and SKUs 214ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > consumes once on same-key recovery after an ambiguous first reply 127ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > leaves original and later units on ambiguous result 104ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > leaves original and later units on declined result 114ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > keeps later additions on a fresh submit without credentials 94ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > keeps later additions on a pending submit without credentials 119ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > retains a newly linked booking while paying for goods 101ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > consumes one unit once after increase, preserving new selections and SKUs 226ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > consumes one unit once after replace, preserving new selections and SKUs 228ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > consumes once on same-key recovery after an ambiguous first reply 128ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > leaves original and later units on ambiguous result 107ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > leaves original and later units on declined result 102ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > keeps later additions on a fresh submit without credentials 90ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > keeps later additions on a pending submit without credentials 110ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > retains a newly linked booking while paying for goods 104ms
 ✓ tests/integration/checkout-consumption.test.ts > consumes at most the remaining units when the buyer reduces a purchased line 83ms
 ✓ tests/integration/checkout-consumption.test.ts > scopes cleanup to the original cart, even when given another owner's line ID 39ms
 ✓ tests/integration/checkout-consumption.test.ts > A8: a deferred SQL failure after immediate cart deletion rolls back the entire purchase 36ms
 ✓ tests/integration/cart-transports.test.ts > USD: returns safe priced receipts, keeping signed-in web, API user and API header carts distinct 119ms
 ✓ tests/integration/cart-transports.test.ts > USD: serializes customized sibling adds and edits against four available, including uppercase aliases 148ms
 ✓ tests/integration/cart-transports.test.ts > USD: merges normalized aliases, rejects ambiguous keys and refuses deleted UUIDs even after replacement 85ms
 ✓ tests/integration/cart-transports.test.ts > USD: no partial totals, relabeling or changes on incompatible add, edit, read or merge 67ms
 ✓ tests/integration/cart-transports.test.ts > MXN: returns safe priced receipts, keeping signed-in web, API user and API header carts distinct 82ms
 ✓ tests/integration/cart-transports.test.ts > MXN: serializes customized sibling adds and edits against four available, including uppercase aliases 84ms
 ✓ tests/integration/cart-transports.test.ts > MXN: merges normalized aliases, rejects ambiguous keys and refuses deleted UUIDs even after replacement 84ms
 ✓ tests/integration/cart-transports.test.ts > MXN: no partial totals, relabeling or changes on incompatible add, edit, read or merge 53ms
 ✓ tests/integration/cart-transports.test.ts > blocks retired web/API adds and increases; refuses a merge on either side without losing either cart 84ms
 ✓ tests/integration/cart-transports.test.ts > does not offer or reserve a retired booking through web or API 27ms
 ✓ tests/integration/cart-transports.test.ts > web: retirement after the hold releases only that provisional reservation, not another or a replay 58ms
 ✓ tests/integration/cart-transports.test.ts > web: expiry is not authorization to release a slot; failed compensation preserves the known rollback 32ms
 ✓ tests/integration/cart-transports.test.ts > api: retirement after the hold releases only that provisional reservation, not another or a replay 51ms
 ✓ tests/integration/cart-transports.test.ts > api: expiry is not authorization to release a slot; failed compensation preserves the known rollback 32ms
 ✓ tests/integration/cart-transports.test.ts > a sign-in or booking number never authorizes someone else's provisional hold 26ms
 ✓ tests/integration/cart-transports.test.ts > two stale tabs racing to link the same hold create a single line and preserve that exact reference through checkout and replay 66ms
 ✓ tests/integration/cart-transports.test.ts > web: lost COMMIT acknowledgement never compensates an accepted booking 40ms
 ✓ tests/integration/cart-transports.test.ts > api: lost COMMIT acknowledgement never compensates an accepted booking 42ms
 ✓ tests/integration/cart-transports.test.ts > a reservation started during an uncommitted retirement waits and rejects after the editor wins 59ms
 ✓ tests/integration/cart-transports.test.ts > read and stale edit actions neither create a basket nor reuse a user-owned row by guest cookie 38ms
 ✓ tests/integration/cart-transports.test.ts > normalizes reservation owner UUIDs without normalizing opaque guest IDs 27ms
 ✓ tests/integration/cart-transports.test.ts > guest: two get-or-create callers block on one owner and return the same new cart 20ms
 ✓ tests/integration/cart-transports.test.ts > user: two get-or-create callers block on one owner and return the same new cart 63ms
 ✓ tests/integration/cart-transports.test.ts > a valid attachment between rollback and compensation cannot be cancelled by the losing request 36ms
 ✓ tests/integration/cart-transports.test.ts > a booking merge preserves the owned hold and line UUID, and refuses a different customer 67ms
 ✓ tests/integration/cart-transports.test.ts > POST waits for an in-flight stock reduction before accepting an increase 82ms
 ✓ tests/integration/cart-transports.test.ts > PATCH waits for an in-flight stock reduction before accepting an increase 83ms
 ✓ tests/integration/checkout-dispatch.test.ts > does not open a session when cancellation wins just before dispatch 71ms
 ✓ tests/integration/checkout-dispatch.test.ts > fences a late success after dispatch ownership changes 128ms
 ✓ tests/integration/checkout-dispatch.test.ts > fences a late decline after dispatch ownership changes 121ms
{"level":"warn","time":"2026-12-14T01:30:59.392Z","scope":"checkout","msg":"Checkout dispatch release failed; waiting for expiry"}
 ✓ tests/integration/checkout-dispatch.test.ts > rejects a second purchase sharing a changed line before two snapshots can consume it 136ms
 ✓ tests/integration/checkout-dispatch.test.ts > keeps a committed redirect even if releasing the dispatch lease fails 51ms
 ✓ tests/integration/checkout-dispatch.test.ts > rolls back line consumption if the increment cannot be saved after session persistence 109ms
 ✓ tests/integration/checkout-dispatch.test.ts > cancellation permits a changed order; a late cleanup cannot take its claim 133ms
 ✓ tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: before lookup 121ms
 ✓ tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: during binding 82ms
 ✓ tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: retryable decline 72ms
 ✓ tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: charge decline then delayed event 79ms
 ✓ tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: legacy paid 81ms
 ✓ tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: legacy pending 72ms
 ✓ tests/integration/checkout-dispatch.test.ts > projects only readiness flags for a pending web basket after retirement and policy removal 89ms
 ✓ tests/integration/checkout-dispatch.test.ts > does not append an unrelated pending session to an already settled intent 68ms
 ✓ tests/integration/locale-payment-urls.test.ts > en,es-MX/always, API en: checkout redirects, verification mail and both compliance checks 284ms
 ✓ tests/integration/locale-payment-urls.test.ts > en,es-MX/always, API es-MX: checkout redirects, verification mail and both compliance checks 188ms
 ✓ tests/integration/locale-payment-urls.test.ts > en/always, API es-MX: checkout redirects, verification mail and both compliance checks 165ms
 ✓ tests/integration/locale-payment-urls.test.ts > es-MX/always, API default: checkout redirects, verification mail and both compliance checks 199ms
 ✓ tests/integration/locale-payment-urls.test.ts > en/never, API en: checkout redirects, verification mail and both compliance checks 158ms
 ✓ tests/integration/locale-payment-urls.test.ts > es-MX/never, API es-MX: checkout redirects, verification mail and both compliance checks 156ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > keeps login and security redirects on the storefront for an invalid form locale 70ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > never renders the active factor secret 102ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > requires the current password before changing it 131ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > changes the password with proof and signs out other sessions 199ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > enrolls in two steps and does not enable on the first step 178ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > binds a pending setup to the session that proved the password 108ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > requires password and factor to disable, and clears both 133ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > replaces an active factor only after proving the old one 142ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > cancels only the enrollment the form was rendered for 92ms
 ✓ tests/integration/account-mfa.test.tsx > ISS-314 account MFA and re-authentication > invalidates a pending setup when the factor changes or the account is deactivated 182ms
 ✓ tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition throw error 1ms
 ✓ tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition begin error 0ms
 ✓ tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition query error 0ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > creates a guest cart and adds items with stock validation 14ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > keeps empty-cart persistence readable by N-1 without treating its fallback as store truth 30ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > consumes the checked-out quantity once and gives the increment its own identity 53ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > serializes a user-cart lookup with the first item add 77ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > serializes a guest-cart lookup with its first item add 25ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > uses one user key for mixed-case merge, creation and first add 97ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > resolves legacy composite IDs but rejects stale persisted cart UUIDs 72ms
 ✓ tests/integration/cart.test.ts > Integration: Cart Management and Merging > merges guest cart into authenticated user cart upon login 89ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > product browse moves from first 25 to remaining records 67ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > order browse moves from first 25 to remaining records 57ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > customer browse moves from first 25 to remaining records 30ms
stderr | tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > session browse moves from first 25 to remaining records
Received `false` for a non-boolean attribute `invalid`.

If you want to write it to the DOM, pass a string instead: invalid="false" or invalid={value.toString()}.

If you used to conditionally omit it with invalid={condition && value}, pass invalid={condition ? value : undefined} instead.

 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > customer browse moves from first 25 to remaining records 40ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > subscriber browse moves from first 25 to remaining records 22ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > session browse moves from first 25 to remaining records 41ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > file browse moves from first 25 to remaining records 25ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > contact browse moves from first 25 to remaining records 49ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > associates each independent pager with its own collection 15ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > associates each independent pager with its own collection 8ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > inventory windows variants with their product relation, not joined duplicate rows 12ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > keeps filters on actual product next links and supports empty and out-of-range recovery 16ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > customer histories page independently 7ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > collaborator windows stay assigned-only and money-free 24ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > calendar exception history pages without truncating the weekly editor 18ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > literal product searches do not treat percent as a wildcard 3ms
 ✓ tests/integration/admin-list-pagination.test.tsx > AC-02 actual route pagination on PostgreSQL > contact all includes spam, while open does not 32ms
 ✓ tests/integration/auth-mfa.test.ts > Integration: MFA enforcement at sign-in (ISS-101) > AC1: signs in with email + password only when MFA is disabled 85ms
 ✓ tests/integration/auth-mfa.test.ts > Integration: MFA enforcement at sign-in (ISS-101) > AC2: rejects an MFA-enabled user who submits no TOTP code (fail closed, no session) 77ms
 ✓ tests/integration/auth-mfa.test.ts > Integration: MFA enforcement at sign-in (ISS-101) > AC2: rejects a TOTP code outside the ±1 step drift window 78ms
 ✓ tests/integration/auth-mfa.test.ts > Integration: MFA enforcement at sign-in (ISS-101) > AC2: fails closed when MFA is enabled but the secret is missing 81ms
 ✓ tests/integration/auth-mfa.test.ts > Integration: MFA enforcement at sign-in (ISS-101) > AC3: signs in with a valid current TOTP code and issues a working session 80ms
 ✓ tests/integration/auth-session.test.ts > Integration: Storefront Auth Credentials & Session Flow > registers a customer account, hashes password with scrypt, and verifies login credentials 116ms
 ✓ tests/integration/auth-session.test.ts > Integration: Storefront Auth Credentials & Session Flow > refuses credentials, issuance, and API login for a deactivated account 149ms
 ✓ tests/integration/auth-session.test.ts > Session token validation (real database) > rejects forged and unknown tokens 3ms
 ✓ tests/integration/auth-session.test.ts > Session token validation (real database) > rejects sessions for inactive users and expired sessions 80ms
 ✓ tests/integration/auth.test.ts > Identity & RBAC Integration Tests (Real Database) > registers a new customer user and hashes password with scrypt 47ms
 ✓ tests/integration/auth.test.ts > Identity & RBAC Integration Tests (Real Database) > authenticates registered user and issues a valid session token 49ms
 ✓ tests/integration/auth.test.ts > Identity & RBAC Integration Tests (Real Database) > rejects invalid password authentication 44ms
 ✓ tests/integration/auth.test.ts > Identity & RBAC Integration Tests (Real Database) > rejects a deactivated account and issues no session row 93ms
 ✓ tests/integration/auth.test.ts > Identity & RBAC Integration Tests (Real Database) > enforces role guards server-side (prevents customer from acting as admin) 48ms
 ✓ tests/integration/auth.test.ts > Identity & RBAC Integration Tests (Real Database) > invalidates session token upon logout 48ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "" / "always" 3ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings " " / "never" 3ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en," / "always" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en,en" / "never" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en,es-MX" / "never" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "es-MX,en" / "never" 3ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "es-MX,en" / "always" 2ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "es" / "always" 3ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en,fr" / "always" 9ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en" / "" 3ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "en" / "as-needed" 4ms
 ✓ tests/unit/locale-profiles.test.ts > rejects invalid locale/prefix settings "es-MX" / "false" 2ms
 ✓ tests/unit/locale-profiles.test.ts > defaults to both prefixed locales, English by default, with negotiation 95ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (always) > uses one canonical public path for metadata, pagination, email and API documentation 30ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (always) > rejects disabled paths; ignores conflicting headers and cookies, preserving the exact query 18ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (always) > keeps API, spec, CSP, status, headless and maintenance contracts separate from page prefixes 26ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (never) > uses one canonical public path for metadata, pagination, email and API documentation 6ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (never) > rejects disabled paths; ignores conflicting headers and cookies, preserving the exact query 28ms
 ✓ tests/unit/locale-profiles.test.ts > en alone (never) > keeps API, spec, CSP, status, headless and maintenance contracts separate from page prefixes 20ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (always) > uses one canonical public path for metadata, pagination, email and API documentation 6ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (always) > rejects disabled paths; ignores conflicting headers and cookies, preserving the exact query 16ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (always) > keeps API, spec, CSP, status, headless and maintenance contracts separate from page prefixes 14ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (never) > uses one canonical public path for metadata, pagination, email and API documentation 6ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (never) > rejects disabled paths; ignores conflicting headers and cookies, preserving the exact query 17ms
 ✓ tests/unit/locale-profiles.test.ts > es-MX alone (never) > keeps API, spec, CSP, status, headless and maintenance contracts separate from page prefixes 17ms
 ✓ tests/unit/locale-profiles.test.ts > Page profiles and message locales (API-I18N-AC-01) > serves both pages and both catalogs in the bilingual profile 3ms
 ✓ tests/unit/locale-profiles.test.ts > Page profiles and message locales (API-I18N-AC-01) > keeps both message catalogs available in an es-MX-only page profile 3ms
 ✓ tests/unit/locale-profiles.test.ts > Page profiles and message locales (API-I18N-AC-01) > keeps both message catalogs available in an en-only page profile 2ms
 ✓ tests/unit/locale-profiles.test.ts > Page profiles and message locales (API-I18N-AC-01) > resolves the request locale independently of the page profile 2ms
 ✓ tests/unit/locale-profiles.test.ts > Page profiles and message locales (API-I18N-AC-01) > rejects a page profile that names a locale without a catalog 2ms
 ✓ tests/unit/locale-profiles.test.ts > Page profiles and message locales (API-I18N-AC-01) > falls back to the shipped default when DEFAULT_LOCALE is unknown 2ms
 ✓ tests/unit/locale-profiles.test.ts > Page profiles and message locales (API-I18N-AC-01) > keeps a single-language default inside its own profile 2ms
 ✓ tests/unit/locale-profiles.test.ts > uses the compiled default but keeps both API catalogs under always 5ms
 ✓ tests/unit/locale-profiles.test.ts > uses the compiled default but keeps both API catalogs under never 2ms
 ✓ tests/integration/account-deletion.test.ts > Integration: account deletion lifecycle > blocks deletion while an order is open and does not create a request 4ms
 ✓ tests/integration/account-deletion.test.ts > Integration: account deletion lifecycle > rejects staff accounts 1ms
 ✓ tests/integration/account-deletion.test.ts > Integration: account deletion lifecycle > requires the typed confirmation and password re-authentication 91ms
 ✓ tests/integration/account-deletion.test.ts > Integration: account deletion lifecycle > schedules, exposes through the API, rejects duplicates, and cancels 61ms
 ✓ tests/integration/account-deletion.test.ts > Integration: account deletion lifecycle > does not execute before the grace period 5ms
 ✓ tests/integration/account-deletion.test.ts > Integration: account deletion lifecycle > anonymizes after the grace period while preserving financial records and files 18ms
 ✓ tests/integration/account-deletion.test.ts > Integration: account deletion lifecycle > is idempotent after completion 1ms
 ✓ tests/integration/admin-actions.test.ts > Integration: product action RBAC + update flow (ISS-117 / ISS-116) > rejects a collaborator calling updateProductAction 1ms
 ✓ tests/integration/admin-actions.test.ts > Integration: product action RBAC + update flow (ISS-117 / ISS-116) > rejects a collaborator calling archiveProductAction 0ms
 ✓ tests/integration/admin-actions.test.ts > Integration: product action RBAC + update flow (ISS-117 / ISS-116) > rejects an anonymous caller 0ms
 ✓ tests/integration/admin-actions.test.ts > Integration: product action RBAC + update flow (ISS-117 / ISS-116) > updates scalars and deactivates (never deletes) variants 25ms
 ✓ tests/integration/admin-actions.test.ts > Integration: order status actions (ISS-117 DASH-P1-AC-02) > persists fulfill and cancel transitions for an admin actor 6ms
 ✓ tests/integration/admin-actions.test.ts > Integration: order status actions (ISS-117 DASH-P1-AC-02) > rejects a collaborator moving an order that is not assigned to them 2ms
 ✓ tests/integration/admin-actions.test.ts > Integration: order status actions (ISS-117 DASH-P1-AC-02) > rejects an anonymous caller 0ms
 ✓ tests/integration/admin-actions.test.ts > Integration: jobs retry re-enqueue (ISS-117 DASH-P3-AC-01) > re-enqueues a failed job through the jobs service and keeps the failed record 3ms
 ✓ tests/integration/admin-actions.test.ts > Integration: jobs retry re-enqueue (ISS-117 DASH-P3-AC-01) > rejects retrying a job that is not failed 2ms
 ✓ tests/integration/admin-actions.test.ts > Integration: jobs retry re-enqueue (ISS-117 DASH-P3-AC-01) > denies collaborators and anonymous callers 2ms
 ✓ tests/integration/admin-actions.test.ts > Integration: session assignment (ISS-117 DASH-P2-AC-01) > reassigns a session to another active collaborator 6ms
 ✓ tests/integration/admin-actions.test.ts > Integration: session assignment (ISS-117 DASH-P2-AC-01) > returns an inline conflict when reassignment overlaps another active session 8ms
 ✓ tests/integration/admin-actions.test.ts > Integration: session assignment (ISS-117 DASH-P2-AC-01) > refuses to assign a session to a non-collaborator 1ms
 ✓ tests/integration/admin-actions.test.ts > Integration: session assignment (ISS-117 DASH-P2-AC-01) > denies anonymous callers 0ms
 ✓ tests/integration/admin-actions.test.ts > Integration: newsletter CSV export route (ISS-117 DASH-P3-AC-03) > streams text/csv with the subscriber rows for an admin 3ms
 ✓ tests/integration/admin-actions.test.ts > Integration: newsletter CSV export route (ISS-117 DASH-P3-AC-03) > returns 403 for collaborators and anonymous callers 0ms
 ✓ tests/integration/admin-actions.test.ts > Integration: booking status transitions enforce the state machine (F7) > lets a collaborator complete a confirmed session 4ms
 ✓ tests/integration/admin-actions.test.ts > Integration: booking status transitions enforce the state machine (F7) > denies a collaborator cancelling, leaving the row unchanged 3ms
 ✓ tests/integration/admin-actions.test.ts > Integration: booking status transitions enforce the state machine (F7) > allows no_show only after the 10-minute grace period 6ms
 ✓ tests/integration/admin-actions.test.ts > Integration: booking status transitions enforce the state machine (F7) > rejects a status string outside the enum 2ms
 ✓ tests/integration/admin-actions.test.ts > Integration: booking status transitions enforce the state machine (F7) > returns an inline conflict when activation overlaps another active session 5ms
 ✓ tests/integration/admin-actions.test.ts > Integration: booking status transitions enforce the state machine (F7) > lets an admin cancel any session (unrestricted) 4ms
 ✓ tests/integration/admin-actions.test.ts > Integration: collaborator availability save guard > preserves the stored schedule when the submitted form is invalid 7ms
 ✓ tests/integration/admin-actions.test.ts > Session revocation server action authorization > rejects collaborator and anonymous callers for both actions 1ms
 ✓ tests/integration/account-export.test.ts > Integration: account data export > returns only the signed-in user's bundle 7ms
 ✓ tests/integration/account-export.test.ts > Integration: account data export > includes order, booking, deliverable, newsletter, and consent data 6ms
 ✓ tests/integration/account-export.test.ts > Integration: account data export > omits the newsletter until the address is verified 9ms
 ✓ tests/integration/account-export.test.ts > Integration: account data export > requires authentication 0ms
 ✓ tests/integration/admin-rbac.test.ts > Integration: forged role cannot escalate (OWN-AC-02) > ignores a role field on public registration and creates a customer 45ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > AC-06 — zero palette classes > scans a non-trivial set of owned files 1ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > AC-06 — zero palette classes > contains no Tailwind palette utility in any owned file 5ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > AC-06 — zero palette classes > contains no hex colours in an owned .tsx file 4ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > AC-06 — zero palette classes > contains no dark: variants (mode is a token concern, not a class prefix) 3ms
 × tests/unit/surfaces/palette-gate.test.ts > AC-07 — no admin page over 250 lines without extraction > keeps every owned admin/account page under the ceiling 15ms
   → extract a surface/organism instead of growing the file:
src/app/[locale]/account/page.tsx: 251 lines: expected [ { …(2) } ] to deeply equal []
 ✓ tests/unit/surfaces/palette-gate.test.ts > surface import boundary (§5.2 rule 5) > never lets a surface import modules, infrastructure, app code, or env 1ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > surface import boundary (§5.2 rule 5) > never reads env directly, which the import check cannot see 1ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > surface import boundary (§5.2 rule 5) > declares no density prop on a surface (density is the root html attribute) 1ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > surface import boundary (§5.2 rule 5) > keeps `"use client"` to the control that owns browser state 1ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > catalog integration (ISS-203 §6 handoff) > keeps every surface entry reachable from the generated catalog 1ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > catalog integration (ISS-203 §6 handoff) > keeps the advertised planned list honest 0ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > e2e selector contract (ISS-203 migration guard) > still renders every test id the e2e suites assert on 9ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > e2e selector contract (ISS-203 migration guard) > still renders every test id the e2e suites assert on 5ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > e2e selector contract (ISS-203 migration guard) > renders data-testid on the surfaces that forward it 4ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > e2e selector contract (ISS-203 migration guard) > keeps the required marker out of the accessible label text 1ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > e2e selector contract (ISS-203 migration guard) > keeps the known migration regression fixed (legal-readiness) 0ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > route responsibilities stay in the route (§5.7) > keeps the session/authorization decision in every admin page 1ms
 ✓ tests/unit/surfaces/palette-gate.test.ts > route responsibilities stay in the route (§5.7) > does not move a server action call into a surface 1ms
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > redirects every personal page to login without a live session 2ms
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > denies a customer on all five pages without reading or writing portal data 2ms
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > allows a collaborator and creates the profile only after authorization 8ms
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > keeps the booking-disabled redirect for authorized collaborators 1ms
 ✓ tests/integration/admin-page-guards.test.tsx > ISS-315 page guards run before protected work > allows staff dashboards and personal views through their capabilities 1ms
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
 ✓ tests/unit/totp.test.ts > Unit: TOTP MFA utilities > enrolls an authenticator-compatible base32 secret 0ms
 ✓ tests/unit/totp.test.ts > Unit: TOTP MFA utilities > still verifies a legacy unprefixed hex secret 0ms
 ✓ tests/unit/totp.test.ts > Unit: TOTP MFA utilities > builds an otpauth URI from the bare secret 0ms
 ✓ tests/unit/totp.test.ts > Unit: TOTP MFA utilities > rejects an unreadable secret instead of verifying against an empty key 0ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/surfaces/palette-gate.test.ts > AC-07 — no admin page over 250 lines without extraction > keeps every owned admin/account page under the ceiling
AssertionError: extract a surface/organism instead of growing the file:
src/app/[locale]/account/page.tsx: 251 lines: expected [ { …(2) } ] to deeply equal []

- Expected
+ Received

- []
+ [
+   {
+     "file": "src/app/[locale]/account/page.tsx",
+     "lines": 251,
+   },
+ ]

 ❯ tests/unit/surfaces/palette-gate.test.ts:122:7
    120|         .map((entry) => `${entry.file}: ${entry.lines} lines`)
    121|         .join("\n")}`,
    122|     ).toEqual([]);
       |       ^
    123|   });
    124| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 18 passed (19)
      Tests  1 failed | 247 passed (248)
   Start at  01:30:49
   Duration  18.88s (transform 1.72s, setup 45ms, collect 2.60s, tests 15.69s, environment 1ms, prepare 137ms)
```
