import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getOrCreateGuestCart: vi.fn(),
  updateItemQuantity: vi.fn(),
  user: vi.fn(),
  abandon: vi.fn(),
  compensate: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (name: string) =>
      name === "commerce_guest_session" ? { value: "guest-quantity-test" } : undefined,
    set: vi.fn(),
  }),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("next/navigation", () => ({ redirect: vi.fn() }));
vi.mock("next-intl/server", () => ({ getLocale: async () => "en" }));
vi.mock("@/modules/cart/service", () => ({
  cartService: {
    getOrCreateGuestCart: mocks.getOrCreateGuestCart,
    updateItemQuantity: mocks.updateItemQuantity,
  },
  ProvisionalBookingCartAddFailure: class ProvisionalBookingCartAddFailure extends Error {},
}));
vi.mock("@/modules/booking/service", () => ({
  abandonProvisionalCartBooking: mocks.abandon,
  compensateProvisionalBookingCartAddFailure: mocks.compensate,
}));
vi.mock("@/modules/auth/service", () => ({ getCurrentUser: mocks.user }));
vi.mock("@/modules/inventory/service", () => ({ inventoryService: {} }));
vi.mock("@/modules/payments/service", () => ({ paymentService: {} }));
vi.mock("@/modules/seo/site-url", () => ({ siteUrl: vi.fn() }));
vi.mock("@/modules/checkout/service", () => ({ createCheckoutSession: vi.fn() }));
vi.mock("@/modules/compliance/consent", () => ({ requireCheckoutConsent: vi.fn() }));
vi.mock("@/modules/orders/order-proof", () => ({
  ORDER_PROOF_COOKIE: "order-proof",
  appendProofCookie: vi.fn(),
  issueOrderProof: vi.fn(),
}));

import { releaseUnsentCartBookingAction, updateCartItemAction } from "@/app/actions/commerce";
import { DomainError } from "@/infrastructure/errors/domain-error";

const itemId = "11111111-1111-4111-8111-111111111111";

function quantityForm(quantity: string): FormData {
  const formData = new FormData();
  formData.set("itemId", itemId);
  formData.set("quantity", quantity);
  return formData;
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.getOrCreateGuestCart.mockResolvedValue("22222222-2222-4222-8222-222222222222");
  mocks.updateItemQuantity.mockResolvedValue({
    id: "cart",
    userId: null,
    guestSessionId: "must-not-leak",
    revision: 4,
    currency: "USD",
    itemCount: 0,
    subtotalInCents: 0,
    items: [],
  });
});

describe("cart quantity action validation", () => {
  it("lets the service enforce stock for quantities above 999", async () => {
    await expect(updateCartItemAction(quantityForm("1000"))).resolves.toEqual({
      ok: true,
      cart: {
        cartId: "cart",
        userId: null,
        revision: 4,
        currency: "USD",
        itemCount: 0,
        subtotalInCents: 0,
        items: [],
      },
    });
    expect(mocks.updateItemQuantity).toHaveBeenCalledWith(
      "22222222-2222-4222-8222-222222222222",
      itemId,
      1000,
      undefined,
    );
  });

  it.each(["-1", "9007199254740992"])(
    "still rejects unsafe or negative quantity %s before the service call",
    async (quantity) => {
      await expect(updateCartItemAction(quantityForm(quantity))).resolves.toEqual({
        ok: false,
        code: "validation_error",
      });
      expect(mocks.updateItemQuantity).not.toHaveBeenCalled();
    },
  );
});

describe("cart booking cleanup before add", () => {
  const variant = "AAAAAAAA-AAAA-4AAA-8AAA-AAAAAAAAAAAA";
  const handoff = "A".repeat(43);

  it("requires authentication and a valid booking, variant and handoff before calling compensation", async () => {
    mocks.user.mockResolvedValue(null);
    await expect(releaseUnsentCartBookingAction("hold", variant, handoff)).resolves.toEqual({
      ok: false,
      code: "forbidden",
    });
    mocks.user.mockResolvedValue({ id: "owner", role: "customer" });
    for (const [booking, variantId, token] of [
      ["hold", "invalid", handoff],
      ["hold", variant, "invalid"],
      ["hold", variant, ""],
      [" ", variant, handoff],
    ]) {
      await expect(releaseUnsentCartBookingAction(booking!, variantId!, token!)).resolves.toEqual({
        ok: false,
        code: "validation_error",
      });
    }
    expect(mocks.abandon).not.toHaveBeenCalled();
    expect(mocks.compensate).not.toHaveBeenCalled();
  });

  it.each(["customer", "collaborator", "admin", "owner"])(
    "passes the authenticated %s role and handoff to abandonment, never system compensation",
    async (role) => {
      mocks.user.mockResolvedValue({ id: "owner", role });
      mocks.abandon.mockResolvedValueOnce({ id: "booking" });
      await expect(releaseUnsentCartBookingAction(" hold ", variant, handoff)).resolves.toEqual({
        ok: true,
      });
      expect(mocks.abandon).toHaveBeenCalledExactlyOnceWith({
        bookingNumber: "hold",
        userId: "owner",
        role,
        variantId: variant.toLowerCase(),
        handoff,
      });
      expect(mocks.compensate).not.toHaveBeenCalled();
    },
  );

  it("preserves safe conflicts without retrying or compensating", async () => {
    mocks.user.mockResolvedValue({ id: "owner", role: "customer" });
    mocks.abandon.mockRejectedValueOnce(new DomainError("booking_conflict", "linked or stale"));
    await expect(releaseUnsentCartBookingAction("hold", variant, handoff)).resolves.toEqual({
      ok: false,
      code: "booking_conflict",
    });
    expect(mocks.compensate).not.toHaveBeenCalled();
  });
});
