"use client";

import { useActionState, useEffect, useRef, useState, type ChangeEvent } from "react";
import { useTranslations } from "next-intl";
import type { CheckoutFieldError } from "@/app/actions/commerce";
import Link from "next/link";
import { localePath } from "@/i18n/paths";
import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LegalConsent } from "@/components/consent/legal-consent";
import { CartFeedback } from "@/components/cart/cart-feedback";
import { useCart } from "@/providers/cart-provider";
import { Money } from "@/components/ui/money";

export interface CheckoutFormLabels {
  contact: string;
  email: string;
  shipping: string;
  fullName: string;
  addressLine1: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  acceptTerms: string;
  acceptPrivacy: string;
  readTerms: string;
  readPrivacy: string;
  orderSubtotal: string;
  placeOrder: string;
}

export interface CheckoutFormProps {
  action: (previous: CheckoutFieldError | null, data: FormData) => Promise<CheckoutFieldError>;
  locale: string;
  labels: CheckoutFormLabels;
  demoNotice?: string;
  subtotalInCents: number;
  currency: string;
  checkoutBlocked: boolean;
  /** Fresh attempts only: retirement doesn't invalidate an existing order. */
  inactiveSku?: string;
}

export function CheckoutForm({
  action,
  locale,
  labels,
  demoNotice,
  subtotalInCents,
  currency,
  checkoutBlocked,
  inactiveSku,
}: CheckoutFormProps) {
  const t = useTranslations("Checkout");
  const { isUpdating, needsRefresh, notifyCartChanged } = useCart();
  const [result, submit, pending] = useActionState(action, null);
  useEffect(() => {
    if (!pending) return;
    // A server redirect hands the tab to the hosted provider, possibly with
    // no return visit. Invalidate peers at navigation, not at submission
    // (before consumption). Never transmit the URL or infer what was bought.
    const departure = new AbortController();
    const notify = () => {
      departure.abort();
      notifyCartChanged();
    };
    // Some browsers skip beforeunload. Signal at most once on either event.
    window.addEventListener("beforeunload", notify, { signal: departure.signal });
    window.addEventListener("pagehide", notify, { signal: departure.signal });
    return () => departure.abort();
  }, [pending, notifyCartChanged]);
  const retired = inactiveSku ?? (result?.fieldError === "variant" ? result.sku : undefined);
  const country = useRef<HTMLInputElement>(null);
  const review = useRef<HTMLAnchorElement>(null);
  const [invalid, setInvalid] = useState(false);
  // A resolved action resets uncontrolled inputs. Keep only these editable
  // fields in this mounted form, never in the URL, browser storage or the
  // action result. LegalConsent is still unchecked by default on every attempt.
  const [values, setValues] = useState({
    email: "",
    fullName: "",
    line1: "",
    city: "",
    state: "",
    postalCode: "",
    country: "",
  });

  function bind(name: keyof typeof values) {
    return {
      name,
      value: values[name],
      onChange(event: ChangeEvent<HTMLInputElement>) {
        const value = event.currentTarget.value;
        setValues((current) => ({ ...current, [name]: value }));
        if (name === "country") setInvalid(false);
      },
    };
  }

  useEffect(() => {
    if (result?.fieldError === "country") {
      setInvalid(true);
      country.current?.focus();
    } else if (result?.fieldError === "variant") {
      setInvalid(false);
      review.current?.focus();
    }
  }, [result]);

  return (
    <Card padding="lg">
      {needsRefresh && <CartFeedback />}
      <form action={submit} aria-busy={pending || isUpdating}>
        <fieldset disabled={pending} aria-label={t("title")} className="min-w-0 space-y-6">
          <div className="space-y-4">
            <h2 className="border-b border-border-subtle pb-2 text-lg font-bold">
              {labels.contact}
            </h2>
            <Field htmlFor="checkout-email" label={labels.email} required>
              <Input type="email" autoComplete="email" {...bind("email")} />
            </Field>
          </div>
          <div className="space-y-4">
            <h2 className="border-b border-border-subtle pb-2 text-lg font-bold">
              {labels.shipping}
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field
                htmlFor="checkout-full-name"
                label={labels.fullName}
                className="md:col-span-2"
                required
              >
                <Input autoComplete="shipping name" {...bind("fullName")} />
              </Field>
              <Field
                htmlFor="checkout-address-line1"
                label={labels.addressLine1}
                className="md:col-span-2"
                required
              >
                <Input autoComplete="shipping address-line1" {...bind("line1")} />
              </Field>
              <Field htmlFor="checkout-city" label={labels.city} required>
                <Input autoComplete="shipping address-level2" {...bind("city")} />
              </Field>
              <Field htmlFor="checkout-state" label={labels.state} required>
                <Input autoComplete="shipping address-level1" {...bind("state")} />
              </Field>
              <Field htmlFor="checkout-postal-code" label={labels.postalCode} required>
                <Input autoComplete="shipping postal-code" {...bind("postalCode")} />
              </Field>
              <Field
                htmlFor="checkout-country"
                label={labels.country}
                hint={t("countryHint")}
                error={invalid ? t("countryInvalid") : undefined}
                required
              >
                <Input
                  ref={country}
                  autoComplete="shipping country"
                  autoCapitalize="characters"
                  spellCheck={false}
                  {...bind("country")}
                  onInvalid={(event) => {
                    // Match server feedback even if the browser blocks an empty value.
                    event.preventDefault();
                    setInvalid(true);
                    event.currentTarget.focus();
                  }}
                />
              </Field>
            </div>
          </div>
          {retired !== undefined && (
            <Alert
              tone="danger"
              live="assertive"
              action={
                <Link
                  ref={review}
                  href={localePath(locale, "/cart")}
                  className="font-semibold underline"
                >
                  {t("reviewCart")}
                </Link>
              }
            >
              {t("variantInactive", { sku: retired })}
            </Alert>
          )}
          <LegalConsent
            locale={locale}
            termsLabel={labels.acceptTerms}
            privacyLabel={labels.acceptPrivacy}
            termsLinkLabel={labels.readTerms}
            privacyLinkLabel={labels.readPrivacy}
            demoNotice={demoNotice}
          />

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border-subtle pt-6">
            <div>
              <div className="text-sm text-fg-muted">{labels.orderSubtotal}</div>
              <div className="text-2xl font-extrabold text-fg-default">
                <Money
                  as="data"
                  data-testid="cart-subtotal"
                  amountInCents={subtotalInCents}
                  currency={currency}
                  locale={locale}
                />
              </div>
            </div>
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={checkoutBlocked || inactiveSku !== undefined || isUpdating || needsRefresh}
            >
              {labels.placeOrder}
            </Button>
          </div>
        </fieldset>
      </form>
    </Card>
  );
}
