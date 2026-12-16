import { test, expect } from "@playwright/test";
import en from "../../messages/en.json";
import { addHoodieToCart } from "./helpers/checkout-cart";

test.describe("Checkout payment states (ISS-105 client half)", () => {
  test("renders payment_failed while checkout remains blocked without a provider", async ({
    page,
  }) => {
    await addHoodieToCart(page);
    await page.goto("/en/checkout?payment=payment_failed", { waitUntil: "domcontentloaded" });

    const banner = page.getByTestId("payment-error");
    await expect(banner).toBeVisible();
    await expect(banner).toHaveAttribute("data-code", "payment_failed");
    await expect(banner).toContainText("start the payment");
    await expect(page.locator('button[type="submit"]')).toBeDisabled();
  });

  test("renders the translated payment_pending banner", async ({ page }) => {
    await addHoodieToCart(page);
    await page.goto("/en/checkout?payment=payment_pending", { waitUntil: "domcontentloaded" });

    const banner = page.getByTestId("payment-error");
    await expect(banner).toBeVisible();
    await expect(banner).toHaveAttribute("data-code", "payment_pending");
    await expect(banner).toHaveText(en.Checkout.paymentPending);
    await expect(banner).toContainText(
      "Check your order status before retrying with the original cart",
    );
  });

  test("ignores payment params outside the allowlist", async ({ page }) => {
    await addHoodieToCart(page);
    await page.goto("/en/checkout?payment=bogus", { waitUntil: "domcontentloaded" });
    // A redirect to the empty cart must not satisfy the negative assertion.
    await expect(page.getByTestId("checkout-payment-unavailable")).toBeVisible();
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
