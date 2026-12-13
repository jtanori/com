import { sanitizeHeader, textToBreaks } from "./html";

/**
 * Staff reply to a visitor's enquiry (API-MAIL / GH-311, AC-03).
 *
 * Extracted from `replyToContactMessage`, which built the subject and the HTML
 * inline around the send. It was the only one of the four renderers that
 * already stripped CR/LF from its subject; the rule now lives in one place
 * (`sanitizeHeader`) instead of being a good habit in one function.
 *
 * The body is written by staff and stored verbatim (`normalizeStaffBody` trims
 * and bounds it). It is rendered as escaped text with `<br/>` breaks — never
 * as HTML — so a pasted signature or a customer quote cannot inject markup.
 */

export interface ContactReplyData {
  /** The visitor's original subject, already trimmed by the inbound schema. */
  originalSubject?: string | null;
  body: string;
}

export interface RenderedEmail {
  subject: string;
  text: string;
  html: string;
}

export function contactReplySubject(originalSubject: string | null | undefined): string {
  return sanitizeHeader(`Re: ${originalSubject?.trim() || "your message"}`);
}

export function renderContactReplyEmail(data: ContactReplyData): RenderedEmail {
  return {
    subject: contactReplySubject(data.originalSubject),
    text: data.body,
    html: `<p>${textToBreaks(data.body)}</p>`,
  };
}
