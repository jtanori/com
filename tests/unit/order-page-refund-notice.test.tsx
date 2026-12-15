import { renderToStaticMarkup } from "react-dom/server";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";

// `isolate: false` shares one module registry per worker. Register these mocks
// with `vi.doMock`, import the page dynamically after a reset, and unmock +
// reset in `afterAll` so later files (e.g. cart-quantity-action) keep their own
// `next/headers` and db mocks instead of a cached module graph from this file.
type Row = Record<string, unknown>;
const mocks = vi.hoisted(() => ({
  order: { current: null as Row | null },
}));

let OrderPage: typeof import("@/app/[locale]/orders/[orderNumber]/page").default;

beforeAll(async () => {
  vi.resetModules();
  vi.doMock("@/infrastructure/db/client", async () => {
    const { getTableName } = await import("drizzle-orm");
    const db = {
      select: () => ({
        from: (table: Parameters<typeof getTableName>[0]) => {
          const rows =
            getTableName(table) === "orders" && mocks.order.current ? [mocks.order.current] : [];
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
  vi.doMock("@/modules/auth/service", () => ({
    getCurrentUser: async () => ({ id: "staff-1", role: "admin" }),
  }));
  vi.doMock("next/headers", () => ({
    cookies: async () => ({
      get: () => undefined,
      set: () => undefined,
    }),
  }));
  vi.doMock("next/navigation", () => ({
    notFound: () => {
      throw new Error("NEXT_NOT_FOUND");
    },
  }));
  vi.doMock("next-intl/server", () => ({
    getTranslations: async () => (key: string) => key,
  }));
  OrderPage = (await import("@/app/[locale]/orders/[orderNumber]/page")).default;
});

afterAll(() => {
  for (const moduleName of [
    "@/infrastructure/db/client",
    "@/modules/auth/service",
    "next/headers",
    "next/navigation",
    "next-intl/server",
  ]) {
    vi.doUnmock(moduleName);
  }
  vi.resetModules();
});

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
