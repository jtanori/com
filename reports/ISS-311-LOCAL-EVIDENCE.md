# command: npx vitest run tests/unit && npx vitest run tests/integration/email.test.ts tests/integration/booking-email.test.ts tests/integration/contact-inbox.test.ts tests/integration/contact-helpdesk.test.ts && npm run audit:settings && npm run catalog:check && npm run lint && npx tsc --noEmit

# revision: bf97400 + working tree (GH-311, uncommitted at capture)

# runner: sandbox (Node 22.22.3, embedded PostgreSQL 16.16, Mailpit HTTP stub)

# date: 2026-12-13T21:45:00.000Z

# exit: 0

# GH-311 / API-MAIL — local evidence (capture only)

- **Issue:** [#311](https://github.com/jtanori/com/issues/311) (parent #299)
- **Branch:** `arena/e2513993-com`, baseline `bf97400`
- **Date:** 2026-12-13
- **Environment:** sandbox, Node 22.22.3, local PostgreSQL **16.16**
  (`@embedded-postgres/linux-x64`, port 5433, `pg_ctl status` = running),
  Mailpit **HTTP stub** (`scripts/sandbox/mailpit-stub.cjs`, `127.0.0.1:8026`).
- **Fidelity limits:** the Mailpit stub implements `send`/`messages`/`message`
  only. It records the JSON that `sendMailpitEmail` posts, so the assertions
  below prove **what the application sent**, not SMTP-level envelope handling by
  the real Mailpit container. It is not Resend and not a production provider.
  This is capture, never delivery evidence.

## 1. Gates

| Gate                        | Command                                                                                                                                                                     | Result                                                                                                                                                                                                                        |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Typecheck                   | `npx tsc --noEmit`                                                                                                                                                          | exit 0                                                                                                                                                                                                                        |
| Lint                        | `npm run lint` (`bash scripts/lint.sh`)                                                                                                                                     | exit 0                                                                                                                                                                                                                        |
| Unit                        | `npx vitest run tests/unit`                                                                                                                                                 | **166 files, 2007 passed**, 0 failed                                                                                                                                                                                          |
| Settings audit              | `npm run audit:settings`                                                                                                                                                    | all `block` checks pass; the single `WARN` (`settings-classified`) is the pre-existing unclassified-vars list, unchanged by this work                                                                                         |
| Catalog                     | `npm run catalog:check`                                                                                                                                                     | OK (no UI inventory change)                                                                                                                                                                                                   |
| Integration (ticket subset) | `npx vitest run tests/integration/email.test.ts tests/integration/booking-email.test.ts tests/integration/contact-inbox.test.ts tests/integration/contact-helpdesk.test.ts` | **4 files, 33 passed**                                                                                                                                                                                                        |
| Integration (full suite)    | `npx vitest run tests/integration`                                                                                                                                          | 22 files failed / 54 passed, **43 failed / 475 passed / 61 skipped** — **identical** to the same run on the stashed baseline. The failures are the sandbox's missing MinIO/S3 and browser/provider services, not this change. |
| Build                       | `npm run build` (local, `NODE_ENV=production`)                                                                                                                              | exit 0, all routes compiled                                                                                                                                                                                                   |
| E2E                         | not run here                                                                                                                                                                | requires Chromium in this sandbox; covered by CI Gate 6                                                                                                                                                                       |

The ticket's `pg_isready` step is unavailable in this sandbox (embedded-postgres
ships only `initdb`, `pg_ctl`, `postgres`); `pg_ctl status` was used instead.

## 2. Sender / transport matrix (`tests/unit/email-sender.test.ts`)

25 assertions covering every row the issue names, plus the transport axis:

| Sender state                                 | Resend (production)                  | Mailpit (capture)     |
| -------------------------------------------- | ------------------------------------ | --------------------- |
| configured, deliverable                      | used verbatim                        | used verbatim         |
| registry fallback `orders@commerce.local`    | **refused** (`local_domain`)         | used (capture sender) |
| stored local value outranking a good env var | **refused** (`local_domain`)         | used                  |
| blank / absent                               | **refused** (`missing`)              | local capture sender  |
| malformed (`not-an-email`, `a b c`)          | **refused** (`malformed`)            | local capture sender  |
| CRLF (`x\r\nBcc: …`)                         | **refused** (`unsafe_characters`)    | local capture sender  |
| settings read failure                        | **refused** (`settings_unavailable`) | local capture sender  |
| settings read failure + explicit `from`      | used (explicit wins)                 | used                  |

Failures are `EmailDeliveryError` with `confirmed: true` — verified in
`tests/unit/email.test.ts` (Resend refusal cases) and live below.

Schema parity is asserted directly: for each sample value,
`mailboxAddress.safeParse(v).success === validateSender(v).ok`, so a sender the
admin form accepts is exactly a sender the runtime can address.

## 3. Live probes (Mailpit stub, synthetic data)

### 3.1 Capture path — no configured sender, `EMAIL_PROVIDER=mailpit`

```
capture send: {"id":"22b5c6f5-…","provider":"mailpit","success":true}
```

A missing setting does not block a capture send; the local sender is used.

### 3.2 Resend path — capture-only sender, `NODE_ENV=production`

```
resend + capture-only sender -> EmailDeliveryError confirmed=true ::
  Email sender rejected: email.fromAddress is on a reserved/capture-only domain
  (.local/.test/.invalid/.example or a dotless host); Resend cannot deliver from it.
  Configure the verified store address
provider requests so far: 0
resend + valid sender -> {"id":"re_probe","provider":"resend","success":true}
url: https://api.resend.com/emails
```

Zero provider requests on refusal; exactly one on success. The error text
carries no address (asserted in the unit matrix too).

### 3.3 Envelope and Reply-To matrix (Mailpit capture, redacted)

Domains are kept, local parts redacted. `From`/`To`/`Reply-To` are as the
application sent them.

| Message                            | From                                       | To                      | Reply-To                |
| ---------------------------------- | ------------------------------------------ | ----------------------- | ----------------------- |
| Order confirmation (transactional) | `Store <orders@commerce.local>`            | buyer address           | —                       |
| Booking confirmed                  | `Store <orders@commerce.local>`            | booker address          | —                       |
| Contact notification               | `Commerce Starter <support@commerce.test>` | `support@commerce.test` | **the visitor**         |
| Visitor acknowledgment             | `Commerce Starter <support@commerce.test>` | **the visitor**         | `support@commerce.test` |

The visitor address never appears in `From`; the store address never appears in
the notification's `Reply-To` — the F-S02 contract holds on the captured wire
format.

### 3.4 Header safety and escaping (Mailpit capture)

Submitted subject: `Where is my order?\r\nBcc: attacker@evil.test`

| Property                                              | Observed                                                                 |
| ----------------------------------------------------- | ------------------------------------------------------------------------ |
| captured subject                                      | `[Contact] Where is my order? Bcc: attacker@evil.test (ORD-…)`           |
| contains CR or LF                                     | **false** — the injection cannot start a header line                     |
| body containing `<script>alert(1)</script>`           | rendered escaped; no `<script>` in HTML, `<script>` intact in plain text |
| booking recipient name `<img src=x onerror=alert(1)>` | escaped in HTML (`&lt;img …`), no attribute executes                     |
| booking `voiceOnlyUrl` = `javascript:alert(1)`        | **not rendered as a link**; no `javascript:` in HTML                     |

### 3.5 Brand-name guard (follow-up on this PR)

`storeSender()` interpolated the raw brand name into a quoted `From`. A fork
renamed to `A <B> Store` produced `"A <B> Store" <support@shop.com>`, which the
policy refused as `malformed` — every contact notification and staff reply would
fail over a rename.

| Construction                                | Result                                                                  |
| ------------------------------------------- | ----------------------------------------------------------------------- |
| old: `"${brand}" <addr>` with `A <B> Store` | `{"ok":false,"problem":"malformed"}`                                    |
| new: `formatSender("A <B> Store", addr)`    | `{"ok":true,"mailbox":{"email":"support@shop.com","name":"A B Store"}}` |

Covered by `tests/unit/email-sender.test.ts` for 8 brand names (angle brackets,
quotes, markup, padding, empty) asserting `validateSender(formatSender(...)).ok`
and, for the Resend policy, `{ from: header }`.

## 4. Hosted CI (real services)

Run [49167498867](https://github.com/jtanori/com/actions/runs/49167498867) on
PR #336, commit `04cfc6b`:

| Job                                                                     | Result                                                                   |
| ----------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| Full System Verification (Static, Unit, Integration, Build)             | **pass** (5m49s) — includes the real Mailpit container and the E2E gates |
| Migration phase / rehearsal, Schema drift                               | pass                                                                     |
| Secret scan (gitleaks), GitGuardian, Dependency audit (npm, production) | pass                                                                     |
| Issue linkage (PR only)                                                 | pass                                                                     |
| Vercel preview                                                          | pass                                                                     |

That run is the real-service verification for the Mailpit half of AC-04. It does
**not** verify Resend delivery or sender-domain authorization.

## 5. What was not verified here

- Real Mailpit container / SMTP: the stub is HTTP capture only. CI Gate 4 runs
  the real container against the same assertions (see §4 — it passed).
- Real Resend delivery and sender-domain authorization: no key, no external
  delivery attempted. `npm run smoke:resend --dry-run` remains the operator step.
- `deploy:verify-settings` against a live deployment.
- E2E, `next build`, themed E2E: not run in this sandbox.
