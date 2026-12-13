import { escapeHtml, sanitizeHeader } from "./html";

/**
 * Visitor acknowledgment — "we received your message" (API-MAIL / GH-311).
 *
 * Extracted from `modules/contact/service.ts`. Separate from the store
 * notification by contract: the two have independent delivery state, and this
 * one carries no internal notes and no staff-only fields.
 *
 * The greeting uses the first whitespace-delimited token of the submitted name.
 * That is intentional and pre-existing (a full name reads oddly after
 * "Thanks for getting in touch,"), and it is escaped.
 */

export interface ContactAcknowledgmentData {
  name: string;
  orderNumber?: string | null;
  storeName: string;
}

export interface RenderedEmail {
  subject: string;
  text: string;
  html: string;
}

export function contactAcknowledgmentSubject(storeName: string): string {
  return sanitizeHeader(`We received your message — ${storeName}`);
}

export function renderContactAcknowledgmentEmail(data: ContactAcknowledgmentData): RenderedEmail {
  const storeName = data.storeName;
  const greeting = data.name.split(/\s+/)[0] || "there";
  const reference = data.orderNumber ? ` about ${data.orderNumber}` : "";
  const firstParagraph = `Thanks for getting in touch, ${greeting}.`;
  const secondParagraph =
    `We have received your message${reference} and ` +
    `a member of the team will reply as soon as possible. If you need to add anything, ` +
    `reply to this email and it will reach us.`;
  const signOff = `— ${storeName}`;

  return {
    subject: contactAcknowledgmentSubject(storeName),
    text: `${firstParagraph}\n\n${secondParagraph}\n\n${signOff}`,
    html:
      `<p>${escapeHtml(firstParagraph)}</p>` +
      `<p>${escapeHtml(secondParagraph)}</p>` +
      `<p>${escapeHtml(signOff)}</p>`,
  };
}
