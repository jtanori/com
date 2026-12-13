import { expect, test, type Page } from "@playwright/test";

async function addHoodieToCart(page: Page) {
  await page.goto("/en/products/minimalist-wool-hoodie", { waitUntil: "domcontentloaded" });
  await expect(page.locator("h1")).toContainText("Minimalist Wool Hoodie");

  // Add to cart and wait for the server action before navigating
  const addToCartButton = page.locator('button[type="submit"]').first();
  await expect(addToCartButton).toBeVisible();
  await Promise.all([
    page.waitForResponse((r) => r.request().method() === "POST" && r.status() < 400),
    addToCartButton.click(),
  ]);
}

test.describe("Checkout payment states (ISS-105 client half)", () => {
  test("renders the translated payment_failed banner and keeps the form retryable", async ({
    page,
  }) => {
    await addHoodieToCart(page);
    await page.goto("/en/checkout?payment=payment_failed", { waitUntil: "domcontentloaded" });

    const banner = page.getByTestId("payment-error");
    await expect(banner).toBeVisible();
    await expect(banner).toHaveAttribute("data-code", "payment_failed");
    await expect(banner).toContainText("start the payment");
    // A definitive failure keeps the cart intact: the buyer can retry checkout.
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test("renders the translated payment_pending banner", async ({ page }) => {
    await addHoodieToCart(page);
    await page.goto("/en/checkout?payment=payment_pending", { waitUntil: "domcontentloaded" });

    const banner = page.getByTestId("payment-error");
    await expect(banner).toBeVisible();
    await expect(banner).toHaveAttribute("data-code", "payment_pending");
    await expect(banner).toContainText("confirm the payment yet");
  });

  test("ignores payment params outside the allowlist", async ({ page }) => {
    await addHoodieToCart(page);
    await page.goto("/en/checkout?payment=bogus", { waitUntil: "domcontentloaded" });
    await expect(page.getByTestId("payment-error")).toHaveCount(0);
  });

  test("unconfigured checkout shows the unavailable state and preserves the cart", async ({
    page,
  }) => {
    await addHoodieToCart(page);
    await page.goto("/en/checkout", { waitUntil: "domcontentloaded" });

    await expect(page.getByTestId("checkout-payment-unavailable")).toContainText(
      "No payment provider is configured",
    );
    await expect(page.locator('button[type="submit"]')).toBeDisabled();

    // Without a currency-compatible provider, checkout stays fail-closed before
    // creating an order or reserving stock. The buyer can still return to the cart.
    await page.goto("/en/cart", { waitUntil: "domcontentloaded" });
    await expect(page.locator("body")).toContainText("Minimalist Wool Hoodie");
  });
});
