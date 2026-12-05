"use client";

import React, { useEffect, useState } from "react";
import { customerCancelBookingAction } from "@/app/actions/booking";

interface CustomerSessionActionsProps {
  bookingNumber: string;
  status: string;
  scheduledStartAt: string;
  meetingUrl?: string | null;
}

export function CustomerSessionActions({ bookingNumber, status, scheduledStartAt, meetingUrl }: CustomerSessionActionsProps) {
  const [cancelling, setCancelling] = useState(false);
  const [done, setDone] = useState(false);

  // `Date.now()` during render is impure: server and client can disagree about
  // whether the 24h window has passed, which is a hydration mismatch on the one
  // control that matters here. Start unmounted, then compute once after mount.
  // (The rule wants an initialiser that returns false on first render; this is
  // that, expressed as a mount flag because the value depends on the clock.)
  const [canCancel, setCanCancel] = useState(false);
  useEffect(() => {
    const start = new Date(scheduledStartAt);
    const cancellable = status === "confirmed" || status === "pending";
    // eslint-disable-next-line react-hooks/set-state-in-effect -- mount-time clock read, see above
    setCanCancel(cancellable && start.getTime() - Date.now() > 24 * 60 * 60 * 1000);
  }, [scheduledStartAt, status]);

  const handleCancel = async () => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;
    setCancelling(true);
    const res = await customerCancelBookingAction(bookingNumber, "Cancelled by customer");
    if (res.success) {
      setDone(true);
    } else {
      alert(res.error || "Failed to cancel booking");
    }
    setCancelling(false);
  };

  if (done || status === "cancelled") {
    return <span className="text-xs text-destructive font-mono">Cancelled</span>;
  }

  return (
    <div className="flex items-center gap-3">
      {meetingUrl && status === "confirmed" && (
        <a
          href={meetingUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center px-3 py-1.5 rounded-full bg-primary text-primary-foreground text-xs font-medium hover:opacity-90"
        >
          Join Meeting
        </a>
      )}
      {canCancel && (
        <button
          type="button"
          disabled={cancelling}
          onClick={handleCancel}
          className="text-xs text-muted hover:text-destructive underline disabled:opacity-50"
        >
          {cancelling ? "Cancelling..." : "Cancel"}
        </button>
      )}
    </div>
  );
}
