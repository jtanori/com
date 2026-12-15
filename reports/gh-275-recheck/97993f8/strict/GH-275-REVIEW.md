# command: git rev-parse HEAD HEAD^{tree} HEAD^ origin/main && git status --short && while read f;do git hash-object -- "$f"; done < "$TEST_PATHS" && set -o pipefail; node_modules/.bin/vitest run tests/unit/store-policy.test.ts tests/integration/storefront-facts.test.tsx tests/integration/checkout-{attempts,consumption,shipping}.test.ts --reporter=verbose > "$RED/tests.private" 2>&1; code=$?; grep -E "^( FAIL |   × | × | *Test Files | *Tests  |AssertionError: expected [0-9, ]+|AssertionError: expected \[ [0-9, ]+| ✓ tests/integration/checkout-(consumption|shipping))" "$RED/tests.private" | cut -c1-196; exit $code && node_modules/.bin/playwright test tests/e2e/checkout-{confirmation,retry}.spec.ts tests/e2e/{storefront-facts,catalog-promotions}.spec.ts --retries=0 > "$RED/browser.private" 2>&1; code=$?; grep -E "^  [✘✓]|^  [0-9]+\\) |^ *[0-9]+ (passed|failed|flaky|skipped)|^ *Expected substring:|^ *Received string: .*([Cc]art|[Ee]nvío).*([Ss]hipping|gratis)|^ *Locator:.*cart-drawer|^ *Error:.*to(ContainText|HaveCount|HaveText|BeVisible)" "$RED/browser.private" | cut -c1-190; exit $code
# revision: 97993f8 (+13 dirty)
# runner: sandbox
# date: 2026-12-13T21:36:17.410Z
# exit: 1

# GH-275 — REVIEW

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD HEAD^{tree} HEAD^ origin/main && git status --short && while read f;do git hash-object -- "$f"; done < "$TEST_PATHS"`
- **date**: 2026-12-13T21:36:17.410Z
- **exit**: 0

```text
97993f8b1c67d49b4fda8207cfe7686c06f98244
1ee4c9ffeca2deb8da207c307ab337c4d1422f0c
f85847ae58c71ad720f916fc21bfe87263713dd8
bf97400ae18b5b643d25401e21bbc66c3013cc39
 M tests/e2e/catalog-promotions.spec.ts
 M tests/e2e/checkout-retry.spec.ts
 M tests/e2e/storefront-facts.spec.ts
 M tests/helpers/checkout-attempt.ts
 M tests/helpers/disposable-database.ts
 M tests/helpers/legal-app.ts
 M tests/integration/checkout-attempts.test.ts
 M tests/integration/storefront-facts.test.tsx
 M tests/unit/store-policy.test.ts
?? docs/planning/issues/GH-275-shared-storefront.md
?? tests/e2e/checkout-confirmation.spec.ts
?? tests/integration/checkout-consumption.test.ts
?? tests/integration/checkout-shipping.test.ts
3442ec98b89b18c50323fb83a27863a3e34e1dc0
67f8edfed5204a63cf609eb11e56571d22c40447
544eaba60903e89467134bc7bc6418869d8db180
af22d346713610d7d9640a69d98748180cdc6767
0ef776d125aeae383ffb55875d4f6dc5f1c7bde2
32ca864b71812e55db323ab5b724031f580572e3
847a00a70583418962c999875f6dc7d9ff4b6fd4
16ab33a1ca87afece1900b014bcac8e5d32d65b8
a7d55bc9acf3ca8a076c016835f73249b41015d4
32955289109c1f6c3b2cb4876301070235926277
6b4fc453a6a1b8f5c2bac02118f2af178b42c0e6
1edcdb74b466bda4fe838b87b97f07a975e298ae
```

### Command 2

- **command**: `set -o pipefail; node_modules/.bin/vitest run tests/unit/store-policy.test.ts tests/integration/storefront-facts.test.tsx tests/integration/checkout-{attempts,consumption,shipping}.test.ts --reporter=verbose > "$RED/tests.private" 2>&1; code=$?; grep -E "^( FAIL |   × | × | *Test Files | *Tests  |AssertionError: expected [0-9, ]+|AssertionError: expected \[ [0-9, ]+| ✓ tests/integration/checkout-(consumption|shipping))" "$RED/tests.private" | cut -c1-196; exit $code`
- **date**: 2026-12-13T21:36:33.614Z
- **exit**: 1

```text
 × tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > consumes one unit once after increase, preserving new selections and SKUs 262ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > consumes one unit once after replace, preserving new selections and SKUs 282ms
 × tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > consumes once on same-key recovery after an ambiguous first reply 158ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > leaves original and later units on ambiguous result 117ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > leaves original and later units on declined result 118ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > keeps later additions on a fresh submit without credentials 106ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > keeps later additions on a pending submit without credentials 135ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > retains a newly linked booking while paying for goods 122ms
 × tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > consumes one unit once after increase, preserving new selections and SKUs 198ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > consumes one unit once after replace, preserving new selections and SKUs 259ms
 × tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > consumes once on same-key recovery after an ambiguous first reply 139ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > leaves original and later units on ambiguous result 117ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > leaves original and later units on declined result 114ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > keeps later additions on a fresh submit without credentials 89ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > keeps later additions on a pending submit without credentials 115ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > retains a newly linked booking while paying for goods 110ms
 × tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > consumes one unit once after increase, preserving new selections and SKUs 142ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > consumes one unit once after replace, preserving new selections and SKUs 241ms
 × tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > consumes once on same-key recovery after an ambiguous first reply 152ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > leaves original and later units on ambiguous result 112ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > leaves original and later units on declined result 108ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > keeps later additions on a fresh submit without credentials 90ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > keeps later additions on a pending submit without credentials 128ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > retains a newly linked booking while paying for goods 114ms
 × tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > consumes one unit once after increase, preserving new selections and SKUs 171ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > consumes one unit once after replace, preserving new selections and SKUs 234ms
 × tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > consumes once on same-key recovery after an ambiguous first reply 124ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > leaves original and later units on ambiguous result 106ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > leaves original and later units on declined result 109ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > keeps later additions on a fresh submit without credentials 110ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > keeps later additions on a pending submit without credentials 123ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > retains a newly linked booking while paying for goods 109ms
 × tests/integration/checkout-consumption.test.ts > consumes at most the remaining units when the buyer reduces a purchased line 88ms
 ✓ tests/integration/checkout-consumption.test.ts > scopes cleanup to the original cart, even when given another owner's line ID 36ms
 ✓ tests/integration/checkout-consumption.test.ts > A8: a deferred SQL failure after immediate cart deletion rolls back the entire purchase 38ms
 × tests/unit/store-policy.test.ts > currency-specific store shipping policy > does not advertise a minimum when the configured charge is always zero: {"standardInCents":0,"freeThresholdInCents":
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13456 subtotal, 13457 threshold, 875 fee → 875 shipping, 16484 total 81ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13457 subtotal, 13457 threshold, 875 fee → 0 shipping, 15610 total 62ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13458 subtotal, 13457 threshold, 875 fee → 0 shipping, 15611 total 61ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13456 subtotal, 13457 threshold, 0 fee → 0 shipping, 15609 total 62ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13456 subtotal, 0 threshold, 875 fee → 0 shipping, 15609 total 63ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13456 subtotal, 13457 threshold, 875 fee → 875 shipping, 16484 total 63ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13457 subtotal, 13457 threshold, 875 fee → 0 shipping, 15610 total 65ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13458 subtotal, 13457 threshold, 875 fee → 0 shipping, 15611 total 65ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13456 subtotal, 13457 threshold, 0 fee → 0 shipping, 15609 total 65ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13456 subtotal, 0 threshold, 875 fee → 0 shipping, 15609 total 62ms
 × tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe= Conekta= → null 81ms
 × tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=   Conekta=	 → null 0ms
 × tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=local-only Conekta= → Stripe 0ms
 × tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe= Conekta=local-only → Conekta 0ms
 × tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=local-only Conekta=local-only → Stripe 0ms
 FAIL  tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > consumes one unit once after increase, preserving new selections and SKUs
 FAIL  tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > consumes one unit once after increase, preserving new selections and SKUs
 FAIL  tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > consumes one unit once after increase, preserving new selections and SKUs
AssertionError: expected [ 2, 1, 1 ] to deeply equal [ 1, 1, 1 ]
 FAIL  tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > consumes once on same-key recovery after an ambiguous first reply
 FAIL  tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > consumes once on same-key recovery after an ambiguous first reply
 FAIL  tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > consumes once on same-key recovery after an ambiguous first reply
 FAIL  tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > consumes once on same-key recovery after an ambiguous first reply
 FAIL  tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > consumes one unit once after increase, preserving new selections and SKUs
AssertionError: expected [ 1, 2, 1 ] to deeply equal [ 1, 1, 1 ]
 FAIL  tests/integration/checkout-consumption.test.ts > consumes at most the remaining units when the buyer reduces a purchased line
 FAIL  tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe= Conekta= → null
 FAIL  tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=   Conekta=	 → null
 FAIL  tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=local-only Conekta= → Stripe
 FAIL  tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe= Conekta=local-only → Conekta
 FAIL  tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=local-only Conekta=local-only → Stripe
 FAIL  tests/unit/store-policy.test.ts > currency-specific store shipping policy > does not advertise a minimum when the configured charge is always zero: {"standardInCents":0,"freeThresholdInCent
 Test Files  3 failed | 2 passed (5)
      Tests  15 failed | 108 passed (123)
```

### Command 3

- **command**: `node_modules/.bin/playwright test tests/e2e/checkout-{confirmation,retry}.spec.ts tests/e2e/{storefront-facts,catalog-promotions}.spec.ts --retries=0 > "$RED/browser.private" 2>&1; code=$?; grep -E "^  [✘✓]|^  [0-9]+\\) |^ *[0-9]+ (passed|failed|flaky|skipped)|^ *Expected substring:|^ *Received string: .*([Cc]art|[Ee]nvío).*([Ss]hipping|gratis)|^ *Locator:.*cart-drawer|^ *Error:.*to(ContainText|HaveCount|HaveText|BeVisible)" "$RED/browser.private" | cut -c1-190; exit $code`
- **date**: 2026-12-13T21:39:52.224Z
- **exit**: 1

```text
  ✓   1 [chromium] › tests/e2e/catalog-promotions.spec.ts:78:3 › en: empty and all-blank catalogs keep the catalog link without false promotions (2.1s)
  ✓   2 [chromium] › tests/e2e/catalog-promotions.spec.ts:127:3 › en: follow books-only and matching category links through deactivation and deletion (6.5s)
  ✓   3 [chromium] › tests/e2e/catalog-promotions.spec.ts:201:3 › en: home and footer reach a named result past a page of legacy blanks (1.5s)
  ✓   4 [chromium] › tests/e2e/catalog-promotions.spec.ts:246:3 › en: #275 display variant, real stock and display-only fallback (4.7s)
  ✓   5 [chromium] › tests/e2e/catalog-promotions.spec.ts:78:3 › es-MX: empty and all-blank catalogs keep the catalog link without false promotions (1.5s)
  ✓   6 [chromium] › tests/e2e/catalog-promotions.spec.ts:127:3 › es-MX: follow books-only and matching category links through deactivation and deletion (6.7s)
  ✓   7 [chromium] › tests/e2e/catalog-promotions.spec.ts:201:3 › es-MX: home and footer reach a named result past a page of legacy blanks (1.6s)
  ✓   8 [chromium] › tests/e2e/catalog-promotions.spec.ts:246:3 › es-MX: #275 display variant, real stock and display-only fallback (4.6s)
  ✓   9 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › en: guest confirmation refreshes the later basket; a URL alone never grants access (5.2s)
  ✓  10 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › en: account confirmation refreshes the later basket; a URL alone never grants access (3.6s)
  ✓  11 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › es-MX: guest confirmation refreshes the later basket; a URL alone never grants access (4.0s)
  ✓  12 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › es-MX: account confirmation refreshes the later basket; a URL alone never grants access (3.5s)
  ✘  13 [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › en: announce an unknown session result, then recover the same order (7.3s)
  ✘  14 [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › es-MX: announce an unknown session result, then recover the same order (7.7s)
  ✓  15 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: disabled › en: shoppers and crawlers see the same facts (2.5s)
  ✓  16 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: disabled › es-MX: shoppers and crawlers see the same facts (2.1s)
  ✘  17 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: configured demo draft › en: shoppers and crawlers see the same facts (814ms)
  ✘  18 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: configured demo draft › es-MX: shoppers and crawlers see the same facts (799ms)
  ✓  19 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: reviewed › en: shoppers and crawlers see the same facts (3.6s)
  ✓  20 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: reviewed › en: USD shipping, drawer progress and checkout capability (3.0s)
  ✘  21 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: reviewed › en: USD free shipping needs no minimum; missing policy hides all quotes (5.8s)
  ✓  22 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: reviewed › es-MX: shoppers and crawlers see the same facts (3.7s)
  ✓  23 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: reviewed › es-MX: USD shipping, drawer progress and checkout capability (3.1s)
  ✘  24 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: reviewed › es-MX: USD free shipping needs no minimum; missing policy hides all quotes (5.7s)
  ✓  25 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: unknown › en: shoppers and crawlers see the same facts (2.4s)
  ✓  26 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: unknown › es-MX: shoppers and crawlers see the same facts (1.9s)
  ✓  27 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta MXN › en: shoppers and crawlers see the same facts (4.2s)
  ✓  28 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta MXN › en: MXN shipping, drawer progress and checkout capability (2.9s)
  ✘  29 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta MXN › en: MXN free shipping needs no minimum; missing policy hides all quotes (5.7s)
  ✓  30 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta MXN › es-MX: shoppers and crawlers see the same facts (5.6s)
  ✓  31 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta MXN › es-MX: MXN shipping, drawer progress and checkout capability (5.4s)
  ✘  32 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta MXN › es-MX: MXN free shipping needs no minimum; missing policy hides all quotes (6.1s)
  ✓  33 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta USD unsupported › en: shoppers and crawlers see the same facts (5.3s)
  ✓  34 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta USD unsupported › en: USD shipping, drawer progress and checkout capability (5.3s)
  ✘  35 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta USD unsupported › en: USD free shipping needs no minimum; missing policy hides all quotes (5
  ✓  36 [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: Conekta USD unsupported › es-MX: shoppers and crawlers see the same facts (4.0s)
  ✓  37 [chromium] › tests/e2e/storefront-facts.spec.ts:226:7 › Storefront facts: Conekta USD unsupported › es-MX: USD shipping, drawer progress and checkout capability (3.5s)
  ✘  38 [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta USD unsupported › es-MX: USD free shipping needs no minimum; missing policy hides all quotes
  1) [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › en: announce an unknown session result, then recover the same order
    Error: expect(locator).not.toContainText(expected) failed
    Locator: getByTestId('cart-drawer')
    Expected substring: not "You unlocked Free Shipping!"
    Received string: "Shopping CartFree Shipping ThresholdYou unlocked Free Shipping!PPayment retry fixture$10.00Standard−1+RemoveSubtotal$10.00Shipping and taxes calculated at checkout.Vi
  2) [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › es-MX: announce an unknown session result, then recover the same order
    Error: expect(locator).not.toContainText(expected) failed
    Locator: getByTestId('cart-drawer')
    Expected substring: not "¡Desbloqueaste Envío Gratis!"
  3) [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: configured demo draft › en: shoppers and crawlers see the same facts
  4) [chromium] › tests/e2e/storefront-facts.spec.ts:94:7 › Storefront facts: configured demo draft › es-MX: shoppers and crawlers see the same facts
    Received string:      "Envío estándar gratis en compras con un subtotal de USD 100.00 o más (USD).
  5) [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: reviewed › en: USD free shipping needs no minimum; missing policy hides all quotes
    Error: expect(locator).toContainText(expected) failed
    Locator: getByTestId('cart-drawer')
    Expected substring: "Free standard shipping."
    Received string:    "Shopping CartFree Shipping Threshold$0.01 away from free shippingFFixture physical$99.99Book−1+RemoveSubtotal$99.99Shipping and taxes calculated at checkout.View F
  6) [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: reviewed › es-MX: USD free shipping needs no minimum; missing policy hides all quotes
    Error: expect(locator).toContainText(expected) failed
    Locator: getByTestId('cart-drawer')
    Expected substring: "Envío estándar gratis."
    Received string:    "Carrito de ComprasMeta de Envío GratisUSD 0.01 para envío gratisFFixture physicalUSD 99.99Book−1+EliminarSubtotalUSD 99.99Envío e impuestos calculados al fin
  7) [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta MXN › en: MXN free shipping needs no minimum; missing policy hides all quotes
    Error: expect(locator).toContainText(expected) failed
    Locator: getByTestId('cart-drawer')
    Expected substring: "Free standard shipping."
    Received string:    "Shopping CartFree Shipping ThresholdMX$0.01 away from free shippingFFixture physicalMX$134.56Book−1+RemoveSubtotalMX$134.56Shipping and taxes calculated at checkou
  8) [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta MXN › es-MX: MXN free shipping needs no minimum; missing policy hides all quotes
    Error: expect(locator).toContainText(expected) failed
    Locator: getByTestId('cart-drawer')
    Expected substring: "Envío estándar gratis."
    Received string:    "Carrito de ComprasMeta de Envío Gratis$0.01 para envío gratisFFixture physical$134.56Book−1+EliminarSubtotal$134.56Envío e impuestos calculados al finalizar la
  9) [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta USD unsupported › en: USD free shipping needs no minimum; missing policy hides all quotes
    Error: expect(locator).toContainText(expected) failed
    Locator: getByTestId('cart-drawer')
    Expected substring: "Free standard shipping."
    Received string:    "Shopping CartFree Shipping Threshold$0.01 away from free shippingFFixture physical$99.99Book−1+RemoveSubtotal$99.99Shipping and taxes calculated at checkout.View F
  10) [chromium] › tests/e2e/storefront-facts.spec.ts:303:7 › Storefront facts: Conekta USD unsupported › es-MX: USD free shipping needs no minimum; missing policy hides all quotes
    Error: expect(locator).toContainText(expected) failed
    Locator: getByTestId('cart-drawer')
    Expected substring: "Envío estándar gratis."
    Received string:    "Carrito de ComprasMeta de Envío GratisUSD 0.01 para envío gratisFFixture physicalUSD 99.99Book−1+EliminarSubtotalUSD 99.99Envío e impuestos calculados al fin
  10 failed
  28 passed (3.3m)
```
