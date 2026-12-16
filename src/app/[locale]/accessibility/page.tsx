import type { Metadata } from "next";
import { LegalDocumentPage } from "@/components/sections/legal-document-page";
import { buildLegalMetadata } from "@/components/sections/legal-metadata";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return buildLegalMetadata(locale, "accessibility");
}

export default async function AccessibilityPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <LegalDocumentPage locale={locale} documentKey="accessibility" />;
}
