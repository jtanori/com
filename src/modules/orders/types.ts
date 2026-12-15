import { z } from "zod";

// Assigned ISO 3166-1 alpha-2 codes, not a list of shipping destinations.
// Snapshot: iso3166-1.json in pycountry 26.2.16. Update the independent
// acceptance-set check in checkout-country.test.ts when assignments change.
const assignedCountries = new Set(
  `AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI
BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN
CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK
FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM
HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN
KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK
ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP
NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW
SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF
TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI
VN VU WF WS YE YT ZA ZM ZW`.split(/\s+/),
);

export const CheckoutCountrySchema = z
  .string()
  .trim()
  // Check ASCII before uppercasing: Unicode case folding can turn e.g. ß into SS.
  .refine(
    (value) => /^[A-Za-z]{2}$/.test(value) && assignedCountries.has(value.toUpperCase()),
    "Use an assigned ISO 3166-1 alpha-2 country code",
  )
  .toUpperCase();

export const AddressSchema = z.object({
  fullName: z.string().min(1).max(255),
  line1: z.string().min(1).max(255),
  line2: z.string().max(255).optional(),
  city: z.string().min(1).max(100),
  state: z.string().min(1).max(100),
  postalCode: z.string().min(1).max(20),
  country: CheckoutCountrySchema,
});

export const CheckoutInputSchema = z.object({
  cartId: z.string().uuid(),
  userId: z.string().uuid().optional(),
  guestEmail: z.string().email().optional(),
  idempotencyKey: z.string().min(10).max(255),
  /** Checkout-session selection, bound to the order while the currency row is locked. */
  paymentProvider: z.enum(["stripe", "conekta"]).optional(),
  shippingAddress: AddressSchema,
  billingAddress: AddressSchema,
  /** Internal server-resolved consent snapshot. Public checkout requires it upstream. */
  consent: z
    .object({
      privacyVersion: z.string().min(1).max(255),
      termsVersion: z.string().min(1).max(255),
      consentAcceptedAt: z.date(),
    })
    .optional(),
  /** Legacy field accepted for old internal callers; OrderService recomputes from the locked store profile. */
  shippingInCents: z.number().int().nonnegative().default(0),
  taxRateBps: z.number().int().nonnegative().default(0),
  /**
   * Checkout defers clearing until a payment session exists, so a definitive
   * provider failure can be retried with the same cart. Other callers keep the
   * legacy clear-on-order behavior by default.
   */
  clearCart: z.boolean().optional().default(true),
});

export type AddressInput = z.infer<typeof AddressSchema>;
export type CheckoutInput = z.input<typeof CheckoutInputSchema>;

export type OrderStatus =
  "pending_payment" | "paid" | "processing" | "shipped" | "delivered" | "cancelled" | "refunded";
