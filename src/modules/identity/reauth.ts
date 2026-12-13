import { eq } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import { users } from "@/infrastructure/db/schema";
import { verifyPassword } from "./password";
import { verifyTOTPCode } from "./totp";

/**
 * Fresh proof for a sensitive account change (ISS-314 / FE-MFA-AC-03).
 *
 * Returns one boolean so callers cannot tell a wrong password from a wrong code
 * in the response. The factor is required whenever the account has one enabled;
 * disabling or replacing MFA therefore always checks the existing factor.
 */
export async function verifyCurrentCredentials(input: {
  userId: string;
  password: string;
  totpCode?: string | null;
  database?: typeof db;
}): Promise<boolean> {
  const database = input.database ?? db;
  const [user] = await database
    .select({
      passwordHash: users.passwordHash,
      mfaEnabled: users.mfaEnabled,
      mfaSecret: users.mfaSecret,
    })
    .from(users)
    .where(eq(users.id, input.userId))
    .limit(1);

  if (!user?.passwordHash) return false;
  const password = input.password ?? "";
  if (!password || !(await verifyPassword(password, user.passwordHash))) return false;
  if (!user.mfaEnabled) return true;

  const code = input.totpCode?.trim() ?? "";
  return Boolean(code && user.mfaSecret && verifyTOTPCode(user.mfaSecret, code));
}
