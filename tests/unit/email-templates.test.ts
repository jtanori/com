import { describe, expect, it } from "vitest";
import {
  renderBookingEmail,
  type BookingEmailType,
} from "@/modules/email/templates/booking-lifecycle";
import {
  contactNotificationSubject,
  renderContactNotificationEmail,
} from "@/modules/email/templates/contact-notification";
import { renderContactAcknowledgmentEmail } from "@/modules/email/templates/contact-acknowledgment";
import { contactReplySubject, renderContactReplyEmail } from "@/modules/email/templates/contact-reply";
import { renderOrderConfirmationEmail } from "@/modules/email/templates/order-confirmation";
import { escapeAttr, escapeHtml, safeHttpUrl, sanitizeHeader } from "@/modules/email/templates/html";

/**
 * API-MAIL / GH-311 AC-03: the four extracted renderers plus the two
 * pre-existing templates, asserted on subject, plain text **and** HTML.
 *
 * The subjects for booking mail are asserted against the exact strings the
 * integration suite matches (`tests/integration/booking-email.test.ts`), so the
 * extraction is proven to be behaviour-preserving for clean input while the
 * escaping and header-safety assertions cover hostile input.
 */

const start = new Date("2026-04-02T15:00:00.000Z");
const end = new Date("2026-04-02T16:00:00.000Z");

const HOSTILE = '<script>alert("x")</script> & \'quotes\'';

describe("GH-311 AC-03: booking lifecycle renderer", () => {
  const types: BookingEmailType[] = [
    "booking_confirmed",
    "booking_rescheduled",
    "booking_cancelled",
    "booking_reminder_24h",
    "booking_reminder_1h",
  ];

  it("keeps the delivered subjects byte-identical", () => {
    const expected: Record<BookingEmailType, string> = {
      booking_confirmed: "Booking confirmed (BK-20260402-ABC123)",
      booking_rescheduled: "Booking rescheduled (BK-20260402-ABC123)",
      booking_cancelled: "Booking cancelled (BK-20260402-ABC123)",
      booking_reminder_24h: "Reminder: session in 24 hours (BK-20260402-ABC123)",
      booking_reminder_1h: "Reminder: session in 1 hour (BK-20260402-ABC123)",
    };
    for (const type of types) {
      const rendered = renderBookingEmail({
        type,
        recipientName: "Ada",
        bookingNumber: "BK-20260402-ABC123",
        scheduledStartAt: start,
        scheduledEndAt: end,
      });
      expect(rendered.subject, type).toBe(expected[type]);
    }
  });

  it("renders both optional links when present and omits them when absent", () => {
    const withLinks = renderBookingEmail({
      type: "booking_confirmed",
      recipientName: "Ada",
      bookingNumber: "BK-1",
      scheduledStartAt: start,
      scheduledEndAt: end,
      meetingUrl: "https://meet.jit.si/cs-BK-1-abcd",
      voiceOnlyUrl: "https://meet.jit.si/cs-BK-1-abcd?config.startWithVideoMuted=true",
    });
    expect(withLinks.text).toContain("Video: https://meet.jit.si/cs-BK-1-abcd");
    expect(withLinks.text).toContain("Voice only:");
    expect(withLinks.html).toContain('<a href="https://meet.jit.si/cs-BK-1-abcd">');

    const withoutLinks = renderBookingEmail({
      type: "booking_cancelled",
      recipientName: "Ada",
      bookingNumber: "BK-1",
      scheduledStartAt: start,
      scheduledEndAt: end,
      meetingUrl: null,
      voiceOnlyUrl: null,
    });
    expect(withoutLinks.text).not.toContain("Video:");
    expect(withoutLinks.html).not.toContain("<a ");
  });

  it("escapes the recipient name and refuses non-http links", () => {
    const rendered = renderBookingEmail({
      type: "booking_confirmed",
      recipientName: HOSTILE,
      bookingNumber: "BK-1",
      scheduledStartAt: start,
      scheduledEndAt: end,
      meetingUrl: "javascript:alert(1)",
    });
    expect(rendered.html).not.toContain("<script>");
    expect(rendered.html).toContain("&lt;script&gt;");
    expect(rendered.html).not.toContain("javascript:");
    expect(rendered.text).toContain("When:");
  });
});

describe("GH-311 AC-03: contact notification renderer", () => {
  it("neutralises CRLF in the visitor-supplied subject", () => {
    const subject = contactNotificationSubject({
      name: "Ada",
      email: "ada@buyer.test",
      subject: "Delayed order\r\nBcc: victim@evil.test",
      orderNumber: "ORD-1",
      message: "hi",
    });
    expect(subject).not.toMatch(/[\r\n]/);
    expect(subject).toBe("[Contact] Delayed order Bcc: victim@evil.test (ORD-1)");
  });

  it("keeps the default subject and the order suffix", () => {
    expect(contactNotificationSubject({ name: "A", email: "a@b.test", message: "x" })).toBe(
      "[Contact] Storefront Inquiry",
    );
    expect(
      contactNotificationSubject({
        name: "A",
        email: "a@b.test",
        subject: "Delayed order",
        orderNumber: "ORD-123",
        message: "x",
      }),
    ).toBe("[Contact] Delayed order (ORD-123)");
  });

  it("escapes every field and keeps line breaks in the body", () => {
    const rendered = renderContactNotificationEmail({
      name: HOSTILE,
      email: "ada@buyer.test",
      message: "line one\nline two <b>bold</b>",
    });
    expect(rendered.html).not.toContain("<script>");
    expect(rendered.html).toContain("&lt;script&gt;");
    expect(rendered.html).toContain("line one<br/>line two &lt;b&gt;bold&lt;/b&gt;");
    // Plain text is not HTML, so the markup must survive verbatim there.
    expect(rendered.text).toContain("<b>bold</b>");
  });
});

describe("GH-311 AC-03: contact acknowledgment and staff reply", () => {
  it("greets with the first name, escapes it, and carries the order reference", () => {
    const rendered = renderContactAcknowledgmentEmail({
      name: `${HOSTILE} Smith`,
      orderNumber: "ORD-9",
      storeName: "Commerce Starter",
    });
    expect(rendered.subject).toBe("We received your message — Commerce Starter");
    expect(rendered.text).toContain("about ORD-9");
    expect(rendered.html).not.toContain("<script>");
  });

  it("replies in thread and renders staff text as text, never markup", () => {
    const rendered = renderContactReplyEmail({
      originalSubject: "Delivery\r\nBcc: evil@test",
      body: "Thanks!\n<b>not bold</b>",
    });
    expect(rendered.subject).toBe("Re: Delivery Bcc: evil@test");
    expect(rendered.html).toBe("<p>Thanks!<br/>&lt;b&gt;not bold&lt;/b&gt;</p>");
    expect(rendered.text).toBe("Thanks!\n<b>not bold</b>");
    expect(contactReplySubject(null)).toBe("Re: your message");
  });
});

describe("GH-311 AC-03: pre-existing templates escape their inputs", () => {
  it("escapes product, option and address fields in the order confirmation", () => {
    const rendered = renderOrderConfirmationEmail({
      orderNumber: 'ORD-"1"',
      customerEmail: "buyer@example.test",
      currency: "USD",
      subtotalInCents: 1000,
      taxInCents: 0,
      shippingInCents: 0,
      totalInCents: 1000,
      items: [
        {
          productTitle: HOSTILE,
          variantName: HOSTILE,
          quantity: 1,
          unitPriceInCents: 1000,
          totalPriceInCents: 1000,
          optionsSnapshot: [
            { optionName: HOSTILE, valueLabel: HOSTILE, priceDeltaInCents: 0 },
          ],
        },
      ],
      shippingAddress: {
        fullName: HOSTILE,
        line1: HOSTILE,
        city: HOSTILE,
        state: HOSTILE,
        postalCode: HOSTILE,
        country: HOSTILE,
      },
    });
    expect(rendered.html).not.toContain("<script>");
    expect(rendered.html).toContain("&lt;script&gt;");
    // The plain-text alternative is intentionally unescaped: it is not HTML.
    expect(rendered.text).toContain("<script>");
  });
});

describe("GH-311: shared HTML helpers", () => {
  it("escapes the five significant characters", () => {
    expect(escapeHtml(`<&>"'`)).toBe("&lt;&amp;&gt;&quot;&#39;");
    expect(escapeAttr(`" onmouseover="x`)).toBe("&quot; onmouseover=&quot;x");
  });

  it("collapses control characters in headers and preserves internal spaces", () => {
    expect(sanitizeHeader("A\r\nB\tC")).toBe("A B C");
    expect(sanitizeHeader("  spaced  out  ")).toBe("spaced out");
    expect(sanitizeHeader("nothing to do")).toBe("nothing to do");
  });

  it("accepts only absolute http(s) URLs", () => {
    expect(safeHttpUrl("https://meet.jit.si/room")).toBe("https://meet.jit.si/room");
    expect(safeHttpUrl("javascript:alert(1)")).toBeUndefined();
    expect(safeHttpUrl("data:text/html,<script>")).toBeUndefined();
    expect(safeHttpUrl("/relative")).toBeUndefined();
    expect(safeHttpUrl(null)).toBeUndefined();
  });
});
