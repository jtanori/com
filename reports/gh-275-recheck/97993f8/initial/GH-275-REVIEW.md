# command: git rev-parse HEAD HEAD^{tree} HEAD^ origin/main && git status --short && while read f;do git hash-object -- "$f"; done < "$TEST_PATHS" && set -o pipefail; node_modules/.bin/vitest run tests/unit/store-policy.test.ts tests/integration/checkout-{attempts,consumption,shipping}.test.ts --reporter=verbose > "$RED/tests.private" 2>&1; code=$?; grep -E "^( FAIL |   × | × | *Test Files | *Tests  |AssertionError: expected [0-9, ]+|AssertionError: expected \[ [0-9, ]+| ✓ tests/integration/checkout-(consumption|shipping))" "$RED/tests.private" | cut -c1-196; exit $code && node_modules/.bin/playwright test tests/e2e/checkout-{confirmation,retry}.spec.ts tests/e2e/storefront-facts.spec.ts --retries=0 > "$RED/browser.private" 2>&1; code=$?; grep -E "^  [✘✓]|^  [0-9]+\\) |^ *[0-9]+ (passed|failed|flaky|skipped)|^ *Locator:.*cart-drawer|^ *Error:.*to(ContainText|HaveCount|HaveText|BeVisible)" "$RED/browser.private" | cut -c1-190; exit $code
# revision: 97993f8 (+10 dirty)
# runner: sandbox
# date: 2026-12-13T21:33:05.226Z
# exit: 1

# GH-275 — REVIEW

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD HEAD^{tree} HEAD^ origin/main && git status --short && while read f;do git hash-object -- "$f"; done < "$TEST_PATHS"`
- **date**: 2026-12-13T21:33:05.226Z
- **exit**: 0

```text
97993f8b1c67d49b4fda8207cfe7686c06f98244
1ee4c9ffeca2deb8da207c307ab337c4d1422f0c
f85847ae58c71ad720f916fc21bfe87263713dd8
bf97400ae18b5b643d25401e21bbc66c3013cc39
 M tests/e2e/checkout-retry.spec.ts
 M tests/e2e/storefront-facts.spec.ts
 M tests/helpers/checkout-attempt.ts
 M tests/helpers/legal-app.ts
 M tests/integration/checkout-attempts.test.ts
 M tests/unit/store-policy.test.ts
?? docs/planning/issues/GH-275-shared-storefront.md
?? tests/e2e/checkout-confirmation.spec.ts
?? tests/integration/checkout-consumption.test.ts
?? tests/integration/checkout-shipping.test.ts
67f8edfed5204a63cf609eb11e56571d22c40447
544eaba60903e89467134bc7bc6418869d8db180
cc6c39671f998477e3f57ce2b849e5d3f8d99abf
0ef776d125aeae383ffb55875d4f6dc5f1c7bde2
26fa06b7c751e8ade79bc0bd67ea694549e77f5c
16ab33a1ca87afece1900b014bcac8e5d32d65b8
776b181e4b52fde9bb4796986ca59e826cade775
32955289109c1f6c3b2cb4876301070235926277
1edcdb74b466bda4fe838b87b97f07a975e298ae
```

### Command 2

- **command**: `set -o pipefail; node_modules/.bin/vitest run tests/unit/store-policy.test.ts tests/integration/checkout-{attempts,consumption,shipping}.test.ts --reporter=verbose > "$RED/tests.private" 2>&1; code=$?; grep -E "^( FAIL |   × | × | *Test Files | *Tests  |AssertionError: expected [0-9, ]+|AssertionError: expected \[ [0-9, ]+| ✓ tests/integration/checkout-(consumption|shipping))" "$RED/tests.private" | cut -c1-196; exit $code`
- **date**: 2026-12-13T21:33:19.755Z
- **exit**: 1

```text
 × tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > consumes one unit once after increase, preserving new selections and SKUs 162ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > consumes one unit once after replace, preserving new selections and SKUs 234ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > leaves original and later units on ambiguous result 104ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > leaves original and later units on declined result 107ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > keeps later additions on a fresh submit without credentials 99ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > keeps later additions on a pending submit without credentials 121ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > retains a newly linked booking while paying for goods 115ms
 × tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > consumes one unit once after increase, preserving new selections and SKUs 170ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > consumes one unit once after replace, preserving new selections and SKUs 235ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > leaves original and later units on ambiguous result 108ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > leaves original and later units on declined result 106ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > keeps later additions on a fresh submit without credentials 90ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > keeps later additions on a pending submit without credentials 113ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > retains a newly linked booking while paying for goods 110ms
 × tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > consumes one unit once after increase, preserving new selections and SKUs 138ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > consumes one unit once after replace, preserving new selections and SKUs 209ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > leaves original and later units on ambiguous result 101ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > leaves original and later units on declined result 104ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > keeps later additions on a fresh submit without credentials 87ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > keeps later additions on a pending submit without credentials 113ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > retains a newly linked booking while paying for goods 105ms
 × tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > consumes one unit once after increase, preserving new selections and SKUs 139ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > consumes one unit once after replace, preserving new selections and SKUs 207ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > leaves original and later units on ambiguous result 104ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > leaves original and later units on declined result 106ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > keeps later additions on a fresh submit without credentials 83ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > keeps later additions on a pending submit without credentials 112ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > retains a newly linked booking while paying for goods 104ms
 ✓ tests/integration/checkout-consumption.test.ts > scopes cleanup to the original cart, even when given another owner's line ID 38ms
 ✓ tests/integration/checkout-consumption.test.ts > A8: a deferred SQL failure after immediate cart deletion rolls back the entire purchase 39ms
 × tests/unit/store-policy.test.ts > currency-specific store shipping policy > does not advertise a minimum when the configured charge is always zero: {"standardInCents":0,"freeThresholdInCents":
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13456 subtotal, 13457 threshold, 875 fee → 875 shipping, 16484 total 99ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13457 subtotal, 13457 threshold, 875 fee → 0 shipping, 15610 total 68ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13458 subtotal, 13457 threshold, 875 fee → 0 shipping, 15611 total 66ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13456 subtotal, 13457 threshold, 0 fee → 0 shipping, 15609 total 63ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13456 subtotal, 0 threshold, 875 fee → 0 shipping, 15609 total 65ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13456 subtotal, 13457 threshold, 875 fee → 875 shipping, 16484 total 85ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13457 subtotal, 13457 threshold, 875 fee → 0 shipping, 15610 total 95ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13458 subtotal, 13457 threshold, 875 fee → 0 shipping, 15611 total 75ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13456 subtotal, 13457 threshold, 0 fee → 0 shipping, 15609 total 73ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13456 subtotal, 0 threshold, 875 fee → 0 shipping, 15609 total 71ms
 FAIL  tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > consumes one unit once after increase, preserving new selections and SKUs
 FAIL  tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > consumes one unit once after increase, preserving new selections and SKUs
 FAIL  tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > consumes one unit once after increase, preserving new selections and SKUs
 FAIL  tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > consumes one unit once after increase, preserving new selections and SKUs
AssertionError: expected [ 2, 1, 1 ] to deeply equal [ 1, 1, 1 ]
 FAIL  tests/unit/store-policy.test.ts > currency-specific store shipping policy > does not advertise a minimum when the configured charge is always zero: {"standardInCents":0,"freeThresholdInCent
 Test Files  2 failed | 2 passed (4)
      Tests  5 failed | 106 passed (111)
```

### Command 3

- **command**: `node_modules/.bin/playwright test tests/e2e/checkout-{confirmation,retry}.spec.ts tests/e2e/storefront-facts.spec.ts --retries=0 > "$RED/browser.private" 2>&1; code=$?; grep -E "^  [✘✓]|^  [0-9]+\\) |^ *[0-9]+ (passed|failed|flaky|skipped)|^ *Locator:.*cart-drawer|^ *Error:.*to(ContainText|HaveCount|HaveText|BeVisible)" "$RED/browser.private" | cut -c1-190; exit $code`
- **date**: 2026-12-13T21:35:41.986Z
- **exit**: 1

```text
  ✓   1 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › en: guest confirmation refreshes the later basket; a URL alone never grants access (4.6s)
  ✓   2 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › en: account confirmation refreshes the later basket; a URL alone never grants access (3.3s)
  ✓   3 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › es-MX: guest confirmation refreshes the later basket; a URL alone never grants access (3.8s)
  ✓   4 [chromium] › tests/e2e/checkout-confirmation.spec.ts:28:5 › es-MX: account confirmation refreshes the later basket; a URL alone never grants access (3.3s)
  ✘   5 [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › en: announce an unknown session result, then recover the same order (7.1s)
  ✘   6 [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › es-MX: announce an unknown session result, then recover the same order (7.3s)
  ✓   7 [chromium] › tests/e2e/storefront-facts.spec.ts:93:7 › Storefront facts: disabled › en: shoppers and crawlers see the same facts (2.4s)
  ✓   8 [chromium] › tests/e2e/storefront-facts.spec.ts:93:7 › Storefront facts: disabled › es-MX: shoppers and crawlers see the same facts (1.8s)
  ✓   9 [chromium] › tests/e2e/storefront-facts.spec.ts:93:7 › Storefront facts: reviewed › en: shoppers and crawlers see the same facts (3.4s)
  ✓  10 [chromium] › tests/e2e/storefront-facts.spec.ts:216:7 › Storefront facts: reviewed › en: USD shipping, drawer progress and checkout capability (2.8s)
  ✘  11 [chromium] › tests/e2e/storefront-facts.spec.ts:288:7 › Storefront facts: reviewed › en: USD a zero fee makes standard shipping free without a minimum (5.7s)
  ✓  12 [chromium] › tests/e2e/storefront-facts.spec.ts:93:7 › Storefront facts: reviewed › es-MX: shoppers and crawlers see the same facts (3.3s)
  ✓  13 [chromium] › tests/e2e/storefront-facts.spec.ts:216:7 › Storefront facts: reviewed › es-MX: USD shipping, drawer progress and checkout capability (2.9s)
  ✘  14 [chromium] › tests/e2e/storefront-facts.spec.ts:288:7 › Storefront facts: reviewed › es-MX: USD a zero fee makes standard shipping free without a minimum (5.7s)
  ✓  15 [chromium] › tests/e2e/storefront-facts.spec.ts:93:7 › Storefront facts: unknown › en: shoppers and crawlers see the same facts (2.4s)
  ✓  16 [chromium] › tests/e2e/storefront-facts.spec.ts:93:7 › Storefront facts: unknown › es-MX: shoppers and crawlers see the same facts (1.9s)
  ✓  17 [chromium] › tests/e2e/storefront-facts.spec.ts:93:7 › Storefront facts: Conekta MXN › en: shoppers and crawlers see the same facts (3.5s)
  ✓  18 [chromium] › tests/e2e/storefront-facts.spec.ts:216:7 › Storefront facts: Conekta MXN › en: MXN shipping, drawer progress and checkout capability (3.0s)
  ✘  19 [chromium] › tests/e2e/storefront-facts.spec.ts:288:7 › Storefront facts: Conekta MXN › en: MXN a zero fee makes standard shipping free without a minimum (5.7s)
  ✓  20 [chromium] › tests/e2e/storefront-facts.spec.ts:93:7 › Storefront facts: Conekta MXN › es-MX: shoppers and crawlers see the same facts (3.4s)
  ✓  21 [chromium] › tests/e2e/storefront-facts.spec.ts:216:7 › Storefront facts: Conekta MXN › es-MX: MXN shipping, drawer progress and checkout capability (3.1s)
  ✘  22 [chromium] › tests/e2e/storefront-facts.spec.ts:288:7 › Storefront facts: Conekta MXN › es-MX: MXN a zero fee makes standard shipping free without a minimum (5.6s)
  ✓  23 [chromium] › tests/e2e/storefront-facts.spec.ts:93:7 › Storefront facts: Conekta USD unsupported › en: shoppers and crawlers see the same facts (3.5s)
  ✓  24 [chromium] › tests/e2e/storefront-facts.spec.ts:216:7 › Storefront facts: Conekta USD unsupported › en: USD shipping, drawer progress and checkout capability (3.0s)
  ✘  25 [chromium] › tests/e2e/storefront-facts.spec.ts:288:7 › Storefront facts: Conekta USD unsupported › en: USD a zero fee makes standard shipping free without a minimum (5.7s)
  ✓  26 [chromium] › tests/e2e/storefront-facts.spec.ts:93:7 › Storefront facts: Conekta USD unsupported › es-MX: shoppers and crawlers see the same facts (3.6s)
  ✓  27 [chromium] › tests/e2e/storefront-facts.spec.ts:216:7 › Storefront facts: Conekta USD unsupported › es-MX: USD shipping, drawer progress and checkout capability (3.1s)
  ✘  28 [chromium] › tests/e2e/storefront-facts.spec.ts:288:7 › Storefront facts: Conekta USD unsupported › es-MX: USD a zero fee makes standard shipping free without a minimum (5.7s
  1) [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › en: announce an unknown session result, then recover the same order
    Error: expect(locator).not.toContainText(expected) failed
    Locator: getByTestId('cart-drawer')
  2) [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › es-MX: announce an unknown session result, then recover the same order
    Error: expect(locator).not.toContainText(expected) failed
    Locator: getByTestId('cart-drawer')
  3) [chromium] › tests/e2e/storefront-facts.spec.ts:288:7 › Storefront facts: reviewed › en: USD a zero fee makes standard shipping free without a minimum
    Error: expect(locator).toContainText(expected) failed
    Locator: getByTestId('cart-drawer')
  4) [chromium] › tests/e2e/storefront-facts.spec.ts:288:7 › Storefront facts: reviewed › es-MX: USD a zero fee makes standard shipping free without a minimum
    Error: expect(locator).toContainText(expected) failed
    Locator: getByTestId('cart-drawer')
  5) [chromium] › tests/e2e/storefront-facts.spec.ts:288:7 › Storefront facts: Conekta MXN › en: MXN a zero fee makes standard shipping free without a minimum
    Error: expect(locator).toContainText(expected) failed
    Locator: getByTestId('cart-drawer')
  6) [chromium] › tests/e2e/storefront-facts.spec.ts:288:7 › Storefront facts: Conekta MXN › es-MX: MXN a zero fee makes standard shipping free without a minimum
    Error: expect(locator).toContainText(expected) failed
    Locator: getByTestId('cart-drawer')
  7) [chromium] › tests/e2e/storefront-facts.spec.ts:288:7 › Storefront facts: Conekta USD unsupported › en: USD a zero fee makes standard shipping free without a minimum
    Error: expect(locator).toContainText(expected) failed
    Locator: getByTestId('cart-drawer')
  8) [chromium] › tests/e2e/storefront-facts.spec.ts:288:7 › Storefront facts: Conekta USD unsupported › es-MX: USD a zero fee makes standard shipping free without a minimum
    Error: expect(locator).toContainText(expected) failed
    Locator: getByTestId('cart-drawer')
  8 failed
  20 passed (2.4m)
```
