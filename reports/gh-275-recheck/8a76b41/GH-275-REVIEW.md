# command: git rev-parse HEAD HEAD^{tree} HEAD^1 HEAD^^2 origin/main && git hash-object "$W"/{owned,remaining,totals,headless,races,drawer}.cjs && node --conditions=react-server --import tsx "$W/remaining.cjs" 2>&1 && node --conditions=react-server --import tsx "$W/totals.cjs" 2>&1 && node --conditions=react-server --import tsx "$W/headless.cjs" 2>&1 && node --conditions=react-server --import tsx "$W/races.cjs" 2>&1 && node --import tsx "$W/drawer.cjs" 2>&1
# revision: 8a76b41 (+1 dirty)
# runner: sandbox
# date: 2026-12-13T23:20:38.951Z
# exit: 0

# GH-275 — REVIEW

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD HEAD^{tree} HEAD^1 HEAD^^2 origin/main && git hash-object "$W"/{owned,remaining,totals,headless,races,drawer}.cjs`
- **date**: 2026-12-13T23:20:38.951Z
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

- **command**: `node --conditions=react-server --import tsx "$W/remaining.cjs" 2>&1`
- **date**: 2026-12-13T23:20:40.197Z
- **exit**: 0

```text
Disposable USD store, 4 units per SKU, no live providers.
PASS #285: aggregate stock {"upper":false,"result":"InsufficientStockError","units":4,"lines":1,"available":4}
PASS #285: aggregate stock {"upper":true,"result":"InsufficientStockError","units":4,"lines":1,"available":4}
PASS #286: direct add after retirement {"direct":"not_found"}
PASS #286: increase after retirement {"increase":"variant_inactive","quantity":1}
PASS #286: order after retirement {"rejected":"variant_inactive","held":0,"orders":0}
PASS #286: merge after retirement {"merge":"variant_inactive","guestLeft":1,"userLeft":0}
PASS #286: slot hold after retirement {"active":"pending","retired":"not_found"}
PASS #286: previously active hold after retirement at service attach {"attach":"ProvisionalBookingCartAddFailure","status":"cancelled","attached":false}
PASS #289: pre-order change {"stale":"cart_changed","held":0,"orders":0}
PASS #290: cleanup of 1 after increase to 2, service only {"once":1,"twice":1,"expectedRemaining":1}
Closed test database.
```

### Command 3

- **command**: `node --conditions=react-server --import tsx "$W/totals.cjs" 2>&1`
- **date**: 2026-12-13T23:20:44.757Z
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

- **command**: `node --conditions=react-server --import tsx "$W/headless.cjs" 2>&1`
- **date**: 2026-12-13T23:20:46.716Z
- **exit**: 0

```text
Disposable MXN store, 4 units per SKU, no live providers.
PASS #288: ambiguous API session {"provider":"stripe","kind":"bad-json","http":409,"code":"payment_pending","held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1}
PASS #288: ambiguous API session {"provider":"stripe","kind":"missing-id","http":409,"code":"payment_pending","held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1}
PASS #288: ambiguous API session {"provider":"stripe","kind":"wrong-amount","http":409,"code":"payment_pending","held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1}
PASS #288: ambiguous API session {"provider":"stripe","kind":"wrong-currency","http":409,"code":"payment_pending","held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1}
PASS #288: ambiguous API session {"provider":"stripe","kind":"null","http":409,"code":"payment_pending","held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1}
PASS #288: ambiguous API session {"provider":"conekta","kind":"bad-json","http":409,"code":"payment_pending","held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1}
PASS #288: ambiguous API session {"provider":"conekta","kind":"missing-id","http":409,"code":"payment_pending","held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1}
PASS #288: ambiguous API session {"provider":"conekta","kind":"wrong-amount","http":409,"code":"payment_pending","held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1}
PASS #288: ambiguous API session {"provider":"conekta","kind":"wrong-currency","http":409,"code":"payment_pending","held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1}
PASS #288: ambiguous API session {"provider":"conekta","kind":"null","http":409,"code":"payment_pending","held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1}
PASS #290: new SKU during session survives {"provider":"stripe","laterUnits":1,"held":0}
PASS #290: increment during pending session {"provider":"stripe","http":200,"code":"session_created","held":1,"lines":1,"payments":1,"orders":1,"status":"pending_payment","units":1,"repeatedCleanup":1}
PASS #290: new SKU during session survives {"provider":"conekta","laterUnits":1,"held":0}
PASS #290: increment during pending session {"provider":"conekta","http":200,"code":"session_created","held":1,"lines":1,"payments":1,"orders":1,"status":"pending_payment","units":1,"repeatedCleanup":1}
PASS #289: changed after initial API read {"preflights":1,"replies":[{"http":409,"code":"cart_changed"}],"held":0,"lines":0,"payments":0,"orders":0,"status":null,"units":2,"requests":0}
PASS #289: simultaneous unchanged API submits {"preflights":2,"blocked":2,"replies":[{"http":200,"code":"session_created"},{"http":409,"code":"payment_pending"}],"held":1,"lines":1,"payments":1,"orders":1,"status":"pending_payment","units":0,"requests":1}
Closed test database.
```

### Command 5

- **command**: `node --conditions=react-server --import tsx "$W/races.cjs" 2>&1`
- **date**: 2026-12-13T23:20:48.205Z
- **exit**: 0

```text
Disposable MXN store, 4 units per SKU, no live providers.
PASS #289: remove while API is waiting at order lookup {"provider":"stripe","http":409,"code":"cart_changed","held":0,"lines":0,"payments":0,"orders":0,"status":null,"units":1,"requests":0}
PASS #289: reduced basket → lost first reply → manual retry {"provider":"stripe","lost":{"http":409,"code":"payment_pending"},"pending":{"held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1},"retry":{"http":200,"code":"session_created"},"after":{"held":1,"lines":1,"payments":1,"orders":1,"status":"pending_payment","units":0},"requests":2,"sameKey":true,"correctFamily":true,"total":12099,"shipping":500,"paymentPhase":"pending"}
PASS #289: remove while API is waiting at order lookup {"provider":"conekta","http":409,"code":"cart_changed","held":0,"lines":0,"payments":0,"orders":0,"status":null,"units":1,"requests":0}
PASS #289: reduced basket → lost first reply → manual retry {"provider":"conekta","lost":{"http":409,"code":"payment_pending"},"pending":{"held":1,"lines":1,"payments":0,"orders":1,"status":"pending_payment","units":1},"retry":{"http":200,"code":"session_created"},"after":{"held":1,"lines":1,"payments":1,"orders":1,"status":"pending_payment","units":0},"requests":2,"sameKey":true,"correctFamily":true,"total":12099,"shipping":500,"paymentPhase":"pending"}
PASS #289: simultaneous unchanged API submits {"preflights":2,"blocked":2,"replies":[{"http":200,"code":"session_created"},{"http":409,"code":"payment_pending"}],"held":1,"lines":1,"payments":1,"orders":1,"status":"pending_payment","units":0,"requests":1,"failures":[]}
Closed test database.
```

### Command 6

- **command**: `node --import tsx "$W/drawer.cjs" 2>&1`
- **date**: 2026-12-13T23:22:04.224Z
- **exit**: 0

```text
Local production Next, Chromium 158.0.8127.0 USD policy 10000/500, no live payment endpoints.
#285/287 accepted edits en-usd [{"status":200,"pair":[1,0],"local":[1,0],"dbSum":9999,"drawer":"$99.99","free":false,"full":"$99.99","checkout":"$99.99","shipping":["$5.00","$5.00"],"same":true,"aligned":true,"uuid":true},{"status":200,"pair":[1,1],"local":[1,1],"dbSum":10000,"drawer":"$100.00","free":true,"full":"$100.00","checkout":"$100.00","shipping":["$0.00","$0.00"],"same":true,"aligned":true,"uuid":true},{"status":200,"pair":[2,1],"local":[2,1],"dbSum":10001,"drawer":"$100.01","free":true,"full":"$100.01","checkout":"$100.01","shipping":["$0.00","$0.00"],"same":true,"aligned":true,"uuid":true},{"status":200,"pair":[1,1],"local":[1,1],"dbSum":10000,"drawer":"$100.00","free":true,"full":"$100.00","checkout":"$100.00","shipping":["$0.00","$0.00"],"same":true,"aligned":true,"uuid":true},{"status":200,"pair":[0,1],"local":[0,1],"dbSum":9999,"drawer":"$99.99","free":false,"full":"$99.99","checkout":"$99.99","shipping":["$5.00","$5.00"],"same":true,"aligned":true,"uuid":true}] invariant: PASS
#285/287 normal reload en-usd {"reloaded":"$99.99","desired":"$99.99"} invariant: PASS
#285/287 stock refusal en-usd {"whileWaiting":false,"after":false,"alerts":1,"stock":true,"subtotal":9999,"restored":"$99.99","full":"$99.99","checkout":"$99.99","shipping":["$5.00","$5.00"],"same":true} invariant: PASS
#285/287 lost add en-usd {"status":200,"committed":1,"alerts":1,"announced":true,"onReopen":1,"drawer":"$99.98","full":"$99.98","checkout":"$99.98","shipping":["$5.00","$5.00"],"same":true} invariant: PASS
#285/287 manual repeat en-usd {"retry":200,"after":2,"local":2,"dbSum":19996,"amount":"$199.96","free":true,"full":"$199.96","checkout":"$199.96","shipping":["$0.00","$0.00"],"same":true} invariant: PASS
#290 authorized placed revisit en-usd {"before":1,"localBefore":1,"after":1,"localAfter":1,"amount":"$0.01","full":"$0.01"} invariant: PASS
#285/287 accepted edits es-mx-usd [{"status":200,"pair":[1,0],"local":[1,0],"dbSum":9999,"drawer":"USD 99.99","free":false,"full":"USD 99.99","checkout":"USD 99.99","shipping":["USD 5.00","USD 5.00"],"same":true,"aligned":true,"uuid":true},{"status":200,"pair":[1,1],"local":[1,1],"dbSum":10000,"drawer":"USD 100.00","free":true,"full":"USD 100.00","checkout":"USD 100.00","shipping":["USD 0.00","USD 0.00"],"same":true,"aligned":true,"uuid":true},{"status":200,"pair":[2,1],"local":[2,1],"dbSum":10001,"drawer":"USD 100.01","free":true,"full":"USD 100.01","checkout":"USD 100.01","shipping":["USD 0.00","USD 0.00"],"same":true,"aligned":true,"uuid":true},{"status":200,"pair":[1,1],"local":[1,1],"dbSum":10000,"drawer":"USD 100.00","free":true,"full":"USD 100.00","checkout":"USD 100.00","shipping":["USD 0.00","USD 0.00"],"same":true,"aligned":true,"uuid":true},{"status":200,"pair":[0,1],"local":[0,1],"dbSum":9999,"drawer":"USD 99.99","free":false,"full":"USD 99.99","checkout":"USD 99.99","shipping":["USD 5.00","USD 5.00"],"same":true,"aligned":true,"uuid":true}] invariant: PASS
#285/287 normal reload es-mx-usd {"reloaded":"USD 99.99","desired":"USD 99.99"} invariant: PASS
#285/287 stock refusal es-mx-usd {"whileWaiting":false,"after":false,"alerts":1,"stock":true,"subtotal":9999,"restored":"USD 99.99","full":"USD 99.99","checkout":"USD 99.99","shipping":["USD 5.00","USD 5.00"],"same":true} invariant: PASS
#285/287 lost add es-mx-usd {"status":200,"committed":1,"alerts":1,"announced":true,"onReopen":1,"drawer":"USD 99.98","full":"USD 99.98","checkout":"USD 99.98","shipping":["USD 5.00","USD 5.00"],"same":true} invariant: PASS
#285/287 manual repeat es-mx-usd {"retry":200,"after":2,"local":2,"dbSum":19996,"amount":"USD 199.96","free":true,"full":"USD 199.96","checkout":"USD 199.96","shipping":["USD 0.00","USD 0.00"],"same":true} invariant: PASS
#290 authorized placed revisit es-mx-usd {"before":1,"localBefore":1,"after":1,"localAfter":1,"amount":"USD 0.01","full":"USD 0.01"} invariant: PASS
Completed checks; nonzero means open storefront regressions.
Closed browser and local server; removed test-owned DB and cache.
Local production Next, Chromium 158.0.8127.0 MXN policy 10000/500, no live payment endpoints.
#285/287 accepted edits en-mxn [{"status":200,"pair":[1,0],"local":[1,0],"dbSum":9999,"drawer":"MX$99.99","free":false,"full":"MX$99.99","checkout":"MX$99.99","shipping":["MX$5.00","MX$5.00"],"same":true,"aligned":true,"uuid":true},{"status":200,"pair":[1,1],"local":[1,1],"dbSum":10000,"drawer":"MX$100.00","free":true,"full":"MX$100.00","checkout":"MX$100.00","shipping":["MX$0.00","MX$0.00"],"same":true,"aligned":true,"uuid":true},{"status":200,"pair":[2,1],"local":[2,1],"dbSum":10001,"drawer":"MX$100.01","free":true,"full":"MX$100.01","checkout":"MX$100.01","shipping":["MX$0.00","MX$0.00"],"same":true,"aligned":true,"uuid":true},{"status":200,"pair":[1,1],"local":[1,1],"dbSum":10000,"drawer":"MX$100.00","free":true,"full":"MX$100.00","checkout":"MX$100.00","shipping":["MX$0.00","MX$0.00"],"same":true,"aligned":true,"uuid":true},{"status":200,"pair":[0,1],"local":[0,1],"dbSum":9999,"drawer":"MX$99.99","free":false,"full":"MX$99.99","checkout":"MX$99.99","shipping":["MX$5.00","MX$5.00"],"same":true,"aligned":true,"uuid":true}] invariant: PASS
#285/287 normal reload en-mxn {"reloaded":"MX$99.99","desired":"MX$99.99"} invariant: PASS
#285/287 stock refusal en-mxn {"whileWaiting":false,"after":false,"alerts":1,"stock":true,"subtotal":9999,"restored":"MX$99.99","full":"MX$99.99","checkout":"MX$99.99","shipping":["MX$5.00","MX$5.00"],"same":true} invariant: PASS
#285/287 lost add en-mxn {"status":200,"committed":1,"alerts":1,"announced":true,"onReopen":1,"drawer":"MX$99.98","full":"MX$99.98","checkout":"MX$99.98","shipping":["MX$5.00","MX$5.00"],"same":true} invariant: PASS
#285/287 manual repeat en-mxn {"retry":200,"after":2,"local":2,"dbSum":19996,"amount":"MX$199.96","free":true,"full":"MX$199.96","checkout":"MX$199.96","shipping":["MX$0.00","MX$0.00"],"same":true} invariant: PASS
#285/287 accepted edits es-mx-mxn [{"status":200,"pair":[1,0],"local":[1,0],"dbSum":9999,"drawer":"$99.99","free":false,"full":"$99.99","checkout":"$99.99","shipping":["$5.00","$5.00"],"same":true,"aligned":true,"uuid":true},{"status":200,"pair":[1,1],"local":[1,1],"dbSum":10000,"drawer":"$100.00","free":true,"full":"$100.00","checkout":"$100.00","shipping":["$0.00","$0.00"],"same":true,"aligned":true,"uuid":true},{"status":200,"pair":[2,1],"local":[2,1],"dbSum":10001,"drawer":"$100.01","free":true,"full":"$100.01","checkout":"$100.01","shipping":["$0.00","$0.00"],"same":true,"aligned":true,"uuid":true},{"status":200,"pair":[1,1],"local":[1,1],"dbSum":10000,"drawer":"$100.00","free":true,"full":"$100.00","checkout":"$100.00","shipping":["$0.00","$0.00"],"same":true,"aligned":true,"uuid":true},{"status":200,"pair":[0,1],"local":[0,1],"dbSum":9999,"drawer":"$99.99","free":false,"full":"$99.99","checkout":"$99.99","shipping":["$5.00","$5.00"],"same":true,"aligned":true,"uuid":true}] invariant: PASS
#285/287 normal reload es-mx-mxn {"reloaded":"$99.99","desired":"$99.99"} invariant: PASS
#285/287 stock refusal es-mx-mxn {"whileWaiting":false,"after":false,"alerts":1,"stock":true,"subtotal":9999,"restored":"$99.99","full":"$99.99","checkout":"$99.99","shipping":["$5.00","$5.00"],"same":true} invariant: PASS
#285/287 lost add es-mx-mxn {"status":200,"committed":1,"alerts":1,"announced":true,"onReopen":1,"drawer":"$99.98","full":"$99.98","checkout":"$99.98","shipping":["$5.00","$5.00"],"same":true} invariant: PASS
#285/287 manual repeat es-mx-mxn {"retry":200,"after":2,"local":2,"dbSum":19996,"amount":"$199.96","free":true,"full":"$199.96","checkout":"$199.96","shipping":["$0.00","$0.00"],"same":true} invariant: PASS
Completed checks; nonzero means open storefront regressions.
Closed browser and local server; removed test-owned DB and cache.
```
