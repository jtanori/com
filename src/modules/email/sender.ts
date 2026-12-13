import type { EmailTransport } from "./transport";

/**
 * Sender identity policy (API-MAIL / GH-311, AC-01 and AC-02).
 *
 * ## The defect this closes
 *
 * The sender is an admin setting (`email.fromAddress`, ADR-034) resolved from
 * the database with an environment seed. Three different things could reach a
 * provider as `From`:
 *
 *  - the configured value, when it existed and validated;
 *  - the registry *fallback* `orders@commerce.local` — which is what an absent
 *    value and (usually) a failed read both look like, because
 *    `getStoredConfiguration()` swallows a database error and returns `{}`;
 *  - the transport defaults in `resend.ts` / `mailpit.ts`, which were the same
 *    local address again.
 *
 * Nothing separated "capture locally" from "deliver to a customer", so a
 * production deployment with no usable sender would ask Resend to send *from*
 * `.local` and only find out from a provider rejection (or a silent drop).
 *
 * ## The rule
 *
 * One pure function decides, from the transport that was already selected
 * (ADR-036) and the sender's resolved provenance:
 *
 *   - **Resend** — the sender must be present, parse as one mailbox, contain no
 *     header-breaking characters, and be on a deliverable domain. Anything else
 *     is a controlled pre-send failure, raised *before* any provider request.
 *   - **Mailpit** — capture cannot deliver, so the local default stays usable.
 *
 * It is pure so the matrix is unit-testable without a database, a network, or
 * an environment: the caller passes `{ transport, value, source, readFailed }`
 * and gets `{ from }` or `{ problem, detail }`.
 *
 * ## Why `.local` is refused rather than merely unverified
 *
 * `.local`, `.test`, `.invalid` and `.example` are reserved (RFC 2606 / RFC
 * 6761). No public CA or mailbox provider accepts them, so a Resend request
 * carrying one cannot deliver *even if the API key and domain are perfect*.
 * Treating that as "configured" is the exact confusion between capture and
 * delivery this ticket exists to remove. A domain is capture-only when it is
 * one of those TLDs, has no dot at all (`orders@localhost`), or is a bare
 * dotless host.
 */

/** Where a resolved sender value came from (`settings/values.ts` provenance). */
export type SenderSource = "stored" | "env" | "fallback" | "explicit";

export interface SenderResolutionInput {
  /** The transport already chosen for this send. */
  transport: EmailTransport;
  /** Resolved `email.fromAddress`, or a caller-supplied `from`. */
  value: string | null | undefined;
  /** Provenance of `value`; `explicit` is a per-message override. */
  source: SenderSource;
  /** True when the settings layer threw while resolving the value. */
  readFailed?: boolean;
}

export type SenderProblem =
  /** No value at all (absent setting and no fallback). */
  | "missing"
  /** The settings layer failed and no explicit sender was supplied. */
  | "settings_unavailable"
  /** Not a single `addr` or `Name <addr>` mailbox. */
  | "malformed"
  /** CR, LF, NUL or another control character in the header value. */
  | "unsafe_characters"
  /** Present and well-formed, but on a domain that cannot receive public mail. */
  | "local_domain";

export interface SenderResolution {
  /** The `From` header value to use. Present only when the send may proceed. */
  from?: string;
  /** Machine-readable reason the send must not proceed. */
  problem?: SenderProblem;
  /** Operator-readable explanation. Never contains an address. */
  detail?: string;
}

/** Reserved / non-public TLDs that no provider will deliver to. */
const CAPTURE_ONLY_TLDS = [".local", ".localhost", ".test", ".invalid", ".example"] as const;

/** Local development sender used only by the capture transport. */
export const LOCAL_CAPTURE_SENDER = "orders@commerce.local";

/**
 * Control characters that cannot appear in a header value. `\t` is excluded
 * deliberately: it is legal header whitespace and some clients send it.
 */
// eslint-disable-next-line no-control-regex
const HEADER_UNSAFE = /[\u0000-\u0008\u000A-\u001F\u007F]/;

/**
 * Characters that cannot appear in a display name.
 *
 * Angle brackets delimit the address, so a name containing them produces a
 * header with two addresses in it; `validateSender` rejects that as
 * `malformed`. A double quote would close the quoted string the same way. The
 * brand name is developer-supplied configuration (`src/config/brand.ts`), not
 * visitor input — but "a fork renamed the store and its contact notifications
 * stopped sending" is not an acceptable failure for a rename, so the name is
 * made safe rather than used as a reason to refuse the message.
 */
// eslint-disable-next-line no-control-regex
const DISPLAY_NAME_UNSAFE = /[<>"\u0000-\u001F\u007F]+/g;

/**
 * Makes a display name safe for a `From` header.
 *
 * Strips the characters that would terminate or split the mailbox, collapses
 * the whitespace that removal leaves behind, and falls back to `Store` when
 * nothing survives. The address is never altered.
 */
export function sanitizeDisplayName(name: string | null | undefined): string {
  const cleaned = (name ?? "")
    .replace(DISPLAY_NAME_UNSAFE, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
  return cleaned.length > 0 ? cleaned : "Store";
}

/**
 * Builds a `Name <addr>` sender header from a store name and address.
 *
 * This is the shape every notification in the product uses for `From`. It is
 * built here, next to the validator, so the name is sanitised by construction
 * and the result is guaranteed to parse — the previous inline version in
 * `modules/contact/service.ts` interpolated the raw brand name, so a fork named
 * `A <B> Store` produced a two-address header that the sender policy (correctly)
 * refused as malformed.
 */
export function formatSender(name: string | null | undefined, email: string): string {
  return `${sanitizeDisplayName(name)} <${email.trim()}>`;
}

/** `Name <addr@host>` or a bare `addr@host`. Deliberately permissive on the name. */
const FORMATTED_MAILBOX = /^(.*?)<([^<>]+)>\s*$/;
/** One `@`, a non-empty local part, and a dotted host with no whitespace. */
const BARE_MAILBOX = /^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/;

export interface ParsedMailbox {
  /** The bare address. */
  email: string;
  /** Display name, when the source was formatted. */
  name?: string;
}

/**
 * Splits `"Name" <addr@host>` or a bare address into its parts.
 *
 * Moved here from `mailpit.ts` (GH-311), which needed it because passing a
 * formatted header straight into a structured `From` field produced an
 * unusable sender. The same parse now serves the sender policy, so the two
 * cannot disagree about what a sender is.
 */
export function parseMailbox(input: string): ParsedMailbox {
  const trimmed = input.trim();
  const formatted = FORMATTED_MAILBOX.exec(trimmed);
  if (formatted) {
    const name = formatted[1]!
      .trim()
      .replace(/^"(.*)"$/, "$1")
      .trim();
    const email = formatted[2]!.trim();
    return name ? { email, name } : { email };
  }
  return { email: trimmed };
}

/** True when a domain can only ever be captured, never delivered publicly. */
export function isCaptureOnlyDomain(email: string): boolean {
  const at = email.lastIndexOf("@");
  if (at < 0) return true;
  const domain = email
    .slice(at + 1)
    .trim()
    .toLowerCase()
    .replace(/\.$/, "");
  if (!domain.includes(".")) return true;
  return CAPTURE_ONLY_TLDS.some((tld) => domain === tld.slice(1) || domain.endsWith(tld));
}

/**
 * Validates one sender value and returns the mailbox it names.
 *
 * This is the single definition of "a usable sender". The settings schema, the
 * runtime policy and the tests all ask this function rather than re-deriving a
 * regex, so a value the admin form accepts is exactly a value the transport can
 * address.
 */
export function validateSender(
  value: string | null | undefined,
): { ok: true; mailbox: ParsedMailbox; formatted: string } | { ok: false; problem: SenderProblem } {
  if (typeof value !== "string" || value.trim().length === 0) {
    return { ok: false, problem: "missing" };
  }
  if (HEADER_UNSAFE.test(value)) return { ok: false, problem: "unsafe_characters" };

  const mailbox = parseMailbox(value);
  if (!BARE_MAILBOX.test(mailbox.email)) return { ok: false, problem: "malformed" };
  // A display name may not smuggle a second angle-bracketed address.
  if (/[<>]/.test(mailbox.name ?? "")) return { ok: false, problem: "malformed" };

  return { ok: true, mailbox, formatted: value.trim() };
}

/**
 * Strips header-breaking characters from a `Reply-To` value.
 *
 * Returns `undefined` when the value cannot be repaired into a single mailbox,
 * which the caller treats as "send without Reply-To". A visitor-supplied or
 * misconfigured `Reply-To` must never fail the message: unlike `From`, it does
 * not decide whether the mail is deliverable.
 */
export function sanitizeReplyTo(value: string | null | undefined): string | undefined {
  if (typeof value !== "string") return undefined;
  // Cut at the first control character rather than splicing it out with a
  // space: `a@b.test\r\nBcc: c@d.test` must become `a@b.test`, not a string that
  // the userinfo-less validator then rejects wholesale.
  const firstControl = value.search(HEADER_UNSAFE);
  const head = (firstControl >= 0 ? value.slice(0, firstControl) : value).trim();
  if (head.length === 0) return undefined;
  const validated = validateSender(head);
  return validated.ok ? validated.mailbox.email : undefined;
}

/** Operator-readable reason, phrased without the offending address. */
function problemDetail(problem: SenderProblem, transport: EmailTransport): string {
  switch (problem) {
    case "settings_unavailable":
      return "email.fromAddress could not be read and no sender was supplied; refusing to send from a capture-only default (set EMAIL_FROM or retry once the database is reachable)";
    case "missing":
      return `email.fromAddress is empty; ${transport} requires a configured, verified sender in production`;
    case "malformed":
      return "email.fromAddress is not a single mailbox (expected `addr@domain` or `Name <addr@domain>`); a malformed sender is refused before any provider request";
    case "unsafe_characters":
      return "email.fromAddress contains control characters, which cannot appear in a mail header";
    case "local_domain":
      return "email.fromAddress is on a reserved/capture-only domain (.local/.test/.invalid/.example or a dotless host); Resend cannot deliver from it. Configure the verified store address";
  }
}

/**
 * Decides the `From` value for one send, or why there must not be one.
 *
 * Fails closed for the delivering transport and stays permissive for capture.
 * The caller raises the failure as `EmailDeliveryError({ confirmed: true })`
 * so a rejected pre-send outcome stays distinguishable from an uncertain one.
 */
export function resolveSenderIdentity(input: SenderResolutionInput): SenderResolution {
  const { transport, source } = input;

  // A failed read only matters when nothing else supplied a sender. An explicit
  // per-message value (contact notifications) or a stored value does not.
  if (input.readFailed && (source === "fallback" || !input.value)) {
    if (transport === "mailpit") {
      return { from: LOCAL_CAPTURE_SENDER };
    }
    return {
      problem: "settings_unavailable",
      detail: problemDetail("settings_unavailable", transport),
    };
  }

  const validated = validateSender(input.value);

  if (!validated.ok) {
    if (transport === "mailpit") {
      // Capture: the local default is honest here — nothing is delivered, and
      // the Mailpit UI is where a developer looks. Never reached for Resend.
      return { from: LOCAL_CAPTURE_SENDER };
    }
    return { problem: validated.problem, detail: problemDetail(validated.problem, transport) };
  }

  if (transport !== "mailpit" && isCaptureOnlyDomain(validated.mailbox.email)) {
    return { problem: "local_domain", detail: problemDetail("local_domain", transport) };
  }

  return { from: validated.formatted };
}
