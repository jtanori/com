# command: set -e; git rev-parse HEAD HEAD^{tree} origin/main; git write-tree; git hash-object tests/{unit/email,integration/email,integration/booking-email}.test.ts vitest.config.ts "$SOURCE_RUN/mail-order.mts"; cat "$PRECHECK"; cat "$SOURCE_RUN/mail-order.mts" && CHECK_MAIL_ORDER=ube node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1 && CHECK_MAIL_ORDER=ueb node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1 && CHECK_MAIL_ORDER=bue node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1 && CHECK_MAIL_ORDER=eub node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1 && CHECK_MAIL_ORDER=beu node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1 && CHECK_MAIL_ORDER=ebu node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1 && node "$SOURCE_RUN/health.cjs"
# revision: 2122aa3 (+1 dirty)
# runner: sandbox
# date: 2026-12-13T23:03:20.714Z
# exit: 1

# GH-275 — REVIEW

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `set -e; git rev-parse HEAD HEAD^{tree} origin/main; git write-tree; git hash-object tests/{unit/email,integration/email,integration/booking-email}.test.ts vitest.config.ts "$SOURCE_RUN/mail-order.mts"; cat "$PRECHECK"; cat "$SOURCE_RUN/mail-order.mts"`
- **date**: 2026-12-13T23:03:20.714Z
- **exit**: 0

```text
2122aa381dbe6240a99bfcc58dec4e4745a31496
2e6e88ce5acc4d3ef32bc9e234ca8a3c65509bf1
fd4cc07180067f73b2da8fb977b2bc8f2c7009f3
2e6e88ce5acc4d3ef32bc9e234ca8a3c65509bf1
728d55c0a5bfc768ef3ade82910f8ada4a328bf0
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
- **date**: 2026-12-13T23:03:22.860Z
- **exit**: 1

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 17ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 21ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 1ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 550ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 15ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 15ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 20ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 14ms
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

 × tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 41ms
   → expected null not to be null
 × tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 27ms
   → expected null not to be null
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 2ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 1ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 4ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 2ms
 × tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 1ms
   → expected undefined to be defined

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback
AssertionError: expected null not to be null
 ❯ tests/integration/booking-email.test.ts:147:31
    145|
    146|     const confirmedMail = await findDelivered(`Booking confirmed (${bo…
    147|     expect(confirmedMail).not.toBeNull();
       |                               ^
    148|     const confirmedBody = bodyOf(confirmedMail);
    149|     expect(confirmedBody).toContain(bookingNumber);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯

 FAIL  tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups
AssertionError: expected null not to be null
 ❯ tests/integration/booking-email.test.ts:200:22
    198|
    199|     const mail = await findDelivered(`Booking cancelled (${directBooki…
    200|     expect(mail).not.toBeNull();
       |                      ^
    201|     expect(bodyOf(mail)).toContain("Direct Contact");
    202|   }, 30000);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯

 FAIL  tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt
AssertionError: expected undefined to be defined
 ❯ tests/integration/email.test.ts:19:27
     17|
     18|     expect(sendResult.success).toBe(true);
     19|     expect(sendResult.id).toBeDefined();
       |                           ^
     20|
     21|     // Verify receipt in local Mailpit

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯


 Test Files  2 failed | 1 passed (3)
      Tests  3 failed | 13 passed (16)
   Start at  23:03:21
   Duration  1.67s (transform 293ms, setup 26ms, collect 283ms, tests 957ms, environment 0ms, prepare 134ms)
```

### Command 3

- **command**: `CHECK_MAIL_ORDER=ueb node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:03:24.988Z
- **exit**: 1

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 15ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 21ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 0ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 548ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 15ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 18ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 17ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 13ms
 × tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 4ms
   → expected undefined to be defined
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

 × tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 40ms
   → expected null not to be null
 × tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 26ms
   → expected null not to be null
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 1ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 1ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 4ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 2ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 3 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback
AssertionError: expected null not to be null
 ❯ tests/integration/booking-email.test.ts:147:31
    145|
    146|     const confirmedMail = await findDelivered(`Booking confirmed (${bo…
    147|     expect(confirmedMail).not.toBeNull();
       |                               ^
    148|     const confirmedBody = bodyOf(confirmedMail);
    149|     expect(confirmedBody).toContain(bookingNumber);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/3]⎯

 FAIL  tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups
AssertionError: expected null not to be null
 ❯ tests/integration/booking-email.test.ts:200:22
    198|
    199|     const mail = await findDelivered(`Booking cancelled (${directBooki…
    200|     expect(mail).not.toBeNull();
       |                      ^
    201|     expect(bodyOf(mail)).toContain("Direct Contact");
    202|   }, 30000);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/3]⎯

 FAIL  tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt
AssertionError: expected undefined to be defined
 ❯ tests/integration/email.test.ts:19:27
     17|
     18|     expect(sendResult.success).toBe(true);
     19|     expect(sendResult.id).toBeDefined();
       |                           ^
     20|
     21|     // Verify receipt in local Mailpit

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[3/3]⎯


 Test Files  2 failed | 1 passed (3)
      Tests  3 failed | 13 passed (16)
   Start at  23:03:23
   Duration  1.66s (transform 271ms, setup 25ms, collect 276ms, tests 965ms, environment 0ms, prepare 159ms)
```

### Command 4

- **command**: `CHECK_MAIL_ORDER=bue node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:03:27.145Z
- **exit**: 1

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
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 23ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 3ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 1ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 9ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 2ms
 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 14ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 2ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 1ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 17ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 18ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 13ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 13ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 14ms
 × tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 3ms
   → expected undefined to be defined

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 1 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt
AssertionError: expected undefined to be defined
 ❯ tests/integration/email.test.ts:19:27
     17|
     18|     expect(sendResult.success).toBe(true);
     19|     expect(sendResult.id).toBeDefined();
       |                           ^
     20|
     21|     // Verify receipt in local Mailpit

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/1]⎯


 Test Files  1 failed | 2 passed (3)
      Tests  1 failed | 15 passed (16)
   Start at  23:03:25
   Duration  1.71s (transform 283ms, setup 24ms, collect 803ms, tests 482ms, environment 0ms, prepare 153ms)
```

### Command 5

- **command**: `CHECK_MAIL_ORDER=eub node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:03:29.236Z
- **exit**: 1

```text

 RUN  v3.2.7 /home/user/com

 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 44ms
 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 18ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 2ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 0ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 15ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 36ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 15ms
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

 × tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 28ms
   → expected null not to be null
 × tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 19ms
   → expected null not to be null
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 4ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 1ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 4ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 2ms

⎯⎯⎯⎯⎯⎯⎯ Failed Tests 2 ⎯⎯⎯⎯⎯⎯⎯

 FAIL  tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback
AssertionError: expected null not to be null
 ❯ tests/integration/booking-email.test.ts:147:31
    145|
    146|     const confirmedMail = await findDelivered(`Booking confirmed (${bo…
    147|     expect(confirmedMail).not.toBeNull();
       |                               ^
    148|     const confirmedBody = bodyOf(confirmedMail);
    149|     expect(confirmedBody).toContain(bookingNumber);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[1/2]⎯

 FAIL  tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups
AssertionError: expected null not to be null
 ❯ tests/integration/booking-email.test.ts:200:22
    198|
    199|     const mail = await findDelivered(`Booking cancelled (${directBooki…
    200|     expect(mail).not.toBeNull();
       |                      ^
    201|     expect(bodyOf(mail)).toContain("Direct Contact");
    202|   }, 30000);

⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯⎯[2/2]⎯


 Test Files  1 failed | 2 passed (3)
      Tests  2 failed | 14 passed (16)
   Start at  23:03:27
   Duration  1.64s (transform 297ms, setup 25ms, collect 818ms, tests 412ms, environment 0ms, prepare 143ms)
```

### Command 6

- **command**: `CHECK_MAIL_ORDER=beu node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:03:31.405Z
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

 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 108ms
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 21ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 3ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 14ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 15ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 2ms
 ✓ tests/integration/email.test.ts > Integration: Transactional Email via Mailpit > delivers an email to local Mailpit HTTP endpoint and confirms receipt 8ms
 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 14ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 2ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 0ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 16ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 14ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 18ms

 Test Files  3 passed (3)
      Tests  16 passed (16)
   Start at  23:03:29
   Duration  1.69s (transform 289ms, setup 23ms, collect 797ms, tests 475ms, environment 0ms, prepare 170ms)
```

### Command 7

- **command**: `CHECK_MAIL_ORDER=ebu node_modules/.bin/vitest run --config "$SOURCE_RUN/mail-order.mts" tests/unit/email.test.ts tests/integration/{booking-email,email}.test.ts --reporter=verbose 2>&1`
- **date**: 2026-12-13T23:03:33.559Z
- **exit**: 0

```text

 RUN  v3.2.7 /home/user/com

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

 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > delivers confirmed/rescheduled/cancelled emails through the order guest-email fallback 97ms
 ✓ tests/integration/booking-email.test.ts > Integration: Booking lifecycle emails via Mailpit (ISS-103) > prefers the booking row's customer email over order/user lookups 27ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer operating on someone else's booking 3ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > refuses a customer rescheduling a guest booking (no user_id) 1ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > still lets staff act, which support depends on 6ms
 ✓ tests/integration/booking-email.test.ts > Booking ownership (ISS-181 U-C03) > uses the same message for missing and not-yours, so numbers cannot be probed 2ms
 ✓ tests/unit/email.test.ts > Email Template Unit Tests > renders order confirmation receipt HTML and plaintext accurately 14ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > puts a bare address in From and the visitor in ReplyTo 2ms
 ✓ tests/unit/email.test.ts > Mailpit transport payload (ISS-167) > omits ReplyTo when the caller does not ask for it 0ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > passes the sender resolved from settings through to the transport 17ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > keeps an explicitly supplied sender rather than the setting 13ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > still captures when the settings layer fails, using the local capture sender 16ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses to deliver through Resend when the settings layer fails (AC-01) 13ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > refuses the capture-only fallback on Resend even without a read failure (AC-01) 17ms
 ✓ tests/unit/email.test.ts > Email sender resolution (ISS-182, extended by GH-311) > never puts an unusable Reply-To on the wire (GH-311) 15ms

 Test Files  3 passed (3)
      Tests  16 passed (16)
   Start at  23:03:31
   Duration  1.72s (transform 321ms, setup 27ms, collect 833ms, tests 480ms, environment 0ms, prepare 151ms)
```

### Command 8

- **command**: `node "$SOURCE_RUN/health.cjs"`
- **date**: 2026-12-13T23:03:34.049Z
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
