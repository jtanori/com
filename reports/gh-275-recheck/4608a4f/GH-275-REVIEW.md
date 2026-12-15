# command: git rev-parse HEAD HEAD^{tree} && git hash-object tests/integration/{cart,cart-transports}.test.ts && cd "$BEFORE" && git hash-object tests/integration/cart.test.ts && set -eo pipefail; cd "$BEFORE"; node_modules/.bin/vitest run tests/integration/{cart,cart-transports}.test.ts --reporter=verbose -t "returns safe priced|serializes customized|merges normalized|no partial totals|blocks retired|retirement after the hold|does not offer or reserve|pre-acquisition|uses one user key|in-flight stock reduction" 2>&1 | tee "$RED_TRANSCRIPT" | grep -E "^ (✓|×|FAIL )|^AssertionError: expected (200|500|201|404|true|\\[ 200|.*spy|.*length of)|^AssertionError: promise|^ *Test Files  |^ *Tests  |^ *Duration "
# revision: 4608a4f (+76 dirty)
# runner: sandbox
# date: 2026-12-13T17:57:19.945Z
# exit: 1

# GH-275 — REVIEW

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD HEAD^{tree} && git hash-object tests/integration/{cart,cart-transports}.test.ts && cd "$BEFORE" && git hash-object tests/integration/cart.test.ts`
- **date**: 2026-12-13T17:57:19.945Z
- **exit**: 0

```text
4608a4fa020f24694a6cc34409b4a7034cab86b6
1ea4ce81b43bd090fb855316b92b0cb8920f13fb
f4b09b0f5f89575f497cf143a8df3c1e5ad20390
3059a612880580cbb5779d61cf27ceaa8be9b8c9
044bdc7110e94d00158c3594a93ca3c967649b87
```

### Command 2

- **command**: `set -eo pipefail; cd "$BEFORE"; node_modules/.bin/vitest run tests/integration/{cart,cart-transports}.test.ts --reporter=verbose -t "returns safe priced|serializes customized|merges normalized|no partial totals|blocks retired|retirement after the hold|does not offer or reserve|pre-acquisition|uses one user key|in-flight stock reduction" 2>&1 | tee "$RED_TRANSCRIPT" | grep -E "^ (✓|×|FAIL )|^AssertionError: expected (200|500|201|404|true|\\[ 200|.*spy|.*length of)|^AssertionError: promise|^ *Test Files  |^ *Tests  |^ *Duration "`
- **date**: 2026-12-13T17:57:32.147Z
- **exit**: 1

```text
 × tests/integration/cart-transports.test.ts > USD: returns safe priced receipts, keeping signed-in web, API user and API header carts distinct 93ms
 × tests/integration/cart-transports.test.ts > USD: serializes customized sibling adds and edits against four available, including uppercase aliases 78ms
 × tests/integration/cart-transports.test.ts > USD: merges normalized aliases, rejects ambiguous keys and refuses deleted UUIDs even after replacement 41ms
 ✓ tests/integration/cart-transports.test.ts > USD: no partial totals, relabeling or changes on incompatible add, edit, read or merge 92ms
 × tests/integration/cart-transports.test.ts > MXN: returns safe priced receipts, keeping signed-in web, API user and API header carts distinct 31ms
 × tests/integration/cart-transports.test.ts > MXN: serializes customized sibling adds and edits against four available, including uppercase aliases 50ms
 × tests/integration/cart-transports.test.ts > MXN: merges normalized aliases, rejects ambiguous keys and refuses deleted UUIDs even after replacement 35ms
 ✓ tests/integration/cart-transports.test.ts > MXN: no partial totals, relabeling or changes on incompatible add, edit, read or merge 81ms
 × tests/integration/cart-transports.test.ts > blocks retired web/API adds and increases; refuses a merge on either side without losing either cart 61ms
 × tests/integration/cart-transports.test.ts > does not offer or reserve a retired booking through web or API 24ms
 × tests/integration/cart-transports.test.ts > web: retirement after the hold releases only that provisional reservation, not another or a replay 24ms
 × tests/integration/cart-transports.test.ts > api: retirement after the hold releases only that provisional reservation, not another or a replay 20ms
 × tests/integration/cart-transports.test.ts > POST waits for an in-flight stock reduction before accepting an increase 4024ms
 × tests/integration/cart-transports.test.ts > PATCH waits for an in-flight stock reduction before accepting an increase 4036ms
 × tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition throw error 3ms
 × tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition begin error 252ms
 × tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition query error 252ms
 × tests/integration/cart.test.ts > Integration: Cart Management and Merging > uses one user key for mixed-case merge, creation and first add 190ms
 FAIL  tests/integration/cart-transports.test.ts > USD: returns safe priced receipts, keeping signed-in web, API user and API header carts distinct
 FAIL  tests/integration/cart-transports.test.ts > USD: serializes customized sibling adds and edits against four available, including uppercase aliases
 FAIL  tests/integration/cart-transports.test.ts > MXN: serializes customized sibling adds and edits against four available, including uppercase aliases
AssertionError: expected [ 200, 200 ] to deeply equal [ 200, 409 ]
 FAIL  tests/integration/cart-transports.test.ts > USD: merges normalized aliases, rejects ambiguous keys and refuses deleted UUIDs even after replacement
 FAIL  tests/integration/cart-transports.test.ts > MXN: merges normalized aliases, rejects ambiguous keys and refuses deleted UUIDs even after replacement
AssertionError: expected 500 to be 200 // Object.is equality
 FAIL  tests/integration/cart-transports.test.ts > MXN: returns safe priced receipts, keeping signed-in web, API user and API header carts distinct
 FAIL  tests/integration/cart-transports.test.ts > blocks retired web/API adds and increases; refuses a merge on either side without losing either cart
 FAIL  tests/integration/cart-transports.test.ts > does not offer or reserve a retired booking through web or API
AssertionError: expected 200 to be 404 // Object.is equality
 FAIL  tests/integration/cart-transports.test.ts > web: retirement after the hold releases only that provisional reservation, not another or a replay
 FAIL  tests/integration/cart-transports.test.ts > api: retirement after the hold releases only that provisional reservation, not another or a replay
 FAIL  tests/integration/cart-transports.test.ts > POST waits for an in-flight stock reduction before accepting an increase
 FAIL  tests/integration/cart-transports.test.ts > PATCH waits for an in-flight stock reduction before accepting an increase
AssertionError: expected [] to have a length of 1 but got +0
 FAIL  tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition throw error
AssertionError: expected "spy" to be called 1 times, but got 0 times
 FAIL  tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition begin error
 FAIL  tests/integration/cart.test.ts > identity lock witness > closes and preserves a pre-acquisition query error
AssertionError: promise resolved "false" instead of rejecting
 FAIL  tests/integration/cart.test.ts > Integration: Cart Management and Merging > uses one user key for mixed-case merge, creation and first add
AssertionError: expected true to be false // Object.is equality
 Test Files  2 failed (2)
      Tests  16 failed | 2 passed | 20 skipped (38)
   Duration  11.66s (transform 666ms, setup 24ms, collect 766ms, tests 10.51s, environment 0ms, prepare 103ms)
```
