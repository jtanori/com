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

    const quantity = page.getByRole("spinbutton", {
      name: "Quantity for Minimalist Wool Hoodie",
    });
    await quantity.fill("2");
    await page.getByRole("button", { name: "Update quantity for Minimalist Wool Hoodie" }).click();
    await expect(page.locator("body")).toContainText("× 2");
    await expect(page.getByTestId("cart-line-total")).toHaveAttribute(
      "data-amount-in-cents",
      "24000",
    );
    await expect(page.getByTestId("cart-subtotal")).toHaveAttribute(
      "data-amount-in-cents",
      "24000",
    );

    const checkoutLink = page.locator('a[href*="/checkout"]').first();
    await expect(checkoutLink).toBeVisible();
    await checkoutLink.click();
    await page.waitForURL(/\/en\/checkout/);

    await expect(page.getByTestId("checkout-payment-unavailable")).toContainText(
      "No payment provider is configured",
    );
    await expect(page.locator('[data-slot="money"]')).toHaveAttribute("value", "24000");
    await expect(page.locator('button[type="submit"]')).toBeDisabled();

    // CI intentionally has no payment-provider credentials. Checkout must stay
    // fail-closed, leaving the cart untouched until the store is configured.
    await page.goto("/en/cart", { waitUntil: "domcontentloaded" });
    await expect(page.locator("body")).toContainText("Minimalist Wool Hoodie");
  });

  test("reconciles same-session cart changes across tabs without leaking into an independent session", async ({
    page,
    context,
    browser,
  }) => {
    await page.goto("/en/products/minimalist-wool-hoodie", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toContainText("Minimalist Wool Hoodie");

    const addToCartButton = page.locator('button[type="submit"]').first();
    await Promise.all([
      page.waitForResponse(
        (response) => response.request().method() === "POST" && response.status() < 400,
      ),
      addToCartButton.click(),
    ]);
    await expect(page.getByTestId("cart-drawer")).toContainText("Minimalist Wool Hoodie");

    const sameSessionTab = await context.newPage();
    await sameSessionTab.goto("/en", { waitUntil: "domcontentloaded" });
    await sameSessionTab.getByTestId("cart-drawer-trigger").click();
    await expect(sameSessionTab.getByTestId("cart-drawer")).toContainText("Minimalist Wool Hoodie");

    const isolatedContext = await browser.newContext();
    try {
      const isolatedTab = await isolatedContext.newPage();
      await isolatedTab.goto("/en", { waitUntil: "domcontentloaded" });
      await isolatedTab.getByTestId("cart-drawer-trigger").click();
      await expect(isolatedTab.getByTestId("cart-drawer")).toContainText(
        "Your shopping cart is currently empty.",
      );

      await page
        .getByTestId("cart-drawer")
        .getByRole("button", { name: "Increase quantity" })
        .click();
      await expect(page.getByTestId("cart-drawer").locator('[aria-live="polite"]')).toHaveText("2");
      await expect(
        sameSessionTab.getByTestId("cart-drawer").locator('[aria-live="polite"]'),
      ).toHaveText("2");

      await page
        .getByTestId("cart-drawer")
        .getByRole("button", { name: "Decrease quantity" })
        .click();
      await expect(page.getByTestId("cart-drawer").locator('[aria-live="polite"]')).toHaveText("1");
      await expect(
        sameSessionTab.getByTestId("cart-drawer").locator('[aria-live="polite"]'),
      ).toHaveText("1");

      await page.getByTestId("cart-drawer").getByRole("button", { name: "Remove" }).click();
      await expect(page.getByTestId("cart-drawer")).toContainText(
        "Your shopping cart is currently empty.",
      );
      await expect(sameSessionTab.getByTestId("cart-drawer")).toContainText(
        "Your shopping cart is currently empty.",
      );
      await expect(isolatedTab.getByTestId("cart-drawer")).toContainText(
        "Your shopping cart is currently empty.",
      );
    } finally {
      await isolatedContext.close();
    }
  });
});
