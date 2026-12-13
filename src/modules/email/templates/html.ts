/**
 * Shared HTML/text helpers for the transactional templates (API-MAIL / GH-311).
 *
 * Five modules had their own copy of the same five-line `escapeHtml`. Copies of
 * a security primitive drift: the one that is edited is the one you looked at,
 * and the four you did not edit keep the bug. They now share this module.
 *
 * ## What is escaped where
 *
 * - `escapeHtml` — element text.
 * - `escapeAttr` — a value inside a quoted attribute (`href="…"`, `title="…"`).
 *   Same replacement set, named separately so a reviewer can see the intent and
 *   a future `&`-only change does not silently weaken attributes.
 * - `sanitizeHeader` — a subject or display name. Mail headers are line-based,
 *   so CR/LF are the injection primitive; they are removed rather than escaped.
 * - `textToBreaks` — plain text rendered into HTML: escape first, then turn
 *   newlines into `<br/>` so the text cannot be interpreted as markup.
 */

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

/** Escapes text for an HTML element body. */
export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => HTML_ESCAPES[character]!);
}

/**
 * Escapes text for a quoted attribute value.
 *
 * Identical replacements to `escapeHtml`; kept as its own name because
 * attributes have an extra failure mode (a `"` closing the attribute and
 * starting an event handler) that a reviewer should see the code address.
 */
export function escapeAttr(value: string): string {
  return escapeHtml(value);
}

// eslint-disable-next-line no-control-regex
const HEADER_CONTROL_CHARACTERS = /[\u0000-\u001F\u007F]+/g;

/**
 * Collapses control characters (CR/LF included) into single spaces so a value
 * cannot start a new header line, and trims the result.
 *
 * Used for every subject and display name. A subject is not HTML, so escaping
 * is the wrong tool: the attack is a second header, not a tag.
 */
export function sanitizeHeader(value: string): string {
  return value
    .replace(HEADER_CONTROL_CHARACTERS, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
}

/** Escapes plain text and converts its newlines into `<br/>` elements. */
export function textToBreaks(value: string): string {
  return escapeHtml(value).replace(/\r?\n/g, "<br/>");
}

/**
 * Only links that can be clicked safely are rendered as anchors.
 *
 * Meeting links come from configuration (`JITSI_BASE_URL`) and from the
 * persisted booking row; `javascript:` or `data:` in an `href` would execute in
 * a mail client that renders HTML. Anything that is not absolute http(s) is
 * rendered as plain text instead of being silently dropped, so the recipient
 * still sees that a link exists.
 */
export function safeHttpUrl(value: string | null | undefined): string | undefined {
  if (!value) return undefined;
  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}
