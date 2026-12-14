import { randomBytes, randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { postgresError } from "../helpers/postgres-error";
import { and, count, eq, inArray } from "drizzle-orm";
import { db, type DrizzleTx } from "@/infrastructure/db/client";
import {
  adminAuditLog,
  carts,
  cartItems,
  legalDocuments,
  legalDocumentVersions,
  legalSettings,
  orders,
  payments,
  productVariants,
  sessions,
  storeCurrencySettings,
  users,
} from "@/infrastructure/db/schema";
import {
  archiveLegalDocument,
  initializeLegal,
  publishLegalDocument,
  readLegalEditor,
  restoreLegalDocument,
  saveLegalDraft,
  saveLegalIdentity,
  saveLegalJurisdiction,
} from "@/modules/compliance/editor";
import { seedLegalDefaults } from "@/modules/compliance/seed";
import {
  lockStoreCurrencyForGoLive,
  updateStoreCurrencyProfile,
} from "@/modules/store-currency/service";
import { readLegalBundle, readComplianceReport } from "@/modules/compliance/repository";
import type { CurrentUser } from "@/modules/auth/service";
import { legalContentFixture, legalIdentityFixture } from "../helpers/legal-fixtures";

// A real database session is the actor source. importActual avoids the older
// admin-actions suite's auth mock in this repo's isolate:false test pool.
const { getUserForSessionToken } =
  await vi.importActual<typeof import("@/modules/auth/service")>("@/modules/auth/service");
const actors: Record<string, CurrentUser | null> = {};
const tokens: Record<string, string> = {};
const ids: string[] = [];

async function rollbackTest(run: (tx: DrizzleTx) => Promise<void>) {
  const marker = new Error("legal fixture rollback");
  try {
    await db.transaction(async (tx) => {
      await run(tx);
      throw marker;
    });
  } catch (error) {
    if (error !== marker) throw error;
  }
}
async function fixture(tx: DrizzleTx) {
  await seedLegalDefaults(tx);
  const [settings] = await tx.select().from(legalSettings).where(eq(legalSettings.id, 1));
  const [document] = await tx
    .select()
    .from(legalDocuments)
    .where(
      and(
        eq(legalDocuments.documentKey, "privacy"),
        eq(legalDocuments.pack, "base"),
        eq(legalDocuments.locale, "en"),
      ),
    );
  return { settings: settings!, document: document! };
}
const owner = () => actors.owner!;

beforeAll(async () => {
  for (const role of ["owner", "admin", "customer", "collaborator"]) {
    const [user] = await db
      .insert(users)
      .values({ email: `legal-${role}-${randomUUID()}@merchant.test`, role })
      .returning();
    ids.push(user!.id);
    const token = randomBytes(32).toString("hex");
    tokens[role] = token;
    await db
      .insert(sessions)
      .values({ userId: user!.id, token, expiresAt: new Date(Date.now() + 600000) });
    actors[role] = await getUserForSessionToken(token);
  }
  actors.anonymous = await getUserForSessionToken("forged-legal-session");
});
afterAll(async () => {
  if (ids.length) await db.delete(users).where(inArray(users.id, ids));
});

describe("ISS-126 real session owner-only access matrix", () => {
  it.each(["admin", "customer", "collaborator", "anonymous"])(
    "denies %s reads and every write before parsing input",
    async (role) => {
      const actor = actors[role] ?? null;
      await expect(readLegalEditor(actor)).rejects.toThrow("legal:manage");
      await expect(initializeLegal(actor)).rejects.toThrow("legal:manage");
      for (const mutate of [
        saveLegalIdentity,
        saveLegalJurisdiction,
        saveLegalDraft,
        publishLegalDocument,
        archiveLegalDocument,
        restoreLegalDocument,
      ]) {
        await expect(mutate(actor, { role: "owner", actorUserId: owner().id })).rejects.toThrow(
          "legal:manage",
        );
      }
      await expect(
        updateStoreCurrencyProfile({ actor, raw: { expectedRevision: 1 } }),
      ).rejects.toMatchObject({ code: "forbidden" });
    },
  );
  it("accepts an active owner session, but immediately observes demotion, inactivity and expiry", async () => {
    const actor = owner();
    expect(actor.role).toBe("owner");
    expect((await readLegalEditor(actor)).documents).toBeDefined();
    try {
      await db.update(users).set({ role: "admin" }).where(eq(users.id, actor.id));
      await expect(readLegalEditor(await getUserForSessionToken(tokens.owner!))).rejects.toThrow(
        "legal:manage",
      );
      await db.update(users).set({ role: "owner", isActive: false }).where(eq(users.id, actor.id));
      expect(await getUserForSessionToken(tokens.owner!)).toBeNull();
      await db.update(users).set({ isActive: true }).where(eq(users.id, actor.id));
      await db
        .update(sessions)
        .set({ expiresAt: new Date(0) })
        .where(eq(sessions.token, tokens.owner!));
      expect(await getUserForSessionToken(tokens.owner!)).toBeNull();
    } finally {
      await db.update(users).set({ role: "owner", isActive: true }).where(eq(users.id, actor.id));
      await db
        .update(sessions)
        .set({ expiresAt: new Date(Date.now() + 600000) })
        .where(eq(sessions.token, tokens.owner!));
    }
  });
});

describe("PR #280 store-currency owner workflow", () => {
  it("allows the configured currency to lock for go-live without an active shipping policy", async () =>
    rollbackTest(async (tx) => {
      const [profile] = await tx
        .select()
        .from(storeCurrencySettings)
        .where(eq(storeCurrencySettings.id, 1));
      expect(profile).toBeDefined();

      await tx
        .update(storeCurrencySettings)
        .set({
          currency: "MXN",
          currencyLockedAt: null,
          revision: 1,
          shippingPolicies: {
            USD: { freeThresholdInCents: 0, standardInCents: 0 },
          },
        })
        .where(eq(storeCurrencySettings.id, 1));

      const locked = await lockStoreCurrencyForGoLive(owner(), tx);
      expect(locked.currency).toBe("MXN");
      expect(locked.currencyLockedAt).toBeInstanceOf(Date);
      expect(locked.shippingPolicies).not.toHaveProperty("MXN");
    }));

  it("lets the owner enter a shipping policy without unlocking or gating the live currency", async () =>
    rollbackTest(async (tx) => {
      const lockedAt = new Date("2026-11-04T07:08:09.000Z");
      const testPolicy = { freeThresholdInCents: 1, standardInCents: 0 };
      await tx
        .update(storeCurrencySettings)
        .set({
          currency: "MXN",
          currencyLockedAt: lockedAt,
          revision: 3,
          shippingPolicies: { USD: testPolicy },
        })
        .where(eq(storeCurrencySettings.id, 1));

      const updated = await updateStoreCurrencyProfile({
        actor: owner(),
        database: tx,
        raw: {
          expectedRevision: 3,
          shippingPolicies: { MXN: testPolicy },
        },
      });

      expect(updated).toMatchObject({
        currency: "MXN",
        currencyLockedAt: lockedAt,
        revision: 4,
        shippingPolicies: { USD: testPolicy, MXN: testPolicy },
      });
      const [audit] = await tx
        .select()
        .from(adminAuditLog)
        .where(
          and(
            eq(adminAuditLog.actorUserId, owner().id),
            eq(adminAuditLog.action, "store.shipping_policy.updated"),
            eq(adminAuditLog.entityId, "1:MXN"),
          ),
        );
      expect(audit?.before).toMatchObject({ currency: "MXN", policy: null });
      expect(audit?.after).toMatchObject({ currency: "MXN", policy: testPolicy });
    }));

  it("backfills empty cart currency labels when the owner configures a profile", async () =>
    rollbackTest(async (tx) => {
      const [profile] = await tx
        .select()
        .from(storeCurrencySettings)
        .where(eq(storeCurrencySettings.id, 1));
      if (!profile) throw new Error("Expected the store currency profile");
      const targetCurrency = profile.currency === "MXN" ? "USD" : "MXN";
      const guestSessionId = `currency-empty-cart-${randomUUID()}`;
      const [cart] = await tx
        .insert(carts)
        .values({ guestSessionId, currency: null })
        .returning({ id: carts.id });
      const [variant] = await tx.select({ id: productVariants.id }).from(productVariants).limit(1);
      if (!cart || !variant) throw new Error("Expected the cart and variant fixtures");
      const [populatedCart] = await tx
        .insert(carts)
        .values({ guestSessionId: `${guestSessionId}-populated`, currency: null })
        .returning({ id: carts.id });
      if (!populatedCart) throw new Error("Expected the populated cart fixture");
      await tx.insert(cartItems).values({ cartId: populatedCart.id, variantId: variant.id });

      await updateStoreCurrencyProfile({
        actor: owner(),
        database: tx,
        raw: {
          expectedRevision: profile.revision,
          currency: targetCurrency,
          confirmExistingPrices: true,
          confirmPostLiveCurrencyChange: true,
        },
      });

      const [updatedCart] = await tx
        .select({ currency: carts.currency, revision: carts.revision })
        .from(carts)
        .where(eq(carts.id, cart.id));
      const [unchangedPopulatedCart] = await tx
        .select({ currency: carts.currency, revision: carts.revision })
        .from(carts)
        .where(eq(carts.id, populatedCart.id));
      expect(updatedCart).toEqual({ currency: targetCurrency, revision: 1 });
      expect(unchangedPopulatedCart).toEqual({ currency: null, revision: 0 });
    }));

  it("requires an audited owner override and price review while preserving historical order/payment money", async () =>
    rollbackTest(async (tx) => {
      const lockedAt = new Date("2026-11-05T12:34:56.000Z");
      const expectedRevision = 7;
      const usdTestPolicy = { freeThresholdInCents: 1, standardInCents: 0 };

      await tx
        .update(storeCurrencySettings)
        .set({
          currency: "USD",
          currencyLockedAt: lockedAt,
          revision: expectedRevision,
          shippingPolicies: { USD: usdTestPolicy },
        })
        .where(eq(storeCurrencySettings.id, 1));

      const [order] = await tx
        .insert(orders)
        .values({
          orderNumber: `CURRENCY-OVERRIDE-${randomUUID()}`,
          status: "pending_payment",
          currency: "USD",
          subtotalInCents: 1,
          taxInCents: 0,
          shippingInCents: 0,
          totalInCents: 1,
        })
        .returning();
      const [payment] = await tx
        .insert(payments)
        .values({
          orderId: order!.id,
          provider: "stripe",
          externalId: `currency-override-${randomUUID()}`,
          status: "pending",
          amountInCents: 1,
          currency: "USD",
        })
        .returning();

      const orderBefore = await tx.select().from(orders).where(eq(orders.id, order!.id));
      const paymentBefore = await tx.select().from(payments).where(eq(payments.id, payment!.id));
      const change = {
        actor: owner(),
        database: tx,
        raw: {
          currency: "MXN",
          expectedRevision,
        },
      };

      await expect(
        updateStoreCurrencyProfile({
          ...change,
          raw: { ...change.raw, confirmPostLiveCurrencyChange: true },
        }),
      ).rejects.toMatchObject({ code: "currency_conflict" });
      await expect(
        updateStoreCurrencyProfile({
          ...change,
          raw: { ...change.raw, confirmExistingPrices: true },
        }),
      ).rejects.toMatchObject({ code: "currency_locked" });
      await expect(
        updateStoreCurrencyProfile({
          ...change,
          raw: {
            ...change.raw,
            confirmExistingPrices: true,
            confirmPostLiveCurrencyChange: true,
          },
        }),
      ).resolves.toMatchObject({
        currency: "MXN",
        currencyLockedAt: lockedAt,
        revision: expectedRevision + 1,
        shippingPolicies: { USD: usdTestPolicy },
      });

      const [profileAfter] = await tx
        .select()
        .from(storeCurrencySettings)
        .where(eq(storeCurrencySettings.id, 1));
      expect(profileAfter?.shippingPolicies).toEqual({ USD: usdTestPolicy });

      const orderAfter = await tx.select().from(orders).where(eq(orders.id, order!.id));
      const paymentAfter = await tx.select().from(payments).where(eq(payments.id, payment!.id));
      expect(orderAfter).toEqual(orderBefore);
      expect(paymentAfter).toEqual(paymentBefore);

      const [audit] = await tx
        .select()
        .from(adminAuditLog)
        .where(
          and(
            eq(adminAuditLog.actorUserId, owner().id),
            eq(adminAuditLog.action, "store.currency.changed_after_live"),
            eq(adminAuditLog.entityId, "1"),
          ),
        );
      expect(audit?.before).toMatchObject({
        currency: "USD",
        lockedAt: lockedAt.toISOString(),
        revision: expectedRevision,
      });
      expect(audit?.after).toMatchObject({
        currency: "MXN",
        lockedAt: lockedAt.toISOString(),
        revision: expectedRevision + 1,
        confirmedExistingPrices: true,
        confirmedPostLiveCurrencyChange: true,
      });
    }));

  it("serializes concurrent post-live changes so only one revision can commit", async () => {
    const [original] = await db
      .select()
      .from(storeCurrencySettings)
      .where(eq(storeCurrencySettings.id, 1));
    if (!original) throw new Error("Store currency profile fixture is missing");

    const expectedRevision = original.revision + 1;
    const lockedAt = new Date("2026-11-06T08:09:10.000Z");
    const testPolicy = { freeThresholdInCents: 1, standardInCents: 0 };
    const auditFilter = and(
      eq(adminAuditLog.actorUserId, owner().id),
      eq(adminAuditLog.action, "store.currency.changed_after_live"),
      eq(adminAuditLog.entityId, "1"),
    );

    try {
      await db
        .update(storeCurrencySettings)
        .set({
          currency: "USD",
          currencyLockedAt: lockedAt,
          revision: expectedRevision,
          shippingPolicies: { USD: testPolicy },
          updatedBy: owner().id,
          updatedAt: new Date(),
        })
        .where(eq(storeCurrencySettings.id, 1));
      const [auditsBefore] = await db
        .select({ total: count() })
        .from(adminAuditLog)
        .where(auditFilter);
      const raw = {
        currency: "MXN",
        expectedRevision,
        confirmExistingPrices: true,
        confirmPostLiveCurrencyChange: true,
      };

      const results = await Promise.allSettled([
        updateStoreCurrencyProfile({ actor: owner(), raw }),
        updateStoreCurrencyProfile({ actor: owner(), raw }),
      ]);
      const successes = results.filter((result) => result.status === "fulfilled");
      const failures = results.filter((result) => result.status === "rejected");
      expect(successes).toHaveLength(1);
      expect(failures).toHaveLength(1);
      if (failures[0]?.status !== "rejected")
        throw new Error("Expected one stale revision rejection");
      expect(failures[0].reason).toMatchObject({ code: "currency_conflict" });

      const [after] = await db
        .select()
        .from(storeCurrencySettings)
        .where(eq(storeCurrencySettings.id, 1));
      expect(after).toMatchObject({
        currency: "MXN",
        currencyLockedAt: lockedAt,
        revision: expectedRevision + 1,
      });
      const [auditsAfter] = await db
        .select({ total: count() })
        .from(adminAuditLog)
        .where(auditFilter);
      expect(auditsAfter!.total).toBe(auditsBefore!.total + 1);
    } finally {
      await db
        .update(storeCurrencySettings)
        .set({
          currency: original.currency,
          currencyLockedAt: original.currencyLockedAt,
          revision: original.revision,
          shippingPolicies: original.shippingPolicies,
          updatedBy: original.updatedBy,
          updatedAt: original.updatedAt,
        })
        .where(eq(storeCurrencySettings.id, 1));
      await db.delete(adminAuditLog).where(auditFilter);
    }
  });
});

describe("ISS-126 real PostgreSQL editing / audit / history", () => {
  it("locks the configured currency when legal settings enable live mode directly", async () =>
    rollbackTest(async (tx) => {
      const { settings } = await fixture(tx);
      await tx
        .update(storeCurrencySettings)
        .set({ currency: "MXN", currencyLockedAt: null, revision: 1 })
        .where(eq(storeCurrencySettings.id, 1));

      const live = await saveLegalJurisdiction(
        owner(),
        { expectedRevision: settings.revision, jurisdictionPacks: [], complianceMode: "live" },
        tx,
      );
      const [profile] = await tx
        .select()
        .from(storeCurrencySettings)
        .where(eq(storeCurrencySettings.id, 1));

      expect(live.complianceMode).toBe("live");
      expect(profile?.currency).toBe("MXN");
      expect(profile?.currencyLockedAt).toBeInstanceOf(Date);
    }));

  it("persists identity with before/after, rejects invalid MX identity and stale settings without audit", async () =>
    rollbackTest(async (tx) => {
      const { settings } = await fixture(tx);
      const after = await saveLegalIdentity(
        owner(),
        { expectedRevision: settings.revision, identity: legalIdentityFixture },
        tx,
      );
      expect(after).toMatchObject({
        legalName: legalIdentityFixture.legalName,
        revision: settings.revision + 1,
        updatedBy: owner().id,
      });
      const [audit] = await tx
        .select()
        .from(adminAuditLog)
        .where(
          and(
            eq(adminAuditLog.actorUserId, owner().id),
            eq(adminAuditLog.action, "legal.identity"),
          ),
        );
      expect(audit?.before).toMatchObject({
        legalName: settings.legalName,
        revision: settings.revision,
      });
      expect(audit?.after).toMatchObject({
        legalName: legalIdentityFixture.legalName,
        revision: after.revision,
      });
      await expect(
        saveLegalIdentity(
          owner(),
          {
            expectedRevision: settings.revision,
            identity: { ...legalIdentityFixture, legalName: "stale overwrite" },
          },
          tx,
        ),
      ).rejects.toMatchObject({ code: "conflict" });
      const mx = await saveLegalJurisdiction(
        owner(),
        { expectedRevision: after.revision, jurisdictionPacks: ["mx"], complianceMode: "demo" },
        tx,
      );
      const beforeCount = await tx.select({ count: count() }).from(adminAuditLog);
      await expect(
        saveLegalIdentity(
          owner(),
          {
            expectedRevision: mx.revision,
            identity: { ...legalIdentityFixture, taxId: "", country: "US" },
          },
          tx,
        ),
      ).rejects.toMatchObject({ code: "invalid" });
      expect(await tx.select({ count: count() }).from(adminAuditLog)).toEqual(beforeCount);
    }));

  it("enables Spanish-primary MX drafts and restores base without deleting MX edits", async () =>
    rollbackTest(async (tx) => {
      const { settings } = await fixture(tx);
      const mx = await saveLegalJurisdiction(
        owner(),
        { expectedRevision: settings.revision, jurisdictionPacks: ["mx"], complianceMode: "demo" },
        tx,
      );
      const rows = await tx.select().from(legalDocuments).where(eq(legalDocuments.pack, "mx"));
      expect(rows).toHaveLength(10);
      expect(rows.every((row) => row.status === "draft")).toBe(true);
      const spanish = await readLegalBundle("es-MX", tx);
      expect(spanish.documents.privacy.title).toBe("Aviso de Privacidad Integral");
      expect(spanish.documents.privacy.pack).toBe("mx");
      const row = rows.find(
        (document) => document.documentKey === "privacy" && document.locale === "es-MX",
      )!;
      const draft = await saveLegalDraft(
        owner(),
        {
          documentId: row.id,
          expectedVersion: row.version,
          content: legalContentFixture("Mexico owner edit"),
        },
        tx,
      );
      const base = await saveLegalJurisdiction(
        owner(),
        { expectedRevision: mx.revision, jurisdictionPacks: [], complianceMode: "demo" },
        tx,
      );
      expect((await readLegalBundle("es-MX", tx)).documents.privacy.pack).toBe("base");
      await saveLegalJurisdiction(
        owner(),
        { expectedRevision: base.revision, jurisdictionPacks: ["mx"], complianceMode: "demo" },
        tx,
      );
      expect((await readLegalBundle("es-MX", tx)).documents.privacy.title).toBe(draft.title);
      expect(
        await tx.select().from(legalDocuments).where(eq(legalDocuments.pack, "mx")),
      ).toHaveLength(10);
    }));

  it("restores a pre-revision archive without reviving withdrawn history or altering immutable snapshots", async () =>
    rollbackTest(async (tx) => {
      const { document } = await fixture(tx);
      // Simulate the former archive implementation: version bumped, no marker.
      const [archived] = await tx
        .update(legalDocuments)
        .set({ status: "archived", version: document.version + 1 })
        .where(eq(legalDocuments.id, document.id))
        .returning();
      const restored = await restoreLegalDocument(
        owner(),
        { documentId: archived!.id, expectedVersion: archived!.version },
        tx,
      );
      expect(restored.status).toBe("draft");
      const history = (await readLegalEditor(owner(), restored.id, tx)).history;
      expect(history).toHaveLength(1);
      expect(history[0]).toMatchObject({ status: "archived", version: archived!.version });
      await expect(
        tx.transaction((nested) =>
          nested.delete(legalDocumentVersions).where(eq(legalDocumentVersions.id, history[0]!.id)),
        ),
      ).rejects.toSatisfy((error) => /append-only/.test(postgresError(error).message ?? ""));
    }));

  it("requires review, publishes an immutable snapshot, retains it during edits and archives without erasing history", async () =>
    rollbackTest(async (tx) => {
      const { settings, document } = await fixture(tx);
      const identity = await saveLegalIdentity(
        owner(),
        { expectedRevision: settings.revision, identity: legalIdentityFixture },
        tx,
      );
      await saveLegalJurisdiction(
        owner(),
        { expectedRevision: identity.revision, jurisdictionPacks: [], complianceMode: "live" },
        tx,
      );
      await expect(
        publishLegalDocument(
          owner(),
          { documentId: document.id, expectedVersion: document.version, reviewed: true },
          tx,
        ),
      ).rejects.toMatchObject({ code: "invalid" });
      const draft = await saveLegalDraft(
        owner(),
        {
          documentId: document.id,
          expectedVersion: document.version,
          content: legalContentFixture("First reviewed publication"),
        },
        tx,
      );
      expect(draft).toMatchObject({ status: "draft", lastReviewedAt: null, reviewedBy: null });
      expect((await readLegalBundle("en", tx)).documents.privacy.title).not.toBe(draft.title);
      await expect(
        publishLegalDocument(
          owner(),
          { documentId: draft.id, expectedVersion: draft.version, reviewed: false },
          tx,
        ),
      ).rejects.toThrow();
      const publication = await publishLegalDocument(
        owner(),
        { documentId: draft.id, expectedVersion: draft.version, reviewed: true },
        tx,
      );
      const publicBundle = await readLegalBundle("en", tx);
      expect(publicBundle.documents.privacy).toMatchObject({
        title: publication.title,
        status: "published",
        version: publication.version,
        publishedSnapshot: true,
      });
      const history = await tx
        .select()
        .from(legalDocumentVersions)
        .where(eq(legalDocumentVersions.documentId, draft.id));
      expect(history).toHaveLength(1);
      expect(history[0]).toMatchObject({
        version: publication.version,
        title: publication.title,
        reviewedBy: owner().id,
        createdBy: owner().id,
      });
      await expect(
        tx.transaction((nested) =>
          nested
            .update(legalDocumentVersions)
            .set({ title: "tamper" })
            .where(eq(legalDocumentVersions.documentId, draft.id)),
        ),
      ).rejects.toSatisfy((error) => /append-only/.test(postgresError(error).message ?? ""));
      const edited = await saveLegalDraft(
        owner(),
        {
          documentId: draft.id,
          expectedVersion: publication.version,
          content: legalContentFixture("PRIVATE UNSAVED PUBLICATION"),
        },
        tx,
      );
      expect((await readLegalBundle("en", tx)).documents.privacy.title).toBe(publication.title);
      await expect(
        saveLegalDraft(
          owner(),
          {
            documentId: draft.id,
            expectedVersion: publication.version,
            content: legalContentFixture("stale"),
          },
          tx,
        ),
      ).rejects.toMatchObject({ code: "conflict" });
      await expect(
        publishLegalDocument(
          owner(),
          { documentId: draft.id, expectedVersion: publication.version, reviewed: true },
          tx,
        ),
      ).rejects.toMatchObject({ code: "conflict" });
      const archived = await archiveLegalDocument(
        owner(),
        { documentId: draft.id, expectedVersion: edited.version },
        tx,
      );
      expect((await readLegalBundle("en", tx)).documents.privacy.source).toBe("fallback");
      const archivedHistory = (await readLegalEditor(owner(), draft.id, tx)).history;
      expect(archivedHistory).toHaveLength(2);
      expect(archivedHistory.map((entry) => entry.status)).toEqual(["archived", "published"]);
      await expect(
        saveLegalDraft(
          owner(),
          {
            documentId: draft.id,
            expectedVersion: archived.version,
            content: legalContentFixture(),
          },
          tx,
        ),
      ).rejects.toMatchObject({ code: "invalid" });
      const restored = await restoreLegalDocument(
        owner(),
        { documentId: draft.id, expectedVersion: archived.version },
        tx,
      );
      expect(restored).toMatchObject({
        status: "draft",
        version: archived.version + 1,
        lastReviewedAt: null,
        reviewedBy: null,
      });
      expect((await readLegalBundle("en", tx)).documents.privacy.source).toBe("fallback");
      await expect(
        restoreLegalDocument(
          owner(),
          { documentId: draft.id, expectedVersion: archived.version },
          tx,
        ),
      ).rejects.toMatchObject({ code: "conflict" });
      await expect(
        publishLegalDocument(
          owner(),
          { documentId: draft.id, expectedVersion: restored.version, reviewed: false },
          tx,
        ),
      ).rejects.toThrow();
      await publishLegalDocument(
        owner(),
        { documentId: draft.id, expectedVersion: restored.version, reviewed: true },
        tx,
      );
      expect((await readLegalBundle("en", tx)).documents.privacy.title).toBe(edited.title);
      expect((await readLegalEditor(owner(), draft.id, tx)).history).toHaveLength(3);
      const audit = await tx
        .select()
        .from(adminAuditLog)
        .where(eq(adminAuditLog.entityId, draft.id));
      // SQL result order is unspecified; the monotonic document version is
      // the ordering evidence, not heap/index scan order or transaction now().
      audit.sort((a, b) => Number(a.after?.version) - Number(b.after?.version));
      expect(audit.map((row) => row.action)).toEqual([
        "legal.draft",
        "legal.publish",
        "legal.draft",
        "legal.archive",
        "legal.restore",
        "legal.publish",
      ]);
      const serialized = JSON.stringify(audit);
      expect(serialized).not.toContain("First reviewed publication");
      expect(serialized).not.toContain("PRIVATE UNSAVED PUBLICATION");
      expect(serialized).not.toContain("Synthetic policy");
      expect(audit.every((row) => typeof row.after?.contentHash === "string")).toBe(true);
      expect((await readComplianceReport(tx)).canRelease).toBe(false);
    }));
});
