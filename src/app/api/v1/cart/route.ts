import { randomUUID } from "node:crypto";
import { z } from "zod";
import { cartService, ProvisionalBookingCartAddFailure } from "@/modules/cart/service";
import { AddToCartSchema, CartUuidSchema } from "@/modules/cart/types";
import { InvalidOptionSelectionError } from "@/modules/catalog/customizations";
import { toCartResponse } from "@/modules/api/projections";
import { ApiError, handleApi, json, parseJsonBody } from "../_lib/http";
import { CART_COOKIE_NAME, CART_ID_HEADER, resolveCartId, cartResponseHeaders } from "../_lib/cart";
import { resolveApiUser } from "../_lib/auth";

const UpdateItemSchema = z.object({
  itemId: CartUuidSchema,
  quantity: z.number().int().min(0),
});

/**
 * Exactly one explicit DELETE intent (ISS-304). An empty body, `{ clear: false }`,
 * both fields, or an unknown field is a validation error, never a silent
 * whole-cart clear.
 */
const RemoveItemSchema = z.union([
  z.object({ itemId: z.string().uuid() }).strict(),
  z.object({ clear: z.literal(true) }).strict(),
]);

const ApiAddToCartSchema = AddToCartSchema.extend({
  /** Required to add a booking variant; bound to the authenticated owner. */
  bookingNumber: z.string().trim().min(1).max(100).optional(),
});

async function loadCart(cartId: string) {
  const cart = await cartService.getCart(cartId);
  if (!cart) {
    throw new ApiError(404, "cart_not_found", "Cart not found");
  }
  return cart;
}

export const GET = handleApi(async (request) => {
  const user = await resolveApiUser(request);
  const cartId = (await resolveCartId(request, user))!;
  const cart = await loadCart(cartId);
  return json({ data: toCartResponse(cart) }, { headers: cartResponseHeaders(cartId) });
});

export const POST = handleApi(async (request) => {
  const user = await resolveApiUser(request);
  const parsed = await parseJsonBody(request, ApiAddToCartSchema);
  const { bookingNumber, ...input } = parsed;
  if (bookingNumber && !user) {
    throw new ApiError(
      401,
      "authentication_required",
      "Adding a booking reservation requires its authenticated customer.",
    );
  }
  const bookingReservation = bookingNumber && user ? { bookingNumber, userId: user.id } : undefined;
  const cartId = await resolveCartId(request, user, { create: false });

  try {
    if (cartId) {
      const cart = await cartService.addItem(cartId, input, bookingReservation);
      if (!cart) {
        throw new ApiError(500, "cart_update_failed", "Cart could not be updated");
      }
      return json({ data: toCartResponse(cart) }, { headers: cartResponseHeaders(cartId) });
    }

    // A caller-supplied id must identify an existing cart. Do not silently create
    // a different cart if it is stale or mistyped.
    if (!user && request.headers.has(CART_ID_HEADER)) {
      throw new ApiError(404, "cart_not_found", "No cart exists for the supplied X-Cart-Id");
    }

    // For an identity with no cart yet, let the service validate currency and
    // price compatibility before inserting anything. The new cart and its first
    // line are created atomically, including a linked booking hold when supplied.
    const guestSessionId = request.cookies.get(CART_COOKIE_NAME)?.value || `api_${randomUUID()}`;
    const created = user
      ? await cartService.addItemForUser(user.id, input, bookingReservation)
      : await cartService.addItemForGuestSession(guestSessionId, input);
    return json(
      { data: toCartResponse(created.cart) },
      { headers: cartResponseHeaders(created.cartId) },
    );
  } catch (error) {
    if (error instanceof ProvisionalBookingCartAddFailure && bookingReservation) {
      throw new ApiError(
        409,
        "booking_cart_add_failed",
        "The reserved booking could not be added to the cart.",
        { holdReleased: error.holdReleased },
      );
    }
    if (error instanceof InvalidOptionSelectionError) {
      throw new ApiError(400, "validation_error", "Invalid customization selection.");
    }
    throw error;
  }
});

export const PATCH = handleApi(async (request) => {
  const user = await resolveApiUser(request);
  // Validate before any lookup: a malformed mutation cannot initialize or
  // mutate a persistent cart.
  const input = await parseJsonBody(request, UpdateItemSchema);
  const cartId = await resolveCartId(request, user, { create: false });
  if (!cartId) {
    throw new ApiError(404, "cart_not_found", "No cart exists for this request");
  }

  const cart = await cartService.updateItemQuantity(cartId, input.itemId, input.quantity);
  if (!cart) {
    throw new ApiError(404, "cart_item_not_found", "Cart item not found");
  }
  return json({ data: toCartResponse(cart) }, { headers: cartResponseHeaders(cartId) });
});

export const DELETE = handleApi(async (request) => {
  const user = await resolveApiUser(request);
  // Validate before any lookup: a malformed DELETE cannot initialize or clear
  // a persistent cart.
  const input = await parseJsonBody(request, RemoveItemSchema);
  const cartId = await resolveCartId(request, user, { create: false });
  if (!cartId) {
    throw new ApiError(404, "cart_not_found", "No cart exists for this request");
  }

  if ("clear" in input) {
    await cartService.clearCart(cartId);
  } else {
    const removed = await cartService.removeItem(cartId, input.itemId);
    if (!removed) {
      throw new ApiError(404, "cart_item_not_found", "Cart item not found");
    }
    return json({ data: toCartResponse(removed) }, { headers: cartResponseHeaders(cartId) });
  }

  const cart = await loadCart(cartId);
  return json({ data: toCartResponse(cart) }, { headers: cartResponseHeaders(cartId) });
});
