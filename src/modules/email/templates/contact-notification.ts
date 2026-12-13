import { escapeHtml, sanitizeHeader, textToBreaks } from "./html";

/**
 * Store notification for a storefront enquiry (API-MAIL / GH-311, AC-03).
 *
 * Extracted from `modules/contact/service.ts`. The payload contract is
 * unchanged apart from the body: `From` is the store, `To` is the contact
 * inbox, `Reply-To` is the visitor (F-S02 — never the reverse). Sender
 * selection stays in `contactNotificationPayload`, which passes the store
 * identity in; this module renders copy only.
 *
 * ## Subject safety
 *
 * The visitor supplies the subject. `ContactMessageSchema` trims its edges but
 * keeps interior characters, so `Delayed\r\nBcc: victim@example.test` reached
 * the header builder intact. Every subject now passes `sanitizeHeader`, which
 * collapses CR/LF into spaces; the same rule the staff-reply path already
 * applied.
 */

export interface ContactNotificationData {
  name: string;
  email: string;
  subject?: string | null;
  orderNumber?: string | null;
  message: string;
}

export interface RenderedEmail {
  subject: string;
  text: string;
  html: string;
}

export const CONTACT_NOTIFICATION_SUBJECT_PREFIX = "[Contact]";

export function contactNotificationSubject(data: ContactNotificationData): string {
  const subject = sanitizeHeader(data.subject?.trim() || "Storefront Inquiry");
  const orderSuffix = data.orderNumber ? ` (${sanitizeHeader(data.orderNumber)})` : "";
  return `${CONTACT_NOTIFICATION_SUBJECT_PREFIX} ${subject}${orderSuffix}`;
}

export function renderContactNotificationEmail(data: ContactNotificationData): RenderedEmail {
  return {
    subject: contactNotificationSubject(data),
    text: [
      `Name: ${data.name}`,
      `Email: ${data.email}`,
      `Order: ${data.orderNumber || "N/A"}`,
      "",
      data.message,
    ].join("\n"),
    html:
      `<p><strong>Name:</strong> ${escapeHtml(data.name)}</p>` +
      `<p><strong>Email:</strong> ${escapeHtml(data.email)}</p>` +
      `<p><strong>Order:</strong> ${escapeHtml(data.orderNumber || "N/A")}</p>` +
      `<p>${textToBreaks(data.message)}</p>`,
  };
}
