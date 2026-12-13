import { describe, it, expect, beforeAll } from "vitest";
import { testCategoryId } from "./helpers/catalog-fixtures";
import { catalogService } from "../../src/modules/catalog/service";
import { cartService } from "../../src/modules/cart/service";
import { orderService } from "../../src/modules/orders/service";
import { db } from "../../src/infrastructure/db/client";
import { inventoryLevels, orders, storeCurrencySettings } from "../../src/infrastructure/db/schema";
import { eq } from "drizzle-orm";

describe("Integration: Idempotent Checkout and Point-in-Time Order Preservation", () => {
  let variantId: string;

  beforeAll(async () => {
    const prod = await catalogService.createProduct({
      categoryId: await testCategoryId(),
      title: `Checkout Test Product ${Date.now()}`,
      slug: `chk-test-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      variants: [
        {
          name: "Standard",
          sku: `SKU-CHK-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
          priceInCents: 5900,
          currency: "USD",
          initialStock: 50,
        },
      ],
    });
    const full = await catalogService.getProductById(prod.id);
    if (!full || !full.variants[0]) {
      throw new Error("Failed to create checkout test product");
    }
    variantId = full.variants[0].id;
  });

  it("executes atomic checkout, creates immutable order snapshots, and clears cart", async () => {
    const guestSessionId = `checkout_guest_${Date.now()}`;
    const cartId = await cartService.getOrCreateGuestCart(guestSessionId);
    await cartService.addItem(cartId, { variantId, quantity: 2 });

    const idempotencyKey = `idem_${Date.now()}_${Math.random()}`;

    const order = await orderService.checkout({
      cartId,
      guestEmail: "customer@example.com",
      idempotencyKey,
      shippingInCents: 1000,
      taxRateBps: 1600, // 16% IVA
      shippingAddress: {
        fullName: "Jane Doe",
        line1: "Av. Reforma 123",
        city: "Mexico City",
        state: "CDMX",
        postalCode: "06600",
        country: "MX",
      },
      billingAddress: {
        fullName: "Jane Doe",
        line1: "Av. Reforma 123",
        city: "Mexico City",
        state: "CDMX",
        postalCode: "06600",
        country: "MX",
      },
    });

    expect(order.id).toBeDefined();
    expect(order.orderNumber).toMatch(/^ORD-/);
    expect(order.status).toBe("pending_payment");
    expect(order.subtotalInCents).toBe(11800); // 2 * 5900
    expect(order.shippingInCents).toBe(0); // Store policy makes shipping free above the USD 10,000 threshold.
    expect(order.taxInCents).toBe(1888); // 16% of 11800
    expect(order.totalInCents).toBe(13688); // 11800 + 0 + 1888; client shipping input is ignored.

    // Verify order item point-in-time preservation
    const fullOrder = await orderService.getOrderById(order.id);
    expect(fullOrder?.items.length).toBe(1);
    expect(fullOrder?.items[0]?.unitPriceInCents).toBe(5900);
    expect(fullOrder?.addresses.length).toBe(2);

    // Verify cart was cleared after checkout
    const postCheckoutCart = await cartService.getCart(cartId);
    expect(postCheckoutCart?.items.length).toBe(0);

    // Verify Idempotency replay returns existing order without creating new records
    const replayOrder = await orderService.checkout({
      cartId,
      guestEmail: "customer@example.com",
      idempotencyKey,
      shippingAddress: {
        fullName: "Jane Doe",
        line1: "Av. Reforma 123",
        city: "Mexico City",
        state: "CDMX",
        postalCode: "06600",
        country: "MX",
      },
      billingAddress: {
        fullName: "Jane Doe",
        line1: "Av. Reforma 123",
        city: "Mexico City",
        state: "CDMX",
        postalCode: "06600",
        country: "MX",
      },
    });

    expect(replayOrder?.id).toBe(order.id);
    expect(replayOrder?.orderNumber).toBe(order.orderNumber);
  });

  it("rejects a changed checkout cart snapshot before reserving stock or creating an order", async () => {
    const cartId = await cartService.getOrCreateGuestCart(`checkout_snapshot_${Date.now()}`);
    const initialCart = await cartService.addItem(cartId, { variantId, quantity: 1 });
    const snapshot = initialCart.items.map(({ id, quantity }) => ({ id, quantity }));
    const idempotencyKey = `checkout-snapshot-${Date.now()}`;
    const [beforeStock] = await db
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, variantId));

    await cartService.addItem(cartId, { variantId, quantity: 1 });
    const address = {
      fullName: "Checkout Snapshot Test",
      line1: "123 Main St",
      city: "Austin",
      state: "TX",
      postalCode: "78701",
      country: "US",
    };
    await expect(
      orderService.checkout(
        {
          cartId,
          guestEmail: "checkout-snapshot@commerce.local",
          idempotencyKey,
          shippingAddress: address,
          billingAddress: address,
          clearCart: false,
        },
        snapshot,
      ),
    ).rejects.toMatchObject({ code: "cart_changed" });

    const [afterStock] = await db
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, variantId));
    const [createdOrder] = await db
      .select()
      .from(orders)
      .where(eq(orders.idempotencyKey, idempotencyKey));
    const changedCart = await cartService.getCart(cartId);
    expect(afterStock).toEqual(beforeStock);
    expect(createdOrder).toBeUndefined();
    expect(changedCart?.items).toMatchObject([{ id: snapshot[0]?.id, quantity: 2 }]);
    await cartService.clearCart(cartId);
  });

  it("rejects an unsafe stored shipping policy before reserving inventory", async () => {
    const [profile] = await db
      .select()
      .from(storeCurrencySettings)
      .where(eq(storeCurrencySettings.id, 1));
    if (!profile || profile.currency !== "USD") {
      throw new Error("This integration fixture expects the seeded USD store profile");
    }

    const previousPolicies = profile.shippingPolicies;
    const invalidForOrder = {
      ...previousPolicies,
      USD: { freeThresholdInCents: 10_000, standardInCents: 2_147_483_647 },
    };
    const guestSessionId = `checkout_money_range_${Date.now()}`;
    const cartId = await cartService.getOrCreateGuestCart(guestSessionId);
    await cartService.addItem(cartId, { variantId, quantity: 1 });
    const [beforeStock] = await db
      .select()
      .from(inventoryLevels)
      .where(eq(inventoryLevels.variantId, variantId));
    const idempotencyKey = `money_range_${Date.now()}_${Math.random()}`;

    try {
      await db
        .update(storeCurrencySettings)
        .set({ shippingPolicies: invalidForOrder })
        .where(eq(storeCurrencySettings.id, 1));

      await expect(
        orderService.checkout({
          cartId,
          guestEmail: "money-range@example.com",
          idempotencyKey,
          shippingAddress: {
            fullName: "Money Range Test",
            line1: "123 Main St",
            city: "Austin",
            state: "TX",
            postalCode: "78701",
            country: "US",
          },
          billingAddress: {
            fullName: "Money Range Test",
            line1: "123 Main St",
            city: "Austin",
            state: "TX",
            postalCode: "78701",
            country: "US",
          },
        }),
      ).rejects.toMatchObject({ code: "shipping_unconfigured" });

      const [afterStock] = await db
        .select()
        .from(inventoryLevels)
        .where(eq(inventoryLevels.variantId, variantId));
      const [persistedOrder] = await db
        .select()
        .from(orders)
        .where(eq(orders.idempotencyKey, idempotencyKey));
      expect(afterStock?.availableStock).toBe(beforeStock?.availableStock);
      expect(afterStock?.reservedStock).toBe(beforeStock?.reservedStock);
      expect(persistedOrder).toBeUndefined();
    } finally {
      await db
        .update(storeCurrencySettings)
        .set({ shippingPolicies: previousPolicies })
        .where(eq(storeCurrencySettings.id, 1));
      await cartService.clearCart(cartId);
    }
  });
});
