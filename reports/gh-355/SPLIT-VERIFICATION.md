# Proposed documentation/copy split of PR #358

## Scope and preservation

Owner approved constructing this slice; commit/push still requires diff review.
Main baseline: `a84e0134f89c4a994eb7d61e8155d5b19a6059db`.
Full deferred implementation: `07b44668b7ca599f0af55952b37710cf133c503c`,
verified still at remote `arena/6dc2b44f-com` before constructing the split.
The local branch remains the same; no history reset, branch switch, commit,
force push, merge or PR body change was performed.

The proposed main-relative diff contains only:

- `messages/{en,es-MX}.json`: existing `Checkout.paymentPending` and
  `Pages.contactStoredBody` text. No new keys/placeholders or changes elsewhere.
- `docs/guides/DATABASE-MIGRATIONS.md`: booking-cart-link migration 0028 and
  legacy-worker rollback warning. Main already implements this migration and
  order-aware expiry; its BACKGROUND-JOBS guide already documents the warning.
- `docs/adr/ADR-031-headless-api-and-spec-contract.md`: correct existing cart-ID
  response documentation. Main checkout returns X-Cart-Id, not data.cartId;
  unauthenticated cart-header possession does not authorize user-owned carts.
- This verification/handoff note.

No runtime, schema, dependency, workflow, script, test or other documentation
change relative to main is included. Restoring deferred tests together with their
runtime is not permission to disable tests that main runs. Before publication,
check the main-relative diff rather than the large removal diff against the full
unmerged implementation.

## Local checks on the reduced tree

- Installed exact main lockfile with `npm ci --ignore-scripts`.
- Unit: **175 files, 2,135 tests passed**, including existing i18n guards.
- TypeScript: `npx tsc --noEmit` passed.
- Lint: `npm run lint` passed.
- Main-relative diff whitespace and catalog-key allowlist checks passed.
- Integration, build, browser and CI not rerun for this proposed slice yet.
  No runtime behavior changed; this is not a claim that full verification passed.
- No acceptance issue is completed or closed by this documentation/copy slice.

## Deferred ownership / next-session handoff

Adopt the preserved full head `07b4466`, not this reduced tree, to continue the
storefront work. Reconcile these small corrections with main after they land.
Do not merge #355 as a shortcut around unresolved safety/browser findings.

Deferred units (code, migrations, tests and specifications travel together):

1. Checkout claim migration 0034, order/cart/payment dispatch and recovery,
   including late observations and original-quantity consumption (#289/#290).
2. Guest first-session preparation, lost-response custody, cold-tab serialization,
   cart synchronization/readiness and shipping UI (#275/#287).
3. Inventory retirement/booking attachment and compensation (#286).
4. Private gallery cleanup, imports, worker acknowledgment fencing, retry
   supersession and rollback compatibility (#303 and related findings).
5. Locale routing/build profiles, deployment smoke, theme locking and shell facts.
6. Settings/contact/AI changes and their associated audits/acceptance evidence.

Partial CI output shows repeated shared-helper failures across locale/currency
matrices. Confirm final expected/received/source-line errors before assigning
root causes. Known code/test mismatches include drawer busy/subtotal locators,
unsupported online refresh trigger and absent first-session preparation; the
real-picker assertion failure is not yet established. The prior full runtime's
CI results and reports are not evidence for features shipped by this reduced PR.

Required next steps: owner review of exact five-file main-relative slice; normal
scope-reduction commit/push; revise PR title/body with no deferred closing keywords;
run CI before merge. None of those publication steps has occurred in this note.
