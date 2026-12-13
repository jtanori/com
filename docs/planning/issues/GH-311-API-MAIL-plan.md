# GH-311 — API-MAIL plan (unposted draft)

- **Issue:** [#311](https://github.com/jtanori/com/issues/311) (parent #299)
- **Base:** `bf97400` · **Branch:** `arena/e2513993-com`
- **Status:** owner decisions recorded; implementation started
- **Record:** GitHub is the system of record (ADR-037). This file is an **unposted
  draft** kept because the current token cannot comment on issues
  (`403 Resource not accessible by integration`, the constraint recorded in
  `PENDING-GITHUB-SYNC.md`). Post it with
  `gh issue comment 311 --body-file <this file>` and delete this file once posted.

## Plan (posted before implementation; verified against `bf97400`)

Review of this ticket against the current tree. All four cited code ranges still
point at the claimed code (`service.ts` is now `:31–67`). Baseline: the ticket's
four unit files pass **62/62** at `bf97400`; `npm run audit:settings` passes.

### Corrections and additions to the finding

1. **A settings read failure usually does not throw.** `getStoredConfiguration()`
   catches DB failures and returns `{}`, so `resolveFromAddress()` normally
   receives the registry *fallback* (`orders@commerce.local`), not an exception.
   Policy therefore keys on **provenance** (`stored` / `env` / `fallback`), not
   only on the value.
2. **A stored local value outranks a configured env sender.** Verified by running
   `resolveAdminSettings`: with `EMAIL_FROM=Store <no-reply@shop.test>` and a
   stored `email.fromAddress: "orders@commerce.local"`, the **stored** value wins
   (`source: "stored"`). An operator who fixes the env var still ships `.local`
   to Resend. This is a third failure mode the ticket body does not name.
3. **The sender setting accepts anything.** `registry.ts:284` is
   `z.string().trim().min(3).max(320)`; executing it accepts `not-an-email`,
   `a b c` and `x\r\nBcc: victim@evil.test`. The release gate
   (`check-env-contract.ts:386–396`) checks presence only. "Malformed" currently
   has no guard anywhere.
4. **Header safety is broken on the inbound contact subject.**
   `ContactMessageSchema.subject` is `z.string().trim().max(200)` — Zod `trim()`
   strips edges only, so an interior CRLF survives (verified) and is
   interpolated raw into `[Contact] ${subject}…` (`contact/service.ts:166`),
   contradicting the comment above it. The staff-reply path does strip CRLF
   (`:812`). This also appears to be the open CodeRabbit "injection in the
   contact reply path" finding on #195; it should be closed once, here.
5. **Escaping gap folded in (owner decision).** `templates/order-confirmation.ts`
   interpolates product title, variant, option values and the shipping address
   unescaped, and `booking/email.ts:50–53` puts raw URLs in `href`. In scope.

### Decisions

- **Contact `From` stays `CONTACT_EMAIL`** (owner decision). The sender/recipient
  overlap is documented as intentional: `From` and `To` are the same monitored
  mailbox, `Reply-To` is the visitor.
- Mailpit remains permissive (capture cannot deliver); **Resend fails closed**
  on an absent, unreadable, malformed or capture-only sender, **before** any
  provider request, classified `confirmed: true` so contact delivery keeps its
  retryable pre-send semantics.
- The release gate stays **presence-only**. Runtime enforces shape; the gate's
  new work is out of scope (documented instead).
- English-only copy for all transactional mail stays a non-goal.

### Work (one PR, three commits)

**1 — Sender policy (AC-01, AC-02).** New pure `src/modules/email/sender.ts`:
`parseMailbox` (hoisted from `mailpit.ts`), `validateSender`,
`resolveSenderIdentity({ transport, configured, readFailed })`, `sanitizeReplyTo`.
`EmailService.send` resolves the transport first, then the sender through
`getResolvedSettings()` so provenance is visible; a `.local`/`.test`/`.invalid`/
`.example`/dotless domain is capture-only and is refused for Resend. `resend.ts`
drops its `orders@commerce.local` fallback. `email.fromAddress` gains a mailbox
schema (formatted `Name <addr>` or bare). Reply-To is header-sanitised and
omitted when unusable rather than failing a send. New
`tests/unit/email-sender.test.ts` matrix: configured / blank / whitespace /
local-only / malformed / CRLF / read-failure × resend-production / mailpit-dev /
staging escape hatch, asserting no provider call on failure and `confirmed`.
`email.test.ts`'s permissive read-failure assertion is rewritten as a
dev-allowed / prod-blocked pair, not deleted.

**2 — Templates (AC-03).** Four pure renderers into the existing
`src/modules/email/templates/` (booking lifecycle, contact notification,
acknowledgment, staff reply) with subjects, text and HTML; shared
`templates/html.ts` replaces five duplicate `escapeHtml` copies and adds
`escapeAttr`/`sanitizeHeader`; existing `order-confirmation` and the booking URLs
escape correctly. Subjects stay byte-identical for clean input so
`tests/integration/booking-email.test.ts` remains the compatibility proof.

**3 — Docs and evidence (AC-04 + ADR-030).** ADR-036 amendment, `EMAIL-PROVIDERS.md`,
`docs/domains/communications.md`, `SETTINGS-MATRIX.md`, env templates, settings
help copy in both locales. Evidence: redacted from/Reply-To/envelope matrix,
Mailpit capture and a Resend fetch fixture, tested SHA, commands, exits, and
service limitations. `npm run verify` once on the reviewed batch.

### Verification notes

The ticket's `pg_isready` step cannot run in the sandbox (embedded-postgres ships
no `pg_isready`); the fallback is `pg_ctl status` / the JS client plus the
documented Mailpit stub, with CI for real-service parity. No migration, no new
dependency, no provider change, no transport change; #294 and #195 delivery state
machines are untouched.
