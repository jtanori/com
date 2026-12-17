import { localePath } from "@/i18n/paths";
import * as React from "react";
import Link from "next/link";
import { cn } from "@/lib/cn";
import { Alert } from "./alert";
import { Checkbox } from "./checkbox";
import { Label } from "./label";
import { focusRing } from "./control-styles";

export interface ConsentCheckboxProps {
  id: string;
  name?: string;
  locale: string;
  /** The complete acceptance sentence. Never interpolate a link into this label. */
  label: string;
  linkLabel: string;
  error?: string | null;
  onInvalid?: () => void;
  onClearError?: () => void;
  disabled?: boolean;
  testId?: string;
  className?: string;
}

/** Explicit privacy acceptance for contact and newsletter (ISS-127). The
 * notice is reachable by pointer or keyboard without changing the checkbox.
 * Consent is never preselected. The server still validates every submission. */
export function ConsentCheckbox({
  id,
  name = "consent",
  locale,
  label,
  linkLabel,
  error,
  onInvalid,
  onClearError,
  disabled,
  testId,
  className,
}: ConsentCheckboxProps) {
  const policyId = `${id}-policy`;
  const errorId = `${id}-error`;
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex items-start gap-inline">
        <Checkbox
          id={id}
          name={name}
          value="on"
          required
          disabled={disabled}
          invalid={Boolean(error)}
          aria-describedby={error ? `${policyId} ${errorId}` : policyId}
          onInvalid={onInvalid}
          onChange={(event) => {
            if (error && event.currentTarget.checked) onClearError?.();
          }}
          data-testid={testId}
          className="mt-0.5"
        />
        <div className="text-xs leading-relaxed">
          <Label
            htmlFor={id}
            required
            className="cursor-pointer text-xs leading-relaxed text-fg-muted"
          >
            {label}
          </Label>
          <Link
            id={policyId}
            href={localePath(locale, "/privacy")}
            className={cn(
              "block w-fit min-h-6 font-semibold text-fg-link underline underline-offset-2 hover:text-fg-link-hover",
              focusRing,
            )}
            data-testid="consent-privacy-link"
            target="_blank"
            rel="noopener noreferrer"
          >
            {linkLabel}
          </Link>
        </div>
      </div>
      {error && (
        <Alert id={errorId} tone="danger" live="assertive" className="p-2 text-xs">
          {error}
        </Alert>
      )}
    </div>
  );
}
