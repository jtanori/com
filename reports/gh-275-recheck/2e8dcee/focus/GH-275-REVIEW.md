# command: git rev-parse HEAD HEAD^{tree} && git write-tree && git hash-object tests/e2e/{helpers/cart-sync,storefront.spec}.ts src/components/cart/CartDrawer.tsx && git diff HEAD -- tests/e2e/helpers/cart-sync.ts tests/e2e/storefront.spec.ts && node_modules/.bin/playwright test tests/e2e/storefront.spec.ts --retries=0 -g "closing the drawer during a recheck" 2>&1
# revision: 2e8dcee (+3 dirty)
# runner: sandbox
# date: 2026-12-13T20:19:14.067Z
# exit: 1

# GH-275 — REVIEW

Capture the least flattering result: failures, skips and infrastructure
errors stay in.

### Command 1

- **command**: `git rev-parse HEAD HEAD^{tree} && git write-tree && git hash-object tests/e2e/{helpers/cart-sync,storefront.spec}.ts src/components/cart/CartDrawer.tsx && git diff HEAD -- tests/e2e/helpers/cart-sync.ts tests/e2e/storefront.spec.ts`
- **date**: 2026-12-13T20:19:14.067Z
- **exit**: 0

```text
2e8dcee7af8bd899063ae098f42abdf6e51ca504
0872384080b9031ea8e8a508297309e38a7cd3fd
a0af420ace5d1503117eae745b1573351ebfda4e
07804b0d9f75656bac7372a730677e27db117d92
9f099ad76120824e180977f28f3e81ce108a92ef
8c1b03f5fbd8c0aa0a19f70a8691daf2b6965ada
diff --git a/tests/e2e/helpers/cart-sync.ts b/tests/e2e/helpers/cart-sync.ts
index d126cb2..07804b0 100644
--- a/tests/e2e/helpers/cart-sync.ts
+++ b/tests/e2e/helpers/cart-sync.ts
@@ -30,6 +30,13 @@ const open = async (page: Page) => {
   await expect(drawer(page)).not.toHaveAttribute("aria-busy", "true");
 };

+// The server-rendered input can appear before the session read temporarily
+// disables it. Wait for the provider's saved count before entering a quantity.
+const expectCartCount = (page: Page, count: number) =>
+  expect(
+    page.getByTestId("cart-drawer-trigger").getByText(String(count), { exact: true }),
+  ).toBeVisible();
+
 // Hold only a mutation reply, not the action performing the reconciliation.
 // At this barrier we can assert on durable DB rows independently of React.
 async function intercept(
@@ -263,15 +270,27 @@ export function cartSyncChecks(currency: "USD" | "MXN") {
         await compare(0, 1);
         // Quantity validated by the server; lose the race after a full-page render.
         await visit(tab, "cart");
+        await expectCartCount(tab, 2);
         const base = tab.locator("main [data-cart-line]").filter({ hasText: "Basket base" });
-        await base.getByRole("spinbutton").fill("2");
+        const quantity = base.getByRole("spinbutton");
+        await quantity.fill("2");
+        await expect(quantity).toHaveValue("2");
         await db
           .update(inventoryLevels)
           .set({ availableStock: 1, totalStock: 1 })
           .where(eq(inventoryLevels.variantId, shop.base));
-        await control(base, t.update).click();
+        const pageRefusal = await intercept(tab, "itemId", "hold");
+        try {
+          await control(base, t.update).click();
+          expect(await pageRefusal.status).toBe(200);
+          await expect(quantity).toBeDisabled();
+          await expect(tab.getByTestId("cart-subtotal")).toHaveText(money(9999));
+          await expect(tab.getByTestId("cart-shipping")).toHaveText(money(500));
+        } finally {
+          pageRefusal.release();
+        }
         await expect(tab.locator("main").getByRole("alert")).toContainText(t.insufficientStock);
-        await expect(base.getByRole("spinbutton")).toHaveValue("1");
+        await expect(quantity).toHaveValue("1");
         await compare(0, 1);
       });

@@ -341,7 +360,9 @@ export function cartSyncChecks(currency: "USD" | "MXN") {
         await expect(checkout.getByTestId("cart-subtotal")).toHaveText(money(9998));
         const email = checkout.locator("main input[name=email]");
         await email.fill("buyer@merchant.test");
+        await expectCartCount(page, 1);
         await page.getByRole("spinbutton").fill("2");
+        await expect(page.getByRole("spinbutton")).toHaveValue("2");
         const lost = await intercept(page, "itemId", "drop");
         await control(page.locator("main"), t.update).click();
         expect(await lost.status).toBe(200);
diff --git a/tests/e2e/storefront.spec.ts b/tests/e2e/storefront.spec.ts
index 53e1bbb..9f099ad 100644
--- a/tests/e2e/storefront.spec.ts
+++ b/tests/e2e/storefront.spec.ts
@@ -3,6 +3,7 @@ import en from "../../messages/en.json";
 import esMX from "../../messages/es-MX.json";
 import { setContactVisitor } from "./helpers/contact-visitor";
 import { waitForStreamedContent } from "./helpers/streaming";
+import { addHoodieToCart } from "./helpers/checkout-cart";

 // Compare against the locale fixture, not the default layout title or DOM copy.
 async function expectHomeTitle(page: Page, title: string, timeout?: number) {
@@ -75,6 +76,46 @@ test.describe("Storefront Purchasing Journey & Cart Drawer E2E", () => {
     await expect(checkoutLink).toBeVisible();
   });

+  for (const moveFocus of [false, true]) {
+    const outcome = moveFocus ? "keeps the shopper's new focus" : "returns focus to Add to Cart";
+    test(`closing the drawer during a recheck ${outcome}`, async ({ page }) => {
+      await addHoodieToCart(page);
+      const drawer = page.getByTestId("cart-drawer");
+      const add = page.getByTestId("add-to-cart-button");
+      const quantity = page.locator("#pdp-quantity");
+      // Hold the real refresh triggered when connectivity returns. The opener
+      // is temporarily disabled, but Escape must still dismiss the drawer.
+      let release!: () => void;
+      const pending = new Promise<void>((resolve) => {
+        release = resolve;
+      });
+      let reading = false;
+      await page.route("**/*", async (route) => {
+        if (route.request().headers()["next-action"]) {
+          reading = true;
+          await pending;
+        }
+        await route.fallback();
+      });
+      try {
+        await page.evaluate(() => window.dispatchEvent(new Event("online")));
+        await expect.poll(() => reading).toBe(true);
+        await expect(drawer).toHaveAttribute("aria-busy", "true");
+        await expect(add).toBeDisabled();
+        await page.keyboard.press("Escape");
+        await expect(drawer).not.toBeAttached();
+        if (moveFocus) {
+          await quantity.focus();
+          await expect(quantity).toBeFocused();
+        }
+      } finally {
+        release();
+      }
+      await expect(add).toBeEnabled();
+      await expect(moveFocus ? quantity : add).toBeFocused();
+    });
+  }
+
   test("renders public institutional & legal pages and submits contact form", async ({ page }) => {
     for (const route of [
       "/en/catalog",
```

### Command 2

- **command**: `node_modules/.bin/playwright test tests/e2e/storefront.spec.ts --retries=0 -g "closing the drawer during a recheck" 2>&1`
- **date**: 2026-12-13T20:19:24.414Z
- **exit**: 1

```text

Running 2 tests using 1 worker

  ✘  1 [chromium] › tests/e2e/storefront.spec.ts:81:5 › Storefront Purchasing Journey & Cart Drawer E2E › closing the drawer during a recheck returns focus to Add to Cart (6.2s)
  ✓  2 [chromium] › tests/e2e/storefront.spec.ts:81:5 › Storefront Purchasing Journey & Cart Drawer E2E › closing the drawer during a recheck keeps the shopper's new focus (1.2s)


  1) [chromium] › tests/e2e/storefront.spec.ts:81:5 › Storefront Purchasing Journey & Cart Drawer E2E › closing the drawer during a recheck returns focus to Add to Cart

    Error: expect(locator).toBeFocused() failed

    Locator:  getByTestId('add-to-cart-button')
    Expected: focused
    Received: inactive
    Timeout:  5000ms

    Call log:
      - Expect "toBeFocused" getByTestId('add-to-cart-button') with timeout 5000ms
      - waiting for getByTestId('add-to-cart-button')
        14 × locator resolved to <button type="submit" data-size="md" data-slot="button" data-state="default" data-variant="primary" data-testid="add-to-cart-button" class="inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-control border-control font-medium transition-colors duration-fast ease-standard focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus focus-visible:ring-offset-2 focus-visible:ring-offset-focus-offset disabled:cursor-not-allowed disabled:border-border-disabled d…>Add to Cart</button>
           - unexpected value "inactive"


      113 |       }
      114 |       await expect(add).toBeEnabled();
    > 115 |       await expect(moveFocus ? quantity : add).toBeFocused();
          |                                                ^
      116 |     });
      117 |   }
      118 |
        at /home/user/com/tests/e2e/storefront.spec.ts:115:48

    attachment #1: screenshot (image/png) ──────────────────────────────────────────────────────────
    test-results/storefront-Storefront-Purc-d6dfe-eturns-focus-to-Add-to-Cart-chromium/test-failed-1.png
    ────────────────────────────────────────────────────────────────────────────────────────────────

    Error Context: test-results/storefront-Storefront-Purc-d6dfe-eturns-focus-to-Add-to-Cart-chromium/error-context.md

  1 failed
    [chromium] › tests/e2e/storefront.spec.ts:81:5 › Storefront Purchasing Journey & Cart Drawer E2E › closing the drawer during a recheck returns focus to Add to Cart
  1 passed (9.8s)
```
