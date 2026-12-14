# #288 authorized provider-test acceptance worksheet

Copy this worksheet for an actual run. **All results start NOT RUN.** The template
is not evidence. Follow [the runbook](../guides/PAYMENT-SANDBOX-ACCEPTANCE.md).
Do not include secrets, customer details, signatures, cart/order/provider IDs,
redirect URLs, raw provider bodies or HARs. Use the stable case labels below.

## Provenance and authorization

- Tested commit SHA:
- Date/time (UTC):
- Authorized operator:
- Stripe account confirmed in test/sandbox mode (yes/no; no account identifiers):
- Conekta account/key confirmed in test mode (yes/no; no account identifiers):
- Local dedicated DB ownership verified (yes/no):
- DB currency matches active app group (yes/no):
- Only intended provider enabled in each group (yes/no):
- App / Node / PostgreSQL versions:
- Capture-only email verified (yes/no):
- Webhook-only relay/tunnel and genuine provider-delivery method:
- Environment differences and limitations:

## Totals and settlement matrix

All amounts are integer minor units. Expected includes option delta, tax and
shipping exactly once. Fill **observed** columns from the provider's test dashboard
and allowlisted local snapshots, not by copying expected values. Attach only
sanitized snapshot files or redacted observations.

| Case              | Expected total | Observed order | Observed provider total/currency | Observed payment | Session snapshot exit | Paid snapshot exit | Same-event resend HTTP | Replay snapshot exit / cmp exit | Result  |
| ----------------- | -------------: | -------------- | -------------------------------- | ---------------- | --------------------- | ------------------ | ---------------------- | ------------------------------- | ------- |
| stripe-usd-9999   |     12,099 USD |                |                                  |                  |                       |                    |                        |                                 | NOT RUN |
| stripe-usd-10000  |     11,600 USD |                |                                  |                  |                       |                    |                        |                                 | NOT RUN |
| stripe-usd-10001  |     11,601 USD |                |                                  |                  |                       |                    |                        |                                 | NOT RUN |
| stripe-usd-10004  |     11,605 USD |                |                                  |                  |                       |                    |                        |                                 | NOT RUN |
| stripe-mxn-9999   |     12,099 MXN |                |                                  |                  |                       |                    |                        |                                 | NOT RUN |
| stripe-mxn-10000  |     11,600 MXN |                |                                  |                  |                       |                    |                        |                                 | NOT RUN |
| stripe-mxn-10001  |     11,601 MXN |                |                                  |                  |                       |                    |                        |                                 | NOT RUN |
| stripe-mxn-10004  |     11,605 MXN |                |                                  |                  |                       |                    |                        |                                 | NOT RUN |
| conekta-mxn-9999  |     12,099 MXN |                |                                  |                  |                       |                    |                        |                                 | NOT RUN |
| conekta-mxn-10000 |     11,600 MXN |                |                                  |                  |                       |                    |                        |                                 | NOT RUN |
| conekta-mxn-10001 |     11,601 MXN |                |                                  |                  |                       |                    |                        |                                 | NOT RUN |
| conekta-mxn-10004 |     11,605 MXN |                |                                  |                  |                       |                    |                        |                                 | NOT RUN |

## Independent webhook observations (not synthetic signatures)

For every case, record genuine provider delivery 2xx and a redelivery of the same
real event with valid provider signing. Use case labels; omit event IDs/headers.

- [ ] Test payment confirmed in provider dashboard, not just a browser return URL.
- [ ] Genuine Stripe signed deliveries validated by the unchanged app handler.
- [ ] Genuine Conekta signed deliveries validated by the unchanged app handler.
- [ ] Each settled case: one matching succeeded payment and paid order.
- [ ] Each case stock: custom 20 → 18; remainder 20 → 19; reservations → 0.
- [ ] Same-event redelivery accepted; local before/after snapshots identical.
- [ ] No manual order/payment updates, signature forgery or validation bypass.
- [ ] Provider delivery/total screenshots cropped and redacted before sharing.

## Separate automated evidence (do not conflate with provider acceptance)

- 12-case actual serialization / database regression evidence reference:
- Web/API malformed/null/mismatched response and same-key recovery evidence:
- Definitive failure compensation evidence:
- Early signed-webhook/session-persistence race and stock-idempotency evidence:
- CI run / tested SHA:

## Failures, skips and review

| Case/criterion | Actual observation | Command exit / HTTP | Retained/released state | Limitation or follow-up |
| -------------- | ------------------ | ------------------- | ----------------------- | ----------------------- |
|                |                    |                     |                         |                         |

Overall status: **NOT RUN** (replace with Verified / Failed / Blocked after execution).
Missing access and skipped cases are not passes. Any waiver needs explicit owner
approval; this worksheet does not alter #288's acceptance criteria.

- Reviewer and date:
- Evidence reviewed against R-01.1–R-01.4 / A7:
- Remaining work / owner:
- #288 closure decision:
- #275 combined acceptance remains separate:
- Test endpoint/tunnel stopped and test secrets removed from temporary shell:
