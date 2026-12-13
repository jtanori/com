import type { ImportCommitResult, ImportPreview } from "./contract";

export const MAX_MULTIPART_FALLBACK_BYTES = 4_000_000;

export interface ImportUploadIntent {
  objectKey: string;
  upload: {
    url: string;
    fields: Record<string, string>;
  };
  expiresAt: string;
  maxBytes: number;
}

/** API-originated error; transport failures stay generic and localized by the UI. */
export class CatalogImportRequestError extends Error {
  readonly code?: string;
  readonly status?: number;

  constructor(message: string, code?: string, status?: number) {
    super(message);
    this.name = "CatalogImportRequestError";
    this.code = code;
    this.status = status;
  }
}

/** Direct-to-storage upload failure, allowing small-file multipart fallback. */
export class CatalogImportStorageError extends Error {
  readonly status?: number;

  constructor(message = "Object storage upload failed", status?: number) {
    super(message);
    this.name = "CatalogImportStorageError";
    this.status = status;
  }
}

async function parseApiEnvelope<T>(response: Response): Promise<T> {
  const payload = (await response.json().catch(() => null)) as {
    data?: T;
    error?: { code?: string; message?: string };
  } | null;
  if (!response.ok || !payload?.data) {
    throw new CatalogImportRequestError(
      payload?.error?.message ?? "",
      payload?.error?.code,
      response.status,
    );
  }
  return payload.data;
}

/** Category mapping/default chosen in the wizard; bound into the preview plan hash. */
export interface ImportCategorySelection {
  categoryMap?: Record<string, string>;
  defaultCategoryId?: string;
}

/** Browser transport for the admin import route; the component owns no fetch. */
async function sendMultipart<T>(
  file: File,
  mode: "preview" | "commit",
  previewToken?: string,
  confirmDeactivations = false,
  selection: ImportCategorySelection = {},
): Promise<T> {
  const body = new FormData();
  body.set("file", file);
  if (selection.defaultCategoryId) {
    body.set("defaultCategoryId", selection.defaultCategoryId);
  }
  if (selection.categoryMap && Object.keys(selection.categoryMap).length > 0) {
    body.set("categoryMap", JSON.stringify(selection.categoryMap));
  }
  if (mode === "commit") {
    body.set("confirm", "1");
    body.set("previewToken", previewToken ?? "");
    body.set("confirmDeactivations", confirmDeactivations ? "1" : "0");
  }

  const response = await fetch(`/api/v1/admin/products/import?mode=${mode}`, {
    method: "POST",
    body,
  });
  return parseApiEnvelope<T>(response);
}

export async function requestImportUpload(file: File): Promise<ImportUploadIntent> {
  const response = await fetch("/api/v1/admin/products/import/upload", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      filename: file.name,
      contentType: file.type,
      size: file.size,
    }),
  });
  return parseApiEnvelope<ImportUploadIntent>(response);
}

export async function uploadImportFile(intent: ImportUploadIntent, file: File): Promise<void> {
  const body = new FormData();
  for (const [key, value] of Object.entries(intent.upload.fields)) {
    body.append(key, value);
  }
  // S3 POST policies require the `file` field to appear last.
  body.append("file", file);

  let response: Response;
  try {
    response = await fetch(intent.upload.url, {
      method: "POST",
      body,
    });
  } catch {
    throw new CatalogImportStorageError("Direct storage upload failed");
  }

  if (!response.ok) {
    throw new CatalogImportStorageError("Object storage rejected the upload", response.status);
  }
}

export async function previewCatalogObject(
  objectKey: string,
  selection: ImportCategorySelection = {},
): Promise<ImportPreview> {
  const response = await fetch("/api/v1/admin/products/import?mode=preview", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ objectKey, ...selection }),
  });
  return parseApiEnvelope<ImportPreview>(response);
}

export async function commitCatalogObject(input: {
  objectKey: string;
  previewToken: string;
  confirmDeactivations?: boolean;
  selection?: ImportCategorySelection;
}): Promise<ImportCommitResult> {
  const response = await fetch("/api/v1/admin/products/import?mode=commit", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      objectKey: input.objectKey,
      previewToken: input.previewToken,
      confirm: true,
      confirmDeactivations: Boolean(input.confirmDeactivations),
      ...input.selection,
    }),
  });
  return parseApiEnvelope<ImportCommitResult>(response);
}

export function previewCatalogFile(
  file: File,
  selection: ImportCategorySelection = {},
): Promise<ImportPreview> {
  return sendMultipart<ImportPreview>(file, "preview", undefined, false, selection);
}

export function commitCatalogFile(
  file: File,
  previewToken: string,
  confirmDeactivations = false,
  selection: ImportCategorySelection = {},
): Promise<ImportCommitResult> {
  return sendMultipart<ImportCommitResult>(
    file,
    "commit",
    previewToken,
    confirmDeactivations,
    selection,
  );
}
