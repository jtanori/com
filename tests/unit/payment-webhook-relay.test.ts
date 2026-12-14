import http from "node:http";
import { once } from "node:events";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createWebhookRelay } from "../../scripts/payments/webhook-relay.mjs";

async function listen(server: http.Server) {
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  return (server.address() as { port: number }).port;
}
function close(server: http.Server) {
  return new Promise<void>((resolve, reject) =>
    server.close((error) => (error ? reject(error) : resolve())),
  );
}

describe("webhook-only local relay", () => {
  let upstream: http.Server, relay: http.Server, base: string;
  const received: Array<{ url: string; body: Buffer; headers: http.IncomingHttpHeaders }> = [];
  beforeAll(async () => {
    upstream = http.createServer(async (req, res) => {
      const chunks: Buffer[] = [];
      for await (const chunk of req) chunks.push(chunk);
      received.push({ url: req.url!, body: Buffer.concat(chunks), headers: req.headers });
      res
        .writeHead(req.headers["stripe-signature"] === "reject" ? 400 : 200)
        .end("private diagnostic body");
    });
    relay = createWebhookRelay(await listen(upstream));
    base = `http://127.0.0.1:${await listen(relay)}`;
  });
  afterAll(async () => {
    await close(relay);
    await close(upstream);
  });
  it.each(["/api/webhooks/stripe", "/api/webhooks/conekta"])(
    "preserves raw bytes and signature for %s but strips unrelated headers",
    async (url) => {
      const body = Buffer.from('{ "id": "fixture",\n "accent": "ñ" }');
      const result = await fetch(base + url, {
        method: "POST",
        body,
        headers: {
          "stripe-signature": "t=1,v1=fixture",
          "x-conekta-signature": "fixture-digest",
          digest: "fixture-digest",
          authorization: "Bearer private-fixture",
          cookie: "private=fixture",
        },
      });
      expect(result.status).toBe(200);
      expect(await result.text()).toBe("");
      const request = received.at(-1)!;
      expect(request.body).toEqual(body);
      expect(request.headers["stripe-signature"]).toBe("t=1,v1=fixture");
      expect(request.headers["x-conekta-signature"]).toBe("fixture-digest");
      expect(request.headers.digest).toBe("fixture-digest");
      expect(request.headers.authorization).toBeUndefined();
      expect(request.headers.cookie).toBeUndefined();
    },
  );
  it.each([
    "/",
    "/en/admin",
    "/api/v1/checkout",
    "/api/webhooks/stripe?extra=1",
    "/api/webhooks/stripe/",
  ])("does not expose %s", async (url) => {
    const before = received.length;
    expect((await fetch(base + url, { method: "POST", body: "{}" })).status).toBe(404);
    expect(received).toHaveLength(before);
  });
  it("rejects GET and oversized bodies and preserves signature rejection status", async () => {
    expect((await fetch(base + "/api/webhooks/stripe")).status).toBe(404);
    expect(
      (
        await fetch(base + "/api/webhooks/stripe", {
          method: "POST",
          body: "x".repeat(1024 * 1024 + 1),
        })
      ).status,
    ).toBe(413);
    expect(
      (
        await fetch(base + "/api/webhooks/stripe", {
          method: "POST",
          body: "{}",
          headers: { "stripe-signature": "reject" },
        })
      ).status,
    ).toBe(400);
  });
});
