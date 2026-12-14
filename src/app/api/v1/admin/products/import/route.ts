import { ApiError, handleApi, json, readJson, requestLocale } from "@/app/api/v1/_lib/http";
import { loadMessageNamespace } from "@/i18n/catalog";
import { IMPORT_DIAGNOSTIC_NAMESPACE } from "@/modules/catalog/import/localize";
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

export const runtime = "nodejs";

/** Bound the whole multipart body (file + boundaries) before parsing it. */
const MAX_IMPORT_REQUEST_BYTES = MAX_IMPORT_BYTES + 1_000_000;

/**
 * Renders diagnostics in the request's locale (ISS-309). The import service only
 * produces codes; text is added once, here, and only after the work is done, so
 * localization cannot reorder validation or add a catalog read before consent.
 */
async function localizedIssues(
  issues: ImportIssue[],
  locale: Parameters<typeof loadMessageNamespace>[0],
): Promise<ImportIssue[]> {
  const [catalog, fallback] = await Promise.all([
    loadMessageNamespace(locale, IMPORT_DIAGNOSTIC_NAMESPACE),
    loadMessageNamespace("en", IMPORT_DIAGNOSTIC_NAMESPACE),
  ]);
  return localizeImportIssues(issues, catalog ?? {}, fallback ?? {});
}

async function localizedCommitResult(
  result: ImportCommitResult,
  locale: string,
): Promise<ImportCommitResult> {
  return { ...result, issues: await localizedIssues(result.issues, locale) };
}

async function localizePreview(preview: ImportPreview, locale: string): Promise<ImportPreview> {
  return { ...preview, issues: await localizedIssues(preview.issues, locale) };
}

function mediaType(request: Request): string {
  return (request.headers.get("content-type") ?? "").split(";")[0]?.trim().toLowerCase() ?? "";
}

interface CategorySelection {
  categoryMap?: Record<string, string>;
  defaultCategoryId?: string;
}

function readCategorySelection(source: Record<string, unknown>): CategorySelection {
  const rawMap = source.categoryMap;
  let categoryMap: Record<string, string> | undefined;
  if (rawMap !== undefined && rawMap !== null && rawMap !== "") {
    if (typeof rawMap !== "object" || Array.isArray(rawMap)) {
      throw new ApiError(400, "invalid_category_map", "categoryMap must be an object");
    }
    const entries = Object.entries(rawMap as Record<string, unknown>);
    if (entries.length > 500) {
      throw new ApiError(400, "invalid_category_map", "categoryMap has too many entries");
    }
    categoryMap = {};
    for (const [value, categoryId] of entries) {
      if (typeof categoryId !== "string" || categoryId.trim() === "") {
        throw new ApiError(400, "invalid_category_map", "categoryMap values must be category ids");
      }
      categoryMap[value] = categoryId.trim();
    }
  }
  const rawDefault = source.defaultCategoryId;
  if (rawDefault !== undefined && rawDefault !== null && typeof rawDefault !== "string") {
    throw new ApiError(400, "invalid_category", "defaultCategoryId must be a category id");
  }
  const defaultCategoryId =
    typeof rawDefault === "string" && rawDefault.trim() !== "" ? rawDefault.trim() : undefined;
  return { categoryMap, defaultCategoryId };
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

async function handleMultipart(request: Request, user: ApiUser, mode: string, locale: string) {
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
    return json({
      data: {
        ...preview,
        issues: await localizedIssues(preview.issues, locale),
        previewToken: createPreviewToken({
          actorId: user.id,
          fileHash: preview.fileHash,
          format: preview.format,
          planHash: preview.planHash,
          requiresInventory: preview.requiresInventoryCapability,
        }),
      },
    });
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
    return json({ data: await localizedCommitResult(result, locale) });
  }

  throw new ApiError(400, "invalid_mode", "mode must be preview or commit");
}

async function handleJsonObject(
  request: Parameters<typeof readJson>[0],
  user: ApiUser,
  mode: string,
  locale: string,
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

  if (typeof body.objectKey !== "string" || body.objectKey.trim().length === 0) {
    throw new ApiError(400, "object_key_required", "objectKey is required");
  }
  const objectKey = body.objectKey;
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

  let decodedToken: ReturnType<typeof decodePreviewToken> = null;
  async function tryReplayCommit() {
    if (!decodedToken) return null;
    return recoverCommittedImport({
      actorId: user.id,
      fileHash: decodedToken.fileHash,
      format: decodedToken.format,
      previewId: decodedToken.jti,
    });
  }

  if (mode === "commit") {
    if (body.confirm !== true) {
      throw new ApiError(400, "confirm_required", "Confirm the preview before committing");
    }
    const previewToken = typeof body.previewToken === "string" ? body.previewToken : "";
    decodedToken = previewToken ? decodePreviewToken(previewToken) : null;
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
      return json({ data: replayed });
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
        return json({ data: replayed });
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
          return json({ data: replayed });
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
    return json({
      data: {
        ...preview,
        issues: await localizedIssues(preview.issues, locale),
        previewToken: createPreviewToken({
          actorId: user.id,
          fileHash: preview.fileHash,
          format: preview.format,
          planHash: preview.planHash,
          requiresInventory: preview.requiresInventoryCapability,
        }),
      },
    });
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

  return json({ data: await localizedCommitResult(result, locale) });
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
