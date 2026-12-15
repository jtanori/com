# Shared storefront: PR #341 review record

Scope: [#341](https://github.com/jtanori/com/pull/341) at `7c55faa`,
[review 6323090608][review] and [its continuation](https://github.com/jtanori/com/pull/341#pullrequestreview-6323098516). This is a follow-up to
[the earlier 20-criterion run](GH-275-COMBINED-ACCEPTANCE.md), not a new
acceptance of #275 or an instruction to resolve threads, close issues or release.
The 35 inline links below go to the **original** comments. The last three
concerns are in the review body. Numbers follow intake order, not severity.

## Three reproduced data-integrity failures

| Failure | How to distinguish it from an unrelated error | Required result after the fix |
| --- | --- | --- |
| **4. Confirmed booking lost to a busy cart** | [Hold the real reservation response][hold] after HTTP 200. Start an increment on a primed drawer, then release the response before the increment finishes. The DB showed two pending holds, only one attached, with the physical quantity already 2. Simply opening a cold drawer can queue a read and miss this race. | Wait to attach the same booking number. Both holds must point to distinct cart lines, the physical line must be 2, and no additional reservation is made. |
| **5. Overlapping checkout snapshots** | [Pause the web provider reply][orders] for quantity 1, increase the original UUID to 2, submit via API, complete the first reply first. Two dispatches bought `[1, 2]`, reserved 3, yet left 1 in the cart. | Reject the overlap with `409 checkout_reconciliation_required` before a second order, hold or provider call. Preserve the genuine increment as 1 under a fresh UUID. |
| **24. Changed-basket retry after cleanup failure** | [Force the remainder insert to roll back][orders] **after** session persistence and retry the changed basket. Previously: 2 orders, 2 requests and 3 reserved units. | Block that retry and withhold checkout and new shipping quotes on all three shopping surfaces. One order, one request, one reservation. The unchanged original attempt can recover the saved redirect. |

The [expand migration](../../drizzle/0034_checkout_line_claim.sql) adds an
internal nullable FK, not a client idempotency parameter. The profile/cart
lock protects the check and claim through order and stock commit. It does
**not** span HTTP. An expired dispatch lease is not a release of the line.
Cancellation permits a new attempt; cleanup by an older attempt cannot
consume its successor's claim. Read the [cutover and rollback requirements](../guides/DATABASE-MIGRATIONS.md#checkout-line-claims-0034)
before switching writers. In particular, the nullable migration cannot assign
ownership retrospectively to arbitrary pre-upgrade, changed carts.

## Findings and checks

All 38 warranted changes. A missing test witness or a stale instruction is
not counted as a separate production incident. `E`, `I` and `U` below mean
[Playwright](../../tests/e2e), [integration](../../tests/integration) and
[unit](../../tests/unit). The [before bundle][before] contains actual failing
assertions; [iteration controls][iteration] include unsuccessful intermediate
fixes. The [final gate record][after] is for the combined code, not just the
individual retests.

| Finding | Assessment and resolution | Check |
| --- | --- | --- |
| [1] | The empty-URL CLI exited 1 on a plain path but 0 under a directory with a space. Compare decoded, resolved paths for maintenance and rollback entry points. | U `storefront-smoke`, CLI subprocess |
| [2] | [Leaving status without remounting][browser] retained the initial route guard. Use the selected segment and protect stale callbacks from reads on status. | E `cart-sync`, same document, zero reads on status, count and subtotal after navigation |
| [3] | [A progressive refusal resurfaced][browser] after a successful edit. Replace the cart URL without its `error` parameter after a confirmed write. | E `cart-sync`, URL, notice and both totals |
| [4] | **Reproduced.** Serialize attachment in the shared provider, not by resubmitting a reservation from the picker. Rapid unrelated writes still get `cart_busy`. | [DB witness][hold], E `cart-sync` |
| [5] | **Reproduced.** Bind original line identity to the order, not just the quantity-sensitive key. Protect guest merge and stale cleanup too. | [Concurrent submissions][orders], I `checkout-dispatch`, `checkout-consumption` |
| [6] | Both settled returns could leave a purchased unit. Complete cleanup for the original order even when a signed event wins before lookup or during provider binding. | [Before][orders], I `checkout-dispatch`, no extra dispatch |
| [7] | A retryable Stripe decline could obscure an open saved session. Retain the signed failure kind across a delayed pending event. Reject conflicting provider, session or URL. | [Initial][orders] and [delayed-event failure][delayed], I `checkout-dispatch` |
| [8] | A dropped reply must not set browser cookies. Use an isolated HTTP context for the upstream response, verify the request session and discard the context. | E `cart-sync`, lost add and attachment |
| [9] | An eventual empty drawer alone missed transient resurrection. Hold reconciliation after delivering the stale reply and observe the quantity through the settled state. | E `cart-sync`, late increment vs removal |
| [10] | Two simultaneous clicks were not proof of contention. Hold session preparation; require one request, one held and one pending Web Lock, and no new cookie before release. | E `cart-sync`, two cold tabs |
| [11] | Counting links could pass with the wrong product. Compare exact language/URL pairs for the PDP. | E `locale-profiles` |
| [12] | Raw session tokens did not exercise the signed cookie contract. Sign seeded browser sessions. | E `locale-profiles`, administrative access |
| [13] | A gallery row is not an inventory of remaining objects. Enumerate the fixture's canonical object prefix, even without a row. | E `product-image-identity`, dedicated MinIO bucket |
| [14] | The seed child could outlive the fixture. Bound it to 15 seconds inside the worker budget. | `disposable-database`, reviewed storefront journeys |
| [15] | Raw environment equality could select the same profile under whitespace. Derive drift from the parsed build profile. | `legal-app`, production profile and release smoke |
| [16] | A rejected seed must fail even with permissive unhandled-rejection settings. Always close the client and set a nonzero exit without dumping DB details. | `seed-reviewed-storefront`, source and fixture lifecycle; no claim of a forced hang |
| [17] | All-numeric random IDs could miss case normalization. Guarantee case-distinct identifiers. | I `cart-transports` |
| [18] | Timeouts did not prove lock contention. Count distinct callers actually blocked by the fixture backend on the user key. | I `cart`, two and three waiters |
| [19] | Clean up the fixture actor's import audits before deleting the actor. | I `catalog-titles` |
| [20] | Printing a helper did not select USD. [Historical reproduction steps](GH-275-COMBINED-ACCEPTANCE.md) now invoke it between migration and seed and specify cluster ownership and the historical count. | Compare with the actual setup order; current count below |
| [21] | A non-empty `THEME_PACKS` replaces rather than appends to configuration. Preserve intended entries explicitly. | [Theme import guidance](../prompts/THEME_IMPORT_PROMPT.md) and pack selection |
| [22] | Bundled example tests cannot verify a new pack. Run the selected pack against its expected preset and inspect server HTML before hydration. | [Wrong-pack control][theme], fresh `atelier-sample` selection and E `theme-override` |
| [23] | Appending or copying a failed gate report could mask exit 17 with 1 or 23. Keep the original gate failure, report secondary errors and fail independently on reporting-only errors. | [Fault injection][orders], U `verify` |
| [24] | **Reproduced.** Require reconciliation for an overlap, not a blind resubmit. Keep the pending path for an unchanged attempt. | [Rollback control][orders], I `checkout-dispatch`, E `checkout-retry` |
| [25] | A redirect alone did not prove failed lease release. Assert the attempted call and trigger SQLSTATE `P0341`. | I `checkout-dispatch` |
| [26] | A rejecting writer could strand its peer during teardown. Await both outcomes and surface collected errors. | I `checkout-retirement` |
| [27] | A generic 500 was insufficient. A sequence witnesses the deferred failure even after transaction rollback; check the row and private object. | I `product-image-cleanup` |
| [28] | One storage error could skip DB teardown. Settle object, queue and product cleanup and report failures together. | I `product-image-contract` |
| [29] | Valid IDs alone did not establish authorization order. Exercise unauthenticated and unauthorized requests with malformed product and image IDs. | I `product-image-contract`, POST and DELETE |
| [30] | Two audit rows did not prove attribution. Match setting, value change and administrator. | I `settings-configuration` |
| [31] | [Five of 80 tests failed][profile] under an English-only build setting. Pin the assumed bilingual profile before dependent imports and restore test state. | U `catalog-browse-filters`, `form-controls`, `contact-newsletter-actions`; 80/80 each with outer `en/always` and `es-MX/never` |
| [32] | An arbitrary rejection could satisfy smoke. Require the injected page-read failure and the terms request. | U `storefront-smoke` |
| [33] | Verify the rejected redirect sentinel is absent from both console streams. | U `storefront-smoke` |
| [34] | Earlier tag calls masked a missing retry. Clear call history and require the successful retry's own invalidation. | U `upgrade-cache-invalidation` |
| [35] | A combined spoof could reject just one field. Test `actor` and `database` separately; neither may reach the write. | U `upgrade-cache-invalidation` |
| [36][review] | **Outside the diff.** Peer tabs could keep a consumed UUID during provider navigation. Notify once at departure while checkout is pending, not just on return. No cart contents or destination in the signal. | [Before][browser], E `checkout-retry`, peer observes the broadcast and empty drawer before return |
| [37][review] | **Architecture.** [Warmed settings][worker] allowed generation after a committed disable or tighter cap. Enqueue and execution each get a fresh DB snapshot for policy, adapter and budget. A read failure cannot authorize generation. | I `ai-deliverables-cost-controls`, including a missing-table fault. No browser refresh required. |
| [38][review] | **Architecture.** A successful storefront smoke did not prove old workers could handle detached objects. Block manual and automatic rollback for any unfinished `product-images` job; serialize new work with the promotion freeze. | [Before][rollback], I `product-image-cleanup`, delayed work, drain, dry run, blocked writer and retained bytes |

## Verification record

### Integrated through #338

`be142c9` combines `50afaf6` with `main` at `937931e` (#338, after #340 and
#342). The [commit, tree and parents][revision] match the [staged tree][identity]
`2aa43d1c6381bcf824782f50c6c7ec9adf5f58d0` used for the verifier and all five
profile builds. The dirty count includes that staged integration and one
untracked issue draft, not part of the commit. The follow-up evidence commit
changes planning and reports only. Timestamps use the runner clock.

| Level | Observed result | Reproduction |
| --- | --- | --- |
| Local verifier | [9/9 passed][after]. 2,272 unit and 861 integration tests, production build and both packs. | `npm run verify` on a fresh DB. See [gate summary][summary] and [post-check][post]. |
| Browser | Starter 228 passed / 3 skipped, Atelier 34 / 2, Editorial 35 / 1. No retries or flaky results. All six skips were pack-specific. | Chromium, one worker. The default run covers both cart currencies and both languages. See [the actual skipped names][after]. |
| Build profiles | [39/39][profiles], including single-hop login redirects for the account and all five personal portal pages, product alternates, both API message catalogs, build/runtime drift and release smoke. | `npm run test:e2e:locales` (five builds, retries off). |
| Portal and checkout | [248/248 tests in 19 files][together]. Also 15/15 each for the account and portal under both Spanish-only profiles. | See the exact commands for [bare][bare] and [prefixed][prefixed] paths with `DEFAULT_LOCALE=en` (the single enabled language wins). |
| Database | [All 34 applied][applied]. Ordered SQL checksums and timestamps, four nullable MFA columns, nullable checkout FK with `ON DELETE SET NULL`, booking constraints and [no drift][drift]. | `npm run db:generate -- --name ci-drift-check`, [phase plans][phase], `npx tsx scripts/check-migration-safety.ts`, `npx tsx scripts/deploy/verify-booking-0021.ts`. |

### Why the integration was repeated

The [first nine-stage pass][previous] on `e368abd` included `main` through
`a90bf1e` (#340 and #342), 2,268 unit and 846 integration tests. The
[profile matrix][earlier-profiles] passed 39/39 on `3aea300`, before four
unit-only changes. In those suites, three API-default checks failed with
Spanish-only pages; two contact redirects failed with a Spanish fallback.
Pinning the assumed starter before imports yielded 95/95 with both
[English pages][outer-en] and [bare Spanish pages][outer-es].

That [earlier database][earlier-db] had 31 migrations. Before the push, #338
landed on `main` and used indices 30–32 for MFA. Keep those three migrations
unchanged. The claim was regenerated from the combined schema as `0034` and
verified on **new** databases, not layered on the private test journal. For
an up-to-date `main` database, the [pending plan][phase] contains only the
checkout expand migration.

The new guard and security actions also bypassed the page profile. On a
bare Spanish site they returned `/es-MX/login` or included the submitted
locale in the path. [Two tests failed][redirects] before applying the canonical
helper. Keep authorization ahead of data access and treat the locale as a hint.
The [page-size gate][size] then measured 251 lines against a 250-line limit.
The account route and its security panel now share the same query type;
the gate is unchanged. The migration checker also correctly refused an
invocation without a database URL. The [connected check][applied] passed.

### Failed and partial runs

- [Initial assertions][before] ran against the original application and
  changing tests only. The first booking browser setup was not conclusive:
  [the primed drawer][drawer] and then [the DB check][hold] captured the lost
  attachment. Provider replies were controlled; DB writes were real.
- [During iteration][iteration] a browser interceptor handled a route twice;
  `THEME_PACKS=not-registered` intentionally disagreed with
  `E2E_EXPECTED_THEME_PRESET=atelier-sample` on a fresh server; a lock
  observation cached inside a transaction missed a waiter. Release the
  interceptor only after the assertions. Check `pg_locks` and the blocking
  backend for the rollback writer. The repeated fence suite passed 95/95.
  A fresh `THEME_PACKS=atelier-sample` run passed. The first shell also left
  test-only profile variables set at the health check; scoping them to a child
  restored the check. The final run used neither
  a pack override nor a preset override for the default site.
- A checkout fixture used a whole-table exclusive lock. The new FK made an
  unrelated insert wait behind that same test, causing three timeouts before
  the run was stopped. The gate now targets the unique idempotency index in a
  **disposable database**; the complete checkout selection passed 216/216.
- A [source guard][registry] still required the cached budget getter (1 unit
  failure). Its replacement requires the uncached policy and budget snapshot.
  A follow-up passed units and integration but was stopped during build for
  compatibility work, not counted as a completed verifier. With #340, six of
  21 tests initially asserted flat import counts. Check the actual typed,
  non-replayed receipt. On the reconciled projection, 282 tests in 18 files
  passed, including structured localized validation failures and image limits.
- The [next full attempt][banner] passed 2,208 unit and 824 integration tests,
  then failed the old `payment_pending` text check, including its retry
  (226 passed, 3 skipped, 1 failed). The two packs passed independently, not
  as a green verifier. Require the whole translated message and the instruction
  to check the order before retrying. The four-case rerun passed without retries.

### Local reproduction and limits

Follow the [sandbox service guide](../guides/SANDBOX-TOOLCHAINS.md). The
[Docker preflight][doctor] failed: Docker missing, no daemon, no `.env.local`,
no container PostgreSQL. No local config was replaced. This run instead used
Node 22.22.3, npm 10.9.8, an owned PostgreSQL 16.16 cluster (local `initdb` and
`pg_ctl`, port 55483), Mailpit 8026/1026, MinIO 9002 with a dedicated bucket
and Chromium 158.0.8127.0 (video disabled). The pre-existing DB on 5433 was
not the verification target. No disposable DBs remained on the verification
cluster, which was stopped after the run.

Use an empty, isolated `commerce` database only. Point both `DATABASE_URL`
and `DATABASE_URL_UNPOOLED` to it. Set `U` to the parent of its `data` directory. With the
local capture services healthy and no provider keys, follow the [CI seed order](../../.github/workflows/ci.yml).
Run `npm run db:migrate`, then run the [guarded USD script][seed] saved as
`currency.cjs` with Node from the repo root, **before** `npm run db:seed`,
`node_modules/.bin/tsx scripts/seed.ts` and `npm run db:seed:legal`. Stop at
any nonzero exit. Never change an existing catalog to fit a test. Use the
34-migration helpers linked here, not the 30- or 31-migration scripts from
earlier captures. Run the [health check][health] before and after; serialize
profile builds and verification
(ports 3000, 3100 and isolated test ports). The paths in the verifier's first
two commands are scratch files: `PRECHECK` holds that health output,
`VERIFY_TRANSCRIPT` is a new log and `CHECK_HEALTH` points to the saved script.
The review bundles use the repository's [evidence helper](../../scripts/capture-evidence.ts)
with recorded commands, start times and exit codes. ANSI and trailing spaces
were removed from captured output.

**Not release approval.** No hosted rollback, deployment, real provider calls
or merchant-account verification. Signed events, simulated provider HTTP and local
rollback dry runs cannot establish merchant capabilities. #288 R-01.4 / #276
W5 still needs authorized Stripe and Conekta sandbox or staging evidence.

[revision]: ../../reports/gh-341-review/through-338/context/GH-341-LOCAL-EVIDENCE.md#command-1
[applied]: ../../reports/gh-341-review/through-338/GH-341-LOCAL-EVIDENCE.md#command-1
[bare]: ../../reports/gh-341-review/through-338/GH-341-LOCAL-EVIDENCE.md#command-2
[prefixed]: ../../reports/gh-341-review/through-338/GH-341-LOCAL-EVIDENCE.md#command-3
[together]: ../../reports/gh-341-review/through-338/GH-341-LOCAL-EVIDENCE.md#command-4
[phase]: ../../reports/gh-341-review/through-338/context/GH-341-LOCAL-EVIDENCE.md#command-5
[drift]: ../../reports/gh-341-review/through-338/context/GH-341-LOCAL-EVIDENCE.md#command-7
[redirects]: ../../reports/gh-341-review/through-338/GH-341-REVIEW.md#command-1
[size]: ../../reports/gh-341-review/through-338/GH-341-REVIEW.md#command-2
[previous]: ../../reports/gh-341-review/GH-341-VERIFICATION.md#command-2
[earlier-profiles]: ../../reports/gh-341-review/GH-341-LOCAL-EVIDENCE.md#command-1
[earlier-db]: ../../reports/gh-341-review/GH-341-VERIFICATION.md#command-1
[identity]: ../../reports/gh-341-review/through-338/GH-341-VERIFICATION.md#command-1
[summary]: ../../reports/gh-341-review/through-338/GH-341-VERIFICATION.md#command-3
[post]: ../../reports/gh-341-review/through-338/GH-341-VERIFICATION.md#command-4
[profiles]: ../../reports/gh-341-review/through-338/GH-341-LOCAL-EVIDENCE.md#command-5
[outer-en]: ../../reports/gh-341-review/GH-341-LOCAL-EVIDENCE.md#command-2
[outer-es]: ../../reports/gh-341-review/GH-341-LOCAL-EVIDENCE.md#command-3
[drawer]: ../../reports/gh-341-review/before/GH-341-REVIEW.md#command-4
[registry]: ../../reports/gh-341-review/registry/GH-341-VERIFICATION.md#command-2
[banner]: ../../reports/gh-341-review/banner/GH-341-VERIFICATION.md#command-2
[doctor]: ../../reports/gh-341-review/through-338/context/GH-341-LOCAL-EVIDENCE.md#command-2
[seed]: ../../reports/gh-341-review/through-338/context/GH-341-LOCAL-EVIDENCE.md#command-3
[health]: ../../reports/gh-341-review/through-338/context/GH-341-LOCAL-EVIDENCE.md#command-4

[review]: https://github.com/jtanori/com/pull/341#pullrequestreview-6323090608
[before]: ../../reports/gh-341-review/before/GH-341-REVIEW.md
[profile]: ../../reports/gh-341-review/before/GH-341-REVIEW.md#command-1
[orders]: ../../reports/gh-341-review/before/GH-341-REVIEW.md#command-2
[browser]: ../../reports/gh-341-review/before/GH-341-REVIEW.md#command-3
[worker]: ../../reports/gh-341-review/before/GH-341-REVIEW.md#command-5
[hold]: ../../reports/gh-341-review/before/GH-341-REVIEW.md#command-6
[iteration]: ../../reports/gh-341-review/iteration/GH-341-REVIEW.md
[rollback]: ../../reports/gh-341-review/iteration/GH-341-REVIEW.md#command-2
[theme]: ../../reports/gh-341-review/iteration/GH-341-REVIEW.md#command-3
[delayed]: ../../reports/gh-341-review/iteration/GH-341-REVIEW.md#command-5
[after]: ../../reports/gh-341-review/through-338/GH-341-VERIFICATION.md#command-2
[1]: https://github.com/jtanori/com/pull/341#discussion_r4906989946
[2]: https://github.com/jtanori/com/pull/341#discussion_r4906989952
[3]: https://github.com/jtanori/com/pull/341#discussion_r4906989962
[4]: https://github.com/jtanori/com/pull/341#discussion_r4906989972
[5]: https://github.com/jtanori/com/pull/341#discussion_r4906989979
[6]: https://github.com/jtanori/com/pull/341#discussion_r4906989988
[7]: https://github.com/jtanori/com/pull/341#discussion_r4906989993
[8]: https://github.com/jtanori/com/pull/341#discussion_r4906989997
[9]: https://github.com/jtanori/com/pull/341#discussion_r4906990001
[10]: https://github.com/jtanori/com/pull/341#discussion_r4906990007
[11]: https://github.com/jtanori/com/pull/341#discussion_r4906990014
[12]: https://github.com/jtanori/com/pull/341#discussion_r4906990021
[13]: https://github.com/jtanori/com/pull/341#discussion_r4906990023
[14]: https://github.com/jtanori/com/pull/341#discussion_r4906990028
[15]: https://github.com/jtanori/com/pull/341#discussion_r4906990037
[16]: https://github.com/jtanori/com/pull/341#discussion_r4906990042
[17]: https://github.com/jtanori/com/pull/341#discussion_r4906990049
[18]: https://github.com/jtanori/com/pull/341#discussion_r4906990055
[19]: https://github.com/jtanori/com/pull/341#discussion_r4906990064
[20]: https://github.com/jtanori/com/pull/341#discussion_r4906996731
[21]: https://github.com/jtanori/com/pull/341#discussion_r4906996732
[22]: https://github.com/jtanori/com/pull/341#discussion_r4906996737
[23]: https://github.com/jtanori/com/pull/341#discussion_r4906996738
[24]: https://github.com/jtanori/com/pull/341#discussion_r4906996739
[25]: https://github.com/jtanori/com/pull/341#discussion_r4906996740
[26]: https://github.com/jtanori/com/pull/341#discussion_r4906996745
[27]: https://github.com/jtanori/com/pull/341#discussion_r4906996750
[28]: https://github.com/jtanori/com/pull/341#discussion_r4906996755
[29]: https://github.com/jtanori/com/pull/341#discussion_r4906996758
[30]: https://github.com/jtanori/com/pull/341#discussion_r4906996761
[31]: https://github.com/jtanori/com/pull/341#discussion_r4906996764
[32]: https://github.com/jtanori/com/pull/341#discussion_r4906996770
[33]: https://github.com/jtanori/com/pull/341#discussion_r4906996773
[34]: https://github.com/jtanori/com/pull/341#discussion_r4906996780
[35]: https://github.com/jtanori/com/pull/341#discussion_r4906996787
