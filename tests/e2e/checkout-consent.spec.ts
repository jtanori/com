import { test, expect } from "@playwright/test";

test("checkout exposes separate consent controls and the API rejects missing consent", async ({
  page,
}) => {
  await page.goto("/en/products/minimalist-wool-hoodie");
  await Promise.all([
    page.waitForResponse(
      (response) => response.request().method() === "POST" && response.status() < 400,
    ),
    page.locator('button[type="submit"]').first().click(),
  ]);
  await page.goto("/en/checkout");

  const terms = page.locator('input[name="acceptTerms"]');
  const privacy = page.locator('input[name="acceptPrivacy"]');
  await expect(terms).not.toBeChecked();
  await expect(privacy).not.toBeChecked();
  await expect(
    page.getByTestId("checkout-legal-consent").locator('a[href="/en/privacy"]'),
  ).toBeVisible();
  // Reading either policy is independent of consenting; keyboard activation
  // opens the policy and leaves both controls unchecked and separately named.
  for (const key of ["terms", "privacy"]) {
    const link = page.getByTestId("checkout-legal-consent").locator(`a[href="/en/${key}"]`);
    await expect(link.locator("xpath=ancestor::label")).toHaveCount(0);
    await link.focus();
    const [policy] = await Promise.all([page.waitForEvent("popup"), page.keyboard.press("Enter")]);
    try {
      await policy.waitForURL(`**/en/${key}`);
    } finally {
      await policy.close();
    }
    await expect(terms).not.toBeChecked();
    await expect(privacy).not.toBeChecked();
  }
  await terms.focus();
  await page.keyboard.press("Space");
  await expect(terms).toBeChecked();
  await page.keyboard.press("Space");
  await expect(terms).not.toBeChecked();

  // The no-provider CI configuration intentionally disables order submission;
  // server-side consent enforcement is still exercised through the checkout API.
  await expect(page.getByTestId("checkout-payment-unavailable")).toBeVisible();
  await expect(page.locator('button[type="submit"]')).toBeDisabled();
  const response = await page.request.post("/api/v1/checkout", { data: {} });
  expect(response.status()).toBe(422);
  expect(await response.json()).toMatchObject({ error: { code: "consent_required" } });
});
