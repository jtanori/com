import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { NextRequest } from "next/server";
import { and, desc, eq, inArray } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import { adminAuditLog, products, users } from "@/infrastructure/db/schema";
import { POST as loginPOST } from "@/app/api/v1/auth/login/route";
import { POST as importUploadPOST } from "@/app/api/v1/admin/products/import/upload/route";
import { POST as importPOST } from "@/app/api/v1/admin/products/import/route";
import { buildImportObjectKey, hashObjectKey } from "@/modules/catalog/import/object-key";
import { registerCustomerAccount } from "@/modules/identity/auth-session";
import { registerUser } from "@/modules/identity/service";
import { StorageUnavailableError, storageService } from "@/modules/storage/service";

const BASE = "http://localhost:3000";
const emptyContext = { params: Promise.resolve({}) };
const TEST_PASS = ["Import", "Upload", "Pass", "123", "!"].join("");

let adminId = "";
let adminToken = "";
let secondAdminId = "";
let customerToken = "";
let customerId = "";

const createdSlugs: string[] = [];
const cleanupKeys: string[] = [];

async function issueBearer(email: string, password: string): Promise<string> {
  const response = await loginPOST(
    new NextRequest(`${BASE}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    }),
    emptyContext,
  );
  expect(response.status).toBe(200);
  const payload = (await response.json()) as { data: { token: string } };
  return payload.data.token;
}

beforeAll(async () => {
  const stamp = Date.now();
  const adminEmail = `import-admin-1-${stamp}@commerce.test`;
  const admin = await registerUser({
    email: adminEmail,
    password: TEST_PASS,
    role: "admin",
  });
  adminId = admin.id;
  adminToken = await issueBearer(adminEmail, TEST_PASS);

  const secondAdminEmail = `import-admin-2-${stamp}@commerce.test`;
  const secondAdmin = await registerUser({
    email: secondAdminEmail,
    password: TEST_PASS,
    role: "admin",
  });
  secondAdminId = secondAdmin.id;

  const customerEmail = `import-customer-${stamp}@commerce.test`;
  const customer = await registerCustomerAccount(customerEmail, TEST_PASS);
  customerId = customer.id;
  customerToken = await issueBearer(customerEmail, TEST_PASS);
});

afterAll(async () => {
  for (const key of cleanupKeys) {
    await storageService.deleteFile(key).catch(() => {});
  }
  if (createdSlugs.length > 0) {
    await db
      .delete(products)
      .where(inArray(products.slug, createdSlugs))
      .catch(() => {});
  }
  const userIds = [adminId, secondAdminId, customerId].filter(Boolean);
  if (userIds.length > 0) {
    await db
      .delete(users)
      .where(inArray(users.id, userIds))
      .catch(() => {});
  }
});

describe("Integration: presigned catalog import upload transport (GH-213b)", () => {
  it("enforces catalog:manage and explicit validation codes on upload intent", async () => {
    const forbiddenRes = await importUploadPOST(
      new NextRequest(`${BASE}/api/v1/admin/products/import/upload`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${customerToken}`,
        },
        body: JSON.stringify({ filename: "catalog.csv", contentType: "text/csv", size: 100 }),
      }),
      emptyContext,
    );
    expect(forbiddenRes.status).toBe(403);

    const badFilenameRes = await importUploadPOST(
      new NextRequest(`${BASE}/api/v1/admin/products/import/upload`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ filename: "../bad.csv", contentType: "text/csv", size: 100 }),
      }),
      emptyContext,
    );
    expect(badFilenameRes.status).toBe(400);
    expect(((await badFilenameRes.json()) as { error: { code: string } }).error.code).toBe(
      "invalid_filename",
    );

    const badTypeRes = await importUploadPOST(
      new NextRequest(`${BASE}/api/v1/admin/products/import/upload`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ filename: "catalog.csv", contentType: "image/png", size: 100 }),
      }),
      emptyContext,
    );
    expect(badTypeRes.status).toBe(400);
    expect(((await badTypeRes.json()) as { error: { code: string } }).error.code).toBe(
      "invalid_content_type",
    );

    const badSizeRes = await importUploadPOST(
      new NextRequest(`${BASE}/api/v1/admin/products/import/upload`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          filename: "catalog.csv",
          contentType: "text/csv",
          size: 10_000_001,
        }),
      }),
      emptyContext,
    );
    expect(badSizeRes.status).toBe(400);
    expect(((await badSizeRes.json()) as { error: { code: string } }).error.code).toBe(
      "invalid_size",
    );
  });

  it("uploads via presigned POST to storage, previews, commits, cleans up, and replays after deletion", async () => {
    const stamp = Date.now();
    const slug = `presigned-int-${stamp}`;
    const sku = `PRESIGN-INT-${stamp}`;
    createdSlugs.push(slug);

    const csv = [
      "slug,title,sku,variantName,price,currency,stock",
      `${slug},Presigned Product,${sku},Default,25.00,USD,4`,
    ].join("\n");
    const csvBuffer = Buffer.from(csv, "utf8");

    // Empty File.type is canonicalized from .csv extension before signing.
    const intentRes = await importUploadPOST(
      new NextRequest(`${BASE}/api/v1/admin/products/import/upload`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          filename: "catalog.csv",
          contentType: "",
          size: csvBuffer.byteLength,
        }),
      }),
      emptyContext,
    );
    expect(intentRes.status).toBe(200);
    const intent = (
      (await intentRes.json()) as {
        data: {
          objectKey: string;
          upload: { url: string; fields: Record<string, string> };
          maxBytes: number;
        };
      }
    ).data;
    cleanupKeys.push(intent.objectKey);
    expect(intent.objectKey.startsWith(`imports/${adminId}/`)).toBe(true);
    expect(intent.objectKey).toMatch(/^imports\/[0-9a-f-]+\/[0-9a-f-]+\/catalog\.csv$/);
    expect(intent.upload.fields["Content-Type"]).toBe("text/csv");
    expect(intent.maxBytes).toBe(10_000_000);

    // Direct upload to MinIO/S3 using the signed POST policy fields + file last.
    const formData = new FormData();
    for (const [k, v] of Object.entries(intent.upload.fields)) {
      formData.append(k, v);
    }
    formData.append("file", new Blob([csvBuffer], { type: "text/csv" }), "catalog.csv");

    const uploadRes = await fetch(intent.upload.url, { method: "POST", body: formData });
    expect(uploadRes.ok).toBe(true);

    const headInfo = await storageService.getObjectInfo(intent.objectKey);
    expect(headInfo).not.toBeNull();
    expect(headInfo?.contentLength).toBe(csvBuffer.byteLength);

    // Preview by objectKey
    const previewRes = await importPOST(
      new NextRequest(`${BASE}/api/v1/admin/products/import?mode=preview`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ objectKey: intent.objectKey }),
      }),
      emptyContext,
    );
    expect(previewRes.status).toBe(200);
    const preview = (
      (await previewRes.json()) as {
        data: { ok: boolean; previewToken: string; summary: { create: number } };
      }
    ).data;
    expect(preview.ok).toBe(true);
    expect(preview.summary.create).toBe(1);
    expect(preview.previewToken).toBeTruthy();

    // Commit by objectKey
    const commitRes = await importPOST(
      new NextRequest(`${BASE}/api/v1/admin/products/import?mode=commit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          objectKey: intent.objectKey,
          previewToken: preview.previewToken,
          confirm: true,
        }),
      }),
      emptyContext,
    );
    expect(commitRes.status).toBe(200);
    const commit = (
      (await commitRes.json()) as {
        data: { ok: boolean; createdProducts: number; createdVariants: number; replayed?: boolean };
      }
    ).data;
    expect(commit).toMatchObject({ ok: true, createdProducts: 1, createdVariants: 1 });

    // Cleanup is awaited best-effort before returning, so the object is already gone.
    expect(await storageService.getObjectInfo(intent.objectKey)).toBeNull();

    // Lost-response retry after cleanup deletion must replay from audit without touching storage.
    const replayRes = await importPOST(
      new NextRequest(`${BASE}/api/v1/admin/products/import?mode=commit`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          objectKey: intent.objectKey,
          previewToken: preview.previewToken,
          confirm: true,
        }),
      }),
      emptyContext,
    );
    expect(replayRes.status).toBe(200);
    const replayed = (
      (await replayRes.json()) as {
        data: { ok: boolean; createdProducts: number; replayed?: boolean };
      }
    ).data;
    expect(replayed).toMatchObject({ ok: true, createdProducts: 1, replayed: true });

    // Race window: if initial replay check misses while a concurrent commit finishes and deletes
    // the object before HeadObject, rechecking replay on missing object still returns 200 replayed.
    const spy = vi.spyOn(storageService, "getObjectInfo").mockResolvedValueOnce(null);
    const importServiceModule = await import("@/modules/catalog/import/service");
    const replaySpy = vi
      .spyOn(importServiceModule, "recoverCommittedImport")
      .mockResolvedValueOnce(null);
    try {
      const raceReplayRes = await importPOST(
        new NextRequest(`${BASE}/api/v1/admin/products/import?mode=commit`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${adminToken}`,
          },
          body: JSON.stringify({
            objectKey: intent.objectKey,
            previewToken: preview.previewToken,
            confirm: true,
          }),
        }),
        emptyContext,
      );
      expect(raceReplayRes.status).toBe(200);
      expect(((await raceReplayRes.json()) as { data: { replayed?: boolean } }).data.replayed).toBe(
        true,
      );
    } finally {
      spy.mockRestore();
      replaySpy.mockRestore();
    }

    // Audit rows store transport and objectKeyHash, never the raw object key.
    const [previewAudit] = await db
      .select({ after: adminAuditLog.after })
      .from(adminAuditLog)
      .where(
        and(
          eq(adminAuditLog.action, "catalog.import.preview"),
          eq(adminAuditLog.actorUserId, adminId),
        ),
      )
      .orderBy(desc(adminAuditLog.createdAt))
      .limit(1);
    expect(previewAudit?.after).toMatchObject({
      transport: "presigned",
      objectKeyHash: hashObjectKey(intent.objectKey),
    });
    expect(JSON.stringify(previewAudit?.after)).not.toContain(intent.objectKey);
  });

  it("rejects oversized or wrong-type uploads at storage policy enforcement", async () => {
    const intentRes = await importUploadPOST(
      new NextRequest(`${BASE}/api/v1/admin/products/import/upload`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({ filename: "policy.csv", contentType: "text/csv", size: 512 }),
      }),
      emptyContext,
    );
    const intent = (
      (await intentRes.json()) as {
        data: { objectKey: string; upload: { url: string; fields: Record<string, string> } };
      }
    ).data;
    cleanupKeys.push(intent.objectKey);

    // 1. Oversized 10.5 MB payload against a 10 MB policy
    const oversizeForm = new FormData();
    for (const [k, v] of Object.entries(intent.upload.fields)) {
      oversizeForm.append(k, v);
    }
    oversizeForm.append(
      "file",
      new Blob([Buffer.alloc(10_500_000, "a")], { type: "text/csv" }),
      "policy.csv",
    );
    const oversizeUpload = await fetch(intent.upload.url, { method: "POST", body: oversizeForm });
    expect(oversizeUpload.ok).toBe(false);

    // 2. Wrong Content-Type field violating eq $Content-Type condition
    const wrongTypeForm = new FormData();
    for (const [k, v] of Object.entries(intent.upload.fields)) {
      wrongTypeForm.append(k, k === "Content-Type" ? "application/json" : v);
    }
    wrongTypeForm.append("file", new Blob(["slug,title\n"], { type: "application/json" }));
    const wrongTypeUpload = await fetch(intent.upload.url, { method: "POST", body: wrongTypeForm });
    expect(wrongTypeUpload.ok).toBe(false);
  });

  it("rejects missing, malformed, wrong-actor, oversized keys and unsupported media types", async () => {
    // Another actor's key (actually uploaded by secondAdmin)
    const otherKey = buildImportObjectKey(secondAdminId, "other.csv");
    cleanupKeys.push(otherKey);
    await storageService.uploadFile({
      key: otherKey,
      buffer: Buffer.from("slug,title,sku,variantName,price\nx,X,X-1,One,10.00\n"),
      contentType: "text/csv",
    });

    const crossActorRes = await importPOST(
      new NextRequest(`${BASE}/api/v1/admin/products/import?mode=preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ objectKey: otherKey }),
      }),
      emptyContext,
    );
    expect(crossActorRes.status).toBe(404);
    expect(((await crossActorRes.json()) as { error: { code: string } }).error.code).toBe(
      "object_not_found",
    );

    // Missing objectKey
    const missingFieldRes = await importPOST(
      new NextRequest(`${BASE}/api/v1/admin/products/import?mode=preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({}),
      }),
      emptyContext,
    );
    expect(missingFieldRes.status).toBe(400);
    expect(((await missingFieldRes.json()) as { error: { code: string } }).error.code).toBe(
      "object_key_required",
    );

    // Malformed / traversal objectKey
    const malformedRes = await importPOST(
      new NextRequest(`${BASE}/api/v1/admin/products/import?mode=preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ objectKey: `imports/${adminId}/../secret.csv` }),
      }),
      emptyContext,
    );
    expect(malformedRes.status).toBe(400);
    expect(((await malformedRes.json()) as { error: { code: string } }).error.code).toBe(
      "invalid_object_key",
    );

    // Nonexistent object
    const absentKey = buildImportObjectKey(adminId, "absent.csv");
    const notFoundRes = await importPOST(
      new NextRequest(`${BASE}/api/v1/admin/products/import?mode=preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ objectKey: absentKey }),
      }),
      emptyContext,
    );
    expect(notFoundRes.status).toBe(404);
    expect(((await notFoundRes.json()) as { error: { code: string } }).error.code).toBe(
      "object_not_found",
    );

    // Oversized object (> 10 MB) stored directly in bucket -> 413 object_too_large
    const bigKey = buildImportObjectKey(adminId, "too-big.csv");
    cleanupKeys.push(bigKey);
    await storageService.uploadFile({
      key: bigKey,
      buffer: Buffer.alloc(10_000_001, "a"),
      contentType: "text/csv",
    });
    const tooLargeRes = await importPOST(
      new NextRequest(`${BASE}/api/v1/admin/products/import?mode=preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ objectKey: bigKey }),
      }),
      emptyContext,
    );
    expect(tooLargeRes.status).toBe(413);
    expect(((await tooLargeRes.json()) as { error: { code: string } }).error.code).toBe(
      "object_too_large",
    );

    // Unsupported Content-Type -> 415
    const unsupportedRes = await importPOST(
      new NextRequest(`${BASE}/api/v1/admin/products/import?mode=preview`, {
        method: "POST",
        headers: { "Content-Type": "text/plain", Authorization: `Bearer ${adminToken}` },
        body: "raw text",
      }),
      emptyContext,
    );
    expect(unsupportedRes.status).toBe(415);
    expect(((await unsupportedRes.json()) as { error: { code: string } }).error.code).toBe(
      "unsupported_media_type",
    );
  });

  it("keeps the multipart branch working and maps storage outages to 503", async () => {
    const stamp = Date.now();
    const slug = `multipart-compat-${stamp}`;
    const sku = `MP-COMPAT-${stamp}`;
    createdSlugs.push(slug);

    const csv = `slug,title,sku,variantName,price\n${slug},Multipart Product,${sku},One,15.00\n`;
    const previewForm = new FormData();
    previewForm.set("file", new File([csv], "compat.csv", { type: "text/csv" }));

    const previewRes = await importPOST(
      new NextRequest(`${BASE}/api/v1/admin/products/import?mode=preview`, {
        method: "POST",
        headers: { Authorization: `Bearer ${adminToken}` },
        body: previewForm,
      }),
      emptyContext,
    );
    expect(previewRes.status).toBe(200);
    const previewData = (
      (await previewRes.json()) as { data: { ok: boolean; previewToken: string } }
    ).data;
    expect(previewData.ok).toBe(true);

    const commitForm = new FormData();
    commitForm.set("file", new File([csv], "compat.csv", { type: "text/csv" }));
    commitForm.set("confirm", "1");
    commitForm.set("previewToken", previewData.previewToken);
    const commitRes = await importPOST(
      new NextRequest(`${BASE}/api/v1/admin/products/import?mode=commit`, {
        method: "POST",
        headers: { Authorization: `Bearer ${adminToken}` },
        body: commitForm,
      }),
      emptyContext,
    );
    expect(commitRes.status).toBe(200);
    expect(((await commitRes.json()) as { data: { ok: boolean } }).data.ok).toBe(true);

    // Storage outage mapping on upload intent and preview
    const spyUpload = vi
      .spyOn(storageService, "createPresignedUpload")
      .mockRejectedValueOnce(new StorageUnavailableError());
    const outageUpload = await importUploadPOST(
      new NextRequest(`${BASE}/api/v1/admin/products/import/upload`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ filename: "outage.csv", contentType: "text/csv", size: 100 }),
      }),
      emptyContext,
    );
    expect(outageUpload.status).toBe(503);
    expect(((await outageUpload.json()) as { error: { code: string } }).error.code).toBe(
      "storage_unavailable",
    );
    spyUpload.mockRestore();

    const spyHead = vi
      .spyOn(storageService, "getObjectInfo")
      .mockRejectedValueOnce(new StorageUnavailableError());
    const outagePreview = await importPOST(
      new NextRequest(`${BASE}/api/v1/admin/products/import?mode=preview`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${adminToken}` },
        body: JSON.stringify({ objectKey: buildImportObjectKey(adminId, "outage.csv") }),
      }),
      emptyContext,
    );
    expect(outagePreview.status).toBe(503);
    expect(((await outagePreview.json()) as { error: { code: string } }).error.code).toBe(
      "storage_unavailable",
    );
    spyHead.mockRestore();
  });
});
