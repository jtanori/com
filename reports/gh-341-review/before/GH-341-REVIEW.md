# command: env NEXT_PUBLIC_STOREFRONT_LOCALES=en NEXT_PUBLIC_LOCALE_PREFIX=always node_modules/.bin/vitest run tests/unit/catalog-browse-filters.test.ts tests/unit/components/form-controls.test.tsx tests/unit/contact-newsletter-actions.test.ts && node_modules/.bin/vitest run tests/integration/checkout-dispatch.test.ts tests/unit/verify.test.ts --reporter=verbose && node_modules/.bin/playwright test --reporter=list --workers=1 --retries=0 tests/e2e/cart-sync-usd.spec.ts tests/e2e/checkout-retry.spec.ts --grep en:\ \(leaving\ status\|a\ successful\ drawer\|real\ picker\|announce\ an\ unknown\) && node_modules/.bin/playwright test --reporter=list --workers=1 --retries=0 tests/e2e/cart-sync-usd.spec.ts --grep en:\ real\ picker && node_modules/.bin/vitest run tests/integration/ai-deliverables-cost-controls.test.ts --reporter=verbose && node_modules/.bin/playwright test --reporter=list --workers=1 --retries=0 tests/e2e/cart-sync-usd.spec.ts --grep en:\ real\ picker
# revision: 7c55faa (dirty: 1, 4, 6, 6, 7, 7 paths in command order; only tests and an untracked issue draft)
# runner: sandbox
# date: 2026-12-14T00:05:50.334Z
# exit: 1

# GH-341 — REVIEW

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `env NEXT_PUBLIC_STOREFRONT_LOCALES=en NEXT_PUBLIC_LOCALE_PREFIX=always node_modules/.bin/vitest run tests/unit/catalog-browse-filters.test.ts tests/unit/components/form-controls.test.tsx tests/unit/contact-newsletter-actions.test.ts`
- **date**: 2026-12-14T00:05:50.334Z
- **exit**: 1

```text

 RUN  v3.2.7 /home/user/com

 ❯ tests/unit/components/form-controls.test.tsx (52 tests | 1 failed) 63ms
   ✓ Input > renders a native input with the shared control frame 8ms
   ✓ Input > accepts the text type 1ms
   ✓ Input > accepts the email type 0ms
   ✓ Input > accepts the password type 0ms
   ✓ Input > accepts the number type 1ms
   ✓ Input > accepts the search type 0ms
   ✓ Input > accepts the tel type 0ms
   ✓ Input > accepts the url type 0ms
   ✓ Input > maps size sm to its control height 1ms
   ✓ Input > maps size md to its control height 1ms
   ✓ Input > maps size lg to its control height 0ms
   ✓ Input > maps invalid to aria-invalid and an error border 1ms
   ✓ Input > respects aria-invalid passed through rest props 0ms
   ✓ Input > does not emit aria-invalid when valid 1ms
   ✓ Input > marks disabled inputs 0ms
   ✓ Input > renders adornments without naming the control from them 2ms
   ✓ Input > merges className last 0ms
   ✓ Input > forwards rest props 0ms
   ✓ Textarea > renders rows and the resize contract 1ms
   ✓ Textarea > defaults to 3 rows and vertical resize 0ms
   ✓ Textarea > maps resize=none 0ms
   ✓ Textarea > maps resize=vertical 0ms
   ✓ Textarea > maps resize=horizontal 0ms
   ✓ Textarea > maps resize=both 0ms
   ✓ Textarea > maps invalid and disabled 1ms
   ✓ Select > renders a native select with options 1ms
   ✓ Select > renders a disabled placeholder option so a required select cannot default silently 1ms
   ✓ Select > accepts grouped children instead of options 0ms
   ✓ Select > maps invalid and size 3ms
   ✓ Select > supports disabled options 0ms
   ✓ Checkbox and Radio > keeps native checkbox semantics 0ms
   ✓ Checkbox and Radio > maps invalid to aria-invalid 0ms
   ✓ Checkbox and Radio > does not render its own label (links must stay outside the toggle target) 0ms
   ✓ Checkbox and Radio > keeps native radio semantics and grouping 0ms
   ✓ Checkbox and Radio > marks radio invalid visually but never puts aria-invalid on role=radio 1ms
   ✓ Switch > uses role=switch on a native checkbox 1ms
   ✓ Switch > names the switch from its visible label 1ms
   ✓ Switch > hides the label visually while keeping it in the accessibility tree 1ms
   ✓ Switch > supports checked and disabled states 1ms
   ✓ Label > associates through htmlFor and marks required aria-hidden 1ms
   ✓ Label > renders id only when the caller owns the association 0ms
   ✓ Field — label/control/error association (AC-03) > generates one id and wires label, aria-describedby, and the error 1ms
   ✓ Field — label/control/error association (AC-03) > omits aria-describedby when there is no hint or error 1ms
   ✓ Field — label/control/error association (AC-03) > lists only the hint when valid 1ms
   ✓ Field — label/control/error association (AC-03) > appends caller-owned description ids after the field's own 0ms
   ✓ Field — label/control/error association (AC-03) > honours an explicit control id instead of generating one 1ms
   ✓ Field — label/control/error association (AC-03) > supports the render-function form for controls that own their DOM 0ms
   ✓ Field — label/control/error association (AC-03) > does not drop the control's own className when cloning 1ms
   ✓ Field — label/control/error association (AC-03) > marks required on both the marker, the label, and the control 1ms
   ✓ Field — label/control/error association (AC-03) > never renders the error as HTML 1ms
   × ConsentCheckbox > keeps the complete label separate from the notice and starts unchecked 19ms
     → expected { id: 'privacy-policy', …(5) } to match object { id: 'privacy-policy', …(2) }
(3 matching properties omitted from actual)
   ✓ ConsentCheckbox > describes refusal without removing the policy link or preselecting acceptance 2ms
 ❯ tests/unit/contact-newsletter-actions.test.ts (5 tests | 1 failed) 14ms
   × communication server action boundaries > passes the request IP to both submission services 5ms
     → expected "spy" to be called with arguments: [ ObjectContaining{…} ]

Received:

  1st spy call:

  [
-   ObjectContaining {
+   {
      "consentVersion": "v1",
+     "email": "person@example.test",
      "fingerprint": "203.0.113.7",
-     "locale": "es-MX",
+     "locale": "en",
+     "source": undefined,
    },
  ]


Number of calls: 1

   ✓ communication server action boundaries > rejects customer from every admin contact mutation 5ms
   ✓ communication server action boundaries > rejects collaborator from every admin contact mutation 2ms
   ✓ communication server action boundaries > applies bulk actions for staff and reports the counts 1ms
   ✓ communication server action boundaries > passes reply, note, assignment and tag inputs to the service for staff 1ms
 ❯ tests/unit/catalog-browse-filters.test.ts (23 tests | 3 failed) 10ms
   ✓ catalog filter parsing (ISS-190 SR-AC-04/05) > defaults to the unfiltered first page 0ms
   × catalog filter parsing (ISS-190 SR-AC-04/05) > round-trips one merchant category query value including reserved characters and Unicode 2ms
     → expected '/en/catalog' to be '/es-MX/catalog' // Object.is equality
   ✓ catalog filter parsing (ISS-190 SR-AC-04/05) > normalizes and trims the scalar filters 0ms
   ✓ catalog filter parsing (ISS-190 SR-AC-04/05) > uses the last value of a repeated text parameter 0ms
   ✓ catalog filter parsing (ISS-190 SR-AC-04/05) > rejects malformed, unsafe and repeated page values 0ms
   ✓ catalog filter parsing (ISS-190 SR-AC-04/05) > clamps a valid page beyond the cap instead of restarting at page 1 0ms
   ✓ catalog filter parsing (ISS-190 SR-AC-04/05) > whitelists sort values and falls back to featured 0ms
   ✓ catalog filter parsing (ISS-190 SR-AC-04/05) > whitelists product types and falls back to no filter 0ms
   ✓ catalog filter parsing (ISS-190 SR-AC-04/05) > treats only ?inStock=1 as the stock filter 0ms
   ✓ catalog filter parsing (ISS-190 SR-AC-04/05) > caps q length 0ms
   ✓ catalog filter parsing (ISS-190 SR-AC-04/05) > rejects over-length attribute facets instead of truncating them 0ms
   ✓ catalog filter parsing (ISS-190 SR-AC-04/05) > keeps an at-limit attribute facet filterable 0ms
   ✓ catalog filter parsing (ISS-190 SR-AC-04/05) > collects attr_* facets and drops empty ones 0ms
   ✓ catalog filter parsing (ISS-190 SR-AC-04/05) > does not treat a page beyond the end as an active filter 0ms
   ✓ catalog filter parsing (ISS-190 SR-AC-04/05) > accepts injection-shaped search terms without changing them 0ms
   ✓ catalog page hrefs (ISS-190 SR-AC-05) > preserves every filter and facet across pages 1ms
   × catalog page hrefs (ISS-190 SR-AC-05) > omits page=1 and default sort so the canonical URL stays clean 1ms
     → expected '/en/catalog?q=a+b' to be '/es-MX/catalog?q=a+b' // Object.is equality
   ✓ catalog page hrefs (ISS-190 SR-AC-05) > keeps explicit sort values and extras 0ms
   × catalog page hrefs (ISS-190 SR-AC-05) > resets to the bare locale catalog path 1ms
     → expected '/en/catalog' to be '/es-MX/catalog' // Object.is equality
   ✓ catalog range math (ISS-190 SR-AC-05/06) > reports the visible window and next/previous 0ms
   ✓ catalog range math (ISS-190 SR-AC-05/06) > flags a page past the end without inventing rows 0ms
   ✓ catalog range math (ISS-190 SR-AC-05/06) > does not call the final page at the cap out of range 0ms
   ✓ catalog query typing > accepts the Next.js searchParams shape 0ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 5 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/unit/catalog-browse-filters.test.ts > catalog filter parsing (ISS-190 SR-AC-04/05) > round-trips one merchant category query value including reserved characters and Unicode
AssertionError: expected '/en/catalog' to be '/es-MX/catalog' // Object.is equality

Expected: "/es-MX/catalog"
Received: "/en/catalog"

 ❯ tests/unit/catalog-browse-filters.test.ts:40:28
     38|     for (const slug of ["libros+arte&q=wrong#intro", "📚".repeat(255)]…
     39|       const url = new URL(catalogCategoryHref("es-MX", slug), "https:/…
     40|       expect(url.pathname).toBe("/es-MX/catalog");
       |                            ^
     41|       expect([...url.searchParams]).toEqual([["category", slug]]);
     42|       expect(parseCatalogFilters(Object.fromEntries(url.searchParams))…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/5]⎯

 FAIL  tests/unit/catalog-browse-filters.test.ts > catalog page hrefs (ISS-190 SR-AC-05) > omits page=1 and default sort so the canonical URL stays clean
AssertionError: expected '/en/catalog?q=a+b' to be '/es-MX/catalog?q=a+b' // Object.is equality

Expected: "/es-MX/catalog?q=a+b"
Received: "/en/catalog?q=a+b"

 ❯ tests/unit/catalog-browse-filters.test.ts:196:76
    194|   it("omits page=1 and default sort so the canonical URL stays clean",…
    195|     expect(catalogPageHref("en", parseCatalogFilters({}), 1)).toBe("/e…
    196|     expect(catalogPageHref("es-MX", parseCatalogFilters({ q: "a b" }),…
       |                                                                            ^
    197|       "/es-MX/catalog?q=a+b",
    198|     );

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/5]⎯

 FAIL  tests/unit/catalog-browse-filters.test.ts > catalog page hrefs (ISS-190 SR-AC-05) > resets to the bare locale catalog path
AssertionError: expected '/en/catalog' to be '/es-MX/catalog' // Object.is equality

Expected: "/es-MX/catalog"
Received: "/en/catalog"

 ❯ tests/unit/catalog-browse-filters.test.ts:214:39
    212|   it("resets to the bare locale catalog path", () => {
    213|     expect(catalogResetHref("en")).toBe("/en/catalog");
    214|     expect(catalogResetHref("es-MX")).toBe("/es-MX/catalog");
       |                                       ^
    215|   });
    216| });

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/5]⎯

 FAIL  tests/unit/contact-newsletter-actions.test.ts > communication server action boundaries > passes the request IP to both submission services
AssertionError: expected "spy" to be called with arguments: [ ObjectContaining{…} ]

Received:

  1st spy call:

  [
-   ObjectContaining {
+   {
      "consentVersion": "v1",
+     "email": "person@example.test",
      "fingerprint": "203.0.113.7",
-     "locale": "es-MX",
+     "locale": "en",
+     "source": undefined,
    },
  ]


Number of calls: 1

 ❯ tests/unit/contact-newsletter-actions.test.ts:79:30
     77|       expect.objectContaining({ ip: "203.0.113.7" }),
     78|     );
     79|     expect(mocks.newsletter).toHaveBeenCalledWith(
       |                              ^
     80|       expect.objectContaining({
     81|         fingerprint: "203.0.113.7",

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/5]⎯

 FAIL  tests/unit/components/form-controls.test.tsx > ConsentCheckbox > keeps the complete label separate from the notice and starts unchecked
AssertionError: expected { id: 'privacy-policy', …(5) } to match object { id: 'privacy-policy', …(2) }
(3 matching properties omitted from actual)

- Expected
+ Received

  {
-   "href": "/es-MX/privacy",
+   "href": "/en/privacy",
    "id": "privacy-policy",
    "target": "_blank",
  }

 ❯ tests/unit/components/form-controls.test.tsx:375:33
    373|     expect(html.match(/<label\b.*?<\/label>/)?.[0]).toContain(fields.l…
    374|     expect(html.indexOf("</label>")).toBeLessThan(html.indexOf("<a "));
    375|     expect(tagAttrs(html, "a")).toMatchObject({
       |                                 ^
    376|       id: "privacy-policy",
    377|       href: "/es-MX/privacy",

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/5]⎯


 Test Files  3 failed (3)
      Tests  5 failed | 75 passed (80)
   Start at  00:05:50
   Duration  1.17s (transform 382ms, setup 30ms, collect 548ms, tests 87ms, environment 0ms, prepare 136ms)
```

### Command 2

- **command**: `node_modules/.bin/vitest run tests/integration/checkout-dispatch.test.ts tests/unit/verify.test.ts --reporter=verbose`
- **date**: 2026-12-14T00:06:23.542Z
- **exit**: 1

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/checkout-dispatch.test.ts > does not open a session when cancellation wins just before dispatch 135ms
 ✓ tests/integration/checkout-dispatch.test.ts > fences a late success after dispatch ownership changes 264ms
 ✓ tests/integration/checkout-dispatch.test.ts > fences a late decline after dispatch ownership changes 216ms
{"level":"warn","time":"2026-12-14T00:06:27.029Z","scope":"checkout","msg":"Checkout dispatch release failed; waiting for expiry"}
 × tests/integration/checkout-dispatch.test.ts > rejects a second purchase sharing a changed line before two snapshots can consume it 210ms
   → expected { second: 'session_created', …(4) } to deeply equal { …(5) }
 ✓ tests/integration/checkout-dispatch.test.ts > keeps a committed redirect even if releasing the dispatch lease fails 71ms
 × tests/integration/checkout-dispatch.test.ts > rolls back line consumption if the increment cannot be saved after session persistence 128ms
   → expected { result: 'session_created', …(3) } to deeply equal { …(4) }
 × tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: before lookup 127ms
   → expected 1 to be +0 // Object.is equality
 × tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: during binding 92ms
   → expected 1 to be +0 // Object.is equality
 × tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: retryable decline 87ms
   → expected { code: 'payment_pending' } to deeply equal { code: 'session_created', …(1) }
 ✓ tests/integration/checkout-dispatch.test.ts > projects only a replay hint for a pending web basket after retirement and policy removal 103ms
 ✓ tests/integration/checkout-dispatch.test.ts > does not append an unrelated pending session to an already settled intent 86ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > runs nine gates once, including both 2c checks and the two-pack runner 38ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > stops at npm run typecheck and reports its real failure 12ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > stops at npm run lint and reports its real failure 15ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > stops at npm run catalog:check and reports its real failure 18ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > stops at npm run audit:design-system -- --error and reports its real failure 21ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > stops at npm run theme:check and reports its real failure 23ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > stops at npm run test:unit and reports its real failure 26ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > stops at npm run test:integration and reports its real failure 29ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > stops at npm run build and reports its real failure 31ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > stops at npx playwright test and reports its real failure 39ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > stops at npm run test:e2e:theme:screens and reports its real failure 42ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > cannot start with an unwritable report 9ms
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > stops when a row cannot be appended, even after a successful command 17ms
 × tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > preserves the original gate error if report append also fails 18ms
   → expected 1 to be 17 // Object.is equality
 × tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > preserves the original gate error if report copy also fails 17ms
   → expected 23 to be 17 // Object.is equality
 ✓ tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > propagates a report publication failure instead of printing the banner 40ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 7 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/checkout-dispatch.test.ts > rejects a second purchase sharing a changed line before two snapshots can consume it
AssertionError: expected { second: 'session_created', …(4) } to deeply equal { …(5) }

- Expected
+ Received

  {
    "purchased": [
      1,
+     2,
    ],
    "remainder": 1,
-   "requests": 1,
-   "reserved": 1,
-   "second": "checkout_reconciliation_required",
+   "requests": 2,
+   "reserved": 3,
+   "second": "session_created",
  }

 ❯ tests/integration/checkout-dispatch.test.ts:120:6
    118|     reserved: (await shop.stock()).reservedStock,
    119|     remainder: line?.quantity,
    120|   }).toEqual({ second: "checkout_reconciliation_required", requests: 1…
       |      ^
    121|   expect(line!.id).not.toBe(lineId);
    122|   // That fresh UUID is now an independent, purchasable unit.

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/7]⎯

 FAIL  tests/integration/checkout-dispatch.test.ts > rolls back line consumption if the increment cannot be saved after session persistence
AssertionError: expected { result: 'session_created', …(3) } to deeply equal { …(4) }

- Expected
+ Received

  {
-   "orders": 1,
-   "requests": 1,
-   "reserved": 1,
-   "result": "checkout_reconciliation_required",
+   "orders": 2,
+   "requests": 2,
+   "reserved": 3,
+   "result": "session_created",
  }

 ❯ tests/integration/checkout-dispatch.test.ts:189:8
    187|       requests: requests.length,
    188|       reserved: (await shop.stock()).reservedStock,
    189|     }).toEqual({ result: "checkout_reconciliation_required", orders: 1…
       |        ^
    190|   }
    191|   // Recover only the known snapshot. The changed basket is not a resu…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/7]⎯

 FAIL  tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: before lookup
 FAIL  tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: during binding
AssertionError: expected 1 to be +0 // Object.is equality

- Expected
+ Received

- 0
+ 1

 ❯ tests/integration/checkout-dispatch.test.ts:240:41
    238|     } else await event();
    239|     expect(await shop.submit("api")).toEqual(decline ? created : {code…
    240|     expect((await shop.lines()).length).toBe(0);
       |                                         ^
    241|     expect(requests).toHaveLength(1);
    242|     expect(await shop.saved()).toMatchObject([{

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/7]⎯

 FAIL  tests/integration/checkout-dispatch.test.ts > recovers a persisted Stripe session after interrupted cleanup: retryable decline
AssertionError: expected { code: 'payment_pending' } to deeply equal { code: 'session_created', …(1) }

- Expected
+ Received

  {
-   "code": "session_created",
-   "redirectUrl": "https://checkout.example.test/session",
+   "code": "payment_pending",
  }

 ❯ tests/integration/checkout-dispatch.test.ts:239:38
    237|       });
    238|     } else await event();
    239|     expect(await shop.submit("api")).toEqual(decline ? created : {code…
       |                                      ^
    240|     expect((await shop.lines()).length).toBe(0);
    241|     expect(requests).toHaveLength(1);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[4/7]⎯

 FAIL  tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > preserves the original gate error if report append also fails
AssertionError: expected 1 to be 17 // Object.is equality

- Expected
+ Received

- 17
+ 1

 ❯ tests/unit/verify.test.ts:152:24
    150|     }
    151|     const run = verify("npm run lint", stage === "append" ? "npm run l…
    152|     expect(run.status).toBe(17);
       |                        ^
    153|     expect(run.stderr).toContain("FAIL (exit 17)");
    154|     expect(run.stderr).toContain(stage === "copy" ? "publication-error…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[5/7]⎯

 FAIL  tests/unit/verify.test.ts > scripts/verify.sh (#275 HIGH-05) > preserves the original gate error if report copy also fails
AssertionError: expected 23 to be 17 // Object.is equality

- Expected
+ Received

- 17
+ 23

 ❯ tests/unit/verify.test.ts:152:24
    150|     }
    151|     const run = verify("npm run lint", stage === "append" ? "npm run l…
    152|     expect(run.status).toBe(17);
       |                        ^
    153|     expect(run.stderr).toContain("FAIL (exit 17)");
    154|     expect(run.stderr).toContain(stage === "copy" ? "publication-error…

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[6/7]⎯


 Test Files  2 failed (2)
      Tests  7 failed | 20 passed (27)
   Start at  00:06:23
   Duration  4.22s (transform 676ms, setup 26ms, collect 803ms, tests 2.98s, environment 1ms, prepare 191ms)
```

### Command 3

- **command**: `node_modules/.bin/playwright test --reporter=list --workers=1 --retries=0 tests/e2e/cart-sync-usd.spec.ts tests/e2e/checkout-retry.spec.ts --grep en:\ \(leaving\ status\|a\ successful\ drawer\|real\ picker\|announce\ an\ unknown\)`
- **date**: 2026-12-14T00:07:05.006Z
- **exit**: 1

```text

Running 4 tests using 1 worker

  ✘  1 [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart USD › en: leaving status in the same layout loads the cart without a status read (6.0s)
  ✘  2 [chromium] › tests/e2e/helpers/cart-sync.ts:115:7 › server cart USD › en: a successful drawer write clears the progressive cart refusal (7.2s)
  ✘  3 [chromium] › tests/e2e/helpers/cart-sync.ts:578:7 › server cart USD › en: real picker releases a newly refused hold but not an accepted attachment with a lost reply (12.2s)
  ✘  4 [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › en: announce an unknown session result, then recover the same order (10.5s)


  1) [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart USD › en: leaving status in the same layout loads the cart without a status read

    Error: expect(locator).toBeVisible() failed

    Locator: getByTestId('cart-drawer-trigger').getByText('1', { exact: true })
    Expected: visible
    Timeout: 5000ms
    Error: element(s) not found

    Call log:
      - Expect "toBeVisible" getByTestId('cart-drawer-trigger').getByText('1', { exact: true }) with timeout 5000ms
      - waiting for getByTestId('cart-drawer-trigger').getByText('1', { exact: true })


      36 |   expect(
      37 |     page.getByTestId("cart-drawer-trigger").getByText(String(count), { exact: true }),
    > 38 |   ).toBeVisible();
         |     ^
      39 |
      40 | // Hold only a mutation reply, not the action performing the reconciliation.
      41 | // At this barrier we can assert on durable DB rows independently of React.
        at expectCartCount (/home/user/com/tests/e2e/helpers/cart-sync.ts:38:5)
        at /home/user/com/tests/e2e/helpers/cart-sync.ts:110:15

    attachment #1: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/cart-sync-usd-server-cart--50fb9--cart-without-a-status-read-chromium/test-failed-1.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/cart-sync-usd-server-cart--50fb9--cart-without-a-status-read-chromium/error-context.md

  2) [chromium] › tests/e2e/helpers/cart-sync.ts:115:7 › server cart USD › en: a successful drawer write clears the progressive cart refusal

    Error: expect(locator).toHaveCount(expected) failed

    Locator:  locator('main').getByTestId('cart-error')
    Expected: 0
    Received: 1
    Timeout:  5000ms

    Call log:
      - Expect "toHaveCount" locator('main').getByTestId('cart-error') with timeout 5000ms
      - waiting for locator('main').getByTestId('cart-error')
        14 × locator resolved to 1 element
           - unexpected value "1"


      125 |         await close(page);
      126 |         await expect(page.locator("main").getByTestId("cart-subtotal")).toHaveText(money(19996));
    > 127 |         await expect(notice).toHaveCount(0);
          |                              ^
      128 |       });
      129 |
      130 |       test(`${locale}: lost committed add, stale storage, reload, explicit repeat and server error`, async ({
        at /home/user/com/tests/e2e/helpers/cart-sync.ts:127:30

    attachment #1: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/cart-sync-usd-server-cart--2ca2c-he-progressive-cart-refusal-chromium/test-failed-1.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/cart-sync-usd-server-cart--2ca2c-he-progressive-cart-refusal-chromium/error-context.md

  3) [chromium] › tests/e2e/helpers/cart-sync.ts:578:7 › server cart USD › en: real picker releases a newly refused hold but not an accepted attachment with a lost reply

    Error: expect(locator).toBeEnabled() failed

    Locator:  getByTestId('cart-drawer').getByRole('button', { name: 'Increase quantity', exact: true })
    Expected: enabled
    Received: disabled
    Timeout:  5000ms

    Call log:
      - Expect "toBeEnabled" getByTestId('cart-drawer').getByRole('button', { name: 'Increase quantity', exact: true }) with timeout 5000ms
      - waiting for getByTestId('cart-drawer').getByRole('button', { name: 'Increase quantity', exact: true })
        14 × locator resolved to <button disabled type="button" data-size="sm" data-slot="button" data-variant="ghost" aria-disabled="true" data-state="disabled" aria-label="Increase quantity" class="inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-control border-control font-medium transition-colors duration-fast ease-standard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-focus-offset disabled:cursor-not-allowed disabl…>+</button>
           - unexpected value "disabled"


      700 |           await page.getByTestId("cart-drawer-trigger").click();
      701 |           const increment = control(drawer(page), t.increaseQuantity);
    > 702 |           await expect(increment).toBeEnabled();
          |                                   ^
      703 |           await increment.click();
      704 |           await expect(increment).toBeDisabled();
      705 |         } finally {booking.release();}
        at /home/user/com/tests/e2e/helpers/cart-sync.ts:702:35

    attachment #1: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/cart-sync-usd-server-cart--ac03c-ttachment-with-a-lost-reply-chromium/test-failed-1.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/cart-sync-usd-server-cart--ac03c-ttachment-with-a-lost-reply-chromium/error-context.md

  4) [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › en: announce an unknown session result, then recover the same order

    Error: expect(received).toBe(expected) // Object.is equality

    Expected: true
    Received: false

      130 |         notified = await peer.getByTestId("cart-drawer-empty").waitFor({timeout:5000}).then(()=>true,()=>false);
      131 |       });
    > 132 |       expect(notified).toBe(true);
          |                        ^
      133 |       await peer.close();
      134 |     } finally {
      135 |       await db
        at /home/user/com/tests/e2e/checkout-retry.spec.ts:132:24

    attachment #1: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/checkout-retry-en-announce-5cb50-then-recover-the-same-order-chromium/test-failed-1.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    attachment #2: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/checkout-retry-en-announce-5cb50-then-recover-the-same-order-chromium/test-failed-2.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/checkout-retry-en-announce-5cb50-then-recover-the-same-order-chromium/error-context.md

  4 failed
    [chromium] › tests/e2e/helpers/cart-sync.ts:96:7 › server cart USD › en: leaving status in the same layout loads the cart without a status read
    [chromium] › tests/e2e/helpers/cart-sync.ts:115:7 › server cart USD › en: a successful drawer write clears the progressive cart refusal
    [chromium] › tests/e2e/helpers/cart-sync.ts:578:7 › server cart USD › en: real picker releases a newly refused hold but not an accepted attachment with a lost reply
    [chromium] › tests/e2e/checkout-retry.spec.ts:26:3 › en: announce an unknown session result, then recover the same order
```

### Command 4

- **command**: `node_modules/.bin/playwright test --reporter=list --workers=1 --retries=0 tests/e2e/cart-sync-usd.spec.ts --grep en:\ real\ picker`
- **date**: 2026-12-14T00:08:14.451Z
- **exit**: 1

```text

Running 1 test using 1 worker

  ✘  1 [chromium] › tests/e2e/helpers/cart-sync.ts:578:7 › server cart USD › en: real picker releases a newly refused hold but not an accepted attachment with a lost reply (11.3s)


  1) [chromium] › tests/e2e/helpers/cart-sync.ts:578:7 › server cart USD › en: real picker releases a newly refused hold but not an accepted attachment with a lost reply

    Error: expect(locator).toHaveCount(expected) failed

    Locator:  getByTestId('cart-drawer').locator('[data-cart-line]')
    Expected: 3
    Received: 2
    Timeout:  5000ms

    Call log:
      - Expect "toHaveCount" getByTestId('cart-drawer').locator('[data-cart-line]') with timeout 5000ms
      - waiting for getByTestId('cart-drawer').locator('[data-cart-line]')
        14 × locator resolved to 2 elements
           - unexpected value "2"


      707 |           await expect(increment).toBeDisabled();
      708 |         } finally {booking.release();}
    > 709 |         await expect(drawer(page).locator("[data-cart-line]")).toHaveCount(3);
          |                                                                ^
      710 |         const after = await rows();
      711 |         expect(after.find(r=>r.variantId===physical)?.quantity).toBe(2);
      712 |         const added = after.find(r=>r.variantId===base && r.id!==line!.id);
        at /home/user/com/tests/e2e/helpers/cart-sync.ts:709:64

    attachment #1: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/cart-sync-usd-server-cart--ac03c-ttachment-with-a-lost-reply-chromium/test-failed-1.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/cart-sync-usd-server-cart--ac03c-ttachment-with-a-lost-reply-chromium/error-context.md

  1 failed
    [chromium] › tests/e2e/helpers/cart-sync.ts:578:7 › server cart USD › en: real picker releases a newly refused hold but not an accepted attachment with a lost reply
```

### Command 5

- **command**: `node_modules/.bin/vitest run tests/integration/ai-deliverables-cost-controls.test.ts --reporter=verbose`
- **date**: 2026-12-14T00:10:31.359Z
- **exit**: 1

```text

 RUN  v3.2.7 /home/user/com

 × tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > executes with the committed module.generatedDeliverables even without the browser refresh 32ms
   → expected [Function] to throw error including 'skipped_budget: module_disabled' but got 'stale policy reached generator'
 × tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > executes with the committed llm.maxTokensPerOrder even without the browser refresh 8ms
   → expected [Function] to throw error including 'skipped_budget: order_budget' but got 'stale policy reached generator'
{"level":"warn","time":"2026-12-14T00:10:33.181Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-BUDGET-1797207032985-4d1c2a-1797207032985-4d1c2a","reason":"order_budget","limit":1,"used":0,"requested":281,"dailyTokensUsed":"[redacted]"}
{"level":"warn","time":"2026-12-14T00:10:33.190Z","scope":"ai.deliverables","msg":"Generation skipped for budget","orderNumber":"ORD-ISS157-ORDER_CAP-1797207032985-4d1c2a-1797207032985-4d1c2a","reason":"order_budget","limit":8000,"used":8000,"requested":2271,"dailyTokensUsed":"[redacted]"}
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > records token usage, cost and generator metadata for a successful generation 82ms
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > drops an injection-shaped note, audits it, and still produces a labelled deliverable 24ms
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > refuses an over-budget generation before the provider, recording skipped_budget 9ms
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > marks a budget refusal thrown by the production handler as terminal 7ms
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > aggregates the admin spend summary from stored metadata 17ms
 ✓ tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > is idempotent: an order with a deliverable never enqueues a second job 5ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > executes with the committed module.generatedDeliverables even without the browser refresh
AssertionError: expected [Function] to throw error including 'skipped_budget: module_disabled' but got 'stale policy reached generator'

Expected: "skipped_budget: module_disabled"
Received: "stale policy reached generator"

 ❯ tests/integration/ai-deliverables-cost-controls.test.ts:143:7
    141|       await set({...cached,[key]:value});
    142|       expect(await getStoredConfiguration()).toEqual(cached);
    143|       await expect(service.processGenerationJob(payloadFor(order))).re…
       |       ^
    144|       expect(generate).not.toHaveBeenCalled();
    145|     } finally {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/integration/ai-deliverables-cost-controls.test.ts > Integration: ISS-157 cost controls against PostgreSQL + storage > executes with the committed llm.maxTokensPerOrder even without the browser refresh
AssertionError: expected [Function] to throw error including 'skipped_budget: order_budget' but got 'stale policy reached generator'

Expected: "skipped_budget: order_budget"
Received: "stale policy reached generator"

 ❯ tests/integration/ai-deliverables-cost-controls.test.ts:143:7
    141|       await set({...cached,[key]:value});
    142|       expect(await getStoredConfiguration()).toEqual(cached);
    143|       await expect(service.processGenerationJob(payloadFor(order))).re…
       |       ^
    144|       expect(generate).not.toHaveBeenCalled();
    145|     } finally {

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  1 failed (1)
      Tests  2 failed | 6 passed (8)
   Start at  00:10:31
   Duration  1.58s (transform 282ms, setup 23ms, collect 893ms, tests 260ms, environment 0ms, prepare 81ms)
```

### Command 6

- **command**: `node_modules/.bin/playwright test --reporter=list --workers=1 --retries=0 tests/e2e/cart-sync-usd.spec.ts --grep en:\ real\ picker`
- **date**: 2026-12-14T00:10:33.403Z
- **exit**: 1

```text

Running 1 test using 1 worker

  ✘  1 [chromium] › tests/e2e/helpers/cart-sync.ts:578:7 › server cart USD › en: real picker releases a newly refused hold but not an accepted attachment with a lost reply (10.2s)


  1) [chromium] › tests/e2e/helpers/cart-sync.ts:578:7 › server cart USD › en: real picker releases a newly refused hold but not an accepted attachment with a lost reply

    Error: expect(received).toEqual(expected) // deep equality

    - Expected  - 1
    + Received  + 1

      Object {
        "holds": Array [
          true,
    -     true,
    +     false,
        ],
        "quantity": 2,
      }

    Call Log:
    - Timeout 5000ms exceeded while waiting on the predicate

      710 |           holds: (await pending()).filter(b=>b.status==="pending").map(b=>Boolean(b.cartItemId)),
      711 |           quantity: (await rows()).find(r=>r.variantId===physical)?.quantity,
    > 712 |         })).toEqual({holds:[true,true],quantity:2});
          |             ^
      713 |         await expect(drawer(page).locator("[data-cart-line]")).toHaveCount(3);
      714 |         const after = await rows();
      715 |         expect(after.find(r=>r.variantId===physical)?.quantity).toBe(2);
        at /home/user/com/tests/e2e/helpers/cart-sync.ts:712:13

    attachment #1: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/cart-sync-usd-server-cart--ac03c-ttachment-with-a-lost-reply-chromium/test-failed-1.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/cart-sync-usd-server-cart--ac03c-ttachment-with-a-lost-reply-chromium/error-context.md

  1 failed
    [chromium] › tests/e2e/helpers/cart-sync.ts:578:7 › server cart USD › en: real picker releases a newly refused hold but not an accepted attachment with a lost reply
```
