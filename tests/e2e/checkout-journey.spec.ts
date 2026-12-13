import { test, expect } from "@playwright/test";

test.describe("Checkout journey without a configured payment provider", () => {
  test("keeps the buyer's cart when checkout is unavailable", async ({ page }) => {
    await page.goto("/en/products/minimalist-wool-hoodie", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toContainText("Minimalist Wool Hoodie");

    const addToCartButton = page.locator('button[type="submit"]').first();
    await expect(addToCartButton).toBeVisible();
    await Promise.all([
      page.waitForResponse(
        (response) => response.request().method() === "POST" && response.status() < 400,
      ),
      addToCartButton.click(),
    ]);

    await page.goto("/en/cart", { waitUntil: "domcontentloaded" });
    await expect(page.locator("body")).toContainText("Minimalist Wool Hoodie");

    const checkoutLink = page.locator('a[href*="/checkout"]').first();
    await expect(checkoutLink).toBeVisible();
    await checkoutLink.click();
    await page.waitForURL(/\/en\/checkout/);

    await expect(page.getByTestId("checkout-payment-unavailable")).toContainText(
      "No payment provider is configured",
    );
    await expect(page.locator('button[type="submit"]')).toBeDisabled();

    // CI intentionally has no payment-provider credentials. Checkout must stay
    // fail-closed, leaving the cart untouched until the store is configured.
    await page.goto("/en/cart", { waitUntil: "domcontentloaded" });
    await expect(page.locator("body")).toContainText("Minimalist Wool Hoodie");
  });
});
