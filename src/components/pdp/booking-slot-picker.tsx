"use client";

import React, { useState, useEffect, useRef, useContext } from "react";
import { useLocale, useTranslations } from "next-intl";
import { getAvailableBookingSlotsAction, reserveBookingSlotAction } from "@/app/actions/booking";
import { Alert } from "@/components/ui/alert";
import { useCart } from "@/providers/cart-provider";
import { BookingOptions } from "./pdp-booking";

interface BookingSlotPickerProps {
  variantId: string;
  variantName: string;
  productTitle: string;
  priceInCents: number;
  /** Explicit denomination from the selected variant; no locale or USD fallback. */
  currency: string;
  sku?: string;
}

export function BookingSlotPicker({ variantId, currency }: BookingSlotPickerProps) {
  const [slots, setSlots] = useState<Array<{ start: string; end: string }>>([]);
  const [selectedSlot, setSelectedSlot] = useState<{ start: string; end: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const selectedOptions = useContext(BookingOptions);
  const pending = useRef(false);
  const [reserving, setReserving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const t = useTranslations("BookingPicker");
  const locale = useLocale();

  const { addItemDetailed, currency: storeCurrency, isUpdating, isSynchronized } = useCart();

  useEffect(() => {
    let mounted = true;
    async function load() {
      setLoading(true);
      setError(null);
      const now = new Date();
      const end = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
      const res = await getAvailableBookingSlotsAction(
        variantId,
        now.toISOString(),
        end.toISOString(),
      ).catch(() => null);
      if (mounted) {
        if (res?.success) {
          setSlots(res.slots);
        } else {
          setSlots([]);
          setError(t("loadFailed"));
        }
        setLoading(false);
      }
    }
    load();
    return () => {
      mounted = false;
    };
  }, [variantId, t]);

  const handleSelectSlot = (slot: { start: string; end: string }) => {
    setSelectedSlot(slot);
    setError(null);
  };

  const handleBookNow = async () => {
    if (!selectedSlot || !selectedOptions || pending.current || isUpdating || !isSynchronized) return;
    setError(null);

    if (!storeCurrency || currency !== storeCurrency) {
      setError(t("currencyMismatch"));
      return;
    }

    pending.current = true;
    setReserving(true);
    let reserved = false;
    try {
      const fd = new FormData();
      fd.append("variantId", variantId);
      fd.append("start", selectedSlot.start);
      fd.append("end", selectedSlot.end);

      const reservation = await reserveBookingSlotAction(fd);
      if (!reservation.success || !reservation.bookingNumber) {
        if (reservation.code === "not_found") setSlots([]);
        if (reservation.code === "reservation_unknown" || reservation.code === "not_found") {
          setSelectedSlot(null);
        }
        setError(
          t(
            reservation.code === "authentication_required"
              ? "signInRequired"
              : reservation.code === "not_found"
                ? "variantUnavailable"
                : reservation.code === "reservation_unknown"
                  ? "reservationUnknown"
                  : "reservationFailed",
          ),
        );
        return;
      }
      reserved = true;
      setSelectedSlot(null);
      const result = await addItemDetailed({
        variantId,
        quantity: 1,
        bookingNumber: reservation.bookingNumber,
        selectedOptions,
      });
      if (!result.ok) {
        // A verified cart rollback and a confirmed release are distinct. Never
        // suggest a second reservation if the original may still be held.
        setError(
          t(
            result.code === "booking_cart_add_failed"
              ? result.holdReleased
                ? "cartAddFailed"
                : "releaseUnknown"
              : "cartAddOutcomeUnknown",
          ),
        );
      }
      if (result.ok || !result.holdReleased) {
        setSlots((current) => current.filter((slot) => slot.start !== selectedSlot.start));
      }
    } catch {
      setSelectedSlot(null);
      setError(t(reserved ? "cartAddOutcomeUnknown" : "reservationUnknown"));
    } finally {
      pending.current = false;
      setReserving(false);
    }
  };

  return (
    <div className="rounded-card border border-border-default/60 bg-surface-card p-5 mt-6">
      <h3 className="text-base font-semibold text-fg-default">{t("selectSessionTime")}</h3>
      <p className="text-xs text-fg-muted mt-1">{t("timesDisplayedUtc")}</p>

      {loading && <p className="text-sm text-fg-muted py-6">{t("loading")}</p>}
      {error && (
        <Alert live="assertive" tone="danger">
          {error}
        </Alert>
      )}

      {!loading && !error && slots.length === 0 && (
        <p className="text-sm text-fg-muted py-4">{t("noAvailableSessions")}</p>
      )}

      {!loading && slots.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4 max-h-56 overflow-y-auto p-1">
          {slots.map((s) => {
            const date = new Date(s.start);
            const timeStr = date.toLocaleTimeString(locale, {
              hour: "2-digit",
              minute: "2-digit",
              timeZone: "UTC",
            });
            const dateStr = date.toLocaleDateString(locale, {
              month: "short",
              day: "numeric",
              timeZone: "UTC",
            });
            const isSelected = selectedSlot?.start === s.start;

            return (
              <button
                key={s.start}
                type="button"
                aria-pressed={isSelected}
                disabled={reserving}
                onClick={() => handleSelectSlot(s)}
                className={`flex flex-col items-center justify-center p-2.5 rounded-control border text-xs transition-colors ${
                  isSelected
                    ? "border-brand-primary bg-brand-primary/10 text-brand-primary font-medium"
                    : "border-border-default hover:bg-surface-muted/30 text-fg-default"
                }`}
              >
                <span>{dateStr}</span>
                <span className="font-semibold text-sm">{timeStr}</span>
              </button>
            );
          })}
        </div>
      )}

      <button
        type="button"
        disabled={!selectedSlot || !selectedOptions || reserving || isUpdating || !isSynchronized}
        onClick={handleBookNow}
        className="mt-5 w-full rounded-pill bg-brand-primary text-fg-on-brand py-3 text-sm font-medium hover:bg-brand-primary-hover disabled:opacity-50 transition-colors"
      >
        {reserving ? t("holdingSlot") : t("reserveAndAddToCart")}
      </button>
    </div>
  );
}
