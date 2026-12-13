import { EmailSendResult, SendEmailOptions } from "./types";
import { EmailDeliveryError } from "./errors";

export async function sendResendEmail(
  options: SendEmailOptions,
  apiKey: string,
): Promise<EmailSendResult> {
  // Resolved by `EmailService.send` through the sender policy (ADR-034,
  // API-MAIL / GH-311), never read or defaulted here. The old
  // `"Commerce Starter <orders@commerce.local>"` fallback was a capture-only
  // address that could reach a production Resend request; the policy now fails
  // closed before this function is called.
  const fromEmail = options.from;
  if (!fromEmail || fromEmail.trim().length === 0) {
    throw new EmailDeliveryError(
      "Resend transport received no sender; EmailService.send must resolve one first (API-MAIL / GH-311)",
      { confirmed: true },
    );
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(15_000),
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      ...(options.idempotencyKey ? { "Idempotency-Key": options.idempotencyKey } : {}),
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [options.to],
      subject: options.subject,
      html: options.html,
      text: options.text,
      // Resend expects `reply_to`; omitted unless requested (ISS-167).
      ...(options.replyTo ? { reply_to: options.replyTo } : {}),
    }),
  });

  if (!response.ok) {
    const confirmed = response.status >= 400 && response.status < 500;
    let errorText = "";
    let readError: unknown;
    try {
      errorText = await response.text();
    } catch (error) {
      // A body-read failure must not turn a definite 4xx into an unknown
      // outcome; keep the status classification and preserve the read error.
      readError = error;
    }
    // The provider's response body is not echoed into the error: it can echo
    // the sender address, and this message reaches Next's error log.
    throw new EmailDeliveryError(`Resend API rejected the message (${response.status})`, {
      confirmed,
      cause: readError,
    });
  }

  const data = (await response.json()) as { id: string };
  return { id: data.id, provider: "resend", success: true };
}
