# #275 Batch B — checkout amounts and retries

**Verified locally on `f85847a`** for [#288](https://github.com/jtanori/com/issues/288)
and [#289](https://github.com/jtanori/com/issues/289). The integration kept the
[#276](https://github.com/jtanori/com/issues/276) pricing, capability, provider binding
and webhook paths. [#280](https://github.com/jtanori/com/pull/280) merged as
`873d4fd125cbea1a9a09723efad260c71115bd84`. This is the local W4/W5 follow-up to
[the currency handoff](https://github.com/jtanori/com/pull/280#issuecomment-7661806467),
not a claim that a merchant account is enabled. No tracker changes or push in B.

**[Request changes on #275](GH-275-ACCEPTANCE-REVIEW.md#current-acceptance).** Of the
seven failing independent checks after [Batch A](GH-275-BATCH-A.md#outside-batch-a),
the four checkout failures no longer reproduce. The three [cleanup failures][after]
remain: ordering one and adding one leaves **two** even after repeated cleanup,
in the service and both MXN API cases. The broader storefront claims in #287
also need their own acceptance. See [Batch C scope](#remaining-work).

## Amount and outcome checks

### R-01.1 · Saved, sent and recorded

[Before][pre-totals] and [after][totals], all 12 amounts matched. The fix is
**not** to add more tax or shipping. The [new regressions][attempts] also check
each serialized line, rather than trusting an argument to a gateway mock.
Two units at 4,450 + 500 each for an option give 9,900. An extra line adds
99, 100, 101 or 104. At the fixture's 16% tax, with 500 shipping strictly
below 10,000, the expected integer minor units were:

| Merchandise | Tax | Shipping | Order = first body = retry body = payment |
| ---: | ---: | ---: | ---: |
| 9,999 | 1,600 | 500 | 12,099 |
| 10,000 | 1,600 | 0 | 11,600 |
| 10,001 | 1,600 | 0 | 11,601 |
| 10,004 | 1,601 | 0 | 11,605 |

Each row ran independently for Stripe USD, Stripe MXN and Conekta MXN. The
[HTTP interception](../../tests/helpers/checkout-attempt.ts) decodes the actual
form or JSON, multiplying unit amount by quantity. One reply is lost **after**
serialization; the second echoes the request sum and explicit currency. There
was one order, one pair of holds (2 + 1), two calls with the same order-derived
provider key and one matching pending payment. No discount applies. No FX.

### R-01.2–3 · Guard rails and ambiguous replies (A7)

| Scenario | Observed outcome |
| --- | --- |
| Unsupported or invalid outbound amounts | [Provider unit checks][unit] reject Conekta USD and inconsistent totals before HTTP. [Database checks][contracts] reject unsupported new bindings before side effects. A preference may fall back to a compatible configured provider; an existing binding cannot. |
| Either adapter, 2xx JSON `null` | [Before][pre-api]: two API 500s. [Regression overlay][red]: web exception and API 500, no localized pending alert. [After][api]: 409 `payment_pending`, no redirect. [Both languages][browser] show the assertive alert and recover on the same attempt. |
| Invalid JSON, missing ID, wrong amount or currency | [Both APIs][api] kept one pending order, one unit held and one in the cart, no payment. [Web action and API for both providers][attempts] cover all five forms with two units: hold 2, available 2, no payment. Retrying even with a different preference kept the original key, provider, consent timestamp and order; one payment for 11,984 MXN minor units. |
| Provider definitively refuses | [Web and API][attempts]: `payment_failed` (HTTP 402 on API), cancelled order, available 4, reserved 0, cart 2. Fresh validation with the next attempt key produced a different order, one matching payment and one hold of 2. |
| Payment saved, cart deletion rolls back | [SQL trigger][attempts] now returns pending instead of 500. A retry with the same basket recovers the persisted HTTPS redirect, with no second provider POST. |

The [headless contract](../guides/HEADLESS-API.md) distinguishes these cases.
A pending response is not a failed charge. A missing configuration is not proof
that an earlier provider operation failed.

### R-01.4 · Settlement is a separate test

The [delayed-session tests][attempts] sign synthetic events using each provider's
fixture signer and enter the webhook processor before returning the session.
Each first event returned `processed`, the identical delivery `already_processed`.
The late HTTP reply did not redirect the buyer or overwrite a terminal state.

| Event while awaiting session | Result after the late reply | Stock (total / available / held) | Loopback notices |
| --- | --- | --- | ---: |
| Stripe `checkout.session.completed`, Conekta `order.paid` | `already_settled`, one succeeded payment, purchased lines gone | 2 / 2 / 0 | 1 per case |
| Stripe `checkout.session.expired`, Conekta `order.expired` | `payment_failed`, one failed payment, two units still in cart | 4 / 4 / 0 | 0 |

A separate signed Stripe intent with no proven session alias left **one** succeeded
row and no redirect. The [route and ledger checks][contracts] cover both HTTP
handlers, explicit aliases, binding, conflicting identifiers and stale events.
These local checks are distinct from the serialized request tests. **Authorized
provider test mode: unverified here.** No account credentials, live delivery or
charge. Neither the merge nor a local signature verifies account currency or
method support. That operational check remains with [W5](https://github.com/jtanori/com/issues/276).

## Concurrent checkout

### R-02.1–3 · Two interleavings

The [attempt suite](../../tests/integration/checkout-attempts.test.ts) counts
waiting PostgreSQL backends in the disposable database. A time limit fails
the test; a sleep does not establish ordering. Each interleaving ran on
both MXN providers through the web action and the Next API handler. API
codes below correspond to typed web results, not raw Server Action HTTP status.

| Barrier | Outcomes | Persisted facts |
| --- | --- | --- |
| Hold `orders` exclusively until **one** lookup is waiting. Increase, decrease, remove or empty after first read; release. | `cart_changed` / 409, including empty-after-read (previously not found). | 0 orders, 0 holds, 0 payment requests. No proof. |
| Remove the penny: 10,000 → 9,999 at that barrier. Submit the new cart, lose the acknowledgement and retry. | 409 stale → 409 pending → 200 session. | New cart key distinct from stale key. One matching order, one set of holds, two requests with the same provider key, one payment for 12,099 (1,600 tax and 500 shipping). Removed SKU 4 available / 0 held. |
| Hold stock until **two** order lookups have waited and then **two** transaction-ID waits are visible. Pause the first provider reply until one caller finishes. | 200 `session_created` + 409 `payment_pending` (unordered). | 1 order with the expected key; quantity 2 at 4,950, shipping 500, total 11,984; 2 available / 2 held; 1 request with the matching key, 1 payment. |
| A second caller arrives after the first order commits but while HTTP is in flight. | Pending until the winning request finishes. | No second request, order or reservation. |

Independent controls use smaller baskets. The [first][pre-api] and [second][pre-races]
pre-fix simultaneous submits produced 200 + 500, with a unique-key collision
(SQLSTATE 23505). [Replay one][api] and [replay two][races] each recorded two
preflights and two waiters, 409 pending + 200 session, one held unit, one order, one payment,
one request. The second probe also confirms the reduced basket for each
provider with one held unit: order family correct, key equality true, two
calls for 12,099 with shipping 500 and no duplicate payment. Keys are compared,
never printed.

### R-02.4 · Replay and worker interruption

- A fast lookup miss is not a reservation. [Order creation](../../src/modules/orders/service.ts)
  rechecks the key **after** acquiring the cart row under Read Committed. A new
  attempt validates the locked lines and prices, store policy, bookings and
  inventory before commit. No transaction spans provider HTTP.
- [Checkout](../../src/modules/checkout/service.ts) requires the owner or the
  original guest's normalized email for an existing order. A different guest
  or signed-in buyer sharing the cart got no redirect or proof. A settled
  replay returns without another charge. [Consent and historical binding][contracts]
  survive replay; cancellation starts a newly validated attempt.
- A pending order carries a 60-second dispatch claim (twice the 30-second
  provider timeout). [Takeover tests](../../tests/integration/checkout-dispatch.test.ts)
  move its expiry into the past, rather than killing a production worker.
  A stale success or decline cannot persist, cancel or release its successor's
  claim. The buyer recovers with the same provider key, one order and one
  payment. The test deliberately aborting release logs a warning; it does
  not convert a committed redirect into a failure. This is not automatic
  reconciliation of every abandoned payment.

## Verification

| Tested state | Verifier | Independent and focused evidence |
| --- | --- | --- |
| [#335](https://github.com/jtanori/com/pull/335) integrated with A: `4fcffe0299e9eb24883494016d5c77064e80b346` | [Nine stages][pre-gate] exit 0; 2,150 unit, 694 integration; Chromium 195, atelier 16, editorial 17 | [62 / 56 / 55][pre-focus] passed. [Independent review][pre] exit 1, pass/fail groups 9/1, 12/0, 11/5, 4/1, 22/0. |
| `4fcffe0` + six new or updated tests/helpers only | Not another full verifier | [Initial][first] and [stricter barrier][red] both exit 1: 22 failed, 86 passed; two browser failures. Renamed the fixture factory to avoid a false Hook and held the winner until a caller returned. The latter six blobs match the final tests. |
| Intermediate dispatch implementation, not a commit | Focused only | [Excerpts][early]: first 2 failures of 4, then 3 of 5 with the unrelated intent case. Extra HTTP after cancellation, 500 on release failure and an extra pending row after settlement. All five now pass. |
| `f85847ae58c71ad720f916fc21bfe87263713dd8` | [Nine stages][gate] exit 0; 2,156 unit / 169 files, 764 integration / 84 files; Chromium 197, atelier 16, editorial 17 | [Identity][identity] and [prechecks][precheck], [E2E types][types], [109 unit][unit], [70 new integration][attempts], [91 related integration][contracts], [12 browser, retries off][browser] all exit 0. [Independent review][after] exit 1: 9/1, 12/0, 14/2, 5/0, 22/0. |

Both full runs skipped **3 / 2 / 1** conditional theme-override tests in the
default / slot / screen contexts, respectively. No flaky passes or retries.
The two design-system warnings remain. During iteration an earlier shell
wrapper returned 1 despite printing 108 passing unit tests; cause undetermined.
The explicit rerun and captured 109-test set exited 0. Do not count historical
excerpts as a second passing suite.

The verifier starts **before** each commit. Its first command records the exact
tree, parent and upstream: `ed8452bbc6bc81679de23d78125d40359c3faa2b`
for [integration][pre-tree] and `7b9b2f155b32c50b9c8a85d0e6fdb4d13ae502ff`
for [B][tree]. The header counts staged files (54 or 27) plus one untouched
planning draft. Post-commit captures include only that draft as dirty. Times
are the runner's UTC clock. Individual command exits, including failures,
are authoritative. The tracked release report was restored; these are the
issue-specific captures, with trailing horizontal whitespace removed.

## Replay

1. Use the [sandbox guide](../guides/SANDBOX-TOOLCHAINS.md) and the
   [owned setup from A](GH-275-BATCH-A.md#replay), now with **30** migrations
   through `0029`. Docker `setup` and `doctor` exited 1. Leave the existing
   database on 5433 alone. Check a new loopback PostgreSQL 16.16 instance on
   55483, seeded USD and explicitly configured disposable fixtures; local
   MinIO 9002, Mailpit 8026/1026, Next 3000/3100 plus isolated ports. Node
   22.22.3, npm 10.9.8, Chromium 158, video off. Run `npm run verify` and
   the focused commands separately, serializing builds and browser runs.
   `$PRECHECK` is the health summary. The E2E compiler config is in command 3.
2. Reproduce [the comparison][red] from a private `git archive 4fcffe0` with
   the same dependencies and production build. From the seven hashed paths in [command 8][blobs] on `f85847a`, copy
   all **except** `checkout-dispatch.test.ts` into the archive.
   Keep their order for `$TEST_PATHS`; `$RED` is private scratch for filtered
   failures. Run commands 2 and 3 individually. Never publish raw errors,
   cookies, HTTP bodies or test identities.
3. For the intermediate regression, copy [the reverse patch][patch] to a private
   file and `git apply` it inside an extracted `f85847a`, not on the branch.
   Run `node_modules/.bin/vitest run tests/integration/checkout-dispatch.test.ts --reporter=verbose`.
   [Command 9][early] reads the two earlier test transcripts from `$EARLIER`;
   its zero exit means extraction succeeded, not that those tests passed.
4. Use [the independent replay instructions](GH-275-BATCH-A.md#replay) unchanged,
   including the replacement drawer probe, to reproduce [commands 2–6][after].
   Each command runs even when an earlier one fails. Compare the six probe
   hashes and clean disposal, not just the summary exit.

## Remaining work

Batch C owns the three outstanding #290 consumption failures and #287's wider
policy and pack checks. Preserve explicit user clearing and rollback of the
internal immediate clear. Keep [the parent](https://github.com/jtanori/com/issues/275)
open pending combined acceptance; these checks do not rerate unrelated criteria.

[pre-tree]: ../../reports/gh-275-recheck/4fcffe0/GH-275-VERIFICATION.md#command-1
[pre-gate]: ../../reports/gh-275-recheck/4fcffe0/GH-275-VERIFICATION.md#command-2
[pre-focus]: ../../reports/gh-275-recheck/4fcffe0/GH-275-LOCAL-EVIDENCE.md#command-3
[pre]: ../../reports/gh-275-recheck/4fcffe0/GH-275-REVIEW.md
[pre-totals]: ../../reports/gh-275-recheck/4fcffe0/GH-275-REVIEW.md#command-3
[pre-api]: ../../reports/gh-275-recheck/4fcffe0/GH-275-REVIEW.md#command-4
[pre-races]: ../../reports/gh-275-recheck/4fcffe0/GH-275-REVIEW.md#command-5
[first]: ../../reports/gh-275-recheck/4fcffe0/initial/GH-275-REVIEW.md#command-2
[red]: ../../reports/gh-275-recheck/4fcffe0/regressions/GH-275-REVIEW.md#command-2
[tree]: ../../reports/gh-275-recheck/f85847a/GH-275-VERIFICATION.md#command-1
[gate]: ../../reports/gh-275-recheck/f85847a/GH-275-VERIFICATION.md#command-2
[identity]: ../../reports/gh-275-recheck/f85847a/GH-275-LOCAL-EVIDENCE.md#command-1
[precheck]: ../../reports/gh-275-recheck/f85847a/GH-275-LOCAL-EVIDENCE.md#command-2
[types]: ../../reports/gh-275-recheck/f85847a/GH-275-LOCAL-EVIDENCE.md#command-3
[unit]: ../../reports/gh-275-recheck/f85847a/GH-275-LOCAL-EVIDENCE.md#command-4
[attempts]: ../../reports/gh-275-recheck/f85847a/GH-275-LOCAL-EVIDENCE.md#command-5
[contracts]: ../../reports/gh-275-recheck/f85847a/GH-275-LOCAL-EVIDENCE.md#command-6
[browser]: ../../reports/gh-275-recheck/f85847a/GH-275-LOCAL-EVIDENCE.md#command-7
[blobs]: ../../reports/gh-275-recheck/f85847a/GH-275-LOCAL-EVIDENCE.md#command-8
[early]: ../../reports/gh-275-recheck/f85847a/GH-275-LOCAL-EVIDENCE.md#command-9
[patch]: ../../reports/gh-275-recheck/f85847a/GH-275-LOCAL-EVIDENCE.md#command-10
[after]: ../../reports/gh-275-recheck/f85847a/GH-275-REVIEW.md
[totals]: ../../reports/gh-275-recheck/f85847a/GH-275-REVIEW.md#command-3
[api]: ../../reports/gh-275-recheck/f85847a/GH-275-REVIEW.md#command-4
[races]: ../../reports/gh-275-recheck/f85847a/GH-275-REVIEW.md#command-5
