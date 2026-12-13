import { escapeAttr, escapeHtml, safeHttpUrl, sanitizeHeader } from "./html";

/**
 * Booking lifecycle email (API-MAIL / GH-311, AC-03).
 *
 * Extracted from `modules/booking/email.ts`, which built the subject, the plain
 * text and the HTML inline next to the send. The renderer is pure so the
 * escaping, the optional meeting links and the header safety are testable
 * without a transport, a database, or Mailpit.
 *
 * The subjects are byte-identical to the pre-extraction strings
 * (`tests/integration/booking-email.test.ts` matches them exactly), because a
 * template refactor is not a licence to change what a customer sees.
 */

export type BookingEmailType =
  | "booking_confirmed"
  | "booking_rescheduled"
  | "booking_cancelled"
  | "booking_reminder_24h"
  | "booking_reminder_1h";

export interface BookingEmailData {
  type: BookingEmailType;
  recipientName: string;
  bookingNumber: string;
  scheduledStartAt: Date;
  scheduledEndAt: Date;
  meetingUrl?: string | null;
  voiceOnlyUrl?: string | null;
}

export interface RenderedEmail {
  subject: string;
  text: string;
  html: string;
}

const SUBJECTS: Record<BookingEmailType, string> = {
  booking_confirmed: "Booking confirmed",
  booking_rescheduled: "Booking rescheduled",
  booking_cancelled: "Booking cancelled",
  booking_reminder_24h: "Reminder: session in 24 hours",
  booking_reminder_1h: "Reminder: session in 1 hour",
};

/** One optional link, as text and as HTML. Omitted entirely when unusable. */
function linkSection(label: string, raw: string | null | undefined) {
  const href = safeHttpUrl(raw);
  if (!href) return { text: "", html: "" };
  return {
    text: `${label}: ${href}`,
    html: `<p>${escapeHtml(label)}: <a href="${escapeAttr(href)}">${escapeHtml(href)}</a></p>`,
  };
}

export function renderBookingEmail(data: BookingEmailData): RenderedEmail {
  const subjectBase = SUBJECTS[data.type];
  const when = `${data.scheduledStartAt.toUTCString()} - ${data.scheduledEndAt.toUTCString()}`;
  const links = [
    linkSection("Video", data.meetingUrl),
    linkSection("Voice only", data.voiceOnlyUrl),
  ];

  return {
    // The booking number is generated (`BK-<date>-<hex>`), never customer text,
    // but it goes through the header sanitiser like every other subject so the
    // rule has no exceptions to remember.
    subject: sanitizeHeader(`${subjectBase} (${data.bookingNumber})`),
    text: [
      `Hi ${data.recipientName},`,
      "",
      `${subjectBase} - booking ${data.bookingNumber}`,
      `When: ${when}`,
      ...links.map((link) => link.text).filter(Boolean),
    ].join("\n"),
    html:
      `<p>Hi ${escapeHtml(data.recipientName)},</p>` +
      `<p><strong>${escapeHtml(subjectBase)}</strong> - booking <code>${escapeHtml(data.bookingNumber)}</code></p>` +
      `<p>When: ${escapeHtml(when)}</p>` +
      links.map((link) => link.html).join(""),
  };
}
