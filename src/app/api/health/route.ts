import { storefront } from "@/i18n/paths";
import { profileKey, STOREFRONT_PROFILE_HEADER } from "@/i18n/profile";
import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Liveness: process is up. No dependency checks here by design.
export function GET() {
  return NextResponse.json(
    {
      status: "ok",
      service: "commerce-starter",
      timestamp: new Date().toISOString(),
    },
    {
      // Use the profile inlined by the build, never request or deployment metadata.
      headers: { [STOREFRONT_PROFILE_HEADER]: profileKey(storefront), "Cache-Control": "no-store" },
    },
  );
}
