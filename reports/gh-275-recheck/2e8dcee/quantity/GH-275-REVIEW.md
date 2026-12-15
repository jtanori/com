# command: git rev-parse HEAD HEAD^{tree} && cat "$MON/playwright.config.ts" "$MON/cart-input.spec.ts" && grep -E "^(trial [0-9]+ failed|  [0-9]+ failed|    Expected substring:)" "$EARLY" && echo "CPU=$CPU TRIALS=$TRIALS"; CONFIRMED= node_modules/.bin/playwright test -c "$MON/playwright.config.ts" cart-input.spec.ts --retries=0 2>&1 && echo "CPU=$CPU TRIALS=$TRIALS"; CONFIRMED=1 node_modules/.bin/playwright test -c "$MON/playwright.config.ts" cart-input.spec.ts --retries=0 2>&1
# revision: 2e8dcee (+1 dirty)
# runner: sandbox
# date: 2026-12-13T20:02:25.636Z
# exit: 1

# GH-275 — REVIEW

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD HEAD^{tree} && cat "$MON/playwright.config.ts" "$MON/cart-input.spec.ts"`
- **date**: 2026-12-13T20:02:25.636Z
- **exit**: 0

```text
2e8dcee7af8bd899063ae098f42abdf6e51ca504
0872384080b9031ea8e8a508297309e38a7cd3fd
import { defineConfig, devices } from "@playwright/test";
export default defineConfig({
  testDir: ".",
  workers: 1,
  retries: 0,
  timeout: 140000,
  reporter: "list",
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], video: "off", trace: "off" },
    },
  ],
});
import { randomUUID } from "node:crypto";
import type { Page } from "@playwright/test";
import { eq } from "drizzle-orm";
import {
  test,
  expect,
  type LegalApp,
} from "/home/user/com/tests/helpers/legal-app";
import { fixtureCategoryId } from "/home/user/com/tests/helpers/catalog-fixtures";
import { waitForStreamedContent } from "/home/user/com/tests/e2e/helpers/streaming";
import {
  carts,
  cartItems,
  inventoryLevels,
  products,
  productOptions,
  productVariants,
} from "/home/user/com/src/infrastructure/db/schema";
import es from "/home/user/com/messages/es-MX.json";

test.use({ appScenario: "cart-usd" });
test("quantity update when stock changes after visiting a fresh cart in es-MX", async ({
  page: tab,
  legalApp,
}) => {
  const t = es.Cart;
  const { base, penny, text } = await createStore(legalApp, "USD");
  const { cartId, rows } = await ownedCart(tab, legalApp, "USD");
  const db = legalApp.database;
  await db.insert(cartItems).values([
    { cartId, variantId: base, quantity: 1 },
    {
      cartId,
      variantId: penny,
      quantity: 1,
      selectedOptions: { [text]: { text: "Second" } },
    },
  ]);
  const before = () =>
    db
      .update(inventoryLevels)
      .set({ availableStock: 4, totalStock: 4 })
      .where(eq(inventoryLevels.variantId, base));
  const reduce = () =>
    db
      .update(inventoryLevels)
      .set({ availableStock: 1, totalStock: 1 })
      .where(eq(inventoryLevels.variantId, base));
  const updated = tab
    .locator("main [data-cart-line]")
    .filter({ hasText: "Basket base" });
  const update = updated.getByRole("button", { name: t.update, exact: true });
  const field = updated.getByRole("spinbutton");
  const read = tab
    .getByTestId("cart-drawer-trigger")
    .getByText("2", { exact: true });
  const a = tab.locator("main").getByRole("alert");
  await tab.addInitScript(() => {
    if (!location.pathname.endsWith("/cart")) return;
    const events = ((window as any).events = []);
    const log = (type: string, n: Element) => {
      const field = Array.from(
        document.querySelectorAll<HTMLInputElement>("input[name=quantity]"),
      ).find((n) =>
        n.closest("[data-cart-line]")?.textContent?.includes("Basket base"),
      );
      const s = document
        .querySelector("[data-testid=cart-drawer-trigger]")
        ?.textContent?.includes("2");
      events.push(
        [
          Math.round(performance.now()),
          type,
          n.tagName,
          field?.value,
          field?.disabled ? "disabled" : "active",
          s ? "read" : "waiting",
        ].join(":"),
      );
    };
    for (const type of [
      "input",
      "change",
      "pointerdown",
      "mousedown",
      "pointerup",
      "click",
      "submit",
      "reset",
      "invalid",
    ])
      document.addEventListener(
        type,
        (event) => {
          const el = event.target;
          if (
            el instanceof Element &&
            el.closest("form")?.querySelector("[name=quantity]")
          )
            log(event.type, el);
        },
        true,
      );
    new MutationObserver((list) => {
      for (const item of list) {
        const el = item.target;
        if (
          el instanceof HTMLInputElement &&
          el.name === "quantity" &&
          el.closest("[data-cart-line]")?.textContent?.includes("Basket base")
        )
          log(item.attributeName!, el);
      }
    }).observe(document, {
      subtree: true,
      attributeFilter: ["disabled", "value"],
    });
  });
  let start = Date.now(),
    net: string[] = [];
  tab.on("request", (req) => {
    if (req.method() !== "POST") return;
    const data = req.postData() || "";
    const item = data.includes("itemId"),
      n = data.match(/name="[^"\r\n]*quantity"\r?\n\r?\n([0-9]+)/)?.[1] || "-";
    net.push([Date.now() - start, item ? "item" : "other", n].join(":"));
  });
  tab.on("response", async (res) => {
    const req = res.request();
    if (req.method() !== "POST") return;
    const data = req.postData() || "";
    net.push(
      [
        Date.now() - start,
        data.includes("itemId") ? "item" : "other",
        res.status(),
      ].join(":"),
    );
  });
  tab.on("pageerror", (e) => console.log("page error", e.name));
  if (process.env.CPU) {
    const client = await tab.context().newCDPSession(tab);
    await client.send("Emulation.setCPUThrottlingRate", {
      rate: Number(process.env.CPU),
    });
  }
  const ready = !!process.env.CONFIRMED;
  console.log("Wait for header receipt:", ready);
  for (let i = 0; i < Number(process.env.TRIALS ?? 48); i++) {
    await before();
    if (process.env.WITH_CHECKOUT) {
      await tab.goto("/es-MX/checkout");
      await waitForStreamedContent(tab);
      await expect(tab.getByTestId("cart-subtotal")).toBeVisible();
    }
    net = [];
    start = Date.now();
    expect((await tab.goto("/es-MX/cart"))?.status()).toBe(200);
    await waitForStreamedContent(tab);
    const accept = tab.getByTestId("cookie-accept-all");
    if (await accept.isVisible()) await accept.click();
    if (ready) await expect(read).toBeVisible();
    await field.fill("2");
    if (ready) await expect(field).toHaveValue("2");
    await reduce();
    await update.click();
    let ok = false;
    try {
      await expect(a).toContainText(t.insufficientStock);
      await expect(field).toHaveValue("1");
      expect((await rows()).map((x) => x.quantity)).toEqual([1, 1]);
      expect(net.filter((a) => a.endsWith(":item:2"))).toHaveLength(1);
      ok = true;
    } finally {
      if (
        !ok ||
        i < 2 ||
        (i + 1) % 20 === 0 ||
        i + 1 === Number(process.env.TRIALS)
      )
        console.log(
          "trial",
          i + 1,
          ok ? "ok" : "failed",
          "actions",
          net.join(" "),
          "DOM",
          (await tab.evaluate(() => (window as any).events ?? [])).join(" "),
          "input",
          await field.inputValue(),
          "confirmed",
          await read.isVisible(),
        );
    }
  }
});
async function createStore({ database: db }: LegalApp, currency: string) {
  const base = randomUUID(),
    penny = randomUUID(),
    text = randomUUID();
  const categoryId = await fixtureCategoryId(db);
  for (const [id, title, priceInCents] of [
    [base, "Basket base", 9998],
    [penny, "Custom item", 1],
  ] as const) {
    await db.insert(products).values({ id, categoryId, slug: id, title });
    await db
      .insert(productVariants)
      .values({
        id,
        productId: id,
        sku: id,
        name: "Standard",
        currency,
        priceInCents,
      });
    await db
      .insert(inventoryLevels)
      .values({ variantId: id, totalStock: 4, availableStock: 4 });
  }
  await db
    .insert(productOptions)
    .values({
      id: text,
      productId: penny,
      name: "Engraving",
      type: "text",
      required: true,
    });
  return { base, penny, text };
}
async function ownedCart(page: Page, app: LegalApp, currency: string) {
  const cartId = randomUUID(),
    guestSessionId = randomUUID();
  const db = app.database;
  await db.insert(carts).values({ id: cartId, guestSessionId, currency });
  await page
    .context()
    .addCookies([
      {
        name: "commerce_guest_session",
        url: app.url,
        httpOnly: true,
        value: guestSessionId,
      },
    ]);
  const rows = () =>
    db.select().from(cartItems).where(eq(cartItems.cartId, cartId));
  return { cartId, rows };
}
```

### Command 2

- **command**: `grep -E "^(trial [0-9]+ failed|  [0-9]+ failed|    Expected substring:)" "$EARLY"`
- **date**: 2026-12-13T20:02:25.643Z
- **exit**: 0

```text
trial 24 failed actions 496:other:- 560:other:200 880:item:1 944:item:200 1091:other:- 1174:other:200 DOM 474:value:INPUT:1:active:waiting 545:disabled:INPUT:1:disabled:waiting 625:disabled:INPUT:1:active:read 812:pointerdown:BUTTON:1:active:read 812:mousedown:BUTTON:1:active:read 816:pointerup:BUTTON:1:active:read 816:click:BUTTON:1:active:read 817:submit:FORM:1:active:read 818:reset:FORM:1:active:read 843:disabled:INPUT:1:disabled:read 1510:disabled:INPUT:1:active:read input 1 confirmed true
    Expected substring: "No hay existencias suficientes para esa cantidad. Elige una cantidad menor."
  1 failed
```

### Command 3

- **command**: `echo "CPU=$CPU TRIALS=$TRIALS"; CONFIRMED= node_modules/.bin/playwright test -c "$MON/playwright.config.ts" cart-input.spec.ts --retries=0 2>&1`
- **date**: 2026-12-13T20:03:03.966Z
- **exit**: 1

```text
CPU=4 TRIALS=48

Running 1 test using 1 worker

Wait for header receipt: false
trial 1 ok actions 1023:other:- 1154:other:200 1404:item:2 1434:item:200 1475:other:- 1568:other:200 DOM 977:value:INPUT:1:active:waiting 1026:input:INPUT:2:active:waiting 1084:disabled:INPUT:2:disabled:waiting 1089:change:INPUT:2:disabled:waiting 1222:disabled:INPUT:2:active:read 1349:pointerdown:BUTTON:2:active:read 1349:mousedown:BUTTON:2:active:read 1351:pointerup:BUTTON:2:active:read 1353:click:BUTTON:2:active:read 1353:submit:FORM:2:active:read 1355:reset:FORM:2:active:read 1369:disabled:INPUT:1:disabled:read input 1 confirmed true
trial 2 ok actions 640:other:- 676:other:200 880:item:2 914:item:200 938:other:- DOM 554:value:INPUT:1:active:waiting 624:value:INPUT:1:active:waiting 633:input:INPUT:2:active:waiting 720:disabled:INPUT:2:disabled:waiting 753:disabled:INPUT:2:active:read 840:pointerdown:BUTTON:2:active:read 840:mousedown:BUTTON:2:active:read 840:change:INPUT:2:active:read 841:pointerup:BUTTON:2:active:read 841:click:BUTTON:2:active:read 841:submit:FORM:2:active:read 841:reset:FORM:2:active:read 864:disabled:INPUT:1:disabled:read input 1 confirmed true
trial 20 ok actions 751:other:- 870:other:200 1028:item:2 1055:item:200 1082:other:- 1133:other:200 DOM 740:value:INPUT:1:active:waiting 744:input:INPUT:2:active:waiting 785:disabled:INPUT:2:disabled:waiting 829:change:INPUT:2:disabled:waiting 912:disabled:INPUT:2:active:read 991:pointerdown:BUTTON:2:active:read 991:mousedown:BUTTON:2:active:read 994:pointerup:BUTTON:2:active:read 995:click:BUTTON:2:active:read 995:submit:FORM:2:active:read 997:reset:FORM:2:active:read 1017:disabled:INPUT:1:disabled:read input 1 confirmed true
trial 23 failed actions 446:other:- 499:other:200 663:item:1 682:item:200 726:other:- 813:other:200 DOM 363:value:INPUT:1:active:waiting 474:disabled:INPUT:1:disabled:waiting 527:disabled:INPUT:1:active:read 631:pointerdown:BUTTON:1:active:read 631:mousedown:BUTTON:1:active:read 633:pointerup:BUTTON:1:active:read 634:click:BUTTON:1:active:read 634:submit:FORM:1:active:read 634:reset:FORM:1:active:read 638:disabled:INPUT:1:disabled:read 905:disabled:INPUT:1:active:read input 1 confirmed true
  ✘  1 [chromium] › ../../../tmp/gh275-refusal.5pPaTFnA/monitor/cart-input.spec.ts:22:1 › quantity update when stock changes after visiting a fresh cart in es-MX (35.0s)


  1) [chromium] › ../../../tmp/gh275-refusal.5pPaTFnA/monitor/cart-input.spec.ts:22:1 › quantity update when stock changes after visiting a fresh cart in es-MX

    Error: expect(locator).toContainText(expected) failed

    Locator: locator('main').getByRole('alert')
    Expected substring: "No hay existencias suficientes para esa cantidad. Elige una cantidad menor."
    Timeout: 5000ms
    Error: element(s) not found

    Call log:
      - Expect "toContainText" locator('main').getByRole('alert') with timeout 5000ms
      - waiting for locator('main').getByRole('alert')


      167 |     let ok = false;
      168 |     try {
    > 169 |       await expect(a).toContainText(t.insufficientStock);
          |                       ^
      170 |       await expect(field).toHaveValue("1");
      171 |       expect((await rows()).map((x) => x.quantity)).toEqual([1, 1]);
      172 |       expect(net.filter((a) => a.endsWith(":item:2"))).toHaveLength(1);
        at /tmp/gh275-refusal.5pPaTFnA/monitor/cart-input.spec.ts:169:23

    Error Context: test-results/cart-input-quantity-update-01b47-iting-a-fresh-cart-in-es-MX-chromium/error-context.md

  1 failed
    [chromium] › ../../../tmp/gh275-refusal.5pPaTFnA/monitor/cart-input.spec.ts:22:1 › quantity update when stock changes after visiting a fresh cart in es-MX
```

### Command 4

- **command**: `echo "CPU=$CPU TRIALS=$TRIALS"; CONFIRMED=1 node_modules/.bin/playwright test -c "$MON/playwright.config.ts" cart-input.spec.ts --retries=0 2>&1`
- **date**: 2026-12-13T20:04:25.008Z
- **exit**: 0

```text
CPU=4 TRIALS=48

Running 1 test using 1 worker

Wait for header receipt: true
trial 1 ok actions 1468:other:- 1609:other:200 1951:item:2 2077:item:200 2107:other:- 2214:other:200 DOM 1353:value:INPUT:1:active:waiting 1509:disabled:INPUT:1:disabled:waiting 1659:disabled:INPUT:1:active:read 1764:input:INPUT:2:active:read 1916:pointerdown:BUTTON:2:active:read 1916:mousedown:BUTTON:2:active:read 1919:change:INPUT:2:active:read 1925:pointerup:BUTTON:2:active:read 1926:click:BUTTON:2:active:read 1926:submit:FORM:2:active:read 1929:reset:FORM:2:active:read 1938:disabled:INPUT:1:disabled:read input 1 confirmed true
trial 2 ok actions 992:other:- 1037:other:200 1445:item:2 1534:item:200 1534:other:- 1598:other:200 DOM 923:value:INPUT:1:active:waiting 1086:disabled:INPUT:1:disabled:waiting 1113:disabled:INPUT:1:active:read 1274:input:INPUT:2:active:read 1422:pointerdown:BUTTON:2:active:read 1422:mousedown:BUTTON:2:active:read 1422:change:INPUT:2:active:read 1423:pointerup:BUTTON:2:active:read 1423:click:BUTTON:2:active:read 1423:submit:FORM:2:active:read 1423:reset:FORM:2:active:read 1437:disabled:INPUT:1:disabled:read input 1 confirmed true
trial 20 ok actions 539:other:- 594:other:200 1203:item:2 1222:item:200 1227:other:- 1278:other:200 DOM 425:value:INPUT:1:active:waiting 601:disabled:INPUT:1:disabled:waiting 676:disabled:INPUT:1:active:read 839:input:INPUT:2:active:read 1143:pointerdown:BUTTON:2:active:read 1144:mousedown:BUTTON:2:active:read 1145:change:INPUT:2:active:read 1151:pointerup:BUTTON:2:active:read 1152:click:BUTTON:2:active:read 1153:submit:FORM:2:active:read 1154:reset:FORM:2:active:read 1189:disabled:INPUT:1:disabled:read input 1 confirmed true
trial 40 ok actions 5:other:200 1058:other:- 1103:other:200 1469:item:2 1508:item:200 1529:other:- 1572:other:200 DOM 985:value:INPUT:1:active:waiting 1059:disabled:INPUT:1:disabled:waiting 1169:disabled:INPUT:1:active:read 1301:input:INPUT:2:active:read 1446:pointerdown:BUTTON:2:active:read 1446:mousedown:BUTTON:2:active:read 1447:change:INPUT:2:active:read 1450:pointerup:BUTTON:2:active:read 1453:click:BUTTON:2:active:read 1453:submit:FORM:2:active:read 1455:reset:FORM:2:active:read 1459:disabled:INPUT:1:disabled:read input 1 confirmed true
trial 48 ok actions 1097:other:- 1157:other:200 1586:item:2 1605:item:200 1619:other:- 1699:other:200 DOM 1057:value:INPUT:1:active:waiting 1170:disabled:INPUT:1:disabled:waiting 1246:disabled:INPUT:1:active:read 1413:input:INPUT:2:active:read 1542:pointerdown:BUTTON:2:active:read 1542:mousedown:BUTTON:2:active:read 1543:change:INPUT:2:active:read 1548:pointerup:BUTTON:2:active:read 1548:click:BUTTON:2:active:read 1549:submit:FORM:2:active:read 1550:reset:FORM:2:active:read 1565:disabled:INPUT:1:disabled:read input 1 confirmed true
  ✓  1 [chromium] › ../../../tmp/gh275-refusal.5pPaTFnA/monitor/cart-input.spec.ts:22:1 › quantity update when stock changes after visiting a fresh cart in es-MX (1.3m)

  1 passed (1.3m)
```
