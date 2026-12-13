// Preload ONLY in the disposable checkout/locale Next server. These browser
// journeys used to rely on orders without a provider, now deliberately blocked.
// Exercise the real serializer, persistence and signed return. Intercept only
// the session HTTP boundary; never mark a payment paid or contact an account.
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const db = new URL(process.env.DATABASE_URL);
assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(db.hostname));
assert.match(db.pathname, /^\/iss126_test_[a-f0-9]{32}$/);
assert.equal(process.env.STRIPE_SECRET_KEY, "local-session-only");
assert.equal(process.env.CONEKTA_PRIVATE_KEY, "");

const attempted = new Set();
const originalFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const url = new URL(input instanceof Request ? input.url : input);
  if (url.hostname !== "api.stripe.com") return originalFetch(input, init);
  assert.equal(url.href, "https://api.stripe.com/v1/checkout/sessions");
  assert.equal(init.method, "POST");
  const fields = new URLSearchParams(init.body);
  const success = new URL(fields.get("success_url"));
  assert.equal(success.origin, process.env.APP_URL);
  assert.equal(success.search, "?placed=1");
  // Derive the response from the actual serialized lines, not the local order.
  let total = 0;
  for (let i = 0; fields.has(`line_items[${i}][quantity]`); i++) {
    const key = `line_items[${i}]`;
    assert.equal(fields.get(`${key}[price_data][currency]`), "usd");
    total +=
      Number(fields.get(`${key}[price_data][unit_amount]`)) *
      Number(fields.get(`${key}[quantity]`));
  }
  assert.ok(Number.isSafeInteger(total) && total > 0);
  // On the retry journey the first request for *each* key is ambiguous.
  if (process.env.TEST_PENDING_ONCE === "true") {
    const key = new Headers(init.headers).get("Idempotency-Key");
    assert.equal(key, `checkout_${fields.get("metadata[orderId]")}`);
    if (!attempted.has(key)) {
      attempted.add(key);
      return Response.json(null);
    }
  }
  return Response.json({
    id: `cs_test_${randomUUID()}`,
    status: "open",
    amount_total: total,
    currency: "usd",
    // Playwright intercepts this reserved origin and follows the serialized
    // success path back to the same disposable app, without a webhook.
    url: `https://checkout.example.test${success.pathname}${success.search}`,
  });
};
