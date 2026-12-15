# #286 / #288 / #289 / #290 — gap review of PR #341

- **date**: 2026-12-15
- **reviewed**: [PR #341](https://github.com/jtanori/com/pull/341) head `390243e115dc17b8fbbe427add828c03683a9045` (merge-base with `main`: `8bf14128`), its diff vs `main` at `b383f9b4`, and its acceptance-evidence bundles
- **method**: source-level review of the changed cart/checkout/orders/booking/inventory/payments paths and the test inventory, cross-checked against each issue's acceptance criteria and the recorded runs in the evidence bundles. **No new test runs were executed in this review**; all numeric results below are cited from the recorded evidence (SHAs and exits recorded there) and from CI at PR head (green: "Full System Verification", Schema drift, Migration phase/rehearsal, Secret scan, Dependency audit).
- **scope rule**: do not start competing implementations. This file and `issue-comments/` are the review's filing only.

## Coverage matrix (summary)

| Issue | Criterion coverage in PR #341 | Filing |
| --- | --- | --- |
| #286 HIGH-06 (retired variants) | All of 06.1–06.5 implemented (`activeVariants` PDP filter; `requireCompatibleVariant` on add, `lockActiveVariants` on increase and merge; `reserveStock` revalidation `FOR SHARE` before any reservation; booking hold/attach eligibility with `ProvisionalBookingCartAddFailure` compensation; A9 lock order with `pg_locks` witnesses). Red/green probes and suites recorded. | [issue-comments/286.md](issue-comments/286.md) |
| #288 R-01 (totals + ambiguous replies) | R-01.1–R-01.3 verified locally (12/12 totals matrix; typed `payment_pending`/409 for null/malformed/missing-ID/mismatch; same-key recovery). Implementation on `main` via #344. | [issue-comments/288.md](issue-comments/288.md) |
| #288 R-01.4 (session/settlement race + provider evidence) | **GAP — authorized provider-sandbox evidence outstanding.** Local signed-webhook race test exists but proves local behavior only. Filed as [#352](https://github.com/jtanori/com/issues/352) with runbook and evidence checklist ([issue-352-body.md](issue-352-body.md)). | in #352 |
| #289 R-02 (duplicate orders/holds) | R-02.1–R-02.4 implemented (snapshot-bound attempt key, `cart_changed` staleness, `claimCheckoutLines` + dispatch lease, `checkout_reconciliation_required`, settled replay). Probes: `simultaneous unchanged API submits {orders:1, held:1, requests:1, failures:[]}`, lost-reply retry `sameKey:true`. | [issue-comments/289.md](issue-comments/289.md) |
| #290 R-03 (preserve later cart additions) | R-03.1–R-03.5 implemented (consume-once by claimed line IDs, `clearCheckoutSnapshot`, `?placed=1` refetch via `clearCart` → `reconcile()`, no-provider `payment_not_configured` fail-closed for fresh and pending-replay cases, A8 rollback control). Probes green for both providers. | [issue-comments/290.md](issue-comments/290.md) |

Criterion-level detail, with test names, probe outputs and recorded results, is in each `issue-comments/<n>.md` — the exact text intended for the corresponding issue.

## The one gap

**#288 R-01.4 / #276 W5 — authorized Stripe/Conekta sandbox (or staging) evidence.** The PR's own records state it plainly (`reports/gh-288/VERIFICATION.md`: "Authorized provider-sandbox acceptance: Blocked / unverified"; PR body: "Captured payment requests and signed fixtures do not verify merchant accounts"). Per this batch's rule, **local fixtures do not prove provider behavior**; intercepted `fetch` and locally signed events are serialization/persistence proofs only. The authorized run (totals on the wire, session/settlement race both interleavings, same-key recovery at the provider, definitive-vs-ambiguous classification on real HTTP) is filed as [#352](https://github.com/jtanori/com/issues/352). No code change is required for it and none was made.

## Filing limitation (issue comments)

The sandbox's GitHub integration can **create** issues (hence [#352](https://github.com/jtanori/com/issues/352)) but every issue-comment write (GraphQL `addComment` and REST `POST /issues/{n}/comments`) fails with `403 Resource not accessible by integration` — the same limitation `reports/gh-288/VERIFICATION.md` recorded earlier ("issue access needs repository write permission before this evidence can be attached there"). The four evidence comments are therefore kept here as ready-to-post files. Once repository write access allows comments:

```sh
for n in 286 288 289 290; do
  gh issue comment "$n" --body-file reports/gh-286-290/issue-comments/"$n".md
done
```

Do not treat this blocked posting as evidence absence: the evidence exists in PR #341's bundles (`reports/gh-288/VERIFICATION.md` on `main`; `reports/gh-275-recheck/8a76b41/GH-275-REVIEW.md`, `reports/GH-275-REVIEW.md` and `docs/planning/GH-341-REVIEW.md` on the PR head).

## PR-state observations (for the PR branch owner; not addressed here)

- PR #341 is `CONFLICTING` with `main`: its head merges `main` through `8bf14128`, while `main` advanced with #346 (`40de61d4` cart snapshot reconciliation for #285) and #347 (`fd1699cf` FE-SETTLE #316, `01859a1b` payments.md wrap). The same cart/payments surfaces are involved; the PR branch needs another merge of `main` before landing.
- The `CHANGES_REQUESTED` review decision dates from review 6323090608 on `0f6674e6`; the follow-up (findings 1–38 in `docs/planning/GH-341-REVIEW.md`) and the takeover merges landed after it. A re-review/dismissal is the reviewer's call.
- Issue checkboxes (#286/#288/#289/#290) are intentionally left for the #275 combined-acceptance pass; the batch convention keeps issue references non-closing.

## Constraints honored

- No competing implementation: no source or test changes were made.
- No live payments, no provider calls; nothing here claims provider behavior.
- #275 stays open for combined acceptance; #288 must not close on local evidence.
