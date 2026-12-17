"use client";

import React, { useState, useTransition } from "react";
import { useLocale, useTranslations } from "next-intl";
import { featureFlags } from "@/config/features";
import {
  subscribeNewsletterAction,
  type NewsletterSubscribeResult,
} from "@/app/actions/newsletter";
import { cn } from "@/lib/cn";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { NativeHiddenInput } from "@/components/ui/hidden-input";
import { ConsentCheckbox } from "@/components/ui/consent-checkbox";

/**
 * Landing newsletter signup (ISS-114, Phase 2).
 *
 * Submits to `subscribeNewsletterAction` (server action → `newsletter_subscribers`
 * with case-insensitive dedupe + honeypot). Respects the
 * `featureFlags.enableNewsletter` flag (SEO-AC-05) and renders
 * subscribed / duplicate / invalid / error states from i18n copy (en + es-MX).
 */
export function NewsletterSection() {
  const t = useTranslations("Home");
  const locale = useLocale();
  const [result, setResult] = useState<NewsletterSubscribeResult | null>(null);
  const [pending, startTransition] = useTransition();

  if (!featureFlags.enableNewsletter) return null;

  // `resubscribed` is an explicit opt-back-in over a previous unsubscribe, so it
  // gets the welcome copy rather than the "already on the list" one.
  const isSuccess = result?.status === "subscribed" || result?.status === "resubscribed";
  const isDuplicate = result?.status === "duplicate";
  const consentRequired = result?.status === "consent_required";
  const isError =
    result?.status === "invalid" || result?.status === "error" || result?.status === "rate_limited";

  return (
    <section
      data-testid="newsletter-section"
      className="border-t border-border-subtle bg-surface-card py-16"
    >
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-fg-default">{t("newsletterTitle")}</h2>
        <p className="mt-2 text-sm text-fg-muted">{t("newsletterSubtitle")}</p>

        {isSuccess || isDuplicate ? (
          <p
            role="status"
            className={cn(
              "mt-6 text-sm font-semibold",
              isSuccess ? "text-status-success-fg bg-status-success-bg" : "text-fg-default",
            )}
          >
            {isSuccess ? t("newsletterSuccess") : t("newsletterDuplicate")}
          </p>
        ) : (
          <form
            onSubmit={(event) => {
              event.preventDefault();
              const form = event.currentTarget;
              const formData = new FormData(form);
              startTransition(async () => {
                setResult(await subscribeNewsletterAction(formData, locale));
              });
            }}
            className="mx-auto mt-6 max-w-md space-y-3"
          >
            {/* Honeypot: visually hidden, off-screen, skipped by assistive tech.
                Bots that fill it get a silent drop server-side (SEO-AC-04). */}
            <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
              <label htmlFor="newsletter-website">Website</label>
              <input
                id="newsletter-website"
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                defaultValue=""
              />
            </div>
            <NativeHiddenInput name="source" value="footer" />
            <div className="flex gap-2">
              <Input
                type="email"
                name="email"
                data-testid="newsletter-email-input"
                required
                disabled={pending}
                placeholder={t("newsletterPlaceholder")}
                aria-label={t("newsletterPlaceholder")}
                aria-describedby={isError ? "newsletter-email-error" : undefined}
                invalid={isError}
                className="min-w-0 flex-1"
              />
              <Button type="submit" data-testid="newsletter-submit" disabled={pending}>
                {pending ? t("newsletterPending") : t("newsletterButton")}
              </Button>
            </div>
            {/* Explicit consent (ISS-127 AC-05): the server rejects a signup
                without it, and the privacy version accepted is stored on the
                row. Reading the notice is separate from accepting it. */}
            <ConsentCheckbox
              id="newsletter-consent"
              testId="newsletter-consent"
              locale={locale}
              disabled={pending}
              label={t("newsletterConsentLabel")}
              linkLabel={t("newsletterConsentLink")}
              error={consentRequired ? t("newsletterConsentRequired") : null}
              onInvalid={() => setResult({ status: "consent_required" })}
              onClearError={() => setResult(null)}
              className="text-left"
            />
          </form>
        )}

        {isError && (
          <Alert tone="danger" live="assertive" id="newsletter-email-error" className="mt-3">
            {result?.status === "invalid" ? t("newsletterInvalid") : t("newsletterError")}
          </Alert>
        )}
      </div>
    </section>
  );
}
