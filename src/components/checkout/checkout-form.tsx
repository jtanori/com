import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { LegalConsent } from "@/components/consent/legal-consent";
import { formatMoney } from "@/lib/money";
import type { StoreCurrency } from "@/modules/store-currency/types";

type CheckoutAction = (formData: FormData) => void | Promise<void>;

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
  action: CheckoutAction;
  locale: string;
  labels: CheckoutFormLabels;
  demoNotice?: string;
  subtotalInCents: number;
  currency: StoreCurrency;
  checkoutBlocked: boolean;
}

/** Server-rendered checkout form; the server action owns all price and consent validation. */
export function CheckoutForm({
  action,
  locale,
  labels,
  demoNotice,
  subtotalInCents,
  currency,
  checkoutBlocked,
}: CheckoutFormProps) {
  return (
    <form
      action={action}
      className="space-y-6 rounded-card border border-border-subtle bg-surface-card p-card shadow-card"
    >
      <section className="space-y-4">
        <h2 className="border-b border-border-subtle pb-2 text-lg font-bold text-fg-default">
          {labels.contact}
        </h2>
        <Field label={labels.email} htmlFor="checkout-email" required>
          <Input
            id="checkout-email"
            type="email"
            name="email"
            required
            defaultValue="customer@example.com"
          />
        </Field>
      </section>

      <section className="space-y-4">
        <h2 className="border-b border-border-subtle pb-2 text-lg font-bold text-fg-default">
          {labels.shipping}
        </h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="md:col-span-2">
            <Field label={labels.fullName} htmlFor="checkout-full-name" required>
              <Input
                id="checkout-full-name"
                type="text"
                name="fullName"
                required
                defaultValue="Jane Doe"
              />
            </Field>
          </div>
          <div className="md:col-span-2">
            <Field label={labels.addressLine1} htmlFor="checkout-address-line1" required>
              <Input
                id="checkout-address-line1"
                type="text"
                name="line1"
                required
                defaultValue="123 Commerce Way"
              />
            </Field>
          </div>
          <Field label={labels.city} htmlFor="checkout-city" required>
            <Input id="checkout-city" type="text" name="city" required defaultValue="Mexico City" />
          </Field>
          <Field label={labels.state} htmlFor="checkout-state" required>
            <Input id="checkout-state" type="text" name="state" required defaultValue="CDMX" />
          </Field>
          <Field label={labels.postalCode} htmlFor="checkout-postal-code" required>
            <Input
              id="checkout-postal-code"
              type="text"
              name="postalCode"
              required
              defaultValue="06600"
            />
          </Field>
          <Field label={labels.country} htmlFor="checkout-country" required>
            <Input
              id="checkout-country"
              type="text"
              name="country"
              required
              maxLength={2}
              defaultValue="MX"
              className="uppercase"
            />
          </Field>
        </div>
      </section>

      <LegalConsent
        locale={locale}
        termsLabel={labels.acceptTerms}
        privacyLabel={labels.acceptPrivacy}
        termsLinkLabel={labels.readTerms}
        privacyLinkLabel={labels.readPrivacy}
        demoNotice={demoNotice}
      />

      <div className="flex items-center justify-between border-t border-border-subtle pt-6">
        <div>
          <div className="text-sm text-fg-muted">{labels.orderSubtotal}</div>
          <div className="text-2xl font-extrabold text-fg-default">
            {formatMoney(subtotalInCents, currency, locale)}
          </div>
        </div>
        <Button type="submit" variant="primary" size="lg" disabled={checkoutBlocked}>
          {labels.placeOrder}
        </Button>
      </div>
    </form>
  );
}
