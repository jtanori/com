import "server-only";
import { getLegalBundle } from "@/config/legal";
import { buildPageMetadata } from "@/modules/seo/metadata";
import type { LegalDocumentKey } from "@/modules/compliance/types";

/**
 * Legal pages already carry per-locale title/summary in `legal_documents`
 * (ADR-032). Metadata must read that bundle, never duplicate legal wording in
 * `messages/*.json`. `getLegalBundle` falls back to the packaged draft copy when
 * the database is unavailable, so this cannot throw for a metadata request.
 */
export async function buildLegalMetadata(locale: string, documentKey: LegalDocumentKey) {
  const bundle = await getLegalBundle(locale);
  const document = bundle.documents[documentKey];

  return buildPageMetadata({
    locale,
    path: `/${documentKey}`,
    title: document.title,
    description: document.summary,
  });
}
