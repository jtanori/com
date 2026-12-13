# command: set -e; git rev-parse HEAD HEAD^{tree} origin/main; git write-tree; git hash-object tests/{unit/email,integration/email,integration/booking-email}.test.ts vitest.config.ts "$SOURCE_RUN/mail-order.mts"; cat "$PRECHECK"; cat "$SOURCE_RUN/mail-order.mts" && CHECK_MAIL_ORDER=ube node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1 && CHECK_MAIL_ORDER=ueb node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1 && CHECK_MAIL_ORDER=bue node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1 && CHECK_MAIL_ORDER=eub node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1 && CHECK_MAIL_ORDER=beu node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1 && CHECK_MAIL_ORDER=ebu node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1 && node "$SOURCE_RUN/health.cjs" && node_modules/.bin/vitest run tests/unit/{email,email-templates,email-sender,email-scope-guards,email-transport,email-provider}.test.ts tests/integration/{email,booking-email,email-verification,contact-inbox,contact-rate-limit,newsletter}.test.ts 2>&1
# revision: 2122aa3 (+2 dirty)
# runner: sandbox
# date: 2026-12-13T23:04:24.269Z
# exit: 0

# GH-275 — REVIEW

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `set -e; git rev-parse HEAD HEAD^{tree} origin/main; git write-tree; git hash-object tests/{unit/email,integration/email,integration/booking-email}.test.ts vitest.config.ts "$SOURCE_RUN/mail-order.mts"; cat "$PRECHECK"; cat "$SOURCE_RUN/mail-order.mts"`
- **date**: 2026-12-13T23:04:24.269Z
- **exit**: 0

```text
2122aa381dbe6240a99bfcc58dec4e4745a31496
2e6e88ce5acc4d3ef32bc9e234ca8a3c65509bf1
fd4cc07180067f73b2da8fb977b2bc8f2c7009f3
2e6e88ce5acc4d3ef32bc9e234ca8a3c65509bf1
2a68706e10de61f0d09ed99012a319fd57c15746
508f9ae8ba5a6197ccab5c5c1a7e73128edfe902
6202506fe6119a0fc0eae54c51d6154e04cf3541
d253ab513d3b3c416e0b9d4d91336998b160c936
c79a3373e53ed49831baf3af5b9cddf426821950
Local owned PostgreSQL on 55483, version 16.16 migrations 30 disposable db count 0
Valid 0029: orders (assigned_to_user_id, created_at, id).
8026/api/v1/info 200
9002/minio/health/live 200
SMTP 1026: 220 greeting; capture only, no submission
Test port available: 3000
Test port available: 3100
Chromium 158.0.8127.0 video disabled for sandbox: true
// Scratch: keep the repo settings and test files. Change *file ordering* only.
import {BaseSequencer} from 'vitest/node';
import config from '/home/user/com/vitest.config.ts';
import {relative} from 'node:path';
import assert from 'node:assert/strict';
const names={u:'tests/unit/email.test.ts',b:'tests/integration/booking-email.test.ts',e:'tests/integration/email.test.ts'};
class Fixed extends BaseSequencer {
  async sort(specs){
    assert.equal(config.test.poolOptions.forks.isolate,false);
    const order=process.env.CHECK_MAIL_ORDER.split('').map(x=>names[x]);
    const file=(spec)=>relative(process.cwd(),spec.moduleId);
    assert.deepEqual(specs.map(file).sort(),[...order].sort());
    return [...specs].sort((a,b)=>order.indexOf(file(a))-order.indexOf(file(b)));
  }
}
export default {...config,test:{...config.test,sequence:{...config.test.sequence,sequencer:Fixed}}};
```

### Command 2

- **command**: `CHECK_MAIL_ORDER=ube node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:04:26.872Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 18ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 22ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 0ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 531ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 16ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 16ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 13ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 18ms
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

 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 145ms
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 36ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 2ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 2ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 7ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 2ms
 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 14ms

 Test Files  3 passed (3)
      Tests  16 passed (16)
   Start at  23:04:24
   Duration  1.95s (transform 339ms, setup 24ms, collect 389ms, tests 1.13s, environment 0ms, prepare 127ms)
```

### Command 3

- **command**: `CHECK_MAIL_ORDER=ueb node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:04:29.332Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 15ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 19ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 0ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 637ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 22ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 21ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 28ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 18ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 19ms
 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 62ms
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
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 23ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 2ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 1ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 9ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 2ms

 Test Files  3 passed (3)
      Tests  16 passed (16)
   Start at  23:04:27
   Duration  1.94s (transform 333ms, setup 25ms, collect 365ms, tests 1.15s, environment 0ms, prepare 164ms)
```

### Command 4

- **command**: `CHECK_MAIL_ORDER=bue node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:04:31.690Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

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

 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 134ms
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 22ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 3ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 1ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 6ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 2ms
 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 14ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 2ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 0ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 17ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 19ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 13ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 13ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 13ms
 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 10ms

 Test Files  3 passed (3)
      Tests  16 passed (16)
   Start at  23:04:29
   Duration  1.91s (transform 365ms, setup 26ms, collect 935ms, tests 483ms, environment 0ms, prepare 137ms)
```

### Command 5

- **command**: `CHECK_MAIL_ORDER=eub node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:04:34.246Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 45ms
 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 17ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 2ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 0ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 16ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 13ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 15ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 36ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 13ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 13ms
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

 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 112ms
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 26ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 2ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 2ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 7ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 2ms

 Test Files  3 passed (3)
      Tests  16 passed (16)
   Start at  23:04:32
   Duration  1.95s (transform 320ms, setup 36ms, collect 891ms, tests 512ms, environment 0ms, prepare 146ms)
```

### Command 6

- **command**: `CHECK_MAIL_ORDER=beu node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:04:36.750Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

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

 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 214ms
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 35ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 3ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 1ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 8ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 2ms
 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 9ms
 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 16ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 2ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 0ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 15ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 13ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 15ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 17ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 13ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 13ms

 Test Files  3 passed (3)
      Tests  16 passed (16)
   Start at  23:04:34
   Duration  1.91s (transform 327ms, setup 26ms, collect 843ms, tests 648ms, environment 0ms, prepare 172ms)
```

### Command 7

- **command**: `CHECK_MAIL_ORDER=ebu node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:04:39.240Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 63ms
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

 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 88ms
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 25ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 3ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 1ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 9ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 3ms
 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 14ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 2ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 0ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 17ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 16ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 17ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 15ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 19ms

 Test Files  3 passed (3)
      Tests  16 passed (16)
   Start at  23:04:37
   Duration  2.04s (transform 436ms, setup 29ms, collect 1.12s, tests 500ms, environment 0ms, prepare 117ms)
```

### Command 8

- **command**: `node "$SOURCE_RUN/health.cjs"`
- **date**: 2026-12-13T23:04:39.847Z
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

### Command 9

- **command**: `node_modules/.bin/vitest run tests/unit/{email,email-templates,email-sender,email-scope-guards,email-transport,email-provider}.test.ts tests/integration/{email,booking-email,email-verification,contact-inbox,contact-rate-limit,newsletter}.test.ts 2>&1`
- **date**: 2026-12-13T23:04:44.004Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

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

 ✓ tests/integration/contact-inbox.test.ts (19 tests) 839ms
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

 ✓ tests/integration/booking-email.test.ts (6 tests) 288ms
 ✓ tests/unit/email-scope-guards.test.ts (6 tests) 74ms
 ✓ tests/unit/email.test.ts (9 tests) 117ms
 ✓ tests/integration/newsletter.test.ts (8 tests) 156ms
 ✓ tests/unit/email-sender.test.ts (29 tests) 6ms
 ✓ tests/integration/email.test.ts (1 test) 11ms
 ✓ tests/integration/contact-rate-limit.test.ts (9 tests) 43ms
 ✓ tests/integration/email-verification.test.ts (7 tests) 47ms
 ✓ tests/unit/email-provider.test.ts (22 tests) 10ms
 ✓ tests/unit/email-templates.test.ts (12 tests) 4ms
 ✓ tests/unit/email-transport.test.ts (10 tests) 4ms

 Test Files  12 passed (12)
      Tests  138 passed (138)
   Start at  23:04:40
   Duration  3.49s (transform 723ms, setup 36ms, collect 1.38s, tests 1.60s, environment 0ms, prepare 76ms)
```
