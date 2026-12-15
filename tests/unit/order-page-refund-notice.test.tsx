import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

// With `isolate: false` the module cache outlives a file; reset so the page's
// imports bind to these mocks only.
vi.hoisted(() => vi.resetModules());

type Row = Record<string, unknown>;
const mocks = vi.hoisted(() => ({
  order: { current: null as Row | null },
  items: { current: [] as Row[] },
}));

vi.mock("@/infrastructure/db/client", async () => {
  const { getTableName } = await import("drizzle-orm");
  const db = {
    select: () => ({
      from: (table: Parameters<typeof getTableName>[0]) => {
        const tableName = getTableName(table);
        const rows =
          tableName === "orders"
            ? mocks.order.current
              ? [mocks.order.current]
              : []
            : tableName === "order_items"
              ? mocks.items.current
              : [];
        const query = {
          where: () => query,
          limit: () => Promise.resolve(rows),
          then: (resolve: (value: Row[]) => unknown, reject: (reason: unknown) => unknown) =>
            Promise.resolve(rows).then(resolve, reject),
        };
        return query;
      },
    }),
  };
  return { db };
});
vi.mock("@/modules/auth/service", () => ({
  getCurrentUser: async () => ({ id: "staff-1", role: "admin" }),
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({ get: () => undefined }),
}));
vi.mock("next/navigation", () => ({
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND");
  },
}));
vi.mock("next-intl/server", () => ({
  getTranslations: async () => (key: string) => key,
}));

import OrderPage from "@/app/[locale]/orders/[orderNumber]/page";

function baseOrder(status: string): Row {
  return {
    id: "order-1",
    orderNumber: "ORD-TEST-1",
    userId: null,
    guestEmail: "buyer@merchant.test",
    status,
    currency: "USD",
    subtotalInCents: 5000,
    taxInCents: 0,
    shippingInCents: 0,
    totalInCents: 5000,
  };
}
async function renderOrder(status: string, searchParams: Record<string, string>) {
  mocks.order.current = baseOrder(status);
  return renderToStaticMarkup(
    await OrderPage({
      params: Promise.resolve({ locale: "en", orderNumber: "ORD-TEST-1" }),
      searchParams: Promise.resolve(searchParams),
    }),
  );
}

describe("order page refund notice", () => {
  it("shows the refund heading and persisted-status notice for a refunded order", async () => {
    const html = await renderOrder("refunded", {});
    expect(html).toContain('data-testid="payment-refunded-notice"');
    expect(html).toContain(">refunded</h1>");
    expect(html).not.toContain(">confirmed</h1>");
  });

  it("never shows a refund notice for a paid order, even with ?payment=payment_refunded", async () => {
    const html = await renderOrder("paid", { payment: "payment_refunded" });
    expect(html).not.toContain('data-testid="payment-refunded-notice"');
    expect(html).toContain(">confirmed</h1>");
  });

  it("keeps the confirmed heading for a pending order with the refund query value", async () => {
    const html = await renderOrder("pending_payment", { payment: "payment_refunded" });
    expect(html).not.toContain('data-testid="payment-refunded-notice"');
    expect(html).toContain(">confirmed</h1>");
  });
});
