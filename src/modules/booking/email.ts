import { emailService } from "@/modules/email/service";
import {
  renderBookingEmail,
  type BookingEmailType,
} from "@/modules/email/templates/booking-lifecycle";

export interface BookingEmailNotification {
  type: BookingEmailType;
  recipientEmail: string;
  recipientName: string;
  bookingNumber: string;
  scheduledStartAt: Date;
  scheduledEndAt: Date;
  meetingUrl?: string;
  voiceOnlyUrl?: string;
}

/**
 * Sends one booking lifecycle notification (ISS-103).
 *
 * Composition lives in `modules/email/templates/booking-lifecycle.ts` since
 * API-MAIL / GH-311: this function resolves the recipient and calls the
 * service, and it is deliberately the only thing it still does.
 */
export async function sendBookingEmail(notification: BookingEmailNotification): Promise<void> {
  const rendered = renderBookingEmail({
    type: notification.type,
    recipientName: notification.recipientName,
    bookingNumber: notification.bookingNumber,
    scheduledStartAt: notification.scheduledStartAt,
    scheduledEndAt: notification.scheduledEndAt,
    meetingUrl: notification.meetingUrl,
    voiceOnlyUrl: notification.voiceOnlyUrl,
  });

  await emailService.send({
    to: notification.recipientEmail,
    subject: rendered.subject,
    text: rendered.text,
    html: rendered.html,
  });
}
