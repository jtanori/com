# command: git rev-parse HEAD HEAD^{tree} HEAD^ origin/main && git status --short && while read f;do git hash-object -- "$f"; done < "$TEST_PATHS" && set -o pipefail; node_modules/.bin/vitest run tests/unit/store-policy.test.ts tests/integration/storefront-facts.test.tsx tests/integration/checkout-{attempts,consumption,shipping}.test.ts --reporter=verbose > "$RED/tests.private" 2>&1; code=$?; grep -E "^( FAIL |   × | × | *Test Files | *Tests  |ReferenceError:|AssertionError: expected \[ [0-9, ]+| ✓ tests/integration/(checkout-(consumption|shipping)|storefront-facts))" "$RED/tests.private" | cut -c1-196; exit $code
# revision: 97993f8 (+13 dirty)
# runner: sandbox
# date: 2026-12-13T21:40:06.586Z
# exit: 1

# GH-275 — REVIEW

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD HEAD^{tree} HEAD^ origin/main && git status --short && while read f;do git hash-object -- "$f"; done < "$TEST_PATHS"`
- **date**: 2026-12-13T21:40:06.586Z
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
338076230db7d065869ff87228ad5ec340195adc
1edcdb74b466bda4fe838b87b97f07a975e298ae
```

### Command 2

- **command**: `set -o pipefail; node_modules/.bin/vitest run tests/unit/store-policy.test.ts tests/integration/storefront-facts.test.tsx tests/integration/checkout-{attempts,consumption,shipping}.test.ts --reporter=verbose > "$RED/tests.private" 2>&1; code=$?; grep -E "^( FAIL |   × | × | *Test Files | *Tests  |ReferenceError:|AssertionError: expected \[ [0-9, ]+| ✓ tests/integration/(checkout-(consumption|shipping)|storefront-facts))" "$RED/tests.private" | cut -c1-196; exit $code`
- **date**: 2026-12-13T21:40:23.144Z
- **exit**: 1

```text
 × tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > consumes one unit once after increase, preserving new selections and SKUs 215ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > consumes one unit once after replace, preserving new selections and SKUs 280ms
 × tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > consumes once on same-key recovery after an ambiguous first reply 152ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > leaves original and later units on ambiguous result 109ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > leaves original and later units on declined result 112ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > keeps later additions on a fresh submit without credentials 101ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > keeps later additions on a pending submit without credentials 125ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN web > retains a newly linked booking while paying for goods 122ms
 × tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > consumes one unit once after increase, preserving new selections and SKUs 166ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > consumes one unit once after replace, preserving new selections and SKUs 245ms
 × tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > consumes once on same-key recovery after an ambiguous first reply 145ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > leaves original and later units on ambiguous result 112ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > leaves original and later units on declined result 109ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > keeps later additions on a fresh submit without credentials 94ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > keeps later additions on a pending submit without credentials 120ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 stripe MXN api > retains a newly linked booking while paying for goods 113ms
 × tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > consumes one unit once after increase, preserving new selections and SKUs 142ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > consumes one unit once after replace, preserving new selections and SKUs 220ms
 × tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > consumes once on same-key recovery after an ambiguous first reply 139ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > leaves original and later units on ambiguous result 109ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > leaves original and later units on declined result 111ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > keeps later additions on a fresh submit without credentials 85ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > keeps later additions on a pending submit without credentials 119ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN web > retains a newly linked booking while paying for goods 112ms
 × tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > consumes one unit once after increase, preserving new selections and SKUs 148ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > consumes one unit once after replace, preserving new selections and SKUs 214ms
 × tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > consumes once on same-key recovery after an ambiguous first reply 121ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > leaves original and later units on ambiguous result 104ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > leaves original and later units on declined result 108ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > keeps later additions on a fresh submit without credentials 93ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > keeps later additions on a pending submit without credentials 136ms
 ✓ tests/integration/checkout-consumption.test.ts > R-03 conekta MXN api > retains a newly linked booking while paying for goods 106ms
 × tests/integration/checkout-consumption.test.ts > consumes at most the remaining units when the buyer reduces a purchased line 83ms
 ✓ tests/integration/checkout-consumption.test.ts > scopes cleanup to the original cart, even when given another owner's line ID 38ms
 ✓ tests/integration/checkout-consumption.test.ts > A8: a deferred SQL failure after immediate cart deletion rolls back the entire purchase 40ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe= Conekta= → null 184ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=   Conekta=	 → null 49ms
 × tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=local-only Conekta= → Stripe 5ms
 × tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe= Conekta=local-only → Conekta 4ms
 × tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=local-only Conekta=local-only → Stripe 4ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 en: show only configured, localized public hours 202ms
 ✓ tests/integration/storefront-facts.test.tsx > #275 es-MX: show only configured, localized public hours 20ms
 × tests/unit/store-policy.test.ts > currency-specific store shipping policy > does not advertise a minimum when the configured charge is always zero: {"standardInCents":0,"freeThresholdInCents":
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13456 subtotal, 13457 threshold, 875 fee → 875 shipping, 16484 total 123ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13457 subtotal, 13457 threshold, 875 fee → 0 shipping, 15610 total 66ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13458 subtotal, 13457 threshold, 875 fee → 0 shipping, 15611 total 68ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13456 subtotal, 13457 threshold, 0 fee → 0 shipping, 15609 total 73ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN stripe: 13456 subtotal, 0 threshold, 875 fee → 0 shipping, 15609 total 83ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13456 subtotal, 13457 threshold, 875 fee → 875 shipping, 16484 total 67ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13457 subtotal, 13457 threshold, 875 fee → 0 shipping, 15610 total 66ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13458 subtotal, 13457 threshold, 875 fee → 0 shipping, 15611 total 71ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13456 subtotal, 13457 threshold, 0 fee → 0 shipping, 15609 total 64ms
 ✓ tests/integration/checkout-shipping.test.ts > HIGH-04 MXN conekta: 13456 subtotal, 0 threshold, 875 fee → 0 shipping, 15609 total 78ms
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
 FAIL  tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=local-only Conekta= → Stripe
 FAIL  tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe=local-only Conekta=local-only → Stripe
 FAIL  tests/integration/storefront-facts.test.tsx > #275 default checkout and display agree: Stripe= Conekta=local-only → Conekta
 FAIL  tests/unit/store-policy.test.ts > currency-specific store shipping policy > does not advertise a minimum when the configured charge is always zero: {"standardInCents":0,"freeThresholdInCent
 Test Files  3 failed | 2 passed (5)
      Tests  13 failed | 110 passed (123)
```
