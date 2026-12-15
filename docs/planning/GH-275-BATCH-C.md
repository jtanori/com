# #275 Batch C — cart cleanup and storefront claims

**Verified locally** for [#290](https://github.com/jtanori/com/issues/290) and
[#287](https://github.com/jtanori/com/issues/287) on `c408cfc206587edd8ed03036bba8720e818d1bf6`.
Order one unit, then add another while payment is in flight: **one remains**,
even after two more cleanups. A saved order does not earn a new shipping
benefit when the threshold changes. A configured demo store no longer
advertises a payment provider.

**Keep [#275](GH-275-ACCEPTANCE-REVIEW.md#current-acceptance) open.** The
[combined recheck](#combined-verification) covers the six local follow-ups,
not a new acceptance decision on the other 14 criteria. No push, issue edits,
merchant account test or deployment. Amounts are in minor units unless
quoted as displayed or labeled otherwise.

## Checkout cleanup

### R-03.1 and R-03.2 — delayed replies and retries

[Before C][before], the service and both MXN API cases left two units.
[After C][api], the cart retains one for either provider, even on replay.
The [service control][service] processes the same snapshot twice. The
[regression tests](../../tests/integration/checkout-consumption.test.ts)
use Stripe and Conekta with MXN. They pause the HTTP response **after
serialization**. The web action and API handler use actual order, stock,
payment and cart services on PostgreSQL. Provider responses are synthetic.
The HTTP codes apply to the API; the web action returns a typed outcome.

| Case | Before → during | After response and replay |
| --- | --- | --- |
| Increase, both providers × both transports | 1 customized unit → 2 on the same ID + 1 other SKU + 1 uncustomized sibling (4 units) | 3 units, subtotal 9,401. The increment has a **fresh ID** with the same option. The two other IDs are unchanged. Two concurrent cleanup calls and a stale removal change nothing. |
| Remove and re-add, same four paths | 1 → a replacement with the same selections + other SKU + sibling | All 3 remain, including the **exact replacement ID**. For either edit, remove the two extras and order the remaining unit: a different order and provider key, 2 units held in total, cart empty. |
| Unknown reply, same-key recovery | 1 → JSON `null`: pending, 1 still present. During the retry increase to 3. | 2 remain under a fresh ID after success and replay. Two requests, same provider key, one order, one 6,242 payment, 1 held / 3 available. |
| Reduce (Stripe web) | Order 2 → reduce to 1 | 0 remain. Saved quantity 2, payment 11,984, 2 held / 2 available. |
| Unknown or declined reply, each of the four paths | 1 → 2 + another SKU | Both lines remain with quantities 2 and 1. Unknown: `payment_pending` (409), one pending order and 1 held. Decline: `payment_failed` (402), cancelled, 0 held. Neither creates a payment or proof. |
| Later booking, each path signed in | Order 2 goods → attach a new hold during HTTP | Only the new booking line remains, quantity 1, same ID and customer, pending, no order or order-item link, no booking stock held. The goods payment is 11,984. |

In the first two rows, an unchanged second submit during HTTP returned pending.
At that point the order already had one unit at 4,950, total 6,242, no payment.
The first reply produced one session and one pending payment, using the
provider key derived from that order. Stock: 1 held / 3 available.
[Focused results][cases] also show no change to another buyer’s cart when
that buyer’s line ID is included in the cleanup input.

### R-03.3 — missing credentials before and after order creation

Keep the [#276 contract](../domains/payments.md#unconfigured-environments-ac-3).
The [web and API tests][cases] pause order lookup to add a SKU after the first
cart read. With no credentials, a new submit creates **zero** orders, reservations
or requests. For a pending order the test removes only the bound provider’s
key. The other provider remains configured but is not used: still one request
in total, one pending order and 2 held. Both paths report `payment_not_configured`
(API 402), issue no proof and keep quantities 2 and 1. Compare the
[eligible and blocked browser journeys][journeys] and [retry][browser].

### R-03.4 — confirmation is not permission to clear

The [confirmation effect](../../src/app/[locale]/orders/[orderNumber]/clear-cart-on-mount.tsx)
still calls `clearCart`. Despite the name, [that callback](../../src/providers/cart-provider.tsx)
closes the drawer and refetches; it does not delete items. In [both languages][browser]
a new USD penny was added between the simulated hosted redirect and return.
The order shows the purchased product. The drawer and database retain the
penny on first return, revisit and reload. The cart page shows the same line
ID and localized subtotal: `$0.01` / `USD 0.01`.

An account owner can revisit after clearing the proof. A guest can revisit
with the matching proof, including after sign-in. A stranger with just the
URL sees a not-found page. Signing in as another buyer and presenting proof
for a different order still gives no access. A valid signed receipt is an
independent access path; the `placed=1` flag is not. See [access tests][unit]
and [independent revisit readings][drawer].

### R-03.5 — transaction boundaries and A8

- [Deferred cleanup](../../src/modules/cart/service.ts) locks the currency
  profile and then the cart **after** HTTP. `DELETE … RETURNING` matches cart
  and original line UUIDs; reinsert only a positive difference in the same
  transaction. The new UUID prevents a repeat subtraction **and** accidental
  reuse of an order for an identical quantity. A purchased booking loses its
  cart link, not its order links. No new table, retry system or ownership rule.
- SQL triggers abort either the [deletion][cases] or the [insertion of the
  increment][contracts] after session persistence. Both tests preserve the
  prior lines and the committed payment.
  An unchanged pending basket can recover the saved redirect with no second
  POST. For the changed basket the test replays the **original cleanup only**;
  it does not resubmit the changed contents. This is not an automatic repair
  process. [Reconcile before retrying](../guides/HEADLESS-API.md#checkout).
- [A8][cases] uses a deferred constraint trigger (`P0290`) that checks the
  cart was emptied, an order line exists and stock is reserved before aborting
  commit. The original line returns unchanged; no order for the key, no saved
  purchase, 4 available / 0 held. Explicit user clearing still empties the
  cart. See the [revised quantity assertion](../../tests/integration/cart.test.ts).

## Storefront claims

### HIGH-04.1 — public checkout identity

The [server](../../src/app/[locale]/shopping-info.ts) requires a live bundle
that passes all readiness checks, an explicit store currency, its shipping
policy and a compatible configured adapter. Demo permission to test checkout
is not enough. A provider name is **not** a payment-method or account claim.
Rendering it makes no provider request. The [web integration][cases] compares
the display with the actual endpoint: Stripe first if both keys are set,
no request for missing or whitespace-only credentials.

| Profile | Provider copy | What the shopper can verify |
| --- | --- | --- |
| Reviewed USD, Stripe | “Checkout provider: Stripe” | Checkout enabled. FAQ, trust and footer name Stripe. |
| Reviewed MXN, Conekta | “Proveedor de pago: Conekta” | Checkout enabled. FAQ, trust and footer name Conekta. |
| Reviewed USD, only Conekta | None | Submit disabled; incompatible-provider alert. Approved policy destinations remain. |
| Demo with Stripe, or unreadable legal settings with Stripe | None | Even with a valid USD policy the payment answer points to contact. No optional reviewed-policy claims. |
| Missing matching shipping policy | None | No announcement or standard quote. Drawer explains missing policy; fresh checkout blocked. |

The [copy capture][copy] records both languages for the first four rows. For
example, “Checkout uses Stripe. Ask us about a specific payment method before
ordering.” becomes “Contact us about payment options before you place an
order.” when the provider is unknown. The Spanish fallback is
“Contáctanos para consultar las opciones de pago antes de hacer tu pedido.”
Preview and FAQ matched the `FAQPage` questions and answers on the default theme:
four with reviewed policy links, three otherwise. [Missing-policy checks][browser]
exercise the fifth row. Permanent legal navigation is independent of promotions.

### HIGH-04.2 — accepted subtotal, inclusive rule

| Fixture and subtotal | Shipping | Tax | Saved and serialized total |
| --- | --- | --- | --- |
| USD or MXN, 9,999 / 10,000 / 10,001 | 500 / 0 / 0 | 1,600 each | 12,099 / 11,600 / 11,601 |
| MXN, 13,456 / 13,457 / 13,458 | 875 / 0 / 0 | 2,153 each | 16,484 / 15,610 / 15,611 |
| MXN, 13,456 with zero fee or zero threshold | 0 | 2,153 | 15,609 |

[Standard fixture][totals]: Stripe USD and MXN, Conekta MXN. The fourth
rounding case per pair (10,004 → 11,605) also matches on retry. [Alternate
fixture][cases]: both MXN providers with a distinct USD policy present. No
conversion. Neither fixture sets a new default. The [MXN announcement][copy]
reads “Free standard shipping on subtotals of MX$134.57 or more (MXN).” /
“Envío estándar gratis en compras con un subtotal de $134.57 o más (MXN).”
With a zero fee the [drawer and announcement][browser] require no extra
penny: “Free standard shipping.” / “Envío estándar gratis.”

[Actual edits][drawer] in all four locale/currency pairs cross 10,000 in both
directions. A refused increase never unlocks shipping, even while waiting
for the response: 9,999, one alert, fee 500. Losing a successful add reply leaves 9,998 on recheck;
only the explicit repeat gives 19,996 everywhere. When a saved USD order
already includes shipping 500, moving the threshold down to its subtotal of
1,000 does not unlock a new discount on retry: one payment for 1,660.
After retirement and policy removal, the [cart receipt][contracts] includes
a replay flag but no order details or credentials. Checkout still checks the buyer.

### HIGH-04.3 and HIGH-04.4 — products, destinations and packs

- [Browser checks][browser] follow landing and footer category links to the
  matching products, including encoded slugs. Retiring the category removes
  the promotion. For cards that show stock, the tests follow the product link.
  Current SKU: stock 6, add enabled. Waiting SKU: 0, disabled. The older retired SKU's
  stock 1 never becomes an availability claim. With no active option, the
  display price of 111 has no structured offer. For the active options, the
  JSON-LD lists USD 2.22 `InStock` and USD 4.44 `OutOfStock`.
- Reviewed physical products link to the two localized policy pages by title;
  digital products do not inherit them. No invented instant delivery, dispatch
  window or refund guarantee. Both show stock 2 and allow adding. Contact
  hours are absent by default. The [render test][cases] shows the configured
  `13:00–14:00 MST` only in the selected language, never placeholders.
- The [full verifier][gate] checks defaults, `atelier-sample` and `editorial-reference`
  in English and Mexican Spanish. The editorial landing replaces the preview
  and trust strip; their **absence** is asserted, not counted as rendered copy.
  Atelier catalog and editorial cards omit the stock claim. The two additional
  runs with [atelier][atelier] and [editorial][editorial] cover lost edits,
  refusal at threshold and saved-order retry with retries disabled.

## Combined verification

[Verifier input][tree]: tree `9235d5b2da80bbbd2d817697365160bb789c3612` on parent `97993f8`,
including [#335](https://github.com/jtanori/com/pull/335) on `bf97400`.
The pre-commit header counts 55 staged paths plus one untouched draft. The
[post-commit checks][identity] record exactly that tree, `c408cfc206587edd8ed03036bba8720e818d1bf6`, and
only the draft as dirty. Compare earlier [A](GH-275-BATCH-A.md#verification)
and [B](GH-275-BATCH-B.md#verification) evidence, not a sum of test counts.

| Evidence | Result on the reviewed code |
| --- | --- |
| [Nine stages][gate] | Exit 0. Types, lint, catalog, design and theme; 2,160 unit / 169 files, 811 integration / 86 files; production build. Chromium pass/skip: default 219/3, Atelier 34/2, Editorial 35/1. |
| [Independent review][after] | Exit 0. **65 observations, no failures**: service 10, totals 12, API 16, races 5, browser 22. |
| [Checks][precheck], [E2E types][types], [unit][unit] | Exit 0. Migration safety, booking constraints, settings, catalog, design, theme and separate browser typecheck. 144 tests / 12 files passed. |
| [Corrected regression set][cases] / [related contracts][contracts] | Exit 0. 123/123 (6 unit and 117 integration) and 164/164 integration. |
| [Same browser cases][browser], [other checkout journeys][journeys], [slot][atelier], [screen][editorial], [observations][copy] | Exit 0. 38, 10, 10, 10 and 5 passed respectively. The five observation tests each cover both locales. |
| [Language profiles][profiles] | Exit 0. Seven passes each, `en` and `es-MX` with prefix `always` and `never`; 11 bilingual with `always`. **39 passed** across five new builds. |

All six skips were conditional `theme-override.spec.ts` cases. No retries
or flaky passes. The design audit reports zero new errors and two existing
size warnings. The independent review and the 16-command local capture each
ran to completion. These overlap the standard tests; do not add their counts.

Two earlier batches were rechecked on this code:

- **#285/#286.** Both UUID spellings stopped at 4 against stock 4. [Retirement][service]
  rejected add, increase, merge, order and new booking. A previously valid
  hold was cancelled on definite attachment failure; no order or stock held
  on the stale attempt. See the [browser observations][drawer] above and the
  [cart, booking and checkout regressions][contracts].
- **#288/#289.** The [12 amounts][totals] matched on both requests and in the
  saved rows. All [10 ambiguous responses][api] were 409 pending. On each
  simultaneous submit test, two waiters produced **one request, one order,
  one held unit and one payment**. The API pair was 200 + 409; the
  [instrumented repeat][races] was 409 + 200. After removing the penny,
  the stale attempt was rejected. For both providers the 9,999 basket lost
  the reply and recovered with the same key and order family: 12,099, including
  shipping 500. The [web and API attempt checks][cases] cover the larger
  two-unit collision and signed-event races separately.

## Before the change

All three pre-fix captures use `97993f8b1c67d49b4fda8207cfe7686c06f98244`:
Batch B plus evidence, **no product edits**. Each capture exited 1. Browser
runs had retries off. The extra dirty file is the untouched issue draft.

| Regression overlay | Vitest | Chromium |
| --- | --- | --- |
| [Initial nine tests/helpers][initial] | 5 failed, 106 passed: all four increases and the zero-fee threshold. | 8 failed, 20 passed: two retry promises and six zero-fee drawers. |
| [Stricter twelve][strict] | 15 failed, 108 passed. **Five test setup errors**, not five provider defects: `db` was local to setup. | [10 failed, 28 passed][strict-web]. Also saw Stripe on demo drafts in both languages. All four authorization cases already passed. |
| [Same twelve, corrected Vitest fixture][red] | 13 failed, 110 passed: 4 increases, 4 same-key recoveries, 1 decrease, 1 zero-fee rule and 3 configured demo names. | Only the Vitest file changed. The strict browser tests and helpers are byte-identical to the passing rerun. |

The [filtered historical excerpts][history] show 3 instead of 2 after retry,
1 instead of 0 after reduction, a minimum of 13,457 for a zero charge and
the demo provider text. Command 15's exit is the status of extraction, not
of those tests. The old cart assertion expected both units to stay. Its
replacement checks the purchased quantity, identity change, concurrency and
explicit clear, not just a lower final count.

## Replay and limits

1. Use the [sandbox guide](../guides/SANDBOX-TOOLCHAINS.md) and
   [Batch B recipe](GH-275-BATCH-B.md#replay). Here `npm run setup` and
   `npm run doctor` both exited 1: no Docker/daemon, `.env.local` or container
   database. The existing database on 5433 was not used. The fallback was
   `initdb` / `pg_ctl` on loopback 55483 with ownership and empty-cluster
   checks before setup. Migrate through `0029` (30), configure USD, seed
   and set up demo legal data. The isolated apps migrate their own stores
   and publish reviewed fixtures through the owner path. Mailpit 8026/1026
   is capture only; MinIO 9002 uses a dedicated local bucket. Use Node 22.22.3,
   npm 10.9.8, `npm ci`, Chromium 158 (sandbox video off), production Next
   3000/3100 and isolated ports. Never point these commands at a shared store.
2. Run `npm run verify` on the tested code. Run the linked commands separately
   with the locale matrix last. Serialize builds, databases and browsers.
   `$PRECHECK` is the loopback health record. `$E2E_CONFIG` is printed in
   [command 3][types]. Adjust its absolute paths to your checkout. Use the
   [Batch A recipe](GH-275-BATCH-A.md#replay) for the six private probes,
   including the **replacement drawer**. Compare
   [hashes][identity], individual exits and disposal. The capture tool runs all
   commands even when the summary joins them with `&&`.
3. For the [observed copy][copy], take [the monitor source][monitor] through
   the end of the config export as `playwright.config.ts`, and from the
   `Additional evidence only` comment onward as `copy.spec.ts`. Set `$OBS` to
   that private directory with access to the same `node_modules`. Run from
   the tested repository root with the bilingual build. It creates disposable
   stores, including an unreadable legal configuration with **working shipping
   config**. It neither submits a payment nor publishes contact details.
4. To reproduce the failures, extract `git archive 97993f8` separately with
   the same dependencies.
   Overlay **only** the twelve [listed test paths][blobs] from `c408cfc` in that
   order, build on the unmodified application, and run the Vitest and Playwright
   commands from [the corrected capture][red] and [the strict capture][strict-web].
   `$TEST_PATHS` lists the file names; `$RED` is private scratch for raw output.
   To reproduce the setup fault only, replace `fixture.connection` with `db`
   in the `readLegalBundle(draft.locale, …)` call. For the initial run, start
   again with [the first nine][initial-paths] (the twelve minus
   `catalog-promotions.spec.ts`, `disposable-database.ts` and
   `storefront-facts.test.tsx`). Apply [the reverse patch][reverse] in the
   archive. Do not publish raw fixture errors, keys, customer data, browser
   state or cookies.

Delivery, settlement and provider support require separate evidence. See
[Batch B's W5 boundary](GH-275-BATCH-B.md#r-014--settlement-is-a-separate-test).
Local signed events and captured HTTP cannot verify a merchant account. The
full gate and post-commit rechecks each used a fresh test cluster. Before
and after each, 30 migrations and index `0029` were verified, with zero
disposable databases left. Both clusters stopped. The tracked release report
was restored. The linked issue captures retain the runner's UTC timestamps,
commands, exits and skips, with trailing horizontal whitespace removed.

[before]: ../../reports/gh-275-recheck/f85847a/GH-275-REVIEW.md
[initial-paths]: ../../reports/gh-275-recheck/97993f8/initial/GH-275-REVIEW.md#command-1
[initial]: ../../reports/gh-275-recheck/97993f8/initial/GH-275-REVIEW.md#command-2
[strict]: ../../reports/gh-275-recheck/97993f8/strict/GH-275-REVIEW.md#command-2
[strict-web]: ../../reports/gh-275-recheck/97993f8/strict/GH-275-REVIEW.md#command-3
[red]: ../../reports/gh-275-recheck/97993f8/regressions/GH-275-REVIEW.md#command-2
[tree]: ../../reports/gh-275-recheck/c408cfc/GH-275-VERIFICATION.md#command-1
[gate]: ../../reports/gh-275-recheck/c408cfc/GH-275-VERIFICATION.md#command-2
[identity]: ../../reports/gh-275-recheck/c408cfc/GH-275-LOCAL-EVIDENCE.md#command-1
[precheck]: ../../reports/gh-275-recheck/c408cfc/GH-275-LOCAL-EVIDENCE.md#command-2
[types]: ../../reports/gh-275-recheck/c408cfc/GH-275-LOCAL-EVIDENCE.md#command-3
[unit]: ../../reports/gh-275-recheck/c408cfc/GH-275-LOCAL-EVIDENCE.md#command-4
[cases]: ../../reports/gh-275-recheck/c408cfc/GH-275-LOCAL-EVIDENCE.md#command-5
[contracts]: ../../reports/gh-275-recheck/c408cfc/GH-275-LOCAL-EVIDENCE.md#command-6
[browser]: ../../reports/gh-275-recheck/c408cfc/GH-275-LOCAL-EVIDENCE.md#command-7
[journeys]: ../../reports/gh-275-recheck/c408cfc/GH-275-LOCAL-EVIDENCE.md#command-8
[atelier]: ../../reports/gh-275-recheck/c408cfc/GH-275-LOCAL-EVIDENCE.md#command-9
[editorial]: ../../reports/gh-275-recheck/c408cfc/GH-275-LOCAL-EVIDENCE.md#command-10
[copy]: ../../reports/gh-275-recheck/c408cfc/GH-275-LOCAL-EVIDENCE.md#command-11
[profiles]: ../../reports/gh-275-recheck/c408cfc/GH-275-LOCAL-EVIDENCE.md#command-12
[blobs]: ../../reports/gh-275-recheck/c408cfc/GH-275-LOCAL-EVIDENCE.md#command-13
[monitor]: ../../reports/gh-275-recheck/c408cfc/GH-275-LOCAL-EVIDENCE.md#command-14
[history]: ../../reports/gh-275-recheck/c408cfc/GH-275-LOCAL-EVIDENCE.md#command-15
[reverse]: ../../reports/gh-275-recheck/c408cfc/GH-275-LOCAL-EVIDENCE.md#command-16
[after]: ../../reports/gh-275-recheck/c408cfc/GH-275-REVIEW.md
[service]: ../../reports/gh-275-recheck/c408cfc/GH-275-REVIEW.md#command-2
[totals]: ../../reports/gh-275-recheck/c408cfc/GH-275-REVIEW.md#command-3
[api]: ../../reports/gh-275-recheck/c408cfc/GH-275-REVIEW.md#command-4
[races]: ../../reports/gh-275-recheck/c408cfc/GH-275-REVIEW.md#command-5
[drawer]: ../../reports/gh-275-recheck/c408cfc/GH-275-REVIEW.md#command-6
