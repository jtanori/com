/**
 * Hand-written OpenAPI 3.1 contract for the headless API (ISS-119 / ADR-031).
 *
 * Deliberately dependency-free: the document is a plain TypeScript object, and
 * `tests/unit/openapi-spec.test.ts` walks the route files under
 * `src/app/api/v1` to prove every shipped route has a matching path entry. No
 * external validator is required at runtime or in CI.
 */

type JsonObject = Record<string, unknown>;

function jsonSchema(ref: string): JsonObject {
  return { "application/json": { schema: { $ref: `#/components/schemas/${ref}` } } };
}

function jsonResponse(ref: string, description = "OK"): JsonObject {
  return { description, content: jsonSchema(ref) };
}

/**
 * Error responses share one shape (ISS-309): a stable `code`, a status and
 * allowlisted `details`. Only `message` is localized, so every error description
 * carries the same note.
 */
const LOCALIZED_ERROR_NOTE =
  "The `message` is localized from the stable `code` (see `GET /api/v1/errors`); code, status and details do not change with language.";

function errorResponses(...statuses: Array<[string, string]>): JsonObject {
  const responses: JsonObject = {};
  for (const [status, description] of statuses) {
    responses[status] = {
      description: `${description}. ${LOCALIZED_ERROR_NOTE}`,
      content: jsonSchema("Error"),
    };
  }
  return responses;
}

const bearerSecurity = [{ bearerAuth: [] }];
const cookieOrBearerSecurity = [{ bearerAuth: [] }, { cookieAuth: [] }];
const cartHeader = {
  name: "X-Cart-Id",
  in: "header",
  required: false,
  description:
    "Authenticated users always use their own cart. Anonymous clients can send this guest cart UUID in preference to a guest cookie. Keep it private; do not send a session ID.",
  schema: { type: "string", format: "uuid" },
};

const pathParam = (name: string, description: string, format?: "uuid"): JsonObject => ({
  name,
  in: "path",
  required: true,
  description,
  schema: { type: "string", ...(format ? { format } : {}) },
});

/**
 * Error localization (ISS-309 / ADR-046). `locale`, the `NEXT_LOCALE` cookie and
 * `Accept-Language` choose the message language; the code, status, `details` and
 * `retryAfterSeconds` never change with the language.
 */
const localeParam = {
  name: "locale",
  in: "query",
  required: false,
  description:
    "Message language for this response: `en` or `es-MX`. Ignored when unsupported. Falls back to the NEXT_LOCALE cookie, then Accept-Language, then the store default.",
  schema: { type: "string", enum: ["en", "es-MX"] },
};

const authResponses = errorResponses(
  ["401", "Missing or expired session"],
  ["403", "Missing capability"],
);

export function buildOpenApiDocument(baseUrl: string): JsonObject {
  return {
    openapi: "3.1.0",
    info: {
      title: "Commerce Starter Headless API",
      version: "1.0.0",
      description:
        "Versioned JSON transport over the existing commerce services. Auth accepts a Bearer session token or the storefront cookie; carts accept an X-Cart-Id header, so external clients need no cookies. " +
        "Errors use a stable machine `code` with a message localized to `?locale=`, the NEXT_LOCALE cookie, Accept-Language (in that order) or the store default; branch on `code`, never on text. `GET /api/v1/errors` lists every code.",
    },
    servers: [{ url: baseUrl }],
    tags: [
      { name: "Catalog", description: "Public product browsing" },
      { name: "Cart", description: "Cookie-free cart operations" },
      { name: "Booking", description: "Availability and 15-minute slot holds" },
      { name: "Checkout", description: "Order creation and provider hand-off" },
      { name: "Auth", description: "Registration, login (incl. TOTP MFA), logout" },
      { name: "Account", description: "Customer orders, bookings, deliverables" },
      {
        name: "Admin",
        description: "Admin/collaborator operations (revenue-opaque for collaborators)",
      },
      { name: "Content", description: "Contact form" },
    ],
    "x-deferred-endpoints": [],
    paths: {
      "/api/v1/catalog/products": {
        get: {
          tags: ["Catalog"],
          summary: "List products",
          security: [],
          parameters: [
            { name: "q", in: "query", schema: { type: "string" } },
            { name: "category", in: "query", schema: { type: "string" } },
            { name: "productType", in: "query", schema: { type: "string" } },
            {
              name: "attributes",
              in: "query",
              description: "JSON object used as a JSONB containment filter",
              schema: { type: "string" },
            },
            { name: "limit", in: "query", schema: { type: "integer", maximum: 100 } },
            { name: "offset", in: "query", schema: { type: "integer", minimum: 0 } },
          ],
          responses: { 200: jsonResponse("ProductList") },
        },
      },
      "/api/v1/catalog/products/{slug}": {
        get: {
          tags: ["Catalog"],
          summary: "Product detail",
          security: [],
          parameters: [pathParam("slug", "Product slug")],
          responses: {
            200: jsonResponse("ProductDetail"),
            ...errorResponses(["404", "Product not found"]),
          },
        },
      },
      "/api/v1/cart": {
        get: {
          tags: ["Cart"],
          summary: "Read or create the current cart",
          description:
            "Establish possession before an anonymous add. Re-read after any uncertain change before deciding whether to repeat it.",
          security: [...cookieOrBearerSecurity, {}],
          parameters: [cartHeader],
          responses: {
            200: jsonResponse("CartEnvelope"),
            ...errorResponses(
              ["400", "invalid_cart_id"],
              ["404", "cart_not_found"],
              ["409", "currency_unconfigured or currency_mismatch; no partial totals"],
            ),
          },
        },
        post: {
          tags: ["Cart"],
          summary: "Add an item",
          security: [...cookieOrBearerSecurity, {}],
          parameters: [cartHeader],
          requestBody: { required: true, content: jsonSchema("AddCartItem") },
          responses: {
            200: jsonResponse("CartEnvelope"),
            ...errorResponses(
              ["400", "Validation error"],
              ["401", "Authentication required for booking reservations"],
              ["404", "Cart, active variant or owned reservation not found"],
              [
                "409",
                "insufficient_stock, currency_mismatch, currency_unconfigured, booking_conflict or booking_cart_add_failed (only error.details.holdReleased=true confirms release)",
              ],
              ["500", "Unconfirmed outcome; re-read this cart and any reservation before retrying"],
            ),
          },
        },
        patch: {
          tags: ["Cart"],
          summary: "Update an item quantity",
          security: [...cookieOrBearerSecurity, {}],
          parameters: [cartHeader],
          requestBody: { required: true, content: jsonSchema("UpdateCartItem") },
          responses: {
            200: jsonResponse("CartEnvelope"),
            ...errorResponses(
              ["400", "Validation error"],
              ["404", "Cart or cart item not found"],
              [
                "409",
                "currency_mismatch, currency_unconfigured, insufficient_stock, booking_conflict or variant_inactive (error.details.variantId)",
              ],
            ),
          },
        },
        delete: {
          tags: ["Cart"],
          summary: "Remove one item or clear the cart (exactly one explicit intent)",
          description:
            "Requires exactly `{ itemId }` or `{ clear: true }`. An empty body, `{ clear: false }`, both fields, or an unknown field is a 400. A missing cart is a 404; this operation never creates one.",
          security: cookieOrBearerSecurity,
          parameters: [cartHeader],
          requestBody: { required: true, content: jsonSchema("RemoveCartItem") },
          responses: {
            200: jsonResponse("CartEnvelope"),
            ...errorResponses(
              ["400", "Validation error"],
              ["404", "Cart or cart item not found"],
              ["409", "currency_unconfigured or currency_mismatch on line removal"],
            ),
          },
        },
      },
      "/api/v1/booking/slots": {
        get: {
          tags: ["Booking"],
          summary: "List available slots",
          security: [],
          parameters: [
            {
              name: "variantId",
              in: "query",
              required: true,
              schema: { type: "string", format: "uuid" },
            },
            {
              name: "start",
              in: "query",
              required: true,
              schema: { type: "string", format: "date-time" },
            },
            {
              name: "end",
              in: "query",
              required: true,
              schema: { type: "string", format: "date-time" },
            },
            { name: "collaboratorId", in: "query", schema: { type: "string", format: "uuid" } },
          ],
          responses: {
            200: jsonResponse("SlotList"),
            ...errorResponses(["404", "Booking configuration absent or variant retired"]),
          },
        },
      },
      "/api/v1/booking/reserve": {
        post: {
          tags: ["Booking"],
          summary: "Reserve a 15-minute pending slot hold",
          security: cookieOrBearerSecurity,
          requestBody: { required: true, content: jsonSchema("ReserveSlot") },
          responses: {
            201: jsonResponse("BookingEnvelope"),
            ...errorResponses(
              ["401", "Authentication required"],
              ["404", "Booking variant or collaborator unavailable"],
              ["409", "booking_conflict, currency_mismatch or currency_unconfigured"],
            ),
          },
        },
      },
      "/api/v1/checkout": {
        post: {
          tags: ["Checkout"],
          summary: "Create an order and a provider session",
          description:
            "If no provider is configured, checkout returns 402 payment_not_configured before creating an order or reserving inventory; the cart is retained. " +
            "If configured providers cannot process the store currency, it returns 422 provider_currency_unsupported. " +
            "Successful responses use paymentStatus=session_created, already_settled, or refunded (a terminal full refund of the order; never reopened). A session is not proof of payment. " +
            "After session persistence or settled recovery checkout consumes at most the purchased quantities once, by original line ID. " +
            "Later increments have a new line ID. Refetch the cart before editing it; do not clear it on return. " +
            "For 409 checkout_reconciliation_required stop: this changed basket overlaps an earlier order. Check that order before continuing. " +
            "Ambiguous provider replies, including malformed JSON, JSON null, invalid shapes, missing fields or amount/currency mismatches in a 2xx response, return 409 payment_pending: keep the same buyer and cart unchanged and retain the cart, order, reservation and original provider key. " +
            "Reconcile before retrying; the same attempt reuses the bound provider and key. " +
            "No unverified payment or redirect is returned. Definitive rejection returns 402 payment_failed and releases the pending reservation.",
          security: cookieOrBearerSecurity,
          parameters: [cartHeader],
          requestBody: { required: true, content: jsonSchema("CheckoutRequest") },
          responses: {
            200: jsonResponse("CheckoutResult"),
            422: {
              description:
                "Terms/privacy acceptance missing or false, or configured providers cannot process the store currency",
              content: jsonSchema("Error"),
            },
            503: { description: "Legal state unknown or live policies not reviewed" },
            ...errorResponses(
              ["400", "Missing cart/email or validation_error (including invalid address country)"],
              [
                "402",
                "No configured provider (payment_not_configured; existing reservation retained) or definitive payment_failed (reservation released)",
              ],
              ["404", "Cart empty or not found on the initial read"],
              [
                "409",
                "Cart changed or buyer mismatch (cart_changed; review before retrying), currency_unconfigured, currency_mismatch, shipping_unconfigured, " +
                  "checkout_reconciliation_required (changed basket overlaps an unconsumed order), " +
                  "payment_pending (in-flight request, ambiguous provider response including 2xx JSON null or amount/currency mismatch, or unconfirmed persistence or cleanup), " +
                  "payment_snapshot_conflict, insufficient_stock, booking_conflict or variant_inactive (error.details.variantId; remove affected lines before retrying)",
              ],
            ),
          },
        },
      },
      "/api/v1/contact": {
        post: {
          tags: ["Content"],
          summary: "Send a contact message",
          parameters: [localeParam],
          description:
            "Persist-first: 202 means the enquiry is stored, not that mail left the box. " +
            "Explicit acceptance of the privacy notice is required (ISS-127 AC-11); the recorded " +
            "version is resolved server-side from the legal bundle, never sent by the client.",
          security: [],
          requestBody: { required: true, content: jsonSchema("ContactMessage") },
          responses: {
            202: jsonResponse(
              "ContactAccepted",
              "Stored (a notification failure is recorded on the row)",
            ),
            422: {
              description: "Validation failed, or the privacy notice was not accepted",
              content: jsonSchema("Error"),
            },
            429: {
              description: "Rate limited; retry after the window",
              content: jsonSchema("Error"),
            },
            ...errorResponses(["503", "The contact inbox is temporarily unavailable"]),
          },
        },
      },
      "/api/v1/newsletter": {
        post: {
          tags: ["Content"],
          summary: "Subscribe to the newsletter",
          parameters: [localeParam],
          description:
            "Explicit consent is required (ISS-127 AC-05) and the accepted privacy version is recorded. " +
            "Case-insensitive duplicate protection; a repeat signup returns 200 with status=duplicate, " +
            "and an address that had unsubscribed returns 200 with status=resubscribed. " +
            "The honeypot field is dropped silently.",
          security: [],
          requestBody: { required: true, content: jsonSchema("NewsletterRequest") },
          responses: {
            201: jsonResponse("NewsletterResult", "Subscribed"),
            200: jsonResponse("NewsletterResult", "Duplicate or re-subscribed"),
            422: {
              description: "The privacy notice was not accepted",
              content: jsonSchema("Error"),
            },
            429: {
              description: "Rate limited; retry after the window",
              content: jsonSchema("Error"),
            },
            ...errorResponses(["400", "Invalid email"], ["503", "Newsletter unavailable"]),
          },
        },
      },
      "/api/v1/errors": {
        get: {
          tags: ["Content"],
          summary: "List the stable error codes and their localized messages",
          description:
            "Machine-readable error catalog (ISS-309 / ADR-046). Returns every stable `code` with its canonical status " +
            "and its message in each shipped locale. `?code=` narrows the list to one code; `?format=flat` returns " +
            "`{ locale: { code: message } }`. Codes, statuses and structured details never change with the language " +
            "used for the message.",
          security: [],
          parameters: [
            {
              name: "code",
              in: "query",
              required: false,
              description: "Return only this code. An unknown code returns an empty list.",
              schema: { type: "string" },
            },
            {
              name: "format",
              in: "query",
              required: false,
              description: "`flat` returns a code-to-message map per locale.",
              schema: { type: "string", enum: ["flat"] },
            },
          ],
          responses: {
            200: { description: "The error catalog. Identical for every locale selection." },
          },
        },
      },
      "/api/v1/newsletter/unsubscribe": {
        get: {
          tags: ["Content"],
          summary: "Check an unsubscribe link",
          description:
            "Never mutates. Verifies the signed token and reports whether it is usable, so a mail " +
            "scanner or link prefetch cannot unsubscribe anyone.",
          security: [],
          parameters: [
            {
              name: "token",
              in: "query",
              required: true,
              schema: { type: "string" },
            },
          ],
          responses: {
            200: jsonResponse("UnsubscribeStatus", "Token is valid"),
            ...errorResponses(
              ["400", "Token invalid or expired"],
              ["503", "Unsubscribe is not configured on this deployment"],
            ),
          },
        },
        post: {
          tags: ["Content"],
          summary: "Unsubscribe (idempotent)",
          description:
            "Performs the unsubscribe. A second POST, or an address that was never subscribed, still returns 200.",
          security: [],
          parameters: [
            {
              name: "token",
              in: "query",
              required: false,
              description: "The signed token; alternatively send it in the JSON body.",
              schema: { type: "string" },
            },
          ],
          responses: {
            200: jsonResponse("UnsubscribeStatus", "Unsubscribed, or already unsubscribed"),
            ...errorResponses(
              ["400", "Token invalid or expired"],
              ["503", "Unsubscribe is not configured, or could not be completed"],
            ),
          },
        },
      },
      "/api/v1/auth/register": {
        post: {
          tags: ["Auth"],
          summary: "Register a customer account",
          security: [],
          requestBody: { required: true, content: jsonSchema("RegisterRequest") },
          responses: {
            201: jsonResponse("AuthSession"),
            ...errorResponses(["409", "Email already registered"]),
          },
        },
      },
      "/api/v1/auth/login": {
        post: {
          tags: ["Auth"],
          summary: "Log in (password + optional TOTP)",
          security: [],
          requestBody: { required: true, content: jsonSchema("LoginRequest") },
          responses: {
            200: jsonResponse("AuthSession"),
            ...errorResponses(["401", "Invalid credentials or TOTP"]),
          },
        },
      },
      "/api/v1/auth/logout": {
        post: {
          tags: ["Auth"],
          summary: "Invalidate the current session",
          security: cookieOrBearerSecurity,
          responses: { 200: jsonResponse("Ok") },
        },
      },
      "/api/v1/auth/me": {
        get: {
          tags: ["Auth"],
          summary: "Current user",
          security: cookieOrBearerSecurity,
          responses: { 200: jsonResponse("UserEnvelope"), ...authResponses },
        },
      },
      "/api/v1/account/orders": {
        get: {
          tags: ["Account"],
          summary: "List the customer's orders",
          security: bearerSecurity,
          responses: { 200: jsonResponse("OrderSummaryList"), ...authResponses },
        },
      },
      "/api/v1/account/orders/{orderNumber}": {
        get: {
          tags: ["Account"],
          summary: "Customer order detail",
          security: bearerSecurity,
          parameters: [pathParam("orderNumber", "Order number")],
          responses: {
            200: jsonResponse("OrderDetailEnvelope"),
            ...authResponses,
            ...errorResponses(["404", "Order not found"]),
          },
        },
      },
      "/api/v1/account/export": {
        get: {
          tags: ["Account"],
          summary: "Download the customer's data export",
          description:
            "One JSON bundle scoped to the authenticated session user. Download only; no target-user parameter.",
          security: bearerSecurity,
          responses: {
            200: {
              description: "Account export bundle",
              content: {
                "application/json": {
                  schema: { type: "object", additionalProperties: true },
                },
              },
              headers: {
                "Content-Disposition": {
                  description: "Attachment filename",
                  schema: { type: "string" },
                },
              },
            },
            ...authResponses,
          },
        },
      },
      "/api/v1/account/email-verification": {
        post: {
          tags: ["Account"],
          summary: "Send a verification link to the account email",
          security: bearerSecurity,
          requestBody: {
            required: false,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: { locale: { type: "string", enum: ["en", "es-MX"] } },
                },
              },
            },
          },
          responses: {
            202: {
              description: "Verification email accepted for delivery",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    required: ["data"],
                    properties: {
                      data: {
                        type: "object",
                        properties: {
                          sent: { type: "boolean" },
                          expiresAt: { type: "string", format: "date-time" },
                        },
                      },
                    },
                  },
                },
              },
            },
            429: { description: "Too many attempts", content: jsonSchema("Error") },
            503: { description: "Email transport unavailable", content: jsonSchema("Error") },
            ...authResponses,
          },
        },
      },
      "/api/v1/account/email-verification/confirm": {
        post: {
          tags: ["Account"],
          summary: "Confirm an email verification or change token",
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["token"],
                  properties: { token: { type: "string", minLength: 16, maxLength: 200 } },
                },
              },
            },
          },
          responses: {
            200: {
              description: "Token confirmed",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    required: ["data"],
                    properties: {
                      data: {
                        type: "object",
                        properties: {
                          purpose: { type: "string", enum: ["verify", "change_email"] },
                          email: { type: "string", format: "email" },
                        },
                      },
                    },
                  },
                },
              },
            },
            400: { description: "Invalid token", content: jsonSchema("Error") },
            409: { description: "Email changed or taken", content: jsonSchema("Error") },
            410: { description: "Expired token", content: jsonSchema("Error") },
          },
        },
      },
      "/api/v1/account/email": {
        post: {
          tags: ["Account"],
          summary: "Start a verified email change",
          description:
            "Re-authenticates, then sends a confirmation link to the new address. The account email changes only after confirmation.",
          security: bearerSecurity,
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["newEmail", "password"],
                  properties: {
                    newEmail: { type: "string", format: "email", maxLength: 255 },
                    password: { type: "string", maxLength: 200 },
                    totpCode: { type: "string", maxLength: 20 },
                    locale: { type: "string", enum: ["en", "es-MX"] },
                  },
                },
              },
            },
          },
          responses: {
            202: {
              description: "Change confirmation accepted for delivery",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    properties: {
                      data: {
                        type: "object",
                        properties: {
                          sent: { type: "boolean" },
                          expiresAt: { type: "string", format: "date-time" },
                        },
                      },
                    },
                  },
                },
              },
            },
            400: { description: "Email unchanged or invalid", content: jsonSchema("Error") },
            403: { description: "Re-authentication failed", content: jsonSchema("Error") },
            429: { description: "Too many attempts", content: jsonSchema("Error") },
            503: { description: "Email transport unavailable", content: jsonSchema("Error") },
            ...authResponses,
          },
        },
      },
      "/api/v1/account/deletion": {
        get: {
          tags: ["Account"],
          summary: "Read the active account-deletion request",
          description:
            "Returns the signed-in subject's scheduled/blocked request, or null. No target-user parameter.",
          security: bearerSecurity,
          responses: {
            200: {
              description: "Active deletion request or null",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    required: ["data"],
                    properties: {
                      data: {
                        oneOf: [
                          { $ref: "#/components/schemas/AccountDeletionRequest" },
                          { type: "null" },
                        ],
                      },
                    },
                  },
                },
              },
            },
            ...authResponses,
          },
        },
        post: {
          tags: ["Account"],
          summary: "Request account deletion",
          description:
            "Requires password re-authentication (and TOTP when enabled) plus the literal DELETE confirmation. Schedules a 30-day grace period.",
          security: bearerSecurity,
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["password", "confirmation"],
                  properties: {
                    password: { type: "string", maxLength: 200 },
                    totpCode: { type: "string", maxLength: 20 },
                    confirmation: { type: "string", const: "DELETE" },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: "Deletion scheduled",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    required: ["data"],
                    properties: {
                      data: { $ref: "#/components/schemas/AccountDeletionRequest" },
                    },
                  },
                },
              },
            },
            400: { description: "Confirmation missing", content: jsonSchema("Error") },
            403: { description: "Re-authentication failed", content: jsonSchema("Error") },
            409: { description: "Blocked or already scheduled", content: jsonSchema("Error") },
            429: { description: "Too many attempts", content: jsonSchema("Error") },
            ...authResponses,
          },
        },
        delete: {
          tags: ["Account"],
          summary: "Cancel a scheduled account deletion",
          security: bearerSecurity,
          responses: {
            200: {
              description: "Deletion cancelled",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    required: ["data"],
                    properties: {
                      data: { $ref: "#/components/schemas/AccountDeletionRequest" },
                    },
                  },
                },
              },
            },
            404: { description: "No active request", content: jsonSchema("Error") },
            409: { description: "Not cancellable", content: jsonSchema("Error") },
            ...authResponses,
          },
        },
      },
      "/api/v1/account/privacy-requests": {
        get: {
          tags: ["Account"],
          summary: "List the signed-in subject's privacy requests",
          description:
            "ARCO requests are scoped to the authenticated session user. There is no target-user parameter.",
          security: bearerSecurity,
          responses: {
            200: {
              description: "Privacy requests",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    required: ["data"],
                    properties: {
                      data: {
                        type: "array",
                        items: { $ref: "#/components/schemas/PrivacyRequest" },
                      },
                    },
                  },
                },
              },
            },
            ...authResponses,
          },
        },
        post: {
          tags: ["Account"],
          summary: "Create a privacy request for the signed-in subject",
          security: bearerSecurity,
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["type"],
                  properties: {
                    type: {
                      type: "string",
                      enum: ["access", "rectification", "cancellation", "opposition"],
                    },
                    details: { type: "string", maxLength: 5000 },
                  },
                },
              },
            },
          },
          responses: {
            201: {
              description: "Request created",
              content: {
                "application/json": {
                  schema: {
                    type: "object",
                    required: ["data"],
                    properties: {
                      data: { $ref: "#/components/schemas/PrivacyRequest" },
                    },
                  },
                },
              },
            },
            429: {
              description: "Too many requests",
              content: jsonSchema("Error"),
            },
            ...authResponses,
          },
        },
      },
      "/api/v1/account/bookings": {
        get: {
          tags: ["Account"],
          summary: "List the customer's bookings",
          security: bearerSecurity,
          responses: { 200: jsonResponse("BookingList"), ...authResponses },
        },
      },
      "/api/v1/account/bookings/{bookingNumber}/cancel": {
        post: {
          tags: ["Account"],
          summary: "Cancel a booking",
          security: bearerSecurity,
          parameters: [pathParam("bookingNumber", "Booking number")],
          requestBody: { required: false, content: jsonSchema("CancelBookingRequest") },
          responses: {
            200: jsonResponse("BookingEnvelope"),
            ...authResponses,
            ...errorResponses(
              ["404", "Booking not found"],
              [
                "409",
                "Booking cannot be cancelled: the linked order is still awaiting payment (booking_payment_pending)",
              ],
            ),
          },
        },
      },
      "/api/v1/account/bookings/{bookingNumber}/reschedule": {
        post: {
          tags: ["Account"],
          summary: "Reschedule a booking",
          security: bearerSecurity,
          parameters: [pathParam("bookingNumber", "Booking number")],
          requestBody: { required: true, content: jsonSchema("RescheduleBookingRequest") },
          responses: {
            200: jsonResponse("BookingEnvelope"),
            ...authResponses,
            ...errorResponses(["404", "Booking not found"]),
          },
        },
      },
      "/api/v1/account/deliverables/{id}/download": {
        get: {
          tags: ["Account"],
          summary: "Presigned deliverable download URL",
          security: bearerSecurity,
          parameters: [pathParam("id", "Deliverable id")],
          responses: {
            200: jsonResponse("DownloadUrlEnvelope"),
            ...authResponses,
            ...errorResponses(["404", "Deliverable not found"]),
          },
        },
      },
      "/api/v1/admin/orders": {
        get: {
          tags: ["Admin"],
          summary: "List orders (admin: all; collaborator: assigned only, no money)",
          description:
            "Collaborator rows are scoped to the caller and omit monetary fields. meta.count is the total matching the filters, not the page length.",
          security: bearerSecurity,
          parameters: [
            { name: "search", in: "query", schema: { type: "string" } },
            { name: "status", in: "query", schema: { type: "string" } },
            { name: "limit", in: "query", schema: { type: "integer" } },
            { name: "offset", in: "query", schema: { type: "integer" } },
          ],
          responses: { 200: jsonResponse("OrderSummaryList"), ...authResponses },
        },
      },
      "/api/v1/admin/orders/{orderNumber}": {
        get: {
          tags: ["Admin"],
          summary: "Order detail (collaborator projection omits money)",
          security: bearerSecurity,
          parameters: [pathParam("orderNumber", "Order number")],
          responses: {
            200: jsonResponse("OrderDetailEnvelope"),
            ...authResponses,
            ...errorResponses(["404", "Order not found"]),
          },
        },
      },
      "/api/v1/admin/orders/{orderNumber}/fulfill": {
        post: {
          tags: ["Admin"],
          summary: "Mark an order fulfilled",
          security: bearerSecurity,
          parameters: [pathParam("orderNumber", "Order number")],
          responses: { 200: jsonResponse("OrderSummaryEnvelope"), ...authResponses },
        },
      },
      "/api/v1/admin/orders/{orderNumber}/cancel": {
        post: {
          tags: ["Admin"],
          summary: "Cancel an order",
          security: bearerSecurity,
          parameters: [pathParam("orderNumber", "Order number")],
          responses: { 200: jsonResponse("OrderSummaryEnvelope"), ...authResponses },
        },
      },
      "/api/v1/admin/categories": {
        get: {
          tags: ["Admin"],
          summary: "List and search categories",
          security: bearerSecurity,
          parameters: [
            { name: "q", in: "query", schema: { type: "string" } },
            { name: "active", in: "query", schema: { type: "string", enum: ["0", "1"] } },
            { name: "page", in: "query", schema: { type: "integer", minimum: 1 } },
            {
              name: "pageSize",
              in: "query",
              schema: { type: "integer", minimum: 1, maximum: 100 },
            },
          ],
          responses: { 200: jsonResponse("CategoryList"), ...authResponses },
        },
        post: {
          tags: ["Admin"],
          summary: "Create a category",
          security: bearerSecurity,
          requestBody: { required: true, content: jsonSchema("CategoryInput") },
          responses: {
            201: jsonResponse("CategoryEnvelope"),
            ...authResponses,
            ...errorResponses(["409", "Category slug already exists"]),
          },
        },
      },
      "/api/v1/admin/categories/{id}": {
        get: {
          tags: ["Admin"],
          summary: "Get one category",
          security: bearerSecurity,
          parameters: [pathParam("id", "Category id")],
          responses: {
            200: jsonResponse("CategoryEnvelope"),
            ...authResponses,
            ...errorResponses(["404", "Category not found"]),
          },
        },
        patch: {
          tags: ["Admin"],
          summary: "Update a category (including active state)",
          security: bearerSecurity,
          parameters: [pathParam("id", "Category id")],
          requestBody: { required: true, content: jsonSchema("CategoryInput") },
          responses: {
            200: jsonResponse("CategoryEnvelope"),
            ...authResponses,
            ...errorResponses(
              ["404", "Category not found"],
              ["409", "Category slug already exists or is in use"],
            ),
          },
        },
        delete: {
          tags: ["Admin"],
          summary: "Deactivate a category (never hard-deletes)",
          security: bearerSecurity,
          parameters: [pathParam("id", "Category id")],
          responses: {
            200: jsonResponse("CategoryEnvelope"),
            ...authResponses,
            ...errorResponses(
              ["404", "Category not found"],
              ["409", "Category still has products"],
            ),
          },
        },
      },
      "/api/v1/admin/products": {
        get: {
          tags: ["Admin"],
          summary: "List products (including archived when requested)",
          security: bearerSecurity,
          parameters: [
            { name: "search", in: "query", schema: { type: "string" } },
            { name: "productType", in: "query", schema: { type: "string" } },
            { name: "includeArchived", in: "query", schema: { type: "boolean" } },
            { name: "limit", in: "query", schema: { type: "integer" } },
            { name: "offset", in: "query", schema: { type: "integer" } },
          ],
          responses: { 200: jsonResponse("ProductList"), ...authResponses },
        },
        post: {
          tags: ["Admin"],
          summary: "Create a product",
          security: bearerSecurity,
          requestBody: { required: true, content: jsonSchema("CreateProductRequest") },
          responses: {
            201: jsonResponse("ProductEnvelope"),
            ...authResponses,
            ...errorResponses(
              ["400", "Invalid product input"],
              ["422", "invalid_category: category does not exist or is inactive"],
            ),
          },
        },
      },
      "/api/v1/admin/products/import": {
        post: {
          tags: ["Admin"],
          summary: "Preview or commit a product catalog import",
          description:
            'Supports both `application/json` (presigned upload `{ objectKey }`) and `multipart/form-data` (`file`). Call `?mode=preview` first, then `?mode=commit` with `confirm` (`true` for JSON, `"1"` for multipart) and the returned `previewToken` (and `confirmDeactivations` when variants will be deactivated). The token is bound to the actor, file hash, detected format, plan hash, and one preview nonce; it expires after 30 minutes. CSV/TSV/JSON/NDJSON; max 10 MB.',
          security: bearerSecurity,
          parameters: [
            {
              name: "mode",
              in: "query",
              schema: { type: "string", enum: ["preview", "commit"] },
            },
          ],
          requestBody: {
            required: true,
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  required: ["objectKey"],
                  properties: {
                    objectKey: { type: "string" },
                    confirm: { type: "boolean" },
                    confirmDeactivations: { type: "boolean" },
                    previewToken: { type: "string" },
                  },
                },
              },
              "multipart/form-data": {
                schema: {
                  type: "object",
                  required: ["file"],
                  properties: {
                    file: { type: "string", format: "binary" },
                    confirm: { type: "string", enum: ["1"] },
                    confirmDeactivations: { type: "string", enum: ["1"] },
                    previewToken: {
                      type: "string",
                      description:
                        "Required for mode=commit; the token returned by the preview for this exact file.",
                    },
                  },
                },
              },
            },
          },
          responses: {
            200: jsonResponse(
              "ProductImportResult",
              "Preview or commit completed. A preview and an expected commit conflict both keep this status: `data.ok` is false and `data.issues` carries row/field diagnostics with stable codes (`preview_stale`, `stock_below_reserved`, `stock_out_of_range`, `sku_conflict`, `slug_conflict`, `deactivations_unconfirmed`, `category_required`, `currency_mismatch`, ...). A failed commit (`status: failed`) never uses 200.",
            ),
            ...authResponses,
            ...errorResponses(
              ["400", "Invalid file, key, request shape, or missing confirmation"],
              ["404", "Import object not found (including another actor's key)"],
              [
                "409",
                "Commit conflicted with a concurrent change (`import_commit_conflict`); nothing is reported as applied",
              ],
              ["413", "Import object exceeds 10 MB limit"],
              ["415", "Unsupported media type"],
              [
                "500",
                "Unexpected commit failure or missing transaction result (`import_commit_failed`, `import_commit_incomplete`); nothing is reported as applied",
              ],
              ["503", "Object storage unavailable"],
            ),
          },
        },
      },
      "/api/v1/admin/products/import/upload": {
        post: {
          tags: ["Admin"],
          summary: "Create a presigned upload intent for a catalog import file",
          description:
            "Returns a short-lived S3/MinIO presigned POST policy scoped to an actor-namespaced key under `imports/` (max 10 MB, 10-minute TTL).",
          security: bearerSecurity,
          requestBody: {
            required: true,
            content: jsonSchema("ProductImportUploadRequest"),
          },
          responses: {
            200: jsonResponse("ProductImportUploadEnvelope"),
            ...authResponses,
            ...errorResponses(
              ["400", "Invalid filename, content type, or size"],
              ["503", "Object storage unavailable"],
            ),
          },
        },
      },
      "/api/v1/admin/products/{id}": {
        get: {
          tags: ["Admin"],
          summary: "Product detail",
          security: bearerSecurity,
          parameters: [pathParam("id", "Product id")],
          responses: {
            200: jsonResponse("ProductDetailEnvelope"),
            ...authResponses,
            ...errorResponses(["404", "Product not found"]),
          },
        },
        patch: {
          tags: ["Admin"],
          summary: "Update product fields/variants",
          security: bearerSecurity,
          parameters: [pathParam("id", "Product id", "uuid")],
          requestBody: { required: true, content: jsonSchema("UpdateProductRequest") },
          responses: {
            200: jsonResponse("ProductDetailEnvelope"),
            ...authResponses,
            ...errorResponses(
              ["400", "Invalid UUID or product input"],
              ["404", "Product not found"],
              ["422", "invalid_category: category does not exist or is inactive"],
            ),
          },
        },
        delete: {
          tags: ["Admin"],
          summary: "Archive a product (soft delete)",
          security: bearerSecurity,
          parameters: [pathParam("id", "Product id")],
          responses: {
            200: jsonResponse("ArchivedEnvelope"),
            ...authResponses,
            ...errorResponses(["404", "Product not found"]),
          },
        },
      },
      "/api/v1/admin/products/{id}/prompts": {
        post: {
          tags: ["Admin"],
          summary: "Generate deterministic marketing prompt drafts",
          description:
            "Admin-only, no persistence, no LLM call. Returns the five ISS-116 drafts for the product in the requested locale.",
          security: bearerSecurity,
          parameters: [
            pathParam("id", "Product id"),
            {
              name: "locale",
              in: "query",
              schema: { type: "string", enum: ["en", "es-MX"] },
            },
          ],
          responses: {
            200: jsonResponse("PromptDraftList"),
            ...authResponses,
            ...errorResponses(["404", "Product not found"]),
          },
        },
      },
      "/api/v1/admin/products/{id}/images": {
        get: {
          tags: ["Admin"],
          summary: "List a product's gallery images",
          security: cookieOrBearerSecurity,
          parameters: [pathParam("id", "Product id", "uuid")],
          responses: {
            200: jsonResponse("ProductImageList"),
            ...authResponses,
            ...errorResponses(["400", "Invalid product UUID"], ["404", "Product not found"]),
          },
        },
        post: {
          tags: ["Admin"],
          summary: "Upload a product image",
          description:
            "Accepts multipart/form-data (`file`, optional `altText`) or a raw image body with a `Content-Type` header. " +
            "The server re-validates the declared type against the file's magic number, enforces the size and per-product " +
            "count limits, and returns `503 storage_not_configured` when object storage is unavailable. " +
            "UUID casing does not change the gallery, its ten-image limit or the returned public path.",
          security: cookieOrBearerSecurity,
          parameters: [pathParam("id", "Product id", "uuid")],
          requestBody: {
            required: true,
            content: {
              "multipart/form-data": {
                schema: {
                  type: "object",
                  required: ["file"],
                  properties: {
                    file: { type: "string", format: "binary" },
                    altText: { type: "string", maxLength: 255 },
                  },
                },
              },
              "image/png": { schema: { type: "string", format: "binary" } },
              "image/jpeg": { schema: { type: "string", format: "binary" } },
              "image/webp": { schema: { type: "string", format: "binary" } },
              "image/avif": { schema: { type: "string", format: "binary" } },
            },
          },
          responses: {
            201: jsonResponse("ProductImageEnvelope", "Created"),
            ...authResponses,
            ...errorResponses(
              ["400", "Invalid product UUID, file or request body"],
              ["404", "Product not found"],
              ["413", "Image exceeds the 5 MB limit"],
              ["422", "Unsupported media type, content-type mismatch, or image limit reached"],
              ["503", "Object storage unavailable"],
            ),
          },
        },
      },
      "/api/v1/admin/products/{id}/images/{imageId}": {
        delete: {
          tags: ["Admin"],
          summary: "Detach a product image",
          description:
            "Requires `catalog:manage`. Verifies the product/image pair and private object ownership " +
            "before deleting the exact stored object. Detaches legacy HTTP(S) references without accessing storage. " +
            "Compacts positions under the same per-product lock as upload, replacement and import. " +
            "A 503 before detach keeps the row. A 202 means the row is detached; do not submit again.",
          security: cookieOrBearerSecurity,
          parameters: [
            pathParam("id", "Product id", "uuid"),
            pathParam("imageId", "Image id", "uuid"),
          ],
          responses: {
            202: jsonResponse(
              "ImageCleanupPending",
              "Image detached; private object cleanup queued",
            ),
            204: { description: "Image detached" },
            ...authResponses,
            ...errorResponses(
              ["400", "Invalid product or image UUID"],
              ["404", "Image not found or not owned by this product"],
              [
                "503",
                "Object storage unavailable or image_cleanup_frozen during rollback; image retained",
              ],
            ),
          },
        },
      },
      "/api/v1/products/{id}/images/{imageId}": {
        get: {
          tags: ["Storefront"],
          summary: "Read a product image",
          description:
            "Reads a non-archived product's image after verifying row and private object ownership. " +
            "The public path contains lowercase UUIDs, never a bucket key. Legacy HTTP(S) references redirect.",
          parameters: [
            pathParam("id", "Product id", "uuid"),
            pathParam("imageId", "Image id", "uuid"),
          ],
          responses: {
            200: {
              description: "Image bytes",
              content: { "image/*": { schema: { type: "string", format: "binary" } } },
            },
            302: { description: "Legacy external image" },
            ...errorResponses(
              ["400", "Invalid product or image UUID"],
              ["404", "Image not found or not owned by this product"],
              ["503", "Object storage unavailable"],
            ),
          },
        },
      },
      "/api/v1/admin/inventory/{variantId}/adjust": {
        post: {
          tags: ["Admin"],
          summary: "Adjust variant stock",
          security: bearerSecurity,
          parameters: [pathParam("variantId", "Variant id")],
          requestBody: { required: true, content: jsonSchema("InventoryAdjustment") },
          responses: {
            200: jsonResponse("InventoryEnvelope"),
            ...authResponses,
            ...errorResponses(["404", "Inventory not found"]),
          },
        },
      },
      "/api/v1/admin/sessions": {
        get: {
          tags: ["Admin"],
          summary: "List booking sessions (collaborator: own only)",
          description:
            "Collaborators are scoped to their own sessions and cannot widen the scope with collaboratorId. meta.count is the total matching the filters, not the page length.",
          security: bearerSecurity,
          parameters: [
            { name: "status", in: "query", schema: { type: "string" } },
            { name: "collaboratorId", in: "query", schema: { type: "string", format: "uuid" } },
            { name: "from", in: "query", schema: { type: "string", format: "date-time" } },
            { name: "to", in: "query", schema: { type: "string", format: "date-time" } },
            { name: "limit", in: "query", schema: { type: "integer" } },
            { name: "offset", in: "query", schema: { type: "integer" } },
          ],
          responses: { 200: jsonResponse("SessionList"), ...authResponses },
        },
      },
      "/api/v1/admin/sessions/{bookingNumber}": {
        get: {
          tags: ["Admin"],
          summary: "Session detail",
          security: bearerSecurity,
          parameters: [pathParam("bookingNumber", "Booking number")],
          responses: { 200: jsonResponse("SessionEnvelope"), ...authResponses },
        },
        patch: {
          tags: ["Admin"],
          summary: "Update session status/notes",
          security: bearerSecurity,
          parameters: [pathParam("bookingNumber", "Booking number")],
          requestBody: { required: true, content: jsonSchema("SessionUpdate") },
          responses: { 200: jsonResponse("SessionEnvelope"), ...authResponses },
        },
      },
      "/api/v1/admin/sessions/{bookingNumber}/reassign": {
        post: {
          tags: ["Admin"],
          summary: "Reassign a session to another collaborator",
          security: bearerSecurity,
          parameters: [pathParam("bookingNumber", "Booking number")],
          requestBody: { required: true, content: jsonSchema("SessionReassign") },
          responses: { 200: jsonResponse("SessionEnvelope"), ...authResponses },
        },
      },
    },
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          description: "Opaque `sessions.token` value returned by /auth/login or /auth/register.",
        },
        cookieAuth: {
          type: "apiKey",
          in: "cookie",
          name: "commerce_session_user",
          description: "Existing storefront session cookie (optional when using Bearer).",
        },
      },
      schemas: {
        Error: {
          type: "object",
          required: ["error"],
          properties: {
            error: {
              type: "object",
              required: ["code", "message"],
              properties: {
                code: {
                  type: "string",
                  description:
                    "Stable machine code. Branch on this field. The full list is served by `GET /api/v1/errors`.",
                  examples: ["validation_error", "forbidden", "not_found"],
                },
                message: {
                  type: "string",
                  description:
                    "Localized, human-readable text. Presentation only; never parse it for control flow.",
                },
                details: {
                  description:
                    "Allowlisted structured data: field names, ids, `retryAfterSeconds`, or stock counts. Never exception text.",
                },
              },
            },
          },
        },
        Ok: {
          type: "object",
          properties: { data: { type: "object", properties: { ok: { type: "boolean" } } } },
        },
        ProductImportUploadRequest: {
          type: "object",
          required: ["filename", "size"],
          properties: {
            filename: { type: "string" },
            contentType: { type: "string" },
            size: { type: "integer", minimum: 1, maximum: 10000000 },
          },
        },
        ProductImportUploadEnvelope: {
          type: "object",
          required: ["data"],
          properties: {
            data: {
              type: "object",
              required: ["objectKey", "upload", "expiresAt", "maxBytes"],
              properties: {
                objectKey: { type: "string" },
                upload: {
                  type: "object",
                  required: ["url", "fields"],
                  properties: {
                    url: { type: "string" },
                    fields: { type: "object", additionalProperties: { type: "string" } },
                  },
                },
                expiresAt: { type: "string", format: "date-time" },
                maxBytes: { type: "integer" },
              },
            },
          },
        },
        ProductImportResult: {
          type: "object",
          required: ["data"],
          description:
            "Preview: 200 with `ok` plus the plan, deactivations and `issues`. Commit: 200 with a receipt when committed, or 200 with `ok: false` and `issues` when the file has an expected conflict. An unexpected commit failure returns the Error envelope with `import_commit_failed` (500) or `import_commit_conflict` (409); `import_commit_incomplete` (500) means the transaction produced no receipt.",
          properties: {
            data: {
              type: "object",
              required: ["ok"],
              properties: {
                ok: { type: "boolean" },
                format: { type: ["string", "null"] },
                fileHash: { type: "string" },
                previewToken: {
                  type: "string",
                  description:
                    "Signed preview token; bound to actor, file hash, format and plan hash.",
                },
                planHash: { type: "string" },
                mode: { type: "string", enum: ["sync", "job"] },
                requiresInventoryCapability: { type: "boolean" },
                summary: { type: "object", additionalProperties: true },
                products: { type: "array", items: { type: "object", additionalProperties: true } },
                deactivations: {
                  type: "array",
                  items: { type: "object", additionalProperties: true },
                },
                issues: {
                  type: "array",
                  description:
                    "Row/field diagnostics with stable codes; `row` is null for file-level issues.",
                  items: {
                    type: "object",
                    required: ["row", "message"],
                    properties: {
                      row: { type: ["integer", "null"] },
                      field: { type: "string" },
                      message: { type: "string" },
                      code: { type: "string" },
                    },
                  },
                },
                replayed: {
                  type: "boolean",
                  description:
                    "True when the receipt was recovered from admin_audit_log for the same committed preview; no rows were written again.",
                },
                createdProducts: { type: "integer" },
                updatedProducts: { type: "integer" },
                skippedProducts: { type: "integer" },
                createdVariants: { type: "integer" },
                updatedVariants: { type: "integer" },
                deactivatedVariants: { type: "integer" },
                stockChanges: { type: "integer" },
              },
            },
          },
        },
        Accepted: {
          type: "object",
          properties: { data: { type: "object", properties: { accepted: { type: "boolean" } } } },
        },
        User: {
          type: "object",
          required: ["id", "email", "role"],
          properties: {
            id: { type: "string", format: "uuid" },
            email: { type: "string", format: "email" },
            role: { type: "string", enum: ["customer", "collaborator", "admin", "owner"] },
          },
        },
        AuthSession: {
          type: "object",
          required: ["data"],
          properties: {
            data: {
              type: "object",
              required: ["token", "expiresAt", "user"],
              properties: {
                token: { type: "string" },
                expiresAt: { type: "string", format: "date-time" },
                user: { $ref: "#/components/schemas/User" },
              },
            },
          },
        },
        UserEnvelope: {
          type: "object",
          properties: {
            data: { type: "object", properties: { user: { $ref: "#/components/schemas/User" } } },
          },
        },
        RegisterRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", format: "email" },
            password: { type: "string", minLength: 8 },
          },
        },
        LoginRequest: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", format: "email" },
            password: { type: "string" },
            totpCode: { type: "string", description: "Required when the account has MFA enabled" },
          },
        },
        ProductVariant: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            name: { type: "string" },
            sku: { type: "string" },
            priceInCents: { type: "integer" },
            compareAtPriceInCents: {
              type: ["integer", "null"],
              description: "Display-only was-price; never charged",
            },
            currency: { type: "string" },
            options: { type: "object", additionalProperties: { type: "string" } },
            isActive: { type: "boolean" },
            weightGrams: { type: ["integer", "null"] },
            dimensionsJson: { type: ["object", "null"] },
            availableStock: { type: "integer" },
            totalStock: { type: "integer" },
            reservedStock: { type: "integer" },
          },
        },
        ProductSummary: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            slug: { type: "string" },
            title: { type: "string" },
            description: { type: ["string", "null"] },
            productType: { type: "string" },
            attributes: { type: "object", additionalProperties: { type: "string" } },
            category: {
              type: ["object", "null"],
              description:
                "Inactive category assignments are null on public routes and visible to authorized admins.",
            },
            images: { type: "array", items: { $ref: "#/components/schemas/ProductImage" } },
            variants: { type: "array", items: { $ref: "#/components/schemas/ProductVariant" } },
          },
        },
        ProductDetail: {
          allOf: [
            { $ref: "#/components/schemas/ProductSummary" },
            {
              type: "object",
              properties: {
                options: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      id: { type: "string", format: "uuid" },
                      name: { type: "string" },
                      type: { type: "string", enum: ["select", "text", "checkbox"] },
                      required: { type: "boolean" },
                      sortOrder: { type: "integer" },
                      values: { type: "array", items: { type: "object" } },
                    },
                  },
                },
              },
            },
          ],
        },
        ProductList: {
          type: "object",
          properties: {
            data: { type: "array", items: { $ref: "#/components/schemas/ProductSummary" } },
            meta: { type: "object" },
          },
        },
        Category: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            name: { type: "string" },
            slug: { type: "string" },
            description: { type: ["string", "null"] },
            translations: { type: "object" },
            parentId: { type: ["string", "null"], format: "uuid" },
            isActive: { type: "boolean" },
            sortOrder: { type: "integer" },
            productCount: { type: "integer" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        CategoryInput: {
          type: "object",
          required: ["name", "slug"],
          properties: {
            name: { type: "string" },
            slug: { type: "string" },
            description: { type: "string" },
            translations: { type: "object" },
            parentId: { type: ["string", "null"], format: "uuid" },
            isActive: { type: "boolean", default: true },
            sortOrder: { type: "integer", default: 0 },
          },
        },
        CategoryEnvelope: {
          type: "object",
          properties: { data: { $ref: "#/components/schemas/Category" } },
        },
        CategoryList: {
          type: "object",
          properties: {
            data: { type: "array", items: { $ref: "#/components/schemas/Category" } },
            meta: { type: "object" },
          },
        },
        ProductEnvelope: {
          type: "object",
          properties: { data: { $ref: "#/components/schemas/ProductSummary" } },
        },
        ProductDetailEnvelope: {
          type: "object",
          properties: { data: { $ref: "#/components/schemas/ProductDetail" } },
        },
        SelectedOptions: {
          type: "object",
          additionalProperties: {
            oneOf: [
              {
                type: "object",
                required: ["valueId"],
                properties: { valueId: { type: "string", format: "uuid" } },
              },
              { type: "object", required: ["text"], properties: { text: { type: "string" } } },
            ],
          },
          description:
            "Option-id keyed selections; labels and price deltas are resolved server-side.",
        },
        AddCartItem: {
          type: "object",
          required: ["variantId"],
          properties: {
            variantId: { type: "string", format: "uuid" },
            quantity: { type: "integer", minimum: 1, default: 1 },
            selectedOptions: { $ref: "#/components/schemas/SelectedOptions" },
            bookingNumber: {
              type: "string",
              maxLength: 100,
              description:
                "Required for booking variants after POST /api/v1/booking/reserve; the reservation must belong to the authenticated customer.",
            },
          },
        },
        UpdateCartItem: {
          type: "object",
          required: ["itemId", "quantity"],
          properties: {
            itemId: { type: "string", format: "uuid" },
            quantity: { type: "integer", minimum: 0 },
          },
        },
        RemoveCartItem: {
          oneOf: [
            {
              type: "object",
              required: ["itemId"],
              additionalProperties: false,
              properties: { itemId: { type: "string", format: "uuid" } },
            },
            {
              type: "object",
              required: ["clear"],
              additionalProperties: false,
              properties: { clear: { type: "boolean", enum: [true] } },
            },
          ],
        },
        CartItem: {
          type: "object",
          required: [
            "id",
            "variantId",
            "productType",
            "isActive",
            "quantity",
            "productTitle",
            "variantName",
            "sku",
            "unitPriceInCents",
            "optionsDeltaInCents",
            "totalPriceInCents",
            "currency",
            "availableStock",
            "selectedOptions",
          ],
          properties: {
            id: { type: "string", format: "uuid" },
            variantId: { type: "string", format: "uuid" },
            productType: { type: "string", enum: ["physical", "digital", "booking", "service"] },
            isActive: {
              type: "boolean",
              description:
                "Retired lines remain removable by id. Do not offer a new purchase or increase.",
            },
            bookingNumber: {
              type: "string",
              description: "Present for a linked booking cart line.",
            },
            quantity: { type: "integer" },
            productTitle: { type: "string" },
            variantName: { type: "string" },
            sku: { type: "string" },
            unitPriceInCents: { type: "integer" },
            optionsDeltaInCents: { type: "integer" },
            totalPriceInCents: {
              type: "integer",
              description: "(unitPriceInCents + optionsDeltaInCents) × quantity",
            },
            currency: { type: "string" },
            availableStock: { type: "integer" },
            selectedOptions: {
              type: "array",
              items: {
                type: "object",
                required: ["optionId", "optionName", "valueType", "priceDeltaInCents"],
                properties: {
                  optionId: { type: "string", format: "uuid" },
                  optionName: { type: "string" },
                  valueType: { type: "string", enum: ["select", "checkbox", "text"] },
                  valueId: { type: "string", format: "uuid" },
                  valueLabel: { type: "string" },
                  text: { type: "string" },
                  priceDeltaInCents: { type: "integer" },
                },
              },
            },
            selectedOptionRefs: {
              $ref: "#/components/schemas/SelectedOptions",
              description:
                "Validated option-id references retained for future cart edits; no prices.",
            },
          },
        },
        Cart: {
          type: "object",
          required: ["cartId", "revision", "currency", "itemCount", "subtotalInCents", "items"],
          properties: {
            cartId: { type: "string", format: "uuid" },
            userId: { type: ["string", "null"], format: "uuid" },
            revision: {
              type: "integer",
              minimum: 0,
              description:
                "Monotonic server version; clients must ignore lower revisions for the same cart.",
            },
            currency: { type: ["string", "null"] },
            itemCount: { type: "integer" },
            subtotalInCents: { type: "integer" },
            items: { type: "array", items: { $ref: "#/components/schemas/CartItem" } },
          },
        },
        CartEnvelope: {
          type: "object",
          properties: { data: { $ref: "#/components/schemas/Cart" } },
        },
        Address: {
          type: "object",
          required: ["fullName", "line1", "city", "state", "postalCode", "country"],
          properties: {
            fullName: { type: "string" },
            line1: { type: "string" },
            line2: { type: "string" },
            city: { type: "string" },
            state: { type: "string" },
            postalCode: { type: "string" },
            country: {
              type: "string",
              pattern: "^\\s*[A-Za-z]{2}\\s*$",
              description:
                "Assigned ISO 3166-1 alpha-2 code. Trimmed and uppercased; not inferred from locale or currency. Unknown codes fail validation.",
              examples: ["MX", "us"],
            },
          },
        },
        CheckoutRequest: {
          type: "object",
          required: ["shippingAddress", "acceptTerms", "acceptPrivacy"],
          properties: {
            acceptTerms: {
              type: "boolean",
              const: true,
              description:
                "Required explicit acceptance; missing/false is 422. Versions are resolved by the server.",
            },
            acceptPrivacy: {
              type: "boolean",
              const: true,
              description:
                "Required privacy acceptance, not marketing consent. Unknown/live-unready legal state returns 503 for new orders; existing settled/pending replays preserve original consent.",
            },
            guestEmail: {
              type: "string",
              format: "email",
              description: "Required when unauthenticated",
            },
            shippingAddress: { $ref: "#/components/schemas/Address" },
            billingAddress: {
              $ref: "#/components/schemas/Address",
              description:
                "Only an omitted billing address inherits the validated shipping address.",
            },
            paymentProvider: { type: "string", enum: ["stripe", "conekta"] },
            locale: {
              type: "string",
              enum: ["en", "es-MX"],
              default: "en",
              description:
                "Shipping and tax are server-side store policy and are deliberately not part of this request contract.",
            },
          },
        },
        CheckoutResult: {
          type: "object",
          properties: {
            data: {
              type: "object",
              required: ["orderNumber", "paymentStatus", "provider"],
              properties: {
                orderNumber: { type: "string" },
                redirectUrl: {
                  type: ["string", "null"],
                  description: "Provider-hosted checkout URL when a session exists",
                },
                paymentStatus: {
                  type: "string",
                  enum: ["session_created", "already_settled", "refunded"],
                  description:
                    "session_created starts a provider session; already_settled replays a paid order; refunded replays a terminally refunded order without reopening it or presenting it as paid.",
                },
                provider: { type: "string", enum: ["stripe", "conekta"] },
                order: { $ref: "#/components/schemas/OrderSummary" },
              },
            },
          },
        },
        AccountDeletionRequest: {
          type: "object",
          required: ["id", "status", "requestedAt", "scheduledFor"],
          properties: {
            id: { type: "string", format: "uuid" },
            status: {
              type: "string",
              enum: ["scheduled", "executing", "completed", "cancelled", "blocked"],
            },
            requestedAt: { type: "string", format: "date-time" },
            scheduledFor: { type: "string", format: "date-time" },
            cancelledAt: { type: ["string", "null"], format: "date-time" },
            completedAt: { type: ["string", "null"], format: "date-time" },
            blockedReason: { type: ["string", "null"] },
          },
        },
        PrivacyRequest: {
          type: "object",
          required: ["id", "type", "status", "channel", "responseDueAt", "createdAt", "updatedAt"],
          properties: {
            id: { type: "string", format: "uuid" },
            type: {
              type: "string",
              enum: ["access", "rectification", "cancellation", "opposition"],
            },
            status: {
              type: "string",
              enum: [
                "received",
                "in_review",
                "awaiting_subject",
                "resolved",
                "rejected",
                "cancelled",
              ],
            },
            channel: { type: "string", enum: ["account", "email", "admin"] },
            details: { type: ["string", "null"] },
            responseDueAt: { type: "string", format: "date-time" },
            executionDueAt: { type: ["string", "null"], format: "date-time" },
            respondedAt: { type: ["string", "null"], format: "date-time" },
            responseSummary: { type: ["string", "null"] },
            closedAt: { type: ["string", "null"], format: "date-time" },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        OrderSummary: {
          type: "object",
          properties: {
            orderNumber: { type: "string" },
            status: { type: "string" },
            currency: { type: "string" },
            customerEmail: { type: ["string", "null"] },
            assignedToUserId: { type: ["string", "null"] },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
            subtotalInCents: { type: "integer" },
            taxInCents: { type: "integer" },
            shippingInCents: { type: "integer" },
            totalInCents: { type: "integer" },
          },
        },
        OrderSummaryEnvelope: {
          type: "object",
          properties: { data: { $ref: "#/components/schemas/OrderSummary" } },
        },
        OrderSummaryList: {
          type: "object",
          properties: {
            data: { type: "array", items: { $ref: "#/components/schemas/OrderSummary" } },
            meta: { type: "object" },
          },
        },
        OrderItem: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            productTitle: { type: "string" },
            variantName: { type: "string" },
            sku: { type: "string" },
            quantity: { type: "integer" },
            optionsSnapshot: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  optionId: { type: "string" },
                  optionName: { type: "string" },
                  valueType: { type: "string" },
                  valueLabel: { type: "string" },
                  text: { type: "string" },
                  priceDeltaInCents: { type: "integer" },
                },
              },
            },
            unitPriceInCents: { type: "integer" },
            totalPriceInCents: { type: "integer" },
          },
        },
        OrderDetail: {
          allOf: [
            { $ref: "#/components/schemas/OrderSummary" },
            {
              type: "object",
              properties: {
                items: { type: "array", items: { $ref: "#/components/schemas/OrderItem" } },
                addresses: { type: "array", items: { $ref: "#/components/schemas/Address" } },
                payments: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      provider: { type: "string" },
                      status: { type: "string" },
                      currency: { type: "string" },
                      createdAt: { type: "string", format: "date-time" },
                      amountInCents: { type: "integer" },
                    },
                  },
                },
              },
            },
          ],
        },
        OrderDetailEnvelope: {
          type: "object",
          properties: { data: { $ref: "#/components/schemas/OrderDetail" } },
        },
        Slot: {
          type: "object",
          properties: {
            start: { type: "string", format: "date-time" },
            end: { type: "string", format: "date-time" },
            availableCollaboratorIds: { type: "array", items: { type: "string", format: "uuid" } },
          },
        },
        SlotList: {
          type: "object",
          properties: { data: { type: "array", items: { $ref: "#/components/schemas/Slot" } } },
        },
        ReserveSlot: {
          type: "object",
          required: ["variantId", "scheduledStartAt", "scheduledEndAt"],
          properties: {
            variantId: { type: "string", format: "uuid" },
            scheduledStartAt: { type: "string", format: "date-time" },
            scheduledEndAt: { type: "string", format: "date-time" },
            collaboratorId: { type: "string", format: "uuid" },
          },
        },
        Booking: {
          type: "object",
          properties: {
            bookingNumber: { type: "string" },
            status: { type: "string" },
            scheduledStartAt: { type: "string", format: "date-time" },
            scheduledEndAt: { type: "string", format: "date-time" },
            durationMinutes: { type: "integer" },
            meetingProvider: { type: "string" },
            meetingUrl: { type: ["string", "null"] },
            voiceOnlyUrl: { type: ["string", "null"] },
            customerNotes: { type: ["string", "null"] },
            collaboratorNotes: { type: ["string", "null"] },
            cancelledBy: { type: ["string", "null"] },
            cancelReason: { type: ["string", "null"] },
          },
        },
        BookingEnvelope: {
          type: "object",
          properties: { data: { $ref: "#/components/schemas/Booking" } },
        },
        BookingList: {
          type: "object",
          properties: { data: { type: "array", items: { $ref: "#/components/schemas/Booking" } } },
        },
        CancelBookingRequest: {
          type: "object",
          properties: { reason: { type: "string" } },
        },
        RescheduleBookingRequest: {
          type: "object",
          required: ["scheduledStartAt", "scheduledEndAt"],
          properties: {
            scheduledStartAt: { type: "string", format: "date-time" },
            scheduledEndAt: { type: "string", format: "date-time" },
          },
        },
        Session: {
          allOf: [
            { $ref: "#/components/schemas/Booking" },
            {
              type: "object",
              properties: {
                id: { type: "string", format: "uuid" },
                userId: { type: ["string", "null"] },
                collaboratorId: { type: "string", format: "uuid" },
                variantId: { type: ["string", "null"] },
                orderId: { type: ["string", "null"] },
                customerEmail: { type: ["string", "null"] },
                customerName: { type: ["string", "null"] },
              },
            },
          ],
        },
        SessionEnvelope: {
          type: "object",
          properties: { data: { $ref: "#/components/schemas/Session" } },
        },
        SessionList: {
          type: "object",
          properties: { data: { type: "array", items: { $ref: "#/components/schemas/Session" } } },
        },
        SessionUpdate: {
          type: "object",
          required: ["status"],
          properties: {
            status: {
              type: "string",
              enum: ["pending", "confirmed", "completed", "cancelled", "no_show"],
            },
            collaboratorNotes: { type: "string" },
          },
        },
        SessionReassign: {
          type: "object",
          required: ["collaboratorId"],
          properties: { collaboratorId: { type: "string", format: "uuid" } },
        },
        InventoryAdjustment: {
          type: "object",
          required: ["adjustment"],
          properties: { adjustment: { type: "integer" } },
        },
        InventoryEnvelope: {
          type: "object",
          properties: {
            data: {
              type: "object",
              properties: {
                variantId: { type: "string", format: "uuid" },
                totalStock: { type: "integer" },
                reservedStock: { type: "integer" },
                availableStock: { type: "integer" },
              },
            },
          },
        },
        ImageCleanupPending: {
          type: "object",
          required: ["data"],
          properties: {
            data: {
              type: "object",
              required: ["status"],
              properties: { status: { type: "string", const: "cleanup_pending" } },
            },
          },
        },
        ProductImageInputs: {
          type: "array",
          maxItems: 10,
          description:
            "HTTP(S) URLs only. On update, omit to preserve; supply an array to replace, including [] to clear. Private keys are not accepted. " +
            "Sort by sortOrder (default 0), breaking ties by input order. Stored positions are consecutive from zero.",
          items: {
            type: "object",
            required: ["url"],
            properties: {
              url: { type: "string", format: "uri" },
              altText: { type: "string", maxLength: 255 },
              sortOrder: { type: "integer" },
            },
          },
        },
        ProductTitleInput: {
          type: "string",
          pattern: "\\S",
          description:
            "Leading and trailing whitespace is trimmed before the 1–255 length check. Internal spacing is preserved.",
        },
        CreateProductRequest: {
          type: "object",
          required: ["title", "slug", "categoryId", "variants"],
          properties: {
            title: { $ref: "#/components/schemas/ProductTitleInput" },
            slug: { type: "string" },
            description: { type: "string" },
            categoryId: { type: "string", format: "uuid" },
            productType: { type: "string", enum: ["physical", "digital", "booking"] },
            attributes: { type: "object", additionalProperties: { type: "string" } },
            variants: { type: "array", items: { type: "object" } },
            images: { $ref: "#/components/schemas/ProductImageInputs" },
            options: { type: "array", items: { type: "object" } },
            metadata: { type: "object" },
          },
        },
        UpdateProductRequest: {
          type: "object",
          required: ["title", "slug", "categoryId", "variants"],
          properties: {
            title: { $ref: "#/components/schemas/ProductTitleInput" },
            slug: { type: "string" },
            description: { type: ["string", "null"] },
            categoryId: { type: "string", format: "uuid" },
            productType: { type: "string", enum: ["physical", "digital", "booking"] },
            attributes: { type: "object", additionalProperties: { type: "string" } },
            isArchived: { type: "boolean" },
            images: { $ref: "#/components/schemas/ProductImageInputs" },
            variants: { type: "array", items: { type: "object" } },
          },
        },
        ArchivedEnvelope: {
          type: "object",
          properties: {
            data: {
              type: "object",
              properties: { id: { type: "string", format: "uuid" }, archived: { type: "boolean" } },
            },
          },
        },
        PromptDraft: {
          type: "object",
          properties: {
            id: { type: "string" },
            title: { type: "string" },
            prompt: { type: "string" },
            copyHint: { type: "string" },
          },
        },
        PromptDraftList: {
          type: "object",
          properties: {
            data: {
              type: "object",
              properties: {
                productId: { type: "string", format: "uuid" },
                locale: { type: "string", enum: ["en", "es-MX"] },
                drafts: { type: "array", items: { $ref: "#/components/schemas/PromptDraft" } },
              },
            },
          },
        },
        ProductImage: {
          type: "object",
          properties: {
            id: { type: "string", format: "uuid" },
            url: {
              type: "string",
              description:
                "Stable public image path or legacy HTTP(S) URL; the storage key is private",
            },
            name: { type: "string", description: "Display filename derived from the storage key" },
            altText: { type: ["string", "null"] },
            sortOrder: { type: "integer" },
          },
        },
        ProductImageEnvelope: {
          type: "object",
          properties: { data: { $ref: "#/components/schemas/ProductImage" } },
        },
        ProductImageList: {
          type: "object",
          properties: {
            data: { type: "array", items: { $ref: "#/components/schemas/ProductImage" } },
          },
        },
        ContactMessage: {
          type: "object",
          required: ["name", "email", "message"],
          properties: {
            name: { type: "string" },
            email: { type: "string", format: "email" },
            subject: { type: "string" },
            orderNumber: { type: "string" },
            message: { type: "string" },
            consent: {
              description:
                "Explicit acceptance of the privacy notice. Required: a submission without it is refused.",
              oneOf: [
                { type: "boolean", enum: [true] },
                { type: "string", enum: ["on", "true", "1", "yes"] },
              ],
            },
            locale: {
              type: "string",
              enum: ["en", "es-MX"],
              description: "Locale used to resolve which privacy version is recorded",
            },
          },
        },
        ContactAccepted: {
          type: "object",
          properties: {
            data: {
              type: "object",
              properties: {
                accepted: { type: "boolean" },
                id: { type: "string", format: "uuid" },
                notified: {
                  type: "boolean",
                  description:
                    "Whether the store notification was delivered; false is stored, not lost",
                },
              },
            },
          },
        },
        NewsletterRequest: {
          type: "object",
          required: ["email"],
          properties: {
            email: { type: "string", format: "email" },
            source: { type: "string", description: "Optional acquisition source, e.g. footer" },
            website: {
              type: "string",
              description: "Honeypot; any non-empty value is dropped silently",
            },
            consent: {
              description: "Explicit acceptance of the privacy notice. Required (ISS-127 AC-05).",
              oneOf: [
                { type: "boolean", enum: [true] },
                { type: "string", enum: ["on", "true", "1", "yes"] },
              ],
            },
            locale: {
              type: "string",
              enum: ["en", "es-MX"],
              description: "Locale used to resolve which privacy version is recorded",
            },
          },
        },
        NewsletterResult: {
          type: "object",
          properties: {
            data: {
              type: "object",
              properties: {
                status: { type: "string", enum: ["subscribed", "duplicate", "resubscribed"] },
              },
            },
          },
        },
        UnsubscribeStatus: {
          type: "object",
          properties: {
            data: {
              type: "object",
              properties: {
                valid: { type: "boolean", description: "GET only: whether the token is usable" },
                email: { type: "string", description: "GET only: the masked address" },
                status: {
                  type: "string",
                  enum: ["unsubscribed", "already_unsubscribed"],
                  description: "POST only",
                },
              },
            },
          },
        },
        DownloadUrlEnvelope: {
          type: "object",
          properties: {
            data: {
              type: "object",
              properties: {
                url: { type: "string", format: "uri" },
                expiresInSeconds: { type: "integer" },
              },
            },
          },
        },
      },
    },
  };
}
