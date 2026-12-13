import { afterEach, describe, it, expect, vi } from "vitest";
import { renderOrderConfirmationEmail } from "../../src/modules/email/templates/order-confirmation";

describe("Email Template Unit Tests", () => {
  it("renders order confirmation receipt HTML and plaintext accurately", () => {
    const rendered = renderOrderConfirmationEmail({
      orderNumber: "ORD-TEST-001",
      customerEmail: "user@example.com",
      currency: "USD",
      subtotalInCents: 5900,
      shippingInCents: 500,
      taxInCents: 944,
      totalInCents: 7344,
      items: [
        {
          productTitle: "Classic Commerce Hoodie",
          variantName: "Medium / Black",
          quantity: 1,
          unitPriceInCents: 5900,
          totalPriceInCents: 5900,
        },
      ],
      shippingAddress: {
        fullName: "Jane Doe",
        line1: "123 Market St",
        city: "San Francisco",
        state: "CA",
        postalCode: "94105",
        country: "US",
      },
    });

    expect(rendered.subject).toContain("ORD-TEST-001");
    expect(rendered.html).toContain("ORD-TEST-001");
    expect(rendered.html).toContain("Classic Commerce Hoodie");
    expect(rendered.html).toContain("$59.00");
    expect(rendered.html).toContain("$73.44");
    expect(rendered.text).toContain("Total: $73.44");
  });
});

describe("Mailpit transport payload (ISS-167)", () => {
  const originalFetch = globalThis.fetch;
  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  function captureFetch(response: unknown) {
    const calls: Array<{ url: string; init: RequestInit }> = [];
    globalThis.fetch = (async (url: string, init: RequestInit) => {
      calls.push({ url: String(url), init });
      return {
        ok: true,
        status: 200,
        json: async () => response,
        text: async () => "",
      } as unknown as Response;
    }) as typeof fetch;
    return calls;
  }

  it("puts a bare address in From and the visitor in ReplyTo", async () => {
    const { sendMailpitEmail } = await import("../../src/modules/email/mailpit");
    const calls = captureFetch({ ID: "msg-1" });

    await sendMailpitEmail({
      to: "inbox@shop.test",
      from: '"Store" <inbox@shop.test>',
      replyTo: "ada@buyer.test",
      subject: "[Contact] Delayed order",
      html: "<p>hi</p>",
      text: "hi",
    });

    const body = JSON.parse(String(calls[0]!.init.body)) as Record<string, unknown>;
    // Regression: passing `"Store" <addr>` straight through produced an
    // unusable From on the wire; the transport must extract the address.
    expect(body.From).toMatchObject({ Email: "inbox@shop.test", Name: "Store" });
    expect(body.ReplyTo).toEqual([{ Email: "ada@buyer.test" }]);
    expect(JSON.stringify(body.From)).not.toContain("ada@buyer.test");
  });

  it("omits ReplyTo when the caller does not ask for it", async () => {
    const { sendMailpitEmail } = await import("../../src/modules/email/mailpit");
    const calls = captureFetch({ ID: "msg-2" });

    // GH-311: the transport no longer invents a sender; the service resolves
    // one through the sender policy and passes it in.
    await sendMailpitEmail({
      to: "buyer@test",
      from: "orders@commerce.local",
      subject: "Order",
      html: "<p>x</p>",
    });

    const body = JSON.parse(String(calls[0]!.init.body)) as Record<string, unknown>;
    expect("ReplyTo" in body).toBe(false);
  });
});

/**
 * ISS-182 / G-S08 + API-MAIL / GH-311: the sender address is an admin setting.
 *
 * Before G-S08 the transports read `process.env.EMAIL_FROM` directly, so an
 * operator could save a sender in the configuration screen and mail would keep
 * using the env value. GH-311 added the other half: the resolved value must
 * pass the sender policy against the selected transport, so resolution order
 * (explicit option > stored setting > env seed > fallback) and *provenance*
 * both matter. A resolved value alone is not a decision.
 *
 * The module is mocked because `settings/service` is `server-only` and reaches
 * the real database client; the policy itself is pure and is covered by
 * `email-sender.test.ts`.
 */
function mockSettings(
  impl: () => Promise<Map<string, { key: string; value: unknown; source: string }>>,
) {
  vi.doMock("@/modules/settings/service", () => ({
    getResolvedSettings: vi.fn(impl),
    getSetting: vi.fn(async () => undefined),
  }));
}

function mockMailpit(send: (options: { from?: string; replyTo?: string }) => Promise<unknown>) {
  vi.doMock("../../src/modules/email/mailpit", () => ({ sendMailpitEmail: vi.fn(send) }));
}

const configuredSender = (value: unknown, source = "stored") =>
  new Map([["email.fromAddress", { key: "email.fromAddress", value, source }]]);

describe("Email sender resolution (ISS-182, extended by GH-311)", () => {
  afterEach(() => {
    vi.doUnmock("@/modules/settings/service");
    vi.doUnmock("../../src/modules/email/mailpit");
    vi.unstubAllEnvs();
    // With isolate: false, the cached EmailService still holds the mocked transport.
    vi.resetModules();
  });

  it("passes the sender resolved from settings through to the transport", async () => {
    const calls: string[] = [];
    vi.resetModules();
    mockSettings(async () => configuredSender("Store <hello@store.test>"));
    mockMailpit(async (options) => {
      calls.push(String(options.from));
      return { success: true, provider: "mailpit" };
    });
    vi.stubEnv("RESEND_API_KEY", "");

    const { EmailService } = await import("../../src/modules/email/service");
    await new EmailService().send({ to: "a@b.test", subject: "s", html: "<p>x</p>" });

    expect(calls).toEqual(["Store <hello@store.test>"]);
  });

  it("keeps an explicitly supplied sender rather than the setting", async () => {
    const calls: string[] = [];
    vi.resetModules();
    mockSettings(async () => configuredSender("Store <hello@store.test>"));
    mockMailpit(async (options) => {
      calls.push(String(options.from));
      return { success: true, provider: "mailpit" };
    });
    vi.stubEnv("RESEND_API_KEY", "");

    const { EmailService } = await import("../../src/modules/email/service");
    await new EmailService().send({
      from: "Override <o@store.test>",
      to: "a@b.test",
      subject: "s",
      html: "<p>x</p>",
    });

    expect(calls).toEqual(["Override <o@store.test>"]);
  });

  it("still captures when the settings layer fails, using the local capture sender", async () => {
    vi.resetModules();
    const send = vi.fn(async () => ({ success: true, provider: "mailpit" }));
    mockSettings(async () => {
      throw new Error("db down");
    });
    mockMailpit(send);
    vi.stubEnv("RESEND_API_KEY", "");

    const { EmailService } = await import("../../src/modules/email/service");
    await new EmailService().send({ to: "a@b.test", subject: "s", html: "<p>x</p>" });

    // Capture cannot deliver, so the local default is honest here (AC-01).
    expect(send).toHaveBeenCalledTimes(1);
    expect((send.mock.calls[0] as unknown as [{ from?: string }])[0].from).toBe(
      "orders@commerce.local",
    );
  });

  it("refuses to deliver through Resend when the settings layer fails (AC-01)", async () => {
    vi.resetModules();
    const send = vi.fn();
    mockSettings(async () => {
      throw new Error("db down");
    });
    vi.doMock("../../src/modules/email/resend", () => ({ sendResendEmail: vi.fn() }));
    vi.stubEnv("RESEND_API_KEY", "re_live");
    vi.stubEnv("EMAIL_PROVIDER", "resend");

    const { EmailService } = await import("../../src/modules/email/service");
    await expect(
      new EmailService().send({ to: "a@b.test", subject: "s", html: "<p>x</p>" }),
    ).rejects.toThrow(/sender/i);
    expect(send).not.toHaveBeenCalled();

    vi.doUnmock("../../src/modules/email/resend");
  });

  it("refuses the capture-only fallback on Resend even without a read failure (AC-01)", async () => {
    vi.resetModules();
    const sendResend = vi.fn();
    mockSettings(async () => configuredSender("orders@commerce.local", "fallback"));
    vi.doMock("../../src/modules/email/resend", () => ({ sendResendEmail: sendResend }));
    vi.stubEnv("RESEND_API_KEY", "re_live");
    vi.stubEnv("EMAIL_PROVIDER", "resend");

    const { EmailService } = await import("../../src/modules/email/service");
    await expect(
      new EmailService().send({ to: "a@b.test", subject: "s", html: "<p>x</p>" }),
    ).rejects.toThrow(/capture-only/i);
    expect(sendResend).not.toHaveBeenCalled();

    vi.doUnmock("../../src/modules/email/resend");
  });

  it("never puts an unusable Reply-To on the wire (GH-311)", async () => {
    const seen: Array<string | undefined> = [];
    vi.resetModules();
    mockSettings(async () => configuredSender("Store <hello@store.test>"));
    mockMailpit(async (options) => {
      seen.push(options.replyTo);
      return { success: true, provider: "mailpit" };
    });
    vi.stubEnv("RESEND_API_KEY", "");
    vi.stubEnv("EMAIL_REPLY_TO", "not-an-address");

    const { EmailService } = await import("../../src/modules/email/service");
    await new EmailService().send({ to: "a@b.test", subject: "s", html: "<p>x</p>" });

    expect(seen).toEqual([undefined]);
  });
});
