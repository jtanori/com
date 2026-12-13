import { NextResponse, type NextRequest } from "next/server";
import { buildAgentSpec } from "@/modules/api/agent-spec";
import { isSpecPublicEnabled } from "@/config/headless";
import { getBaseUrl } from "@/app/api/v1/_lib/http";
import { resolveApiUser } from "@/app/api/v1/_lib/auth";
import { isStaff } from "@/modules/auth/permissions";

export const dynamic = "force-dynamic";

/**
 * Public-but-not-indexed: /spec is crawlable so this header can be read, but
 * it must not appear in search results. Do not replace with `Disallow: /spec`
 * in robots.txt — that blocks the crawl and defeats the noindex signal.
 */
const NOINDEX_HEADERS = { "X-Robots-Tag": "noindex" };

export async function GET(request: NextRequest) {
  if (!isSpecPublicEnabled()) {
    const user = await resolveApiUser(request);
    if (!user) {
      return NextResponse.json(
        { error: { code: "unauthorized", message: "Authentication required" } },
        { status: 401 },
      );
    }
    if (!isStaff(user.role)) {
      return NextResponse.json(
        { error: { code: "forbidden", message: "Admin access required" } },
        { status: 403 },
      );
    }
  }

  return new NextResponse(buildAgentSpec(getBaseUrl(request)), {
    status: 200,
    headers: {
      "content-type": "text/markdown; charset=utf-8",
      ...(isSpecPublicEnabled() ? NOINDEX_HEADERS : {}),
    },
  });
}
