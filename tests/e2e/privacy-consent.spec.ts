import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { expect, test } from "../helpers/legal-app";
import {
  contactMessages,
  newsletterSubscribers,
  rateLimitBuckets,
} from "../../src/infrastructure/db/schema";
import { waitForStreamedContent } from "./helpers/streaming";
import en from "../../messages/en.json";
import es from "../../messages/es-MX.json";

test.use({ appScenario: "consent" });

for (const [locale, messages] of [
  ["en", en],
  ["es-MX", es],
] as const) {
  for (const kind of ["contact", "newsletter"] as const) {
    test(`${locale} ${kind}: reading privacy is not consent; server rejects a missing checkbox`, async ({
      page,
      legalApp,
    }) => {
      const contact = kind === "contact";
      const path = contact ? `/${locale}/contact` : `/${locale}`;
      const policy = `/${locale}/privacy`;
      const email = `${kind}-${randomUUID()}@example.test`;
      const name = contact
        ? messages.Pages.contactConsentLabel
        : messages.Home.newsletterConsentLabel;
      const action = contact
        ? messages.Pages.contactConsentLink
        : messages.Home.newsletterConsentLink;
      const refusal = contact
        ? messages.Pages.contactConsentRequired
        : messages.Home.newsletterConsentRequired;
      const db = legalApp.database;
      const attempts = () =>
        db
          .select({ id: rateLimitBuckets.id, count: rateLimitBuckets.count })
          .from(rateLimitBuckets)
          .orderBy(rateLimitBuckets.id);
      const before = await attempts();
      const records = () =>
        contact
          ? db
              .select({
                version: contactMessages.consentVersion,
                acceptedAt: contactMessages.privacyAcceptedAt,
              })
              .from(contactMessages)
              .where(eq(contactMessages.email, email))
          : db
              .select({
                version: newsletterSubscribers.consentVersion,
                acceptedAt: newsletterSubscribers.subscribedAt,
              })
              .from(newsletterSubscribers)
              .where(eq(newsletterSubscribers.email, email));
      await page.goto(path);
      await waitForStreamedContent(page);
      await page.getByTestId("cookie-accept-all").click();
      const box = page.getByTestId(`${kind}-consent`);
      const form = page.locator("form").filter({ has: box });
      const label = form.locator(`label[for="${kind}-consent"]`);
      const link = form.getByRole("link", { name: action, exact: true });
      const submit = form.locator('button[type="submit"]');
      const emailInput = form.locator('input[name="email"]');
      const body = "This message should never be submitted without consent.";
      await emailInput.fill(email);
      if (contact) {
        await form.locator('[name="name"]').fill("Consent fixture");
        await form.locator('[name="subject"]').fill("Checking the privacy notice");
        await form.locator('[name="message"]').fill(body);
      }
      await expect(box).not.toBeChecked();
      await expect(box).toHaveAttribute("required", "");
      await expect(link).toHaveAttribute("href", policy);
      // Checking only the browser's default label activation misses the nested
      // interactive target: Chromium can open a nested link without toggling.
      expect
        .soft(
          await link.evaluate((node) => node.closest("label") === null),
          "policy link is outside every label",
        )
        .toBe(true);
      let version: string | undefined;
      for (const checked of [false, true]) {
        for (const gesture of ["click", "Enter"]) {
          if (gesture === "Enter") {
            await box.focus();
            await page.keyboard.press("Tab");
            await expect(link).toBeFocused();
          }
          const popup = page.waitForEvent("popup");
          if (gesture === "click") await link.click();
          else await page.keyboard.press("Enter");
          const privacy = await popup;
          await privacy.waitForURL(`${legalApp.url}${policy}`);
          await expect(privacy.locator("html")).toHaveAttribute("lang", locale);
          await waitForStreamedContent(privacy);
          const visible = privacy.getByTestId("legal-version");
          await expect(visible).toBeVisible();
          // CSS uppercases the version visually; persistence uses the document ID.
          version ??= (await visible.textContent()) ?? "";
          expect(version).toMatch(new RegExp(`^base/privacy/${locale}@[0-9]+$`));
          await expect(visible).toHaveText(version);
          await privacy.close();
          await expect(box).toBeChecked({ checked });
          await expect(page).toHaveURL(`${legalApp.url}${path}`);
        }
        await label.click();
        await expect(box).toBeChecked({ checked: !checked });
      }
      await expect(box).toHaveAccessibleName(name);
      await expect(box).toHaveAccessibleDescription(action);
      let posts = 0;
      page.on("request", (request) => {
        if (new URL(request.url()).pathname === path && request.method() === "POST") posts++;
      });
      await submit.click();
      await expect(box).toBeFocused();
      await expect(form.getByRole("alert")).toHaveText(refusal);
      expect(posts).toBe(0);
      await box.press("Space");
      await expect(box).toBeChecked();
      await expect(form.getByRole("alert")).toHaveCount(0);
      await box.press("Space");
      await expect(box).not.toBeChecked();
      // Bypass native validation and prove that a genuine action POST was refused.
      await form.evaluate((node) => {
        (node as HTMLFormElement).noValidate = true;
      });
      const post = page.waitForResponse(
        (res) => new URL(res.url()).pathname === path && res.request().method() === "POST",
      );
      await submit.click();
      const response = await post;
      expect(response.status()).toBe(200);
      expect(posts).toBe(1);
      expect((await response.text()).includes("consent_required")).toBe(true);
      await expect(form.getByRole("alert")).toHaveText(refusal);
      await expect(box).toHaveAttribute("aria-invalid", "true");
      await expect(box).toHaveAccessibleDescription(`${action} ${refusal}`);
      await expect(box).not.toBeChecked();
      await expect(emailInput).toHaveValue(email);
      if (contact) {
        await expect(form.locator('[name="message"]')).toHaveValue(body);
        await expect(form.locator('[name="name"]')).toHaveValue("Consent fixture");
        await expect(form.locator('[name="subject"]')).toHaveValue("Checking the privacy notice");
      }
      expect(await records()).toEqual([]);
      expect(await attempts()).toEqual(before);
      await form.evaluate((node) => {
        (node as HTMLFormElement).noValidate = false;
      });
      await label.click();
      await expect(box).toBeChecked();
      await expect(box).not.toHaveAttribute("aria-invalid", "true");
      await expect(form.getByRole("alert")).toHaveCount(0);
      await submit.click();
      if (contact) {
        await expect(
          page.getByTestId("contact-success").or(page.getByTestId("contact-stored")),
        ).toBeVisible();
      } else {
        await expect(page.getByTestId("newsletter-section").getByRole("status")).toHaveText(
          messages.Home.newsletterSuccess,
        );
      }
      expect(posts).toBe(2);
      expect(await records()).toEqual([
        { version: `demo:${version}`, acceptedAt: expect.any(Date) },
      ]);
      expect(await attempts()).not.toEqual(before);
    });
  }
}
