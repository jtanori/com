"use client";

import { localePath } from "@/i18n/paths";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useCart } from "@/providers/cart-provider";

type ClearCartAction = () => Promise<{ ok: boolean }>;

/** Clear an incompatible cart on the server, then reconcile any remaining lines. */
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
  const { clearCart, refreshCart } = useCart();
  const [pending, setPending] = useState(false);
  const [failed, setFailed] = useState(false);

  const clear = async () => {
    if (pending) return;
    setPending(true);
    setFailed(false);
    try {
      const result = await clearCartAction();
      if (!result.ok) {
        setFailed(true);
        return;
      }
      clearCart();
      router.replace(localePath(locale, "/cart"));
      router.refresh();
    } catch {
      // A missing reply does not prove failure. Check before offering another clear.
      setFailed(true);
      await refreshCart();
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
