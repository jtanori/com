import { handleApi, json } from "../_lib/http";
import { buildErrorCatalog } from "../_lib/error-report";
import { statusForApiErrorCode } from "@/modules/api/error-codes";

export const dynamic = "force-dynamic";

/**
 * GET /api/v1/errors (ISS-309 / ADR-046).
 *
 * Public, read-only description of the error contract: every stable code with
 * its canonical status and its message in each shipped locale. `?code=…` narrows
 * to one code, `?format=flat` returns `{ locale: { code: message } }`. It never
 * reflects a caller's input, so it can be cached and embedded in docs.
 */
export const GET = handleApi(async (request) => {
  const { body } = await buildErrorCatalog(request, statusForApiErrorCode);
  return json(body, {
    headers: { "Cache-Control": "public, max-age=300", Vary: "Accept-Language" },
  });
});
