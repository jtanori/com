# command: git rev-parse HEAD HEAD^{tree} HEAD^ HEAD^2 && git status --short && while read f;do git hash-object -- "$f"; done < "$TEST_PATHS" && set -o pipefail; node_modules/.bin/vitest run tests/unit/payments-outbound.test.ts tests/integration/checkout-attempts.test.ts --reporter=verbose > "$RED/tests.private" 2>&1; code=$?; grep -E "^( FAIL |   × | × | *Test Files | *Tests  |TypeError: Cannot read properties of null|AssertionError: internal_error: expected 500| *constraint_name: .orders_idempotency_key_unique)" "$RED/tests.private" | cut -c1-204; exit $code && node_modules/.bin/playwright test tests/e2e/checkout-retry.spec.ts --retries=0 > "$RED/browser.private" 2>&1; code=$?; grep -E "^  ✘|^  [0-9]+\\) |^ *[0-9]+ (passed|failed|flaky|skipped)|^ *Locator:.*payment-error|^ *Error:.*toHaveText" "$RED/browser.private" | cut -c1-190; exit $code
# revision: 4fcffe0 (+7 dirty)
# runner: sandbox
# date: 2026-12-13T21:06:18.092Z
# exit: 1

# GH-275 — REVIEW

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD HEAD^{tree} HEAD^ HEAD^2 && git status --short && while read f;do git hash-object -- "$f"; done < "$TEST_PATHS"`
- **date**: 2026-12-13T21:06:18.092Z
- **exit**: 0

```text
4fcffe0299e9eb24883494016d5c77064e80b346
ed8452bbc6bc81679de23d78125d40359c3faa2b
c2650c295e6ec9ccc811281d2626b8673994c847
bf97400ae18b5b643d25401e21bbc66c3013cc39
 M tests/helpers/capture-checkout.cjs
 M tests/helpers/legal-app.ts
 M tests/unit/payments-outbound.test.ts
?? docs/planning/issues/GH-275-shared-storefront.md
?? tests/e2e/checkout-retry.spec.ts
?? tests/helpers/checkout-attempt.ts
?? tests/integration/checkout-attempts.test.ts
cd451242eee741a3635ed55d6eb4f1407633a72e
e9908e4c02ee805af027b4773d7c0367173ff667
a720063183a8d6710688668787f7f7faabbf71e4
400054819d3f6698209615c48928e6de505101b9
8992434319a3c8d7192489ab0d59c6f76996d00d
99e6b2fc8efb80354844293f45a875611672cd84
```

### Command 2

- **command**: `set -o pipefail; node_modules/.bin/vitest run tests/unit/payments-outbound.test.ts tests/integration/checkout-attempts.test.ts --reporter=verbose > "$RED/tests.private" 2>&1; code=$?; grep -E "^( FAIL |   × | × | *Test Files | *Tests  |TypeError: Cannot read properties of null|AssertionError: internal_error: expected 500| *constraint_name: .orders_idempotency_key_unique)" "$RED/tests.private" | cut -c1-204; exit $code`
- **date**: 2026-12-13T21:06:26.878Z
- **exit**: 1

```text
 × tests/integration/checkout-attempts.test.ts > stripe MXN web > keeps JSON null pending and recovers on the original key 69ms
 × tests/integration/checkout-attempts.test.ts > stripe MXN web > rejects empty after the initial read without placing or reserving 92ms
 × tests/integration/checkout-attempts.test.ts > stripe MXN web > serializes simultaneous fresh submits after two lookup misses 145ms
 × tests/integration/checkout-attempts.test.ts > stripe MXN api > keeps JSON null pending and recovers on the original key 44ms
 × tests/integration/checkout-attempts.test.ts > stripe MXN api > rejects empty after the initial read without placing or reserving 95ms
 × tests/integration/checkout-attempts.test.ts > stripe MXN api > serializes simultaneous fresh submits after two lookup misses 155ms
 × tests/integration/checkout-attempts.test.ts > conekta MXN web > keeps JSON null pending and recovers on the original key 50ms
 × tests/integration/checkout-attempts.test.ts > conekta MXN web > rejects empty after the initial read without placing or reserving 86ms
 × tests/integration/checkout-attempts.test.ts > conekta MXN web > serializes simultaneous fresh submits after two lookup misses 143ms
 × tests/integration/checkout-attempts.test.ts > conekta MXN api > keeps JSON null pending and recovers on the original key 40ms
 × tests/integration/checkout-attempts.test.ts > conekta MXN api > rejects empty after the initial read without placing or reserving 91ms
 × tests/integration/checkout-attempts.test.ts > conekta MXN api > serializes simultaneous fresh submits after two lookup misses 141ms
 × tests/integration/checkout-attempts.test.ts > stripe: the committed order has only one in-flight session request 88ms
 × tests/integration/checkout-attempts.test.ts > conekta: the committed order has only one in-flight session request 89ms
 × tests/integration/checkout-attempts.test.ts > does not issue a receipt or proof for a different guest on the same cart 62ms
 × tests/integration/checkout-attempts.test.ts > will not replay a signed-in order or issue its proof to another buyer on the same web cart 71ms
 × tests/integration/checkout-attempts.test.ts > stripe: signed checkout.session.completed and duplicate delivery win over a late session response 148ms
 × tests/integration/checkout-attempts.test.ts > conekta: signed order.paid and duplicate delivery win over a late session response 107ms
 × tests/integration/checkout-attempts.test.ts > stripe: signed checkout.session.expired and duplicate delivery win over a late session response 88ms
 × tests/integration/checkout-attempts.test.ts > conekta: signed order.expired and duplicate delivery win over a late session response 93ms
 × tests/integration/checkout-attempts.test.ts > reconciles a persisted session after a cart cleanup rollback without a second provider request 53ms
 × tests/unit/payments-outbound.test.ts > Outbound payment session creation > classifies non-object JSON null in a 2xx response as ambiguous for both providers 5ms
 FAIL  tests/integration/checkout-attempts.test.ts > stripe MXN web > keeps JSON null pending and recovers on the original key
TypeError: Cannot read properties of null (reading 'id')
 FAIL  tests/integration/checkout-attempts.test.ts > stripe MXN web > rejects empty after the initial read without placing or reserving
 FAIL  tests/integration/checkout-attempts.test.ts > conekta MXN web > rejects empty after the initial read without placing or reserving
 FAIL  tests/integration/checkout-attempts.test.ts > stripe MXN web > serializes simultaneous fresh submits after two lookup misses
 FAIL  tests/integration/checkout-attempts.test.ts > stripe MXN api > keeps JSON null pending and recovers on the original key
 FAIL  tests/integration/checkout-attempts.test.ts > conekta MXN api > keeps JSON null pending and recovers on the original key
AssertionError: internal_error: expected 500 to be 409 // Object.is equality
 FAIL  tests/integration/checkout-attempts.test.ts > stripe MXN api > rejects empty after the initial read without placing or reserving
 FAIL  tests/integration/checkout-attempts.test.ts > conekta MXN api > rejects empty after the initial read without placing or reserving
 FAIL  tests/integration/checkout-attempts.test.ts > stripe MXN api > serializes simultaneous fresh submits after two lookup misses
 FAIL  tests/integration/checkout-attempts.test.ts > conekta MXN api > serializes simultaneous fresh submits after two lookup misses
AssertionError: internal_error: expected 500 to be 409 // Object.is equality
 FAIL  tests/integration/checkout-attempts.test.ts > conekta MXN web > keeps JSON null pending and recovers on the original key
TypeError: Cannot read properties of null (reading 'id')
 FAIL  tests/integration/checkout-attempts.test.ts > conekta MXN web > serializes simultaneous fresh submits after two lookup misses
 FAIL  tests/integration/checkout-attempts.test.ts > stripe: the committed order has only one in-flight session request
 FAIL  tests/integration/checkout-attempts.test.ts > conekta: the committed order has only one in-flight session request
 FAIL  tests/integration/checkout-attempts.test.ts > does not issue a receipt or proof for a different guest on the same cart
 FAIL  tests/integration/checkout-attempts.test.ts > will not replay a signed-in order or issue its proof to another buyer on the same web cart
 FAIL  tests/integration/checkout-attempts.test.ts > stripe: signed checkout.session.completed and duplicate delivery win over a late session response
 FAIL  tests/integration/checkout-attempts.test.ts > conekta: signed order.paid and duplicate delivery win over a late session response
 FAIL  tests/integration/checkout-attempts.test.ts > stripe: signed checkout.session.expired and duplicate delivery win over a late session response
 FAIL  tests/integration/checkout-attempts.test.ts > conekta: signed order.expired and duplicate delivery win over a late session response
 FAIL  tests/integration/checkout-attempts.test.ts > reconciles a persisted session after a cart cleanup rollback without a second provider request
AssertionError: internal_error: expected 500 to be 409 // Object.is equality
 FAIL  tests/unit/payments-outbound.test.ts > Outbound payment session creation > classifies non-object JSON null in a 2xx response as ambiguous for both providers
 Test Files  2 failed (2)
      Tests  22 failed | 86 passed (108)
```

### Command 3

- **command**: `node_modules/.bin/playwright test tests/e2e/checkout-retry.spec.ts --retries=0 > "$RED/browser.private" 2>&1; code=$?; grep -E "^  ✘|^  [0-9]+\\) |^ *[0-9]+ (passed|failed|flaky|skipped)|^ *Locator:.*payment-error|^ *Error:.*toHaveText" "$RED/browser.private" | cut -c1-190; exit $code`
- **date**: 2026-12-13T21:06:46.151Z
- **exit**: 1

```text
  ✘  1 [chromium] › tests/e2e/checkout-retry.spec.ts:25:3 › en: announce an unknown session result, then recover the same order (6.2s)
  ✘  2 [chromium] › tests/e2e/checkout-retry.spec.ts:25:3 › es-MX: announce an unknown session result, then recover the same order (6.4s)
  1) [chromium] › tests/e2e/checkout-retry.spec.ts:25:3 › en: announce an unknown session result, then recover the same order
    Error: expect(locator).toHaveText(expected) failed
    Locator: getByTestId('payment-error')
  2) [chromium] › tests/e2e/checkout-retry.spec.ts:25:3 › es-MX: announce an unknown session result, then recover the same order
    Error: expect(locator).toHaveText(expected) failed
    Locator: getByTestId('payment-error')
  2 failed
```
