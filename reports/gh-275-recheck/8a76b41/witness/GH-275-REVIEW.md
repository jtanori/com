# command: git rev-parse HEAD HEAD^{tree} HEAD^1 HEAD^^2 origin/main && git hash-object "$W"/{owned,remaining,totals,headless,races,drawer}.cjs && set -e; cat "$PRECHECK"; git hash-object "$EXTRA"/{iso.py,race.cjs,playwright.config.ts,accept.spec.ts} "$OBS"/{playwright.config,copy.spec}.ts; sha256sum "$DRILL/category.cjs" && python3 "$EXTRA/iso.py" "$SOURCE_RUN/iso" 2>&1 && node --conditions=react-server --import tsx "$EXTRA/race.cjs" 2>&1 && node --conditions=react-server --import tsx "$DRILL/category.cjs" 2>&1 && node_modules/.bin/playwright test --config "$EXTRA/playwright.config.ts" --retries=0 2>&1 && node_modules/.bin/playwright test --config "$OBS/playwright.config.ts" --retries=0 2>&1 && node "$SOURCE_RUN/health.cjs" && cat "$EXTRA/iso.py" && cat "$EXTRA/race.cjs" && cat "$EXTRA/playwright.config.ts" && cat "$EXTRA/accept.spec.ts"
# revision: 8a76b41 (+1 dirty)
# runner: sandbox
# date: 2026-12-13T23:29:27.729Z
# exit: 0

# GH-275 — REVIEW

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD HEAD^{tree} HEAD^1 HEAD^^2 origin/main && git hash-object "$W"/{owned,remaining,totals,headless,races,drawer}.cjs`
- **date**: 2026-12-13T23:29:27.729Z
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

- **command**: `set -e; cat "$PRECHECK"; git hash-object "$EXTRA"/{iso.py,race.cjs,playwright.config.ts,accept.spec.ts} "$OBS"/{playwright.config,copy.spec}.ts; sha256sum "$DRILL/category.cjs"`
- **date**: 2026-12-13T23:29:27.741Z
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
ae2478a7d9acf47000b45659428227d798c1e1f6
977d4b97df165f194b361f840da04582373f449f
9ffa3b0e986c6d6cc876261824c446767395d8e6
a82fba83ac7959d84a4eb633845cebd206f49d9f
8aa5f2b052302db6c3e9f4e8e5db53aadaf7e741
70ead90bb29c7e05e706b0e9a103dd1aaddffff2
482135f209b771693aab742d30b36e1ddec5c7c64cadfd609024bf27dcdf0486  /tmp/gh275-combined.gFX7A1fi/old/category.cjs
```

### Command 3

- **command**: `python3 "$EXTRA/iso.py" "$SOURCE_RUN/iso" 2>&1`
- **date**: 2026-12-13T23:29:28.103Z
- **exit**: 0

```text
HIGH-09 pycountry-26.2.16-py3-none-any.whl 115c4baf7cceaa30f59a4694d79483c9167dbce7a9de4d3d571c5f3ea77c305a 676 pairs; 249 accepted, 427 rejected; 2028 upper/lower/mixed inputs; no differences
```

### Command 4

- **command**: `node --conditions=react-server --import tsx "$EXTRA/race.cjs" 2>&1`
- **date**: 2026-12-13T23:29:29.304Z
- **exit**: 0

```text
Disposable USD store, 4 units per SKU, no live providers.
RACE {"existing":false,"same":false,"pids":2,"results":["saved","saved"],"changes":2,"plusReset":1,"invalidAndStaleAtomic":true,"noExtraAudit":true,"captureAllowed":true,"delivery":"local_domain"}
RACE {"existing":false,"same":true,"pids":2,"results":["conflict","saved"],"changes":2,"plusReset":1,"invalidAndStaleAtomic":true,"noExtraAudit":true,"captureAllowed":true,"delivery":"local_domain"}
RACE {"existing":true,"same":false,"pids":2,"results":["saved","saved"],"changes":2,"plusReset":1,"invalidAndStaleAtomic":true,"noExtraAudit":true,"captureAllowed":true,"delivery":"local_domain"}
RACE {"existing":true,"same":true,"pids":2,"results":["conflict","saved"],"changes":1,"plusReset":1,"invalidAndStaleAtomic":true,"noExtraAudit":true,"captureAllowed":true,"delivery":"local_domain"}
Closed test database.
```

### Command 5

- **command**: `node --conditions=react-server --import tsx "$DRILL/category.cjs" 2>&1`
- **date**: 2026-12-13T23:29:30.153Z
- **exit**: 0

```text
MED-04 {
  path: '/en/catalog?category=books%2Bart',
  featured: [ 'A book' ],
  total: 1,
  firstPageRows: 1,
  named: [ 'A book' ],
  secondPageNames: [],
  ordinaryCatalogCount: 25
}
Closed the isolated catalog fixture.
```

### Command 6

- **command**: `node_modules/.bin/playwright test --config "$EXTRA/playwright.config.ts" --retries=0 2>&1`
- **date**: 2026-12-13T23:29:53.607Z
- **exit**: 0

```text

Running 5 tests using 1 worker

OBS countries {"refused":18,"before":{"original":true,"units":1,"reserved":0,"free":4,"orders":0,"payments":0,"addresses":[]},"after":{"original":false,"units":0,"reserved":1,"free":3,"orders":1,"payments":1,"addresses":[{"kind":"billing","code":"US"},{"kind":"shipping","code":"MX"}]},"session":{"status":"pending","total":12099,"currency":"USD"}}
  ✓  1 ../../../tmp/gh275-combined.gFX7A1fi/extra/accept.spec.ts:22:16 › HIGH-09: real HTTP, separately supplied addresses with opposite locale (662ms)
OBS contact {"missing":422,"statuses":[202,202,202,202,202,429,429],"saturated":[7,5],"formStatus":["en","es-MX"],"final":[7,5,1,1,1,1],"notified":7,"visitorReceipts":5}
  ✓  2 ../../../tmp/gh275-combined.gFX7A1fi/extra/accept.spec.ts:58:15 › HIGH-05 / MED-03: limiter isolation, missing consent, and #336 local mail (2.6s)
OBS gallery {"status":[201,422],"ranks":[0,1,2,3,4,5,6,7,8,9],"wrong":[404,404],"binary":200,"detach":204,"remaining":9,"removedFromStorage":true}
  ✓  3 ../../../tmp/gh275-combined.gFX7A1fi/extra/accept.spec.ts:93:15 › HIGH-07: two actual concurrent multipart requests at nine, public bytes and exact detach (540ms)
OBS media {"locale":"en","title":"Engineered for Physical & Digital Commerce.","active":222,"stock":6,"skippedBlanks":24,"initialEqualsLandscape":true,"boxes":[["home",375,301,225.75,21],["catalog",375,293,219.75,25],["detail",375,343,257.25,17],["home",1440,244,183,21],["catalog",1440,339.328125,254.484375,25],["detail",1440,689.328125,516.984375,17]]}
OBS media {"locale":"es-MX","title":"Diseñado para Comercio Físico y Digital.","active":222,"stock":6,"skippedBlanks":24,"initialEqualsLandscape":true,"boxes":[["home",375,301,225.75,21],["catalog",375,293,219.75,25],["detail",375,343,257.25,17],["home",1440,244,183,21],["catalog",1440,339.328125,254.484375,25],["detail",1440,689.328125,516.984375,17]]}
OBS inactive {"locale":"en","sku":"PRINT0","offers":false,"buy":false}
OBS inactive {"locale":"es-MX","sku":"PRINT0","offers":false,"buy":false}
  ✓  4 ../../../tmp/gh275-combined.gFX7A1fi/extra/accept.spec.ts:127:13 › MED-02/04/05/07, HIGH-08: tied variants, Unicode titles and computed boxes (6.4s)
OBS contrast {"mode":"light","tone":"inverse","state":"normal","bg":"rgb(23, 23, 23)","text":17.9278402530276,"border":3.7809149327548917,"outline":null}
OBS contrast {"mode":"light","tone":"inverse","state":"hover","bg":"rgb(23, 23, 23)","text":17.9278402530276,"border":17.9278402530276,"outline":null}
OBS contrast {"mode":"light","tone":"inverse","state":"focus","bg":"rgb(23, 23, 23)","text":17.9278402530276,"border":17.9278402530276,"outline":17.9278402530276}
OBS contrast {"mode":"light","tone":"default","state":"normal","bg":"rgb(255, 255, 255)","text":7.81388303728913,"border":4.741667181590045,"outline":null}
OBS contrast {"mode":"light","tone":"default","state":"hover","bg":"rgb(245, 245, 245)","text":7.16718116046155,"border":4.740789420549628,"outline":null}
OBS contrast {"mode":"light","tone":"default","state":"focus","bg":"rgb(255, 255, 255)","text":7.81388303728913,"border":5.168555560022562,"outline":5.168555560022562}
OBS contrast {"mode":"dark","tone":"inverse","state":"normal","bg":"rgb(245, 245, 245)","text":18.159588039824865,"border":4.34923168556426,"outline":null}
OBS contrast {"mode":"dark","tone":"inverse","state":"hover","bg":"rgb(245, 245, 245)","text":18.159588039824865,"border":18.159588039824865,"outline":null}
OBS contrast {"mode":"dark","tone":"inverse","state":"focus","bg":"rgb(245, 245, 245)","text":18.159588039824865,"border":18.159588039824865,"outline":18.159588039824865}
OBS contrast {"mode":"dark","tone":"default","state":"normal","bg":"rgb(23, 23, 23)","text":7.107152417908661,"border":3.7809149327548917,"outline":null}
OBS contrast {"mode":"dark","tone":"default","state":"hover","bg":"rgb(38, 38, 38)","text":5.999400854306462,"border":5.952404973498814,"outline":null}
OBS contrast {"mode":"dark","tone":"default","state":"focus","bg":"rgb(23, 23, 23)","text":7.107152417908661,"border":7.051479043845972,"outline":7.051479043845972}
  ✓  5 ../../../tmp/gh275-combined.gFX7A1fi/extra/accept.spec.ts:195:13 › MED-06: independent sRGB contrast readings from shipped interactive cards (1.9s)

  5 passed (22.8s)
```

### Command 7

- **command**: `node_modules/.bin/playwright test --config "$OBS/playwright.config.ts" --retries=0 2>&1`
- **date**: 2026-12-13T23:30:21.891Z
- **exit**: 0

```text

Running 5 tests using 1 worker

OBSERVED {"state":"demo","locale":"en","currency":"USD","promo":"Free standard shipping on subtotals of $100.00 or more (USD).","footer":[],"claims":[],"entries":3,"payment":{"@type":"Question","name":"How can I find out which payment methods I can use?","acceptedAnswer":{"@type":"Answer","text":"Contact us about payment options before you place an order."}},"links":["/en/contact","/en/contact"],"hours":0,"allThreeEqual":true}
OBSERVED {"state":"demo","locale":"es-MX","currency":"USD","promo":"Envío estándar gratis en compras con un subtotal de USD 100.00 o más (USD).","footer":[],"claims":[],"entries":3,"payment":{"@type":"Question","name":"¿Cómo puedo saber qué métodos de pago puedo usar?","acceptedAnswer":{"@type":"Answer","text":"Contáctanos para consultar las opciones de pago antes de hacer tu pedido."}},"links":["/es-MX/contact","/es-MX/contact"],"hours":0,"allThreeEqual":true}
  ✓  1 ../../../tmp/gh275-combined.gFX7A1fi/observe/copy.spec.ts:14:3 › observed storefront copy: demo (2.4s)
OBSERVED {"state":"unreadable","locale":"en","currency":"USD","promo":"Free standard shipping on subtotals of $100.00 or more (USD).","footer":[],"claims":[],"entries":3,"payment":{"@type":"Question","name":"How can I find out which payment methods I can use?","acceptedAnswer":{"@type":"Answer","text":"Contact us about payment options before you place an order."}},"links":["/en/contact","/en/contact"],"hours":0,"allThreeEqual":true}
OBSERVED {"state":"unreadable","locale":"es-MX","currency":"USD","promo":"Envío estándar gratis en compras con un subtotal de USD 100.00 o más (USD).","footer":[],"claims":[],"entries":3,"payment":{"@type":"Question","name":"¿Cómo puedo saber qué métodos de pago puedo usar?","acceptedAnswer":{"@type":"Answer","text":"Contáctanos para consultar las opciones de pago antes de hacer tu pedido."}},"links":["/es-MX/contact","/es-MX/contact"],"hours":0,"allThreeEqual":true}
  ✓  2 ../../../tmp/gh275-combined.gFX7A1fi/observe/copy.spec.ts:14:3 › observed storefront copy: unreadable (2.5s)
OBSERVED {"state":"live","locale":"en","currency":"USD","promo":"Free standard shipping on subtotals of $100.00 or more (USD).","footer":["Checkout provider: Stripe"],"claims":["Checkout uses Stripe."],"entries":4,"payment":{"@type":"Question","name":"How can I find out which payment methods I can use?","acceptedAnswer":{"@type":"Answer","text":"Checkout uses Stripe. Ask us about a specific payment method before ordering."}},"links":["/en/shipping","/en/refunds"],"hours":0,"allThreeEqual":true}
OBSERVED {"state":"live","locale":"es-MX","currency":"USD","promo":"Envío estándar gratis en compras con un subtotal de USD 100.00 o más (USD).","footer":["Proveedor de pago: Stripe"],"claims":["El pago se procesa a través de Stripe."],"entries":4,"payment":{"@type":"Question","name":"¿Cómo puedo saber qué métodos de pago puedo usar?","acceptedAnswer":{"@type":"Answer","text":"El pago se procesa a través de Stripe. Pregúntanos por un método específico antes de hacer tu pedido."}},"links":["/es-MX/shipping","/es-MX/refunds"],"hours":0,"allThreeEqual":true}
  ✓  3 ../../../tmp/gh275-combined.gFX7A1fi/observe/copy.spec.ts:14:3 › observed storefront copy: live (2.8s)
OBSERVED {"state":"mxn","locale":"en","currency":"MXN","promo":"Free standard shipping on subtotals of MX$134.57 or more (MXN).","footer":["Checkout provider: Conekta"],"claims":["Checkout uses Conekta."],"entries":4,"payment":{"@type":"Question","name":"How can I find out which payment methods I can use?","acceptedAnswer":{"@type":"Answer","text":"Checkout uses Conekta. Ask us about a specific payment method before ordering."}},"links":["/en/shipping","/en/refunds"],"hours":0,"allThreeEqual":true}
OBSERVED {"state":"mxn","locale":"es-MX","currency":"MXN","promo":"Envío estándar gratis en compras con un subtotal de $134.57 o más (MXN).","footer":["Proveedor de pago: Conekta"],"claims":["El pago se procesa a través de Conekta."],"entries":4,"payment":{"@type":"Question","name":"¿Cómo puedo saber qué métodos de pago puedo usar?","acceptedAnswer":{"@type":"Answer","text":"El pago se procesa a través de Conekta. Pregúntanos por un método específico antes de hacer tu pedido."}},"links":["/es-MX/shipping","/es-MX/refunds"],"hours":0,"allThreeEqual":true}
  ✓  4 ../../../tmp/gh275-combined.gFX7A1fi/observe/copy.spec.ts:14:3 › observed storefront copy: mxn (2.7s)
OBSERVED {"state":"unsupported","locale":"en","currency":"USD","promo":"Free standard shipping on subtotals of $100.00 or more (USD).","footer":[],"claims":[],"entries":4,"payment":{"@type":"Question","name":"How can I find out which payment methods I can use?","acceptedAnswer":{"@type":"Answer","text":"Contact us about payment options before you place an order."}},"links":["/en/contact","/en/shipping","/en/refunds"],"hours":0,"allThreeEqual":true}
OBSERVED {"state":"unsupported","locale":"es-MX","currency":"USD","promo":"Envío estándar gratis en compras con un subtotal de USD 100.00 o más (USD).","footer":[],"claims":[],"entries":4,"payment":{"@type":"Question","name":"¿Cómo puedo saber qué métodos de pago puedo usar?","acceptedAnswer":{"@type":"Answer","text":"Contáctanos para consultar las opciones de pago antes de hacer tu pedido."}},"links":["/es-MX/contact","/es-MX/shipping","/es-MX/refunds"],"hours":0,"allThreeEqual":true}
  ✓  5 ../../../tmp/gh275-combined.gFX7A1fi/observe/copy.spec.ts:14:3 › observed storefront copy: unsupported (2.5s)

  5 passed (27.6s)
```

### Command 8

- **command**: `node "$SOURCE_RUN/health.cjs"`
- **date**: 2026-12-13T23:30:22.497Z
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

- **command**: `cat "$EXTRA/iso.py"`
- **date**: 2026-12-13T23:30:22.504Z
- **exit**: 0

```text
# Read data only from the published wheel; do not install or import a package.
import hashlib,json,pathlib,subprocess,sys,zipfile
wheel=pathlib.Path(sys.argv[1])/'pycountry-26.2.16-py3-none-any.whl'
sha=hashlib.sha256(wheel.read_bytes()).hexdigest()
assert sha=='115c4baf7cceaa30f59a4694d79483c9167dbce7a9de4d3d571c5f3ea77c305a'
with zipfile.ZipFile(wheel) as z:
    iso=sorted(r['alpha_2'] for r in json.loads(z.read('pycountry/databases/iso3166-1.json'))['3166-1'])
assert len(set(iso))==len(iso)==249
program=r'''
const {AddressSchema}=require('./src/modules/orders/types.ts');
const assigned=[];let cases=0;
for(let a=65;a<91;a++)for(let b=65;b<91;b++){
  const code=String.fromCharCode(a,b);
  const yes=AddressSchema.shape.country.safeParse(code).success;
  if(yes)assigned.push(code);
  for(const value of [code,' '+code.toLowerCase()+'\u00a0',`\t${code[0].toLowerCase()}${code[1]} `]){
    const result=AddressSchema.shape.country.safeParse(value);
    if(result.success!==yes||(yes&&result.data!==code))throw new Error('Country mismatch');
    cases++;
  }
}
console.log(JSON.stringify({assigned,cases}));'''
result=json.loads(subprocess.check_output(['node','--import','tsx','-e',program]))
assert result['assigned']==iso and result['cases']==2028
print('HIGH-09',wheel.name,sha,'676 pairs; 249 accepted, 427 rejected; 2028 upper/lower/mixed inputs; no differences')
```

### Command 10

- **command**: `cat "$EXTRA/race.cjs"`
- **date**: 2026-12-13T23:30:22.509Z
- **exit**: 0

```text
// Additional HIGH-03 / #336 evidence. Use with the existing isolated 32e0a91 service harness.
const {owned,error}=require(require('node:path').join(process.env.W,'owned.cjs'));
owned('USD', async ({repo,assert,eq,schema,sql,db})=>{
  const {adminAuditLog,appSettings,users}=schema;
  const {CONFIGURATION_KEY:key}=repo('src/modules/settings/registry.ts');
  const {updateSettings,getSettingsForEdit}=repo('src/modules/settings/service.ts');
  const {resolveSenderIdentity:sender}=repo('src/modules/email/sender.ts');
  const {setTimeout:delay}=require('node:timers/promises');
  const from='email.fromAddress',other='llm.dailyTokenBudget';
  const address=n=>n+'@example.test';
  const saved=async()=> (await db.select().from(appSettings).where(eq(appSettings.key,key)))[0]?.value;
  const audit=async()=> (await db.select().from(adminAuditLog)).filter(a=>a.action==='settings.updated');
  const edit=async()=>{const e=await getSettingsForEdit(db);assert.ok(e);return e};
  const actors=await db.insert(users).values(['one','two'].map(n=>({email:address(n),role:'admin'}))).returning();
  const write=(i,v,changes)=>updateSettings({actor:actors[i],database:db,expected:v.expected,changes});
  for(const existing of [false,true])for(const same of [false,true]){
    await db.delete(appSettings).where(eq(appSettings.key,key));
    const initial=existing?{[from]:address('old'),[other]:2300,keep:{a:1}}:{};
    if(existing)await db.insert(appSettings).values({key,value:initial});
    const a=await edit(), b=await edit();
    const untouched=await saved(), count=(await audit()).length;
    const bad=code=>e=>e.code===code&&e.fields.includes(from);
    await assert.rejects(write(1,b,{[from]:'not-a-mailbox',[other]:1000}),bad('invalid'));
    assert.deepEqual(await saved(),untouched); assert.equal((await audit()).length,count);
    let pair,pids=0;
    try {
      await sql.begin(async tx=>{
        await tx`lock table app_settings in share mode`;
        pair=Promise.allSettled([write(0,a,{[from]:address('first')}),
          write(1,b,same?{[from]:address('second'),[other]:2900}:{[other]:2900})]);
        const end=Date.now()+6000;
        while(pids!==2&&Date.now()<end){
          const [r]=await sql`select count(distinct pid)::int as n from pg_stat_activity where datname=current_database() and wait_event_type='Lock'`;
          pids=r.n;if(pids!==2)await delay(15);
        }
        assert.equal(pids,2);
      });
    }finally{await pair}
    const outcomes=await pair;
    const results=outcomes.map(o=>o.status==='fulfilled'?'saved':o.reason.code).sort();
    assert.deepEqual(results,same?['conflict','saved']:['saved','saved']);
    const first=outcomes[0].status==='fulfilled', mail=address(first?'first':'second');
    const alsoBudget=!same||!first;
    const row={...initial,[from]:mail,...(alsoBudget?{[other]:2900}:{})};
    assert.deepEqual(await saved(),row);
    const version=await edit(), value=version.resolved.get(from);
    assert.equal(value.source,'stored');assert.equal(value.value,mail);
    assert.equal(sender({...value,transport:'mailpit'}).from,mail);
    assert.equal(sender({...value,transport:'resend'}).problem,'local_domain');
    const changes=(await audit()).length-count;
    assert.equal(changes,alsoBudget?2:1);
    await assert.rejects(write(1,a,{[from]:null,[other]:5050}),bad('conflict'));
    assert.deepEqual(await write(0,version,{[from]:mail}),[]);
    assert.deepEqual(await saved(),row);assert.equal((await audit()).length-count,changes);
    assert.equal((await write(0,version,{[from]:null})).length,1);
    delete row[from];assert.deepEqual(await saved(),row);
    const reset=await edit();assert.notEqual(reset.resolved.get(from).source,'stored');
    assert.deepEqual(await write(1,reset,{[from]:null}),[]);
    assert.equal((await audit()).length-count,changes+1);
    console.log('RACE',JSON.stringify({existing,same,pids,results,changes,plusReset:1,
      invalidAndStaleAtomic:true,noExtraAudit:true,captureAllowed:true,delivery:'local_domain'}));
  }
}).catch(error);
```

### Command 11

- **command**: `cat "$EXTRA/playwright.config.ts"`
- **date**: 2026-12-13T23:30:22.515Z
- **exit**: 0

```text
import {defineConfig} from '@playwright/test';
export default defineConfig({testDir:__dirname,testMatch:'accept.spec.ts',timeout:60000,
  workers:1,retries:0,reporter:'list',outputDir:__dirname+'/results',
  use:{browserName:'chromium',video:'off',trace:'off'}});
```

### Command 12

- **command**: `cat "$EXTRA/accept.spec.ts"`
- **date**: 2026-12-13T23:30:22.521Z
- **exit**: 0

```text
// Extra acceptance observations. Production builds only, each scenario owns its DB.
import path from 'node:path';
import {randomUUID as id,randomBytes} from 'node:crypto';
import {eq,like} from 'drizzle-orm';
import {createElement as h} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
const repo=(f:string)=>require(path.resolve(f));
const {expect,test:base}=repo('tests/helpers/legal-app.ts');
const {waitForStreamedContent:ready}=repo('tests/e2e/helpers/streaming.ts');
const {fixtureCategoryId}=repo('tests/helpers/catalog-fixtures.ts');
const {setContactVisitor}=repo('tests/e2e/helpers/contact-visitor.ts');
const {contactMessages,rateLimitBuckets,users,sessions,products,productImages,productVariants,
  categories,inventoryLevels,carts,cartItems,orderAddresses,orders,payments}=repo('src/infrastructure/db/schema.ts');
const address=()=>id()+'@example.test';
const log=(name:string,data:unknown)=>console.log('OBS '+name+' '+JSON.stringify(data));
const app=(appScenario:string)=>base.extend({appScenario});
const locales=['en','es-MX'];
const visit=async(page:any,path:string)=>{
  expect((await page.goto(path)).status()).toBe(200);await ready(page);
};

app('checkout')('HIGH-09: real HTTP, separately supplied addresses with opposite locale',async({page,legalApp})=>{
  const db=legalApp.database, sku=id(), variantId=id(), secret=id();
  const [product]=await db.insert(products).values({categoryId:await fixtureCategoryId(db),slug:sku,title:'Boundaries'}).returning();
  await db.insert(productVariants).values({id:variantId,name:'One',productId:product.id,currency:'USD',sku,priceInCents:9999});
  await db.insert(inventoryLevels).values({variantId,totalStock:4,availableStock:4});
  const add=await page.request.post('/api/v1/cart',{data:{variantId:variantId.toUpperCase(),quantity:1,unitPriceInCents:1,currency:'MXN'}});
  expect(add.status()).toBe(200);
  const actual=(await add.json()).data;
  expect(actual).toMatchObject({currency:'USD',subtotalInCents:9999,items:[{variantId,quantity:1,unitPriceInCents:9999}]});
  const [cart]=await db.select().from(carts);
  expect(JSON.stringify(actual).includes(cart.guestSessionId)).toBe(false);
  const shippingAddress={fullName:'Tester',line1:'7 '+secret,city:'Nogales',state:'Sonora',postalCode:'84000',country:' mx '};
  const input={locale:'es-MX',guestEmail:address(),acceptTerms:true,acceptPrivacy:true,shippingAddress,
    billingAddress:{...shippingAddress,country:'uS'},taxInCents:0,shippingInCents:0};
  const send=async data=>page.request.post('/api/v1/checkout',{data,headers:{'x-cart-id':cart.id.toUpperCase()},maxRedirects:0});
  const snapshot=async()=>{
    const [item]=await db.select().from(cartItems); const [stock]=await db.select().from(inventoryLevels);
    return {original:item?.id===actual.items[0].id,units:item?.quantity??0,reserved:stock.reservedStock,free:stock.availableStock,
      orders:(await db.select().from(orders)).length,payments:(await db.select().from(payments)).length,
      addresses:(await db.select({kind:orderAddresses.type,code:orderAddresses.country}).from(orderAddresses).orderBy(orderAddresses.type))};
  };
  const before=await snapshot();let refused=0;
  expect(before).toEqual({original:true,units:1,reserved:0,free:4,orders:0,payments:0,addresses:[]});
  for(const key of ['billingAddress','shippingAddress'])for(const country of [undefined,'','\u00a0 ','M','MEX','12','ZZ','ß','ＭＸ']){
    const r=await send({...input,[key]:{...input[key],country}});expect(r.status()).toBe(400);
    expect((await r.json()).error.code).toBe('validation_error');expect((await r.text()).includes(secret)).toBe(false);
    expect(await snapshot()).toEqual(before);refused++;
  }
  const r=await send(input);expect(r.status()).toBe(200);
  const after=await snapshot();expect(after).toEqual({original:false,units:0,reserved:1,free:3,orders:1,payments:1,
    addresses:[{kind:'billing',code:'US'},{kind:'shipping',code:'MX'}]});
  const [session]=await db.select({status:payments.status,total:payments.amountInCents,currency:payments.currency}).from(payments);
  expect(session).toEqual({status:'pending',total:12099,currency:'USD'});
  expect(legalApp.serverLogged(secret)).toBe(false);log('countries',{refused,before,after,session});
});

app('consent')('HIGH-05 / MED-03: limiter isolation, missing consent, and #336 local mail',async({page,legalApp})=>{
  const db=legalApp.database;
  const counts=async()=>(await db.select({n:rateLimitBuckets.count}).from(rateLimitBuckets)
    .where(like(rateLimitBuckets.key,'contact:%'))).map(r=>r.n).sort((a,b)=>b-a);
  const rows=()=>db.select({sent:contactMessages.notificationStatus,ack:contactMessages.acknowledgmentStatus}).from(contactMessages);
  const visitor=address(), data={email:visitor,subject:'Stock',name:'Visitor',message:'Checking the local fixture'};
  const submit=(body:any)=>page.request.post('/api/v1/contact',{data:body,headers:{'x-forwarded-for':'2001:db8::73'}});
  const refusal=await submit(data);expect(refusal.status()).toBe(422);expect(await counts()).toEqual([]);expect(await rows()).toEqual([]);
  const window=600000, left=window-Date.now()%window;
  if(left<15000)await new Promise(r=>setTimeout(r,left+100)); // keep a fresh fixed window
  const statuses=[];for(let i=0;i<7;i++)statuses.push((await submit({...data,consent:true})).status());
  const saturated=await counts();expect(statuses).toEqual([202,202,202,202,202,429,429]);expect(saturated).toEqual([7,5]);
  const formStatus=[];
  for(const locale of locales){
    const words=repo('messages/'+locale+'.json').Pages;
    await visit(page,'/'+locale+'/contact');
    const cookies=page.getByTestId('cookie-accept-all');if(await cookies.isVisible())await cookies.click();
    const box=page.getByTestId('contact-consent'), form=page.locator('form').filter({has:box});
    await expect(box).not.toBeChecked();await expect(box).toHaveAccessibleName(words.contactConsentLabel);
    const link=form.getByRole('link',{name:words.contactConsentLink});
    expect(await link.evaluate(a=>a.closest('label')===null)).toBe(true);
    await form.locator('[name=name]').fill('Visitor');await form.locator('[name=message]').fill(data.message);
    await form.locator('[name=subject]').fill(data.subject);await setContactVisitor(page);
    await box.check();await form.locator('[type=submit]').click();
    await expect(page.getByTestId('contact-success')).toBeVisible({timeout:10000});formStatus.push(locale);
  }
  const persisted=await rows();expect(persisted).toEqual(Array(7).fill({sent:'notified',ack:'sent'}));
  const final=await counts();expect(final).toEqual([7,5,1,1,1,1]);
  const got=await fetch('http://127.0.0.1:8026/api/v1/messages?limit=30',{redirect:'error'});
  expect(got.status).toBe(200);const mail=(await got.json()).messages.filter(m=>m.To?.some(t=>t.Address===visitor));
  expect(mail.length).toBe(5);
  expect(mail.every(m=>m.From?.Address==='support'+'@commerce.test' && m.Subject.startsWith('We received your message'))).toBe(true);
  log('contact',{missing:refusal.status(),statuses,saturated,formStatus,final,notified:persisted.length,visitorReceipts:mail.length});
});

app('gallery')('HIGH-07: two actual concurrent multipart requests at nine, public bytes and exact detach',async({page,legalApp})=>{
  const db=legalApp.database, pid='abc'+id().slice(3), token=randomBytes(32).toString('hex');
  const {storageService}=repo('src/modules/storage/service.ts');
  const {signSessionToken}=repo('src/modules/auth/session-token.ts');
  const [admin]=await db.insert(users).values({email:address(),role:'admin'}).returning();
  await db.insert(sessions).values({userId:admin.id,token,expiresAt:new Date(Date.now()+600000)});
  const headers={authorization:'Bearer '+signSessionToken(token)};
  const other=id(), categoryId=await fixtureCategoryId(db);
  await db.insert(products).values([pid,other].map((p)=>({id:p,slug:p,categoryId,title:'Print'})));
  await db.insert(productImages).values(Array.from({length:9},(_,i)=>({productId:pid,sortOrder:i,url:'https://images.example.test/'+i+'.png'})));
  const png=Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAADElEQVR4nGNovxwGAAOVAbFTfVhbAAAAAElFTkSuQmCC','base64');
  const path=(product:string)=>'/api/v1/admin/products/'+product+'/images';
  const upload=product=>page.request.post(path(product),{headers,multipart:{file:{name:'Page.PNG',mimeType:'image/png',buffer:png}}});
  const rows=()=>db.select().from(productImages).where(eq(productImages.productId,pid)).orderBy(productImages.sortOrder);
  const privateKeys=async()=> (await rows()).map(i=>i.url).filter(k=>k.toLowerCase().startsWith('products/'+pid+'/'));
  try{
    const pair=await Promise.all([upload(pid.toUpperCase()),upload('AbC'+pid.slice(3))]);
    const status=pair.map(r=>r.status()).sort();expect(status).toEqual([201,422]);
    const {data}=await pair.find(r=>r.status()===201).json();
    expect((await pair.find(r=>r.status()===422).json()).error.code).toBe('image_limit_reached');
    const gallery=await rows(),ranks=gallery.map(i=>i.sortOrder);expect(ranks).toEqual([0,1,2,3,4,5,6,7,8,9]);
    const key=gallery[9].url;expect(key.startsWith('products/'+pid+'/')).toBe(true);
    expect(data.url==='/api/v1/products/'+pid+'/images/'+data.id).toBe(true);
    const publicGet=p=>page.request.get('/api/v1/products/'+p+'/images/'+data.id.toUpperCase(),{maxRedirects:0});
    const remove=p=>page.request.delete(path(p)+'/'+data.id.toUpperCase(),{headers});
    const wrong=[(await publicGet(other)).status(),(await remove(other)).status()];
    expect(wrong).toEqual([404,404]);expect(JSON.stringify(await rows())===JSON.stringify(gallery)).toBe(true);
    const ok=await publicGet(pid.toUpperCase());expect(ok.status()).toBe(200);expect(png.equals(await ok.body())).toBe(true);
    const gone=await remove(pid);expect(gone.status()).toBe(204);
    expect(await storageService.getObjectInfo(key)).toBeNull();expect((await rows()).length).toBe(9);
    log('gallery',{status,ranks,wrong,binary:ok.status(),detach:gone.status(),remaining:9,removedFromStorage:true});
  }finally{for(const k of await privateKeys())await storageService.deleteFile(k);}
});

app('media')('MED-02/04/05/07, HIGH-08: tied variants, Unicode titles and computed boxes',async({page,legalApp})=>{
  const db=legalApp.database,title='Café y papel',slug='papel',tied=new Date('2023-01-01');
  const [cat]=await db.insert(categories).values({slug:'art+books&cards',name:'Papel'}).returning();
  const [print]=await db.insert(products).values({categoryId:cat.id,title,slug,createdAt:tied}).returning();
  await db.insert(products).values(Array.from({length:24},(_,n)=>({categoryId:cat.id,title:'\t\u00a0\ufeff\n',slug:'blank-'+n})));
  const keys=[id(),id(),id()].sort();
  // Explicit reverse insertion order. Within the two active rows UUID must break the timestamp tie.
  await db.insert(productVariants).values([2,1,0].map(n=>({id:keys[n],productId:print.id,sku:'PRINT'+n,name:'Edition '+n,
    isActive:n!==0,currency:'USD',priceInCents:111*(n+1),compareAtPriceInCents:400,createdAt:tied})));
  await db.insert(inventoryLevels).values([1,6,2].map((stock,n)=>({variantId:keys[n],totalStock:stock,availableStock:stock})));
  for(const locale of locales){
    const {Home,Catalog}=repo('messages/'+locale+'.json');
    const home='/'+locale,detail=home+'/products/'+slug;
    const money=n=>new Intl.NumberFormat(locale,{style:'currency',currency:'USD'}).format(n/100);
    const label=Catalog.inStock.replace('{count}','6');
    const boxes=[];
    for(const width of [375,1440]){
      await page.setViewportSize({width,height:927});
      for(const surface of ['home','catalog','detail']){
        if(surface==='home'){
          await visit(page,home);await expect(page).toHaveTitle(Home.heroTitle);
          const banner=page.getByTestId('cookie-accept-all');if(await banner.isVisible())await banner.click();
          await expect(page.locator('main a[href*="/products/blank-"]')).toHaveCount(0);
        }else if(surface==='catalog'){
          const link=page.locator('footer a[href*="?category="]');
          await expect(link).toHaveCount(1);await link.click();await page.waitForURL(url=>url.pathname===home+'/catalog');await ready(page);
          expect(new URL(page.url()).searchParams.get('category')).toBe(cat.slug);
          await expect(page.locator('main a[href*="/products/blank-"]')).toHaveCount(0);
        }else{
          await page.locator(`main a[href="${detail}"]`).click();await page.waitForURL(detail);await ready(page);
          await expect(page.locator('[data-surface="pdp-buy-box"] input[name="variantId"]')).toHaveValue(keys[1]);
          await expect(page.getByTestId('add-to-cart-button')).toBeEnabled();
          await expect(page.locator('#pdp-quantity')).toHaveAttribute('max','6');
        }
        const container=surface==='detail'?page.getByRole('region',{name:Catalog.mediaGalleryLabel}):page.locator(`main a[href="${detail}"]`);
        const frame=container.locator('.aspect-product');await expect(frame).toBeVisible();
        const price=surface==='detail'?page.locator('[data-surface="pdp-buy-box"]'):container;
        await expect(price).toContainText(money(222));await expect(price).not.toContainText(money(111));
        const outer=surface==='detail'?frame:container;
        const badge=outer.getByText(label,{exact:true});await expect(badge).toBeVisible();
        const geometry=async()=>{
          const b=await frame.boundingBox(),o=await outer.boundingBox(),k=await badge.boundingBox();
          const clearance=Math.min(k.x-o.x,k.y-o.y,o.x+o.width-k.x-k.width,o.y+o.height-k.y-k.height);
          expect(clearance).toBeGreaterThanOrEqual(0);expect(Math.abs(b.width*0.75-b.height)).toBeLessThan(1);
          return [b.width,b.height,clearance];
        };
        const first=await geometry();
        const fit=await frame.evaluate(async f=>{
          const img=new Image();img.alt='fixture';
          img.src='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="920" height="210"><rect width="920" height="210" fill="navy"/></svg>');
          await img.decode();[...f.childNodes].find(n=>n.nodeType===3&&n.textContent.trim()).replaceWith(img);
          return img.clientHeight===f.clientHeight&&img.clientWidth===f.clientWidth&&getComputedStyle(img).objectFit==='cover';
        });
        expect(fit).toBe(true);expect(await geometry()).toEqual(first);boxes.push([surface,width,...first]);
      }
    }
    log('media',{locale,title:Home.heroTitle,active:222,stock:6,skippedBlanks:24,initialEqualsLandscape:true,boxes});
  }
  await db.update(productVariants).set({isActive:false}).where(eq(productVariants.productId,print.id));
  for(const locale of locales){
    await visit(page,'/'+locale+'/products/'+slug);
    await expect(page.getByTestId('add-to-cart-button')).toBeDisabled();
    const node=JSON.parse(await page.locator('#pdp-product-json-ld').textContent())['@graph'].find(n=>n['@type']==='Product');
    expect(node.sku).toBe('PRINT0');expect(node.offers).toBeUndefined();
    log('inactive',{locale,sku:node.sku,offers:false,buy:false});
  }
});

app('media')('MED-06: independent sRGB contrast readings from shipped interactive cards',async({page,baseURL})=>{
  const {Card,CardContent,CardTitle,CardDescription}=repo('src/components/ui/card.tsx');
  const tones=['inverse','default'];
  const markup=renderToStaticMarkup(h('div',{id:'reading',tabIndex:-1},...tones.map(tone=>
    h(Card,{interactive:true,tone,key:tone},h(CardTitle,null,'Heading'),h(CardDescription,null,'Details'),
      h(CardContent,null,'Body ',h('a',{href:'#reading'},'Link'))))));
  function luminance(rgb:string){
    expect(rgb).toMatch(/^rgb\(\d+, \d+, \d+\)$/);
    const linear=rgb.match(/\d+/g).map(n=>+n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);
    return .2126*linear[0]+.7152*linear[1]+.0722*linear[2];
  }
  for(const mode of ['light','dark']){
    await page.context().addCookies([{name:'commerce_theme',value:'minimal-mono',url:baseURL},{name:'commerce_theme_mode',value:mode,url:baseURL}]);
    await visit(page,'/en/login');await expect(page.locator('html')).toHaveAttribute('data-mode',mode);
    await page.evaluate(html=>document.body.insertAdjacentHTML('afterbegin',html),markup);
    await page.locator('#reading').focus();await page.mouse.move(1,680);
    for(const tone of tones){
      const card=page.locator(`#reading [data-tone="${tone}"]`);
      for(const state of ['normal','hover','focus']){
        if(state==='hover')await card.hover();
        if(state==='focus'){await page.mouse.move(1,680);await page.keyboard.press('Tab');}
        const c=await card.evaluate(async el=>{
          await Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished));
          const bg=getComputedStyle(el),link=el.querySelector('a'),s=getComputedStyle(link);
          return {bg:bg.backgroundColor,border:bg.borderTopColor,ring:s.outlineColor,width:parseFloat(s.outlineWidth),
            text:[...el.querySelectorAll('[data-slot="card-title"],[data-slot="card-description"],[data-slot="card-content"],a')].map(n=>getComputedStyle(n).color),
            hover:el.matches(':hover'),focus:link.matches(':focus-visible')};
        });
        expect(c.hover).toBe(state==='hover');expect(c.focus).toBe(state==='focus');expect(c.text).toHaveLength(4);
        const base=luminance(c.bg),ratio=rgb=>{const v=luminance(rgb);return (Math.max(base,v)+.05)/(Math.min(base,v)+.05)};
        const text=Math.min(...c.text.map(ratio)),border=ratio(c.border),outline=c.focus?ratio(c.ring):null;
        log('contrast',{mode,tone,state,bg:c.bg,text,border,outline});
        expect(text).toBeGreaterThanOrEqual(4.5);expect(border).toBeGreaterThanOrEqual(3);
        if(c.focus){expect(c.width).toBeGreaterThan(0);expect(outline).toBeGreaterThanOrEqual(3);}
      }
    }
  }
});
```
