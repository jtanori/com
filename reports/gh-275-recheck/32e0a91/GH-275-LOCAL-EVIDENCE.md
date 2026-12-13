# command: git show --no-patch --format=%H%n%T%n%P HEAD && cat /tmp/gh275-currency-preflight.uNogGi4V/full/init/pre.log /tmp/gh275-currency-preflight.uNogGi4V/full/init/usd.log /tmp/gh275-currency-preflight.uNogGi4V/full/init/migration-safety.log /tmp/gh275-currency-preflight.uNogGi4V/full/init/booking.log /tmp/gh275-currency-preflight.uNogGi4V/full/init/post.log && grep -E '^--> Storefront locales:|^Running [0-9]+ tests|^ *[0-9]+ (passed|skipped|failed|flaky)' /tmp/gh275-currency-preflight.uNogGi4V/dev/profiles-main/profiles.log /tmp/gh275-currency-preflight.uNogGi4V/dev/reuse-facts/browser.log && cat /tmp/gh275-currency-preflight.uNogGi4V/owned.cjs && cat /tmp/gh275-currency-preflight.uNogGi4V/remaining.cjs && cat /tmp/gh275-currency-preflight.uNogGi4V/totals.cjs && cat /tmp/gh275-currency-preflight.uNogGi4V/headless.cjs && cat /tmp/gh275-currency-preflight.uNogGi4V/races.cjs && cat /tmp/gh275-currency-preflight.uNogGi4V/drawer.cjs
# revision: 32e0a91 (+1 dirty)
# runner: sandbox
# date: 2026-12-13T16:45:05.169Z
# exit: 0

# GH-275 — LOCAL-EVIDENCE

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git show --no-patch --format=%H%n%T%n%P HEAD`
- **date**: 2026-12-13T16:45:05.169Z
- **exit**: 0

```text
32e0a914b96e3ad46e1b00f3540a10db3b173481
d1fbfd0522079daeb0b69b48d6e7e5ec90aac669
f7ae3b0e7f0133091cee17c0abc9c71951523ae3 873d4fd125cbea1a9a09723efad260c71115bd84
```

### Command 2

- **command**: `cat /tmp/gh275-currency-preflight.uNogGi4V/full/init/pre.log /tmp/gh275-currency-preflight.uNogGi4V/full/init/usd.log /tmp/gh275-currency-preflight.uNogGi4V/full/init/migration-safety.log /tmp/gh275-currency-preflight.uNogGi4V/full/init/booking.log /tmp/gh275-currency-preflight.uNogGi4V/full/init/post.log`
- **date**: 2026-12-13T16:45:05.175Z
- **exit**: 0

```text
Local owned PostgreSQL on 55483, version 16.16 migrations 29 disposable db count 0
8026/api/v1/info 200
9002/minio/health/live 200
SMTP 1026: 220 greeting; capture only, no submission
Test port available: 3000
Test port available: 3100
Chromium 158.0.8127.0 video disabled for sandbox: true
Clean migrations: 29 new store currency: MXN configured policies: [ 'USD' ]
Using USD for isolated CI fixtures per .github/workflows/ci.yml.
[PASS] migration-journal (block): 29 journal entries match their SQL + snapshot files
[PASS] migration-phase (block): Every non-legacy migration declares expand or contract
[PASS] migration-destructive-ops (block): No unphased destructive/blocking statements
[PASS] migration-url (warn): Migration URL uses a direct endpoint (127.0.0.1/commerce)
[PASS] migration-applied (block): All 29 journaled migrations are applied
Migration safety: passed
[release:booking-0021] migration and both booking constraints verified
Local owned PostgreSQL on 55483, version 16.16 migrations 29 disposable db count 0
8026/api/v1/info 200
9002/minio/health/live 200
SMTP 1026: 220 greeting; capture only, no submission
Test port available: 3000
Test port available: 3100
Chromium 158.0.8127.0 video disabled for sandbox: true
```

### Command 3

- **command**: `grep -E '^--> Storefront locales:|^Running [0-9]+ tests|^ *[0-9]+ (passed|skipped|failed|flaky)' /tmp/gh275-currency-preflight.uNogGi4V/dev/profiles-main/profiles.log /tmp/gh275-currency-preflight.uNogGi4V/dev/reuse-facts/browser.log`
- **date**: 2026-12-13T16:45:05.181Z
- **exit**: 0

```text
/tmp/gh275-currency-preflight.uNogGi4V/dev/profiles-main/profiles.log:--> Storefront locales: en, prefix: always
/tmp/gh275-currency-preflight.uNogGi4V/dev/profiles-main/profiles.log:Running 7 tests using 1 worker
/tmp/gh275-currency-preflight.uNogGi4V/dev/profiles-main/profiles.log:  7 passed (22.0s)
/tmp/gh275-currency-preflight.uNogGi4V/dev/profiles-main/profiles.log:--> Storefront locales: en, prefix: never
/tmp/gh275-currency-preflight.uNogGi4V/dev/profiles-main/profiles.log:Running 7 tests using 1 worker
/tmp/gh275-currency-preflight.uNogGi4V/dev/profiles-main/profiles.log:  7 passed (21.6s)
/tmp/gh275-currency-preflight.uNogGi4V/dev/profiles-main/profiles.log:--> Storefront locales: es-MX, prefix: always
/tmp/gh275-currency-preflight.uNogGi4V/dev/profiles-main/profiles.log:Running 7 tests using 1 worker
/tmp/gh275-currency-preflight.uNogGi4V/dev/profiles-main/profiles.log:  7 passed (21.1s)
/tmp/gh275-currency-preflight.uNogGi4V/dev/profiles-main/profiles.log:--> Storefront locales: es-MX, prefix: never
/tmp/gh275-currency-preflight.uNogGi4V/dev/profiles-main/profiles.log:Running 7 tests using 1 worker
/tmp/gh275-currency-preflight.uNogGi4V/dev/profiles-main/profiles.log:  7 passed (20.3s)
/tmp/gh275-currency-preflight.uNogGi4V/dev/profiles-main/profiles.log:--> Storefront locales: en,es-MX, prefix: always
/tmp/gh275-currency-preflight.uNogGi4V/dev/profiles-main/profiles.log:Running 11 tests using 1 worker
/tmp/gh275-currency-preflight.uNogGi4V/dev/profiles-main/profiles.log:  11 passed (29.1s)
/tmp/gh275-currency-preflight.uNogGi4V/dev/reuse-facts/browser.log:Running 45 tests using 1 worker
/tmp/gh275-currency-preflight.uNogGi4V/dev/reuse-facts/browser.log:  45 passed (2.4m)
```

### Command 4

- **command**: `cat /tmp/gh275-currency-preflight.uNogGi4V/owned.cjs`
- **date**: 2026-12-13T16:45:05.186Z
- **exit**: 0

```text
const repo = p=>require(require('node:path').resolve(p));
const assert=require('node:assert/strict'),{randomUUID:id}=require('node:crypto');
const {createDisposableDatabase}=repo('tests/helpers/disposable-database.ts');
const {fixtureCategoryId}=repo('tests/helpers/catalog-fixtures.ts');
const schema=repo('src/infrastructure/db/schema.ts');
const {products,productVariants,inventoryLevels,users}=schema;
const {eq}=repo('node_modules/drizzle-orm/index.cjs');
async function owned(currency,main){
  const {DATABASE_URL,DATABASE_URL_UNPOOLED,NODE_ENV}=process.env;
  const dbUrl = new URL(DATABASE_URL);assert.equal(dbUrl.hostname,'127.0.0.1');assert.equal(dbUrl.port,'55483');assert.equal(dbUrl.pathname,'/commerce');assert.equal(DATABASE_URL,DATABASE_URL_UNPOOLED);assert.notEqual(NODE_ENV,'production');
  const fixture=await createDisposableDatabase(), db=fixture.connection, sql=fixture.client;
  try {
    const [r]=await sql`select current_database() as name, current_setting('data_directory') as d, inet_server_port() as port`;
    assert.match(r.name,/^iss126_test_[0-9a-f]{32}$/);assert.equal(r.d,process.env.U+'/data');assert.equal(r.port,55483);
    await fixture.migrateThrough();await fixture.configureCheckout(currency);
    const origin='https://shop.example.test';
    Object.assign(process.env,{DATABASE_URL:fixture.url,DATABASE_URL_UNPOOLED:fixture.url, STRIPE_SECRET_KEY:'',CONEKTA_PRIVATE_KEY:'',RESEND_API_KEY:'',APP_URL:origin});
    global.fetch=async()=>{throw Error('No network')};
    assert.equal(global.conn,undefined);global.conn=sql;
    assert.equal(repo('src/infrastructure/db/client.ts').sql, sql);
    const {cartService:cart}=repo('src/modules/cart/service.ts');
    const {orderService:orders}=repo('src/modules/orders/service.ts');
    const booking=repo('src/modules/booking/service.ts');
    const {createCheckoutSession}=repo('src/modules/checkout/service.ts');
    await repo('src/modules/compliance/seed.ts').seedLegalDefaults(db);
    const categoryId=await fixtureCategoryId(db);
    async function makeVariant(currency,priceInCents,isActive=true,productType='physical'){
      const productId=id(), variantId=id();
      await db.insert(products).values({ id:productId, title:'Probe', slug:productId, categoryId, productType });
      await db.insert(productVariants).values({ id:variantId,productId,currency,priceInCents,isActive,sku:id(),name:'Sample'});
      await db.insert(inventoryLevels).values({variantId,totalStock:4,reservedStock:0,availableStock:4});
      return {productId,variantId};
    }
    async function makeCart(){const guestSessionId=id(),cartId=await cart.getOrCreateGuestCart(guestSessionId);return {cartId,guestSessionId}}
    const input={locale:'en',acceptTerms:true,acceptPrivacy:true,guestEmail:'shopper@example.test',shippingAddress:{fullName:'Shopper',line1:'Calle 1',city:'Nogales',state:'Sonora',country:'MX',postalCode:'84000'}};
    console.log('Disposable',currency,'store, 4 units per SKU, no live providers.');
    await main({repo,assert,id,eq,schema,db,sql,origin,cart,orders,booking,createCheckoutSession,input,makeCart,makeVariant,currency,check});
  }finally {await fixture.close();console.log('Closed test database.')}
}
function check(key,observation,pass){console.log(pass?'PASS':'FAIL',key,JSON.stringify(observation)); if(!pass)process.exitCode=1}
function error(e){console.error('Diagnostic halted',e.name,e.code,e.cause?.code,e.name==='AssertionError'?e.message.slice(0,90):'',String(e.stack).split('\n').filter(s=>s.includes('/tmp/gh275-currency-')).slice(0,3));process.exitCode=2}
module.exports={owned,error};
```

### Command 5

- **command**: `cat /tmp/gh275-currency-preflight.uNogGi4V/remaining.cjs`
- **date**: 2026-12-13T16:45:05.191Z
- **exit**: 0

```text
const {owned,error}=require('./owned.cjs');
owned('USD',async ({repo,assert,id,eq,schema,db,sql,origin,cart,orders,booking,createCheckoutSession,input,makeCart,makeVariant,currency,check})=>{
  const {users,productVariants,collaboratorProfiles,collaboratorAvailability,bookingConfigs}=schema;
  const [customer]=await db.insert(users).values({email:'shopper@example.test',role:'customer'}).returning();
  const [specialist]=await db.insert(users).values({email:'specialist@example.test',role:'collaborator'}).returning();
  const retire=variantId=>db.update(productVariants).set({isActive:false}).where(eq(productVariants.id,variantId));
  const {variantId}=await makeVariant(currency,1000);
  const outcome=async(f)=>f.then(()=> 'accepted',e=>e.code??e.name);
  assert.notEqual(variantId.toUpperCase(),variantId);
  for(const upper of [false,true]){
    const {cartId}=await makeCart();
    await cart.addItem(cartId,{variantId,quantity:4});
    const result=await outcome(cart.addItem(cartId,{variantId:upper?variantId.toUpperCase():variantId,quantity:1}));
    const current=await cart.getCart(cartId);
    check('#285: aggregate stock',{upper,result,units:current.itemCount,lines:current.items.length,available:4},result==='InsufficientStockError'&&current.itemCount===4);
  }
  const {cartId,guestSessionId}=await makeCart();
  const add=await cart.addItem(cartId,{variantId,quantity:1});const line=add.items[0];
  await retire(variantId);
  const direct=await outcome(cart.addItem(cartId,{variantId,quantity:1}));
  check('#286: direct add after retirement',{direct},direct==='not_found');
  const increase=await outcome(cart.updateItemQuantity(cartId,line.id,2));
  const quantity=(await cart.getCart(cartId)).itemCount;
  check('#286: increase after retirement',{increase,quantity},increase!=='accepted'&&quantity===1);
  const saved=(await cart.getCart(cartId)).items.map(({id,quantity})=>({id,quantity}));
  const rejected=await outcome(orders.checkout({cartId,guestEmail:input.guestEmail,shippingAddress:input.shippingAddress,billingAddress:input.shippingAddress,idempotencyKey:id(),clearCart:false},saved));
  const [fresh]=await sql`select reserved_stock as held,(select count(*)::int from orders) as orders from inventory_levels where variant_id=${variantId}`;
  check('#286: order after retirement',{rejected,...fresh},rejected==='variant_inactive'&&fresh.held===0&&fresh.orders===0);
  const userCart=await cart.getOrCreateUserCart(customer.id);
  const merge=await outcome(cart.mergeGuestCart(guestSessionId,customer.id));
  const guestLeft=(await cart.getCart(cartId))?.itemCount??null;
  const userLeft=(await cart.getCart(userCart))?.itemCount??null;
  check('#286: merge after retirement',{merge,guestLeft,userLeft},merge!=='accepted'&&guestLeft===quantity&&userLeft===0);
  const collaboratorId=specialist.id;
  await db.insert(collaboratorProfiles).values({userId:collaboratorId,displayName:'Test',isAcceptingBookings:true});
  for(let day=0;day<7;day++) await db.insert(collaboratorAvailability).values({collaboratorId,dayOfWeek:day,startMinutes:540,endMinutes:1020});
  const {variantId:slotId}=await makeVariant(currency,1000,true,'booking');
  await db.insert(bookingConfigs).values({variantId:slotId,durationMinutes:30,bufferMinutes:0,assigneeMode:'any'});
  const startDate=new Date();startDate.setUTCDate(startDate.getUTCDate()+2);startDate.setUTCHours(9,0,0,0);
  const slots=await booking.getAvailableSlotsForVariant({variantId:slotId,startDate,endDate:new Date(+startDate+2*3600000),collaboratorId});
  assert.ok(slots.length>=2);
  const hold=slot=>booking.reserveSlotForCheckout({variantId:slotId,scheduledStartAt:slot.start,scheduledEndAt:slot.end,customerId:customer.id,collaboratorId});
  const before=await hold(slots[0]); assert.equal(before.status,'pending');
  await retire(slotId);
  const newHold=await hold(slots[1]).then(x=>x.status,e=>e.code??e.name);
  check('#286: slot hold after retirement',{active:before.status,retired:newHold},['not_found','variant_inactive','booking_conflict'].includes(newHold));
  const attach=await outcome(cart.addItemForUser(customer.id,{variantId:slotId,quantity:1},{bookingNumber:before.bookingNumber,userId:customer.id}));
  const [old]=await sql`select status, cart_item_id is not null as attached from bookings where id=${before.id}`;
  check('#286: previously active hold after retirement at service attach',{attach,...old},attach!=='accepted'&&!old.attached&&old.status==='cancelled');
  const {variantId:other}=await makeVariant(currency,5000);
  const {cartId:lastCart}=await makeCart();
  const first=await cart.addItem(lastCart,{variantId:other,quantity:1});
  const snapshot=first.items.map(({id,quantity})=>({id,quantity}));
  await cart.addItem(lastCart,{variantId:other,quantity:1});
  const stale=await outcome(orders.checkout({cartId:lastCart,guestEmail:input.guestEmail,shippingAddress:input.shippingAddress,billingAddress:input.shippingAddress,idempotencyKey:id(),clearCart:false},snapshot));
  const [state]=await sql`select reserved_stock as held,(select count(*)::int from orders) as orders from inventory_levels where variant_id=${other}`;
  check('#289: pre-order change',{stale,...state},stale==='cart_changed'&&state.orders===0&&state.held===0);
  await cart.clearCheckoutSnapshot(lastCart,snapshot);const one=(await cart.getCart(lastCart)).itemCount;
  await cart.clearCheckoutSnapshot(lastCart,snapshot);const two=(await cart.getCart(lastCart)).itemCount;
  check('#290: cleanup of 1 after increase to 2, service only',{once:one,twice:two,expectedRemaining:1},one===1&&two===1);
}).catch(error);
```

### Command 6

- **command**: `cat /tmp/gh275-currency-preflight.uNogGi4V/totals.cjs`
- **date**: 2026-12-13T16:45:05.196Z
- **exit**: 0

```text
const {owned,error}=require('./owned.cjs');
const {spawnSync} = require('node:child_process');
const [, ,provider,currency]=process.argv;
if(!currency){
 for(const [p,c] of [['stripe','USD'],['stripe','MXN'],['conekta','MXN']]){
   const call=spawnSync(process.execPath,['--conditions=react-server','--import','tsx',__filename,p,c],{stdio:'inherit'});
   if(call.status!==0)process.exitCode=call.status??2;
 }
}else owned(currency,async ({repo,assert,id,eq,schema,db,sql,origin,cart,orders,booking,createCheckoutSession,input,makeCart,makeVariant,currency,check})=>{
  const {productOptions,productOptionValues}=schema;
  Object.assign(process.env,{STRIPE_SECRET_KEY:'capture-only',CONEKTA_PRIVATE_KEY:'capture-only'});
  for (const [subtotal, tax, shipping] of [
        [9999, 1600, 500],
        [10000, 1600, 0],
        [10001, 1600, 0],
        [10004, 1601, 0],
      ]) {
        const { cartId } = await makeCart(currency);
        const { productId, variantId } = await makeVariant(currency, 4450);
        const optionId = id(),
          valueId = id();
        await db.insert(productOptions).values({ id: optionId, productId, type: "select", name: "Gift" });
        await db
          .insert(productOptionValues)
          .values({ id: valueId, optionId, value: "Wrap", priceDeltaInCents: 500 });
        await cart.addItem(cartId, { variantId, quantity: 2, selectedOptions: { [optionId]: { valueId } } });
        const extra = await makeVariant(currency, subtotal - 9900);
        const basket = await cart.addItem(cartId, { variantId: extra.variantId, quantity: 1 });
        assert.equal(basket.subtotalInCents, subtotal);
        const submit = () =>
          createCheckoutSession({ ...input, cartId, baseUrl: origin, paymentProvider: provider });
        const requests = [];
        global.fetch = async (url, init) => {
          assert.equal(init.method, "POST");
          const key = new Headers(init.headers).get("Idempotency-Key");
          let orderId;
          const lines = [];
          if (provider === "stripe") {
            assert.equal(url, "https://api.stripe.com/v1/checkout/sessions");
            const body = new URLSearchParams(init.body);
            orderId = body.get("metadata[orderId]");
            for (let i = 0; body.has(`line_items[${i}][quantity]`); i++) {
              const prefix = `line_items[${i}]`;
              lines.push({
                unit: Number(body.get(prefix + "[price_data][unit_amount]")),
                qty: Number(body.get(prefix + "[quantity]")),
                currency: body.get(prefix + "[price_data][currency]").toUpperCase(),
              });
            }
          } else {
            assert.equal(url, "https://api.conekta.io/orders");
            const body = JSON.parse(init.body);
            orderId = body.metadata.orderId;
            for (const l of body.line_items)
              lines.push({ unit: l.unit_price, qty: l.quantity, currency: body.currency });
          }
          assert.ok(
            lines.length &&
              lines.every(
                (l) => l.currency === currency && Number.isSafeInteger(l.qty) && Number.isSafeInteger(l.unit),
              ),
          );
          const sent = lines.reduce((sum, l) => sum + l.unit * l.qty, 0);
          requests.push({ key, orderId, sent, lines });
          if (requests.length === 1) throw new TypeError("lost response");
          const hosted = "https://checkout.example.test/demo";
          return Response.json(
            provider === "stripe"
              ? { id: id(), amount_total: sent, currency: currency.toLowerCase(), url: hosted }
              : { id: id(), amount: sent, currency, checkout: { url: hosted } },
          );
        };
        await assert.rejects(submit(), (e) => e.code === "payment_pending");
        assert.equal(requests.length, 1);
        const { orderId, key, sent } = requests[0];
        const [saved] =
          await sql`select subtotal_in_cents as sub, tax_in_cents as tax, shipping_in_cents as ship,
          total_in_cents as total,currency,status,idempotency_key as family from orders where id=${orderId}`;
        assert.deepEqual(
          [saved.sub, saved.tax, saved.ship, saved.total, saved.currency, saved.status],
          [subtotal, tax, shipping, subtotal + tax + shipping, currency, "pending_payment"],
        );
        assert.equal((await cart.getCart(cartId)).itemCount, 3);
        assert.equal(key, "checkout_" + orderId);
        const [custom] =
          await sql`select unit_price_in_cents as unit, quantity, options_snapshot as options from order_items where order_id=${orderId} and variant_id=${variantId}`;
        assert.deepEqual([custom.unit, custom.quantity, custom.options[0].priceDeltaInCents], [4950, 2, 500]);
        const result = await submit().catch((e) => ({ paymentStatus: e.code }));
        assert.equal(requests.length, 2);
        assert.deepEqual(requests[0], requests[1]);
        const family = await sql`select id from orders where idempotency_key like ${saved.family + "%"}`;
        assert.equal(family.length, 1);
        const [held] =
          await sql`select sum(reserved_stock)::int as count from inventory_levels where variant_id in (${variantId},${extra.variantId})`;
        assert.equal(held.count, 3);
        const paid =
          await sql`select amount_in_cents as amount,currency from payments where order_id=${orderId}`;
        const left = (await cart.getCart(cartId)).itemCount;
        const matched = result.paymentStatus === "session_created" && left===0 &&
          sent === saved.total &&
          paid.length === 1 &&
          paid[0].amount === saved.total &&
          paid[0].currency === currency;
        check(
          "R-01",
          {
            provider,
            currency,
            subtotal,
            tax,
            shipping,
            saved: saved.total,
            sentBoth: sent,
            sameKey: true,
            oneOrder: true,
            held: held.count,
            outcome: result.paymentStatus,
            paymentRows: paid.length,
            recorded: paid[0]?.amount,
            remaining: left,
          },
          matched,
        );
      }

}).catch(error);
```

### Command 7

- **command**: `cat /tmp/gh275-currency-preflight.uNogGi4V/headless.cjs`
- **date**: 2026-12-13T16:45:05.201Z
- **exit**: 0

```text
const {owned,error}=require('./owned.cjs');
const {setTimeout:pause}=require('node:timers/promises');
owned('MXN',async ({repo,assert,id,eq,schema,db,sql,origin,cart,orders,createCheckoutSession,input,makeCart,makeVariant,currency,check})=>{
 const {NextRequest}=repo('node_modules/next/server.js');
 const api=repo('src/app/api/v1/checkout/route.ts');
 Object.assign(process.env,{STRIPE_SECRET_KEY:'capture-only',CONEKTA_PRIVATE_KEY:'capture-only'});
 const submit=async (cartId,paymentProvider='stripe')=>{
  const r=await api.POST(new NextRequest(origin+'/api/v1/checkout',{method:'POST',headers:{'X-Cart-Id':cartId,'content-type':'application/json'},body:JSON.stringify({...input,paymentProvider})}),{params:Promise.resolve({})});
  const json=await r.json();return {http:r.status,code:json.error?.code??json.data.paymentStatus};
 };
 async function single(){
   const {cartId}=await makeCart();const {variantId}=await makeVariant(currency,1000);
   const current=await cart.addItem(cartId,{variantId,quantity:1});return {cartId,variantId,lineId:current.items[0].id};
 }
 async function read(variantId,cartId){
  const [s]=await sql`select il.reserved_stock held, (select count(*)::int from order_items where variant_id=il.variant_id) as lines,
  (select count(*)::int from payments p join order_items oi on p.order_id=oi.order_id where oi.variant_id=il.variant_id) as payments,
  (select count(distinct o.id)::int from orders o join order_items oi on o.id=oi.order_id where oi.variant_id=il.variant_id) as orders,
  (select max(o.status::text) from orders o join order_items oi on o.id=oi.order_id where oi.variant_id=il.variant_id) as status,
  (select coalesce(sum(ci.quantity),0)::int from cart_items ci where ci.cart_id=${cartId} and ci.variant_id=il.variant_id) as units
  from inventory_levels il where il.variant_id=${variantId}`;return s;
 }
 const hosted='https://checkout.example.test/local';
 const regular=(provider,handle)=>provider==='stripe'?{id:handle,amount_total:1660,currency:'mxn',url:hosted,status:'open'}:{id:handle,amount:1660,currency:'MXN',checkout:{url:hosted},payment_status:'pending_payment'};
 const requireEndpoint=(url,init,p)=>{assert.equal(init.method,'POST');assert.equal(String(url),p==='stripe'?'https://api.stripe.com/v1/checkout/sessions':'https://api.conekta.io/orders');assert.match(new Headers(init.headers).get('Idempotency-Key'),/^checkout_/)};
 for(const provider of ['stripe','conekta'])for(const kind of ['bad-json','missing-id','wrong-amount','wrong-currency','null']){
  const {cartId,variantId}=await single(); let n=0;
  global.fetch=async (url,init)=>{
   requireEndpoint(url,init,provider); n++;
   if(kind==='null')return Response.json(null);
   if(kind==='bad-json')return new Response('bad-json',{status:200});
   const payload=regular(provider,id());
   if(kind==='missing-id')delete payload.id;
   if(kind==='wrong-amount')payload[provider==='stripe'?'amount_total':'amount']=1550;
   if(kind==='wrong-currency')payload.currency='USD';
   return Response.json(payload);
  };
  const r=await submit(cartId,provider);assert.equal(n,1);
  const s=await read(variantId,cartId);
  check('#288: ambiguous API session',{provider,kind,...r,...s},r.http===409&&r.code==='payment_pending'&&s.units===1&&s.status==='pending_payment'&&s.orders===1&&s.held===1&&s.payments===0);
 }
 for(const provider of ['stripe','conekta']){
  const {cartId,variantId,lineId}=await single(); const extra=await makeVariant(currency,1500);let n=0;
  global.fetch=async(url,init)=>{
    requireEndpoint(url,init,provider);n++;
    await cart.addItem(cartId,{variantId,quantity:1});await cart.addItem(cartId,{variantId:extra.variantId,quantity:1});
    return Response.json(regular(provider,id()));
  };
  const r=await submit(cartId,provider);assert.equal(n,1);assert.equal(r.http,200);
  const first=await read(variantId,cartId);const later=await read(extra.variantId,cartId);
  await cart.clearCheckoutSnapshot(cartId,[{id:lineId,quantity:1}]);
  const again=await read(variantId,cartId);
  check('#290: new SKU during session survives',{provider,laterUnits:later.units,held:later.held},later.units===1&&later.held===0);
  check('#290: increment during pending session',{provider,...r,...first,repeatedCleanup:again.units},first.orders===1&&first.held===1&&first.payments===1&&first.units===1&&again.units===1);
 }
 const waitFor=async(callback,want)=>{let found=-1;const deadline=Date.now()+4500;do{found=await callback();if(found===want)return found;await pause(20)}while(Date.now()<deadline);assert.equal(found,want)};
 for(const count of [1,2]){
  const {cartId,variantId,lineId}=await single();let task,preflights=0,blocked=0,n=0; const session=id();
  global.fetch=async (url,init)=>{requireEndpoint(url,init,'stripe');n++;return Response.json(regular('stripe',session))};
  const start=async()=>{await sql.begin(async tx=>{
    await tx`set local lock_timeout='4s'`;
    await tx`lock table orders in access exclusive mode`;
    task=Promise.all(Array.from({length:count},()=>submit(cartId)));
    preflights=await waitFor(async()=>{const [r]=await tx`select count(distinct pid)::int as n from pg_locks where relation='orders'::regclass and database=(select oid from pg_database where datname=current_database()) and mode='AccessShareLock' and not granted`;return r.n},count);
    if(count===1){const updated=await cart.updateItemQuantity(cartId,lineId,2);assert.equal(updated.itemCount,2)}
  })};
  if(count===1){await start()}else{
    await sql.begin(async gate=>{
      await gate`set local lock_timeout='4s'`;
      await gate`select * from inventory_levels where variant_id=${variantId} for update`;
      await start();
      blocked=await waitFor(async()=>{const [r]=await gate`select count(distinct pid)::int as n from pg_locks where locktype='transactionid' and not granted and pid in (select pid from pg_stat_activity where datname=current_database())`;return r.n},2);
    });
  }
  const replies=await task;const s=await read(variantId,cartId);
  if(count===1){check('#289: changed after initial API read',{preflights,replies,...s,requests:n},replies[0].code==='cart_changed'&&s.orders===0&&s.held===0&&s.units===2&&n===0)}else{
   check('#289: simultaneous unchanged API submits',{preflights,blocked,replies,...s,requests:n},replies.every(r=>[200,409].includes(r.http))&&s.orders===1&&s.held===1&&s.payments===1);
  }
 }
}).catch(error);
```

### Command 8

- **command**: `cat /tmp/gh275-currency-preflight.uNogGi4V/races.cjs`
- **date**: 2026-12-13T16:45:05.207Z
- **exit**: 0

```text
const {owned,error}=require('./owned.cjs');
const {setTimeout:pause}=require('node:timers/promises');
owned('MXN',async ({repo,assert,id,eq,schema,db,sql,origin,cart,orders,createCheckoutSession,input,makeCart,makeVariant,currency,check})=>{
 const {NextRequest}=repo('node_modules/next/server.js');
 const api=repo('src/app/api/v1/checkout/route.ts');
 Object.assign(process.env,{STRIPE_SECRET_KEY:'capture-only',CONEKTA_PRIVATE_KEY:'capture-only'});
 const submit=async (cartId,paymentProvider='stripe')=>{
  const r=await api.POST(new NextRequest(origin+'/api/v1/checkout',{method:'POST',headers:{'X-Cart-Id':cartId,'content-type':'application/json'},body:JSON.stringify({...input,paymentProvider})}),{params:Promise.resolve({})});
  const json=await r.json();return {http:r.status,code:json.error?.code??json.data.paymentStatus};
 };
 async function single(){
   const {cartId}=await makeCart();const {variantId}=await makeVariant(currency,1000);
   const current=await cart.addItem(cartId,{variantId,quantity:1});return {cartId,variantId,lineId:current.items[0].id};
 }
 async function read(variantId,cartId){
  const [s]=await sql`select il.reserved_stock held, (select count(*)::int from order_items where variant_id=il.variant_id) as lines,
  (select count(*)::int from payments p join order_items oi on p.order_id=oi.order_id where oi.variant_id=il.variant_id) as payments,
  (select count(distinct o.id)::int from orders o join order_items oi on o.id=oi.order_id where oi.variant_id=il.variant_id) as orders,
  (select max(o.status::text) from orders o join order_items oi on o.id=oi.order_id where oi.variant_id=il.variant_id) as status,
  (select coalesce(sum(ci.quantity),0)::int from cart_items ci where ci.cart_id=${cartId} and ci.variant_id=il.variant_id) as units
  from inventory_levels il where il.variant_id=${variantId}`;return s;
 }
 const hosted='https://checkout.example.test/local';
 const regular=(provider,handle)=>provider==='stripe'?{id:handle,amount_total:1660,currency:'mxn',url:hosted,status:'open'}:{id:handle,amount:1660,currency:'MXN',checkout:{url:hosted},payment_status:'pending_payment'};
 const requireEndpoint=(url,init,p)=>{assert.equal(init.method,'POST');assert.equal(String(url),p==='stripe'?'https://api.stripe.com/v1/checkout/sessions':'https://api.conekta.io/orders');assert.match(new Headers(init.headers).get('Idempotency-Key'),/^checkout_/)};
 const waitFor=async(callback,want)=>{let found=-1;const deadline=Date.now()+4500;do{found=await callback();if(found===want)return found;await pause(20)}while(Date.now()<deadline);assert.equal(found,want)};
 const {stableCheckoutIdempotencyKey:family}=repo('src/modules/payments/checkout.ts');
 for(const provider of ['stripe','conekta']){
  const first=await makeVariant(currency,9999),extra=await makeVariant(currency,1);
  const {cartId}=await makeCart();
  const original=await cart.addItem(cartId,{variantId:first.variantId,quantity:1});
  const current=await cart.addItem(cartId,{variantId:extra.variantId,quantity:1});
  assert.deepEqual([original.subtotalInCents,current.subtotalInCents],[9999,10000]);
  const remove=current.items.find(line=>line.variantId===extra.variantId);
  const captured=[];
  global.fetch=async(url,init)=>{
   requireEndpoint(url,init,provider);
   const key=new Headers(init.headers).get('Idempotency-Key');
   const lines=[];
   if(provider==='stripe'){
    const form=new URLSearchParams(init.body);
    for(let n=0;form.has(`line_items[${n}][quantity]`);n++){
      assert.equal(form.get(`line_items[${n}][price_data][currency]`),'mxn');
      lines.push(+form.get(`line_items[${n}][quantity]`)*(+form.get(`line_items[${n}][price_data][unit_amount]`)));
    }
   }else{
    const order=JSON.parse(init.body);assert.equal(order.currency,'MXN');
    for(const line of order.line_items)lines.push(line.quantity*line.unit_price);
   }
   const total=lines.reduce((a,b)=>a+b,0);captured.push({key,total});
   if(captured.length===1)throw new TypeError('Lost session reply, isolated test');
   const result=regular(provider,id());result[provider==='stripe'?'amount_total':'amount']=total;
   return Response.json(result);
  };
  let task;
  await sql.begin(async gate=>{
    await gate`set local lock_timeout='4s'`;
    await gate`lock table orders in access exclusive mode`;
    task=submit(cartId,provider);
    await waitFor(async()=>{const [r]=await gate`select count(distinct pid)::int as n from pg_locks where relation='orders'::regclass and database=(select oid from pg_database where datname=current_database()) and mode='AccessShareLock' and not granted`;return r.n},1);
    const changed=await cart.removeItem(cartId,remove.id);
    assert.equal(changed.subtotalInCents,9999);
  });
  const stale=await task;
  const before=await read(first.variantId,cartId);
  check('#289: remove while API is waiting at order lookup',{provider,...stale,...before,requests:captured.length},stale.http===409&&stale.code==='cart_changed'&&before.orders===0&&before.held===0&&before.units===1&&captured.length===0);
  const lost=await submit(cartId,provider);
  const pending=await read(first.variantId,cartId);
  const retry=await submit(cartId,provider);
  const after=await read(first.variantId,cartId),cheap=await read(extra.variantId,cartId);
  const [o]=await sql`select o.id,o.idempotency_key as key,o.subtotal_in_cents sub,o.tax_in_cents tax,o.shipping_in_cents ship,o.total_in_cents total,o.currency,p.amount_in_cents as paid,p.status as phase
     from orders o join order_items oi on oi.order_id=o.id join payments p on p.order_id=o.id where oi.variant_id=${first.variantId}`;
  const sameKey=captured.length===2&&captured.every(c=>c.key==='checkout_'+o?.id&&c.total===12099);
  const correctFamily=o?.key===family(cartId,original.items)&&o?.key!==family(cartId,current.items);
  check('#289: reduced basket → lost first reply → manual retry',{
    provider,lost,pending,retry,after,requests:captured.length,sameKey,correctFamily,total:o?.total,shipping:o?.ship,paymentPhase:o?.phase,
  },sameKey&&correctFamily&&lost.http===409&&lost.code==='payment_pending'&&pending.units===1&&pending.orders===1&&pending.held===1&&pending.payments===0&&retry.http===200&&after.held===1&&after.units===0&&after.orders===1&&after.payments===1&&cheap.held===0&&cheap.orders===0&&o.sub===9999&&o.ship===500&&o.tax===1600&&o.total===12099&&o.paid===12099&&o.phase==='pending'&&o.currency==='MXN');
 }
 // Observe the origin of an API 500 without changing the transport mapping or suppressing errors.
 const failures=[];const original=orders.checkout;
 orders.checkout=async function(...args){
   try{return await original.apply(this,args)}catch(e){
     failures.push({sqlState:e.cause?.code??e.code,idempotencyCollision:(e.cause?.constraint_name??e.constraint_name)==='orders_idempotency_key_unique'});throw e;
   }
 };
 for(const count of [2]){
  const {cartId,variantId,lineId}=await single();let task,preflights=0,blocked=0,n=0; const session=id();
  global.fetch=async (url,init)=>{requireEndpoint(url,init,'stripe');n++;return Response.json(regular('stripe',session))};
  const start=async()=>{await sql.begin(async tx=>{
    await tx`set local lock_timeout='4s'`;
    await tx`lock table orders in access exclusive mode`;
    task=Promise.all(Array.from({length:count},()=>submit(cartId)));
    preflights=await waitFor(async()=>{const [r]=await tx`select count(distinct pid)::int as n from pg_locks where relation='orders'::regclass and database=(select oid from pg_database where datname=current_database()) and mode='AccessShareLock' and not granted`;return r.n},count);
    if(count===1){const updated=await cart.updateItemQuantity(cartId,lineId,2);assert.equal(updated.itemCount,2)}
  })};
  if(count===1){await start()}else{
    await sql.begin(async gate=>{
      await gate`set local lock_timeout='4s'`;
      await gate`select * from inventory_levels where variant_id=${variantId} for update`;
      await start();
      blocked=await waitFor(async()=>{const [r]=await gate`select count(distinct pid)::int as n from pg_locks where locktype='transactionid' and not granted and pid in (select pid from pg_stat_activity where datname=current_database())`;return r.n},2);
    });
  }
  const replies=await task;const s=await read(variantId,cartId);
  if(count===1){check('#289: changed after initial API read',{preflights,replies,...s,requests:n},replies[0].code==='cart_changed'&&s.orders===0&&s.held===0&&s.units===2&&n===0)}else{
   check('#289: simultaneous unchanged API submits',{preflights,blocked,replies,...s,requests:n,failures},replies.every(r=>[200,409].includes(r.http))&&s.orders===1&&s.held===1&&s.payments===1);
  }
 }
}).catch(error);
```

### Command 9

- **command**: `cat /tmp/gh275-currency-preflight.uNogGi4V/drawer.cjs`
- **date**: 2026-12-13T16:45:05.213Z
- **exit**: 0

```text
const path = require("node:path"),
  fs = require("node:fs"),
  net = require("node:net");
const { randomUUID: id } = require("node:crypto"),
  { once } = require("node:events"),
  { spawn } = require("node:child_process");
const { setTimeout: delay } = require("node:timers/promises"),
  assert = require("node:assert/strict");
const repo = (file) => require(path.resolve(file)),
  { chromium } = repo("node_modules/playwright");
const { products, productVariants, inventoryLevels, carts, productOptions } = repo("src/infrastructure/db/schema.ts");
const { createDisposableDatabase } = repo("tests/helpers/disposable-database.ts");
const { seedLegalDefaults } = repo("src/modules/compliance/seed.ts");
const { shippingForSubtotal } = repo("src/config/policy.ts");
const observe = (name, values, passes) => {
  console.log(name, JSON.stringify(values), "invariant:", passes ? "PASS" : "FAIL");
  if (!passes) process.exitCode = 1;
};
const {fixtureCategoryId} = repo('tests/helpers/catalog-fixtures.ts');
async function run(currency) {
  const local=new URL(process.env.DATABASE_URL);
  assert.equal(process.env.DATABASE_URL, process.env.DATABASE_URL_UNPOOLED);
  assert.equal(local.hostname,'127.0.0.1');assert.equal(local.port,'55483');assert.equal(local.pathname,'/commerce');
  assert.notEqual(process.env.NODE_ENV,'production');
  const capture = currency==='USD';
  const fixture = await createDisposableDatabase(),
    db = fixture.connection,
    pg = fixture.client;
  let server, browser, directory;
  try {
    const [info]=await pg`select current_database() as name, current_setting('data_directory') as d, inet_server_port() as port`;
    assert.match(info.name,/^iss126_test_[0-9a-f]{32}$/);assert.equal(info.d,process.env.U+'/data');assert.equal(info.port,55483);
    await fixture.migrateThrough();
    await fixture.configureCheckout(currency);
    const categoryId=await fixtureCategoryId(db);
    await seedLegalDefaults(db);
    async function insert(slug, isActive, currency="USD",priceInCents=5000,option) {
      const productId = id(),
        variantId = id();
      await db.insert(products).values({ id: productId, slug, categoryId, title: slug });
      await db
        .insert(productVariants)
        .values({
          id: variantId,
          productId,
          priceInCents,currency,
          name: "Fixture",
          sku: id(),
          isActive,
        });
      await db.insert(inventoryLevels).values({ variantId, availableStock: 4, totalStock: 4 });
      if(option) await db.insert(productOptions).values({id:option,productId,name:"Personalize",type:"text"}); return variantId;
    }

    fs.mkdirSync(".cache", { recursive: true });
    directory = fs.mkdtempSync(path.resolve(".cache/gh-275-commerce-"));
    fs.cpSync(".next", path.join(directory, ".next"), {
      recursive: true,
      filter: (src) => !path.relative(".next", src).split(path.sep).includes("cache"),
    });
    for (const file of [
      "node_modules",
      "src",
      "public",
      "messages",
      "next.config.ts",
      "package.json",
      "tsconfig.json",
    ])
      if (fs.existsSync(file)) fs.symlinkSync(path.resolve(file), path.join(directory, file));
    const probe = net.createServer().listen(0, "127.0.0.1");
    await once(probe, "listening");
    const port = probe.address().port;
    await new Promise((res) => probe.close(res));
    const origin = "http://localhost:" + port;
    server = spawn(
      process.execPath,
      [
        ...(capture?["--require",path.resolve("tests/helpers/capture-checkout.cjs")]:[]),
        path.resolve("node_modules/next/dist/bin/next"),
        "start",
        directory,
        "--hostname",
        "0.0.0.0",
        "--port",
        String(port),
      ],
      {
        cwd: directory,
        env: {
          ...process.env,
          DATABASE_URL: fixture.url,
          DATABASE_URL_UNPOOLED: fixture.url,
          APP_URL: origin,
          NEXT_PUBLIC_APP_URL: origin,
          NEXT_PUBLIC_STOREFRONT_LOCALES: "en,es-MX",
          NEXT_PUBLIC_LOCALE_PREFIX: "always",
          STRIPE_SECRET_KEY: capture?"local-session-only":"",
          CONEKTA_PRIVATE_KEY: "",
          RESEND_API_KEY: "",
          MAINTENANCE_MODE: "false",
        },
        stdio: ["ignore", "pipe", "pipe"],
      },
    );
    let serverErrors = "";
    server.stderr.on("data", (chunk) => {
      serverErrors = (serverErrors + String(chunk)).slice(-24000);
    });
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => reject(new Error("App deadline")), 30000);
      timer.unref();
      server.stdout.on("data", (d) => {
        if (String(d).includes("Ready")) {
          clearTimeout(timer);
          resolve();
        }
      });
      server.on("exit", () => reject(new Error("Local app exited")));
    });
    browser = await chromium.launch();
    const policy={freeThresholdInCents:10000,standardInCents:500};
    assert.deepEqual([9999,10000,10001].map(n=>shippingForSubtotal(n,policy)),[500,0,0]);
    console.log('Local production Next, Chromium',browser.version(),currency,'policy 10000/500, no live payment endpoints.');
    const key='commerce_drawer_cart_v2';
    const isPost = r=>r.method()==='POST'&&!!r.headers()['next-action'];
    const stream = p=>p.locator('div[hidden][id^="S:"]').first().waitFor({state:'detached'});
    const rowsFor = cartId=>pg`select i.id,i.quantity as q,i.selected_options as options,v.price_in_cents as price,v.currency from cart_items i join product_variants v on v.id=i.variant_id where i.cart_id=${cartId} order by i.created_at,i.id`;
    const units=rows=>rows.reduce((n,x)=>n+x.q,0);
    const asAmounts = rows=>rows.reduce((n,x)=>n+x.price*x.q,0);
    const stored=p=>p.evaluate(k=>JSON.parse(sessionStorage.getItem(k)||'[]'),key);

    const show=async p=>{if(!await cart(p).isVisible())await p.getByTestId('cart-drawer-trigger').click();await cart(p).waitFor({state:'visible'})};
    const cart=p=>p.getByTestId('cart-drawer');
    const close=p=>cart(p).locator('[data-cart-drawer-close]').click();
    const post=async(p,button)=>{const [r]=await Promise.all([p.waitForResponse(res=>isPost(res.request())),button.click()]);await r.finished();return r.status()};
    const total = async (base,name) => base.getByText(name,{exact:true}).last().evaluate(el=>el.nextElementSibling.textContent);
    for(const locale of ['en','es-MX']){
      const slug=locale.toLowerCase()+'-'+currency.toLowerCase(),t=repo('messages/'+locale+'.json');
      const id1=await insert('base-'+slug,true,currency,9998); const option=id();
      const id2=await insert('penny-'+slug,true,currency,1,option);
      const money=n=>new Intl.NumberFormat(locale,{style:'currency',currency}).format(n/100);
      const fixture=async()=>{
        const context=await browser.newContext();context.setDefaultTimeout(12000);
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
      const unlocked = async d=>(await d.innerText()).toLowerCase().includes(t.Cart.unlockedFreeShipping.toLowerCase());
      const amounts = async (tab,visit)=>{
        await visit(tab,'/cart');const full=await total(tab.locator('main'),t.Cart.subtotal+':');
        await visit(tab,'/checkout');const checkout=await total(tab.locator('main'),t.Checkout.orderSubtotal);
        const denomination = await tab.locator('main data[data-slot="money"]').getAttribute('data-currency');
        return {full,checkout,denomination};
      };
      const idle=async p=>{await p.getByTestId('cart-drawer').waitFor({state:'visible'});await p.waitForFunction(()=>document.querySelector('[data-testid="cart-drawer"] li button:enabled'))};
      {
        const {page:p,context,button,drawer,rows,visit}=await fixture();
        const tab=await context.newPage();
        assert.equal(await post(p,button),200);await idle(p);await close(p);
        await visit(p,'/products/penny-'+slug);
        const first=drawer.locator('li').filter({hasText:'First'});
        const observations=[];
        for (const [step,label] of ['First','Second',inc,dec,rm].entries()){
          let status=200;
          if(step<2){
            if(step===1)await close(p);
            await p.getByTestId('product-custom-options').locator('input').fill(label);
            status=await post(p,button);
          }else status=await post(p,buttonIn(first,label));
          await idle(p);
          const state=await rows(),items=await stored(p),dbSum=asAmounts(state);
          const pair=['First','Second'].map(s=>state.find(x=>x.options?.[option]?.text===s)?.q||0);
          const local=['First','Second'].map(s=>items.find(x=>x.selectedOptions?.[option]?.text===s)?.quantity||0);
          const free=await unlocked(drawer),amount=await total(drawer,t.Cart.subtotal);
          const {full,checkout,denomination}=await amounts(tab,visit);
          observations.push({status,pair,local,dbSum,free,aligned:denomination===currency&&[amount,full,checkout].every(y=>y===money(dbSum)),uuid:items.length===state.length&&items.every(x=>state.some(y=>y.id===x.id))});
        }
        const expected=[[1,0],[1,1],[2,1],[1,1],[0,1]];
        observe('#285/287 accepted edits '+slug, observations, observations.every((x,i)=>x.status===200&&x.uuid&&String(x.pair)===String(expected[i])&&String(x.local)===String(expected[i])&&x.dbSum===[9999,10000,10001,10000,9999][i]&&x.free===(x.dbSum>=10000)&&x.aligned));
        await p.reload();await stream(p);await show(p);
        const reloaded=await total(drawer,t.Cart.subtotal),desired=money(asAmounts(await rows()));
        observe('#285/287 normal reload '+slug,{reloaded,desired},reloaded===desired);
        await pg`update inventory_levels set total_stock=1,available_stock=1 where variant_id=${id2}`;
        let release,seen;
        const gate=new Promise(resolve=>release=resolve);
        const captured=new Promise((resolve,reject)=>{seen=resolve;setTimeout(()=>reject(Error('response did not reach barrier')),12000).unref()});
        const intercept=async route=>{
          if(new URL(route.request().url()).origin!==origin)return route.abort();
          if(!isPost(route.request()))return route.continue();
          const res=await route.fetch({maxRedirects:0});seen(res.status());await gate;await route.fulfill({response:res});
        };
        await p.route('**/*',intercept);
        let whileWaiting;
        const increase=post(p,buttonIn(drawer.locator('li').filter({hasText:'Second'}),inc));
        try{assert.equal(await captured,200);whileWaiting=await unlocked(drawer)}finally{release()}
        await increase;await idle(p);await p.unroute('**/*',intercept);
        const alerts=await drawer.getByRole('alert').count();const after=await unlocked(drawer);
        const subtotal=asAmounts(await rows());const restored=await total(drawer,t.Cart.subtotal);
        observe('#285/287 stock refusal '+slug,{whileWaiting,after,alerts,subtotal,restored},!whileWaiting&&!after&&alerts===1&&subtotal===9999&&restored===money(9999));
        await context.close();
      }
      {
        const {page:p,context,button,drawer,rows,visit}=await fixture();
        let status=0,committed=0;
        const drop=async route=>{
          if(new URL(route.request().url()).origin!==origin)return route.abort();
          if(!isPost(route.request()))return route.continue();
          const response=await route.fetch({maxRedirects:0});status=response.status();committed=units(await rows());return route.abort('failed');
        };
        await p.route('**/*',drop);
        await Promise.all([p.waitForEvent('requestfailed',{predicate:isPost}),button.click()]);
        await p.unroute('**/*',drop);
        await p.waitForFunction(()=>document.querySelector('[data-testid="add-to-cart-button"]:enabled'));
        const alerts=await p.locator('main [role="alert"], dialog [role="alert"]').count();
        await show(p);const onReopen=(await stored(p)).length;await close(p);
        const retry=await post(p,button);await idle(p);
        const state=await rows(),after=units(state),local=(await stored(p))[0]?.quantity||0;
        const free=await unlocked(drawer);const dbSum=asAmounts(state);const amount=await total(drawer,t.Cart.subtotal);
        const {full,checkout}=await amounts(await context.newPage(),visit);
        observe('#285/287 lost add + manual repeat '+slug,{status,committed,alerts,onReopen,retry,after,local,dbSum,amount,free,full,checkout},status===200&&committed===1&&alerts>0&&onReopen===1&&after===local&&free===(dbSum>=10000)&&[amount,full,checkout].every(y=>y===money(dbSum)));
        await context.close();
      }
      if(!capture)continue;
      {
        const {page:p,context,button,drawer,rows,visit}=await fixture();
        assert.equal(await post(p,button),200);await idle(p);await close(p);
        await visit(p,'/checkout');
        const form=p.locator('form').filter({has:p.locator('[name="acceptTerms"]')});
        for(const [field,value] of Object.entries({email:'demo@example.test',fullName:'Demo User',line1:'Calle 7',city:'Nogales',state:'Sonora',postalCode:'84000',country:'MX'}))await form.locator(`input[name="${field}"]`).fill(value);
        for(const field of ['acceptTerms','acceptPrivacy'])await form.locator(`input[name="${field}"]`).check();
        const hosted='https://checkout.example.test/**';
        await p.route(hosted,async route=>{
          const {pathname,search}=new URL(route.request().url());
          await route.fulfill({status:303,headers:{location:origin+pathname+search}});
        },{times:1});
        const [request]=await Promise.all([p.waitForRequest(hosted),form.getByRole('button',{name:t.Checkout.placeOrder}).click()]);
        const {pathname,search}=new URL(request.url());
        assert.equal(search,'?placed=1');assert.ok(pathname.startsWith('/'+locale+'/orders/ORD-'));
        await p.waitForURL(origin+pathname+search);await stream(p);
        await p.locator('main').getByText(pathname.split('/').at(-1),{exact:true}).waitFor();
        assert.equal(units(await rows()),0);
        await visit(p,'/products/penny-'+slug);
        await p.getByTestId('product-custom-options').locator('input').fill('Later');
        assert.equal(await post(p,button),200);await idle(p);
        const before=units(await rows());const localBefore=(await stored(p)).length;
        await close(p);
        const response=await p.goto(origin+pathname+search);
        assert.equal(response.status(),200);await stream(p);
        await p.locator('main').getByText(pathname.split('/').at(-1),{exact:true}).waitFor();
        await show(p);
        const after=units(await rows()),localAfter=(await stored(p)).length;
        const amount=await total(drawer,t.Cart.subtotal);const {full}=await amounts(await context.newPage(),visit);
        observe('#290 authorized placed revisit '+slug,{before,localBefore,after,localAfter,amount,full},before===1&&localBefore===1&&after===1&&localAfter===1&&full===amount);
        await context.close();
      }
    }
    console.log("Completed checks; nonzero means open storefront regressions.");
  } finally {
    if (browser) await browser.close();
    if (server && server.exitCode === null && server.signalCode === null) {
      const end = once(server, "exit");
      server.kill("SIGTERM");
      await Promise.race([end, delay(5000, undefined, { ref: false })]);
      if (server.exitCode === null && server.signalCode === null) {
        server.kill("SIGKILL");
        await end;
      }
    }
    await fixture.close();
    if (directory) fs.rmSync(directory, { recursive: true, force: true });
    console.log("Closed browser and local server; removed test-owned DB and cache.");
  }
}
(async()=>{for(const currency of ["USD","MXN"])await run(currency)})().catch((error) => {
  console.error(
    "Harness error",
    error.name,
    String(error.message)
      .replace(/postgres(ql)?:\/\/[^\s]+/g, "[redacted]")
      .slice(0, 214),
    String(error.stack)
      .split("\n")
      .find((line) => line.includes("drawer.cjs")),
  );
  process.exitCode = 2;
});
```
