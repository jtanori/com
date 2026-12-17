"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getLocale } from "next-intl/server";
import { cartService, ProvisionalBookingCartAddFailure } from "@/modules/cart/service";
import { toCartResponse } from "@/modules/api/projections";
import type { CartResponseSnapshot } from "@/modules/cart/types";
import {
  abandonProvisionalCartBooking,
  compensateProvisionalBookingCartAddFailure,
} from "@/modules/booking/service";
import { SelectedOptionsInputSchema, type SelectedOptionsInput } from "@/modules/catalog/types";
import { getCurrentUser } from "@/modules/auth/service";
import { can } from "@/modules/auth/permissions";
import { BOOKING_CART_HANDOFF_PATTERN } from "@/modules/booking/cart-handoff";
import { inventoryService } from "@/modules/inventory/service";
import { StockBelowReservedError, StockOutOfRangeError } from "@/modules/inventory/types";
import { paymentService } from "@/modules/payments/service";
import type { PaymentProviderName } from "@/modules/payments/types";
import { siteUrl } from "@/modules/seo/site-url";
import { createCheckoutSession } from "@/modules/checkout/service";
import { requireCheckoutConsent } from "@/modules/compliance/consent";
import { DomainError } from "@/infrastructure/errors/domain-error";
import { InsufficientStockError } from "@/modules/inventory/types";
import { z } from "zod";
import {
  ORDER_PROOF_COOKIE,
  appendProofCookie,
  issueOrderProof,
} from "@/modules/orders/order-proof";

const CART_COOKIE_NAME = "commerce_guest_session";

async function getOrCreateSessionId(): Promise<string> {
  const cookieStore = await cookies();
  let session = cookieStore.get(CART_COOKIE_NAME)?.value;
  if (!session) {
    // Cryptographically random: the guest-cart possession model relies on the
    // session id being unguessable. (Pre-existing cookie values in the older
    // `guest_<timestamp>_<rand>` format keep resolving — lookup is by value.)
    session = `guest_${randomUUID()}`;
    cookieStore.set(CART_COOKIE_NAME, session, {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30, // 30 days
    });
  }
  return session;
}

/** Establish HTTP-only guest possession before a first add can commit. This
 * action never creates a cart row or exposes the session value to JavaScript. */
export async function prepareCartSessionAction(): Promise<void> {
  await getOrCreateSessionId();
}

/** Cookie-only recheck for a queued cold tab; it must not create an empty cart row. */
export async function hasGuestCartSessionAction(): Promise<boolean> {
  return Boolean((await cookies()).get(CART_COOKIE_NAME)?.value);
}

/** Best-effort abandonment when the provider definitely sent no add.
 * The service applies the authenticated role and refuses stale/linked holds. */
export async function releaseUnsentCartBookingAction(
  bookingNumber: string,
  variantId: string,
  bookingHandoff: string,
) {
  const user = await getCurrentUser();
  if (!user) return { ok: false as const, code: "forbidden" };
  const number = z.string().trim().min(1).max(128).safeParse(bookingNumber);
  const variant = z.string().uuid().safeParse(variantId);
  const handoff = z.string().regex(BOOKING_CART_HANDOFF_PATTERN).safeParse(bookingHandoff);
  if (!number.success || !variant.success || !handoff.success) {
    return { ok: false as const, code: "validation_error" };
  }
  try {
    await abandonProvisionalCartBooking({
      bookingNumber: number.data,
      userId: user.id,
      role: user.role,
      variantId: variant.data.toLowerCase(),
      handoff: handoff.data,
    });
    return { ok: true as const };
  } catch (error) {
    if (error instanceof DomainError) return { ok: false as const, code: error.code };
    throw error;
  }
}

function cartLineFallbackFromForm(formData: FormData) {
  const variantId = z.string().uuid().safeParse(formData.get("variantId"));
  if (!variantId.success) return undefined;

  let rawSelections: unknown = {};
  const selectionField = formData.get("selectedOptions");
  if (typeof selectionField === "string" && selectionField.trim()) {
    try {
      rawSelections = JSON.parse(selectionField);
    } catch {
      return undefined;
    }
  }
  const selections = SelectedOptionsInputSchema.safeParse(rawSelections);
  if (!selections.success) return undefined;

  const bookingNumber = String(formData.get("bookingNumber") ?? "").trim();
  return {
    variantId: variantId.data.toLowerCase(),
    selectedOptions: selections.data,
    ...(bookingNumber ? { bookingNumber } : {}),
  };
}

export async function addToCartAction(formData: FormData) {
  const variantId = formData.get("variantId") as string;
  const quantity = parseInt((formData.get("quantity") as string) || "1", 10);
  const selectedOptionsRaw = formData.get("selectedOptions");
  const bookingNumber = String(formData.get("bookingNumber") ?? "").trim() || null;
  const bookingOwner = bookingNumber ? await getCurrentUser() : null;

  if (!variantId) throw new Error("Variant ID is required");
  if (bookingNumber && !bookingOwner) {
    return { ok: false as const, code: "forbidden" };
  }

  // Purchase-time customizations (ISS-115): the client sends only option-id
  // references / free text as JSON. Deltas and labels are resolved
  // server-side in cartService.addItem — never from this payload.
  let selectedOptions: SelectedOptionsInput = {};
  if (typeof selectedOptionsRaw === "string" && selectedOptionsRaw.trim().length > 0) {
    let parsedJson: unknown;
    try {
      parsedJson = JSON.parse(selectedOptionsRaw);
    } catch {
      throw new Error("selectedOptions must be a JSON object");
    }
    selectedOptions = SelectedOptionsInputSchema.parse(parsedJson);
  }

  const sessionId = await getOrCreateSessionId();
  let savedCart: CartResponseSnapshot;
  let savedCartItemId: string | undefined;

  try {
    if (bookingNumber && bookingOwner) {
      const added = await cartService.addItemForGuestSession(
        sessionId,
        { variantId, quantity, selectedOptions },
        {
          bookingReservation: { bookingNumber, userId: bookingOwner.id },
          authenticatedUserId: bookingOwner.id,
        },
      );
      savedCart = toCartResponse(added.cart);
      savedCartItemId = added.cartItemId;
    } else {
      const created = await cartService.addItemForGuestSession(sessionId, {
        variantId,
        quantity,
        selectedOptions,
      });
      savedCart = toCartResponse(created.cart);
      savedCartItemId = created.cartItemId;
    }
  } catch (error) {
    if (error instanceof ProvisionalBookingCartAddFailure && bookingOwner) {
      // The transaction wrapper proves the cart write rolled back after the
      // matching owned hold was verified. Ambiguous action/commit failures are
      // not wrapped, so their slot hold is never released here.
      await compensateProvisionalBookingCartAddFailure({
        bookingNumber: error.bookingNumber,
        userId: bookingOwner.id,
        variantId,
      });
      return { ok: false as const, code: "booking_cart_add_failed" };
    }
    if (error instanceof DomainError) {
      return { ok: false as const, code: error.code };
    }
    if (error instanceof InsufficientStockError) {
      return { ok: false as const, code: "insufficient_stock" };
    }
    throw error;
  }
  revalidatePath("/[locale]/cart", "page");
  revalidatePath("/[locale]", "layout");
  return {
    ok: true as const,
    currency: savedCart.currency,
    cart: savedCart,
    ...(savedCartItemId ? { cartItemId: savedCartItemId } : {}),
  };
}

/** Authoritative, cookie-scoped cart read used on reload, drawer open, and cross-tab changes. */
export async function getCartSnapshotAction() {
  const cookieStore = await cookies();
  const sessionId = cookieStore.get(CART_COOKIE_NAME)?.value;
  if (!sessionId) return { ok: true as const, cart: null };

  try {
    const cart = await cartService.readGuestCart(sessionId);
    if (!cart) return { ok: true as const, cart: null };
    return { ok: true as const, cart: toCartResponse(cart) };
  } catch (error) {
    if (error instanceof DomainError) {
      return { ok: false as const, code: error.code };
    }
    throw error;
  }
}

export async function updateCartItemAction(formData: FormData) {
  const itemId = String(formData.get("itemId") ?? "");
  const quantity = Number.parseInt(String(formData.get("quantity") ?? ""), 10);
  if (!Number.isSafeInteger(quantity) || quantity < 0) {
    return { ok: false as const, code: "validation_error" };
  }

  const sessionId = await getOrCreateSessionId();
  const cartId = await cartService.getOrCreateGuestCart(sessionId);

  try {
    const cart = await cartService.updateItemQuantity(
      cartId,
      itemId,
      quantity,
      cartLineFallbackFromForm(formData),
    );
    if (!cart) return { ok: false as const, code: "not_found" };
    revalidatePath("/[locale]/cart", "page");
    return { ok: true as const, cart: toCartResponse(cart) };
  } catch (error) {
    if (error instanceof DomainError) return { ok: false as const, code: error.code };
    if (error instanceof InsufficientStockError) {
      return { ok: false as const, code: "insufficient_stock" };
    }
    throw error;
  }
}

export async function removeCartItemAction(formData: FormData) {
  const itemId = String(formData.get("itemId") ?? "");
  const sessionId = await getOrCreateSessionId();
  const cartId = await cartService.getOrCreateGuestCart(sessionId);

  try {
    const cart = await cartService.removeItem(cartId, itemId, cartLineFallbackFromForm(formData));
    if (!cart) return { ok: false as const, code: "not_found" };
    revalidatePath("/[locale]/cart", "page");
    return { ok: true as const, cart: toCartResponse(cart) };
  } catch (error) {
    if (error instanceof DomainError) return { ok: false as const, code: error.code };
    throw error;
  }
}

/** Recovery path for a legacy cart whose line currencies cannot be totaled. */
export async function clearCartAction() {
  const sessionId = await getOrCreateSessionId();
  const cartId = await cartService.getOrCreateGuestCart(sessionId);
  await cartService.clearCart(cartId);
  const cart = await cartService.getCart(cartId);
  revalidatePath("/[locale]/cart", "page");
  revalidatePath("/[locale]/checkout", "page");
  revalidatePath("/[locale]", "layout");
  return { ok: true as const, cart: cart ? toCartResponse(cart) : null };
}

function resolveCheckoutProvider(formData: FormData): PaymentProviderName {
  const requested = String(formData.get("paymentProvider") || "").toLowerCase();
  if (requested === "stripe" || requested === "conekta") return requested;
  if (paymentService.isConfigured("stripe")) return "stripe";
  if (paymentService.isConfigured("conekta")) return "conekta";
  return "stripe";
}

export type CheckoutPaymentStatus = "session_created" | "already_settled" | "refunded";

export interface CheckoutActionResult {
  orderNumber: string;
  redirectUrl: string | null;
  paymentStatus: CheckoutPaymentStatus;
  provider: PaymentProviderName;
}

export async function checkoutAction(formData: FormData): Promise<CheckoutActionResult> {
  const consent = requireCheckoutConsent({
    acceptTerms: formData.get("acceptTerms") === "on",
    acceptPrivacy: formData.get("acceptPrivacy") === "on",
  });
  const sessionId = await getOrCreateSessionId();

  // ISS-180 / ACCOUNT-AUDIT U-C01: this action never passed `userId`, so a
  // signed-in buyer's web order was written with user_id = NULL. It never
  // appeared in their account, and the ownership check ISS-181 adds would have
  // classified them as a guest and hidden their own order from them.
  //
  // Identity is read from the session only. No `userId` form field is consulted
  // anywhere below: accepting one would turn an identity fix into an
  // impersonation hole (ACCT-AC-05).
  //
  // The cart stays session-scoped on purpose. Every cart action (add, update,
  // remove) resolves the cart from the cookie session, so making checkout use
  // the user cart alone would empty a signed-in buyer's basket at the last
  // step. Unifying carts on user identity is a separate change with its own
  // migration for existing guest carts.
  const buyer = await getCurrentUser();
  const cartId = await cartService.getOrCreateGuestCart(sessionId);

  const email = String(formData.get("email") || "");
  const fullName = String(formData.get("fullName") || "");
  const line1 = String(formData.get("line1") || "");
  const city = String(formData.get("city") || "");
  const state = String(formData.get("state") || "");
  const postalCode = String(formData.get("postalCode") || "");
  const country = String(formData.get("country") || "US")
    .toUpperCase()
    .substring(0, 2);

  // Shared with POST /api/v1/checkout: the service owns the ISS-105 retry,
  // compensation, and provider-configuration failure rules. The action keeps
  // only the cookie-cart plumbing and the post-mutation revalidation.
  const result = await createCheckoutSession({
    ...consent,
    cartId,
    // Keep guestEmail even when signed in: the payment provider and the
    // confirmation email both read `customerEmail` from `order.guestEmail`
    // (checkout/service.ts:195), so dropping it would send a receipt to
    // `null`. Identity and contact address are different questions — `userId`
    // answers "whose order is this", `guestEmail` answers "where does the
    // receipt go".
    guestEmail: email,
    userId: buyer?.id,
    shippingAddress: { fullName, line1, city, state, postalCode, country },
    billingAddress: { fullName, line1, city, state, postalCode, country },
    // Shipping/tax are server-side policy applied inside createCheckoutSession.
    paymentProvider: resolveCheckoutProvider(formData),
    locale: await getLocale(),
    baseUrl: siteUrl(),
  });

  // ISS-181: remember that *this browser* placed this order, so the
  // confirmation page can be shown without asking the buyer to re-type their
  // email, and without leaving the page readable by anyone who guesses an
  // order number. Signed with a server secret and bound to the order id.
  const cookieStore = await cookies();
  cookieStore.set(
    ORDER_PROOF_COOKIE,
    appendProofCookie(cookieStore.get(ORDER_PROOF_COOKIE)?.value, issueOrderProof(result.orderId)),
    {
      path: "/",
      httpOnly: true,
      sameSite: "lax",
      // Long enough for the link in a confirmation email to keep working.
      maxAge: 60 * 60 * 24 * 180,
    },
  );

  revalidatePath("/[locale]/cart", "page");
  revalidatePath("/[locale]", "layout");

  return {
    orderNumber: result.orderNumber,
    redirectUrl: result.redirectUrl,
    paymentStatus: result.paymentStatus,
    provider: result.provider,
  };
}

export async function adjustInventoryAction(formData: FormData) {
  // A bare `throw` in a server action surfaces to the user as a 500 with a
  // stack trace — not a permission error. The pages that render this form
  // already guard themselves, so reaching here unauthenticated means a stale
  // tab or a crafted POST; either way the honest answer is a redirect, not a
  // crash.
  const locale = String(formData.get("locale") || "en");
  const user = await getCurrentUser();
  if (!user || !can(user.role, "inventory:manage")) {
    redirect(`/${locale}/login`);
  }

  const variantId = String(formData.get("variantId") || "");
  // Read the field the forms actually submit. The dashboard used to send
  // "delta" while this read "adjustment", so every adjust from the first
  // screen an operator sees threw "Invalid variant or adjustment value"
  // (DASHBOARD-AUDIT C-01). A comment here so the two names cannot drift
  // silently again.
  const rawAdjustment = formData.get("adjustment");
  const adjustment = Number.parseInt(String(rawAdjustment ?? ""), 10);

  if (!variantId || !Number.isFinite(adjustment)) {
    redirect(`/${locale}/admin/inventory?error=invalid_adjustment`);
  }

  let updated;
  try {
    updated = await inventoryService.adjustStock(variantId, adjustment);
  } catch (error) {
    if (error instanceof StockBelowReservedError) {
      redirect(`/${locale}/admin/inventory?error=stock_below_reserved`);
    }
    if (error instanceof StockOutOfRangeError) {
      redirect(`/${locale}/admin/inventory?error=stock_out_of_range`);
    }
    throw error;
  }
  if (!updated) {
    // adjustStock returns null when the variant has no inventory row; that is
    // a real miss, not a silent no-op.
    redirect(`/${locale}/admin/inventory?error=unknown_variant`);
  }

  revalidatePath("/[locale]/admin/inventory", "page");
  // The dashboard shows the same figures, so both must be revalidated or the
  // operator sees the old number and assumes the adjust failed.
  revalidatePath("/[locale]/admin", "page");
}
