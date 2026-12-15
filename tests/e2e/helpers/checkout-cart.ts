import { expect, type Page } from "@playwright/test";
import { waitForStreamedContent } from "./streaming";

/** Start the providerless checkout journeys with a real, confirmed cart line.
 * The first POST for a new shopper may install a cookie, not add a product. */
export async function addHoodieToCart(page: Page) {
  await page.goto("/en/products/minimalist-wool-hoodie");
  await waitForStreamedContent(page);
  await expect(page.locator("h1")).toHaveCount(1);
  await expect(page.locator("h1")).toContainText("Minimalist Wool Hoodie");
  const add = page.getByTestId("add-to-cart-button");
  await expect(add).toBeVisible();
  const [response] = await Promise.all([
    page.waitForResponse((res) => {
      const request = res.request();
      return (
        request.method() === "POST" &&
        !!request.headers()["next-action"] &&
        !!request.postData()?.includes("variantId")
      );
    }),
    add.click(),
  ]);
  expect(response.status()).toBe(200);
  const drawer = page.getByTestId("cart-drawer");
  const line = drawer.locator("[data-cart-line]");
  await expect(line).toBeVisible();
  await expect(line).toContainText("Minimalist Wool Hoodie");
  await expect(line).toHaveAttribute("data-quantity", "1");
  await expect(drawer).toHaveAttribute("aria-busy", "false");
  await expect(drawer.getByRole("alert")).toHaveCount(0);
}
