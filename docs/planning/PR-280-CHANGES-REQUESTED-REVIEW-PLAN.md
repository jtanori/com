# PR #280 — CHANGES_REQUESTED review and scoped implementation plan

- **PR:** [#280 — Implement authoritative store currency flow](https://github.com/jtanori/com/pull/280)
- **Primary issue:** [#276 — Make store currency authoritative from product pricing through payment](https://github.com/jtanori/com/issues/276)
- **Related boundary:** [#275 HIGH-02 — Make the server cart authoritative](https://github.com/jtanori/com/issues/275)
- **Historical assessment baseline:** PR head `f836d2e6b4824f3c691a36667943c940228d887f` (superseded by the current read-only refresh below)
- **Current PR head:** `61f00d681ffe28449bcb2782264875c260ee8103`; local HEAD is merge commit `c2b01b4e08ab0080d1c18d9bb32bd8791d1c04fa` over `origin/main` `d5e03550624a7f864f2bab7028643c55a027deda`.
- **Plan state:** The AC1–AC6/W1–W7 assessment and earlier verification records below are historical snapshots, not a current completion claim. Current PR/thread/follow-up state is in the final “Current remote refresh and follow-up mapping” section. The current worktree patch (28 modified tracked files plus four untracked files before this documentation pass) is not part of PR head; no review replies, resolutions, commits, or pushes have been made.

## Scope decision

#280’s manual description closes #276. Its authorized work is the explicit store-currency profile and migrations; currency-safe catalog/cart/checkout/order/provider/webhook behavior; compatible browser and headless first-item cart creation; currency UI, fixtures and docs; and preservation of historical amount/currency snapshots. #276 W1–W7 and its six acceptance criteria are the controlling criteria.

The PR description explicitly leaves drawer/server-cart reconciliation to #275 HIGH-02. That work includes authoritative line IDs/state, feedback and recovery for stale/out-of-order/network-failed mutations, restored drawer state, and drawer/full-cart/checkout consistency. Those findings remain assigned to #275 unless a narrow fix is independently required by #280’s explicit first-item-creation commitment.

**Narrow overlap accepted for #280:** implement the shared cart-identity serialization needed by the PR’s atomic first-item path, and use that path for the browser’s first booking line. This does not authorize general drawer reconciliation or unrelated booking lifecycle work. The currency profile lock and cart identity lock remain ordered profile → identity → cart/booking, as in the existing cart transaction path.

**Schema/migration boundary:** the narrow local fixes below do not require a schema change. Owner decisions are now recorded: retain the fresh-store MXN currency default, do not seed an inferred MXN shipping threshold/fee, and let the owner enter shipping policy through the existing currency-settings fields. The active-currency policy remains a checkout prerequisite, but its absence does **not** block go-live. Post-live currency changes must use an owner-only, audited override with explicit price-review confirmation. No policy-value migration is needed; do not add or reorder a migration merely to address a review comment.

## Historical Issue #276 / PR HEAD assessment — baseline `f836d2e` (2026-12-12)

**Review basis at that time:** re-read open issue [#276](https://github.com/jtanori/com/issues/276), the #275 HIGH-02 boundary, and implementation/tests at committed PR HEAD `f836d2e6b4824f3c691a36667943c940228d887f`. The nine-file worktree count and every “at PR HEAD” claim in this historical assessment refer to that earlier revision only. Current PR metadata, thread state, and worktree findings are summarized at the end of this document; do not carry old counts or “worktree-only” labels forward without checking the current head.

Status terms used here:

- **Confirmed gap at PR HEAD** means the committed source, docs, or test suite demonstrably omits a stated contract or regression assertion. It is not a claim that every customer flow has failed in production.
- **Implementation present; verification pending** means relevant guards or behavior exist in source and/or partial tests, but do not yet prove the associated acceptance criterion end to end.
- **Decision/verification required** means the issue leaves a product or service decision open, or the needed environment/evidence is not available. Do not silently select a currency amount, provider capability, or contract.

### Confirmed gaps and decision-dependent gaps

1. **W1/W4, fresh MXN readiness — no inferred values; capture is available; checkout gating remains.** At PR HEAD, migration `drizzle/0023_store_currency_profile.sql` assigns `MXN` to a pristine install but seeds only the `USD` shipping policy. The existing owner Currency Settings page exposes per-currency free-shipping threshold and standard-shipping inputs. The owner explicitly chose not to seed MXN values and not to make policy absence a go-live gate; `getCheckoutPageReadiness` still blocks checkout without an active-currency policy. Worktree PostgreSQL tests cover owner policy entry, non-blocking currency lock, and an MXN variant→cart→checkout→order/payment→Conekta request using a synthetic test-only policy. That path does not combine pristine migration with checkout and is not real-provider evidence. Do not copy USD amounts into MXN.
2. **AC4/W6, browser drawer amount source — confirmed gap at PR HEAD; coordinate with #275.** The drawer provider persists PDP-supplied `unitPriceInCents` and option deltas in browser storage after the server action. The action returns the saved currency and line ID, not a complete authoritative line/total snapshot. Server cart/checkout totals come from persisted variant/options data. A stale product render can therefore leave the drawer showing an amount different from the server cart/checkout. #275 HIGH-02 owns the broad authoritative line/state reconciliation; #276 must coordinate a currency-specific parity test and consume the shared server snapshot rather than duplicate HIGH-02.
3. **AC4/W6, shared Money component — confirmed contract gap at PR HEAD.** Product, catalog, cart/drawer, checkout, order-history/confirmation, and several admin surfaces call the formatter directly; the shared `Money` component is only used by a subset of those surfaces. #276 W6 explicitly calls for the shared component, and its currency is now a required explicit prop. Complete the agreed UI migration and maintain the generated inventory/spec if the component contract changes.
4. **W3 and the narrow #275 overlap, first-cart identity/booking add — confirmed concurrency/atomicity gap at PR HEAD.** `getOrCreateGuestCart`/`getOrCreateUserCart` use an unlocked read-then-insert, while the identity advisory lock is used by the separate first-item path. The browser booking add commits `getOrCreateGuestCart` before its booking-line transaction, so a rejected first add can leave an empty cart; the separate API first-item path is atomic. Keep any correction limited to one shared identity lock and atomic first-item creation (including the first booking line) if #280 retains that promise. Do not pull #275’s full drawer reconciliation, stale/out-of-order mutation recovery, or general feedback behavior into this slice.
5. **W4/W7, missing-provider documentation — confirmed docs gap at PR HEAD.** `docs/domains/payments.md` says missing credentials still bind a new pending order and reserve stock; committed checkout code rejects a new attempt before order creation/reservation, while an already-pending order retains its provider binding/reservation. Correct the docs to distinguish those cases. A correction exists only in the dirty worktree, not in PR HEAD.
6. **W3/W5/W7, two review-test assertions — confirmed test-quality gaps at PR HEAD.** The unsupported-EUR storage fixture is invalid in other required fields, so it can be rejected before currency validation; the Stripe compaction test checks the total but not every serialized product/shipping/tax line amount and quantity. The corresponding test changes exist only in the dirty worktree. Keep these as tests, not production-behavior findings, unless a stronger test exposes a runtime defect.

### Implemented paths whose acceptance evidence is still incomplete

| #276 criterion / work item | PR HEAD review and remaining evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **AC1 / W1–W5**            | Currency profile, product/cart compatibility guards, order snapshots, provider selection, and explicit amount/currency checks are present in source. Existing fresh-database coverage proves the pristine-profile MXN default and a legacy unconfigured profile. The worktree adds a real-PostgreSQL MXN variant→cart→checkout→order/payment→Conekta-request path using a synthetic test-only policy; it does not combine the pristine migration state with that flow or contact a real provider. The active-currency policy remains a checkout prerequisite but not a go-live gate. |
| **AC2 / W2–W4**            | Product write paths contain currency checks, and checkout validates provider/store capability before new-order side effects. No focused real-PostgreSQL regression currently proves an MXN-only variant is rejected in a USD store through both add and checkout with unchanged order, inventory, payment, and cart state.                                                                                                                                                                                                                                                           |
| **AC3 / W3–W4**            | Cart summarization validates line currency before summing, and service paths guard mutations/merge. Add integration cases for a deliberately mixed/legacy cart, subtotal read, checkout, and cross-currency guest merge; assert neither denomination is totaled, relabeled, or partially merged.                                                                                                                                                                                                                                                                                     |
| **AC4 / W6**               | Headless cart projections and server-side currency checks exist, but the client drawer is still display-only state sourced from PDP inputs. There is no currency-aware browser/API/drawer parity proof. The broad server-state reconciliation and mutation recovery remain #275 HIGH-02.                                                                                                                                                                                                                                                                                             |
| **AC5 / W1/W4**            | At PR HEAD, the profile update service rejects currency changes when `currencyLockedAt` is set, and go-live locks the profile in its transaction. The worktree now implements an owner-only audited post-live override that preserves the lock timestamp and requires separate authorization plus price review. Focused PostgreSQL tests cover role denial, audit before/after, stale concurrent revisions, no seeded target policy, and unchanged historical order/payment snapshots. These are still worktree-only; full AC5 evidence and a clean review remain outstanding.       |
| **AC6 / W5/W6/W7**         | Partial coverage exists: USD/MXN formatting, fresh-MXN/legacy-null migration cases, unsupported-provider currency, and parser behavior for missing webhook money. The worktree now adds signed Stripe and Conekta wrong-currency/wrong-amount success-event tests that assert order, payment, replay-ledger, and inventory state are unchanged; PR HEAD still lacks them, and broader malformed-event/retry/browser-locale evidence remains open. No authorized Stripe/Conekta sandbox evidence is recorded.                                                                         |
| **W2/W7**                  | Catalog service/import validation and currency-aware UI are present, but add a compact write-path matrix covering manual create/edit, import preview/commit, omitted currency, incompatible currency, and inactive legacy variants, including no-write assertions for rejected changes.                                                                                                                                                                                                                                                                                              |

**#275 HIGH-02 coordination rule:** drawer reconciliation, server line IDs, authoritative quantities/prices/option deltas/totals, restored-state validation, lost/out-of-order mutation recovery, accessible feedback, and full-cart/drawer reconciliation belong to #275. #276 AC4 still requires browser/headless consistency **including drawer totals**, so link the acceptance evidence and do not claim AC4 complete until the shared #275 contract is available and the MXN/USD parity test passes. The only narrow overlap retained here is first-cart identity serialization/atomic first booking add when necessary to satisfy #280's explicit first-item commitment.

## Step-by-step remediation plan (not yet applied to PR HEAD)

1. **Apply the recorded currency-policy decisions and preserve the #275 handoff** (AC1, AC4; W1, W4, W6). Keep supported currencies USD/MXN, the fresh-store MXN currency default, legacy-owner reconciliation, and no FX conversion. Do not seed MXN shipping amounts: the owner can enter policy through the existing currency-settings fields. Checkout still requires an active-currency policy, but policy absence does not block go-live. The worktree's audited override does not alter or seed policy data; an owner may save it separately, and checkout remains blocked until the active policy is configured. Keep AC4 blocked until #275 supplies the authoritative drawer snapshot and shared parity test; do not duplicate that scope here.
2. **Finish and prove the profile/migration contract** (AC5/AC6; W1). Review migrations `0023`–`0026` against fresh and existing installs and the expand-release process. Test a pristine install (including the governance bootstrap row) receives the MXN currency default without an MXN shipping policy; a non-empty legacy install remains unconfigured until owner confirmation; owner currency/policy changes are audited and revision-checked; go-live rejects an unconfigured currency but does not require a shipping policy; checkout rejects missing active-currency policy; and the approved post-live owner override is audited, price-confirmed, and race-safe. No policy-value migration is expected; do not invent one.
3. **Close every product-price write path** (AC1/AC2/AC6; W2). Trace admin create/edit, catalog service, import preview and commit, and any public/headless write surface. Enforce the explicit store-currency policy without amount relabeling; specify whether omitted currency is safely derived from the explicit profile or rejected. Preserve only unchanged, inactive legacy variants. Add real-DB tests for USD and MXN valid writes, omitted/unconfigured/mismatched writes, import rejection/commit, and unchanged rows after rejection.
4. **Enforce cart invariants and first-cart identity** (AC1–AC4; W3). Test add/update/read/subtotal/guest merge against variant, store-profile, and stored-cart currency before summing. Reject mixed/legacy-incompatible carts without partial totals or FX conversion; keep option deltas in the same denomination. Serialize first-cart creation consistently across guest/user get-or-create and first-item add; make the first browser booking cart+line atomic with reservation ownership checked in that transaction. On a proven rollback, persist neither empty cart nor line; keep ambiguous commit/booking compensation behavior conservative. Use independent PostgreSQL sessions for duplicate-cart races. Coordinate the narrow identity-lock change with #275's duplicate-cart finding, but do not implement its broader synchronization work twice.
5. **Make checkout/shipping/order snapshots one transactionally consistent boundary** (AC1/AC2/AC5/AC6; W4). Under the documented profile → identity → cart/booking lock order, resolve the active currency and its approved shipping policy once, validate all lines/provider capability, and derive shipping, tax, order lines, totals, and idempotency from one authoritative snapshot before reservation/order/payment side effects. Race a profile/policy edit against checkout using independent DB sessions. Assert unsupported currency/provider and missing policy failures leave cart/order/payment/inventory/booking state unchanged; prove retries reuse immutable pending snapshots and historical order/payment money is never rewritten.
6. **Close provider request and signed-webhook evidence** (AC1/AC2/AC6; W5). Verify the USD/MXN provider capability matrix before order creation. Assert each outbound serialized line's name/amount/quantity and the independent request total/currency match the persisted order exactly once (including option deltas, tax, and shipping). For Stripe and Conekta, sign missing, malformed, wrong-currency, and wrong-amount success events; assert rejection occurs before replay-ledger, payment, order, inventory, or booking writes; then prove a corrected event with the same event ID can be processed and a valid duplicate is idempotent. Run authorized provider sandbox tests when available; fixtures/stubs prove only their stated fidelity and never authorize live charges.
7. **Complete the UI/API currency contract without absorbing #275 HIGH-02** (AC1/AC4/AC6; W6). Reuse `Money` with explicit amount/currency for PDP/catalog, full cart, drawer lines/progress/subtotal, checkout, order confirmation/history, and relevant admin money surfaces; display localized unavailable-price copy for unknown currency. Ensure locale changes formatting only, never denomination. Consume the shared authoritative server cart response once #275 supplies it, then compare browser drawer, full-cart, checkout, and headless API line/option/subtotal/shipping eligibility for USD and MXN. Add an accessible stale-cart/mismatch assertion. If #275 is not complete, mark AC4 blocked rather than treating a formatter-only change as parity.
8. **Update docs, run the full evidence matrix, and close only with artifacts** (all ACs; W7). Correct the missing-provider contract in `docs/domains/payments.md`; synchronize README, DOMAIN-MAP, migrations/API/setup guidance, `docs/architecture/INTEGRATIONS.md`, and the design-system docs per ADR-030. Add criterion-linked tests and exact commands/results to the issue/PR evidence. Run focused units, real-PostgreSQL integrations, typecheck/lint/build, catalog/design-system checks if touched, and focused plus full E2E. Gate 6 is still an unknown hosted failure until its report is read or the exact CI gate is rerun successfully. Keep fail-closed no-provider behavior: a no-provider browser test should assert the unavailable/disabled state and retained cart; successful checkout/consent browser journeys require an explicitly guarded test-only provider fixture, never placeholder credentials or a production fallback. Record any Mailpit/MinIO/provider-sandbox fidelity limits and do not claim unrun service parity.

## Previously catalogued inline findings — 33 scoped dispositions (original assessment)

These dispositions were written against the historical `f836d2e` assessment. They are scope decisions, not proof that the AC/W matrix passed, and their original “current/outdated” labels are superseded by the exact status refresh at the end of this document. Any fix present only in the current dirty worktree is not a PR-head fix. No review thread has been replied to or resolved.

**Historical CodeRabbit count:** reviews `6318812941` and `6318816874` together covered 23 inline findings at that earlier head. A later review (`6320207297`, commit `61f00d6`) adds further architecture findings and newer comments; see the current reconciliation section below.

| Comment ID   | Finding (short)                                              | Scope/disposition                                                                                                                                                                                                                                                                                                   |
| ------------ | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `4901074445` | Document currency profile and legacy upgrade                 | #276 W1/W7; **source present at PR HEAD; verify** the current README, DOMAIN-MAP and migration guide (fresh MXN install, explicit legacy-owner reconciliation, and cart/order currency contract).                                                                                                                   |
| `4901074484` | Clear drawer after full-cart recovery                        | #275 HIGH-02; **source present at PR HEAD; verification pending**: the recovery button clears provider state/storage only after the server action succeeds. No broader drawer work here.                                                                                                                            |
| `4901074555` | Synchronize required-currency design docs                    | #276 W6/W7; **source present at PR HEAD; verify** the current design-system spec, component catalog and theming spec.                                                                                                                                                                                               |
| `4901074581` | Make unconfigured currency actionable before go-live         | #276 W1; **source present at PR HEAD; verification pending**: setup displays the prerequisite and the action redirects with a currency-settings link if the profile changes before commit.                                                                                                                          |
| `4901079382` | Use MXN Conekta integration fixtures                         | #276 W5/W7; **source present at PR HEAD; verification pending**: both current Conekta webhook tests use explicit MXN order snapshots.                                                                                                                                                                               |
| `4902372993` | Apply shipping readiness only to new attempts                | #276 W4; **source present at PR HEAD; verification pending**: a replayable order is not blocked by current shipping readiness.                                                                                                                                                                                      |
| `4902373014` | Run booking availability on the reservation transaction      | #276 currency-lock regression; **source present at PR HEAD; verification pending**: availability receives the reservation transaction rather than opening another pooled connection.                                                                                                                                |
| `4902373030` | Surface currency prerequisite in legal-settings action       | #276 W1; **source present at PR HEAD; verification pending**: the action maps `currency_unconfigured` to a dedicated form state and settings link.                                                                                                                                                                  |
| `4902373048` | Make missing-field Stripe fixtures otherwise valid           | #276 W5; **source present at PR HEAD; verification pending**: each fixture has a valid HTTPS URL and omits only the field under test.                                                                                                                                                                               |
| `4902373054` | Make wrong-currency response reach service comparison        | #276 W5; **source present at PR HEAD; verification pending**: the wrong-currency fixture has a valid HTTPS URL and explicit amount.                                                                                                                                                                                 |
| `4903146898` | Document migration-0026 booking cutover recovery             | Outside #276’s currency contract; **defer** as booking migration/cutover documentation. Do not add a booking-data recovery procedure to this PR.                                                                                                                                                                    |
| `4903146907` | Do not claim cart unchanged after unknown mutation outcome   | #275 HIGH-02 lost-response recovery; **defer to #275**.                                                                                                                                                                                                                                                             |
| `4903146912` | Show native cart-form mutation failures                      | #275 HIGH-02 accessible mutation feedback; **defer to #275**.                                                                                                                                                                                                                                                       |
| `4903146919` | Direct signed-out booking buyers to sign in                  | Booking-specific PDP/auth UX; **out of #276**.                                                                                                                                                                                                                                                                      |
| `4903146923` | Document `booking_cart_add_failed` recovery                  | Booking API contract, not currency API behavior; **out of #276**.                                                                                                                                                                                                                                                   |
| `4903146926` | Remove cart line after unordered booking cancellation        | Booking lifecycle; **out of #276**.                                                                                                                                                                                                                                                                                 |
| `4903146931` | Reconcile pending orders with no provider session            | Booking/payment-attempt recovery (Major); **out of #276**. Do not introduce age-based order/hold cleanup.                                                                                                                                                                                                           |
| `4903146935` | Preserve known rollback result if booking compensation fails | Booking hold compensation semantics; **out of #276**.                                                                                                                                                                                                                                                               |
| `4903146943` | Read cart line and booking link from one snapshot            | Booking/cart-link consistency under expiry; **out of #276**.                                                                                                                                                                                                                                                        |
| `4903146950` | Release owned hold after variant preflight rejection         | Booking hold lifecycle; **out of #276**.                                                                                                                                                                                                                                                                            |
| `4903146954` | Share identity lock across first-cart paths                  | **Worktree patch only; not in PR HEAD.** The local transaction-lock change addresses the narrow first-cart race, but #280 still needs the change included and reverified; coordinate with #275's duplicate-cart scope and leave drawer reconciliation to #275.                                                      |
| `4903146957` | Reject PATCH of expired booking hold                         | Booking lifecycle/API behavior; **out of #276**.                                                                                                                                                                                                                                                                    |
| `4903146961` | Validate restored `selectedOptions`                          | #275 restored drawer-state reconciliation; **defer to #275**.                                                                                                                                                                                                                                                       |
| `4903150637` | Correct missing-credential payment docs                      | #276 W4/W7; **worktree patch only; not in PR HEAD**. At PR HEAD, `docs/domains/payments.md` incorrectly says missing credentials create/bind a pending order and reserve stock. Distinguish a new attempt (fails before order/reservation) from an already-pending order (retains its stored provider/reservation). |
| `4903150640` | Document HTTP 422 for unsupported provider currency          | #276 W5/W7; **source present at PR HEAD; verify** the current payment guide and API error table.                                                                                                                                                                                                                    |
| `4903150643` | Atomically create browser cart and first booking line        | **Worktree patch only; not in PR HEAD.** The local browser-booking path moves cart creation and reservation-owner verification into the transaction; include and reverify it against the PR's first-item commitment. Keep the cookie-backed guest cart and no-empty-cart/no-line rejection invariant.               |
| `4903150646` | Coordinate booking cancellation with payment settlement      | Booking/payment lifecycle; **out of #276**.                                                                                                                                                                                                                                                                         |
| `4903150649` | Make booking/order email work survive webhook response       | Post-settlement job durability, not currency/webhook amount validation; **out of #276**.                                                                                                                                                                                                                            |
| `4903150653` | Enforce global ownership of alias-only payment IDs           | Payment-alias/ledger ownership invariant; **out of #276** as currently defined. Keep the comment unresolved for a separate payment-ledger task; do not silently expand #280.                                                                                                                                        |
| `4903150655` | Reconcile terminal status when historical rows are linked    | Payment-ledger status reconciliation; **out of #276**. Preserve immutable money snapshots; defer the status repair.                                                                                                                                                                                                 |
| `4903150657` | Release reservation for full refund before settlement        | Refund/order/booking lifecycle; **out of #276**.                                                                                                                                                                                                                                                                    |
| `4903150660` | Test unsupported currency on an otherwise valid stored line  | #276 currency-restoration regression; **worktree patch only; not in PR HEAD:** the local test clones a valid cart line, changes only `currency` to EUR, and asserts the valid line survives while the unsupported one is rejected.                                                                                  |
| `4903150662` | Assert each compacted payment line amount                    | #276 W5 outbound amount invariant (also overlaps #275 R-01); **worktree patch only; not in PR HEAD:** the local test adds exact product/shipping/tax line name, amount, and quantity assertions while keeping the total assertion separate.                                                                         |

### Deferred #275 findings

No changes are planned for `4903146907`, `4903146912`, or `4903146961`; these directly exercise #275’s lost-response feedback, full-cart mutation feedback, and restored drawer state. `4901074484` is also a #275 drawer-state finding, but the current recovery button already satisfies it. The accepted identity-lock slice (`4903146954`) is limited to the explicit first-cart concurrency/atomicity boundary described above.

### Other out-of-scope findings

The booking lifecycle, booking API documentation, post-payment email durability, payment alias ownership/status reconciliation, and refund findings above remain genuine follow-up candidates. They are not rejected as bugs; they are excluded because #276 does not authorize the larger booking/payment-ledger lifecycle work. Keep their review threads unresolved until the appropriate follow-up scope is accepted.

## Previously outdated-thread checks — 16 source dispositions (original assessment)

At the historical assessment these comments were marked outdated in GitHub. The dispositions below are source checks from that revision only, not current thread state, behavioral test evidence, or a reason to resolve a thread by themselves.

| Comment ID   | Current check / disposition                                                                                                                                                                                                                                                                                                                                                                       |
| ------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `4901074461` | The proposed `0025_require_explicit_money_currency` contract is not journaled; current 0023–0026 migrations are expand changes. README and migration guide explicitly defer any default-removal contract until currency-aware writers are live. No migration change.                                                                                                                              |
| `4901074464` | Non-owner contact-owner guidance is present in both product creation and edit notices.                                                                                                                                                                                                                                                                                                            |
| `4901074467` | A current `getCart` currency failure selects blocking recovery; a query-string error is only a notice after a successful load, and recovery replaces the URL with the clean localized cart path.                                                                                                                                                                                                  |
| `4901074529` | Drawer checkout eligibility uses current cart state, not an unrelated add error.                                                                                                                                                                                                                                                                                                                  |
| `4901074538` | Cart error mapping distinguishes stock, unavailable item, booking, currency and mutation failures.                                                                                                                                                                                                                                                                                                |
| `4901074578` | Product editing permits an unchanged, inactive legacy-currency variant while rejecting reactivation/repricing/relabeling.                                                                                                                                                                                                                                                                         |
| `4901079378` | Checkout binds the selected provider before the remote provider request.                                                                                                                                                                                                                                                                                                                          |
| `4901079390` | Current persistence matches explicit historical aliases and does not enforce one payment row per order; historical IDs and money snapshots are retained.                                                                                                                                                                                                                                          |
| `4901079406` | The add action returns the server-saved currency; the provider compares it with both the rendered store currency and item currency before writing a display-only line.                                                                                                                                                                                                                            |
| `4902372996` | `CartRecoveryButton` receives a typed clear-action prop; no client import of the action remains.                                                                                                                                                                                                                                                                                                  |
| `4902372998` | Cart drawer items and logic are extracted; `CartDrawer` is now below the cited 250-line threshold.                                                                                                                                                                                                                                                                                                |
| `4902373002` | **Confirmed W6 contract gap at PR HEAD; local patch only:** checkout calls `@/lib/money` directly and imports `StoreCurrency` from `@/modules/*`; use the shared `Money` component with a presentation-level `currency: string` while route validation remains authoritative. A dirty-worktree change addresses CheckoutForm only; the other currency surfaces and AC4 drawer parity remain open. |
| `4902373004` | Booking picker recovery copy uses `useTranslations("BookingPicker")` and both locale catalogs.                                                                                                                                                                                                                                                                                                    |
| `4902373005` | A resolved `false` add releases/reports a definitive failure; a thrown/ambiguous add is caught as outcome-unknown and does not release or retry the hold.                                                                                                                                                                                                                                         |
| `4902373022` | A new attempt requires a configured currency-compatible provider before order creation; an existing bound order retains its provider and cannot silently switch.                                                                                                                                                                                                                                  |
| `4902373041` | Restored option deltas use safe-integer validation and signed values; unit prices remain nonnegative.                                                                                                                                                                                                                                                                                             |

## Earlier narrow implementation sequence (worktree-only; superseded by the AC/W plan above)

This sequence records the previous comment-scoped patch plan. Its five changes were made in the dirty worktree and locally verified, but are not present in PR HEAD. It is retained for history and must not be used as a claim that #276 is complete.

1. **Checkout display boundary (outdated `4902373002`, #276 W6).** Replace direct formatter use in `CheckoutForm` with the shared `Money` component; make its prop presentation-level (`currency: string`) and keep `StoreCurrencySchema` validation in the route. Extend the existing checkout-form rendering test to assert the explicit MXN currency marker/output. No pricing logic changes.
2. **First-cart identity serialization (`4903146954`, narrow #276 overlap).** Add one helper for identity-scoped PostgreSQL advisory transaction locks. Use it in guest/user get-or-create, identity-based first-item add, and user-cart creation during guest merge. Keep existing profile → identity → cart/booking order in priced mutations. Add real-PostgreSQL integration coverage for concurrent user get-or-create/first add and guest get-or-create; assert one cart per identity and that the returned IDs converge.
3. **Atomic browser booking first-add (`4903150643`).** Extend the identity-based guest-session add path to accept a booking reservation whose owner is verified/locked in the same transaction. Change `addToCartAction` to use that path directly instead of committing `getOrCreateGuestCart` before `addItemWithResult`. Add integration coverage for successful linkage and an out-of-stock rollback proving no empty guest cart/line persists. Keep compensation restricted to the existing proven-rollback wrapper; do not broaden booking cancellation semantics.
4. **Payment documentation correction (`4903150637`).** Replace the inaccurate missing-credential paragraph in `docs/domains/payments.md` with the new-attempt versus already-pending-order distinction, consistent with `createCheckoutSession` and the following failure-handling section. Leave the already-correct 422 section unchanged.
5. **Regression test quality (`4903150660`, `4903150662`).** Make the EUR storage fixture valid except for currency and assert the supported line remains; assert exact compacted Stripe product/shipping/tax line amounts and quantities as well as the independently reconciled total.
6. **Self-review and verification.** Review the full diff against #276/#275 boundaries, run focused unit and PostgreSQL integration tests, static/lint/format and relevant UI/catalog audits, then run the broadest available verification and affected browser tests. Record real service fidelity and any environment limitation. Do not claim the prior hosted Gate 6 failure is resolved without a passing Playwright run; run `49085284677` had an unresolved Gate 6 failure whose specific test was not recoverable.

## Earlier narrow-slice verification plan (worktree-only)

The following commands/results describe the local comment-scoped patch below, not the full #276 remediation or PR-head evidence. Use the ordered AC/W plan above for required issue closure.

- **Unit:** `tests/unit/cart-storage.test.ts`, `tests/unit/payments-outbound.test.ts`, and `tests/unit/iss-202-form-rendering.test.tsx` (plus any new focused test).
- **Integration, real PostgreSQL:** `tests/integration/cart.test.ts`, `tests/integration/booking-engine.test.ts`, `tests/integration/headless-api.test.ts`, and payment/checkout/webhook tests affected by docs/test assertion changes. Run the full integration suite once at completion if services permit. The known local S3rver parity limitation in `tests/integration/catalog-import-upload.test.ts` is not to be weakened or attributed to these fixes.
- **Static/UI:** `npm run typecheck`, `npm run lint`, formatting check on changed files, `git diff --check`, and relevant catalog/design-system checks if their inventory/audited surface is touched.
- **Browser:** run affected checkout/booking Playwright coverage and the repository’s required completion suite where the documented toolchain permits. Hosted Gate 6 failure from run `49085284677` remains a separate unknown baseline until proven otherwise.
- **Migration:** no schema/migration change was part of the narrow local slice. The issue-level plan must revisit migration data only if the approved fresh-store/shipping-policy decision requires it; verify migration compatibility and generated snapshots before doing so.

## Earlier narrow-slice completion criteria (local worktree only; not issue closure)

- Every fix in the implementation sequence has an asserting regression test or a documented docs-only review.
- No incompatible/failed first browser booking add leaves an empty cart, and concurrent user cart creation converges on one cart.
- Checkout renders money through the shared component using an explicit, route-validated currency.
- Payment docs match current behavior; currency tests fail if an invalid fixture or swapped shipping/tax amounts would otherwise mask a regression.
- No deferred #275 or unrelated booking/payment-ledger finding is silently changed or marked fixed.
- All changed files pass required verification, and any unavoidable service limitation/failure is reported precisely.

## Local worktree activity and verification record — 2026-12-12 (not PR HEAD)

### Dirty-worktree changes from earlier turn

- **`4902373002` (#276 W6):** `CheckoutForm` renders its subtotal through shared `Money`; its currency prop is presentation-level `string`, while the checkout route still validates the store currency. The rendering regression asserts the Money marker, MXN, locale, and minor-unit value.
- **`4903146954` (shared first-cart identity):** Added identity-scoped transaction advisory-lock helpers. User/guest get-or-create, identity-based first add, and both sides of guest-to-user merge now share those locks; merge acquires identity keys in stable sorted order. PostgreSQL integration tests hold each lock, prove both lookup and first add wait, then assert they converge on one cart.
- **`4903150643` (atomic first booking add):** Browser booking adds now use the guest-session transaction path, which verifies the authenticated actor and locks/checks the reservation owner inside the cart transaction. The booking integration flow exercises a successful first add; a stock-rejection regression proves the transaction leaves no cart or line and that the existing proven-rollback compensation cancels the hold.
- **`4903150637`:** Corrected missing-provider documentation to distinguish new attempts from an existing pending order bound to an unconfigured provider.
- **`4903150660` and `4903150662`:** Storage test now changes only a valid line's currency to EUR and preserves the supported line; Stripe compaction test asserts exact product, shipping, and tax amounts/quantities plus the independent total.
- No schema or migration files changed. No review-thread replies or resolutions were posted.

### Verification of that local worktree only

- **PASS:** `npm run typecheck`, `npm run lint`, `npm run build` (including its TypeScript stage), changed-file Prettier check, `git diff --check`, `npm run catalog:check`.
- **PASS:** `npm run test:unit` — 156 files, 1,903 tests. Focused currency/UI unit rerun — 3 files, 50 tests.
- **PASS:** Focused real-PostgreSQL integration: cart + booking — 19 tests; headless API — 12 tests. These also passed in the broader integration run.
- **WARN, no new errors:** `npm run audit:design-system` reported `mode=warn`, `newErrors=0`, 2 warnings.
- **PARTIAL:** `npm run test:integration` — 514/537 tests passed; 23 failed. Mailpit at `localhost:8026` and S3-compatible storage at `localhost:9002` were not running (`ECONNREFUSED`), causing email/storage-dependent failures. The full run also had contact-helpdesk assertions outside these edits fail; do not attribute those to this patch without further isolation. The known S3rver policy-parity test must not be weakened.
- **BLOCKED before browser execution (initial attempt):** `npx playwright test tests/e2e/checkout-payment-states.spec.ts` could not launch because the Playwright Chromium headless executable was not installed. This did not identify an application failure; no browser assertions ran on that attempt. Hosted Gate 6 run `49085284677` remains a separate unresolved failure with an unknown test.
- The production build emitted only the existing Next.js `middleware`-to-`proxy` deprecation warning. No migration/schema-drift check was necessary because no schema changed.

### Toolchain refresh and scoped rerun — 2026-12-12

- **Isolated database:** left the already-running embedded PostgreSQL 16.16 process and its existing `commerce` database untouched. Created a new database, `commerce_pr280_scope_20261212`, owned by the local `commerce` role; applied the current migrations, set the disposable CI fixture currency to USD, and ran the documented seeds (including legal seeds). The local production build/app and integration runs used only this new database.
- **Browser:** installed `@sparticuz/chromium@158.0.0` under `/tmp`; its executable reports Chromium 158.0.8127.0. Extracted its shipped shared libraries under `/tmp/libs` and used an ignored, standalone `playwright.local.config.ts`; no tracked Playwright configuration or test was changed.
- **Service substitutes:** started `scripts/sandbox/mailpit-stub.cjs` on `127.0.0.1:8026` and `scripts/sandbox/start-s3rver-stub.sh` (`s3rver@3.7.1`) on `127.0.0.1:9002`. These are limited HTTP/S3-compatible stubs, not real Mailpit, SMTP, or MinIO. They do not establish Mailpit delivery/header behavior or MinIO/cloud presigned-POST policy, CORS, and lifecycle parity.
- **PASS, scoped PostgreSQL/service integration:** 6 files, 18/18 tests: `contact-helpdesk.test.ts`, `booking-reminders.test.ts`, `email.test.ts`, `storage.test.ts`, `booking-email.test.ts`, and `deliverables.test.ts`. This attributes those targeted paths as passing with the substitutes; it does not classify the other failures from the earlier 514/537 full integration run.
- **PASS:** `npm run build` with the same CI-style test environment; only the existing middleware-to-proxy deprecation warning was emitted.
- **PARTIAL, browser:** the previously blocked `checkout-payment-states.spec.ts` now launched and ran 4 tests: 3 passed, 1 failed. The failed “unconfigured checkout lands on confirmation” test reached the checkout page, where the app showed that no provider was configured for USD and rendered the Place Order button disabled. `page.waitForURL(/\/orders\/ORD-/)` therefore timed out before an order was created. This is an application/test expectation mismatch, not a Chromium launch or missing-service failure: the spec expects the no-provider order flow while the current checkout capability guard blocks new attempts without a currency-compatible provider. The test was not weakened or edited; follow-up scope is needed to decide which contract is intended.
- **Not rerun:** the full integration suite (the prior 514/537 result remains the only full-run result), the known MinIO-specific presigned-POST/CORS tests such as `catalog-import-upload.test.ts`, and the full E2E suite. Use real MinIO or CI for provider-parity claims; the S3rver pass covers only the exercised storage read/write paths.

## CI checkout E2E failure diagnosis and proposed test plan — 2026-12-12

### Evidence status

- **Hosted CI:** run `49085284677` has Gates 1–5 passed, Gate 6 failed, and Gates 6b/7 skipped. The Playwright artifact exists, but both the failed-job-log retrieval and `gh run download` returned EOF. Its report contents, exact failed test names, and failure count have not been verified; do not attribute the hosted Gate 6 result to the local reproduction below.
- **Local browser reproduction:** after installing the isolated Chromium toolchain, `checkout-payment-states.spec.ts` ran 4 tests: 3 passed and 1 failed. The “unconfigured checkout lands on confirmation” case saw no USD-compatible configured provider and a disabled Place Order button; its wait for an order URL timed out before order creation. This local result is confirmed for that local revision/config only.
- **Source/test contract mismatch at PR HEAD:** `getCheckoutPageReadiness` blocks a new order when shipping or a compatible provider is unavailable; `CheckoutForm` disables submission; `checkoutService` rejects a new unconfigured-provider attempt before creating an order or reserving stock. The named no-provider browser expectation that proceeds to an order confirmation contradicts that fail-closed contract. This explains the local failure, but is only a candidate explanation for hosted Gate 6. The consent and successful-journey cases must be observed in a fresh run before claiming a common cause.

### Candidate diagnosis (not a hosted Gate 6 finding)

For the local no-provider case, the browser never submits the server action because the disabled button is not actionable. Native `noValidate` only bypasses HTML field validation; it does not enable the control. If the test is changed to submit through a deterministic configured provider fixture, the consent guard still needs to reject missing consent before any order/provider side effect. A successful configured-provider journey creates a hosted payment session and returns its URL; it should not assert an order-confirmation route unless the app's actual redirect contract says so. Do not infer from these source checks that all three checkout specs failed this way in CI.

### Concrete fix plan (not yet implemented)

1. **Keep the intended fail-closed contract.** Do not create a new order or reserve inventory without a configured currency-compatible provider; do not weaken the consent, currency, or side-effect assertions. This matches the checkout service and #276's requirement to reject unsupported payment paths before side effects. The payment-documentation correction exists only in the dirty worktree and is still pending for PR HEAD.
2. **Provide a deterministic provider fixture for successful browser checkout.** Add an explicitly test-only provider adapter/override for the production-server E2E process. It must be enabled only by an explicit CI test switch, report only the selected supported provider as configured, return a valid session whose amount/currency match the order, and never call Stripe/Conekta or use placeholder keys against their real endpoints. Intercept the adapter's HTTPS hosted-checkout URL in Playwright with a deterministic page that returns to the supplied success URL. Keep assertions for browser submission, created order/provider binding/payment snapshot, and the confirmation route; assert the fixture captured the expected request and that no real provider endpoint was contacted.
3. **Run the consent browser case with that configured fixture.** Keep the native-validation bypass and the `consent=consent_required`/visible-error assertions. Also assert that consent rejection creates no order/reservation and makes zero fake-provider calls. This exercises the real browser/server-action boundary without relying on provider credentials.
4. **Make the no-provider browser case assert the actual contract.** Rename/replace the current “unconfigured checkout lands on confirmation” expectation: run it with both provider keys and the test adapter absent; assert the unavailable-provider notice, disabled Place Order button, and preserved cart, and assert no order/stock/payment side effects through a focused PostgreSQL integration assertion if the browser fixture cannot inspect DB state. Do not expect an order URL or an order-page `payment-notice` for this case. Keep the existing headless no-provider assertions as a separate API regression.
5. **Separate the two provider modes in CI and verify both.** Start the production app once with the explicit test adapter for the successful checkout/consent journeys, and once with no adapter or provider credentials for the unavailable-provider case (or use equivalent isolated Playwright configurations). Run the focused checkout specs first, then the full E2E suite. Record the test-adapter guard, HTTP endpoint capture, database side-effect assertions, and actual commands/exit statuses. A passing stub-provider run is test-harness evidence only, not Stripe/Conekta sandbox verification.

No checkout provider/readiness behavior or E2E spec was changed during this diagnosis; the local checkout Money-display refactor is separate and remains outside PR HEAD. The proposed test-harness plan does not claim to fix the hosted Gate 6 failure until the report is recovered or CI is rerun successfully, and it does not treat Mailpit/S3 substitutes as provider evidence.

## Earlier pre-push review — prior worktree snapshot (NOT CLEAN at that time)

Started the required `docs/agent-workflow/WORKFLOW.md` §7 pre-push review
against `origin/main` (`f600c192f461841cb853dea78d0773b8c4db25c8`). The review
cross-checked the complete branch diff summary and existing PR-head assessment,
inspected the current ten-file patch and relevant currency/cart/checkout paths,
and revisited the prior review findings. The PR head is still
`f836d2e6b4824f3c691a36667943c940228d887f`; the branch already contains the
current `origin/main` base. This review found blocking gaps and is **not a
clean full-diff review**; no commit or remote update is authorized by the user's
clean-review condition.

1. **W1 policy capture is owner-configurable; the go-live gate is non-blocking by decision.** The
   owner chose policy capture, not seeded MXN amounts; the existing currency
   settings page accepts an explicit threshold and fee for each currency. Do not
   infer or seed MXN values. The owner explicitly chose to keep missing
   active-currency policy non-blocking for go-live; checkout remains fail-closed
   without it. The owner also approved an owner-only audited post-live
   currency-change override with explicit price confirmation. The worktree now
   implements that override without changing or seeding policy values and has
   focused audit, history, role and concurrent-revision tests; it is not yet part
   of PR HEAD.
2. **AC4/W6 remains incomplete without crossing #275 HIGH-02.** `Money` is used
   in CheckoutForm, but numerous product, cart/drawer, order-history, and admin
   surfaces still call `formatMoney` directly. More importantly, drawer prices
   remain sourced from browser/PDP state rather than the agreed authoritative
   server cart snapshot. Keep that reconciliation assigned to #275; do not
   declare AC4 verified or duplicate its implementation in #280.
3. **The known local checkout browser failure remains unresolved.** The focused
   local run was 3/4: the no-provider checkout test expects an order/confirmation
   although the fail-closed readiness guard disables submission when no
   currency-compatible provider is configured. This is a confirmed local
   test-contract mismatch only, not a diagnosis of hosted Gate 6. Successful
   browser checkout/consent needs the explicitly guarded test-only provider
   fixture in the plan; the no-provider case must assert the unavailable state
   and retained cart. Hosted Gate 6's report is still unavailable.
4. **Documentation claim found and corrected locally.** README previously said
   a shipping policy is required before cart operations. `CartService` requires
   the currency for adding priced lines; the active-currency shipping policy is
   enforced at checkout. README now distinguishes those prerequisites, and the
   changed-file Prettier check plus `git diff --check` pass.
5. **Acceptance evidence is still incomplete.** The worktree now exercises an
   MXN product→cart→checkout→order/payment→Conekta request with a synthetic
   test-only shipping policy, but does not run that path starting from the
   pristine migration state or against a real provider. The matrix still lacks
   rejected cross-currency write/checkout side-effect assertions; mixed
   legacy-cart and currency-safe merge cases; and the #275 drawer/API/full-cart
   parity test. Worktree-only tests also cover post-live audited currency-change
   race/history immutability and signed Stripe/Conekta wrong-currency/amount
   webhook no-write behavior; none are PR-head evidence until included and
   reverified. The local identity-lock and booking-first-add tests cover only
   their narrow overlap and do not close these remaining criteria.

### Review disposition

- **Review result: NOT CLEAN.** Do not commit or push this batch, and do not
  treat earlier local verification as proof that the complete #276 criteria
  passed.
- The narrow local fixes for shared first-cart identity locking, the browser's
  first booking add, payment docs, CheckoutForm Money usage, and the two test
  assertions remain worktree-only. They have not received a clean full-diff
  review or a final full-suite rerun.
- The README correction is an additional local review fix. The changed-file
  Prettier check and `git diff --check` pass.
- No GitHub review comment was replied to or resolved. The read-only PR check
  still shows changes requested. No remote write was performed.
- Nothing in this review identifies the exact cause of hosted Gate 6. The
  unavailable report and the local failure remain separate evidence items.

### Follow-up after owner policy decision — 2026-12-12 (worktree only)

- The owner selected the **non-blocking** option: an active-currency shipping
  policy does not gate GO LIVE. The existing owner Currency Settings screen
  captures per-currency threshold/standard-charge values; checkout continues to
  fail closed until a policy for the active currency is configured. No MXN
  values were seeded, inferred, or copied from USD.
- The worktree implements the selected post-live owner workflow: the locked
  currency selector is available on the owner settings page with separate
  explicit post-live authorization and price-review confirmations; the service
  checks owner role, row lock, revision, and both confirmations, records the
  distinct `store.currency.changed_after_live` before/after audit, preserves
  the lock timestamp, and leaves historical order/payment money untouched. It
  does not alter or invent a shipping policy as part of the currency change.
- Focused verification after these changes: `npm run typecheck`; `npm run
test:unit` (**156 files, 1,904 tests**); PostgreSQL integrations for legal
  admin, checkout, cart, and booking (**4 files, 35 tests**) plus payment/webhook
  integrations (**2 files, 17 tests**), including the synthetic MXN checkout
  round-trip; `npm run lint`; `npm run catalog:check`; changed-file Prettier and
  `git diff --check`; and `npm run build` (pass, existing middleware-to-proxy
  deprecation warning). `npm run audit:design-system` reports `mode=warn`,
  `newErrors=0`, 2 warnings.
- CodeRabbit count reconciled from the read-only GitHub API: the 23 actionable
  findings are split across 13 inline comments on `6318812941` and 10
  continuation comments on `6318816874`. No comments were replied to or
  resolved.
- At that earlier snapshot, this follow-up did **not** clean the §7 review:
  AC4/W6 drawer/server parity remained with #275 HIGH-02, several AC/W evidence
  gaps remained, and hosted Gate 6 was still undiagnosed. The branch was then at
  `f836d2e6b4824f3c691a36667943c940228d887f`; nothing was committed or pushed.

## Current remote refresh and follow-up mapping (read-only)

This section supersedes the earlier review-state counts, PR-head labels, and
“worktree-only” wording above. Those sections remain as historical evidence.

### Current PR, branch, and issue state

- PR #280 is **OPEN / CHANGES_REQUESTED**. Remote PR head is
  `61f00d681ffe28449bcb2782264875c260ee8103`, base is `main`, and the latest
  CodeRabbit review is `6320207297` on that head. The latest check rollup reports
  success for all listed checks, but GitHub reports `mergeStateStatus=DIRTY` and
  `mergeable=CONFLICTING`.
- The local branch is still `arena/bb279584-com`; local HEAD is merge commit
  `c2b01b4e08ab0080d1c18d9bb32bd8791d1c04fa`, with first parent the remote PR
  head and second parent `origin/main` `d5e03550624a7f864f2bab7028643c55a027deda`.
  The remote PR has not received this merge or the dirty worktree patch.
- The issue list currently shows #285–#297 OPEN. No issue was edited and no PR
  review comment was replied to or resolved. No commit or push was made.
- The latest review's three blocking architecture findings were checked against
  the current PR head and local worktree:
  1. **Provider-round-trip cart cleanup:** PR head still clears by cart ID. The
     worktree adds an order-time cart snapshot check and `clearCheckoutSnapshot`,
     which deletes only matching line IDs/quantities and preserves later lines.
     The PostgreSQL regression simulates a second booking being added before
     cleanup, but it is not a delayed HTTP provider response across web/API and
     both providers. #290 remains OPEN; this patch is partial evidence, not R03
     completion.
  2. **Booking cancellation after payment handoff:** the ordinary cancellation
     path remains unchanged. Do not add cart-level hold cancellation here; #292
     owns coordination between booking cancellation, payable orders, and late
     settlement.
  3. **Rollback to pre-provider-binding checkout:** an older build can ignore
     the provider binding and open a second session after an ambiguous reply.
     The current migration guide warns operators not to roll back to a
     pre-0027 checkout while pending/ambiguous attempts remain. Provider-bound
     retry evidence belongs to #289; no old build was deployed or rolled back.

### Latest review comments and the seven omitted inline threads

The planning tables above contain 49 unique comment IDs. Every one still exists
in GitHub; 40 are still open and nine are now resolved. The latest thread query
returned 72 threads total: **47 open** (34 current, 13 outdated) and **25
resolved** (five current, 20 outdated). Seven current/open threads were missing
from the 49-ID plan and are now dispositioned here:

| Comment ID   | Current finding and disposition                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `4904420947` | N-1 cart response/rollback compatibility. The worktree no longer writes NULL to newly created or cleared empty carts; configured currency is persisted, an unconfigured empty cart uses USD only as a compatibility label, and empty rows are synced on read/profile save. The API summary may still return `null` for an unconfigured empty cart by contract. The migration guide prohibits unsafe rollback to a pre-null-aware reader and warns that pre-0027 checkout cannot safely resume ambiguous provider attempts. Dormant legacy NULL rows still require rollback-readiness verification; do not infer or rewrite populated-cart currency. |
| `4904420951` | The browser action now keeps safe-integer/nonnegative validation but lets stock validation decide quantities above 999; the new action unit test covers 1,000 and invalid values.                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| `4904420954` | Checkout 422 now documents the shared `Error` body. The 409 description now names `cart_changed`; OpenAPI/agent-pack and headless guide copy were aligned in the current worktree, with a unit assertion.                                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `4904420957` | Fallback matching is limited to legacy composite IDs (`::`) and `booking:` IDs; a missing persisted UUID no longer mutates a replacement line. PostgreSQL coverage asserts the stale UUID is a no-op.                                                                                                                                                                                                                                                                                                                                                                                                                                               |
| `4904420962` | Releasing an unpurchased booking hold on shopper remove/clear remains **deferred**. Do not cancel provisional holds from generic cart cleanup. It is related to #292, but the current #292 acceptance text focuses booking cancellation; confirm scope or create a separate booking/cart-lifecycle follow-up before implementing.                                                                                                                                                                                                                                                                                                                   |
| `4904420968` | Import preview now uses the shared variant-currency policy, permitting only unchanged inactive historical denominations and rejecting relabel/reprice/reactivation. Integration coverage exercises preview and commit.                                                                                                                                                                                                                                                                                                                                                                                                                              |
| `4904420973` | Product-create UI regression now mocks an MXN profile and asserts MXN is selected, not merely present in the select.                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                |

The latest review body also includes two outside-diff findings (not counted as
review-thread IDs): `UpdateProductSchema` must accept supported historical
EUR/CAD values while the service permits only an unchanged inactive stored
variant; the worktree implements that split and adds unit/PostgreSQL coverage.
The booking-cart POST's 401 response must use the shared OpenAPI `Error` schema;
the worktree adds it and tests it.

### Exact GitHub thread-state reconciliation

These IDs are the complete latest thread result, grouped by GitHub state. No
status below is inferred from the local diff.

- **Open/current (34):** `4901074445`, `4901074484`, `4901074555`,
  `4901074581`, `4902372993`, `4902373014`, `4902373030`, `4902373048`,
  `4902373054`, `4903146898`, `4903146907`, `4903146912`, `4903146919`,
  `4903146923`, `4903146926`, `4903146931`, `4903146935`, `4903146943`,
  `4903146950`, `4903146957`, `4903146961`, `4903150640`, `4903150646`,
  `4903150649`, `4903150653`, `4903150655`, `4903150657`, `4904420947`,
  `4904420951`, `4904420954`, `4904420957`, `4904420962`, `4904420968`,
  `4904420973`.
- **Open/outdated (13):** `4901074464`, `4901074467`, `4901074529`,
  `4901074538`, `4901079378`, `4901079390`, `4901079406`, `4902372996`,
  `4902372998`, `4902373004`, `4902373005`, `4902373022`, `4902373041`.
- **Resolved/current (5):** `4901074544`, `4901074561`, `4901079374`,
  `4901079382`, `4901079408`.
- **Resolved/outdated (20):** `4901074451`, `4901074457`, `4901074461`,
  `4901074476`, `4901074491`, `4901074572`, `4901074578`, `4901074590`,
  `4901074594`, `4901079371`, `4901079387`, `4901079394`, `4901079397`,
  `4901079400`, `4902373002`, `4903146954`, `4903150637`, `4903150643`,
  `4903150660`, `4903150662`.

### Follow-up ownership crosswalk

These tickets are present and OPEN; do not duplicate their scope in #280. The
crosswalk maps findings to accepted follow-ups and records where the current
ticket does not yet cover a related comment:

| Follow-up                   | Findings / boundary                                                                                                                                                                                                                                                                                                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| #285 (parent #275 HIGH-02)  | Drawer/server parity, lost-response recovery, stale restored state and accessible mutation feedback (`4903146907`, `4903146912`, `4903146961`, plus the related older drawer threads). Keep broad reconciliation out of #280.                                                                                                                           |
| #286                        | Retired variant / booking-hold eligibility and safe release on preflight failure (`4903146950`); coordinate expired-hold handling with #301.                                                                                                                                                                                                            |
| #287                        | Storefront promises and shipping/provider availability must match checkout readiness; coordinate with #276 and #285 rather than duplicating drawer synchronization.                                                                                                                                                                                     |
| #288                        | Stripe/Conekta request totals, amount/currency echoes, and ambiguous provider replies (including `4903150662`); the local compaction assertion is not the complete R-01 matrix.                                                                                                                                                                         |
| #289 (R-02)                 | Checkout snapshot/key races, duplicate orders/holds, retry idempotency and preservation of the bound provider. This is the owner for the latest pre-0027 rollback/provider-selection finding.                                                                                                                                                           |
| #290 (R-03)                 | Consume only the purchased snapshot after provider-session persistence; preserve later cart changes and booking links. Current worktree cleanup is partial; all R03 acceptance remains open.                                                                                                                                                            |
| #291 (booking cutover)      | Unlinked legacy booking-cart lines and headless reserve-then-add contract (`4903146898`). **Correction needed before execution:** issue #291 says `0026_booking_cart_item_link`, but the current journal tags the booking-link migration `0028_booking_cart_item_link`; migration 0026 is nullable legacy cart currency. No GitHub issue edit was made. |
| #292 (booking cancellation) | Unordered linked-hold cancellation and cancellation racing a payable order/late settlement (`4903146926`, `4903150646`). Confirm whether shopper remove/clear finding `4904420962` belongs here; otherwise split it out.                                                                                                                                |
| #293                        | Refund-before-settlement and historical payment-row terminal-state reconciliation (`4903150655`, `4903150657`).                                                                                                                                                                                                                                         |
| #294                        | Durable, idempotent webhook-triggered booking/order notifications (`4903150649`).                                                                                                                                                                                                                                                                       |
| #295                        | Signed-out booking guidance and stable booking cart-add/compensation outcomes (`4903146919`, `4903146923`, `4903146935`).                                                                                                                                                                                                                               |
| #296                        | Pending orders with no persisted provider session; reconcile only on definitive provider outcome (`4903146931`).                                                                                                                                                                                                                                        |
| #297                        | Global ownership of payment aliases (`4903150653`).                                                                                                                                                                                                                                                                                                     |
| #301                        | Verify booking-expiry races cannot cancel confirmed holds; coordinate with #286 (`4903146957`) and the cart/booking snapshot concern `4903146943`.                                                                                                                                                                                                      |

Additional routing for older open findings (matching the previous disposition tables): currency/profile, catalog-write, product-currency-selection, 422-contract, and migration-compatibility comments stay with #276; broad cart drawer/readiness/recovery comments route to #285, with storefront policy promises routed to #287. Payment payload totals route to #288, and provider binding/retry comments to #289. Booking-hold eligibility routes to #286; booking-expiry races route to #301. Booking-auth/add-outcome findings route to #295. These assignments do not mean the open comments are resolved.

The one active inline finding without an exact accepted issue is `4904420962` (cancel an unpurchased provisional hold on shopper remove/clear). Confirm whether #292 should explicitly absorb it; otherwise create a distinct follow-up before implementation. All other open findings are mapped above or in the historical disposition tables. Review-thread state remains independent from a source disposition: no thread was resolved just because code now appears in the worktree.

### Current worktree review and verification

The full local worktree diff relative to merge commit `c2b01b4` was reviewed, including all 31 modified tracked files and four untracked files. Scope remains bounded: no broad #285 drawer reconciliation, no booking-cancellation/payment-settlement behavior, and no provider rollback was implemented. The documentation/API additions made during this review clarify the new `cart_changed` 409 response and that successful session persistence removes only unchanged checkout-snapshot lines.

- **PASS:** focused unit rerun — five files, 31 tests (`openapi-spec`, `cart-quantity-action`, `catalog-variant-currency`, `zod4-compat`, `product-create-page`).
- **PASS:** `npm run typecheck`, `npm run lint`, `npm run catalog:check`, changed-file Prettier check (`--ignore-unknown` for SQL), and `git diff --check`.
- **PASS, earlier focused PostgreSQL verification on the fresh isolated database:** 115 tests across 10 integration files; this turn's disposable fresh-database suite also passed all six tests. The focused integration result does not establish the full #276/#275/#288–#297 acceptance matrices or real provider behavior.
- **Known limitation:** repository-wide `npm run format:check` previously failed on 274 files and was not rerun; the current changed-file check is clean. No full E2E/browser or real provider sandbox test was run in this review.

Current status after these checks: PR #280 remains OPEN / CHANGES_REQUESTED and remotely conflicting; the local worktree is still uncommitted. No push, review reply, issue edit, or thread resolution is authorized by this review.
