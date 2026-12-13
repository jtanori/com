import { EmailSendResult, SendEmailOptions } from "./types";
import { parseMailbox } from "./sender";
import { EmailDeliveryError } from "./errors";

/**
 * Splits `"Name" <addr@host>` into the two fields Mailpit's API expects.
 *
 * Passing the formatted header straight into `From.Email` produced an unusable
 * sender (`"Store" <inbox@shop.test>` as the *address*), so every contact
 * notification was rejected. Accepts a bare address too.
 *
 * Re-exported from the sender policy (GH-311) so the parse has one definition:
 * `modules/email/sender.ts` is the single place that decides what a mailbox is.
 */
export const parseSender = parseMailbox;

export async function sendMailpitEmail(options: SendEmailOptions): Promise<EmailSendResult> {
  const mailpitUrl = process.env.MAILPIT_URL || "http://localhost:8026";
  // The sender address is an admin setting (ADR-034); `EmailService.send`
  // resolves it through the sender policy (GH-311) and passes it in. Reading
  // EMAIL_FROM here would bypass the database override, and a local default
  // here would let a capture-only address reach a delivering transport.
  const fromEmail = options.from;
  if (!fromEmail || fromEmail.trim().length === 0) {
    throw new EmailDeliveryError(
      "Mailpit transport received no sender; EmailService.send must resolve one first (API-MAIL / GH-311)",
      { confirmed: true },
    );
  }
  // The resolved setting may still be a formatted `"Name" <addr>` header, which
  // must be split before it reaches Mailpit's structured From field (ISS-167).
  const sender = parseMailbox(fromEmail);

  const payload = {
    From: { Email: sender.email, ...(sender.name ? { Name: sender.name } : {}) },
    To: [{ Email: options.to, Name: options.to }],
    Subject: options.subject,
    HTML: options.html,
    Text: options.text || options.html.replace(/<[^>]*>?/gm, ""),
    // Only sent when a caller asks for it (ISS-167 contact notifications);
    // omitting the key keeps every existing payload byte-identical.
    ...(options.replyTo ? { ReplyTo: [{ Email: parseMailbox(options.replyTo).email }] } : {}),
  };

  const response = await fetch(`${mailpitUrl}/api/v1/send`, {
    method: "POST",
    signal: AbortSignal.timeout(15_000),
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Mailpit HTTP send error (${response.status}): ${errorText}`);
  }

  const data = (await response.json()) as { ID: string };
  return { id: data.ID, provider: "mailpit", success: true };
}

export async function getMailpitMessages(limit?: number) {
  const mailpitUrl = process.env.MAILPIT_URL || "http://localhost:8026";
  const query = limit ? `?limit=${encodeURIComponent(limit)}` : "";
  const res = await fetch(`${mailpitUrl}/api/v1/messages${query}`);
  if (!res.ok) return { total: 0, messages: [] };
  return (await res.json()) as {
    total: number;
    messages: Array<{ ID: string; Subject: string; To: Array<{ Address: string }> }>;
  };
}

/**
 * Fetches one message's full body from Mailpit (the list endpoint above
 * returns summaries only). Used by integration tests to assert delivered
 * content (ISS-103 booking lifecycle emails).
 */
export async function getMailpitMessage(id: string) {
  const mailpitUrl = process.env.MAILPIT_URL || "http://localhost:8026";
  const res = await fetch(`${mailpitUrl}/api/v1/message/${encodeURIComponent(id)}`);
  if (!res.ok) return null;
  return (await res.json()) as {
    ID: string;
    Subject: string;
    ReplyTo?: Array<{ Address: string }>;
    Text?: string;
    HTML?: string;
  };
}
