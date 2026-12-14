import { randomUUID } from "node:crypto";
import { count, eq, inArray, sql } from "drizzle-orm";
import { z } from "zod";
import type { Database } from "../../src/infrastructure/db/client";
import * as s from "../../src/infrastructure/db/schema";
import { seedLegalDefaults } from "../../src/modules/compliance/seed";
import { stableCheckoutIdempotencyKey } from "../../src/modules/payments/checkout";

export const Currency = z.enum(["USD", "MXN"]);
export type Currency = z.infer<typeof Currency>;
export const Manifest = z.object({
  version: z.literal(1),
  currency: Currency,
  cases: z
    .array(
      z.object({
        label: z.string().regex(/^(stripe|conekta)-(usd|mxn)-(9999|10000|10001|10004)$/),
        provider: z.enum(["stripe", "conekta"]),
        cartId: z.string().uuid(),
        attemptKey: z.string().regex(/^checkout_[a-f0-9]{64}$/),
        variantIds: z.tuple([z.string().uuid(), z.string().uuid()]),
        subtotal: z.number().int(),
        tax: z.number().int(),
        shipping: z.number().int(),
        total: z.number().int(),
      }),
    )
    .min(4)
    .max(8),
});
export type Manifest = z.infer<typeof Manifest>;

/** No default URLs, remote databases, production overrides, or destructive reset. */
export function acceptanceTarget(
  env: Record<string, string | undefined>,
  currency: Currency,
): string {
  if (env.NODE_ENV === "production" || env.VERCEL_ENV === "production") {
    throw new Error("Acceptance tooling refuses production mode.");
  }
  if (env.PAYMENT_ACCEPTANCE_CONFIRM !== "disposable-local-test-database") {
    throw new Error(
      "Set PAYMENT_ACCEPTANCE_CONFIRM=disposable-local-test-database after checking ownership.",
    );
  }
  const value = env.DATABASE_URL?.trim();
  if (!value) throw new Error("Explicit DATABASE_URL is required; no environment file is loaded.");
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error("Invalid acceptance database URL.");
  }
  if (
    !["postgres:", "postgresql:"].includes(url.protocol) ||
    !["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) ||
    url.pathname !== `/commerce_payment_acceptance_${currency.toLowerCase()}` ||
    url.searchParams.has("host")
  ) {
    throw new Error(
      "Use the dedicated loopback commerce_payment_acceptance_usd or _mxn database matching --currency.",
    );
  }
  // Reject URL query options entirely: they can override the connection target.
  if (url.search || url.hash)
    throw new Error("Acceptance database URL must not contain query options or a fragment.");
  return value;
}

export function expectedCases(currency: Currency) {
  return (
    currency === "USD" ? ["stripe" as const] : ["stripe" as const, "conekta" as const]
  ).flatMap((provider) =>
    [9999, 10000, 10001, 10004].map((subtotal) => {
      const tax = Math.round((subtotal * 1600) / 10000);
      const shipping = subtotal < 10000 ? 500 : 0;
      return {
        label: `${provider}-${currency.toLowerCase()}-${subtotal}`,
        provider,
        subtotal,
        tax,
        shipping,
        total: subtotal + tax + shipping,
      };
    }),
  );
}

export function validateManifest(input: unknown): Manifest {
  const manifest = Manifest.parse(input);
  const expected = expectedCases(manifest.currency);
  if (
    manifest.cases.length !== expected.length ||
    new Set(manifest.cases.map((c) => c.cartId)).size !== expected.length ||
    new Set(manifest.cases.flatMap((c) => c.variantIds)).size !== expected.length * 2 ||
    !expected.every(
      (e) =>
        manifest.cases.filter(
          (c) =>
            c.label === e.label &&
            c.provider === e.provider &&
            c.subtotal === e.subtotal &&
            c.tax === e.tax &&
            c.shipping === e.shipping &&
            c.total === e.total,
        ).length === 1,
    )
  ) {
    throw new Error("Manifest does not match the complete acceptance matrix.");
  }
  return manifest;
}

export async function prepareFixtures(db: Database, currency: Currency): Promise<Manifest> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(hashtext('payment_acceptance_prepare'))`);
    // Only a fresh migrated database is accepted. Never clear or relabel data.
    const tables = await tx.execute<{ tablename: string }>(
      sql`select tablename from pg_tables where schemaname = 'public'`,
    );
    for (const { tablename } of tables) {
      if (["store_currency_settings", "app_settings"].includes(tablename)) continue;
      const [row] = await tx.execute<{ occupied: boolean }>(
        sql`select exists(select 1 from ${sql.identifier("public")}.${sql.identifier(tablename)} limit 1) as occupied`,
      );
      if (row?.occupied)
        throw new Error(
          "Refusing fixture preparation: database is not empty. Use a NEW dedicated database; no reset is provided.",
        );
    }
    const settings = await tx.select().from(s.appSettings);
    if (
      settings.some((row) => row.key !== "owner_governance" || JSON.stringify(row.value) !== "{}")
    ) {
      throw new Error("Refusing a database with existing application settings.");
    }
    const [profile] = await tx
      .select()
      .from(s.storeCurrencySettings)
      .where(eq(s.storeCurrencySettings.id, 1))
      .for("update");
    // Fresh migration 0025 defaults MXN; switching this empty test DB is not
    // relabelling any catalog/cart/order history. Owner-edited profiles fail.
    if (
      !profile ||
      ![null, "MXN"].includes(profile.currency) ||
      profile.currencyLockedAt !== null ||
      profile.revision !== 1 ||
      profile.updatedBy !== null ||
      (JSON.stringify(profile.shippingPolicies) !==
        JSON.stringify({ USD: { standardInCents: 500, freeThresholdInCents: 10000 } }) &&
        JSON.stringify(profile.shippingPolicies) !==
          JSON.stringify({ USD: { freeThresholdInCents: 10000, standardInCents: 500 } }))
    ) {
      throw new Error("Expected the untouched currency profile from fresh migrations.");
    }
    await seedLegalDefaults(tx);
    await tx
      .update(s.legalSettings)
      .set({ complianceMode: "demo", jurisdictionPacks: [] })
      .where(eq(s.legalSettings.id, 1));
    await tx
      .update(s.storeCurrencySettings)
      .set({
        currency,
        shippingPolicies: { [currency]: { freeThresholdInCents: 10000, standardInCents: 500 } },
      })
      .where(eq(s.storeCurrencySettings.id, 1));
    const [category] = await tx
      .insert(s.categories)
      .values({ name: "Payment acceptance fixtures", slug: "payment-acceptance" })
      .returning();
    const cases: Manifest["cases"] = [];
    for (const entry of expectedCases(currency)) {
      const [product] = await tx
        .insert(s.products)
        .values({ categoryId: category!.id, title: entry.label, slug: entry.label })
        .returning();
      const [option] = await tx
        .insert(s.productOptions)
        .values({ productId: product!.id, name: "Test finish", type: "select" })
        .returning();
      const [value] = await tx
        .insert(s.productOptionValues)
        .values({ optionId: option!.id, value: "Extra", priceDeltaInCents: 500 })
        .returning();
      const custom = randomUUID(),
        remainder = randomUUID();
      await tx.insert(s.productVariants).values([
        {
          id: custom,
          productId: product!.id,
          name: "Custom",
          sku: `${entry.label}-custom`,
          priceInCents: 4450,
          currency,
        },
        {
          id: remainder,
          productId: product!.id,
          name: "Remainder",
          sku: `${entry.label}-remainder`,
          priceInCents: entry.subtotal - 9900,
          currency,
        },
      ]);
      await tx.insert(s.inventoryLevels).values(
        [custom, remainder].map((variantId) => ({
          variantId,
          totalStock: 20,
          reservedStock: 0,
          availableStock: 20,
        })),
      );
      const [cart] = await tx
        .insert(s.carts)
        .values({ currency, guestSessionId: `payment-acceptance-${randomUUID()}` })
        .returning();
      const items = await tx
        .insert(s.cartItems)
        .values([
          {
            cartId: cart!.id,
            variantId: custom,
            quantity: 2,
            selectedOptions: { [option!.id]: { valueId: value!.id } },
          },
          { cartId: cart!.id, variantId: remainder, quantity: 1, selectedOptions: {} },
        ])
        .returning();
      cases.push({
        ...entry,
        cartId: cart!.id,
        variantIds: [custom, remainder],
        attemptKey: stableCheckoutIdempotencyKey(cart!.id, items),
      });
    }
    return validateManifest({ version: 1, currency, cases });
  });
}

/** Allowlisted report: never select email, addresses, payloads, keys or provider IDs. */
export async function snapshotCase(db: Database, manifest: Manifest, label: string) {
  const fixture = manifest.cases.find((c) => c.label === label);
  if (!fixture) throw new Error("Unknown case label.");
  return db.transaction(async (tx) => {
    await tx.execute(sql`set transaction isolation level repeatable read, read only`);
    const saved = await tx
      .select({
        id: s.orders.id,
        status: s.orders.status,
        currency: s.orders.currency,
        provider: s.orders.paymentProvider,
        subtotal: s.orders.subtotalInCents,
        tax: s.orders.taxInCents,
        shipping: s.orders.shippingInCents,
        total: s.orders.totalInCents,
      })
      .from(s.orders)
      .where(eq(s.orders.idempotencyKey, fixture.attemptKey));
    const [order] = saved;
    const paymentRows = order
      ? await tx
          .select({
            provider: s.payments.provider,
            currency: s.payments.currency,
            amount: s.payments.amountInCents,
            status: s.payments.status,
          })
          .from(s.payments)
          .where(eq(s.payments.orderId, order.id))
      : [];
    const stock = await tx
      .select({
        variantId: s.inventoryLevels.variantId,
        total: s.inventoryLevels.totalStock,
        reserved: s.inventoryLevels.reservedStock,
        available: s.inventoryLevels.availableStock,
      })
      .from(s.inventoryLevels)
      .where(inArray(s.inventoryLevels.variantId, fixture.variantIds));
    const lines = order
      ? await tx
          .select({
            variantId: s.orderItems.variantId,
            unit: s.orderItems.unitPriceInCents,
            quantity: s.orderItems.quantity,
            total: s.orderItems.totalPriceInCents,
          })
          .from(s.orderItems)
          .where(eq(s.orderItems.orderId, order.id))
      : [];
    const [cart] = await tx
      .select({ count: count() })
      .from(s.cartItems)
      .where(eq(s.cartItems.cartId, fixture.cartId));
    const custom = lines.find((l) => l.variantId === fixture.variantIds[0]);
    const remainder = lines.find((l) => l.variantId === fixture.variantIds[1]);
    const orderSummary = order
      ? {
          status: order.status,
          currency: order.currency,
          provider: order.provider,
          subtotal: order.subtotal,
          tax: order.tax,
          shipping: order.shipping,
          total: order.total,
        }
      : null;
    return {
      case: label,
      currency: manifest.currency,
      order: orderSummary,
      paymentCount: paymentRows.length,
      payments: paymentRows,
      cartLineCount: cart!.count,
      stock: fixture.variantIds.map((id, index) => {
        const row = stock.find((r) => r.variantId === id);
        return {
          line: index === 0 ? "custom" : "remainder",
          total: row?.total ?? null,
          reserved: row?.reserved ?? null,
          available: row?.available ?? null,
        };
      }),
      totalsMatch: Boolean(
        order &&
        order.currency === manifest.currency &&
        order.provider === fixture.provider &&
        order.subtotal === fixture.subtotal &&
        order.tax === fixture.tax &&
        order.shipping === fixture.shipping &&
        order.total === fixture.total &&
        lines.length === 2 &&
        custom?.unit === 4950 &&
        custom.quantity === 2 &&
        custom.total === 9900 &&
        remainder?.unit === fixture.subtotal - 9900 &&
        remainder.quantity === 1 &&
        remainder.total === fixture.subtotal - 9900 &&
        paymentRows.length === 1 &&
        paymentRows.every(
          (p) =>
            p.amount === fixture.total &&
            p.currency === manifest.currency &&
            p.provider === fixture.provider,
        ),
      ),
    };
  });
}

export function checkStage(
  snapshot: Awaited<ReturnType<typeof snapshotCase>>,
  stage: "session" | "paid",
) {
  const paid = stage === "paid";
  return (
    snapshot.totalsMatch &&
    snapshot.order?.status === (paid ? "paid" : "pending_payment") &&
    snapshot.payments.every((p) => p.status === (paid ? "succeeded" : "pending")) &&
    snapshot.cartLineCount === 0 &&
    snapshot.stock.every(
      (s, index) =>
        s.total === (paid ? 20 - (index === 0 ? 2 : 1) : 20) &&
        s.reserved === (paid ? 0 : index === 0 ? 2 : 1) &&
        s.available === 20 - (index === 0 ? 2 : 1),
    )
  );
}
