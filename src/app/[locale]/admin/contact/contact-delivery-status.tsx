import { AdminStatusBadge } from "@/components/surfaces/admin/admin-status-badge";

export function ContactDeliveryStatus({
  status,
  attemptId,
  acknowledgmentStatus,
  legacyAcknowledgment = false,
  labels,
}: {
  status: string;
  attemptId: string | null;
  acknowledgmentStatus: string;
  legacyAcknowledgment?: boolean;
  labels: { pending: string; failed: string; status: string; acknowledgment: string };
}) {
  return (
    <>
      {attemptId || status === "pending" ? (
        <AdminStatusBadge status="delivery_pending" tone="warning" label={labels.pending} />
      ) : status === "failed" ? (
        <AdminStatusBadge
          status="notification_failed"
          tone="warning"
          label={labels.failed}
          data-testid="contact-notification-failed"
        />
      ) : (
        <span className="text-2xs text-fg-subtle">
          {labels.status}: {status}
        </span>
      )}
      {acknowledgmentStatus === "pending" && !legacyAcknowledgment && (
        <span className="text-2xs text-fg-subtle">
          {labels.acknowledgment}: {labels.pending}
        </span>
      )}
    </>
  );
}
