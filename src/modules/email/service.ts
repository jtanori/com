import { eq } from "drizzle-orm";
import { db } from "../../infrastructure/db/client";
import { orders, orderItems, orderAddresses, users } from "../../infrastructure/db/schema";
import { EmailSendResult, SendEmailOptions } from "./types";
import { sendMailpitEmail } from "./mailpit";
import { sendResendEmail } from "./resend";
import { deliver, resolveEmailTransport } from "./transport";
import { EmailDeliveryError } from "./errors";
import { renderOrderConfirmationEmail } from "./templates/order-confirmation";
import { resolveSenderIdentity, sanitizeReplyTo, type SenderSource } from "./sender";
import { getResolvedSettings } from "@/modules/settings/service";

/**
 * Deployment-wide Reply-To default (ISS-127). Contact notifications pass their
 * own value and are unaffected; this only fills the gap for transactional mail
 * where a customer reply should reach the store rather than a no-reply mailbox.
 */
function defaultReplyTo(): string | undefined {
  const configured = process.env.EMAIL_REPLY_TO?.trim();
  return configured && configured.length > 0 ? configured : undefined;
}

export class EmailService {
  /**
   * Sends one email.
   *
   * ## Sender resolution (API-MAIL / GH-311)
   *
   * The sender is an operator-editable setting (ADR-034), so it is resolved
   * from the database with its **provenance** rather than as a bare value:
   * a stored `orders@commerce.local`, an absent value and a failed read all
   * used to look the same, and each fell back to a capture-only address that
   * the delivering transport would happily put on a Resend request.
   *
   * `resolveSenderIdentity` now decides against the transport that was already
   * selected: Resend fails closed (`confirmed: true`, so contact delivery keeps
   * its retryable pre-send classification) *before* any provider request;
   * Mailpit, which captures rather than delivers, keeps the local default.
   */
  async send(options: SendEmailOptions): Promise<EmailSendResult> {
    // Selection first: the sender policy keys off what will actually happen,
    // not off `NODE_ENV` (the staging Mailpit escape hatch must stay usable).
    const decision = resolveEmailTransport();
    if (!decision.transport) {
      throw new EmailDeliveryError(`Email cannot be delivered: ${decision.detail}`, {
        confirmed: true,
      });
    }

    const configured = options.from
      ? { value: options.from, source: "explicit" as SenderSource, readFailed: false }
      : await this.resolveConfiguredSender();

    const sender = resolveSenderIdentity({
      transport: decision.transport,
      value: configured.value,
      source: configured.source,
      readFailed: configured.readFailed,
    });
    if (!sender.from) {
      throw new EmailDeliveryError(`Email sender rejected: ${sender.detail}`, {
        confirmed: true,
      });
    }

    // ISS-127: an explicit `replyTo` always wins (contact notifications set the
    // visitor's address); otherwise `EMAIL_REPLY_TO` supplies a store default so
    // a transactional message can be answered without guessing. Either way it
    // is header-sanitised, and an unusable value is omitted rather than failing
    // a message that is otherwise deliverable (GH-311).
    const replyTo = sanitizeReplyTo(options.replyTo ?? defaultReplyTo());
    const resolved: SendEmailOptions = {
      ...options,
      from: sender.from,
      ...(replyTo ? { replyTo } : {}),
    };

    return deliver(decision.transport, resolved, {
      resendApiKey: process.env.RESEND_API_KEY,
      sendMailpit: sendMailpitEmail,
      sendResend: sendResendEmail,
    });
  }

  /**
   * The configured sender and where it came from.
   *
   * Reads the resolved setting map rather than `getSetting`, because the
   * policy needs provenance: `fallback` is the registry default (a capture-only
   * address), while `stored`/`env` are operator decisions that still have to
   * pass the sender validator.
   *
   * A database outage normally surfaces as `fallback` provenance rather than a
   * throw (`getStoredConfiguration` degrades to `{}`), which the local-domain
   * rule already refuses for the delivering transport. The `catch` here covers
   * the case where the settings layer itself fails.
   */
  private async resolveConfiguredSender(): Promise<{
    value: string | undefined;
    source: SenderSource;
    readFailed: boolean;
  }> {
    try {
      const resolved = await getResolvedSettings();
      const entry = resolved.get("email.fromAddress");
      if (!entry) return { value: undefined, source: "fallback", readFailed: false };
      return {
        value: typeof entry.value === "string" ? entry.value : undefined,
        source: entry.source,
        readFailed: false,
      };
    } catch {
      return { value: undefined, source: "fallback", readFailed: true };
    }
  }

  async sendOrderConfirmation(orderId: string): Promise<EmailSendResult | null> {
    const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1);
    if (!order) return null;

    let customerEmail = order.guestEmail;
    if (!customerEmail && order.userId) {
      const [user] = await db.select().from(users).where(eq(users.id, order.userId)).limit(1);
      customerEmail = user?.email ?? null;
    }

    if (!customerEmail) return null;

    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));
    const addresses = await db
      .select()
      .from(orderAddresses)
      .where(eq(orderAddresses.orderId, order.id));
    const shippingAddress = addresses.find((a) => a.type === "shipping") ?? null;

    const template = renderOrderConfirmationEmail({
      orderNumber: order.orderNumber,
      customerEmail,
      currency: order.currency,
      subtotalInCents: order.subtotalInCents,
      taxInCents: order.taxInCents,
      shippingInCents: order.shippingInCents,
      totalInCents: order.totalInCents,
      items,
      shippingAddress,
    });

    return this.send({
      to: customerEmail,
      subject: template.subject,
      html: template.html,
      text: template.text,
    });
  }
}

export const emailService = new EmailService();
