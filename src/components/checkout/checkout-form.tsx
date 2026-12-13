"use client";

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  type ChangeEvent,
  type ReactNode,
} from "react";
import { useTranslations } from "next-intl";
import type { CheckoutFieldError } from "@/app/actions/commerce";
import { Link } from "@/i18n/navigation";
import { Alert } from "@/components/ui/alert";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

interface CheckoutFormProps {
  action: (previous: CheckoutFieldError | null, data: FormData) => Promise<CheckoutFieldError>;
  /** Legal consent, authoritative subtotal and submit button belong to the route. */
  children: ReactNode;
}

export function CheckoutForm({ action, children }: CheckoutFormProps) {
  const t = useTranslations("Checkout");
  const [result, submit, pending] = useActionState(action, null);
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
      <form action={submit} aria-busy={pending}>
        <fieldset disabled={pending} aria-label={t("title")} className="min-w-0 space-y-6">
          <div className="space-y-4">
            <h2 className="border-b border-border-subtle pb-2 text-lg font-bold">{t("contact")}</h2>
            <Field label={t("email")} required>
              <Input type="email" autoComplete="email" {...bind("email")} />
            </Field>
          </div>
          <div className="space-y-4">
            <h2 className="border-b border-border-subtle pb-2 text-lg font-bold">
              {t("shipping")}
            </h2>
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field label={t("fullName")} className="md:col-span-2" required>
                <Input autoComplete="shipping name" {...bind("fullName")} />
              </Field>
              <Field label={t("addressLine1")} className="md:col-span-2" required>
                <Input autoComplete="shipping address-line1" {...bind("line1")} />
              </Field>
              <Field label={t("city")} required>
                <Input autoComplete="shipping address-level2" {...bind("city")} />
              </Field>
              <Field label={t("state")} required>
                <Input autoComplete="shipping address-level1" {...bind("state")} />
              </Field>
              <Field label={t("postalCode")} required>
                <Input autoComplete="shipping postal-code" {...bind("postalCode")} />
              </Field>
              <Field
                htmlFor="country"
                label={t("country")}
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
          {result?.fieldError === "variant" && (
            <Alert
              tone="danger"
              live="assertive"
              action={
                <Link ref={review} href="/cart" className="font-semibold underline">
                  {t("reviewCart")}
                </Link>
              }
            >
              {t("variantInactive", { sku: result.sku })}
            </Alert>
          )}
          {children}
        </fieldset>
      </form>
    </Card>
  );
}
