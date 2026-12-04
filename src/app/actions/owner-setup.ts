"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { getCurrentUser } from "@/modules/auth/service";
import { claimOwnership } from "@/modules/authorization/owner-setup";

/**
 * Owner bootstrap claim (ISS-124 §D).
 *
 * The submitted `setupToken` is passed straight to the timing-safe comparison
 * in `owner-setup.ts`; it is never logged, redirected in a URL, or persisted.
 * Failures redirect back with an opaque error code only.
 */
export async function claimOwnerAction(formData: FormData): Promise<void> {
  const locale = String(formData.get("locale") || "en");
  const submittedToken = String(formData.get("setupToken") || "");

  const user = await getCurrentUser();
  if (!user) {
    redirect(`/${locale}/login`);
  }

  // Best-effort client IP for rate limiting (Vercel terminates the TLS layer
  // and forwards the original client in x-forwarded-for). Never persisted.
  const headerList = await headers();
  const forwardedFor = headerList.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwardedFor || headerList.get("x-real-ip") || null;

  const result = await claimOwnership({
    userId: user.id,
    userEmail: user.email,
    submittedToken,
    ip,
  });

  if (!result.ok) {
    redirect(`/${locale}/owner-setup?error=${result.error}`);
  }

  revalidatePath("/en/admin");
  revalidatePath("/es-MX/admin");
  revalidatePath("/en/admin/users");
  revalidatePath("/es-MX/admin/users");
  redirect(`/${locale}/admin`);
}