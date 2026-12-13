import { z } from "zod";
import { eq } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import { users } from "@/infrastructure/db/schema";
import { authenticateUserCredentials } from "@/modules/identity/auth-session";
import { createSessionToken, InactiveAccountError } from "@/modules/identity/service";
import { verifyTOTPCode } from "@/modules/identity/totp";
import { ApiError, handleApi, json, parseJsonBody } from "../../_lib/http";
import { SESSION_TTL_SECONDS, setSessionCookie } from "../../_lib/auth";

const LoginSchema = z.object({
  email: z.string().trim().email().max(255),
  password: z.string().min(1).max(200),
  totpCode: z.string().trim().max(20).optional(),
});

export const POST = handleApi(async (request) => {
  const input = await parseJsonBody(request, LoginSchema);

  const user = await authenticateUserCredentials(input.email, input.password);
  if (!user) {
    throw new ApiError(401, "invalid_credentials", "Invalid email or password");
  }

  const [mfa] = await db
    .select({ mfaEnabled: users.mfaEnabled, mfaSecret: users.mfaSecret })
    .from(users)
    .where(eq(users.id, user.id))
    .limit(1);

  if (mfa?.mfaEnabled) {
    if (!input.totpCode) {
      throw new ApiError(401, "mfa_required", "A TOTP code is required for this account");
    }
    if (!mfa.mfaSecret || !verifyTOTPCode(mfa.mfaSecret, input.totpCode)) {
      throw new ApiError(401, "invalid_totp", "The TOTP code is invalid");
    }
  }

  // Deactivation between the credential check and issuance is rejected by the
  // atomic insert (ISS-305) and reported like invalid credentials.
  let token: string;
  try {
    token = await createSessionToken(user.id);
  } catch (error) {
    if (error instanceof InactiveAccountError) {
      throw new ApiError(401, "invalid_credentials", "Invalid email or password");
    }
    throw error;
  }

  const response = json({
    data: {
      token,
      expiresAt: new Date(Date.now() + SESSION_TTL_SECONDS * 1000).toISOString(),
      user,
    },
  });
  setSessionCookie(response, token);
  return response;
});
