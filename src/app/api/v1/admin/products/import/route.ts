import { z } from "zod";
import type { MessageLocale } from "@/i18n/locales";
import { ApiError, handleApi, json, readJson, requestLocale } from "@/app/api/v1/_lib/http";
import { requireApiUser, requireCapability, type ApiUser } from "@/app/api/v1/_lib/auth";
import { recordAuditEvent } from "@/modules/authorization/owner-governance";
import {
  commitCatalogImport,
  hashImportFile,
  previewCatalogImport,
  recoverCommittedImport,
} from "@/modules/catalog/import/service";
import { createPreviewToken, decodePreviewToken } from "@/modules/catalog/import/preview-token";
import { detectFormat } from "@/modules/catalog/import/parser";
import type {
  ImportCommitResult,
  ImportPreview,
  ImportIssue,
} from "@/modules/catalog/import/contract";
import { localizeImportIssues } from "@/modules/catalog/import/localize";
import { readBoundedRequestBytes } from "@/modules/catalog/image-upload";
import {
  MAX_IMPORT_BYTES,
  canonicalizeImportContentType,
  hashObjectKey,
  isImportKeyForActor,
  parseImportObjectKey,
} from "@/modules/catalog/import/object-key";
import {
  StorageObjectNotFoundError,
  StorageObjectTooLargeError,
  storageService,
} from "@/modules/storage/service";
import {
  ImportCategorySelectionSchema,
  ImportCommitFlagsSchema,
  ImportJsonCommitSchema,
  ImportObjectKeySchema,
} from "@/modules/catalog/import/contract";
import { importCommitResponse, importPreviewResponse } from "./_lib/respond";

export const runtime = "nodejs";

/** Bound the whole multipart body (file + boundaries) before parsing it. */
const MAX_IMPORT_REQUEST_BYTES = MAX_IMPORT_BYTES + 1_000_000;

/**
 * JSON request shapes are declared in `contract.ts` (GH-308 AC-03). A malformed
 * body is rejected before any storage read, preview or write; upload limits
 * (10 MB) and the storage protocol are unchanged (ADR-045).
 *
 * The route keeps its existing `400` codes: a missing `objectKey` is
 * `object_key_required`, a blank/invalid `previewToken` is `preview_required`,
 * and malformed category selections are `invalid_category_map` /
 * `invalid_category`. Zod only decides *whether* the shape is valid; the
 * diagnostic wording comes from the catalogs (ISS-309).
 */
function readSelection(raw: unknown): CategorySelection {
  const parsed = ImportCategorySelectionSchema.safeParse(raw);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    if (issue?.message === "categoryMap has too many entries") {
      throw new ApiError(400, "invalid_category_map", "categoryMap has too many entries");
    }
    if (issue?.path[0] === "defaultCategoryId") {
      throw new ApiError(400, "invalid_category", "defaultCategoryId must be a category id");
    }
    throw new ApiError(400, "invalid_category_map", "categoryMap must be an object");
  }
  return parsed.data;
}

function mediaType(request: Request): string {
  return (request.headers.get("content-type") ?? "").split(";")[0]?.trim().toLowerCase() ?? "";
}

interface CategorySelection {
  categoryMap?: Record<string, string>;
  defaultCategoryId?: string;
}

function readCategorySelection(source: Record<string, unknown>): CategorySelection {
  // `null`/"" historically mean "no selection"; normalise them away so Zod sees
  // the same absence the manual checks did.
  return readSelection({
    categoryMap:
      source.categoryMap === null || source.categoryMap === "" ? undefined : source.categoryMap,
    defaultCategoryId:
      source.defaultCategoryId === null || source.defaultCategoryId === ""
        ? undefined
        : source.defaultCategoryId,
  });
}

function multipartCategorySelection(form: FormData): CategorySelection {
  const rawMap = form.get("categoryMap");
  let categoryMap: unknown = undefined;
  if (typeof rawMap === "string" && rawMap.trim() !== "") {
    try {
      categoryMap = JSON.parse(rawMap);
    } catch {
      throw new ApiError(400, "invalid_category_map", "categoryMap must be valid JSON");
    }
  }
  const rawDefault = form.get("defaultCategoryId");
  return readCategorySelection({
    categoryMap,
    defaultCategoryId: typeof rawDefault === "string" ? rawDefault : undefined,
  });
}

async function handleMultipart(
  request: Request,
  user: ApiUser,
  mode: string,
  locale: MessageLocale,
) {
  let bytes: Uint8Array;
  try {
    bytes = await readBoundedRequestBytes(request, MAX_IMPORT_REQUEST_BYTES);
  } catch {
    throw new ApiError(413, "file_too_large", "The import request is too large", undefined, {
      limit: MAX_IMPORT_BYTES,
    });
  }
  if (bytes.byteLength === 0) {
    throw new ApiError(400, "file_required", "A CSV, TSV, JSON, or NDJSON file is required");
  }
  const body = new Uint8Array(bytes.byteLength);
  body.set(bytes);
  const form = await new Request(request.url, {
    method: "POST",
    headers: request.headers,
    body,
  }).formData();
  const file = form.get("file");
  if (!(file instanceof File)) {
    throw new ApiError(400, "file_required", "A CSV, TSV, JSON, or NDJSON file is required");
  }
  if (file.size > MAX_IMPORT_BYTES) {
    throw new ApiError(413, "file_too_large", "The import file is too large", undefined, {
      limit: MAX_IMPORT_BYTES,
    });
  }

  const text = await file.text();
  const selection = multipartCategorySelection(form);

  if (mode === "preview") {
    const preview = await previewCatalogImport({
      text,
      filename: file.name,
      contentType: file.type,
      ...selection,
    });
    if (preview.requiresInventoryCapability) {
      requireCapability(user, "inventory:manage");
    }
    await recordAuditEvent({
      actorUserId: user.id,
      action: "catalog.import.preview",
      entityType: "catalog_import",
      entityId: null,
      before: null,
      after: {
        fileHash: preview.fileHash,
        summary: preview.summary,
        transport: "multipart",
      },
    });
    return importPreviewResponse(
      {
        ...preview,
        previewToken: createPreviewToken({
          actorId: user.id,
          fileHash: preview.fileHash,
          format: preview.format,
          planHash: preview.planHash,
          requiresInventory: preview.requiresInventoryCapability,
        }),
      },
      locale,
    );
  }

  if (mode === "commit") {
    if (form.get("confirm") !== "1") {
      throw new ApiError(400, "confirm_required", "Confirm the preview before committing");
    }
    const previewToken = form.get("previewToken");
    const format = detectFormat(file.name, file.type);
    const token = typeof previewToken === "string" ? decodePreviewToken(previewToken) : null;
    if (
      !token ||
      token.actorId !== user.id ||
      token.fileHash !== hashImportFile(text) ||
      token.format !== format ||
      !token.planHash
    ) {
      throw new ApiError(
        400,
        "preview_required",
        "Preview this exact file before committing the import",
      );
    }
    if (token.requiresInventory) {
      requireCapability(user, "inventory:manage");
    }
    const result = await commitCatalogImport({
      text,
      filename: file.name,
      contentType: file.type,
      actorId: user.id,
      previewId: token.jti,
      expectedPlanHash: token.planHash,
      confirmDeactivations: form.get("confirmDeactivations") === "1",
      transport: "multipart",
      ...selection,
    });
    return importCommitResponse(result, locale);
  }

  throw new ApiError(400, "invalid_mode", "mode must be preview or commit");
}

async function handleJsonObject(
  request: Parameters<typeof readJson>[0],
  user: ApiUser,
  mode: string,
  locale: MessageLocale,
) {
  if (mode !== "preview" && mode !== "commit") {
    throw new ApiError(400, "invalid_mode", "mode must be preview or commit");
  }

  const raw = await readJson(request);
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new ApiError(400, "invalid_request", "Expected a JSON object");
  }
  const body = raw as Record<string, unknown>;
  const selection = readCategorySelection(body);

  // Shape before side effects (GH-308 AC-03): a malformed key or confirmation
  // flag is rejected here, before storage is touched. Ownership and preview
  // binding are checked immediately after, in the same order as before.
  const keyShape = ImportObjectKeySchema.safeParse(body);
  if (!keyShape.success) {
    throw new ApiError(400, "object_key_required", "objectKey is required");
  }
  const objectKey = keyShape.data.objectKey;
  const parsedKey = parseImportObjectKey(objectKey);
  if (!parsedKey) {
    throw new ApiError(400, "invalid_object_key", "objectKey is malformed or unsupported");
  }
  // Another actor's key is reported as 404, not 403. AC-03 only requires rejection with a
  // documented code; 404 is chosen so a caller cannot probe for the existence of another
  // actor's import object. Do not "fix" this to 403 - that would reintroduce the probe.
  if (!isImportKeyForActor(objectKey, user.id)) {
    throw new ApiError(404, "object_not_found", "Import object was not found");
  }
  const keyHash = hashObjectKey(objectKey);

  if (mode === "commit") {
    // Validate the whole commit body once, before storage or replay checks.
    const parsed = ImportJsonCommitSchema.safeParse(body);
    if (!parsed.success) {
      const paths = new Set(parsed.error.issues.map((issue) => String(issue.path[0])));
      if (paths.has("objectKey")) {
        throw new ApiError(400, "object_key_required", "objectKey is required");
      }
      if (paths.has("confirm")) {
        throw new ApiError(400, "confirm_required", "Confirm the preview before committing");
      }
      throw new ApiError(
        400,
        "preview_required",
        "Preview this exact file before committing the import",
      );
    }
  }

  let decodedToken: ReturnType<typeof decodePreviewToken> = null;
  async function tryReplayCommit() {
    if (!decodedToken) return null;
    const receipt = await recoverCommittedImport({
      actorId: user.id,
      fileHash: decodedToken.fileHash,
      format: decodedToken.format,
      previewId: decodedToken.jti,
    });
    return receipt ? { ok: true as const, replayed: true, result: receipt } : null;
  }

  if (mode === "commit") {
    const flags = ImportCommitFlagsSchema.safeParse(body);
    if (!flags.success) {
      if (flags.error.issues[0]?.path[0] === "confirm") {
        throw new ApiError(400, "confirm_required", "Confirm the preview before committing");
      }
      throw new ApiError(
        400,
        "preview_required",
        "Preview this exact file before committing the import",
      );
    }
    decodedToken = decodePreviewToken(flags.data.previewToken);
    if (
      !decodedToken ||
      decodedToken.actorId !== user.id ||
      decodedToken.format !== parsedKey.format ||
      !decodedToken.planHash
    ) {
      throw new ApiError(
        400,
        "preview_required",
        "Preview this exact file before committing the import",
      );
    }
    if (decodedToken.requiresInventory) {
      requireCapability(user, "inventory:manage");
    }

    // Check committed audit replay BEFORE requiring the S3 object so a
    // lost-response retry succeeds even after commit cleanup deleted the object.
    const replayed = await tryReplayCommit();
    if (replayed) {
      return importCommitResponse(replayed, locale);
    }
  }

  let info;
  try {
    info = await storageService.getObjectInfo(objectKey);
  } catch {
    throw new ApiError(503, "storage_unavailable", "Object storage is temporarily unavailable");
  }
  if (!info) {
    if (mode === "commit") {
      const replayed = await tryReplayCommit();
      if (replayed) {
        return importCommitResponse(replayed, locale);
      }
    }
    throw new ApiError(404, "object_not_found", "Import object was not found");
  }
  if (typeof info.contentLength === "number" && info.contentLength > MAX_IMPORT_BYTES) {
    throw new ApiError(413, "object_too_large", "The import file is too large", undefined, {
      limit: MAX_IMPORT_BYTES,
    });
  }

  let buffer: Buffer;
  try {
    buffer = await storageService.downloadFileBounded(objectKey, MAX_IMPORT_BYTES);
  } catch (err) {
    if (err instanceof StorageObjectTooLargeError) {
      throw new ApiError(413, "object_too_large", "The import file is too large", undefined, {
        limit: MAX_IMPORT_BYTES,
      });
    }
    if (err instanceof StorageObjectNotFoundError) {
      if (mode === "commit") {
        const replayed = await tryReplayCommit();
        if (replayed) {
          return importCommitResponse(replayed, locale);
        }
      }
      throw new ApiError(404, "object_not_found", "Import object was not found");
    }
    throw new ApiError(503, "storage_unavailable", "Object storage is temporarily unavailable");
  }

  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch {
    throw new ApiError(400, "invalid_encoding", "Import file must be valid UTF-8 text");
  }

  // The stored object's type must agree with the key's extension. The upload policy pinned
  // the type at signing time, so a mismatch means the object was written by something other
  // than this flow (or the key was hand-assembled). Coercing the `null` to "" and parsing on
  // extension alone would discard the only check that notices - a text/csv object behind a
  // .json key would import as JSON.
  const contentType = canonicalizeImportContentType(info.contentType, parsedKey.extension);
  if (!contentType) {
    throw new ApiError(
      400,
      "invalid_content_type",
      "The uploaded file's content type does not match its extension",
    );
  }

  if (mode === "preview") {
    const preview = await previewCatalogImport({
      text,
      filename: parsedKey.filename,
      contentType,
      ...selection,
    });
    if (preview.requiresInventoryCapability) {
      requireCapability(user, "inventory:manage");
    }
    await recordAuditEvent({
      actorUserId: user.id,
      action: "catalog.import.preview",
      entityType: "catalog_import",
      entityId: null,
      before: null,
      after: {
        fileHash: preview.fileHash,
        summary: preview.summary,
        transport: "presigned",
        objectKeyHash: keyHash,
      },
    });
    return importPreviewResponse(
      {
        ...preview,
        previewToken: createPreviewToken({
          actorId: user.id,
          fileHash: preview.fileHash,
          format: preview.format,
          planHash: preview.planHash,
          requiresInventory: preview.requiresInventoryCapability,
        }),
      },
      locale,
    );
  }

  // mode === "commit"
  if (!decodedToken || decodedToken.fileHash !== hashImportFile(text)) {
    throw new ApiError(
      400,
      "preview_required",
      "Preview this exact file before committing the import",
    );
  }

  const result = await commitCatalogImport({
    text,
    filename: parsedKey.filename,
    contentType,
    actorId: user.id,
    previewId: decodedToken.jti,
    expectedPlanHash: decodedToken.planHash,
    confirmDeactivations: body.confirmDeactivations === true,
    transport: "presigned",
    objectKeyHash: keyHash,
    ...selection,
  });

  if (result.ok && !result.replayed) {
    // Best-effort cleanup within the request lifetime; keep the object on validation/commit failure for retry.
    await storageService.deleteFile(objectKey).catch(() => {});
  }

  return importCommitResponse(result, locale);
}

export const POST = handleApi(async (request) => {
  const user = await requireApiUser(request);
  requireCapability(user, "catalog:manage");
  const locale = requestLocale(request);

  const mode = new URL(request.url).searchParams.get("mode") ?? "preview";
  const type = mediaType(request);

  if (type === "multipart/form-data") {
    return handleMultipart(request, user, mode, locale);
  }
  if (type === "application/json") {
    return handleJsonObject(request, user, mode, locale);
  }

  throw new ApiError(
    415,
    "unsupported_media_type",
    "Content-Type must be multipart/form-data or application/json",
  );
});
