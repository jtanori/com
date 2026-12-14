import http from "node:http";
import { pathToFileURL } from "node:url";

const paths = new Set(["/api/webhooks/stripe", "/api/webhooks/conekta"]);

/** Transport only: exact bytes/signature forwarded, verification stays in app. */
export function createWebhookRelay(upstreamPort = 3000) {
  if (!Number.isInteger(upstreamPort) || upstreamPort < 1 || upstreamPort > 65535) {
    throw new Error("Invalid local upstream port");
  }
  return http.createServer(async (req, res) => {
    if (req.method !== "POST" || !paths.has(req.url ?? "")) {
      res.writeHead(404).end();
      return;
    }
    try {
      let size = 0;
      const chunks = [];
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 1024 * 1024) {
          res.writeHead(413).end();
          return;
        }
        chunks.push(chunk);
      }
      const headers = { "content-type": "application/json" };
      // Do not forward cookies, authorization, host or proxy trust headers.
      for (const name of ["stripe-signature", "x-conekta-signature", "digest"]) {
        const value = req.headers[name];
        if (typeof value === "string") headers[name] = value;
      }
      const response = await fetch(`http://127.0.0.1:${upstreamPort}${req.url}`, {
        method: "POST",
        headers,
        body: Buffer.concat(chunks),
        redirect: "error",
        signal: AbortSignal.timeout(30000),
      });
      // Provider sees the app's status, without forwarding any diagnostic body.
      await response.body?.cancel();
      res.writeHead(response.status).end();
    } catch {
      if (!res.headersSent) res.writeHead(502);
      res.end();
    }
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const port = Number(process.argv[2] ?? 3101);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error("Invalid relay port");
  const server = createWebhookRelay();
  server.requestTimeout = 35000;
  server.listen(port, "127.0.0.1", () =>
    console.log(`Webhook-only relay: 127.0.0.1:${port} -> 127.0.0.1:3000 (no payload logging)`),
  );
}
