import { randomBytes } from "node:crypto";
import type { Page } from "@playwright/test";

/** The real limiter counts both IP and email. Model a different visitor per
 * test attempt, without resetting buckets or changing the app's limits. */
export async function setContactVisitor(page: Page): Promise<void> {
  const id = randomBytes(8).toString("hex");
  await page.fill('input[name="email"]', `contact-${id}@example.test`);

  // Only the local contact action needs a synthetic address (RFC 3849).
  // Don't change the headers for subsequent admin sign-in or external hosts.
  const url = new URL(page.url());
  if (["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)) {
    const ip = `2001:db8::${id.match(/.{4}/g)!.join(":")}`;
    await page.route(url.href, (route, request) => {
      if (request.method() !== "POST") return route.continue();
      return route.continue({ headers: { ...request.headers(), "x-forwarded-for": ip } });
    });
  }
}
