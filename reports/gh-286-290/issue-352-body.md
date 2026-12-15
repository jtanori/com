Refs #288 (R-01.4) · Refs #275 · Refs #276 (W5) · Evidence gap only — no code change required

Tracking issue for the one acceptance gap that survives the review of [PR #341](https://github.com/jtanori/com/pull/341): **authorized provider-sandbox (or staging) evidence** for the session/settlement race and the signed webhook path. Local fixtures, intercepted `fetch` and locally signed events prove serialization and persistence behavior only. **They do not prove provider behavior** and must not be cited as provider acceptance (per this batch's rule: use only authorized provider sandboxes for provider claims; record missing access as a limitation, not a pass).

## Already proven locally (not provider acceptance)

Recorded in [`reports/gh-288/VERIFICATION.md`](https://github.com/jtanori/com/blob/b383f9b4ebfb4767b5958f7dbe94e7ce5b377221/reports/gh-288/VERIFICATION.md) (tested on `5da4d79e`, implementation merged via #344 → `8bf14128`), the probe record [`reports/gh-275-recheck/8a76b41/GH-275-REVIEW.md`](https://github.com/jtanori/com/blob/390243e115dc17b8fbbe427add828c03683a9045/reports/gh-275-recheck/8a76b41/GH-275-REVIEW.md) (exit 0), and the suites on [PR #341](https://github.com/jtanori/com/pull/341) head `390243e1`:

- **R-01.1** — 12/12 saved-order / serialized-request / payment-row totals across Stripe USD, Stripe MXN and Conekta MXN (integer minor units, 16% tax rounded once, 500 shipping below a 10,000 threshold). Both serialized requests per retry matched the saved total; same provider key reused.
- **R-01.2** — unsupported provider/currency pairs and invalid outbound totals (negative, fractional, unsafe, non-reconciling) rejected before `fetch`; Conekta USD rejected without any request.
- **R-01.3 / A7** — JSON `null`, malformed JSON, missing ID, wrong amount and wrong currency in 2xx replies yield typed `payment_pending` (web) / `409 payment_pending` (API) with the order, hold and cart retained and no payment row; definitive `402` cancels and releases. Same-key recovery converges with one order, one reservation set and one matching payment.
- **R-01.4 (local half only)** — the strengthened signed-webhook race test [`tests/integration/payments-checkout.test.ts` → "reconciles a webhook that wins the race with session persistence and serializes concurrent replays"](https://github.com/jtanori/com/blob/b383f9b4ebfb4767b5958f7dbe94e7ce5b377221/tests/integration/payments-checkout.test.ts) shows, on real PostgreSQL, one processed event, one replay, one succeeded payment, exactly one stock decrement and one reservation release. This is local signed-event regression evidence for the reused W5 behavior — **not** evidence that Stripe or Conekta delivered a sandbox webhook.

## What an authorized provider-sandbox run must demonstrate

Run with **authorized** Stripe test-mode and Conekta sandbox (or staging) credentials supplied and supervised by the account owner. No live charges. Use the R-01 fixture values (subtotals 9,999 / 10,000 / 10,001 / 10,004 minor units, 16% tax, 500 shipping below 10,000) so results are comparable with the local matrix.

1. **Totals on the wire.** For each supported pair (Stripe USD, Stripe MXN, Conekta MXN): the provider-side session/charge amount and currency equal the saved order total exactly on the first request and on a retry after a lost reply, under one reused provider key. No second session/charge.
2. **Session/settlement race (R-01.4).** Deliver the provider's real signed success webhook before the session-persistence write completes, then again in the opposite interleaving: the settled payment is never overwritten, the stock changes exactly once, and the order settles exactly once. Reference this separately from the serialization tests; reuse #276 W5 signed-webhook handling as-is (no new adapter, ledger or webhook path).
3. **Same-key recovery against the provider.** After a lost first reply, the retry reaches the provider with the same idempotency key and no duplicate session/charge is created provider-side.
4. **Definitive vs ambiguous classification on real HTTP.** A genuine provider decline/4xx is classified as definitive (cancel + release); an unknown/inconsistent 2xx (where the sandbox can produce one) stays `payment_pending` with the order, hold and original key retained.

## Evidence checklist (attach to this issue)

- [ ] Tested SHAs, exact commands, exits, skips and service limitations (ADR-019: command logs and timestamps in `reports/`).
- [ ] Redacted order/request/response/payment matrix for the wire totals; idempotency **key equality** only — never raw keys.
- [ ] Both race timelines with observed waits, response pairs, and order/hold/payment/stock counts before and after.
- [ ] No secrets, customer data, session identifiers or raw provider payloads. No mocked infrastructure presented as real.
- [ ] Any part the sandbox cannot exercise recorded as a limitation, not a pass.

## Constraints

- Do not close #288 or this issue on fixture-only evidence. Keep #275 open for combined acceptance.
- Issue references stay non-closing; this issue tracks evidence only. The implementation reference is [PR #341](https://github.com/jtanori/com/pull/341) (head `390243e1`, whose local payment regression evidence is verified and whose provider-sandbox acceptance is recorded as **blocked / unverified**).
