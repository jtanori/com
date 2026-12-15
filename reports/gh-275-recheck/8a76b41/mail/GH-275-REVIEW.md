# command: git rev-parse HEAD HEAD^{tree} HEAD^1 HEAD^^2 origin/main && git hash-object "$W"/{owned,remaining,totals,headless,races,drawer}.cjs && set -eu; git rev-parse HEAD HEAD^{tree} origin/main; git write-tree; git hash-object tests/{unit/email,integration/email,integration/booking-email}.test.ts vitest.config.ts; cat "$PRECHECK"; node_modules/.bin/vitest --version && node_modules/.bin/vitest run tests/unit/{email,email-templates,email-sender,email-scope-guards,email-transport,email-provider}.test.ts --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/integration/{email,booking-email,email-verification,contact-inbox,contact-rate-limit,newsletter}.test.ts --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --sequence.shuffle.files --sequence.seed=1 --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --sequence.shuffle.files --sequence.seed=2 --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --sequence.shuffle.files --sequence.seed=3 --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --sequence.shuffle.files --sequence.seed=8 --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --sequence.shuffle.files --sequence.seed=11 --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --sequence.shuffle.files --sequence.seed=20 --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/unit/email.test.ts tests/integration/email.test.ts --sequence.shuffle.files --sequence.seed=3 --reporter=verbose 2>&1 && node_modules/.bin/vitest run tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --sequence.shuffle.files --sequence.seed=8 --poolOptions.forks.isolate --reporter=verbose 2>&1 && node "$SOURCE_RUN/health.cjs"
# revision: 8a76b41 (+1 dirty)
# runner: sandbox
# date: 2026-12-13T23:22:05.366Z
# exit: 0

# GH-275 — REVIEW

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD HEAD^{tree} HEAD^1 HEAD^^2 origin/main && git hash-object "$W"/{owned,remaining,totals,headless,races,drawer}.cjs`
- **date**: 2026-12-13T23:22:05.366Z
- **exit**: 0

```text
8a76b41ff33e960679a60dacca4d13074870a72a
0f5831e398f88a6943a8ba27a3e4aa1047a9bb93
2122aa381dbe6240a99bfcc58dec4e4745a31496
fd4cc07180067f73b2da8fb977b2bc8f2c7009f3
fd4cc07180067f73b2da8fb977b2bc8f2c7009f3
d5093b8009cfa2cbc4b0061be04f462f915a1947
900aeda4a6c84a17de6e8eac66b7d11745eefb36
19473564fec1f8b619df7567dff2d8c209bfcb8f
519fea563b3eb05f0803d6b7788c46ff1fc535d4
1a8e708f470ceabf52bfddb7b21ce8ab3cc7d210
4ec0f7fc915ae46b278aa403784f68b2005b6125
```

### Command 2

- **command**: `set -eu; git rev-parse HEAD HEAD^{tree} origin/main; git write-tree; git hash-object tests/{unit/email,integration/email,integration/booking-email}.test.ts vitest.config.ts; cat "$PRECHECK"; node_modules/.bin/vitest --version`
- **date**: 2026-12-13T23:22:05.680Z
- **exit**: 0

```text
8a76b41ff33e960679a60dacca4d13074870a72a
0f5831e398f88a6943a8ba27a3e4aa1047a9bb93
fd4cc07180067f73b2da8fb977b2bc8f2c7009f3
0f5831e398f88a6943a8ba27a3e4aa1047a9bb93
2a68706e10de61f0d09ed99012a319fd57c15746
508f9ae8ba5a6197ccab5c5c1a7e73128edfe902
6202506fe6119a0fc0eae54c51d6154e04cf3541
d253ab513d3b3c416e0b9d4d91336998b160c936
Local owned PostgreSQL on 55483, version 16.16 migrations 30 disposable db count 0
Valid 0029: orders (assigned_to_user_id, created_at, id).
8026/api/v1/info 200
9002/minio/health/live 200
SMTP 1026: 220 greeting; capture only, no submission
Test port available: 3000
Test port available: 3100
Chromium 158.0.8127.0 video disabled for sandbox: true
vitest/3.2.7 linux-x64 node-v22.22.3
```

### Command 3

- **command**: `node_modules/.bin/vitest run tests/unit/{email,email-templates,email-sender,email-scope-guards,email-transport,email-provider}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:22:07.964Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 16ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 22ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 1ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 631ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 16ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 27ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 30ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 20ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 33ms
 ✓ tests/unit/email-scope-guards.test.ts > Unit: email scope guards (ISS-127 AC-13/AC-14) > has no Postmark, SendGrid, or other provider adapter 25ms
 ✓ tests/unit/email-scope-guards.test.ts > Unit: email scope guards (ISS-127 AC-13/AC-14) > has no console transport 12ms
 ✓ tests/unit/email-scope-guards.test.ts > Unit: email scope guards (ISS-127 AC-13/AC-14) > sends no List-Unsubscribe header anywhere 23ms
 ✓ tests/unit/email-scope-guards.test.ts > Unit: email scope guards (ISS-127 AC-13/AC-14) > has no provider interface/abstraction layer for the transport 29ms
 ✓ tests/unit/email-scope-guards.test.ts > Unit: email scope guards (ISS-127 AC-13/AC-14) > never logs a recipient address or a message body 20ms
 ✓ tests/unit/email-scope-guards.test.ts > Unit: email scope guards (ISS-127 AC-13/AC-14) > keeps the email modules free of any provider SDK dependency 2ms
 ✓ tests/unit/email-provider.test.ts > Unit: email provider matrix (ISS-127 AC-01/AC-02) > 'production defaults to resend (inferr…' 0ms
 ✓ tests/unit/email-provider.test.ts > Unit: email provider matrix (ISS-127 AC-01/AC-02) > 'production with EMAIL_PROVIDER=resend…' 0ms
 ✓ tests/unit/email-provider.test.ts > Unit: email provider matrix (ISS-127 AC-01/AC-02) > 'production with EMAIL_PROVIDER=resend…' 0ms
 ✓ tests/unit/email-provider.test.ts > Unit: email provider matrix (ISS-127 AC-01/AC-02) > 'production with a blank key fails clo…' 0ms
 ✓ tests/unit/email-provider.test.ts > Unit: email provider matrix (ISS-127 AC-01/AC-02) > 'production with nothing configured ca…' 0ms
 ✓ tests/unit/email-provider.test.ts > Unit: email provider matrix (ISS-127 AC-01/AC-02) > 'production rejects mailpit' 0ms
 ✓ tests/unit/email-provider.test.ts > Unit: email provider matrix (ISS-127 AC-01/AC-02) > 'production honours the explicit stagi…' 0ms
 ✓ tests/unit/email-provider.test.ts > Unit: email provider matrix (ISS-127 AC-01/AC-02) > 'the escape hatch requires the literal…' 0ms
 ✓ tests/unit/email-provider.test.ts > Unit: email provider matrix (ISS-127 AC-01/AC-02) > 'the escape hatch does not rescue smtp…' 0ms
 ✓ tests/unit/email-provider.test.ts > Unit: email provider matrix (ISS-127 AC-01/AC-02) > 'smtp is a legacy alias for mailpit ou…' 0ms
 ✓ tests/unit/email-provider.test.ts > Unit: email provider matrix (ISS-127 AC-01/AC-02) > 'development defaults to mailpit' 0ms
 ✓ tests/unit/email-provider.test.ts > Unit: email provider matrix (ISS-127 AC-01/AC-02) > 'test defaults to mailpit' 0ms
 ✓ tests/unit/email-provider.test.ts > Unit: email provider matrix (ISS-127 AC-01/AC-02) > 'development can still choose mailpit …' 0ms
 ✓ tests/unit/email-provider.test.ts > Unit: email provider matrix (ISS-127 AC-01/AC-02) > 'an unknown provider is reported, not …' 0ms
 ✓ tests/unit/email-provider.test.ts > Unit: email provider matrix (ISS-127 AC-01/AC-02) > only the literal true opens the escape hatch 0ms
 ✓ tests/unit/email-provider.test.ts > Unit: email provider matrix (ISS-127 AC-01/AC-02) > never resolves to mailpit in production without the override 0ms
 ✓ tests/unit/email-provider.test.ts > Unit: replyTo on both transports (ISS-127 AC-03) > sends `reply_to` to Resend only when requested 5ms
 ✓ tests/unit/email-provider.test.ts > Unit: replyTo on both transports (ISS-127 AC-03) > sends `ReplyTo` to Mailpit only when requested, parsed into its structured shape 1ms
 ✓ tests/unit/email-provider.test.ts > Unit: replyTo on both transports (ISS-127 AC-03) > parses a formatted sender into Mailpit's structured address 0ms
 ✓ tests/unit/email-provider.test.ts > Unit: transport delivery failures (ISS-127 AC-02) > refuses to fall back to Mailpit when Resend has no key 0ms
 ✓ tests/unit/email-provider.test.ts > Unit: transport delivery failures (ISS-127 AC-02) > propagates a Resend rejection instead of reporting success 1ms
 ✓ tests/unit/email-provider.test.ts > Unit: transports log nothing about the message (ISS-127 AC-03) > completes both transports without touching the console 3ms
 ✓ tests/unit/email-templates.test.ts > GH-311 AC-03: booking lifecycle renderer > keeps the delivered subjects byte-identical 1ms
 ✓ tests/unit/email-templates.test.ts > GH-311 AC-03: booking lifecycle renderer > renders both optional links when present and omits them when absent 2ms
 ✓ tests/unit/email-templates.test.ts > GH-311 AC-03: booking lifecycle renderer > escapes the recipient name and refuses non-http links 0ms
 ✓ tests/unit/email-templates.test.ts > GH-311 AC-03: contact notification renderer > neutralises CRLF in the visitor-supplied subject 0ms
 ✓ tests/unit/email-templates.test.ts > GH-311 AC-03: contact notification renderer > keeps the default subject and the order suffix 0ms
 ✓ tests/unit/email-templates.test.ts > GH-311 AC-03: contact notification renderer > escapes every field and keeps line breaks in the body 0ms
 ✓ tests/unit/email-templates.test.ts > GH-311 AC-03: contact acknowledgment and staff reply > greets with the first name, escapes it, and carries the order reference 0ms
 ✓ tests/unit/email-templates.test.ts > GH-311 AC-03: contact acknowledgment and staff reply > replies in thread and renders staff text as text, never markup 0ms
 ✓ tests/unit/email-templates.test.ts > GH-311 AC-03: pre-existing templates escape their inputs > escapes product, option and address fields in the order confirmation 1ms
 ✓ tests/unit/email-templates.test.ts > GH-311: shared HTML helpers > escapes the five significant characters 0ms
 ✓ tests/unit/email-templates.test.ts > GH-311: shared HTML helpers > collapses control characters in headers and preserves internal spaces 0ms
 ✓ tests/unit/email-templates.test.ts > GH-311: shared HTML helpers > accepts only absolute http(s) URLs 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: sender/transport matrix (GH-311 AC-01) > resend: a configured, deliverable sender is used verbatim 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: sender/transport matrix (GH-311 AC-01) > resend: a bare configured address is accepted 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: sender/transport matrix (GH-311 AC-01) > resend: the registry fallback (orders@commerce.local) is refused 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: sender/transport matrix (GH-311 AC-01) > resend: a stored local value outranking a good env var is refused 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: sender/transport matrix (GH-311 AC-01) > resend: a blank value is refused 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: sender/transport matrix (GH-311 AC-01) > resend: an absent value is refused 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: sender/transport matrix (GH-311 AC-01) > resend: a malformed value is refused 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: sender/transport matrix (GH-311 AC-01) > resend: an address with a space is refused 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: sender/transport matrix (GH-311 AC-01) > resend: a CRLF header injection is refused 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: sender/transport matrix (GH-311 AC-01) > resend: a settings read failure is a controlled failure 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: sender/transport matrix (GH-311 AC-01) > resend: a read failure does not block an explicit sender 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: sender/transport matrix (GH-311 AC-01) > mailpit: a configured sender is kept 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: sender/transport matrix (GH-311 AC-01) > mailpit: the local fallback is usable 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: sender/transport matrix (GH-311 AC-01) > mailpit: an absent value uses the local capture sender 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: sender/transport matrix (GH-311 AC-01) > mailpit: a malformed value does not block a capture send 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: sender/transport matrix (GH-311 AC-01) > mailpit: a settings read failure does not block a capture send 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: sender/transport matrix (GH-311 AC-01) > smtp: a local sender is refused like a delivering transport 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: sender/transport matrix (GH-311 AC-01) > covers every transport the ADR allows 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: mailbox validation (GH-311 AC-01) > accepts the formatted header the admin field stores 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: mailbox validation (GH-311 AC-01) > rejects anything that is not one mailbox 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: mailbox validation (GH-311 AC-01) > rejects header-breaking characters and a second address in the display name 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: mailbox validation (GH-311 AC-01) > matches the settings schema, so a saved sender is a sendable sender 84ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: mailbox validation (GH-311 AC-01) > treats reserved and dotless domains as capture-only 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: staff reply / Reply-To escaping (GH-311 AC-03) > keeps one mailbox and strips CRLF 1ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: staff reply / Reply-To escaping (GH-311 AC-03) > parses a display name without inventing one 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: store sender display names (GH-311) > always produces a header the sender policy accepts 2ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: store sender display names (GH-311) > strips only the characters that would split the mailbox 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: store sender display names (GH-311) > falls back to Store when nothing survives 0ms
 ✓ tests/unit/email-sender.test.ts > API-MAIL: store sender display names (GH-311) > is accepted end-to-end by the Resend sender policy 0ms
 ✓ tests/unit/email-transport.test.ts > Unit: email transport selection (ISS-211 / G-S04) > never resolves to Mailpit in production 1ms
 ✓ tests/unit/email-transport.test.ts > Unit: email transport selection (ISS-211 / G-S04) > selects Resend in production only with a key 0ms
 ✓ tests/unit/email-transport.test.ts > Unit: email transport selection (ISS-211 / G-S04) > treats the historical EMAIL_PROVIDER=smtp as Mailpit locally and as an error in production 0ms
 ✓ tests/unit/email-transport.test.ts > Unit: email transport selection (ISS-211 / G-S04) > defaults to Mailpit outside production, matching the sandbox and CI 0ms
 ✓ tests/unit/email-transport.test.ts > Unit: email transport selection (ISS-211 / G-S04) > reports an unknown selection instead of silently ignoring it 0ms
 ✓ tests/unit/email-transport.test.ts > Unit: email transport selection (ISS-211 / G-S04) > ignores a key that is present but blank 0ms
 ✓ tests/unit/email-transport.test.ts > Unit: email transport selection (ISS-211 / G-S04) > deliver() > dispatches to Resend with the key 1ms
 ✓ tests/unit/email-transport.test.ts > Unit: email transport selection (ISS-211 / G-S04) > deliver() > dispatches to Mailpit for local runs 1ms
 ✓ tests/unit/email-transport.test.ts > Unit: email transport selection (ISS-211 / G-S04) > deliver() > refuses to fall back to Mailpit when Resend is selected without a key 0ms
 ✓ tests/unit/email-transport.test.ts > Unit: email transport selection (ISS-211 / G-S04) > deliver() > refuses the unimplemented smtp transport instead of pretending 1ms

 Test Files  6 passed (6)
      Tests  88 passed (88)
   Start at  23:22:06
   Duration  1.74s (transform 348ms, setup 31ms, collect 233ms, tests 1.02s, environment 0ms, prepare 70ms)
```

### Command 4

- **command**: `node_modules/.bin/vitest run tests/integration/{email,booking-email,email-verification,contact-inbox,contact-rate-limit,newsletter}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:22:11.632Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > persists the message first and records a failed notification without losing it 91ms
stdout | tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > returns uncertain when retry finalization fails after the provider accepts
{
  severity_local: 'NOTICE',
  severity: 'NOTICE',
  code: '00000',
  message: 'trigger "test_fail_retry_audit" for relation "admin_audit_log" does not exist, skipping',
  file: 'dropcmds.c',
  line: '528',
  routine: 'does_not_exist_skipping'
}

stdout | tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > returns uncertain when retry finalization fails after the provider accepts
{
  severity_local: 'NOTICE',
  severity: 'NOTICE',
  code: '00000',
  message: 'function test_fail_retry_audit() does not exist, skipping',
  file: 'dropcmds.c',
  line: '528',
  routine: 'does_not_exist_skipping'
}

 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > retries a persisted failed notification and audits the outcome 31ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > serializes concurrent retries and records one successful send 20ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > releases the database while sending and fences a late retry finalization 23ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > returns uncertain when retry finalization fails after the provider accepts 26ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > reconciles a legacy pre-consent pending acknowledgment without an outcome 23ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > reconciles one delivery at a time and leaves the other claim fenced 28ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > stores a submission without claims while the rollback freeze is active 10ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > clears the claim on a confirmed pre-send retry rejection 10ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > rejects deletion while delivery is pending and rolls back deletion if audit fails 14ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > allows deletion of a legacy row with the migration-default pending acknowledgement 5ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > rejects an invalid submission before writing anything 4ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > drops honeypot submissions without writing a row 3ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > rate limits a flood so spam cannot reach the admin list 74ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > limits independently by IP and normalized email 71ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > does not consume an email bucket when the IP is already limited 65ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > keeps spam out of the default list and counts it separately 23ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > enforces the state machine, writes an audit row, and refuses illegal jumps 21ms
 ✓ tests/integration/contact-inbox.test.ts > Integration: contact inbox persistence (ISS-167) > is reachable through the server action and reports the real outcome (not always success) 206ms
stdout | tests/integration/booking-email.test.ts
[db:migrate] connecting to database...

stdout | tests/integration/booking-email.test.ts
[db:migrate] advisory lock acquired

stdout | tests/integration/booking-email.test.ts
[db:migrate] applying pending drizzle migrations...

stdout | tests/integration/booking-email.test.ts
[db:migrate] migrations applied successfully

stdout | tests/integration/booking-email.test.ts
[db:seed] connecting to database...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding demo prices in USD...
[db:seed] seeding initial users...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding categories...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding products & variants...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding inventory levels...

stdout | tests/integration/booking-email.test.ts
[db:seed] database seeded successfully

 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 85ms
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 35ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 2ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 6ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 11ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 3ms
 ✓ tests/integration/newsletter.test.ts > Integration: Newsletter subscription (ISS-114, ISS-127) > persists a normalized (lowercased) email and reports subscribed 43ms
 ✓ tests/integration/newsletter.test.ts > Integration: Newsletter subscription (ISS-114, ISS-127) > reports duplicate (no 500) for the same email in different case, keeping exactly one row 23ms
 ✓ tests/integration/newsletter.test.ts > Integration: Newsletter subscription (ISS-114, ISS-127) > rejects invalid emails without writing a row 23ms
 ✓ tests/integration/newsletter.test.ts > Integration: Newsletter subscription (ISS-114, ISS-127) > refuses a signup without explicit consent and writes nothing 10ms
 ✓ tests/integration/newsletter.test.ts > Integration: Newsletter subscription (ISS-114, ISS-127) > drops honeypot submissions silently (pretend success, no row) 1ms
 ✓ tests/integration/newsletter.test.ts > Integration: Newsletter subscription (ISS-114, ISS-127) > defaults the source to 'footer' when the field is absent 25ms
 ✓ tests/integration/newsletter.test.ts > Integration: Newsletter subscription (ISS-114, ISS-127) > unsubscribes without deleting, then a re-subscribe clears unsubscribed_at 31ms
 ✓ tests/integration/newsletter.test.ts > Integration: Newsletter subscription (ISS-114, ISS-127) > keeps a pre-lifecycle row working (legacy backfill semantics) 3ms
 ✓ tests/integration/email-verification.test.ts > Integration: email verification and change > verifies the current address with a single-use token 12ms
 ✓ tests/integration/email-verification.test.ts > Integration: email verification and change > changes the address only after confirmation and revokes sessions 18ms
 ✓ tests/integration/email-verification.test.ts > Integration: email verification and change > rejects an address another account already owns 6ms
 ✓ tests/integration/email-verification.test.ts > Integration: email verification and change > rejects an expired token 4ms
 ✓ tests/integration/email-verification.test.ts > Integration: email verification and change > consumes older tokens for the same purpose 14ms
 ✓ tests/integration/email-verification.test.ts > Unit: verification email rendering > builds the locale-specific account link 0ms
 ✓ tests/integration/email-verification.test.ts > Unit: verification email rendering > escapes the link and rejects relative URLs 1ms
 ✓ tests/integration/contact-rate-limit.test.ts > Integration: DB-backed fixed-window limiter (ISS-127 AC-12) > records the first attempt as count 1 and allows it 3ms
 ✓ tests/integration/contact-rate-limit.test.ts > Integration: DB-backed fixed-window limiter (ISS-127 AC-12) > increments within the window and rejects past the ceiling 9ms
 ✓ tests/integration/contact-rate-limit.test.ts > Integration: DB-backed fixed-window limiter (ISS-127 AC-12) > does not count one fingerprint against another 8ms
 ✓ tests/integration/contact-rate-limit.test.ts > Integration: DB-backed fixed-window limiter (ISS-127 AC-12) > starts a fresh bucket in the next window 9ms
 ✓ tests/integration/contact-rate-limit.test.ts > Integration: DB-backed fixed-window limiter (ISS-127 AC-12) > is atomic under concurrent requests 16ms
 ✓ tests/integration/contact-rate-limit.test.ts > Integration: DB-backed fixed-window limiter (ISS-127 AC-12) > prunes closed windows without touching the open one 6ms
 ✓ tests/integration/contact-rate-limit.test.ts > Integration: DB-backed fixed-window limiter (ISS-127 AC-12) > fails open (returns null) when the limiter itself is unavailable 0ms
 ✓ tests/integration/contact-rate-limit.test.ts > Integration: DB-backed fixed-window limiter (ISS-127 AC-12) > keeps the table free of request content (PII rule) 2ms
 ✓ tests/integration/contact-rate-limit.test.ts > Integration: DB-backed fixed-window limiter (ISS-127 AC-12) > exposes the count as an integer, not a string 1ms
 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 10ms

 Test Files  6 passed (6)
      Tests  50 passed (50)
   Start at  23:22:08
   Duration  3.13s (transform 670ms, setup 35ms, collect 1.26s, tests 1.38s, environment 0ms, prepare 160ms)
```

### Command 5

- **command**: `node_modules/.bin/vitest run tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --sequence.shuffle.files --sequence.seed=1 --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:22:14.128Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com
      Running tests with seed "1"

stdout | tests/integration/booking-email.test.ts
[db:migrate] connecting to database...

stdout | tests/integration/booking-email.test.ts
[db:migrate] advisory lock acquired

stdout | tests/integration/booking-email.test.ts
[db:migrate] applying pending drizzle migrations...

stdout | tests/integration/booking-email.test.ts
[db:migrate] migrations applied successfully

stdout | tests/integration/booking-email.test.ts
[db:seed] connecting to database...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding demo prices in USD...
[db:seed] seeding initial users...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding categories...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding products & variants...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding inventory levels...

stdout | tests/integration/booking-email.test.ts
[db:seed] database seeded successfully

 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 133ms
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 24ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 3ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 1ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 35ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 2ms
 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 9ms
 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 14ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 2ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 0ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 16ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 15ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 20ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 19ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 21ms

 Test Files  3 passed (3)
      Tests  16 passed (16)
   Start at  23:22:12
   Duration  1.99s (transform 374ms, setup 25ms, collect 988ms, tests 577ms, environment 0ms, prepare 76ms)
```

### Command 6

- **command**: `node_modules/.bin/vitest run tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --sequence.shuffle.files --sequence.seed=2 --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:22:16.516Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com
      Running tests with seed "2"

 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 51ms
stdout | tests/integration/booking-email.test.ts
[db:migrate] connecting to database...

stdout | tests/integration/booking-email.test.ts
[db:migrate] advisory lock acquired

stdout | tests/integration/booking-email.test.ts
[db:migrate] applying pending drizzle migrations...

stdout | tests/integration/booking-email.test.ts
[db:migrate] migrations applied successfully

stdout | tests/integration/booking-email.test.ts
[db:seed] connecting to database...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding demo prices in USD...
[db:seed] seeding initial users...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding categories...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding products & variants...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding inventory levels...

stdout | tests/integration/booking-email.test.ts
[db:seed] database seeded successfully

 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 80ms
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 30ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 3ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 1ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 8ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 2ms
 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 14ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 2ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 0ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 16ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 15ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 13ms

 Test Files  3 passed (3)
      Tests  16 passed (16)
   Start at  23:22:14
   Duration  1.93s (transform 423ms, setup 31ms, collect 1.01s, tests 472ms, environment 0ms, prepare 92ms)
```

### Command 7

- **command**: `node_modules/.bin/vitest run tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --sequence.shuffle.files --sequence.seed=3 --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:22:19.249Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com
      Running tests with seed "3"

 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 15ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 22ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 1ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 537ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 15ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 15ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 22ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 14ms
 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 46ms
stdout | tests/integration/booking-email.test.ts
[db:migrate] connecting to database...

stdout | tests/integration/booking-email.test.ts
[db:migrate] advisory lock acquired

stdout | tests/integration/booking-email.test.ts
[db:migrate] applying pending drizzle migrations...

stdout | tests/integration/booking-email.test.ts
[db:migrate] migrations applied successfully

stdout | tests/integration/booking-email.test.ts
[db:seed] connecting to database...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding demo prices in USD...
[db:seed] seeding initial users...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding categories...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding products & variants...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding inventory levels...

stdout | tests/integration/booking-email.test.ts
[db:seed] database seeded successfully

 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 129ms
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 29ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 2ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 1ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 9ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 2ms

 Test Files  3 passed (3)
      Tests  16 passed (16)
   Start at  23:22:16
   Duration  2.15s (transform 315ms, setup 25ms, collect 365ms, tests 1.09s, environment 0ms, prepare 256ms)
```

### Command 8

- **command**: `node_modules/.bin/vitest run tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --sequence.shuffle.files --sequence.seed=8 --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:22:21.731Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com
      Running tests with seed "8"

 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 16ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 28ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 1ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 556ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 23ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 20ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 29ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 21ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 22ms
stdout | tests/integration/booking-email.test.ts
[db:migrate] connecting to database...

stdout | tests/integration/booking-email.test.ts
[db:migrate] advisory lock acquired

stdout | tests/integration/booking-email.test.ts
[db:migrate] applying pending drizzle migrations...

stdout | tests/integration/booking-email.test.ts
[db:migrate] migrations applied successfully

stdout | tests/integration/booking-email.test.ts
[db:seed] connecting to database...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding demo prices in USD...
[db:seed] seeding initial users...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding categories...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding products & variants...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding inventory levels...

stdout | tests/integration/booking-email.test.ts
[db:seed] database seeded successfully

 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 116ms
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 41ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 2ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 1ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 8ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 2ms
 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 8ms

 Test Files  3 passed (3)
      Tests  16 passed (16)
   Start at  23:22:19
   Duration  1.93s (transform 366ms, setup 28ms, collect 394ms, tests 1.13s, environment 0ms, prepare 109ms)
```

### Command 9

- **command**: `node_modules/.bin/vitest run tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --sequence.shuffle.files --sequence.seed=11 --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:22:24.158Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com
      Running tests with seed "11"

 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 46ms
 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 18ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 2ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 0ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 16ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 16ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 35ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 16ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 14ms
stdout | tests/integration/booking-email.test.ts
[db:migrate] connecting to database...

stdout | tests/integration/booking-email.test.ts
[db:migrate] advisory lock acquired

stdout | tests/integration/booking-email.test.ts
[db:migrate] applying pending drizzle migrations...

stdout | tests/integration/booking-email.test.ts
[db:migrate] migrations applied successfully

stdout | tests/integration/booking-email.test.ts
[db:seed] connecting to database...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding demo prices in USD...
[db:seed] seeding initial users...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding categories...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding products & variants...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding inventory levels...

stdout | tests/integration/booking-email.test.ts
[db:seed] database seeded successfully

 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 96ms
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 25ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 2ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 2ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 7ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 2ms

 Test Files  3 passed (3)
      Tests  16 passed (16)
   Start at  23:22:22
   Duration  1.99s (transform 396ms, setup 24ms, collect 1.09s, tests 496ms, environment 1ms, prepare 139ms)
```

### Command 10

- **command**: `node_modules/.bin/vitest run tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --sequence.shuffle.files --sequence.seed=20 --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:22:26.739Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com
      Running tests with seed "20"

stdout | tests/integration/booking-email.test.ts
[db:migrate] connecting to database...

stdout | tests/integration/booking-email.test.ts
[db:migrate] advisory lock acquired

stdout | tests/integration/booking-email.test.ts
[db:migrate] applying pending drizzle migrations...

stdout | tests/integration/booking-email.test.ts
[db:migrate] migrations applied successfully

stdout | tests/integration/booking-email.test.ts
[db:seed] connecting to database...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding demo prices in USD...
[db:seed] seeding initial users...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding categories...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding products & variants...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding inventory levels...

stdout | tests/integration/booking-email.test.ts
[db:seed] database seeded successfully

 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 124ms
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 29ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 3ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 1ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 9ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 2ms
 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 14ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 2ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 0ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 18ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 16ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 16ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 18ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 17ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 31ms
 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 10ms

 Test Files  3 passed (3)
      Tests  16 passed (16)
   Start at  23:22:24
   Duration  2.01s (transform 322ms, setup 35ms, collect 873ms, tests 536ms, environment 0ms, prepare 207ms)
```

### Command 11

- **command**: `node_modules/.bin/vitest run tests/unit/email.test.ts tests/integration/email.test.ts --sequence.shuffle.files --sequence.seed=3 --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:22:28.822Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com
      Running tests with seed "3"

 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 15ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 21ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 1ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 529ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 17ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 25ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 33ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 18ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 20ms
 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 62ms

 Test Files  2 passed (2)
      Tests  10 passed (10)
   Start at  23:22:27
   Duration  1.41s (transform 256ms, setup 25ms, collect 268ms, tests 745ms, environment 0ms, prepare 145ms)
```

### Command 12

- **command**: `node_modules/.bin/vitest run tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --sequence.shuffle.files --sequence.seed=8 --poolOptions.forks.isolate --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:22:32.759Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com
      Running tests with seed "8"

 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 15ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 22ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 1ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 549ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 16ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 18ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 22ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 16ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 16ms
stdout | tests/integration/booking-email.test.ts
[db:migrate] connecting to database...

stdout | tests/integration/booking-email.test.ts
[db:migrate] advisory lock acquired

stdout | tests/integration/booking-email.test.ts
[db:migrate] applying pending drizzle migrations...

stdout | tests/integration/booking-email.test.ts
[db:migrate] migrations applied successfully

stdout | tests/integration/booking-email.test.ts
[db:seed] connecting to database...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding demo prices in USD...
[db:seed] seeding initial users...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding categories...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding products & variants...

stdout | tests/integration/booking-email.test.ts
[db:seed] seeding inventory levels...

stdout | tests/integration/booking-email.test.ts
[db:seed] database seeded successfully

 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 115ms
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 27ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 3ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 20ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 10ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 2ms
 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 70ms

 Test Files  3 passed (3)
      Tests  16 passed (16)
   Start at  23:22:29
   Duration  3.37s (transform 356ms, setup 34ms, collect 1.36s, tests 1.13s, environment 1ms, prepare 249ms)
```

### Command 13

- **command**: `node "$SOURCE_RUN/health.cjs"`
- **date**: 2026-12-13T23:22:33.268Z
- **exit**: 0

```text
Local owned PostgreSQL on 55483, version 16.16 migrations 30 disposable db count 0
Valid 0029: orders (assigned_to_user_id, created_at, id).
8026/api/v1/info 200
9002/minio/health/live 200
SMTP 1026: 220 greeting; capture only, no submission
Test port available: 3000
Test port available: 3100
Chromium 158.0.8127.0 video disabled for sandbox: true
```
