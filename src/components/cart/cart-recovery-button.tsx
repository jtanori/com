"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { clearCartAction } from "@/app/actions/commerce";
import { Button } from "@/components/ui/button";
import { useCart } from "@/providers/cart-provider";

/** Clears an incompatible server cart, then removes its display-only drawer copy. */
export function CartRecoveryButton({
  locale,
  label,
  failedLabel,
}: {
  locale: string;
  label: string;
  failedLabel: string;
}) {
  const router = useRouter();
  const { clearCart } = useCart();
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
      router.replace(`/${locale}/cart`);
      router.refresh();
    } catch {
      // Keep the local drawer untouched unless the server clear committed.
      setFailed(true);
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
