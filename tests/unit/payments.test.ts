import { describe, it, expect, afterEach, vi } from "vitest";
import { StripeAdapter } from "../../src/modules/payments/stripe";
import { WebhookValidationError } from "../../src/modules/payments/types";
import { ConektaAdapter } from "../../src/modules/payments/conekta";
import {
  CONEKTA_WEBHOOK_DEV_SECRETS,
  STRIPE_WEBHOOK_DEV_SECRETS,
} from "../../src/modules/payments/webhook-verification";

describe("Payment Adapters Unit Tests", () => {
  const secret = "test_webhook_secret_key_123456789";
  const stripe = new StripeAdapter();
  const conekta = new ConektaAdapter();

  const signedStripe = (event: Record<string, unknown>) => {
    const rawBody = JSON.stringify(event);
    return {
      rawBody,
      header: StripeAdapter.generateSignatureHeader(rawBody, secret),
    };
  };

  const stripeSessionEvent = (
    eventType: string,
    objectOverrides: Record<string, unknown>,
    eventId = "evt_settle_1",
  ) =>
    signedStripe({
      id: eventId,
      type: eventType,
      data: {
        object: {
          id: "cs_settle_1",
          amount_total: 5900,
          currency: "usd",
          metadata: { orderId: "11111111-1111-1111-1111-111111111111" },
          ...objectOverrides,
        },
      },
    });

  it("verifies valid Stripe HMAC-SHA256 signature", () => {
    const rawBody = JSON.stringify({
      id: "evt_123",
      type: "payment_intent.succeeded",
      data: {
        object: {
          id: "pi_123",
          amount_received: 5900,
          currency: "usd",
          metadata: { orderId: "11111111-1111-1111-1111-111111111111" },
        },
      },
    });

    const header = StripeAdapter.generateSignatureHeader(rawBody, secret);
    const isValid = stripe.verifyWebhookSignature(rawBody, header, secret);
    expect(isValid).toBe(true);

    const event = stripe.parseWebhookEvent(rawBody, header, secret);
    expect(event.eventId).toBe("evt_123");
    expect(event.status).toBe("succeeded");
    expect(event.amountInCents).toBe(5900);
    expect(event.currency).toBe("USD");
  });

  it("rejects tampered Stripe payload and expired timestamps", () => {
    const rawBody = JSON.stringify({ id: "evt_123" });
    const header = StripeAdapter.generateSignatureHeader(rawBody, secret);

    const isTampered = stripe.verifyWebhookSignature(
      JSON.stringify({ id: "evt_hacked" }),
      header,
      secret,
    );
    expect(isTampered).toBe(false);

    // Timestamp 10 minutes ago (> 300s tolerance)
    const oldTimestamp = Math.floor(Date.now() / 1000) - 600;
    const oldHeader = StripeAdapter.generateSignatureHeader(rawBody, secret, oldTimestamp);
    expect(stripe.verifyWebhookSignature(rawBody, oldHeader, secret)).toBe(false);
  });

  it.each(["stripe", "conekta"] as const)(
    "rejects malformed %s webhook bodies after signature verification",
    (provider) => {
      const parse = (body: string) =>
        provider === "stripe"
          ? stripe.parseWebhookEvent(
              body,
              StripeAdapter.generateSignatureHeader(body, secret),
              secret,
            )
          : conekta.parseWebhookEvent(
              body,
              ConektaAdapter.generateSignatureHeader(body, secret),
              secret,
            );
      for (const body of ["{", "{}", JSON.stringify({ data: { object: {} } })]) {
        expect(() => parse(body)).toThrow(WebhookValidationError);
      }
    },
  );

  it("verifies valid Conekta digest signature and maps events", () => {
    const rawBody = JSON.stringify({
      id: "evt_conekta_999",
      type: "order.paid",
      data: {
        object: {
          id: "ord_conekta_1",
          amount: 14500,
          currency: "mxn",
          metadata: { orderId: "22222222-2222-2222-2222-222222222222" },
        },
      },
    });

    const header = ConektaAdapter.generateSignatureHeader(rawBody, secret);
    const isValid = conekta.verifyWebhookSignature(rawBody, header, secret);
    expect(isValid).toBe(true);

    const event = conekta.parseWebhookEvent(rawBody, header, secret);
    expect(event.eventId).toBe("evt_conekta_999");
    expect(event.status).toBe("succeeded");
    expect(event.amountInCents).toBe(14500);
    expect(event.currency).toBe("MXN");
  });

  it("rejects a Stripe event with absent amount or currency instead of inferring them", () => {
    // FE-SETTLE AC-02: required monetary fields are validated explicitly; a
    // value is never inferred from the local order or a default denomination.
    const rawBody = JSON.stringify({
      id: "evt_stripe_missing_money",
      type: "payment_intent.succeeded",
      data: {
        object: {
          id: "pi_missing_money",
          metadata: { orderId: "11111111-1111-1111-1111-111111111111" },
        },
      },
    });
    const header = StripeAdapter.generateSignatureHeader(rawBody, secret);

    expect(() => stripe.parseWebhookEvent(rawBody, header, secret)).toThrow(WebhookValidationError);
  });

  it("rejects a Conekta event with absent amount or currency instead of inferring them", () => {
    const rawBody = JSON.stringify({
      id: "evt_conekta_missing_money",
      type: "order.paid",
      data: {
        object: {
          id: "ord_missing_money",
          metadata: { orderId: "22222222-2222-2222-2222-222222222222" },
        },
      },
    });
    const header = ConektaAdapter.generateSignatureHeader(rawBody, secret);

    expect(() => conekta.parseWebhookEvent(rawBody, header, secret)).toThrow(
      WebhookValidationError,
    );
  });
});

describe("Stripe settlement classification (FE-SETTLE AC-03)", () => {
  const secret = "test_webhook_secret_key_123456789";
  const stripe = new StripeAdapter();

  const parseEvent = (event: Record<string, unknown>) => {
    const rawBody = JSON.stringify(event);
    return stripe.parseWebhookEvent(
      rawBody,
      StripeAdapter.generateSignatureHeader(rawBody, secret),
      secret,
    );
  };

  const sessionEvent = (eventType: string, objectOverrides: Record<string, unknown>) =>
    parseEvent({
      id: `evt_${eventType}_${Math.random().toString(36).slice(2, 8)}`,
      type: eventType,
      data: {
        object: {
          id: "cs_classify_1",
          amount_total: 5900,
          currency: "usd",
          metadata: { orderId: "11111111-1111-1111-1111-111111111111" },
          ...objectOverrides,
        },
      },
    });

  it("settles on checkout.session.completed only with positive payment evidence", () => {
    const event = sessionEvent("checkout.session.completed", { payment_status: "paid" });
    expect(event.status).toBe("succeeded");
    expect(event.amountInCents).toBe(5900);
  });

  it("does not settle a completed session that is still unpaid", () => {
    // A completed hosted session and a confirmed payment are different events:
    // `unpaid` means async settlement is still outstanding.
    const event = sessionEvent("checkout.session.completed", { payment_status: "unpaid" });
    expect(event.status).toBe("pending");
  });

  it("rejects a completed session with a missing or unknown payment status", () => {
    // Missing/unsupported evidence cannot produce a success transition. It is
    // rejected before any state change so a later valid event is never
    // suppressed.
    expect(() => sessionEvent("checkout.session.completed", {})).toThrow(WebhookValidationError);
    expect(() =>
      sessionEvent("checkout.session.completed", { payment_status: "requires_action" }),
    ).toThrow(WebhookValidationError);
    expect(() => sessionEvent("checkout.session.completed", { payment_status: "   " })).toThrow(
      WebhookValidationError,
    );
  });

  it("applies the explicit zero-total policy to no_payment_required", () => {
    // Policy: a zero-total order needs no funds. `no_payment_required` settles
    // only a zero-amount session (which the service still reconciles against a
    // zero-total order snapshot).
    const settled = sessionEvent("checkout.session.completed", {
      payment_status: "no_payment_required",
      amount_total: 0,
    });
    expect(settled.status).toBe("succeeded");
    expect(settled.amountInCents).toBe(0);

    // Anything else is contradictory: unpaid claims and no-payment claims that
    // carry funds can never settle.
    expect(() =>
      sessionEvent("checkout.session.completed", {
        payment_status: "no_payment_required",
        amount_total: 5900,
      }),
    ).toThrow(WebhookValidationError);
    expect(() =>
      sessionEvent("checkout.session.completed", { payment_status: "paid", amount_total: 0 }),
    ).toThrow(WebhookValidationError);
  });

  it("settles on async payment success and never on async failure", () => {
    const settled = sessionEvent("checkout.session.async_payment_succeeded", {
      payment_status: "paid",
    });
    expect(settled.status).toBe("succeeded");

    const failed = sessionEvent("checkout.session.async_payment_failed", {
      payment_status: "unpaid",
    });
    expect(failed.status).toBe("failed");
    expect(failed.retryableFailure).toBe(false);

    // Async success is only evidence with the paid status; missing or unpaid
    // status on a success event is contradictory.
    expect(() =>
      sessionEvent("checkout.session.async_payment_succeeded", { payment_status: "unpaid" }),
    ).toThrow(WebhookValidationError);
    expect(() => sessionEvent("checkout.session.async_payment_succeeded", {})).toThrow(
      WebhookValidationError,
    );
  });

  it("retains the confirmed PaymentIntent control and rejects zero collected funds", () => {
    const settled = parseEvent({
      id: "evt_pi_ok",
      type: "payment_intent.succeeded",
      data: {
        object: {
          id: "pi_ok",
          amount_received: 5900,
          currency: "usd",
          metadata: { orderId: "11111111-1111-1111-1111-111111111111" },
        },
      },
    });
    expect(settled.status).toBe("succeeded");
    expect(settled.amountInCents).toBe(5900);

    // A succeeded intent that collected zero funds is contradictory evidence.
    expect(() =>
      parseEvent({
        id: "evt_pi_zero",
        type: "payment_intent.succeeded",
        data: {
          object: {
            id: "pi_zero",
            amount_received: 0,
            amount: 5900,
            currency: "usd",
            metadata: { orderId: "11111111-1111-1111-1111-111111111111" },
          },
        },
      }),
    ).toThrow(WebhookValidationError);
  });

  it("uses the attempted amount for a declined PaymentIntent and marks it retryable", () => {
    const failed = parseEvent({
      id: "evt_pi_declined",
      type: "payment_intent.payment_failed",
      data: {
        object: {
          id: "pi_declined",
          amount: 5900,
          amount_received: 0,
          currency: "usd",
          metadata: { orderId: "11111111-1111-1111-1111-111111111111" },
        },
      },
    });
    expect(failed.status).toBe("failed");
    expect(failed.amountInCents).toBe(5900);
    expect(failed.retryableFailure).toBe(true);
  });

  it("never settles from a refund event", () => {
    // A partial refund is not settlement evidence: it keeps whatever status the
    // payment already holds (see nextPaymentStatus) and cannot mark paid.
    const partial = parseEvent({
      id: "evt_refund_partial",
      type: "charge.refunded",
      data: {
        object: {
          id: "ch_refund",
          amount: 5900,
          amount_refunded: 2000,
          refunded: false,
          currency: "usd",
          metadata: { orderId: "11111111-1111-1111-1111-111111111111" },
        },
      },
    });
    expect(partial.status).toBe("pending");

    const full = parseEvent({
      id: "evt_refund_full",
      type: "charge.refunded",
      data: {
        object: {
          id: "ch_refund_full",
          amount: 5900,
          amount_refunded: 5900,
          refunded: true,
          currency: "usd",
          metadata: { orderId: "11111111-1111-1111-1111-111111111111" },
        },
      },
    });
    expect(full.status).toBe("refunded");

    // Contradictory refund signals (flag vs amounts) are rejected outright.
    expect(() =>
      parseEvent({
        id: "evt_refund_contradictory",
        type: "charge.refunded",
        data: {
          object: {
            id: "ch_refund_bad",
            amount: 5900,
            amount_refunded: 2000,
            refunded: true,
            currency: "usd",
            metadata: { orderId: "11111111-1111-1111-1111-111111111111" },
          },
        },
      }),
    ).toThrow(WebhookValidationError);
  });

  it("maps session expiry to a definitive failure and unknown evidence to pending", () => {
    const expired = sessionEvent("checkout.session.expired", {});
    expect(expired.status).toBe("failed");
    expect(expired.retryableFailure).toBe(false);

    // Unsupported evidence can never produce a success transition.
    const unknown = parseEvent({
      id: "evt_unknown_type",
      type: "payment_intent.created",
      data: {
        object: {
          id: "pi_created",
          amount: 5900,
          currency: "usd",
          metadata: { orderId: "11111111-1111-1111-1111-111111111111" },
        },
      },
    });
    expect(unknown.status).toBe("pending");
  });
});

describe("Conekta settlement classification (FE-SETTLE AC-03)", () => {
  const secret = "test_webhook_secret_key_123456789";
  const conekta = new ConektaAdapter();

  const parseEvent = (event: Record<string, unknown>) => {
    const rawBody = JSON.stringify(event);
    return conekta.parseWebhookEvent(
      rawBody,
      ConektaAdapter.generateSignatureHeader(rawBody, secret),
      secret,
    );
  };

  const orderEvent = (eventType: string, objectOverrides: Record<string, unknown>) =>
    parseEvent({
      id: `evt_${eventType}_${Math.random().toString(36).slice(2, 8)}`,
      type: eventType,
      data: {
        object: {
          id: "ord_classify_1",
          amount: 14500,
          currency: "mxn",
          metadata: { orderId: "22222222-2222-2222-2222-222222222222" },
          ...objectOverrides,
        },
      },
    });

  it("retains the Conekta paid controls and rejects paid claims without funds", () => {
    expect(orderEvent("order.paid", {}).status).toBe("succeeded");
    expect(orderEvent("charge.paid", {}).status).toBe("succeeded");

    expect(() => orderEvent("order.paid", { amount: 0 })).toThrow(WebhookValidationError);
    expect(() => orderEvent("charge.paid", {})).not.toThrow();
  });

  it("maps order cancellation and expiry to definitive failures", () => {
    const canceled = orderEvent("order.canceled", {});
    expect(canceled.status).toBe("failed");
    expect(canceled.retryableFailure).toBe(false);
    expect(orderEvent("order.expired", {}).status).toBe("failed");
    expect(() => orderEvent("order.canceled", { amount: -1 })).toThrow(WebhookValidationError);
  });
});

describe("Fail-closed webhook verification material (FE-SETTLE AC-01)", () => {
  const stripe = new StripeAdapter();
  const conekta = new ConektaAdapter();

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  const rawBody = JSON.stringify({
    id: "evt_fail_closed",
    type: "payment_intent.succeeded",
    data: {
      object: {
        id: "pi_fail_closed",
        amount_received: 5900,
        currency: "usd",
        metadata: { orderId: "11111111-1111-1111-1111-111111111111" },
      },
    },
  });

  const conektaRawBody = JSON.stringify({
    id: "evt_fail_closed_conekta",
    type: "order.paid",
    data: {
      object: {
        id: "ord_fail_closed",
        amount: 14500,
        currency: "mxn",
        metadata: { orderId: "22222222-2222-2222-2222-222222222222" },
      },
    },
  });

  it.each([
    ["missing", ""],
    ["blank", "   "],
    ["development-only default", "whsec_default_dev_secret"],
    ["development-only CI secret", "whsec_test_ci_secret"],
    ["development-only test secret", "whsec_test"],
    ["development-only literal", "test"],
  ])(
    "fails closed in deployed environments on %s Stripe verification material",
    (_label, secretValue) => {
      vi.stubEnv("NODE_ENV", "production");
      vi.stubEnv("STRIPE_WEBHOOK_SECRET", secretValue);

      // The provider being enabled or unconfigured must not matter: inbound
      // verification fails closed either way.
      expect(stripe.verifyWebhookSignature(rawBody, "t=1,v1=deadbeef")).toBe(false);
      expect(() =>
        stripe.parseWebhookEvent(
          rawBody,
          StripeAdapter.generateSignatureHeader(rawBody, secretValue.trim() || "whatever"),
        ),
      ).toThrow(WebhookValidationError);

      vi.stubEnv("STRIPE_SECRET_KEY", "sk_unconfigured_absent");
      expect(stripe.verifyWebhookSignature(rawBody, "t=1,v1=deadbeef")).toBe(false);
    },
  );

  it.each([
    ["missing", ""],
    ["blank", "   "],
    ["development-only default", "key_default_dev_secret"],
    ["development-only CI secret", "whsec_conekta_ci_secret"],
    ["development-only literal", "test"],
  ])(
    "fails closed in deployed environments on %s Conekta verification material",
    (_label, secretValue) => {
      vi.stubEnv("NODE_ENV", "production");
      vi.stubEnv("CONEKTA_WEBHOOK_SECRET", secretValue);
      vi.stubEnv("CONEKTA_SECRET_KEY", "");

      const signature = ConektaAdapter.generateSignatureHeader(
        conektaRawBody,
        secretValue.trim() || "whatever",
      );
      expect(conekta.verifyWebhookSignature(conektaRawBody, signature)).toBe(false);
      expect(() => conekta.parseWebhookEvent(conektaRawBody, signature)).toThrow(
        WebhookValidationError,
      );
    },
  );

  it("fails closed in deployed environments on development-only legacy CONEKTA_SECRET_KEY material", () => {
    vi.stubEnv("NODE_ENV", "production");
    vi.stubEnv("CONEKTA_WEBHOOK_SECRET", "");
    vi.stubEnv("CONEKTA_SECRET_KEY", "key_default_dev_secret");

    const signature = ConektaAdapter.generateSignatureHeader(
      conektaRawBody,
      "key_default_dev_secret",
    );
    expect(conekta.verifyWebhookSignature(conektaRawBody, signature)).toBe(false);
  });

  it("verifies real material in deployed environments whether or not the provider is enabled", () => {
    vi.stubEnv("NODE_ENV", "production");
    // Unconfigured provider: no STRIPE_SECRET_KEY, but real verification
    // material is honoured (inbound webhooks still arrive for it).
    vi.stubEnv("STRIPE_SECRET_KEY", "");
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_live_fixture_value");

    const header = StripeAdapter.generateSignatureHeader(rawBody, "whsec_live_fixture_value");
    expect(stripe.verifyWebhookSignature(rawBody, header)).toBe(true);
    expect(stripe.parseWebhookEvent(rawBody, header).status).toBe("succeeded");

    vi.stubEnv("STRIPE_SECRET_KEY", "sk_live_fixture_value");
    expect(stripe.verifyWebhookSignature(rawBody, header)).toBe(true);
  });

  it("refuses development-only material passed explicitly in deployed environments", () => {
    vi.stubEnv("NODE_ENV", "production");
    for (const devSecret of STRIPE_WEBHOOK_DEV_SECRETS) {
      const header = StripeAdapter.generateSignatureHeader(rawBody, devSecret);
      expect(stripe.verifyWebhookSignature(rawBody, header, devSecret)).toBe(false);
    }
    for (const devSecret of CONEKTA_WEBHOOK_DEV_SECRETS) {
      const signature = ConektaAdapter.generateSignatureHeader(conektaRawBody, devSecret);
      expect(conekta.verifyWebhookSignature(conektaRawBody, signature, devSecret)).toBe(false);
    }
  });

  it("accepts an explicit non-development secret in deployed environments (isolated fixtures)", () => {
    vi.stubEnv("NODE_ENV", "production");
    const fixtureSecret = "fixture_only_secret_not_development_material";
    const header = StripeAdapter.generateSignatureHeader(rawBody, fixtureSecret);
    expect(stripe.verifyWebhookSignature(rawBody, header, fixtureSecret)).toBe(true);

    const signature = ConektaAdapter.generateSignatureHeader(conektaRawBody, fixtureSecret);
    expect(conekta.verifyWebhookSignature(conektaRawBody, signature, fixtureSecret)).toBe(true);
  });

  it("keeps development fixtures working outside deployed environments", () => {
    vi.stubEnv("NODE_ENV", "test");
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "");
    vi.stubEnv("CONEKTA_WEBHOOK_SECRET", "");
    vi.stubEnv("CONEKTA_SECRET_KEY", "");

    // No material configured: the development default keeps a fresh clone
    // working with signed fixtures.
    const devHeader = StripeAdapter.generateSignatureHeader(rawBody, "whsec_default_dev_secret");
    expect(stripe.verifyWebhookSignature(rawBody, devHeader)).toBe(true);
    const devSignature = ConektaAdapter.generateSignatureHeader(
      conektaRawBody,
      "key_default_dev_secret",
    );
    expect(conekta.verifyWebhookSignature(conektaRawBody, devSignature)).toBe(true);

    // CI configures development-only values explicitly; those verify as-is.
    vi.stubEnv("STRIPE_WEBHOOK_SECRET", "whsec_test_ci_secret");
    const ciHeader = StripeAdapter.generateSignatureHeader(rawBody, "whsec_test_ci_secret");
    expect(stripe.verifyWebhookSignature(rawBody, ciHeader)).toBe(true);
  });
});

describe("Conekta webhook secret resolution (ISS-122)", () => {
  const adapter = new ConektaAdapter();
  const rawBody = JSON.stringify({ id: "evt_iss122_unit", type: "order.paid" });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("prefers CONEKTA_WEBHOOK_SECRET over CONEKTA_SECRET_KEY", () => {
    vi.stubEnv("CONEKTA_WEBHOOK_SECRET", "whsec_preferred_abc");
    vi.stubEnv("CONEKTA_SECRET_KEY", "key_legacy_xyz");

    const preferred = ConektaAdapter.generateSignatureHeader(rawBody, "whsec_preferred_abc");
    const legacy = ConektaAdapter.generateSignatureHeader(rawBody, "key_legacy_xyz");

    expect(adapter.verifyWebhookSignature(rawBody, preferred)).toBe(true);
    expect(adapter.verifyWebhookSignature(rawBody, legacy)).toBe(false);
  });

  it("falls back to CONEKTA_SECRET_KEY when CONEKTA_WEBHOOK_SECRET is unset", () => {
    vi.stubEnv("CONEKTA_WEBHOOK_SECRET", "");
    vi.stubEnv("CONEKTA_SECRET_KEY", "key_legacy_xyz");

    const legacy = ConektaAdapter.generateSignatureHeader(rawBody, "key_legacy_xyz");
    expect(adapter.verifyWebhookSignature(rawBody, legacy)).toBe(true);
  });

  it("uses the dev-only default when neither variable is set", () => {
    vi.stubEnv("CONEKTA_WEBHOOK_SECRET", "");
    vi.stubEnv("CONEKTA_SECRET_KEY", "");

    const devDefault = ConektaAdapter.generateSignatureHeader(rawBody, "key_default_dev_secret");
    expect(adapter.verifyWebhookSignature(rawBody, devDefault)).toBe(true);
  });

  it("an explicit secret parameter wins over environment resolution", () => {
    vi.stubEnv("CONEKTA_WEBHOOK_SECRET", "whsec_env_value");

    const explicit = ConektaAdapter.generateSignatureHeader(rawBody, "secret_explicit_param");
    expect(adapter.verifyWebhookSignature(rawBody, explicit, "secret_explicit_param")).toBe(true);
    expect(adapter.verifyWebhookSignature(rawBody, explicit)).toBe(false);
  });
});
