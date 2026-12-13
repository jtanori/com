# command: git rev-parse HEAD && git status --porcelain && git diff --stat 4701399..HEAD 2>&1 && npm run doctor 2>&1 && python3 "$W/controls.py" && python3 "$W/adverse.py" && cat "$W/adverse.py" 2>&1 && node --conditions=react-server --require tsx/cjs "$W/commerce-red.cjs" 2>&1 && node --conditions=react-server --require tsx/cjs "$W/post-reservation.cjs" 2>&1 && node --conditions=react-server --require tsx/cjs "$W/adverse.cjs" 2>&1 && node --require tsx/cjs "$W/commerce-browser-red.cjs" 2>&1
# revision: fb3e086 (+1 dirty)
# runner: sandbox
# date: 2026-12-13T11:05:53.866Z
# exit: 1

# GH-275 — REVIEW

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD && git status --porcelain && git diff --stat 4701399..HEAD 2>&1`
- **date**: 2026-12-13T11:05:53.866Z
- **exit**: 0

```text
fb3e086232d7159e4037880fdf7b34ac60c36ed9
?? docs/planning/issues/GH-275-shared-storefront.md
 .env.example                                 |  1 +
 README.md                                    |  4 ++-
 docs/domains/catalog-inventory.md            |  9 ++++--
 docs/operations/DEPLOYMENT.md                |  5 ++++
 docs/specs/PAGES_SPEC.md                     |  8 ++++--
 next.config.ts                               |  7 +++--
 scripts/doctor.sh                            |  2 +-
 src/modules/catalog/browse.ts                | 11 ++++----
 tests/e2e/catalog-promotions.spec.ts         | 41 ++++++++++++++++++++++++++++
 tests/e2e/storefront-smoke.spec.ts           | 39 ++++++++++++++++++++++++++
 tests/helpers/legal-app.ts                   | 12 ++++++++
 tests/integration/catalog-storefront.test.ts | 36 ++++++++++++++++++++++++
 12 files changed, 159 insertions(+), 16 deletions(-)
```

### Command 2

- **command**: `npm run doctor 2>&1`
- **date**: 2026-12-13T11:05:54.399Z
- **exit**: 1

```text

> commerce-starter@0.1.0 doctor
> bash scripts/doctor.sh

== doctor: service setup guidance ==
  Prefer existing local/Docker or provider test services. If unavailable, see docs/guides/SANDBOX-TOOLCHAINS.md.
  This doctor checks Docker/Compose services; it does not certify sandbox stubs.
== doctor: toolchain ==
  PASS node 22.22.3
  PASS npm 10.9.8
  FAIL docker not installed
== doctor: docker ==
  FAIL docker daemon not running
== doctor: environment ==
  FAIL .env.local missing (run scripts/setup.sh)
== doctor: storefront URLs (rebuild after changing NEXT_PUBLIC_*) ==
  languages: en,es-MX prefix: always
  PASS storefront locale profile (configured; check x-commerce-storefront on /api/health after building)
  Local settings only. Match build, start and PROD_ copies; test:e2e:locales also checks rollback URL drift.
  Storefront: optional support hours are per language in src/config/brand.ts.
  Check payment methods with the provider; key presence is not capability verification.
== doctor: headless api ==
== doctor: legal content ==
  SKIP legal identity is DB-backed; local: db:migrate then db:seed:legal; production: workflow backup first; check-legal-compliance.ts needs an explicit direct URL
== doctor: production setup ==
  PASS .env.production.example present (committed template)
  SKIP .env.production missing - copy .env.production.example and follow docs/operations/DEPLOYMENT.md
== doctor: connectivity ==
  FAIL postgres not accepting connections (container)
  PASS postgres reachable on host port 5433
  PASS mailpit reachable (http://localhost:8026)
  PASS minio reachable (http://localhost:9002)
== doctor: application (informational) ==
  SKIP app not running (start with: npm run dev)

doctor: 4 failure(s)
```

### Command 3

- **command**: `python3 "$W/controls.py" && python3 "$W/adverse.py" && cat "$W/adverse.py" 2>&1`
- **date**: 2026-12-13T11:05:54.450Z
- **exit**: 0

```text
# Branch-only A7 and A8 controls. Reuse the reviewed, disposable PG setup from
# the branch's append-only evidence. No HTTP leaves the process.
from pathlib import Path
import os
w=Path(os.environ['W'])
s=(w/'post-reservation.cjs').read_text()
s=s.replace('includes("post-reservation.cjs")','includes("adverse.cjs")')
s=s[:s.index('    console.log("HIGH-06: current checkout')] + '''
    const {orderService}=repo('src/modules/orders/service.ts');
    const {stableCheckoutIdempotencyKey:key}=repo('src/modules/payments/checkout.ts');
    const snapshot=async v=>(await sql`select available_stock as available,reserved_stock as held,
      (select count(*)::int from order_items where variant_id=${v}) as lines,
      (select count(*)::int from payments p join order_items i on i.order_id=p.order_id where i.variant_id=${v}) as payments,
      coalesce((select sum(quantity)::int from cart_items where variant_id=${v}),0) as units
      from inventory_levels where variant_id=${v}`)[0];
    const submit=async(cartId,paymentProvider)=>{
      const res=await checkoutApi.POST(request(cartId,'checkout','POST',{...input,paymentProvider}),context);
      const body=await res.json();return [res.status,body.error?.code??body.data?.paymentStatus];
    };
    Object.assign(process.env,{STRIPE_SECRET_KEY:id(),CONEKTA_PRIVATE_KEY:id()});
    const sent=[];
    const intercept=async(url,init)=>{
      const stripe=url==='https://api.stripe.com/v1/checkout/sessions';
      assert.ok(stripe||url==='https://api.conekta.io/orders');
      const orderId=stripe?new URLSearchParams(init.body).get('metadata[orderId]'):JSON.parse(init.body).metadata.orderId;
      const [r]=await sql`select total_in_cents as amount,currency,subtotal_in_cents as subtotal,shipping_in_cents as fee,idempotency_key as family from orders where id=${orderId}`;
      const providerKey=new Headers(init.headers).get('Idempotency-Key');assert.ok(providerKey);
      sent.push({...r,orderId,providerKey});
      const hosted='https://checkout.example.test/demo';
      return Response.json(stripe?{id:id(),amount_total:r.amount,currency:r.currency,url:hosted}:{id:id(),amount:r.amount,currency:r.currency,checkout:{url:hosted}});
    };
    console.log('LOCAL ONLY: API handler, synthetic replies after serialization. Valid controls echo the saved order, NOT the outbound lines or a charge.');
    for(const provider of ['stripe','conekta']){
      const currency=provider==='stripe'?'USD':'MXN';
      for(const fault of ['control','bad JSON','no ID','wrong amount','wrong currency','JSON null']){
        const {cartId}=await makeCart(currency),{variantId:v}=await makeVariant(currency,9999);
        await cart.addItem(cartId,{variantId:v,quantity:1});
        sent.length=0;global.fetch=async(...args)=>{
          const body=await (await intercept(...args)).json();
          if(fault==='bad JSON')return new Response('{');
          if(fault==='no ID')delete body.id;
          if(fault==='wrong amount')body[provider==='stripe'?'amount_total':'amount']--;
          if(fault==='wrong currency')body.currency=currency==='USD'?'MXN':'USD';
          if(fault==='JSON null')return Response.json(null);
          return Response.json(body);
        };
        const first=await submit(cartId,provider);assert.equal(sent.length,1);
        const [{status}]=await sql`select status from orders where id=${sent[0].orderId}`;
        const s=await snapshot(v);
        if(fault==='control'){
          check('A7 '+provider+' '+fault,{first,status,...s},first[0]===200&&first[1]==='session_created'&&s.held===1&&s.payments===1&&!s.units);
          continue;
        }
        global.fetch=intercept;const retry=await submit(cartId,provider);
        const sameKey=sent.length===2&&sent[0].providerKey===sent[1].providerKey;
        check('A7 '+provider+' '+fault,{first,status,...s,retry,sameKey},first[0]===409&&first[1]==='payment_pending'&&status==='pending_payment'&&s.held===1&&s.units===1&&s.lines===1&&!s.payments&&sameKey&&retry[0]===200&&retry[1]==='session_created');
      }
    }
    // Diagnostic only. Deterministic edit at the lookup boundary, not parallel checkout.
    {
      const {cartId}=await makeCart('USD'),{variantId:v}=await makeVariant('USD',9999),{variantId:p}=await makeVariant('USD',1);
      await cart.addItem(cartId,{variantId:v,quantity:1});
      const first=await cart.addItem(cartId,{variantId:p,quantity:1});
      const lookup=orderService.getLatestOrderByIdempotencyPrefix;let after;
      orderService.getLatestOrderByIdempotencyPrefix=async(...args)=>{
        if(!after)after=await cart.removeItem(cartId,first.items.find(i=>i.variantId===p).id);
        return lookup.apply(orderService,args);
      };
      sent.length=0;global.fetch=async(...args)=>{await intercept(...args);throw new TypeError('lost reply')};
      let one;try{one=await submit(cartId,'stripe')}finally{orderService.getLatestOrderByIdempotencyPrefix=lookup;global.fetch=intercept}
      assert.equal(sent.length,1);const {subtotal,fee,family}=sent[0];assert.equal(first.subtotalInCents,10000);assert.equal(after.subtotalInCents,9999);
      const stale=family===key(cartId,first.items),correct=family===key(cartId,after.items);
      const two=await submit(cartId,'stripe'),afterRetry=await snapshot(v);
      const orders=new Set(sent.map(x=>x.orderId)).size,keys=new Set(sent.map(x=>x.providerKey)).size;
      check('TBD R-02 between reads + ambiguous retry',{one,two,subtotal,fee,stale,correct,orders,keys,afterRetry},subtotal===9999&&fee===500&&!stale&&correct&&orders===1&&keys===1&&afterRetry.held===1);
    }
    // Immediate clear only. Force transaction failure at COMMIT, not in SQL before clearing.
    {
      const {cartId}=await makeCart('USD'),{variantId:v}=await makeVariant('USD',1200);
      await cart.addItem(cartId,{variantId:v,quantity:1});
      const before=await snapshot(v);assert.equal(before.units,1);
      await sql`create function fail_order_commit() returns trigger language plpgsql as $$ begin raise exception 'local A8 rollback'; end; $$`;
      await sql`create constraint trigger force_order_failure after insert on orders deferrable initially deferred for each row execute function fail_order_commit()`;
      await assert.rejects(orderService.checkout({cartId,guestEmail:input.guestEmail,idempotencyKey:id(),shippingAddress:input.shippingAddress,billingAddress:input.shippingAddress,clearCart:true}),e=>[e.message,e.cause?.message].some(m=>m?.includes('local A8 rollback')));
      const after=await snapshot(v);
      check('A8 deferred SQL failure after immediate clear',{before,after},after.units===1&&after.available===4&&!after.held&&!after.lines&&!after.payments);
    }
    console.log('All cases completed. Nonzero indicates open regressions.');
''' + s[s.rindex('  } finally {\n    global.fetch = original;'):]
(w/'adverse.cjs').write_text(s)
```

### Command 4

- **command**: `node --conditions=react-server --require tsx/cjs "$W/commerce-red.cjs" 2>&1`
- **date**: 2026-12-13T11:05:55.887Z
- **exit**: 1

```text
LOCAL ONLY: current branch, isolated real PostgreSQL + migrations; no #280 changes. No external fetch. Intentional nonzero on open regressions.
MED-05 {"catalog":[222,"USD",6],"featured":[222,"USD",6],"pdp":[222,"USD",6],"pdpActive":true} invariant: PASS
HIGH-06 checkout before-add {"remaining":2,"available_stock":4,"reserved_stock":0,"orders":0} invariant: PASS
HIGH-06 checkout after-add {"remaining":2,"available_stock":4,"reserved_stock":0,"orders":0} invariant: PASS
HIGH-06 A6 hold after retirement {"active":"pending","retired":"pending","holds":2} invariant: FAIL
HIGH-06 {"inactiveQuantityAfterIncrease":2,"mergedIntoUser":2} invariant: FAIL
HIGH-02 sibling stock {"original":4,"available":4,"after":5,"lines":[2,3]} invariant: FAIL
HIGH-02 owner creation {"kind":"guest","waiting":2,"distinctIds":2,"cartRows":2} invariant: FAIL
HIGH-02 owner creation {"kind":"user","waiting":2,"distinctIds":2,"cartRows":2} invariant: FAIL
HIGH-02 / W3 {"lineCurrencies":["MXN","USD"],"cartCurrency":"USD","subtotal":10000,"policyShipping":0} invariant: FAIL
R-02 scheduled removal before order lookup {"first":10000,"second":9999,"saved":9999,"shippingSaved":0,"policy":500,"keyMatchesOld":true,"keyMatchesSavedLines":false} invariant: FAIL
R-01 captured request, not a charge {"provider":"stripe","customizationDelta":500,"subtotal":9999,"tax":1600,"shipping":500,"total":12099,"savedCurrency":"USD","wireCurrency":"USD","wireLines":9999} invariant: FAIL
R-03 edits during session creation {"provider":"stripe","ordered":1,"atTransportReturn":3,"expected":2,"remaining":0} invariant: FAIL
R-01 captured request, not a charge {"provider":"conekta","customizationDelta":500,"subtotal":9999,"tax":1600,"shipping":500,"total":12099,"savedCurrency":"USD","wireCurrency":"USD","wireLines":9999} invariant: FAIL
R-03 edits during session creation {"provider":"conekta","ordered":1,"atTransportReturn":3,"expected":2,"remaining":0} invariant: FAIL
Completed checks; residual defects are expected on this pre-integration revision.
Dropped only the test-owned database.
```

### Command 5

- **command**: `node --conditions=react-server --require tsx/cjs "$W/post-reservation.cjs" 2>&1`
- **date**: 2026-12-13T11:05:57.841Z
- **exit**: 1

```text
HIGH-06: current checkout and remaining cart entry points. No outbound credentials.
HIGH-06 POST retired {"status":200,"units":1} FAIL
HIGH-06 POST checkout {"inactiveAtAdd":true,"status":409,"code":"variant_inactive","units":1,"available":4,"reserved":0,"orders":0,"payments":0} PASS
HIGH-06 PATCH increase after retirement {"status":200,"units":2} FAIL
HIGH-06 POST checkout {"inactiveAtAdd":false,"status":409,"code":"variant_inactive","units":2,"available":4,"reserved":0,"orders":0,"payments":0} PASS
HIGH-06 merge {"moved":2,"guestRemaining":"deleted"} FAIL
R-01: serialized line totals on initial submit and retry. First response lost. Second is a synthetic echo, not a charge.
R-01 {"provider":"stripe","currency":"USD","subtotal":9999,"tax":1600,"shipping":500,"saved":12099,"sentBoth":9999,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":9999,"remaining":0} FAIL
R-01 {"provider":"stripe","currency":"USD","subtotal":10000,"tax":1600,"shipping":0,"saved":11600,"sentBoth":10000,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":10000,"remaining":0} FAIL
R-01 {"provider":"stripe","currency":"USD","subtotal":10001,"tax":1600,"shipping":0,"saved":11601,"sentBoth":10001,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":10001,"remaining":0} FAIL
R-01 {"provider":"stripe","currency":"USD","subtotal":10004,"tax":1601,"shipping":0,"saved":11605,"sentBoth":10004,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":10004,"remaining":0} FAIL
R-01 {"provider":"stripe","currency":"MXN","subtotal":9999,"tax":1600,"shipping":500,"saved":12099,"sentBoth":9999,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":9999,"remaining":0} FAIL
R-01 {"provider":"stripe","currency":"MXN","subtotal":10000,"tax":1600,"shipping":0,"saved":11600,"sentBoth":10000,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":10000,"remaining":0} FAIL
R-01 {"provider":"stripe","currency":"MXN","subtotal":10001,"tax":1600,"shipping":0,"saved":11601,"sentBoth":10001,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":10001,"remaining":0} FAIL
R-01 {"provider":"stripe","currency":"MXN","subtotal":10004,"tax":1601,"shipping":0,"saved":11605,"sentBoth":10004,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":10004,"remaining":0} FAIL
R-01 {"provider":"conekta","currency":"MXN","subtotal":9999,"tax":1600,"shipping":500,"saved":12099,"sentBoth":9999,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":9999,"remaining":0} FAIL
R-01 {"provider":"conekta","currency":"MXN","subtotal":10000,"tax":1600,"shipping":0,"saved":11600,"sentBoth":10000,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":10000,"remaining":0} FAIL
R-01 {"provider":"conekta","currency":"MXN","subtotal":10001,"tax":1600,"shipping":0,"saved":11601,"sentBoth":10001,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":10001,"remaining":0} FAIL
R-01 {"provider":"conekta","currency":"MXN","subtotal":10004,"tax":1601,"shipping":0,"saved":11605,"sentBoth":10004,"sameKey":true,"oneOrder":true,"held":3,"outcome":"session_created","paymentRows":1,"recorded":10004,"remaining":0} FAIL
Completed 12 two-request fixtures. Nonzero means at least one invariant failed.
Closed only the migrated test database.
```

### Command 6

- **command**: `node --conditions=react-server --require tsx/cjs "$W/adverse.cjs" 2>&1`
- **date**: 2026-12-13T11:05:59.503Z
- **exit**: 1

```text
LOCAL ONLY: API handler, synthetic replies after serialization. Valid controls echo the saved order, NOT the outbound lines or a charge.
A7 stripe control {"first":[200,"session_created"],"status":"pending_payment","available":3,"held":1,"lines":1,"payments":1,"units":0} PASS
A7 stripe bad JSON {"first":[402,"payment_failed"],"status":"cancelled","available":4,"held":0,"lines":1,"payments":0,"units":1,"retry":[200,"session_created"],"sameKey":false} FAIL
A7 stripe no ID {"first":[402,"payment_failed"],"status":"cancelled","available":4,"held":0,"lines":1,"payments":0,"units":1,"retry":[200,"session_created"],"sameKey":false} FAIL
A7 stripe wrong amount {"first":[200,"session_created"],"status":"pending_payment","available":3,"held":1,"lines":1,"payments":1,"units":0,"retry":[404,"not_found"],"sameKey":false} FAIL
A7 stripe wrong currency {"first":[200,"session_created"],"status":"pending_payment","available":3,"held":1,"lines":1,"payments":1,"units":0,"retry":[404,"not_found"],"sameKey":false} FAIL
A7 stripe JSON null {"first":[500,"internal_error"],"status":"pending_payment","available":3,"held":1,"lines":1,"payments":0,"units":1,"retry":[200,"session_created"],"sameKey":true} FAIL
A7 conekta control {"first":[200,"session_created"],"status":"pending_payment","available":3,"held":1,"lines":1,"payments":1,"units":0} PASS
A7 conekta bad JSON {"first":[402,"payment_failed"],"status":"cancelled","available":4,"held":0,"lines":1,"payments":0,"units":1,"retry":[200,"session_created"],"sameKey":false} FAIL
A7 conekta no ID {"first":[402,"payment_failed"],"status":"cancelled","available":4,"held":0,"lines":1,"payments":0,"units":1,"retry":[200,"session_created"],"sameKey":false} FAIL
A7 conekta wrong amount {"first":[200,"session_created"],"status":"pending_payment","available":3,"held":1,"lines":1,"payments":1,"units":0,"retry":[404,"not_found"],"sameKey":false} FAIL
A7 conekta wrong currency {"first":[200,"session_created"],"status":"pending_payment","available":3,"held":1,"lines":1,"payments":1,"units":0,"retry":[404,"not_found"],"sameKey":false} FAIL
A7 conekta JSON null {"first":[500,"internal_error"],"status":"pending_payment","available":3,"held":1,"lines":1,"payments":0,"units":1,"retry":[200,"session_created"],"sameKey":true} FAIL
TBD R-02 between reads + ambiguous retry {"one":[409,"payment_pending"],"two":[200,"session_created"],"subtotal":9999,"fee":0,"stale":true,"correct":false,"orders":2,"keys":2,"afterRetry":{"available":2,"held":2,"lines":2,"payments":1,"units":0}} FAIL
A8 deferred SQL failure after immediate clear {"before":{"available":4,"held":0,"lines":0,"payments":0,"units":1},"after":{"available":4,"held":0,"lines":0,"payments":0,"units":0}} FAIL
All cases completed. Nonzero indicates open regressions.
Closed only the migrated test database.
```

### Command 7

- **command**: `node --require tsx/cjs "$W/commerce-browser-red.cjs" 2>&1`
- **date**: 2026-12-13T11:06:41.836Z
- **exit**: 1

```text
LOCAL ONLY: Chromium 158.0.8127.0 production bilingual Next, isolated migrated PostgreSQL, no payment providers, no contact or checkout submits
Fixture shipping [ 500, 0, 0 ]
F02.1/2/3/6 and HIGH-04 en-usd [{"step":0,"status":200,"pair":[1,0],"local":[1,0],"dbSum":9999,"free":false,"alerts":0,"amount":"$99.99","full":"$99.99","checkout":"$99.99","uuid":false},{"step":1,"status":200,"pair":[1,1],"local":[1,1],"dbSum":10000,"free":true,"alerts":0,"amount":"$100.00","full":"$100.00","checkout":"$100.00","uuid":false},{"step":2,"status":500,"pair":[1,1],"local":[2,1],"dbSum":10000,"free":true,"alerts":0,"amount":"$100.01","full":"$100.00","checkout":"$100.00","uuid":false},{"step":3,"status":500,"pair":[1,1],"local":[1,1],"dbSum":10000,"free":true,"alerts":0,"amount":"$100.00","full":"$100.00","checkout":"$100.00","uuid":false},{"step":4,"status":500,"pair":[1,1],"local":[0,1],"dbSum":10000,"free":false,"alerts":0,"amount":"$99.99","full":"$100.00","checkout":"$100.00","uuid":false}] invariant: FAIL
F02.6 reload en-usd {"drawerReload":"$99.99","expected":"$100.00"} invariant: FAIL
F02.4 committed add reply lost, manual repeat en-usd {"status":200,"db":1,"alerts":0,"onReopen":0,"retry":200,"after":2,"local":1} invariant: FAIL
F02.5 rapid +/-/remove en-usd {"before":1,"replies":[500,500,500],"db":1,"local":0,"alerts":0} invariant: FAIL
F02.5 primed UUID; edit reply delivered after remove in tab 2 en-usd {"before":2,"late":200,"delayed":200,"db":0,"local":2} invariant: FAIL
F02.1/2/3/6 and HIGH-04 en-mxn [{"step":0,"status":200,"pair":[1,0],"local":[1,0],"dbSum":9999,"free":false,"alerts":0,"amount":"$99.99","full":"MX$99.99","checkout":"MX$99.99","uuid":false},{"step":1,"status":200,"pair":[1,1],"local":[1,1],"dbSum":10000,"free":true,"alerts":0,"amount":"$100.00","full":"MX$100.00","checkout":"MX$100.00","uuid":false},{"step":2,"status":500,"pair":[1,1],"local":[2,1],"dbSum":10000,"free":true,"alerts":0,"amount":"$100.01","full":"MX$100.00","checkout":"MX$100.00","uuid":false},{"step":3,"status":500,"pair":[1,1],"local":[1,1],"dbSum":10000,"free":true,"alerts":0,"amount":"$100.00","full":"MX$100.00","checkout":"MX$100.00","uuid":false},{"step":4,"status":500,"pair":[1,1],"local":[0,1],"dbSum":10000,"free":false,"alerts":0,"amount":"$99.99","full":"MX$100.00","checkout":"MX$100.00","uuid":false}] invariant: FAIL
F02.6 reload en-mxn {"drawerReload":"$99.99","expected":"MX$100.00"} invariant: FAIL
F02.4 committed add reply lost, manual repeat en-mxn {"status":200,"db":1,"alerts":0,"onReopen":0,"retry":200,"after":2,"local":1} invariant: FAIL
F02.1/2/3/6 and HIGH-04 es-mx-usd [{"step":0,"status":200,"pair":[1,0],"local":[1,0],"dbSum":9999,"free":false,"alerts":0,"amount":"USD 99.99","full":"USD 99.99","checkout":"USD 99.99","uuid":false},{"step":1,"status":200,"pair":[1,1],"local":[1,1],"dbSum":10000,"free":true,"alerts":0,"amount":"USD 100.00","full":"USD 100.00","checkout":"USD 100.00","uuid":false},{"step":2,"status":500,"pair":[1,1],"local":[2,1],"dbSum":10000,"free":true,"alerts":0,"amount":"USD 100.01","full":"USD 100.00","checkout":"USD 100.00","uuid":false},{"step":3,"status":500,"pair":[1,1],"local":[1,1],"dbSum":10000,"free":true,"alerts":0,"amount":"USD 100.00","full":"USD 100.00","checkout":"USD 100.00","uuid":false},{"step":4,"status":500,"pair":[1,1],"local":[0,1],"dbSum":10000,"free":false,"alerts":0,"amount":"USD 99.99","full":"USD 100.00","checkout":"USD 100.00","uuid":false}] invariant: FAIL
F02.6 reload es-mx-usd {"drawerReload":"USD 99.99","expected":"USD 100.00"} invariant: FAIL
F02.4 committed add reply lost, manual repeat es-mx-usd {"status":200,"db":1,"alerts":0,"onReopen":0,"retry":200,"after":2,"local":1} invariant: FAIL
F02.5 rapid +/-/remove es-mx-usd {"before":1,"replies":[500,500,500],"db":1,"local":0,"alerts":0} invariant: FAIL
F02.5 primed UUID; edit reply delivered after remove in tab 2 es-mx-usd {"before":2,"late":200,"delayed":200,"db":0,"local":2} invariant: FAIL
F02.1/2/3/6 and HIGH-04 es-mx-mxn [{"step":0,"status":200,"pair":[1,0],"local":[1,0],"dbSum":9999,"free":false,"alerts":0,"amount":"USD 99.99","full":"$99.99","checkout":"$99.99","uuid":false},{"step":1,"status":200,"pair":[1,1],"local":[1,1],"dbSum":10000,"free":true,"alerts":0,"amount":"USD 100.00","full":"$100.00","checkout":"$100.00","uuid":false},{"step":2,"status":500,"pair":[1,1],"local":[2,1],"dbSum":10000,"free":true,"alerts":0,"amount":"USD 100.01","full":"$100.00","checkout":"$100.00","uuid":false},{"step":3,"status":500,"pair":[1,1],"local":[1,1],"dbSum":10000,"free":true,"alerts":0,"amount":"USD 100.00","full":"$100.00","checkout":"$100.00","uuid":false},{"step":4,"status":500,"pair":[1,1],"local":[0,1],"dbSum":10000,"free":false,"alerts":0,"amount":"USD 99.99","full":"$100.00","checkout":"$100.00","uuid":false}] invariant: FAIL
F02.6 reload es-mx-mxn {"drawerReload":"USD 99.99","expected":"$100.00"} invariant: FAIL
F02.4 committed add reply lost, manual repeat es-mx-mxn {"status":200,"db":1,"alerts":0,"onReopen":0,"retry":200,"after":2,"local":1} invariant: FAIL
Completed checks; nonzero means open storefront regressions.
Closed browser and local server; removed test-owned DB and cache.
```
