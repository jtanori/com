# command: git rev-parse HEAD HEAD^{tree} HEAD^1 HEAD^^2 origin/main && git hash-object "$W"/{owned,remaining,totals,headless,races,drawer}.cjs && set -e; git rev-parse HEAD HEAD^{tree} origin/main; git write-tree; git hash-object tests/{unit/email,integration/email,integration/booking-email}.test.ts vitest.config.ts "$SOURCE_RUN/mail-order.mts"; cat "$PRECHECK"; cat "$SOURCE_RUN/mail-order.mts" && CHECK_MAIL_ORDER=ube node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1 && CHECK_MAIL_ORDER=ueb node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1 && CHECK_MAIL_ORDER=bue node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1 && CHECK_MAIL_ORDER=eub node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1 && CHECK_MAIL_ORDER=beu node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1 && CHECK_MAIL_ORDER=ebu node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1 && node "$SOURCE_RUN/health.cjs"
# revision: 8a76b41 (+1 dirty)
# runner: sandbox
# date: 2026-12-13T23:22:33.854Z
# exit: 0

# GH-275 — REVIEW

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD HEAD^{tree} HEAD^1 HEAD^^2 origin/main && git hash-object "$W"/{owned,remaining,totals,headless,races,drawer}.cjs`
- **date**: 2026-12-13T23:22:33.854Z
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

- **command**: `set -e; git rev-parse HEAD HEAD^{tree} origin/main; git write-tree; git hash-object tests/{unit/email,integration/email,integration/booking-email}.test.ts vitest.config.ts "$SOURCE_RUN/mail-order.mts"; cat "$PRECHECK"; cat "$SOURCE_RUN/mail-order.mts"`
- **date**: 2026-12-13T23:22:33.870Z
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

### Command 3

- **command**: `CHECK_MAIL_ORDER=ube node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:22:36.330Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 20ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 24ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 1ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 573ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 17ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 15ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 13ms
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

 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 136ms
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 26ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 3ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 3ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 8ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 2ms
 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 8ms

 Test Files  3 passed (3)
      Tests  16 passed (16)
   Start at  23:22:34
   Duration  1.89s (transform 306ms, setup 28ms, collect 318ms, tests 1.08s, environment 0ms, prepare 148ms)
```

### Command 4

- **command**: `CHECK_MAIL_ORDER=ueb node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:22:38.926Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 15ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 25ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 1ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 508ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 15ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 16ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 13ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 13ms
 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 59ms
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

 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 97ms
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 62ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 3ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 6ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 11ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 3ms

 Test Files  3 passed (3)
      Tests  16 passed (16)
   Start at  23:22:36
   Duration  1.93s (transform 318ms, setup 24ms, collect 364ms, tests 1.07s, environment 0ms, prepare 124ms)
```

### Command 5

- **command**: `CHECK_MAIL_ORDER=bue node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:22:41.311Z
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

 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 142ms
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 24ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 3ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 1ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 10ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 2ms
 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 15ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 2ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 1ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 16ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 13ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 15ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 18ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 14ms
 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 8ms

 Test Files  3 passed (3)
      Tests  16 passed (16)
   Start at  23:22:39
   Duration  1.91s (transform 380ms, setup 24ms, collect 986ms, tests 535ms, environment 0ms, prepare 124ms)
```

### Command 6

- **command**: `CHECK_MAIL_ORDER=eub node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:22:43.852Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 67ms
 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 14ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 2ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 0ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 17ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 17ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 15ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 17ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 15ms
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

 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 89ms
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 25ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 2ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 1ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 8ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 2ms

 Test Files  3 passed (3)
      Tests  16 passed (16)
   Start at  23:22:41
   Duration  2.05s (transform 362ms, setup 35ms, collect 1.07s, tests 496ms, environment 0ms, prepare 179ms)
```

### Command 7

- **command**: `CHECK_MAIL_ORDER=beu node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:22:46.445Z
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

 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 152ms
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 53ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 4ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 2ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 10ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 2ms
 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 10ms
 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 14ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 2ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 0ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 16ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 17ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 19ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 16ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 19ms

 Test Files  3 passed (3)
      Tests  16 passed (16)
   Start at  23:22:44
   Duration  1.91s (transform 311ms, setup 26ms, collect 810ms, tests 570ms, environment 0ms, prepare 176ms)
```

### Command 8

- **command**: `CHECK_MAIL_ORDER=ebu node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:22:48.897Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 71ms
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
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 48ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 34ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 2ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 13ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 3ms
 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 14ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 2ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 0ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 16ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 16ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 16ms

 Test Files  3 passed (3)
      Tests  16 passed (16)
   Start at  23:22:46
   Duration  1.93s (transform 358ms, setup 28ms, collect 920ms, tests 615ms, environment 0ms, prepare 132ms)
```

### Command 9

- **command**: `node "$SOURCE_RUN/health.cjs"`
- **date**: 2026-12-13T23:22:49.367Z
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
