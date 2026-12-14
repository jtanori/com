import { ApiError, handleApi, json, readJson } from "@/app/api/v1/_lib/http";
import { requireApiUser, requireCapability } from "@/app/api/v1/_lib/auth";
import {
  MAX_IMPORT_BYTES,
  buildImportObjectKey,
  canonicalizeImportContentType,
  sanitizeImportFilename,
} from "@/modules/catalog/import/object-key";
import { storageService } from "@/modules/storage/service";
import { ImportUploadIntentSchema } from "@/modules/catalog/import/contract";

export const runtime = "nodejs";

const UPLOAD_TTL_SECONDS = 600;

export const POST = handleApi(async (request) => {
  const user = await requireApiUser(request);
  requireCapability(user, "catalog:manage");

  const body = await readJson(request);
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    throw new ApiError(400, "invalid_request", "Expected a JSON object");
  }
  // Validate the intent shape before signing anything (GH-308 AC-03). The
  // schema owns the size range; the checks below own the error codes and the
  // filename/content-type canonicalization, so responses are unchanged.
  const intent = ImportUploadIntentSchema.safeParse(body);
  if (!intent.success) {
    if (intent.error.issues.some((issue) => issue.path[0] === "size")) {
      throw new ApiError(
        400,
        "invalid_size",
        `File size must be between 1 and ${MAX_IMPORT_BYTES} bytes`,
      );
    }
    if (intent.error.issues.some((issue) => issue.path[0] === "contentType")) {
      throw new ApiError(
        400,
        "invalid_content_type",
        "Content type is not supported for this catalog file",
      );
    }
    throw new ApiError(
      400,
      "invalid_filename",
      "Filename must be a valid .csv, .tsv, .json, .ndjson, or .jsonl name",
    );
  }
  const record = intent.data as Record<string, unknown>;

  if (typeof record.filename !== "string") {
    throw new ApiError(
      400,
      "invalid_filename",
      "Filename must be a valid .csv, .tsv, .json, .ndjson, or .jsonl name",
    );
  }
  const sanitized = sanitizeImportFilename(record.filename);
  if (!sanitized) {
    throw new ApiError(
      400,
      "invalid_filename",
      "Filename must be a valid .csv, .tsv, .json, .ndjson, or .jsonl name",
    );
  }

  if (record.contentType !== undefined && typeof record.contentType !== "string") {
    throw new ApiError(
      400,
      "invalid_content_type",
      "Content type is not supported for this catalog file",
    );
  }
  const canonicalContentType = canonicalizeImportContentType(
    record.contentType,
    sanitized.extension,
  );
  if (!canonicalContentType) {
    throw new ApiError(
      400,
      "invalid_content_type",
      "Content type is not supported for this catalog file",
    );
  }

  const size = record.size;
  if (typeof size !== "number" || !Number.isInteger(size) || size < 1 || size > MAX_IMPORT_BYTES) {
    throw new ApiError(
      400,
      "invalid_size",
      `File size must be between 1 and ${MAX_IMPORT_BYTES} bytes`,
    );
  }

  const objectKey = buildImportObjectKey(user.id, sanitized.filename);

  let upload;
  try {
    upload = await storageService.createPresignedUpload({
      key: objectKey,
      contentType: canonicalContentType,
      minBytes: 1,
      maxBytes: MAX_IMPORT_BYTES,
      expiresInSeconds: UPLOAD_TTL_SECONDS,
    });
  } catch {
    throw new ApiError(503, "storage_unavailable", "Object storage is temporarily unavailable");
  }

  return json({
    data: {
      objectKey,
      upload: {
        url: upload.url,
        fields: upload.fields,
      },
      expiresAt: upload.expiresAt.toISOString(),
      maxBytes: MAX_IMPORT_BYTES,
    },
  });
});
