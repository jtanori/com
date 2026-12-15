# Baseline Record (spec 10.3 - preserved before any new work)

Purpose: distinguish pre-existing failures from failures introduced by later
changes. Any new failure must be attributable; any failure recorded here must
not be silently absorbed by later work.

## #285 current-branch baseline (`5da4d79`, 2026-12-14)

- Active branch: `arena/df340ce1-com`, clean at issue start, based on
  `5da4d79ef35e5e37ea579f39104fbcd8168130e7`. Node 22.22.3 / npm 10.9.8;
  Linux x86_64. No `.env.local` existed and `npm run setup` exited at
  `docker not found` before creating one.
- `npm ci` passes (496 packages); npm reports 12 existing audit findings
  (10 moderate, 2 critical). `npm run doctor` exits 1 with the seven expected
  sandbox failures (Docker binary/daemon, `.env.local`, PostgreSQL :5433,
  Mailpit :8026, MinIO :9002); no service was running and no environment file
  was created.
- Baseline `npm run verify`: Gates 1, 2, 2b, 2c pass; Gate 3 passes
  **2,069 tests / 171 files**. Gate 4 cannot be established in the initial
  environment: PostgreSQL on `localhost:5433` is refused, and required
  integration services are unavailable. Vitest reports **58 pass, 114 fail,
  458 skipped / 630 tests** (67 failed suites, 3 passed); build/browser gates
  are not reached. The failure is the missing DB/service setup, not attributed
  to source changes. The generated `reports/FINAL_RELEASE_REPORT.md` was
  restored to its committed version after baseline capture.
- `npm run setup`, `npm run doctor`, `npm run verify`; `npm ci` was run before
  any implementation. Follow `docs/guides/SANDBOX-TOOLCHAINS.md` for the
  documented embedded-PostgreSQL / browser / service-stub fallbacks. Use a
  disposable database and record fidelity limits; no live payments.

## #288 baseline (`5da4d79`, 2026-12-14)

- Branch `arena/9dfcdb04-com`; initially clean. Node 22.22.3 / npm 10.9.8.
- `npm run setup`: exit 1 (Docker absent); `npm run doctor`: exit 1, seven
  missing-stack/environment failures. No `.env.local` created or overwritten.
- `npm ci`: exit 0. Baseline `npm run verify` passed static/catalog/design-system
  and unit gates, then integration failures without a database exceeded the 180s
  command window. Remaining processes were stopped before fallback setup.
- Followed SANDBOX-TOOLCHAINS: owned PostgreSQL 16.16 under `/tmp/gh288`,
  database `gh288`, port 5433; migrations and explicit USD shipping-policy
  fixture followed by demo seed. No existing database was migrated/reset.
- Added regression on unchanged adapters: unit JSON-null test fails with
  `TypeError`; integrated null probes fail in both providers through web and API
  (API 500 rather than 409). See `reports/gh-288/VERIFICATION.md` for results.

## #341 review follow-up

On `7c55faa`, [negative controls](GH-341-REVIEW.md#three-reproduced-data-integrity-failures)
reproduced an unattached booking, overlapping purchases and a duplicate
order on retry after interrupted cleanup. Other failures included a stale
worker budget, rollback with an unfinished private object and an outdated
payment banner check. Integrating #338 also exposed two redirect failures
and an account page over the size limit. [Verification on `be142c9`](GH-341-REVIEW.md#verification-record)
includes these failures and the reruns. The earlier 20-criterion result is
not a claim about live payment accounts.

## #275 combined acceptance and sender test isolation

The [integration through #336](../../reports/gh-275-recheck/2122aa3/context/GH-275-LOCAL-EVIDENCE.md)
passed the nine gates. Its [supplemental email run](../../reports/gh-275-recheck/2122aa3/GH-275-LOCAL-EVIDENCE.md#command-11)
failed 3 of 138 tests. The sender unit test left a cached service pointing
at its mocked transport when later files reused the worker. It was not a
Mailpit outage: [separate runs and all six file orders](GH-275-COMBINED-ACCEPTANCE.md#email-test-isolation)
isolated the failure. On `8a76b41` the same 12 files pass, as do all six
orders without changing the integration assertions. See [the full combined
result](GH-275-COMBINED-ACCEPTANCE.md#verification-record) for the gate, independent checks,
skips and limits. This supersedes the batch-only conclusions below.

## #275 Batch C and combined checks

On `97993f8` (Batch B plus evidence), [new regression checks](GH-275-BATCH-C.md#before-the-change)
exited 1: 13/123 failed after correcting a test fixture. The five original
setup errors are not five provider defects. The browser run failed 10/38:
claiming a benefit on retry, demanding a minimum when the fee was zero and
naming a provider on a demo store. [The same regressions](GH-275-BATCH-C.md#combined-verification)
passed on `c408cfc`. The [nine stages](../../reports/gh-275-recheck/c408cfc/GH-275-VERIFICATION.md#command-2)
and [independent checks](../../reports/gh-275-recheck/c408cfc/GH-275-REVIEW.md)
now both exit 0. These results concern the six follow-ups, not new acceptance
of the entire parent or a live gateway check.

## #275 Batch B and cleanup baseline

[Integration `4fcffe0`](GH-275-BATCH-B.md#verification) passed all nine stages
but the independent review still returned seven failures. [New regressions](../../reports/gh-275-recheck/4fcffe0/regressions/GH-275-REVIEW.md)
failed 22/108 and both browser tests. The [run on `f85847a`](../../reports/gh-275-recheck/f85847a/GH-275-VERIFICATION.md#command-2)
passed all stages, including the new regressions. Only the [three #290 controls](../../reports/gh-275-recheck/f85847a/GH-275-REVIEW.md)
failed in the independent review. These are not part of the standard verifier:
purchasing 1 then increasing to 2 leaves 2 on both the first and second cleanup.
Do not infer full #287 or #275 acceptance from a passing verification report.

## #275 checkout preflight (`c2650c2` + `bf97400`)

The local integration of [#335](https://github.com/jtanori/com/pull/335)
keeps the locale check alongside the database endpoint policy, the checkout
and booking map alongside index `0029`, and both headless API sections. On
this combination the new release test searched for `Six Verification Gates`.
This branch calls that step `Verification gates`. The following run exited 1
(two missing-step failures, 60 passed), then 0 (62 passed) after updating the
[test](../../tests/unit/release-verification-bound.test.ts) to use the actual
step name. The workflow still runs `bash scripts/verify.sh` with a 20-minute
step limit, job timeout of 60 minutes and step-local Mailpit selection.

```sh
node_modules/.bin/vitest run tests/unit/{release-verification-bound,db-url-usage,release-audit-checks,iss-156-access-inventory}.test.ts
```

## #275 Batch A baseline (`4608a4f`)

The parent changed evidence, not product code, relative to `32e0a91`.
[New checks against its original implementation](../../reports/gh-275-recheck/4608a4f/GH-275-REVIEW.md)
exited 1: 16 failures, two passing controls, 20 tests excluded by name. Keep
these distinct from the [first verifier attempt](../../reports/gh-275-recheck/2e8dcee/first/GH-275-VERIFICATION.md#command-2)
on the new implementation: four checkout tests failed because setup did not
wait for the confirmed line. The [supplemental check](../../reports/gh-275-recheck/2e8dcee/GH-275-LOCAL-EVIDENCE.md#command-9)
on `2e8dcee` also exposed an input timing issue on the Spanish cart. In the
[quantity-test rerun](../../reports/gh-275-recheck/2e8dcee/quantity/GH-275-VERIFICATION.md#command-2)
the original drawer test passed only on retry. [Holding a read during Escape](../../reports/gh-275-recheck/2e8dcee/focus/GH-275-REVIEW.md#command-2)
reproduced the failure to return focus to the temporarily disabled opener. See
[the reproductions and reruns](GH-275-BATCH-A.md#how-the-browser-checks-changed).

## #275 post-merge review baseline (`32e0a91`)

On the same [integrated tree](GH-275-ACCEPTANCE-REVIEW.md#recheck-evidence),
`npm run verify` exited 0 (all nine stages) and the separate [cart, booking,
checkout and browser probes](../../reports/gh-275-recheck/32e0a91/GH-275-REVIEW.md)
exited 1. All 12 payment retry pairs matched the saved totals, and editing the
cart before a lost reply no longer duplicated the order in these fixtures.
Use the [six residual failures](GH-275-ACCEPTANCE-REVIEW.md#six-open-criteria)
as the baseline for #285–#290, not the earlier isolated-branch comparison.

## #275 currency integration baseline (`f7ae3b0` + `873d4fd`)

The last pre-merge `npm run verify` on `f7ae3b0` passed nine stages after a fresh
run (an earlier run failed admin list pagination). It used 25 migrations, not the
29 after #280. `npm run setup` and `npm run doctor` still exit 1 without Docker and
`.env.local`. Follow the [sandbox guide](../guides/SANDBOX-TOOLCHAINS.md): isolated
PostgreSQL 16 on 55483, MinIO 9002, Mailpit HTTP 8026 and Chromium, with the
CI-only USD fixture selection after migration and before seeding. Do not reuse
pre-merge acceptance evidence for payment or cart races.

## #275 verification baseline (`0c6222f`, 2026-12-12)

- Node 22.22.3 / npm 10.9.8, Linux x86_64. `npm run setup` exited 1 (no
  Docker); `npm run doctor` exited 1 (Docker binary/daemon, `.env.local`,
  PostgreSQL container/port, Mailpit and MinIO). No `.env.local` was created.
  `npm ci --no-audit --no-fund --prefer-offline` installed 496 packages.
- Used the [sandbox fallbacks](../guides/SANDBOX-TOOLCHAINS.md) and CI test
  settings: owned PostgreSQL 16.16 on :5433, MinIO `RELEASE.2023-08-23T10-07-06Z`
  on :9002, HTTP mail stub on :8026 and Playwright with Chromium 158.0.8127.0
  (no video). Verified database identity and data directory before migrations
  and both catalog/user and legal seeds. The older MinIO rejected lifecycle
  setup without `Content-MD5`; the same `imports/` rule was applied with MD5
  and read back. No claim of SMTP, real Mailpit or payment delivery.
- In a scratch directory with recording `npm`/`npx` executables the original
  `bash scripts/verify.sh` made **20** calls for ten planned commands. Failing
  only the hidden `npm run test:e2e` with 17 still produced PASS, the success
  banner and exit **0**. This is a shell reproduction, not a browser run.
- Pre-change `npm run verify` exited **1** at integration: 1,837 unit tests
  passed; 512 integration tests passed, one failed. `tests/integration/db.test.ts:9`
  requires database `commerce`, not the separately seeded baseline database
  `before275`. This is a fixture mismatch, not a product failure. Use the owned
  `commerce` database for the full gate. The tracked report was restored.
- `npm run build` passed separately. On the same `before275` database, ran
  `npx playwright test tests/e2e/contact-admin.spec.ts tests/e2e/storefront.spec.ts -g 'submitting the contact|can note, reply|submits contact'`
  twice in the same fixed ten-minute window. Run one: 3 passed, exit 0. Run
  two: 2 passed, 1 failed, exit 1. Both storefront attempts timed out at 10s;
  both Playwright error contexts showed **Too many messages**. The shared
  loopback contact bucket went from 3 to 7, the fixed storefront email bucket
  stayed at 1 and no second storefront row was stored. This proves a collision
  in this reproduction, not the cause or enclosing exit of the historical run.
- Separately, `set -e; exit 0` in this runner's headless Bash login shell
  returned **1** even with no app commands. Its standard logout script runs
  `clear_console -q` at shell level 1 (observed exit 1); `bash -ec 'exit 0'`
  in a non-login child returned **0**. This explains a possible outer/inner
  discrepancy, not proof of how the original run was invoked.

## #275 settings baseline (2026-12-12)

- Against the `f21be74` production build and a disposable Next/PostgreSQL
  fixture, `npx playwright test tests/e2e/admin-settings-concurrency.spec.ts --retries=0`
  failed the initial four scenarios (exit 1). In a second tab, changing the
  per-order limit silently put the budget back from 2,157 to 1,267 and wrote
  two untouched defaults. A conflicting edit also showed “Guardado”. With
  `app_settings` temporarily unavailable the form remained editable; an audit
  insert failure displayed a validation error. Both faults were confined to
  the test-owned database and reversed in `finally`.
- With the new uncached snapshot reader but the **old writer**, ran
  `npx vitest run tests/integration/settings-configuration.test.ts -t 'settings concurrency'`
  (exit 1; 1 passed, 3 failed, 23 excluded by filter). Two independent backends
  were observed waiting before releasing the write barrier. Missing row: one
  same-key writer reported `unavailable`, and a disjoint edit failed too.
  Existing row: both conflicting writes succeeded; disjoint writes passed.

## #275 image identity baseline (2026-12-13 UTC)

- On `3024c20` plus the initial expanded regression file, `npx vitest run tests/integration/product-image-contract.test.ts --reporter verbose`
  exited 1 (8 failed / 4 passed). The tests used real PostgreSQL 16.16 and local MinIO,
  not stubbed storage. A barrier on just the fixture product row exposed two waiting writer PIDs.
  Same-case uploads at nine correctly returned 201/422. Different casing returned **201/201**,
  with two object writes and positions `0,1,2,3,4,5,6,7,8,9,9`. Detach/append left a gap at 8;
  a replacement with ten images plus an upload returned 200/201. Import did not wait on the same
  advisory lock. A dashless product ID was accepted. A mismatched row pointing at a different
  fixture product's real object returned **200/204** on GET/DELETE and removed the row and object.
- `npx playwright test tests/e2e/product-image-identity.spec.ts --retries=0` against the prior
  `25e0359` build exited 1: a multipart upload returned the request spelling instead of the
  canonical public path. The fixture used a separate production app, database and object prefix.
- After correcting only lock identity and ownership, `npx vitest run tests/integration/product-image-contract.test.ts -t 'following replacement'`
  still failed (1 failed, 13 excluded, exit 1): a replacement with tied/gapped ranks followed by
  append yielded `0,0,0,4,5,6,7,8,9,9`. This is why append also checks positions under the lock.
- The [first full verifier at `662a29b`](../../reports/GH-275-REVIEW.md) exited 1 at Gate 4
  (1,862 unit passed; 531 integration passed, one failed; build/browser stages not run).
  The 14 gallery cases passed. `booking-engine.test.ts:221` assumed the first available
  collaborator also had the next half-hour free. On the reused local database, a 09:00
  slot was available while the same collaborator's 09:30 slot was still confirmed from
  the 23:43 UTC run. All 10 active Sunday schedules started at 09:00; no leaked midnight
  rule as in [#270](https://github.com/jtanori/com/issues/270). No fixture reset or change
  to booking behavior. The report and wrapper both recorded the failure, not success.

## #275 catalog eligibility baseline (2026-12-13 UTC)

- At `8d825fa` plus the new tests, `npx vitest run tests/integration/catalog-titles.test.ts tests/integration/catalog-storefront.test.ts --reporter verbose`
  exited 1 (5 failed / 25 passed, after correcting a test-only `Response.status` accessor).
  Four spaces produced 201 on admin POST and 200 on PATCH. A valid padded 255-character
  title failed service validation. Eight newer blank rows filled the featured limit; the
  inactive category remained selectable and returned one product. The CSV/JSON import
  preview and commit controls already passed.
- On the preceding production build (`5095292`), `npx playwright test tests/e2e/catalog-promotions.spec.ts tests/e2e/iss-202-forms.spec.ts -g 'empty and all-blank|books-only|blank titles' --retries=0`
  exited 1 (4 failed, 1 passed). In both locales the empty store still advertised two home
  links (`category=apparel`, `q=Architecture`) and two footer filters, including
  `category=apparel&q=digital`. Eight newer blanks pushed the older book off the home page.
  The admin create/edit control already rejected blank input and trimmed valid titles.
- During implementation `npx vitest run tests/unit/catalog-browse-filters.test.ts tests/unit/openapi-spec.test.ts`
  exited 1 (1 failed / 32 passed): a 255-character category slug containing astral characters
  was truncated in the middle of a UTF-16 pair on its way back from a promotion link.
- Review: `npx vitest run tests/integration/catalog-titles.test.ts --reporter verbose`
  exited 1 (1 failed / 5 passed) before splitting public/admin category projections.
  Public search still returned a deactivated category even though filtering by its slug
  no longer returned the product. Both 255-code-point title and filter controls passed.
- Extending the form matrix, `npx playwright test tests/e2e/iss-202-forms.spec.ts -g 'blank titles' --repeat-each=2 --retries=0`
  exited 1 (two failures). An isolated Chromium text input showed `fill("\n")` on a nonempty
  selection retained the previous title, submitting a valid edit rather than a blank. Clear
  that field first and check the actual DOM value before testing native rejection.

### Catalog worker isolation (261d0e8)

The nine stages exited 0 but the English empty-catalog assertion passed only on retry.
`npx playwright test tests/e2e/admin-list-recovery.spec.ts tests/e2e/catalog-promotions.spec.ts -g "existing detail records|retry re-runs|en: empty" --retries=0`
exited 1 (two passed, one failed). The Chromium snapshot showed `Recovered product`
and `Recovery fixture` on the supposedly empty landing page. The app's database is
worker-scoped, not file-scoped; the retry had a fresh worker. Give the catalog its own
worker option and assert the empty precondition without deleting any other suite's data.

### Admin stream hand-off (2ff22f5)

The catalog rerun no longer needed a retry for the empty store. The unrelated
`admin-ops.spec.ts:29` assertion did need one: the `admin-sessions` locator resolved
first to a hidden section, then to two sections. See the [appended run](../../reports/GH-275-VERIFICATION.md).
After applying the [existing readiness check](../../reports/E2E-STREAMING-INVESTIGATION.md)
before strict ops assertions, `npx playwright test tests/e2e/admin-ops.spec.ts tests/e2e/streaming.spec.ts --retries=0 --repeat-each=3`
passed 15/15, exit 0, including the persistent duplicate negative control. No timeout,
retry policy, or production page change. Include these checks in the next full run.

## #275 checkout country baseline (2026-12-13 UTC)

At `1ab7fca`, with the new HIGH-09 tests on the existing checkout code and
production build, the following commands each exited 1. Local services as above;
no outbound payment keys or customer data.

- `npx vitest run tests/unit/checkout-country.test.ts --reporter verbose`:
  19 failed, 11 passed. The length check accepted all 676 A–Z pairs (including
  `ZZ`), digits and unassigned codes. It did not normalize `mx` or trim padding.
- `npx vitest run tests/integration/checkout-consent.test.ts -t HIGH-09 --reporter verbose`:
  3 failed, 17 unrelated skipped. The web action returned an order with
  `not_configured` for missing country. Both shipping and billing rejection
  loops received 200 instead of 400. The initial assertions stopped at the
  first failure without reporting the input. By inspection the first value to
  pass the old two-character rule in that sequence was a tab followed by NBSP.
- `npx playwright test tests/e2e/checkout-country.spec.ts --retries=0`: both
  locales prefilled `MX`. These two tests stopped before submission. Separately,
  the old form used `maxLength=2`; the action defaulted blank to `US` and took
  only the first two characters, so `MEX` could silently become `ME`.

## #275 shared UI baseline (2026-12-13 UTC)

Before changing the theme, media or Card at `3139c33`, used the previous
production build and the new regression cases on the local services above.
Each Playwright command used `--retries=0`. Exit codes below are those of
the individual commands, not the scratch script that continued after failures.

- **HIGH-01:** `npx vitest run tests/unit/theme-activation.test.ts --reporter verbose`
  exited 1 (1 failed / 3 passed). Changing `THEME_PACKS` after registration
  left the installed slots but changed the reported preset. With
  `THEME_PACKS=atelier-sample`, `npx playwright test tests/e2e/theme-override.spec.ts -g HIGH-01`
  exited 1: the conflicting `minimal-mono` cookie won on the server (dark,
  compact). Starting instead with a matching cookie exposed a second failure:
  `setThemeId("warm-editorial")` changed both the mounted provider and the root
  attribute. Those two presets share colors, so a color-only check misses it.
  Screens-only `editorial-reference` switching passed (exit 0).
- **MED-02:** `npx playwright test tests/e2e/product-media.spec.ts` exited 1
  (both viewports). No utility for `aspect-4/3`: computed ratio `auto`.
  Mobile featured media measured 301×32 and catalog 293×36, growing to
  301×602 and 293×586 with a decoded portrait. PDP measured 343×62 on mobile,
  689×62 on desktop with the badge bottom at 75px; desktop height became
  1,202px with the portrait. Dimensions rounded. Only the initial was replaced.
- **MED-06:** `npx playwright test tests/e2e/card-contrast.spec.ts -g minimal-mono`
  exited 1 (light and dark). Inverse titles were 1:1; descriptions 2.29/2.31:1;
  hovering gave 1.09/1.31:1 content and link text. The focused link's dark-mode
  inverse outline was 2.33:1. Default interactive borders at rest were 1.26/1.18:1.
  On review a stricter surface check initially failed twice on minified `#fff`
  vs `#ffffff`. Compare computed sRGB to the source preset, not CSS spelling.
- **MED-03:** after rebuilding with the above three fixes but before changing
  consent, `npx playwright test tests/e2e/privacy-consent.spec.ts` exited 1
  (4/4 failed). With the old translations, Chromium opened the privacy popup
  by click and Enter without toggling either state on either form. But every
  link had a `label` ancestor and the description repeated the entire name.
  The old newsletter submit assertion matched text present before submission.
  During review the new comparison against the accepted version initially
  failed four times: `innerText` includes CSS uppercasing. Compare the visible
  version node's case-sensitive `textContent` to storage, not the styled text.

## #275 locale baseline (2026-12-13 UTC)

At `964b47f`, before changing runtime behavior, added the initial profile
assertions and an isolated worker with local Mailpit. Only test setup changed.
With the production build from `0470c59` (only evidence/docs changed since),
recorded each child exit separately; the collecting shell itself exited 0.

- Dedicated TypeScript check for the browser spec: 0. `npx vitest run
  tests/unit/locale-profiles.test.ts --reporter verbose`: exit 1, 21 failed /
  3 passed. Invalid combinations were ignored; one-language path, locale and
  disabled-route expectations failed.
- `npx playwright test tests/e2e/locale-profiles.spec.ts --retries=0`: exit 1,
  3 failed / 5 passed. English unconfigured checkout navigated to bare
  `/orders/<number>?placed=1&payment=payment_not_configured`, not `/en/orders/…`.
  Spanish cart showed `$123.45` instead of the localized USD amount. The
  Spanish signup's captured subject was English.
- With `NEXT_PUBLIC_STOREFRONT_LOCALES=es-MX NEXT_PUBLIC_LOCALE_PREFIX=never`
  on that **old** build (neither setting implemented), the same command exited
  1, 4/4 failed. Home redirected; the disabled locale returned 200; `/admin`
  redirected to `/en/admin` instead of `/login`; signup showed English copy.
  This records missing support, not a substitute for rebuilding each profile.
- During implementation, Next normalized `?q=tv%2Bhd&sort=newest&q=ni%C3%B1o`
  by grouping both `q`s before `sort` (1 failed / 3 passed). Retain raw query
  order on single-language redirects. Two later test assumptions also failed:
  an empty checkout **should** redirect to cart (not 200 like a populated one),
  and compliance checks **seven** documents per language, not six. The short
  notice has no separate page. Keep the guards and test both distinctions.

## #275 release-smoke baseline (2026-12-13 UTC)

At `74fe87d`, before the approved I18N-02 smoke adaptation, ran the actual
`node --import tsx scripts/deploy/smoke.ts --preview --tag <fixture> --sha <sha>`
entrypoint with a local `fetch` shim and temporary release state. Healthy
synthetic API and page responses, four headers, signed-out admin; no network,
control plane or direct migration URL. Two independent child exits:

- Starter, `/en/admin` → 307 `/en/catalog` on the correct HTTPS origin:
  exit **0** (false positive). A verified hostname was not enough.
- `es-MX:never`, canonical 200s, legacy 308s, disabled prefix 404s and
  `/admin` → 307 `/login`: exit **1** (still testing bilingual paths).

The same fixtures after adaptation exited **1** and **0** respectively. New
unit cases exercise both outcomes and the deployment state beyond preview.
In a first **real** production Next build with bare Spanish the release and
contract page checks both failed (2/2). `NextIntlClientProvider` serialized an
admin help string containing the literal loopback hostname into every rendered
page. Reworded both catalogs to specify the recognized local-host exemption;
no change to the provider rule or HTML guard. Rebuilding passed both checks.
Earlier iteration failures (page-response type, trailing JSON comma, worker
option inside `describe` and a workflow assertion counting a grep as a CLI
invocation) were corrected before the final run.

## #275 commerce baseline (2026-12-13 UTC)

**Failed on `3b76f8f4d043d63342914b4a84301c59f40ed687`, without #280.** Separate
from the nine passing gates. The [two diagnostics and outputs](../../reports/GH-275-REVIEW.md#appended-2026-12-13t032349889z)
use migrated, test-owned PostgreSQL 16.16 databases. Both completed, exited 1
and dropped only their own database. These are before cases, not the complete
acceptance suite. Amounts below are synthetic minor units.

- **HIGH-06 / MED-05:** catalog and featured picked active USD 222, stock 6;
  product detail picked inactive 111, stock 1. An all-inactive product still
  had an enabled purchase button and `InStock` offer in both locales. Inactive
  before add or deactivated after add, checkout created one order, reserved two
  of four, cleared the cart and created zero payments each time. Increase and
  guest merge accepted the inactive line too.
- **HIGH-02 / F02:** waiting for two independent inserts behind a table lock
  produced two carts per owner for both guest and user. Two differently
  customized lines grew to five units against stock four. MXN 4,999 and USD
  5,001 were combined as USD 10,000, qualifying for free shipping. In both
  languages add returned 200; increase and remove returned 500 (invalid UUID).
  With no alert the drawer showed two units and free shipping, then zero units;
  a reloaded full cart still had one and checkout showed USD 50.00.
- **R-02:** scheduled a committed removal at the order lookup between cart
  reads. Cart 10,000, stored order subtotal 9,999, but shipping stayed zero
  instead of 500 and the saved key matched only the previous lines. This is a
  deterministic interleaving, not the independent-session race required later.
- **R-01 / R-03:** intercepted outbound `fetch` after serialization, before any
  network call. Each adapter sent USD 9,999 in lines (including a 500 option)
  against a saved 12,099 (tax 1,600, shipping 500). During each request an
  increase and a new line took the cart from one to three. Zero remained after
  cleanup, not two. No provider integration, delivery or charge was attempted.
- **HIGH-04:** with both providers absent, English and Spanish still showed
  provider badges and FAQ claims (including JSON-LD), instant delivery,
  returns, dispatch and contact hours. Fixture shipping was 500 / 0 / 0 at
  9,999 / 10,000 / 10,001. These are not proposed store defaults.

To reproduce on that revision, use an isolated local test environment with
Playwright Chromium, a bilingual production `npm run build` and no provider
credentials. Export a scratch directory `D`; copy each script between the
matching `BEGIN-`/`END-` lines in the capture to that directory. From the repo
root run `node --conditions=react-server --require tsx/cjs "$D/commerce-red.cjs"`
then `node --require tsx/cjs "$D/commerce-browser-red.cjs"`. The first service
attempt without `react-server` failed to import a server-only module, not a
product result. The initial browser probe searched checkout for an item name;
the default template renders the subtotal, not the name. The capture uses the
actual localized subtotal and reloads the cart before comparing it.

## #275 display variant baseline (2026-12-13 UTC)

`0764e77` plus the extended tests and a database argument on the otherwise
unchanged PDP read: `npx vitest run tests/unit/pdp-split.test.tsx tests/integration/catalog-storefront.test.ts --reporter verbose`
exited 1 (7 failures, 31 passes). The PDP returned Retired before Current and
omitted activity in all four fixtures. The stock filter counted the retired
fallback. Rendering still offered sale and booking controls with no unavailable
status. Against the previous bilingual build, `npx playwright test tests/e2e/catalog-promotions.spec.ts -g '#275 display' --retries=0`
failed both locales (exit 1): the hidden variant ID on the PDP was the old
row's UUID, not the active card's. See also the [independent probes](#275-commerce-baseline-2026-12-13-utc).

## #275 public facts baseline (2026-12-13 UTC)

`6b41f9c` plus the focused tests and fixture options, bilingual build from
`6c8d55f`: `npx playwright test tests/e2e/storefront-facts.spec.ts --retries=0`
exited 1 in all six cases. Both locales advertised instant delivery and an
exclusive threshold in a demo without payments, with a reviewed fixture and
with unavailable settings. `npx vitest run tests/unit/storefront-facts.test.tsx tests/unit/pdp-split.test.tsx --reporter verbose`
exited 1 (14 failures). The promo ignored the absence of a currency/policy
pair and the PDP showed unconditional assurances. See the [ten independent
observations](#275-commerce-baseline-2026-12-13-utc) as well.

After the first changes the browser suite failed 6/6 on the test's
`hasText` filter: Playwright's text engine excludes scripts. Read the sole
JSON-LD element with `textContent()` instead. Six passed on the same build,
comparing the parsed questions and answers to the visible copy.

## #275 retirement at checkout baseline (2026-12-13 UTC)

At `24da34b` with the initial new tests only, against the production build
from `3282872`, both TypeScript checks passed. Isolated PostgreSQL 16.16:
`npx vitest run tests/integration/checkout-retirement.test.ts --reporter verbose`
exited 1 (7 failed, 1 passed). Both inactive-only and mixed baskets reached
the intercepted Stripe transport (`409 payment_pending` rather than a variant
conflict). A cancelled retry returned 200. The four intended lock-wait checks
failed; the paid replay was already working. See also the [original service
observations](#275-commerce-baseline-2026-12-13-utc).

`npx playwright test tests/e2e/checkout-retirement.spec.ts --retries=0` exited
1 (2 failed). After deactivation with the form open, both locales reached
`pending_payment` confirmations with **Former × 2** and **Kept × 1** instead
of an accessible rejection. No provider keys on these browser fixtures.

## #275 cart and payment retry baseline (`8dfc402`, 2026-12-13 UTC)

[Diagnostic and source](../../reports/GH-275-REVIEW.md#appended-2026-12-13t044607692z),
exit 1. This is a separate failing check, not a tenth green verification gate.
It used only this branch's code and an isolated migrated database. For a retired
SKU, `POST /api/v1/cart` still returned 200 (one unit), `PATCH /api/v1/cart`
increased one to two and guest merge moved both units and deleted the source
cart. Both fresh `POST /api/v1/checkout` attempts returned `409 variant_inactive`,
with four available and no orders or payments.

**R-01:** Stripe USD/MXN and Conekta MXN are serializer fixtures, not proof
of merchant support. Each cart had two units at 4,450 + 500 customization
and a second line. The first request lost its response; the second received
a synthetic hosted-session response echoing the actual serialized sum. The
order, key and three reserved units were stable, but all 12 pairs sent the
wrong amounts. The branch wrote one mismatched pending payment per pair,
returned `session_created` and emptied the cart. No external call or charge.

| Subtotal | Tax | Shipping | Saved order | Serialized on both requests and recorded for payment |
|---:|---:|---:|---:|---:|
| 9,999 | 1,600 | 500 | 12,099 | 9,999 |
| 10,000 | 1,600 | 0 | 11,600 | 10,000 |
| 10,001 | 1,600 | 0 | 11,601 | 10,001 |
| 10,004 | 1,601 | 0 | 11,605 | 10,004 |

Numbers are minor units, with the same explicitly set 10,000/500 test rule
for each isolated same-denomination case. No store policy decision. Repeat
against the integrated #276 revision using its actual configuration and
serializer checks, **not** a second set of tax and shipping lines.

## #275 review follow-up

The [recheck](GH-275-ACCEPTANCE-REVIEW.md#pre-merge-recheck) uses the
sandbox UTC clock, 2026-12-13. The comparison at `54a2bd4` is historical.
`941dc39` includes main `f600c19` (#278 and #281), **not** #280. Three
promotion tests initially used incomplete project/previous-target fixtures
(79 passed); corrected fixtures passed in the wider 158-test run. The
pre-change build and 54 targeted DB checks passed before the new controls.
Docker setup was not repeated; [doctor](../../reports/gh-275-recheck/fb3e086/GH-275-REVIEW.md#command-2)
still exits 1. The owned host services and browser were checked separately.

- [Pre-fix commands and exits](../../reports/gh-275-recheck/before/GH-275-REVIEW.md):
  3 unit and 2 browser failures on settings refresh, 8 on gallery rank,
  4 on inventory locking, 4 on private detach, 2 unit and 3 browser failures
  on slash handling. Smoke negatives then failed 18 and 15 cases. One
  intermediate maintenance fixture returned 503 for `/es-MX/admin/`
  (107/1); the corrected fixture recognizes the enabled admin alias with
  or without the final slash. Production maintenance smoke also ran.
- `npm run test:integration -- <file>` also selected the full integration
  directory (590/2). The [two failures](../../reports/gh-275-recheck/before/GH-275-REVIEW.md#appended-2026-12-13t102731703z)
  exposed contention with the cleanup worker and a stale rank expectation.
  Later controls found a gallery ownership race on slug change, additional
  unsafe smoke approvals (11 failures total), and one browser false success
  on a DELETE answered with an HTML page. Preserve real object/DB checks.
- `4701399` passed 34 profile tests, then [failed rollback](../../reports/gh-275-recheck/before/GH-275-LOCAL-EVIDENCE.md#appended-2026-12-13t104553255z)
  when startup regrouped query keys. `421b692` passed 39, the two-build
  rehearsal and all 12 GET/HEAD checks. A separate [category probe](../../reports/gh-275-recheck/before/GH-275-REVIEW.md#appended-2026-12-13t105636890z)
  and 1 DB / 2 browser regressions showed a page of 24 blank products
  hiding the only named result; all passed at `fb3e086`.
- The [first private browser probe](../../reports/gh-275-recheck/4701399/GH-275-REVIEW.md#appended-2026-12-13t104718986z)
  was interrupted by a Playwright routing error, **not** a completed result.
  Verified its process, isolated fixture slugs and DB before removing only
  those resources. Corrected route teardown in the harness; the rerun and the
  [final browser probe](../../reports/gh-275-recheck/fb3e086/GH-275-REVIEW.md#command-7)
  completed with normal cleanup and exit 1 for the actual cart failures.
- [Full verifier](../../reports/gh-275-recheck/fb3e086/GH-275-VERIFICATION.md#command-3)
  stopped at unit 2,038/1: the admin action suite expected a rank-2 singleton
  at position 2. Corrected to 0 and added tied/sparse, alias, invalid-rank
  and cap assertions. At `0d125f5` the mixed three-file run first passed 49/49,
  then failed 17 with cached dashboard session bindings (`isolate: false`).
  Shuffle seeds 2 and 3 reproduced the different results. At `6c1b19b` both
  orders and normal order passed 49/49. [Full rerun](../../reports/gh-275-recheck/6c1b19b/GH-275-VERIFICATION.md#command-3)
  exited 0. Both verifier reports matched their respective latest copies.
  See [the six negative controls](GH-275-ACCEPTANCE-REVIEW.md#pre-merge-failures)
  for the remaining acceptance failures, distinct from the verifier.

## ISS-190 current-branch baseline (`aed0b68`, 2026-12-09)

- Active branch: `arena/aa07484b-com`, clean at issue start, based on
  `aed0b68356f3550c507ac85bb2e94566c51d34c1`. Node 22.22.3 / npm 10.9.8; Linux
  x86_64. No `.env.local` existed and none was created.
- `npm ci` passes (495 packages). `npm run doctor` exits 1 with the seven
  documented sandbox failures (Docker binary/daemon, `.env.local`, PostgreSQL
  5433, Mailpit 8026, MinIO 9002); nothing in the environment was modified.
- Pre-change static gates: `npm run typecheck` **pass**, `npm run lint` **pass**,
  `npm run catalog:check` pass, `npm run test:unit` **1550 tests / 128 files
  pass**. `npm run audit:design-system -- --error` reports `newErrors=0`
  before and after (the catalog route's two allowlist entries were removed in
  this change, not added).
- Integration/E2E used the sandbox path from
  [SANDBOX-TOOLCHAINS](../guides/SANDBOX-TOOLCHAINS.md): embedded PostgreSQL
  19.0 on port 5433 (not CI's 16), the Mailpit HTTP stub and the s3rver stub,
  and `@sparticuz/chromium` 158.0.8127.0 driven by `playwright.local.config.ts`
  (gitignored). This is not a claim of Docker or CI parity.
- Pre-existing limitation carried forward: the sandbox cannot run
  `bash scripts/verify.sh` end to end (its Playwright config cannot select the
  documented local Chromium fallback and its integration gate expects the
  Compose stack). The individual gates were run separately and are reported
  individually; hosted CI remains the full-gate evidence.
- Measurement fixtures created for the before/after statement counts
  (`iss190tmp-*` products in the local dev database) were deleted after the
  measurement; the database was verified back at 3 products.

## ISS-203 current-branch baseline (`9f61350b`, 2026-12-08)

- Active branch: `arena/55dd4c6c-com`, clean at issue start, based on
  `9f61350b65f7336b6577ce57510ae6e9a3557045`. Node 22.22.3 / npm 10.9.8;
  Linux x86_64. No `.env.local` existed.
- `npm run setup` exits 1 at `docker not found` before modifying the environment.
  `npm run doctor` exits 1 with seven expected sandbox failures: Docker binary/
  daemon, `.env.local`, PostgreSQL container/port 5433, Mailpit 8026, and MinIO 9002. The environment file remained absent and untouched.
- `npm ci` passes (476 packages installed; npm reports 15 existing audit findings:
  12 moderate, 1 high, 2 critical). Before the density E2E test was added,
  `npm run typecheck`, `npm run lint`, `npm run catalog:check`, and the targeted
  surface/admin pagination suite passed (136 tests / 4 files). Existing React
  warnings for `invalid={false}` and submit-only `formAction` are non-fatal.
- Docker-backed local services are unavailable. Followed the sandbox guide for
  integration/browser verification with an isolated embedded PostgreSQL database
  and local Mailpit HTTP / S3-compatible stubs; results and fidelity limits are
  in the [ISS-203 closeout report](./ISS-203-CLOSEOUT-REVIEW.md). No shared or
  production database was used. The full `npm run verify` wrapper was not used
  because its Playwright config cannot select the documented local Chromium
  fallback. The themed override E2E gate was not run locally; PR #154's hosted
  Full System Verification later passed the themed gate (run 48176754887).

## ISS-200 pre-change baseline (`4f1e543`)

- Active branch: `arena/a8fbf90f-com`; clean at the start of the issue, based on
  `4f1e543`. Node 22.22.3 / npm 10.9.8. `npm ci` succeeds (473 packages; npm
  reports 15 existing audit findings: 12 moderate, 1 high, 2 critical).
- `bash scripts/setup.sh` exits 1 immediately (`docker not found`), before
  touching `.env.local`; local infrastructure and the env file are absent.
  `npm run doctor` exits 1 with seven expected Docker/database/Mailpit/MinIO/env
  connectivity failures. No production or remote database is configured.
- `npm run verify` before dependency installation exits at Gate 1 (`tsc: not
found`). After `npm ci`, Gates 1–3 pass: typecheck, lint, **493 unit tests / 62
  files**. Gate 4 is blocked by PostgreSQL refusing connections on localhost:5433
  (`ECONNREFUSED`): **50 failed, 17 passed, 112 skipped / 40 failed and 2 passed
  integration files**. The verifier stops at Gate 4; build and browser gates were
  not reached. This is the pre-existing local infrastructure limitation, not a
  result attributed to ISS-200.
- The baseline run overwrote the tracked `reports/FINAL_RELEASE_REPORT.md` with
  its partial report; that generated change is restored to the committed version
  before implementation. CI with real services remains required for full-gate
  evidence.

## PR #72 merge / deferred-guard planning baseline (`2896416`)

- Documentation-only follow-up authorized by the owner after the posted technical
  re-review: merge PR #72, log production guard details, discuss in a later session.
  Runtime/demo behavior is unchanged; ISS-131 was Backlog at the time and later
  merged into #57 (spec retired per ADR-037). This does not enable or deploy production.
- Fresh setup/doctor/verify were run before editing: setup/doctor exit 1 (Docker
  unavailable; six existing doctor failures); typecheck/lint/**380 unit pass**,
  **157 integration pass / the same eight Mailpit/MinIO failures**. The universal
  command exits 1; the generated tracked release report was captured then restored.
- Logs: `.cache/iss-126/merge/baseline-{setup,doctor,verify}.log` and
  `baseline-report.md`; the same failure cases are durably captured in
  [review evidence](../../reports/ISS-126-REVIEW-LOCAL-EVIDENCE.md).
- Post-edit universal verification repeats typecheck/lint/**380 unit pass** and
  **157 integration pass / eight unchanged infrastructure failures** (exit 1).
  Logs: `.cache/iss-126/merge/verify-final.log` and `verify-final-report.md`.
  Documentation-only scope, relative Markdown links and `git diff --check` pass.
- Fresh read-only PR check confirms all seven checks green at `2896416`, run
  47484959000, OPEN/MERGEABLE. A new documentation commit requires its own green
  CI/GitGuardian before the authorized merge; no previous-head substitution.

## PR #72 review revision baseline (`0d220f8`)

- Prior-head CI is green, but the request-changes review found release-bootstrap,
  recovery/publication, replay, outage and test-isolation gaps; it is not proof
  that those review findings are resolved.
- Fresh `bash scripts/setup.sh` and `npm run doctor` both exit 1. Setup reports
  Docker missing; doctor reports **six** infrastructure/config failures (host PG
  remains reachable, Docker/MinIO/Mailpit and `.env.local` unavailable). No env file
  is overwritten. Logs: `.cache/iss-126/review/baseline-{setup,doctor}.log`.
- Fresh `npm run verify` exits 1: typecheck/lint pass; **371 unit / 50 files pass**;
  **150 integration pass / the same 8 Mailpit/MinIO failures** (7 failed / 32 passed
  files). Generated report was captured then the tracked baseline report restored.
- Review work stays on `arena/e20763fc-com`, PR #72, without production DB,
  secrets, release-variable changes, issue closure or merge. The 403 variable
  lookup leaves `LEGAL_ROUTES_ENABLED` unverified; smoke no longer relies on it.
- Final review local verify: typecheck/lint/**380 unit pass**; **157 integration
  pass / the same eight failures**. Separate build pass; browser **34 pass / one
  theme skip**, separate theme **one pass**; focused **102 pass**. Fresh full-service
  [CI 47484519834](https://github.com/jtanori/com/actions/runs/47484519834) for
  `2467bdb` passed Gates 1–6/6b and migration checks; GitGuardian and all seven PR
  contexts green. Local exceptions are unchanged; production/owner review remains
  separate.
- Current review evidence is tracked separately in
  [ISS-126 review verification](../../reports/ISS-126-REVIEW-VERIFICATION.md).

## ISS-126 implementation baseline (main `88715db`)

- Active branch: `arena/e20763fc-com`; no implementation changes at baseline.
- `npm ci` succeeds (479 packages); existing 17 audit vulnerabilities remain
  outside this issue (12 moderate, 3 high, 2 critical).
- `bash scripts/setup.sh` exits 1 (`docker not found`); `npm run doctor`
  exits 1 with seven missing infrastructure/configuration checks. `.env.local`
  was not created or overwritten.
- Disposable real PostgreSQL 16.11 runs on loopback port 5433; eight migrations,
  core seed and non-clean storefront seed succeed. No production DB is used.
- `bash scripts/verify.sh`: Gates 1–3 pass (340 unit tests / 49 files).
  Gate 4: 121 passes / eight unchanged infrastructure failures in seven files:
  `ai-deliverables`, `deliverables`, `storage`, `worker-route` (MinIO),
  `booking-email` (two), `booking-reminders`, `email` (Mailpit).
  Build and browser gates were not reached; CI must prove them with real services.
- Raw local command logs: `.cache/iss-126/baseline-*.log`; durable capture in
  [ISS-126 local evidence](../../reports/ISS-126-LOCAL-EVIDENCE.md).
- Final local verification: typecheck/lint pass, **371 unit pass**, **150
  integration pass / the same 8 infrastructure failures**. Separate final build
  passes, full browser **33 pass / 1 expected theme skip**, separate theme **1
  pass**. Focused legal/consent suite **59 pass**.
- Full-service [CI 47477328649](https://github.com/jtanori/com/actions/runs/47477328649)
  passed Gates 1–6/6b and migration checks for implementation `ba29eda`; GitGuardian
  green. Local exceptions remain unchanged; owner review/merge still pending.
  See [ISS-126 verification](../../reports/ISS-126-VERIFICATION.md); no production
  verification is inferred from these local results.

## ISS-125 implementation baseline (main `17b3182`)

- Sandbox: Node 22.22.3 / npm 10.9.8; Docker, Mailpit, and MinIO unavailable.
- `npm ci`: succeeds; existing audit reports 17 vulnerabilities (12 moderate,
  3 high, 2 critical). Dependency remediation is not part of ISS-125.
- `bash scripts/setup.sh`: exits 1 (`docker not found`), without creating or
  overwriting `.env.local`. `npm run doctor`: exits 1 with seven missing local
  infrastructure/configuration checks.
- Disposable **real PostgreSQL 16.11** provisioned outside tracked files, bound
  to loopback port 5433. Existing migrations and both non-clean development
  seeders succeed. No remote/production database is used.
- `bash scripts/verify.sh` after both seeders: Gates 1–3 pass (284 unit tests /
  45 files); Gate 4 has 113 passes and eight existing infrastructure failures:
  `ai-deliverables`, `deliverables`, `storage`, `worker-route` (MinIO),
  `booking-email` (two cases), `booking-reminders`, `email` (Mailpit).
  Build and Playwright are not reached by this command. An initial run before
  the storefront seeder additionally failed five `seeded-users` assertions;
  running the required seeder resolved all five.
- CI must still prove all gates with its real Postgres/MinIO/Mailpit services;
  local infrastructure failures must not be hidden or mocked away.

## Environment

- Recorded: 2026-12-01 06:10 UTC
- Node: v22.23.1 / npm: 10.9.8
- Host: Darwin 24.6.0 (x86_64)
- Docker engine: OrbStack
- Stack images: postgres:16-alpine (db), axllent/mailpit:latest (SMTP capture), bitnamilegacy/minio:2025.5.24-debian-12-r5 (S3-compatible storage)
- Local ports: 5433 (db), 1026/8026 (mailpit), 9002/9003 (minio)
- Port remap reason: host port 5432 is owned by another project's running
  container (evidence: reports/baseline/port-conflicts.txt)

## Known infrastructure caveats (recorded honestly)

- MinIO image: upstream registries restricted availability (Docker Hub
  minio/minio pull-denied; quay.io requires auth; Bitnami moved current tags
  to a subscription). The working image is bitnamilegacy/minio pinned by tag -
  a frozen legacy repository with no further updates. Acceptable for LOCAL
  development only. Production uses a real S3-compatible provider; evaluating
  a digest-pinned mirror or alternative is planned (issue INFRA-002).
- Dependency audit at baseline: total=12 low=0 moderate=7 high=3 critical=2
  (details: reports/baseline/npm-audit.json). Deliberately NOT auto-fixed;
  triage and controlled remediation are issue SEC-001 in the development plan.

## Verification state at baseline

- typecheck: PASS
- lint: PASS (next lint prints a deprecation notice; migration to the ESLint
  CLI is tracked for the CI batch)
- unit tests: PASS (1 smoke test)
- integration tests: SKIP - none authored yet (arrive with Batch 02)
- e2e tests: SKIP - Playwright not configured yet
- doctor: all required checks pass (reports/baseline/doctor-after-01r8.txt)
- DATABASE_URL live connection test: PASS - live connection via the app DATABASE_URL (expect db=commerce, user=commerce)
- latest verify report: verify-20261130-230848.md
- env state before/after 01R8: reports/baseline/env-before-01r8.txt,
  reports/baseline/env-after-01r8.txt

## Incident log (what went wrong and how it was caught)

1. Batch 01R2 edited .env.local with a perl substitution whose pattern
   contained an unescaped @ (perl array interpolation). The pattern matched
   nothing, the file was silently left unchanged, and the script printed a
   success message without re-reading the file - an assertion without
   evidence. Symptom: doctor reported "DATABASE_URL is custom" while the URL
   still pointed at localhost:5432, another project's postgres. Caught by
   evidence review of the 01R7 output. Fixed in Batch 01R8 via awk line
   rewrite plus post-edit verification plus a live connection test through
   the app's actual DATABASE_URL. doctor now FAILs (not skips) when the URL
   points at localhost:5432. setup.sh now refuses to migrate any database
   other than the local compose default.
2. setup.sh advertised stale service ports (8025/9001) after the port remap;
   corrected to 8026/9003.
3. Registry availability changes required several image attempts; resolved
   with the pinned bitnamilegacy image (see caveats above).

## Batch 02-03 gate results (recorded 2026-12-01 00:01 UTC)

- db:migrate: initially FAILED - PostgresError 42601 "cannot insert multiple commands
  into a prepared statement". Cause: the 18 CREATE TABLE statements were sent as one
  prepared statement (postgres.js defaults to prepare=true). Fixed by executing the DDL
  via sql.unsafe(CORE_SCHEMA_SQL, [], { prepare: false }). Evidence: 18 tables present
  in schema public; a second run exits 0 with 18 "already exists, skipping" NOTICEs.
- db:seed: PASS
- typecheck: initially FAILED (6 x TS2339, type 'never', identity/service.ts). Cause:
  sessionsRelations was missing, so `with: { user: true }` had no relation to resolve.
  Fixed by adding sessionsRelations. Now PASS.
- lint: PASS
- unit tests: PASS (1)
- integration tests: initially 2 failed - "Cannot read properties of undefined (reading
  'referencedTable')", same missing-relation cause. Now PASS (9/9).
- verify.sh: PASS (passed=4 failed=0 skipped=1; e2e skip expected until Batch 13).
  Report: reports/verify-20261201-000150.md
- The failed first run aborted at step 11 (set -euo pipefail), so no gate had executed
  before this record - nothing above is inherited state.
- Known drift, not fixed (follow-up): schema.ts declares ~16 named indexes the
  hand-written DDL never creates (users shows only users_email_key, users_pkey), and
  drizzle/0000_core_schema.sql (now `drizzle/0000_nervous_sally_floyd.sql`) is still a `SELECT 1;` placeholder.

## Batch 03-04 gate results (recorded 2026-12-01 00:47 UTC)

- db:migrate: initially FAILED - PostgresError 42703 `column "guest_session_id" does not exist`
  (indexcmds.c, ComputeIndexAttrs). Cause: batch-03-04 rewrote `migrate.ts` with a redesigned
  schema (UUID PKs, renamed columns, `guest_session_id`, `jobs.queue`) behind
  `CREATE TABLE IF NOT EXISTS`, so the existing batch-02-03 tables were never altered. The
  redesign had also not been propagated to `schema.ts`, `seed.ts`, or the identity module.
- Resolution: `schema.ts` rewritten to the new shape; `migrate.ts` replaced with the journaled
  drizzle migrator; `drizzle/0000_*.sql` generated by `drizzle-kit`; dev Postgres volume reset
  (destructive, dev-only, user-approved); seed rewritten; identity DTO/registration and the
  02-03 tests aligned. Recorded as ADR-029.
- Evidence: 16 tables in schema public; `drizzle.__drizzle_migrations` = 1; second migrate and
  second seed both exit 0 (idempotent). carts has `guest_session_id` and `idx_carts_guest`.
- typecheck: PASS (was: isArchived / priceInCents / availableStock / missing runSeeds)
- lint: PASS
- unit tests: PASS (6)
- integration tests: PASS (18 across 6 files: db, auth, catalog, inventory, cart, checkout)
- verify.sh: PASS passed=4 failed=0 skipped=1 (e2e skip expected until Batch 13).
  Report: reports/verify-20261201-004729.md
- Known follow-up: `users.name` was removed by the redesign (users are email+role only) - any
  UI that expects a display name must be adjusted when it arrives. batch-03-04.sh now emits the
  migrator instead of DDL, but its other heredocs still emit the pre-fix module/test sources;
  treat that script as consumed rather than re-runnable until they are synced.
- Dev data residue: integration runs create a `test-running-shoes-*` product each time; reset
  the volume for a pristine seed when needed.

## Open items (honest)

- No migrations or seeds exist yet (Batch 02).
- MinIO bucket existence unverified (arrives with the storage adapter batch).
- The dev server must be restarted to load the corrected .env.local; then
  curl http://localhost:3000/api/ready must report database ok.
- Docker volume cleanup (837 MB in 22 unused volumes belonging to other
  projects) is user-directed and deliberately not automated (destructive).

## ISS-201 pre-change baseline (`783366e`)

- Active branch `arena/0f483215-com`, clean at `783366e` (merge of PR #122 / ISS-200). Node
  22.22.3 / npm 10.9.8; `npm ci` installs 473 packages. Docker is unavailable in this sandbox, so
  `bash scripts/setup.sh` / `npm run doctor` are not run; no database, Mailpit, or MinIO is present.
- Before any edit: `npm run typecheck` PASS, `npm run lint` PASS (0 warnings), `npm run test:unit`
  PASS — **72 files / 868 tests** in 3.96 s.
- `npm run catalog:check` PASS against the pre-atom manifest.
- `npm run format:check` fails repo-wide (405 files) **before** this change; unrelated pre-existing
  drift, not introduced here. `lint` is the enforced style gate, and the repository only formats
  changed files.
- Gate 4 (integration), Gate 5 (build), and Gate 6 (Playwright) are not runnable locally without
  the Docker services; they remain CI's evidence. This is the same limitation recorded for ISS-200.

## ISS-144 pre-benchmark baseline (`8f83de4`)

- Active branch: `arena/9f4cb7cd-com`, clean at start, based on the merged PR #143 commit
  `8f83de44ee79fbbc528ed08105d689078b587e0d`. Node 22.22.3 / npm 10.9.8; Linux x86_64,
  2 vCPU, 3.8 GiB RAM, 20 GiB filesystem. No Docker executable or database/service listener
  was present; `.env.local` is absent.
- `npm run setup` exits 1 at `docker not found`, before creating `.env.local`; the file remains absent.
  `npm run doctor` exits 1 with 7 expected local infrastructure/configuration failures: Docker,
  daemon, `.env.local`, PostgreSQL container/host port 5433, Mailpit 8026, and MinIO 9002.
- `npm ci` passes (476 packages installed; npm reports 15 existing audit findings: 12 moderate,
  1 high, 2 critical). Baseline `npm run test:unit` passes **93 files / 1,271 tests**;
  `npm run typecheck`, `npm run lint`, and `npm run catalog:check` pass. The existing React
  warnings (`invalid` non-boolean DOM prop and submit-only `formAction`) remain non-fatal.
- `npm run verify` was not run: `scripts/verify.sh` truncates the existing tracked
  `reports/FINAL_RELEASE_REPORT.md` at startup. The existing report was preserved. This is a
  baseline safety limitation, not an implementation test result; hosted CI remains required.
- PR #141 was merged into main at `0281c42`, so its admin pagination correctness changes are
  present. Current route page size is 25 with a maximum accepted page of 1,000,000 (offset
  24,999,975). The app schema has no composite `(created_at, id)` ordering index for the product,
  order, job, or deliverable admin list queries; existing indexes cover other access paths.
- At the baseline checkpoint, no benchmark database or seed data had yet been applied. The
  subsequent disposable PostgreSQL 19.0.0-beta.20 runs used loopback port 5543 and a dedicated
  `iss144_bench` database. The initial UI-route run measured 14 paginated shapes plus the queue
  summary; a follow-up, after the owner expanded #144, measured 9 staff/admin API offset shapes
  and 2 collaborator base-load queries. The follow-up's prior `/tmp` cluster was not present in
  the continuation workspace, so it used a newly initialized disposable cluster and deterministic
  reseed before the API-only image/assignment extension. Reproducible commands, assumptions,
  measurements, and limitations are recorded in `reports/ISS-144-PG19-EXPLORATORY-BENCHMARK.md`.
  The API raw plans and data remain under `/tmp`, not Git. The synthetic cardinalities are not a
  production profile; no latency/work budget has been agreed, and PostgreSQL 19 results are not
  target PostgreSQL 16 evidence.

## Deferred dependency advisories (2026-12-09)

ISS-160 resolved the **production** high/critical advisories: Next 16.5.1 ships the fixed PostCSS,
next-intl 4.17.1 fixes the open redirect, and zod/drizzle-orm were already at their fixed versions.
`.github/audit-allowlist.json` is empty and `npm audit --omit=dev` reports no vulnerabilities.
The findings below are **development-only** and therefore outside the production gate; they are
recorded here instead of being silently ignored.

| Advisory | Package | Severity | Assessment | Owner | Review by |
| --- | --- | --- | --- | --- | --- |
| GHSA-5gmw-xhrv-c9v3, GHSA-85c8-ppgw-ccpr | tinypool (via vitest) | critical | Prototype-pollution gadgets in worker options; the test runner executes only first-party test code in CI, not production traffic. Not reachable at runtime. | Vitest 5 upgrade (Dependabot PR #94) | 2026-12-31 |
| GHSA-82fw-gwwq-j7x9 | vitest | critical | Path traversal / arbitrary file read via a mocked redirect; affects the test runner only. | Vitest 5 upgrade (Dependabot PR #94) | 2026-12-31 |

The full (including-dev) audit also retains moderate findings in ESLint 8 and the drizzle-kit/esbuild
toolchain. ESLint 9 with `eslint-config-next` 16 is deliberately deferred because it introduces
existing React rule violations that need their own fix (ADR-040); it is not a production concern.
Review or upgrade these before the stated date, or record a new dated allowance with its issue.
