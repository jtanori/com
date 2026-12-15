# command: git rev-parse HEAD && git status --porcelain 2>&1 && python3 "$W/controls.py" 2>&1 && node --conditions=react-server --require tsx/cjs "$W/commerce-red.cjs" 2>&1 && node --conditions=react-server --require tsx/cjs "$W/post-reservation.cjs" 2>&1
# revision: 4701399 (+1 dirty)
# runner: sandbox
# date: 2026-12-13T10:45:28.406Z
# exit: 1

# GH-275 — REVIEW

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD && git status --porcelain 2>&1`
- **date**: 2026-12-13T10:45:28.406Z
- **exit**: 0

```text
4701399f61ee770ebe1163bae10b987c08c61e4b
?? docs/planning/issues/GH-275-shared-storefront.md
```

### Command 2

- **command**: `python3 "$W/controls.py" 2>&1`
- **date**: 2026-12-13T10:45:28.446Z
- **exit**: 0

```text

```

### Command 3

- **command**: `node --conditions=react-server --require tsx/cjs "$W/commerce-red.cjs" 2>&1`
- **date**: 2026-12-13T10:45:30.436Z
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

### Command 4

- **command**: `node --conditions=react-server --require tsx/cjs "$W/post-reservation.cjs" 2>&1`
- **date**: 2026-12-13T10:45:33.242Z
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

## Appended 2026-12-13T10:47:18.986Z

- **command**: `node --require tsx/cjs "$W/commerce-browser-red.cjs" 2>&1`
- **exit**: 1

```text
LOCAL ONLY: Chromium 158.0.8127.0 production bilingual Next, isolated migrated PostgreSQL, no payment providers, no contact or checkout submits
Fixture shipping [ 500, 0, 0 ]
F02.1/2/3/6 and HIGH-04 en-usd [{"step":0,"status":200,"pair":[1,0],"local":[1,0],"dbSum":9999,"free":false,"alerts":0,"amount":"$99.99","full":"$99.99","checkout":"$99.99","uuid":false},{"step":1,"status":200,"pair":[1,1],"local":[1,1],"dbSum":10000,"free":true,"alerts":0,"amount":"$100.00","full":"$100.00","checkout":"$100.00","uuid":false},{"step":2,"status":500,"pair":[1,1],"local":[2,1],"dbSum":10000,"free":true,"alerts":0,"amount":"$100.01","full":"$100.00","checkout":"$100.00","uuid":false},{"step":3,"status":500,"pair":[1,1],"local":[1,1],"dbSum":10000,"free":true,"alerts":0,"amount":"$100.00","full":"$100.00","checkout":"$100.00","uuid":false},{"step":4,"status":500,"pair":[1,1],"local":[0,1],"dbSum":10000,"free":false,"alerts":0,"amount":"$99.99","full":"$100.00","checkout":"$100.00","uuid":false}] invariant: FAIL
F02.6 reload en-usd {"drawerReload":"$99.99","expected":"$100.00"} invariant: FAIL
F02.4 committed add reply lost, manual repeat en-usd {"status":200,"db":1,"alerts":1,"onReopen":0,"retry":200,"after":2,"local":1} invariant: FAIL
F02.5 rapid +/-/remove en-usd {"before":1,"replies":[500,500,500],"db":1,"local":0,"alerts":0} invariant: FAIL
F02.5 primed UUID; edit reply delivered after remove in tab 2 en-usd {"before":2,"late":200,"delayed":200,"db":0,"local":2} invariant: FAIL
F02.1/2/3/6 and HIGH-04 en-mxn [{"step":0,"status":200,"pair":[1,0],"local":[1,0],"dbSum":9999,"free":false,"alerts":0,"amount":"$99.99","full":"MX$99.99","checkout":"MX$99.99","uuid":false},{"step":1,"status":200,"pair":[1,1],"local":[1,1],"dbSum":10000,"free":true,"alerts":0,"amount":"$100.00","full":"MX$100.00","checkout":"MX$100.00","uuid":false},{"step":2,"status":500,"pair":[1,1],"local":[2,1],"dbSum":10000,"free":true,"alerts":0,"amount":"$100.01","full":"MX$100.00","checkout":"MX$100.00","uuid":false},{"step":3,"status":500,"pair":[1,1],"local":[1,1],"dbSum":10000,"free":true,"alerts":0,"amount":"$100.00","full":"MX$100.00","checkout":"MX$100.00","uuid":false},{"step":4,"status":500,"pair":[1,1],"local":[0,1],"dbSum":10000,"free":false,"alerts":0,"amount":"$99.99","full":"MX$100.00","checkout":"MX$100.00","uuid":false}] invariant: FAIL
F02.6 reload en-mxn {"drawerReload":"$99.99","expected":"MX$100.00"} invariant: FAIL
F02.4 committed add reply lost, manual repeat en-mxn {"status":200,"db":1,"alerts":1,"onReopen":0,"retry":200,"after":2,"local":1} invariant: FAIL
F02.1/2/3/6 and HIGH-04 es-mx-usd [{"step":0,"status":200,"pair":[1,0],"local":[1,0],"dbSum":9999,"free":false,"alerts":0,"amount":"USD 99.99","full":"USD 99.99","checkout":"USD 99.99","uuid":false},{"step":1,"status":200,"pair":[1,1],"local":[1,1],"dbSum":10000,"free":true,"alerts":0,"amount":"USD 100.00","full":"USD 100.00","checkout":"USD 100.00","uuid":false},{"step":2,"status":500,"pair":[1,1],"local":[2,1],"dbSum":10000,"free":true,"alerts":0,"amount":"USD 100.01","full":"USD 100.00","checkout":"USD 100.00","uuid":false},{"step":3,"status":500,"pair":[1,1],"local":[1,1],"dbSum":10000,"free":true,"alerts":0,"amount":"USD 100.00","full":"USD 100.00","checkout":"USD 100.00","uuid":false},{"step":4,"status":500,"pair":[1,1],"local":[0,1],"dbSum":10000,"free":false,"alerts":0,"amount":"USD 99.99","full":"USD 100.00","checkout":"USD 100.00","uuid":false}] invariant: FAIL
F02.6 reload es-mx-usd {"drawerReload":"USD 99.99","expected":"USD 100.00"} invariant: FAIL
node:internal/process/promises:394
    triggerUncaughtException(err, true /* fromPromise */);
    ^

route.continue: Route is already handled!
    at /tmp/gh275-after-review.yUTuH3B0/commerce-browser-red.cjs:140:104 {
  log: [],
  name: 'Error'
}

Node.js v22.22.3
```

## Appended 2026-12-13T10:48:31.961Z

- **command**: `python3 "$W/controls.py" && node --require tsx/cjs "$W/commerce-browser-red.cjs" 2>&1`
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

## Appended 2026-12-13T10:48:31.961Z

- **command**: `cat "$W/controls.py" 2>&1`
- **exit**: 0

```text
# Reuse the saved local diagnostic scaffolding; never execute external requests.
from pathlib import Path
import os
w=Path(os.environ['W']); report=Path('reports/GH-275-REVIEW.md').read_text()
def previous(name):
    return report.split('\nBEGIN-'+name+'\n')[1].split('\nEND-'+name+'\n')[0]+'\n'
(w/'post-reservation.cjs').write_text(previous('post-reservation.cjs'))
s=previous('commerce-red.cjs');i=s.index('      const result = await checkout(cartId);');j=s.index('    const owner = id();',i)
s=s[:i]+'''      // HIGH-06 now rejects at the reservation boundary. Check the rejection and PG state.
      await assert.rejects(checkout(cartId), e=>e.code==='variant_inactive');
      const [st]=await pg`select available_stock,reserved_stock,(select count(*)::int from orders) as orders from inventory_levels where variant_id=${variantId}`;
      const remaining=(await c.getCart(cartId)).itemCount;
      problem('HIGH-06 checkout '+when,{remaining,...st},remaining===2&&st.available_stock===4&&!st.reserved_stock&&!st.orders);
    }
    {
      const {collaboratorProfiles,collaboratorAvailability,bookingConfigs}=schema;
      const booking=repo('src/modules/booking/service.ts');
      const customerId=id(),collaboratorId=id();
      await db.insert(users).values([{id:customerId,email:'booking@example.test',role:'customer'},{id:collaboratorId,email:'calendar@example.test',role:'collaborator'}]);
      await db.insert(collaboratorProfiles).values({userId:collaboratorId,displayName:'Fixture',isAcceptingBookings:true});
      for(let dayOfWeek=0;dayOfWeek<=6;dayOfWeek++)await db.insert(collaboratorAvailability).values({collaboratorId,dayOfWeek,startMinutes:540,endMinutes:1020});
      const productId=id(),variantId=await variant(1234,{productId});
      await db.update(products).set({productType:'booking'}).where(eq(products.id,productId));
      await db.insert(bookingConfigs).values({variantId,durationMinutes:30,bufferMinutes:0,assigneeMode:'any'});
      const slots=await booking.getAvailableSlotsForVariant({variantId,startDate:new Date(Date.now()+86400000),endDate:new Date(Date.now()+7*86400000),collaboratorId});
      assert.ok(slots.length>2);
      const reserve=i=>booking.reserveSlotForCheckout({variantId,customerId,scheduledStartAt:slots[i].start,scheduledEndAt:slots[i].end,collaboratorId});
      const control=await reserve(0);assert.equal(control.status,'pending');
      await db.update(productVariants).set({isActive:false}).where(eq(productVariants.id,variantId));
      const ret=await reserve(2).catch(e=>({error:e.code}));
      const [saved]=await pg`select count(*)::int as holds from bookings where variant_id=${variantId} and status='pending'`;
      problem('HIGH-06 A6 hold after retirement',{active:control.status,retired:ret.status,error:ret.error,...saved},!!ret.error&&!ret.status&&saved.holds===1);
    }
'''+s[j:];(w/'commerce-red.cjs').write_text(s)
s=previous('commerce-browser-red.cjs');s=s.replace('const { products, productVariants, inventoryLevels }','const { products, productVariants, inventoryLevels, carts, productOptions }').replace('async function insert(slug, isActive)', 'async function insert(slug, isActive, currency="USD",priceInCents=5000,option)').replace('priceInCents: 5000,\n          currency: "USD",','priceInCents,currency,').replace('return variantId;','if(option) await db.insert(productOptions).values({id:option,productId,name:"Personalize",type:"text"}); return variantId;');i=s.index('    for (const locale of ['); j=s.index('    console.log("Completed checks;',i)
s=s[:i]+'''    const key='commerce_drawer_cart_v1';
    const isPost = r=>r.method()==='POST'&&!!r.headers()['next-action'];
    const stream = p=>p.locator('div[hidden][id^="S:"]').first().waitFor({state:'detached'});
    const rowsFor = cartId=>pg`select i.id,i.quantity as q,i.selected_options as options,v.price_in_cents as price,v.currency from cart_items i join product_variants v on v.id=i.variant_id where i.cart_id=${cartId} order by i.created_at,i.id`;
    const units=rows=>rows.reduce((n,x)=>n+x.q,0);
    const asAmounts = rows=>rows.reduce((n,x)=>n+x.price*x.q,0);
    const stored=p=>p.evaluate(k=>JSON.parse(sessionStorage.getItem(k)||'[]'),key);
    const prime=(p,items)=>p.evaluate(([k,x])=>sessionStorage.setItem(k,JSON.stringify(x)),[key,items]);
    const show=p=>p.getByTestId('cart-drawer-trigger').click();
    const cart=p=>p.getByTestId('cart-drawer');
    const close=p=>cart(p).locator('[data-cart-drawer-close]').click();
    const post=async(p,button)=>{const [r]=await Promise.all([p.waitForResponse(res=>isPost(res.request())),button.click()]);await r.finished();return r.status()};
    const total = async (base,name) => base.getByText(name,{exact:true}).last().evaluate(el=>el.nextElementSibling.textContent);
    for(const locale of ['en','es-MX'])for(const currency of ['USD','MXN']){
      const slug=locale.toLowerCase()+'-'+currency.toLowerCase(),t=repo('messages/'+locale+'.json');
      const id1=await insert('base-'+slug,true,currency,9998); const option=id();
      const id2=await insert('penny-'+slug,true,currency,1,option);
      const money=n=>new Intl.NumberFormat(locale,{style:'currency',currency}).format(n/100);
      const fixture=async()=>{
        const context=await browser.newContext();context.setDefaultTimeout(9000);
        const session=id(),cartId=id();
        await db.insert(carts).values({id:cartId,guestSessionId:session,currency});
        await context.addCookies([{name:'commerce_guest_session',url:origin,value:session,httpOnly:true}]);
        await context.route(u=>u.origin!==origin,route=>route.abort());
        const page=await context.newPage();
        const visit=async(p,suffix)=>{const result=await p.goto(origin+'/'+locale+suffix);assert.equal(result.status(),200);await stream(p)};
        await visit(page,'/products/base-'+slug);const accept=page.getByTestId('cookie-accept-all');if(await accept.isVisible())await accept.click();
        const button=page.getByTestId('add-to-cart-button'),drawer=cart(page);
        return {page,context,button,drawer,rows:()=>rowsFor(cartId),visit};
      };
      const buttonIn=(container,name)=>container.getByRole('button',{name,exact:true});
      const inc=t.Cart.increaseQuantity, dec=t.Cart.decreaseQuantity, rm=t.Cart.remove;
      {
        const {page:p,context,button,drawer,rows,visit}=await fixture();
        const tab=await context.newPage();
        assert.equal(await post(p,button),200);await close(p);
        await visit(p,'/products/penny-'+slug);
        const add=async text=>{await p.getByTestId('product-custom-options').locator('input').fill(text);assert.equal(await post(p,button),200);await drawer.waitFor({state:'visible'})};
        const first=drawer.locator('li').filter({hasText:'First'});
        const observations=[];
        for (const [step,label] of ['First','Second',inc,dec,rm].entries()){
          let status=200;
          if(step<2){if(step===1)await close(p);await add(label)}else status=await post(p,buttonIn(first,label));
          const state=await rows(),items=await stored(p),dbSum=asAmounts(state);
          const pair=['First','Second'].map(s=>state.find(x=>x.options?.[option]?.text===s)?.q||0);
          const local=['First','Second'].map(s=>items.find(x=>x.selectedOptions?.[option]?.text===s)?.quantity||0);
          const free=(await drawer.innerText()).toLowerCase().includes(t.Cart.unlockedFreeShipping.toLowerCase());
          const alerts=await drawer.getByRole('alert').count();
          const amount=await total(drawer,t.Cart.subtotal);
          await visit(tab,'/cart'); const full=await total(tab.locator('main'),t.Cart.subtotal+':');
          await visit(tab,'/checkout'); const checkout=await total(tab.locator('main'),t.Checkout.orderSubtotal);
          observations.push({step,status,pair,local,dbSum,free,alerts,amount,full,checkout,uuid:items.every(x=>state.some(y=>y.id===x.id))});
        }
        observe('F02.1/2/3/6 and HIGH-04 '+slug, observations, observations.every((x,i)=>x.status===200&&x.uuid&&String(x.pair)===String(x.local)&&x.dbSum===[9999,10000,10001,10000,9999][i]&&x.free===(x.dbSum>=10000)&&[x.amount,x.full,x.checkout].every(y=>y===money(x.dbSum))));
        await p.reload();await stream(p);await show(p);const drawerReload=await total(drawer,t.Cart.subtotal);
        observe('F02.6 reload '+slug,{drawerReload,expected:money(asAmounts(await rows()))},drawerReload===money(asAmounts(await rows())));
        await p.unrouteAll({behavior:'wait'});await context.close();
      }
      // Separate the ambiguity case from malformed drawer edits. The cookie already
      // exists. Lose only the acknowledgement of the add, after SQL has committed.
      {
        const {page:p,context,button,drawer,rows}=await fixture();
        let status=0;
        const drop=async route=>{if(new URL(route.request().url()).origin!==origin)return route.abort(); if(!isPost(route.request()))return route.continue();const res=await route.fetch({maxRedirects:0});status=res.status();await route.abort('failed')};
        await p.route('**/*',drop);await Promise.all([p.waitForEvent('requestfailed',{predicate:isPost}),button.click()]);await p.unrouteAll({behavior:'wait'});
        await p.waitForFunction(()=>document.querySelector('[data-testid="add-to-cart-button"]:enabled'));
        const db=units(await rows()),alerts=await p.locator('main [role="alert"], dialog [role="alert"]').count();
        await show(p);const onReopen=(await stored(p)).length;await close(p);
        const retry=await post(p,button);await drawer.waitFor({state:'visible'});const after=units(await rows()),local=(await stored(p))[0]?.quantity||0;
        observe('F02.4 committed add reply lost, manual repeat '+slug,{status,db,alerts,onReopen,retry,after,local},db===1&&alerts>0&&onReopen===1&&after===local);
        await p.unrouteAll({behavior:'wait'});await context.close();
      }
      if(currency==='MXN')continue;
      // Hold the first response behind a barrier; do not assume Next sends actions in parallel.
      {
        const {page:p,context,button,drawer,rows}=await fixture();
        assert.equal(await post(p,button),200);await drawer.waitFor({state:'visible'});
        let release,seen,requests=0;const gate=new Promise(r=>release=r),first=new Promise(r=>seen=r);const replies=[];
        await p.route('**/*',async route=>{if(new URL(route.request().url()).origin!==origin)return route.abort(); if(!isPost(route.request()))return route.continue();const n=++requests;const res=await route.fetch();if(n===1){seen();await gate}replies.push(res.status());return route.fulfill({response:res})});
        let before;const all=[];p.on('response',res=>{if(isPost(res.request()))all.push(res.status())});
        try{await buttonIn(drawer,inc).click();await first;await buttonIn(drawer,dec).click();await buttonIn(drawer,rm).click();before=requests}finally{release()}
        for(let n=0;all.length<3&&n<100;n++)await delay(40);
        const db=units(await rows()),local=(await stored(p)).length,alerts=await drawer.getByRole('alert').count();
        observe('F02.5 rapid +/-/remove '+slug,{before,replies,db,local,alerts},all.length===3&&db===local&&(!all.some(n=>n>=400)||alerts>0));
        await p.unrouteAll({behavior:'wait'});await context.close();
      }
      // Supply the correct UUID in local storage solely to exercise accepted edits despite F02.1.
      {
        const {page:p,context,button,drawer,rows,visit}=await fixture();
        assert.equal(await post(p,button),200);await drawer.waitFor({state:'visible'});
        const saved=await stored(p);saved[0].id=(await rows())[0].id;
        const tab=await context.newPage();await visit(tab,'/cart');
        for (const other of [p,tab]){await prime(other,saved);await other.reload();await stream(other);await show(other)}
        let release,seen;const gate=new Promise(r=>release=r),first=new Promise(r=>seen=r);
        await p.route('**/*',async route=>{if(new URL(route.request().url()).origin!==origin)return route.abort(); if(!isPost(route.request()))return route.continue();const res=await route.fetch();seen(res.status());await gate;return route.fulfill({response:res})});
        const earlier=post(p,buttonIn(drawer,inc));let late,before;
        try{assert.equal(await first,200);before=units(await rows());late=await post(tab,buttonIn(cart(tab),rm))}finally{release()}
        const delayed=await earlier;await close(p);await p.reload();await stream(p);await show(p);
        const db=units(await rows()),local=(await stored(p))[0]?.quantity||0;
        observe('F02.5 primed UUID; edit reply delivered after remove in tab 2 '+slug,{before,late,delayed,db,local},db===0&&local===0);
        await p.unrouteAll({behavior:'wait'});await context.close();
      }
    }
'''+s[j:];(w/'commerce-browser-red.cjs').write_text(s)
```
