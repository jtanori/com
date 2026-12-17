"use client";

import React, { useState, useEffect } from "react";
import { useLocale, useTranslations } from "next-intl";
import { getAvailableBookingSlotsAction, reserveBookingSlotAction } from "@/app/actions/booking";
import { useCart } from "@/providers/cart-provider";

interface BookingSlotPickerProps {
  variantId: string;
  variantName: string;
  productTitle: string;
  priceInCents: number;
  /** Explicit denomination from the selected variant; no locale or USD fallback. */
  currency: string;
  sku?: string;
}

export function BookingSlotPicker({
  variantId,
  variantName,
  productTitle,
  priceInCents,
  currency,
  sku,
}: BookingSlotPickerProps) {
  const [slots, setSlots] = useState<Array<{ start: string; end: string }>>([]);
  const [selectedSlot, setSelectedSlot] = useState<{ start: string; end: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [reserving, setReserving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const t = useTranslations("BookingPicker");
  const locale = useLocale();

  const { addItem, openCartDrawer, currency: storeCurrency } = useCart();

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
      );
      if (mounted) {
        if (res.success) {
          setSlots(res.slots);
        } else {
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
    if (!selectedSlot) return;
    setReserving(true);
    setError(null);

    if (!storeCurrency || currency !== storeCurrency) {
      setError(t("currencyMismatch"));
      setReserving(false);
      return;
    }

    let bookingNumber: string | null = null;
    try {
      const fd = new FormData();
      fd.append("variantId", variantId);
      fd.append("start", selectedSlot.start);
      fd.append("end", selectedSlot.end);

      const reservation = await reserveBookingSlotAction(fd);
      if (!reservation.success || !reservation.bookingNumber || !reservation.bookingHandoff) {
        setError(t("reservationFailed"));
        return;
      }
      bookingNumber = reservation.bookingNumber;

      const added = await addItem({
        variantId,
        title: productTitle,
        variantName,
        sku: sku ?? variantId,
        unitPriceInCents: priceInCents,
        quantity: 1,
        currency,
        bookingNumber,
        bookingHandoff: reservation.bookingHandoff,
      });
      if (!added) {
        setError(t("cartAddFailed"));
        return;
      }

      openCartDrawer();
    } catch {
      // The cart action may have committed before its response was lost. Keep
      // the slot hold for reconciliation; never release it on an ambiguous result.
      setError(bookingNumber ? t("cartAddOutcomeUnknown") : t("reservationFailed"));
    } finally {
      setReserving(false);
    }
  };

  return (
    <div className="rounded-card border border-border-default/60 bg-surface-card p-5 mt-6">
      <h3 className="text-base font-semibold text-fg-default">{t("selectSessionTime")}</h3>
      <p className="text-xs text-fg-muted mt-1">{t("timesDisplayedUtc")}</p>

      {loading && <p className="text-sm text-fg-muted py-6">{t("loading")}</p>}
      {error && <p className="text-sm text-status-error py-2">{error}</p>}

      {!loading && slots.length === 0 && (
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
        disabled={!selectedSlot || reserving}
        onClick={handleBookNow}
        className="mt-5 w-full rounded-pill bg-brand-primary text-fg-on-brand py-3 text-sm font-medium hover:bg-brand-primary-hover disabled:opacity-50 transition-colors"
      >
        {reserving ? t("holdingSlot") : t("reserveAndAddToCart")}
      </button>
    </div>
  );
}
