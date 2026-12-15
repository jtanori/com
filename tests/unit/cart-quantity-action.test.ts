import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getOrCreateGuestCart: vi.fn(),
  findGuestCartId: vi.fn(),
  updateItemQuantity: vi.fn(),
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
    findGuestCartId: mocks.findGuestCartId,
    updateItemQuantity: mocks.updateItemQuantity,
  },
  ProvisionalBookingCartAddFailure: class ProvisionalBookingCartAddFailure extends Error {},
}));
vi.mock("@/modules/booking/service", () => ({
  compensateProvisionalBookingCartAddFailure: vi.fn(),
}));
vi.mock("@/modules/auth/service", () => ({ getCurrentUser: vi.fn() }));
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

import { updateCartItemAction } from "@/app/actions/commerce";

const itemId = "11111111-1111-4111-8111-111111111111";

function quantityForm(quantity: string): FormData {
  const formData = new FormData();
  formData.set("itemId", itemId);
  formData.set("quantity", quantity);
  return formData;
}

beforeEach(() => {
  vi.clearAllMocks();
  mocks.findGuestCartId.mockResolvedValue("22222222-2222-4222-8222-222222222222");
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
