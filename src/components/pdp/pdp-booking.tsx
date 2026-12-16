"use client";

import { createContext, type ReactNode } from "react";
import type { SelectedOptionsInput } from "@/modules/catalog/types";

/** The server supplies the picker slot. Pass the current client selection
 * through its region, not prices or a second set of customization controls.
 * null means the shopper cannot reserve the current selection yet. */
export const BookingOptions = createContext<SelectedOptionsInput | null>({});

export function PdpBooking({
  children,
  selectedOptions = {},
}: {
  children?: ReactNode;
  selectedOptions?: SelectedOptionsInput | null;
}) {
  if (!children) return null;
  return (
    <section data-surface="pdp-booking">
      <BookingOptions.Provider value={selectedOptions}>{children}</BookingOptions.Provider>
    </section>
  );
}
