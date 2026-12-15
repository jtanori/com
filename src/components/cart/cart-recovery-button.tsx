"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useCart } from "@/providers/cart-provider";
import type { CartResponseSnapshot } from "@/modules/cart/types";

type ClearCartAction = () => Promise<{ ok: boolean; cart?: CartResponseSnapshot | null }>;

/** Clears an incompatible server cart, then removes its display-only drawer copy. */
export function CartRecoveryButton({
  locale,
  label,
  failedLabel,
  clearCartAction,
}: {
  locale: string;
  label: string;
  failedLabel: string;
  clearCartAction: ClearCartAction;
}) {
  const router = useRouter();
  const { acceptCartSnapshot, refreshCart } = useCart();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  const reconcileAfterClear = async (broadcast: boolean): Promise<boolean> => {
    const refreshed = await refreshCart({ broadcast, refreshRoute: false });
    if (!refreshed) return false;
    router.replace(`/${locale}/cart`);
    router.refresh();
    return true;
  };

  const clear = async () => {
    if (pending) return;
    setPending(true);
    setFailed(false);
    try {
      const result = await clearCartAction();
      const hasSnapshot = Boolean(result.cart);
      if (result.cart) acceptCartSnapshot(result.cart);
      setFailed(!(await reconcileAfterClear(!hasSnapshot)));
    } catch {
      // A lost reply may follow a committed clear; only an authoritative read
      // can establish the current state, so retain the last confirmed view if it fails.
      setFailed(!(await reconcileAfterClear(true)));
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="space-y-2">
      <Button type="button" onClick={clear} disabled={pending} loading={pending}>
        {label}
      </Button>
      {failed && (
        <p role="alert" className="text-sm text-status-error">
          {failedLabel}
        </p>
      )}
    </div>
  );
}
