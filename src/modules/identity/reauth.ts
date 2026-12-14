import { eq } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import { users } from "@/infrastructure/db/schema";
import { verifyPasswordScrypt } from "./auth-session";
import { verifyTOTPCode } from "./totp";

/**
 * A verified credential snapshot. The caller keeps the factor state it proved
 * so a later conditional write cannot silently act on a different state (a
 * concurrent enablement between the check and the write).
 */
export interface CredentialProof {
  ok: boolean;
  mfaEnabled: boolean;
  mfaSecret: string | null;
}

/**
 * Fresh proof for a sensitive account change (ISS-314 / FE-MFA-AC-03).
 *
 * Uses the same stored-hash parser as sign-in, so a legacy `salt:key` account
 * that can log in can also re-authenticate. One boolean result keeps callers
 * from distinguishing a wrong password from a wrong code.
 */
export async function verifyCurrentCredentials(input: {
  userId: string;
  password: string;
  totpCode?: string | null;
  database?: typeof db;
}): Promise<CredentialProof> {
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

  const snapshot = {
    mfaEnabled: Boolean(user?.mfaEnabled),
    mfaSecret: user?.mfaSecret ?? null,
  };
  if (!user?.passwordHash) return { ok: false, ...snapshot };

  const password = input.password ?? "";
  if (!password || !verifyPasswordScrypt(password, user.passwordHash)) {
    return { ok: false, ...snapshot };
  }
  if (!user.mfaEnabled) return { ok: true, ...snapshot };

  const code = input.totpCode?.trim() ?? "";
  return {
    ok: Boolean(code && user.mfaSecret && verifyTOTPCode(user.mfaSecret, code)),
    ...snapshot,
  };
}
