/** Test-only subprocess: synthetic provider HTTP, real isolated PostgreSQL. */
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { eq } from "drizzle-orm";
import { db, sql } from "../../src/infrastructure/db/client";
import { orders } from "../../src/infrastructure/db/schema";
import { createCheckoutSession } from "../../src/modules/checkout/service";
import { paymentService } from "../../src/modules/payments/service";
import { StripeAdapter } from "../../src/modules/payments/stripe";
import { ConektaAdapter } from "../../src/modules/payments/conekta";
import {
  checkStage,
  snapshotCase,
  validateManifest,
} from "../../scripts/payments/acceptance-fixtures";

async function main() {
  if (!new URL(process.env.DATABASE_URL!).pathname.match(/^\/iss126_test_[a-f0-9]{32}$/))
    throw new Error("Worker requires test-owned database");
  const manifest = validateManifest(JSON.parse(process.env.PAYMENT_FIXTURE_MANIFEST!));
  process.env.STRIPE_SECRET_KEY = "sk_test_synthetic";
  process.env.CONEKTA_PRIVATE_KEY = "synthetic-test-key";
  for (const entry of manifest.cases) {
    const externalId = `fixture_${randomUUID()}`;
    globalThis.fetch = async (url, init) => {
      if (String(url) === "https://api.stripe.com/v1/checkout/sessions") {
        const form = new URLSearchParams(String(init!.body));
        let total = 0;
        for (let i = 0; form.has(`line_items[${i}][quantity]`); i++) {
          total +=
            Number(form.get(`line_items[${i}][quantity]`)) *
            Number(form.get(`line_items[${i}][price_data][unit_amount]`));
          assert.equal(
            form.get(`line_items[${i}][price_data][currency]`),
            manifest.currency.toLowerCase(),
          );
        }
        assert.equal(total, entry.total);
        return Response.json({
          id: externalId,
          amount_total: total,
          currency: manifest.currency,
          url: "https://checkout.stripe.test/fixture",
        });
      }
      if (String(url) === "https://api.conekta.io/orders") {
        const body = JSON.parse(String(init!.body));
        assert.equal(
          body.line_items.reduce(
            (sum: number, item: { unit_price: number; quantity: number }) =>
              sum + item.unit_price * item.quantity,
            0,
          ),
          entry.total,
        );
        assert.equal(body.currency, manifest.currency);
        return Response.json({
          id: externalId,
          amount: entry.total,
          currency: manifest.currency,
          checkout: { url: "https://checkout.conekta.test/fixture" },
        });
      }
      throw new Error("Test worker blocks all other outbound HTTP, including email");
    };
    await createCheckoutSession({
      cartId: entry.cartId,
      baseUrl: "https://store.test",
      locale: "en",
      guestEmail: "fixture@example.test",
      paymentProvider: entry.provider,
      acceptTerms: true,
      acceptPrivacy: true,
      shippingAddress: {
        fullName: "Fixture",
        line1: "1 Test Road",
        city: "Test",
        state: "Sonora",
        postalCode: "83550",
        country: "MX",
      },
    });
    const session = await snapshotCase(db, manifest, entry.label);
    assert.equal(checkStage(session, "session"), true);
    const [order] = await db
      .select({ id: orders.id })
      .from(orders)
      .where(eq(orders.idempotencyKey, entry.attemptKey));
    const rawBody = JSON.stringify({
      id: `event_${randomUUID()}`,
      type: entry.provider === "stripe" ? "checkout.session.completed" : "order.paid",
      data: {
        object: {
          id: externalId,
          amount_total: entry.total,
          amount: entry.total,
          currency: manifest.currency,
          metadata: { orderId: order!.id },
        },
      },
    });
    const secret = "synthetic-fixture-signing-secret";
    const signatureHeader =
      entry.provider === "stripe"
        ? StripeAdapter.generateSignatureHeader(rawBody, secret)
        : ConektaAdapter.generateSignatureHeader(rawBody, secret);
    const webhook = { provider: entry.provider, rawBody, signatureHeader, secret };
    await paymentService.processWebhook(webhook);
    const paid = await snapshotCase(db, manifest, entry.label);
    assert.equal(checkStage(paid, "paid"), true);
    assert.equal((await paymentService.processWebhook(webhook)).status, "already_processed");
    assert.deepEqual(await snapshotCase(db, manifest, entry.label), paid);
    const text = JSON.stringify(paid);
    for (const privateValue of [
      entry.cartId,
      order!.id,
      externalId,
      secret,
      entry.attemptKey,
      "fixture@example.test",
      ...entry.variantIds,
    ])
      assert.equal(text.includes(privateValue), false);
  }
}
main()
  .finally(() => sql.end({ timeout: 5 }))
  .catch(() => {
    console.error("Synthetic acceptance worker failed");
    process.exitCode = 1;
  });
