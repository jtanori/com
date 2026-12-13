# command: git write-tree && node --conditions=react-server --import tsx /tmp/gh275-currency-preflight.uNogGi4V/remaining.cjs 2>&1 && node --conditions=react-server --import tsx /tmp/gh275-currency-preflight.uNogGi4V/totals.cjs 2>&1 && node --conditions=react-server --import tsx /tmp/gh275-currency-preflight.uNogGi4V/headless.cjs 2>&1 && node --conditions=react-server --import tsx /tmp/gh275-currency-preflight.uNogGi4V/races.cjs 2>&1 && node --import tsx /tmp/gh275-currency-preflight.uNogGi4V/drawer.cjs 2>&1
# revision: f7ae3b0 (+190 dirty)
# runner: sandbox
# date: 2026-12-13T16:41:54.249Z
# exit: 1

# GH-275 — REVIEW

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git write-tree`
- **date**: 2026-12-13T16:41:54.249Z
- **exit**: 0

```text
d1fbfd0522079daeb0b69b48d6e7e5ec90aac669
```

### Command 2

- **command**: `node --conditions=react-server --import tsx /tmp/gh275-currency-preflight.uNogGi4V/remaining.cjs 2>&1`
- **date**: 2026-12-13T16:41:55.536Z
- **exit**: 1

```text
Disposable USD store, 4 units per SKU, no live providers.
PASS #285: aggregate stock {"upper":false,"result":"InsufficientStockError","units":4,"lines":1,"available":4}
FAIL #285: aggregate stock {"upper":true,"result":"accepted","units":5,"lines":2,"available":4}
PASS #286: direct add after retirement {"direct":"not_found"}
FAIL #286: increase after retirement {"increase":"accepted","quantity":2}
PASS #286: order after retirement {"rejected":"variant_inactive","held":0,"orders":0}
FAIL #286: merge after retirement {"merge":"accepted","guestLeft":null,"userLeft":2}
FAIL #286: slot hold after retirement {"active":"pending","retired":"pending"}
FAIL #286: previously active hold after retirement at service attach {"attach":"not_found","status":"pending","attached":false}
PASS #289: pre-order change {"stale":"cart_changed","held":0,"orders":0}
FAIL #290: cleanup of 1 after increase to 2, service only {"once":2,"twice":2,"expectedRemaining":1}
Closed test database.
```

### Command 3

- **command**: `node --conditions=react-server --import tsx /tmp/gh275-currency-preflight.uNogGi4V/totals.cjs 2>&1`
- **date**: 2026-12-13T16:42:00.018Z
- **exit**: 0

```text
Disposable USD store, 4 units per SKU, no live providers.
PASS R-01 {"provider":"stripe","currency":"USD","subtotal":9999,"tax":1600,"shipping":500,"saved":12099,"sentBoth":12099,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":12099,"remaining":0}
PASS R-01 {"provider":"stripe","currency":"USD","subtotal":10000,"tax":1600,"shipping":0,"saved":11600,"sentBoth":11600,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":11600,"remaining":0}
PASS R-01 {"provider":"stripe","currency":"USD","subtotal":10001,"tax":1600,"shipping":0,"saved":11601,"sentBoth":11601,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":11601,"remaining":0}
PASS R-01 {"provider":"stripe","currency":"USD","subtotal":10004,"tax":1601,"shipping":0,"saved":11605,"sentBoth":11605,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":11605,"remaining":0}
Closed test database.
Disposable MXN store, 4 units per SKU, no live providers.
PASS R-01 {"provider":"stripe","currency":"MXN","subtotal":9999,"tax":1600,"shipping":500,"saved":12099,"sentBoth":12099,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":12099,"remaining":0}
PASS R-01 {"provider":"stripe","currency":"MXN","subtotal":10000,"tax":1600,"shipping":0,"saved":11600,"sentBoth":11600,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":11600,"remaining":0}
PASS R-01 {"provider":"stripe","currency":"MXN","subtotal":10001,"tax":1600,"shipping":0,"saved":11601,"sentBoth":11601,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":11601,"remaining":0}
PASS R-01 {"provider":"stripe","currency":"MXN","subtotal":10004,"tax":1601,"shipping":0,"saved":11605,"sentBoth":11605,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":11605,"remaining":0}
Closed test database.
Disposable MXN store, 4 units per SKU, no live providers.
PASS R-01 {"provider":"conekta","currency":"MXN","subtotal":9999,"tax":1600,"shipping":500,"saved":12099,"sentBoth":12099,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":12099,"remaining":0}
PASS R-01 {"provider":"conekta","currency":"MXN","subtotal":10000,"tax":1600,"shipping":0,"saved":11600,"sentBoth":11600,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":11600,"remaining":0}
PASS R-01 {"provider":"conekta","currency":"MXN","subtotal":10001,"tax":1600,"shipping":0,"saved":11601,"sentBoth":11601,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":11601,"remaining":0}
PASS R-01 {"provider":"conekta","currency":"MXN","subtotal":10004,"tax":1601,"shipping":0,"saved":11605,"sentBoth":11605,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":11605,"remaining":0}
Closed test database.
```

### Command 4

- **command**: `node --conditions=react-server --import tsx /tmp/gh275-currency-preflight.uNogGi4V/headless.cjs 2>&1`
- **date**: 2026-12-13T16:42:02.098Z
- **exit**: 1

```text
Disposable MXN store, 4 units per SKU, no live providers.
PASS #288: ambiguous API session {"provider":"stripe","kind":"bad-json","http":409,"code":"payment_pending","held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1}
PASS #288: ambiguous API session {"provider":"stripe","kind":"missing-id","http":409,"code":"payment_pending","held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1}
PASS #288: ambiguous API session {"provider":"stripe","kind":"wrong-amount","http":409,"code":"payment_pending","held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1}
PASS #288: ambiguous API session {"provider":"stripe","kind":"wrong-currency","http":409,"code":"payment_pending","held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1}
FAIL #288: ambiguous API session {"provider":"stripe","kind":"null","http":500,"code":"internal_error","held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1}
PASS #288: ambiguous API session {"provider":"conekta","kind":"bad-json","http":409,"code":"payment_pending","held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1}
PASS #288: ambiguous API session {"provider":"conekta","kind":"missing-id","http":409,"code":"payment_pending","held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1}
PASS #288: ambiguous API session {"provider":"conekta","kind":"wrong-amount","http":409,"code":"payment_pending","held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1}
PASS #288: ambiguous API session {"provider":"conekta","kind":"wrong-currency","http":409,"code":"payment_pending","held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1}
FAIL #288: ambiguous API session {"provider":"conekta","kind":"null","http":500,"code":"internal_error","held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1}
PASS #290: new SKU during session survives {"provider":"stripe","laterUnits":1,"held":0}
FAIL #290: increment during pending session {"provider":"stripe","http":200,"code":"session_created","held":1,"lines":1,"payments":1,"orders":1,"status":"pending_payment","units":2,"repeatedCleanup":2}
PASS #290: new SKU during session survives {"provider":"conekta","laterUnits":1,"held":0}
FAIL #290: increment during pending session {"provider":"conekta","http":200,"code":"session_created","held":1,"lines":1,"payments":1,"orders":1,"status":"pending_payment","units":2,"repeatedCleanup":2}
PASS #289: changed after initial API read {"preflights":1,"replies":[{"http":409,"code":"cart_changed"}],"held":0,"lines":0,"payments":0,"orders":0,"status":null,"units":2,"requests":0}
FAIL #289: simultaneous unchanged API submits {"preflights":2,"blocked":2,"replies":[{"http":200,"code":"session_created"},{"http":500,"code":"internal_error"}],"held":1,"lines":1,"payments":1,"orders":1,"status":"pending_payment","units":0,"requests":1}
Closed test database.
```

### Command 5

- **command**: `node --conditions=react-server --import tsx /tmp/gh275-currency-preflight.uNogGi4V/races.cjs 2>&1`
- **date**: 2026-12-13T16:42:03.644Z
- **exit**: 1

```text
Disposable MXN store, 4 units per SKU, no live providers.
PASS #289: remove while API is waiting at order lookup {"provider":"stripe","http":409,"code":"cart_changed","held":0,"lines":0,"payments":0,"orders":0,"status":null,"units":1,"requests":0}
PASS #289: reduced basket → lost first reply → manual retry {"provider":"stripe","lost":{"http":409,"code":"payment_pending"},"pending":{"held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1},"retry":{"http":200,"code":"session_created"},"after":{"held":1,"lines":1,"payments":1,"orders":1,"status":"pending_payment","units":0},"requests":2,"sameKey":true,"correctFamily":true,"total":12099,"shipping":500,"paymentPhase":"pending"}
PASS #289: remove while API is waiting at order lookup {"provider":"conekta","http":409,"code":"cart_changed","held":0,"lines":0,"payments":0,"orders":0,"status":null,"units":1,"requests":0}
PASS #289: reduced basket → lost first reply → manual retry {"provider":"conekta","lost":{"http":409,"code":"payment_pending"},"pending":{"held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1},"retry":{"http":200,"code":"session_created"},"after":{"held":1,"lines":1,"payments":1,"orders":1,"status":"pending_payment","units":0},"requests":2,"sameKey":true,"correctFamily":true,"total":12099,"shipping":500,"paymentPhase":"pending"}
FAIL #289: simultaneous unchanged API submits {"preflights":2,"blocked":2,"replies":[{"http":200,"code":"session_created"},{"http":500,"code":"internal_error"}],"held":1,"lines":1,"payments":1,"orders":1,"status":"pending_payment","units":0,"requests":1,"failures":[{"sqlState":"23505","idempotencyCollision":true}]}
Closed test database.
```

### Command 6

- **command**: `node --import tsx /tmp/gh275-currency-preflight.uNogGi4V/drawer.cjs 2>&1`
- **date**: 2026-12-13T16:43:00.831Z
- **exit**: 1

```text
Local production Next, Chromium 158.0.8127.0 USD policy 10000/500, no live payment endpoints.
#285/287 accepted edits en-usd [{"status":200,"pair":[1,0],"local":[1,0],"dbSum":9999,"free":false,"aligned":true,"uuid":true},{"status":200,"pair":[1,1],"local":[1,1],"dbSum":10000,"free":true,"aligned":true,"uuid":true},{"status":200,"pair":[2,1],"local":[2,1],"dbSum":10001,"free":true,"aligned":true,"uuid":true},{"status":200,"pair":[1,1],"local":[1,1],"dbSum":10000,"free":true,"aligned":true,"uuid":true},{"status":200,"pair":[0,1],"local":[0,1],"dbSum":9999,"free":false,"aligned":true,"uuid":true}] invariant: PASS
#285/287 normal reload en-usd {"reloaded":"$99.99","desired":"$99.99"} invariant: PASS
#285/287 stock refusal en-usd {"whileWaiting":true,"after":false,"alerts":1,"subtotal":9999,"restored":"$99.99"} invariant: FAIL
#285/287 lost add + manual repeat en-usd {"status":200,"committed":1,"alerts":0,"onReopen":0,"retry":200,"after":2,"local":1,"dbSum":19996,"amount":"$99.98","free":false,"full":"$199.96","checkout":"$199.96"} invariant: FAIL
#290 authorized placed revisit en-usd {"before":1,"localBefore":1,"after":1,"localAfter":0,"amount":"$0.00","full":"$0.01"} invariant: FAIL
#285/287 accepted edits es-mx-usd [{"status":200,"pair":[1,0],"local":[1,0],"dbSum":9999,"free":false,"aligned":true,"uuid":true},{"status":200,"pair":[1,1],"local":[1,1],"dbSum":10000,"free":true,"aligned":true,"uuid":true},{"status":200,"pair":[2,1],"local":[2,1],"dbSum":10001,"free":true,"aligned":true,"uuid":true},{"status":200,"pair":[1,1],"local":[1,1],"dbSum":10000,"free":true,"aligned":true,"uuid":true},{"status":200,"pair":[0,1],"local":[0,1],"dbSum":9999,"free":false,"aligned":true,"uuid":true}] invariant: PASS
#285/287 normal reload es-mx-usd {"reloaded":"USD 99.99","desired":"USD 99.99"} invariant: PASS
#285/287 stock refusal es-mx-usd {"whileWaiting":true,"after":false,"alerts":1,"subtotal":9999,"restored":"USD 99.99"} invariant: FAIL
#285/287 lost add + manual repeat es-mx-usd {"status":200,"committed":1,"alerts":0,"onReopen":0,"retry":200,"after":2,"local":1,"dbSum":19996,"amount":"USD 99.98","free":false,"full":"USD 199.96","checkout":"USD 199.96"} invariant: FAIL
#290 authorized placed revisit es-mx-usd {"before":1,"localBefore":1,"after":1,"localAfter":0,"amount":"USD 0.00","full":"USD 0.01"} invariant: FAIL
Completed checks; nonzero means open storefront regressions.
Closed browser and local server; removed test-owned DB and cache.
Local production Next, Chromium 158.0.8127.0 MXN policy 10000/500, no live payment endpoints.
#285/287 accepted edits en-mxn [{"status":200,"pair":[1,0],"local":[1,0],"dbSum":9999,"free":false,"aligned":true,"uuid":true},{"status":200,"pair":[1,1],"local":[1,1],"dbSum":10000,"free":true,"aligned":true,"uuid":true},{"status":200,"pair":[2,1],"local":[2,1],"dbSum":10001,"free":true,"aligned":true,"uuid":true},{"status":200,"pair":[1,1],"local":[1,1],"dbSum":10000,"free":true,"aligned":true,"uuid":true},{"status":200,"pair":[0,1],"local":[0,1],"dbSum":9999,"free":false,"aligned":true,"uuid":true}] invariant: PASS
#285/287 normal reload en-mxn {"reloaded":"MX$99.99","desired":"MX$99.99"} invariant: PASS
#285/287 stock refusal en-mxn {"whileWaiting":true,"after":false,"alerts":1,"subtotal":9999,"restored":"MX$99.99"} invariant: FAIL
#285/287 lost add + manual repeat en-mxn {"status":200,"committed":1,"alerts":0,"onReopen":0,"retry":200,"after":2,"local":1,"dbSum":19996,"amount":"MX$99.98","free":false,"full":"MX$199.96","checkout":"MX$199.96"} invariant: FAIL
#285/287 accepted edits es-mx-mxn [{"status":200,"pair":[1,0],"local":[1,0],"dbSum":9999,"free":false,"aligned":true,"uuid":true},{"status":200,"pair":[1,1],"local":[1,1],"dbSum":10000,"free":true,"aligned":true,"uuid":true},{"status":200,"pair":[2,1],"local":[2,1],"dbSum":10001,"free":true,"aligned":true,"uuid":true},{"status":200,"pair":[1,1],"local":[1,1],"dbSum":10000,"free":true,"aligned":true,"uuid":true},{"status":200,"pair":[0,1],"local":[0,1],"dbSum":9999,"free":false,"aligned":true,"uuid":true}] invariant: PASS
#285/287 normal reload es-mx-mxn {"reloaded":"$99.99","desired":"$99.99"} invariant: PASS
#285/287 stock refusal es-mx-mxn {"whileWaiting":true,"after":false,"alerts":1,"subtotal":9999,"restored":"$99.99"} invariant: FAIL
#285/287 lost add + manual repeat es-mx-mxn {"status":200,"committed":1,"alerts":0,"onReopen":0,"retry":200,"after":2,"local":1,"dbSum":19996,"amount":"$99.98","free":false,"full":"$199.96","checkout":"$199.96"} invariant: FAIL
Completed checks; nonzero means open storefront regressions.
Closed browser and local server; removed test-owned DB and cache.
```
