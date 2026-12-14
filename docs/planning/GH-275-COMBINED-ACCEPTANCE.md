# #275 — Combined storefront acceptance

**Historical run.** See the [PR review follow-up](GH-341-REVIEW.md) for
later failures, the checkout line migration and the resulting verification.

**Local decision: APPROVE. Verified 20/20 application criteria on `8a76b41`.**
This supersedes the [earlier local request for changes][old]. The starter
and both bundled packs were tested together. The verifier, independent
checks and five language builds all ran on the [same source tree][identity].

**Blocked — external provider verification (#288 R-01.4 / [#276 W5][w5]).**
[Serialized requests][totals] and [signed fixtures][payments] verify the
application, not merchant account capabilities. A provider claim still needs
an authorized Stripe and Conekta test-mode or staging run covering supported
currencies and methods, requests and events signed by the providers.

This is **not** hosted CI or release approval. No live charge, external mail,
push, tracker edit or deployment. [#275](https://github.com/jtanori/com/issues/275)
and its six children remain open.
Use **Refs #275**.

## What changed at acceptance

- `2122aa381dbe6240a99bfcc58dec4e4745a31496` integrates `b508372` with
  `fd4cc07180067f73b2da8fb977b2bc8f2c7009f3` ([#336][sender]). That includes
  [#280][currency] at `873d4fd` and [#335][infra] at `bf97400`. The merge
  retained the sender policy and storefront rules in both translation catalogs,
  the domain map and the settings matrix. [Paths and preflight][initial-id].
- The [first verifier][initial-gate] exited 0. The [mixed email command][initial-red]
  exited **1**: 3 failed, 135 passed.
  [Controlling file order](#email-test-isolation) isolated a cached unit-test
  transport. The [only subsequent change][delta] resets modules in the sender
  unit test's teardown. No change to runtime code, integration assertions,
  suite isolation, retry settings or timeouts.
- **Tested revision:** `8a76b41ff33e960679a60dacca4d13074870a72a`,
  tree `0f5831e398f88a6943a8ba27a3e4aa1047a9bb93` on `arena/e197e5a5-com`.
  The evidence and planning files are recorded separately. Results don't
  transfer to a different build, merge or deployment.

## Acceptance matrix

All results in this table are **Verified locally**. Test counts overlap;
links point to the commands, result and exit, not just to source files.
Amounts are integer minor units. The 10,000 / 500 policy is a fixture.

| #275 criterion | Observed result on `8a76b41` | Evidence |
|---|---|---|
| HIGH-02 · [#285](https://github.com/jtanori/com/issues/285) | One cart per owner under contention. Both UUID spellings hit the same stock limit: four units, including customizations. Drawer, page and checkout used the saved lines. | [Cart and booking][cart] · [stock][service] · [F02 below](#cart-synchronization) |
| R-01 · [#288](https://github.com/jtanori/com/issues/288) | All 12 saved totals matched the first request, retry and payment. Malformed or inconsistent success replies left one pending order and hold, no payment or redirect. Signed settlement and expiry beat late replies. | [Amounts][totals] · [outbound guards][unit] · [API][api] · [signed events][attempts] |
| R-02 · [#289](https://github.com/jtanori/com/issues/289) | Two blocked submissions produced a 200 and a recoverable 409. One session request, order, hold and payment. Checkout rejected stale attempts after a quantity change, removal or empty cart. Buyer, consent, provider and saved price survived valid replay. | [Two waits][api] · [lost reply][races] · [web and API][attempts] · [identity][payments] |
| R-03 · [#290](https://github.com/jtanori/com/issues/290) | Buy 1, increase to 2, repeat cleanup → 1 left. Replacement lines, new items, bookings and other carts stayed intact. Covered declines, unknown outcomes, missing credentials, SQL rollback (A8), revisits and invalid proof. | [Repeated cleanup][api] · [35 consumption cases][attempts] · [confirmation][browser] · [penny on revisit][drawer] |
| HIGH-06 · [#286](https://github.com/jtanori/com/issues/286) | Retired variants cannot be selected for purchase, added, increased, merged, booked or newly reserved. Removal works. Editor/import first: no order, hold, payment or cart loss. Checkout first: replay, settlement or expiry. A definite attachment failure released only its own new hold. A lost reply did not cancel a valid booking. | [Service][service] · [independent sessions and picker boundaries][cart] · [localized recovery][browser] |
| HIGH-09 · countries | All 676 pairs matched the independent list: 249 assigned, 427 refused, 2,028 case/whitespace inputs. 18 invalid shipping or supplied billing HTTP cases returned 400 `validation_error`, leaving the same line, four available, zero orders or payments. Correction saved MX / US and one USD order. | [ISO comparison][iso] · [real HTTP][observed] · [consent and no provider call][payments] · [inline errors][browser] |
| HIGH-01 · global theme | Deployment preset, tokens and slots survived a conflicting cookie, setter, hydration, navigation and reload. Mode/density and invalid-cookie fallback held. Starter and screens-only selection remained switchable. | [Theme units][shell] · [three browser contexts][gate] · [Atelier][atelier] · [Editorial][editorial] |
| MED-02 · media | Featured, catalog and PDP frames stayed 4:3 at 375 and 1,440 px. Initials and decoded portrait/landscape fixtures retained badge bounds. Minimum observed clearance in the extra run: 17 px. | [Portrait][browser] · [boxes and landscape][observed] |
| MED-06 · contrast | Four presets, two modes, default/inverse, rest/hover/keyboard focus. Additional `minimal-mono` readings: text ≥5.99:1, border ≥3.78:1, focus outline ≥5.16:1. | [Tokens][shell] · [rendered Card][browser] · [sRGB readings][observed] |
| HIGH-03 · settings | Two blocked PostgreSQL writers on missing and existing rows: same key → conflict plus save; disjoint → two saves. One audit per changed key, no extra for no-op, stale or invalid patches. Outage, rollback and saved-but-refresh-pending had different outcomes; authorized refresh didn't replay a write. | [Sender setting race][settings] · [31 integration tests][gallery] · [seven browser tests][browser] |
| HIGH-04 · [#287](https://github.com/jtanori/com/issues/287) | Preview, FAQ and JSON-LD agreed. Only reviewed, ready, compatible checkouts named a provider. No invented delivery, returns or hours. Configured hours, product policy links, inventory destinations, inclusive shipping and zero-fee controls passed. | [Ten localized readings][copy] · [policy and shipping][attempts] · [pack journeys][gate] |
| MED-04 · categories | Eligible real destinations precede limits. Home and footer reached the matching items, including encoded slugs past 24 blanks. Books-only, empty, unfeatured, deactivated and deleted cases preserved catalog access without false promotions. | [Page one vs ordinary count 25][category] · [catalog][gallery] · [three contexts][gate] |
| MED-05 · initial variant | With tied timestamps and reverse insertion, home, catalog and product detail chose the same active variant: 222 US cents / stock 6, not 111 / 1. All-inactive fallback had no enabled buy action or structured offer. | [Ordering][gallery] · [browser and schema][observed] |
| HIGH-07 · images | At nine rows, simultaneous uppercase/mixed-case multipart requests returned 201/422, positions 0–9. Wrong product GET/DELETE 404/404, correct bytes 200, detach 204, nine left. Exact legacy keys, prefix checks before storage, replacement/removal/import races, compaction, rollback and pending cleanup passed. | [Real MinIO][observed] · [22 contract + seven cleanup][gallery] · [editor and public references][browser] |
| HIGH-08 · titles | UI, POST/PATCH, service and JSON/CSV preview/commit rejected blanks without partial writes. Unicode trimmed before measuring. One relational featured read skipped the eight newer blanks before limiting. Localized empty/all-invalid cases retained. | [Writes and query][gallery] · [admin and landing][gate] · [24-blank control][observed] |
| MED-03 · consent | Both languages and forms: privacy outside the toggle label, pointer and keyboard, checked/unchecked. Required controls, accessible errors and server refusal remained; reading the notice did not consent. | [Four form journeys][browser] · [untouched rate limits on refusal][observed] |
| HIGH-05 · verifier | 14 shell regressions, including child-command and report-write failures. Nine real stages once, ten commands including both 2c checks. Two fresh visitors submitted successfully while a separate identity was rate-limited. | [Failure injection][shell] · [actual report][report] · [limiter][observed] |
| MED-07 · localized title | Localized `Home.heroTitle` matched. `Librería del Norte` passed; layout fallback, wrong suffix and missing title were rejected. | [Storefront controls][browser] · [both locale values][observed] |
| I18N-01 · profiles | Bilingual prefixed default plus English or Mexican Spanish alone, prefixed and bare. Invalid combinations rejected. Opposite language preferences didn't override the single language. SSR, translations, formatting, switcher, navigation and reload passed. | [Profile rules][urls] · [five builds][profiles] |
| I18N-02 · public URLs | Canonical shopper, search, paging, login, account/admin, email, unsubscribe, provider returns and SEO/structured URLs agreed. Disabled locale, API/spec, assets, headless, maintenance and access controls held. Both compliance evaluations remained. | [Mail, returns and compliance][payments] · [profiles][profiles] · [smoke][drill] · [redirects][queries] |

## Cart synchronization

| Check | Independent or regression evidence on `8a76b41` |
|---|---|
| F02.1 | [Add, edit, remove][cart] returned database line UUIDs, normalized selections, quantities, deltas and server prices, never a private session ID. Forged inputs did not set prices. Web uses the guest cookie; the API prefers the authenticated user, otherwise guest header then cookie. |
| F02.2 | [Both locales][gate] announced refusal vs uncertain write on both cart surfaces. [Refusal][drawer]: one alert; no free shipping while waiting or afterwards. |
| F02.3 | Equivalent options merged; [different siblings][drawer] followed `[1,1] → [2,1] → [1,1] → [0,1]` without changing the other saved line. |
| F02.4 | [Dropped committed add][drawer]: HTTP 200, DB 1, alert, reopen 1. Only an explicit repeat made 2. Legacy storage, HTTP 500, failed recheck and stale UUIDs could not overwrite a replacement. |
| F02.5 | [Two tabs][gate]: rapid +/−/remove did not queue conflicting writes. The delayed accepted increment did not undo a peer's later removal. Fresh Chromium tabs shared one cookie. |
| F02.6 | [Per-step readings][drawer], English and Spanish × USD and MXN: `9,999 → 10,000 → 10,001 → 10,000 → 9,999`, fees `500 → 0 → 0 → 0 → 500`. The [browser assertions](../../tests/e2e/helpers/cart-sync.ts) also compare rows, drawer, cart and checkout after failures and reload. |
| F02.7 | [W3/W6 currency, customization and API checks][unit] and [mixed-basket refusals][cart] ran separately from the drawer probes. No conversion, relabeling or partial totals. |
| F02.8 · child only | [Lock helper][cart]: synchronous throw, rejected BEGIN or lock query all propagated the original error and closed once. Actual blocking is a separate two-session check. |

## Checkout and public claims

- **W4/W5 amounts:** [Stripe USD, Stripe MXN and Conekta MXN][totals]. With
  customization, tax, shipping and rounding, subtotals `9,999 / 10,000 / 10,001 / 10,004`
  gave `12,099 / 11,600 / 11,601 / 11,605` for every pair. Each retry used
  the same provider key and left one order, three units held and one payment.
  [Unsupported pairs and invalid amounts][unit] were tested separately.
- **Recovery:** [ten ambiguous replies][api], including JSON `null`, produced
  `409 payment_pending`. [Reduce 10,000 to 9,999, lose the reply, retry][races]:
  `409 → 200`, one order, one hold, one payment, shipping 500. [Web/API and
  dispatch tests][attempts] also covered definitive rejection, claim takeover,
  signed success/expiry, duplicate delivery and late replies. The checks use
  real database transactions and captured HTTP, **not** a gateway settlement.
- **Cleanup:** On same-key recovery an increase from 1 to 3 left 2 with a
  new line ID. A replacement wasn't consumed. No credentials on a fresh
  attempt meant no new order; losing the bound credentials didn't switch
  providers or clear a pending basket. A signed receipt, not `placed=1`,
  can grant guest access. [Confirmation][browser] refetched the current cart.
- **Claims:** [Alternate MXN policy][attempts] at `13,456 / 13,457 / 13,458`
  gave shipping of `875 / 0 / 0`; a zero fee didn't require another cent. A saved retry
  got no new benefit. [Both languages][copy] named Stripe for the reviewed USD
  case and Conekta for reviewed MXN, neither for demo, unreadable or incompatible
  cases. Provider names don't promise particular methods. Editorial replaces
  some starter sections; the [pack tests][gate] check their absence, not
  invented text. Governed legal content is separate.

## Verification record

**Sandbox, runner UTC (2026-12-13).** Each linked capture records the full
command, output and exit. Numbered commands ran **separately** even though
the capture header joins them with `&&`. A bundle reports the highest exit.
Only trailing horizontal whitespace was normalized for publication.

| Run on the final code | Result |
|---|---|
| [Gate 1 through 6b][gate] · `npm run verify` · 23:05:17–23:20:00 UTC | **Exit 0.** Typecheck, lint, catalog, design audit (0 new errors, 2 warnings), theme CSS, 2,204 unit / 171 files, 811 integration / 86 files, production build. Chromium **219 passed / 3 skipped** default, **34/2** `atelier-sample`, **35/1** `editorial-reference`. Six conditional `theme-override` skips; each ran in its applicable context. No retry or flaky pass. |
| [Independent review][review] | **Exit 0.** 65/65 observations: 10 service, 12 serialized totals, 16 headless, 5 race, 22 browser. Six service fixtures and two browser fixtures closed. |
| [Focused commands][focus] | **Exit 0.** Safety, booking constraints, settings, catalog, design, theme, E2E types. Vitest groups 171, 77, 61, 124, 100, 381, 124 and 138 passed. Chromium 47 default, 11 per pack, retries off. [Separate email files][mail] and [fixed orders][ordered] also exited 0. |
| [Independent observations][witness] | **Exit 0.** ISO data, four database races, category pagination, five additional production Chromium checks and five storefront-copy checks in two languages. |
| [Rebuilds][profiles] · `npm run test:e2e:locales` | **Exit 0.** `en` always/never and `es-MX` always/never 7 each, bilingual `always` 11. 39/39 with retries off, including real Mailpit receipt/opt-out and both HTTP smoke modes. |
| [Local rehearsal][drill] and [query replay][queries] | **Exit 0.** Mismatched compiled profile blocked before simulated promotion. Same-SHA bilingual candidate 30 checks, bare Spanish rollback 48, maintenance 46. GET/HEAD × two slash forms × three startup profiles: 12 exact same-origin 308s, preserving duplicate query order, escapes, blank and `+`. |

[The recorded gate tree][tree] matches [the commit][identity]. The header
`2122aa3 (+2 dirty)` counts the staged test and the original untracked issue
draft. The earlier gate's `b508372 (+31 dirty)` counts 30 staged integration
paths and that draft. Post-commit `+1 dirty` is only the draft. The generated
[release report and latest copy][report] were byte-identical; the pre-run
reports were restored. The settings audit still lists ten unclassified reads.
Next warns about the middleware convention. The booking `not-a-uuid` log is
from an intentional [failure and recovery test](../../tests/e2e/admin-list-pagination.spec.ts).

`git diff --cached --check` and `npm run evidence:check` exited 0 on the
planning and report changes. The ten incomplete provenance headers predate
these captures. This check is not a secret scan of the repository history.

**Release boundary.** The [approved adaptation][rollout] changes the smoke
coverage, not release authority. The suites checked all 12 default legal URLs,
six canonical ones per single language, aliases and disabled paths. The
canonical admin path returned 307 to the matching login page, where the
checks found both fields in the same form. The real local builds and database ran behind a
**simulated deployment API**. No hosted promotion, DNS/TLS, production
credentials, data migration or cross-version payment/booking rollback was
verified. [ADR-047](../adr/ADR-047-non-executing-release-html-checks.md) is
still proposed.

## Email test isolation

The initial [nine gates][initial-gate], [65 checks][initial-review],
[observations][initial-witness] and [language and rollback run][initial-languages]
passed on `2122aa3`. The supplemental wrapper still exited **1** on the
[combined email command][initial-red]. The standard verifier runs unit and
integration files in different processes. [Running those files separately][split]
passed 88 unit and 50 integration tests. That did not clear the mixed failure.

[Vitest](../../vitest.config.ts) reuses a worker. The sender unit suite
unregistered its mocks, but the cached email service still referenced the
mocked transport. The transactional test got success without a message ID;
two booking lookups found nothing in Mailpit. Changing **only file order**
reproduced the fault. U = sender unit, B = booking integration, E = email
integration. Each ordering executes the same 16 tests.

| Explicit order | [Before teardown fix][mail-red] | [After, final commit][ordered] |
|---|---|---|
| U-B-E and U-E-B | 3 failures each | 16/16 each |
| B-U-E | 1 failure | 16/16 |
| E-U-B | 2 failures | 16/16 |
| B-E-U and E-B-U | 16/16 each | 16/16 each |

The [focused check before staging][trial] recorded the changed test blob and
original index, not a commit of its own. [The same 12 files][mixed] passed
138/138 after [the reset][delta]. No mock replaces the integration transport.
This is separate from the historical contact timeout. Here seven attempts
from one identity returned five 202s and two 429s; fresh visitors succeeded
in both languages with the limit and timeout unchanged. That does not prove
the cause of the earlier timeout.

## Replay and scope

1. Use [owned sandbox infrastructure][sandbox]. [Docker preflight][docker]:
   `npm run setup` and `npm run doctor` exited 1 (Docker/daemon, `.env.local`
   and container database absent). No changes to the existing service on
   5433. See [cluster and toolchain checks][identity]: Node 22.22.3, npm
   10.9.8, Next 16.5.1, Playwright 1.65.2, Chromium 158, video off.
   Use `npm ci` at the named SHA. No live keys or remote base URLs.
2. Use a **new empty** loopback PostgreSQL 16.16 `commerce` on 55483.
   Point `DATABASE_URL` and `DATABASE_URL_UNPOOLED` at that database and
   export `U` as the absolute parent of **that cluster's** `data` directory
   (e.g. `export U=/absolute/path/to/isolated-cluster`). In a private scratch
   directory `$SOURCE_RUN`, save the **output** of [command 5][seed] as
   `currency.cjs` (JavaScript only). The captured `cat` only prints the script.
   From the repository root, follow the [CI seed order](../../.github/workflows/ci.yml):

   ```bash
   npm run db:migrate &&
     node "${SOURCE_RUN:?}/currency.cjs" &&
     npm run db:seed &&
     node_modules/.bin/tsx scripts/seed.ts &&
     npm run db:seed:legal
   ```

   New stores start MXN. The script checks ownership, the historical migration
   count and an empty catalog before selecting USD. Stop on any failure; this
   recipe is for the named acceptance SHAs, not a later schema. Verify 30 migrations and
   index `0029`, capture-only Mailpit 8026/1026 and a dedicated MinIO bucket
   on 9002. [Health source][health] checks ownership and leftover test DBs.
   Use separate clusters for gate and follow-ups. Serialize Next 3000/3100,
   isolated test ports and all builds. Start with no locale or pack overrides.
3. For `npm run verify` and the numbered commands, use a private scratch
   directory `$SOURCE_RUN` with access to the same `node_modules`. Copy the
   [health script][health] there as `health.cjs` (`$CHECK_HEALTH`); its output
   goes to `$PRECHECK`. Set `$VERIFY_TRANSCRIPT` to a new log path. Update the
   absolute paths in [the E2E compiler config][types] (`$E2E_CONFIG`). For `$W`,
   follow the [six-probe recipe][worker] including the replacement drawer.
   `$OBS` is [Batch C's copy monitor][monitor]. Compare [probe hashes][review]
   and [observation hashes][witness]. Restore the original tracked release
   report after saving the run-specific copy, before the clean-tree rehearsal.
4. In `$EXTRA`, save the code blocks from [witness commands 9–12][sources]
   as `iso.py`, `race.cjs`, `playwright.config.ts` and `accept.spec.ts`.
   `python3 -m pip download --only-binary=:all: --no-deps pycountry==26.2.16 -d "$SOURCE_RUN/iso"`
   supplies data only; the script checks the wheel hash before reading it.
   The [ordered proof][ordered] prints `mail-order.mts`; place it under
   `$SOURCE_RUN`, adjusting the absolute config import. It changes file order
   only. Use `2122aa3` for the negative control and `8a76b41` for the positive.
5. For `$DRILL` use the [published source ranges][harness] for `category.cjs`,
   `rehearse`, `rehearse.cjs` and `query.cjs`, **not** the old database setup.
   Set `CHECK_REVISION=$(git rev-parse HEAD)` and export it. Run the [language
   bundle][languages] last with a clean tracked checkout and an empty scratch
   area for the drill builds. Check every exit and the cleanup lines.

For the original failures see [the independent fixes][earlier], [A][a],
[B][b] and [C][c]. The [documentation matrix][matrix] and [changed paths][docs]
cover the shared contracts, including [cart ownership][ownership], [locale routing][routing]
and [settings][configuration]. No new theme, taxonomy, delivery service or
schema change relative to the pinned main branch. Cache withdrawal (#83),
full media sourcing, MED-01, MED-08 and store-specific branding remain
outside this decision.

[old]: GH-275-ACCEPTANCE-REVIEW.md#integration-baseline-32e0a91
[w5]: https://github.com/jtanori/com/issues/276
[sender]: https://github.com/jtanori/com/pull/336
[currency]: https://github.com/jtanori/com/pull/280
[infra]: https://github.com/jtanori/com/pull/335
[rollout]: ../operations/DEPLOYMENT.md#storefront-language-rollout-275
[sandbox]: ../guides/SANDBOX-TOOLCHAINS.md
[worker]: GH-275-BATCH-A.md#replay
[monitor]: GH-275-BATCH-C.md#replay-and-limits
[harness]: GH-275-ACCEPTANCE-REVIEW.md#pre-merge-evidence
[earlier]: GH-275-ACCEPTANCE-REVIEW.md#independent-fixes
[a]: GH-275-BATCH-A.md#cart-checks
[b]: GH-275-BATCH-B.md#verification
[c]: GH-275-BATCH-C.md#before-the-change
[matrix]: ../adr/ADR-030-continuous-documentation-sync.md
[ownership]: ../adr/ADR-008-cart-guest-checkout.md
[routing]: ../adr/ADR-017-internationalization.md
[configuration]: ../adr/ADR-035-settings-classification-and-runtime-configuration.md
[initial-id]: ../../reports/gh-275-recheck/2122aa3/context/GH-275-LOCAL-EVIDENCE.md#command-1
[docker]: ../../reports/gh-275-recheck/2122aa3/context/GH-275-LOCAL-EVIDENCE.md#command-2
[initial-gate]: ../../reports/gh-275-recheck/2122aa3/GH-275-VERIFICATION.md#command-2
[initial-red]: ../../reports/gh-275-recheck/2122aa3/GH-275-LOCAL-EVIDENCE.md#command-11
[initial-review]: ../../reports/gh-275-recheck/2122aa3/GH-275-REVIEW.md
[initial-witness]: ../../reports/gh-275-recheck/2122aa3/witness/GH-275-REVIEW.md
[initial-languages]: ../../reports/gh-275-recheck/2122aa3/languages/GH-275-LOCAL-EVIDENCE.md
[split]: ../../reports/gh-275-recheck/2122aa3/mail/GH-275-REVIEW.md#command-2
[mail-red]: ../../reports/gh-275-recheck/2122aa3/ordered/GH-275-REVIEW.md#command-2
[trial]: ../../reports/gh-275-recheck/2122aa3/teardown/GH-275-REVIEW.md
[identity]: ../../reports/gh-275-recheck/8a76b41/context/GH-275-LOCAL-EVIDENCE.md
[delta]: ../../reports/gh-275-recheck/8a76b41/context/GH-275-LOCAL-EVIDENCE.md#command-2
[health]: ../../reports/gh-275-recheck/8a76b41/context/GH-275-LOCAL-EVIDENCE.md#command-4
[seed]: ../../reports/gh-275-recheck/8a76b41/context/GH-275-LOCAL-EVIDENCE.md#command-5
[docs]: ../../reports/gh-275-recheck/8a76b41/context/GH-275-LOCAL-EVIDENCE.md#command-6
[tree]: ../../reports/gh-275-recheck/8a76b41/GH-275-VERIFICATION.md#command-1
[gate]: ../../reports/gh-275-recheck/8a76b41/GH-275-VERIFICATION.md#command-2
[report]: ../../reports/gh-275-recheck/8a76b41/GH-275-VERIFICATION.md#command-3
[focus]: ../../reports/gh-275-recheck/8a76b41/GH-275-LOCAL-EVIDENCE.md
[types]: ../../reports/gh-275-recheck/8a76b41/GH-275-LOCAL-EVIDENCE.md#command-3
[unit]: ../../reports/gh-275-recheck/8a76b41/GH-275-LOCAL-EVIDENCE.md#command-4
[cart]: ../../reports/gh-275-recheck/8a76b41/GH-275-LOCAL-EVIDENCE.md#command-5
[payments]: ../../reports/gh-275-recheck/8a76b41/GH-275-LOCAL-EVIDENCE.md#command-6
[attempts]: ../../reports/gh-275-recheck/8a76b41/GH-275-LOCAL-EVIDENCE.md#command-7
[gallery]: ../../reports/gh-275-recheck/8a76b41/GH-275-LOCAL-EVIDENCE.md#command-8
[shell]: ../../reports/gh-275-recheck/8a76b41/GH-275-LOCAL-EVIDENCE.md#command-9
[urls]: ../../reports/gh-275-recheck/8a76b41/GH-275-LOCAL-EVIDENCE.md#command-10
[mixed]: ../../reports/gh-275-recheck/8a76b41/GH-275-LOCAL-EVIDENCE.md#command-11
[browser]: ../../reports/gh-275-recheck/8a76b41/GH-275-LOCAL-EVIDENCE.md#command-12
[atelier]: ../../reports/gh-275-recheck/8a76b41/GH-275-LOCAL-EVIDENCE.md#command-13
[editorial]: ../../reports/gh-275-recheck/8a76b41/GH-275-LOCAL-EVIDENCE.md#command-14
[review]: ../../reports/gh-275-recheck/8a76b41/GH-275-REVIEW.md
[service]: ../../reports/gh-275-recheck/8a76b41/GH-275-REVIEW.md#command-2
[totals]: ../../reports/gh-275-recheck/8a76b41/GH-275-REVIEW.md#command-3
[api]: ../../reports/gh-275-recheck/8a76b41/GH-275-REVIEW.md#command-4
[races]: ../../reports/gh-275-recheck/8a76b41/GH-275-REVIEW.md#command-5
[drawer]: ../../reports/gh-275-recheck/8a76b41/GH-275-REVIEW.md#command-6
[mail]: ../../reports/gh-275-recheck/8a76b41/mail/GH-275-REVIEW.md#command-3
[ordered]: ../../reports/gh-275-recheck/8a76b41/ordered/GH-275-REVIEW.md#command-2
[witness]: ../../reports/gh-275-recheck/8a76b41/witness/GH-275-REVIEW.md
[iso]: ../../reports/gh-275-recheck/8a76b41/witness/GH-275-REVIEW.md#command-3
[settings]: ../../reports/gh-275-recheck/8a76b41/witness/GH-275-REVIEW.md#command-4
[category]: ../../reports/gh-275-recheck/8a76b41/witness/GH-275-REVIEW.md#command-5
[observed]: ../../reports/gh-275-recheck/8a76b41/witness/GH-275-REVIEW.md#command-6
[copy]: ../../reports/gh-275-recheck/8a76b41/witness/GH-275-REVIEW.md#command-7
[sources]: ../../reports/gh-275-recheck/8a76b41/witness/GH-275-REVIEW.md#command-9
[languages]: ../../reports/gh-275-recheck/8a76b41/languages/GH-275-LOCAL-EVIDENCE.md
[profiles]: ../../reports/gh-275-recheck/8a76b41/languages/GH-275-LOCAL-EVIDENCE.md#command-3
[drill]: ../../reports/gh-275-recheck/8a76b41/languages/GH-275-LOCAL-EVIDENCE.md#command-4
[queries]: ../../reports/gh-275-recheck/8a76b41/languages/GH-275-LOCAL-EVIDENCE.md#command-5
