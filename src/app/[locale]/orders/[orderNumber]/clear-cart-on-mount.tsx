"use client";

import { useEffect } from "react";
import { useCart } from "@/providers/cart-provider";

/** Reconciles the checkout-cleared snapshot without hiding later cart lines. */
export default function ReconcileCartOnMount() {
  const { refreshCart } = useCart();

  useEffect(() => {
    void refreshCart({ broadcast: true });
  }, [refreshCart]);

  return null;
}
