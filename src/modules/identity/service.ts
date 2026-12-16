import { randomBytes, randomUUID } from "node:crypto";
import { and, eq, ne, sql } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import { users, sessions } from "@/infrastructure/db/schema";
import { type UserRole } from "@/modules/auth/permissions";
import { hashPassword, verifyPassword } from "./password";
import { signSessionToken, verifySessionToken } from "@/modules/auth/session-token";
import { recordSessionRejection } from "@/modules/auth/session-security";

/**
 * Roles that may be created through registration.
 *
 * `owner` is deliberately absent: becoming an owner is a governed, audited
 * action (`scripts/promote-owner.ts`, owner-governance), never a side effect of
 * signing up. `collaborator` is not self-serviceable either.
 */
export const REGISTRATION_ROLES = ["customer", "admin"] as const;
export type RegistrationRole = (typeof REGISTRATION_ROLES)[number];

export interface RegisterInput {
  email: string;
  password: string;
  role?: RegistrationRole;
}

export interface UserDTO {
  id: string;
  email: string;
  role: UserRole;
  isActive: boolean;
}

export async function registerUser(input: RegisterInput): Promise<UserDTO> {
  // `RegisterInput` stops typed callers; this stops an untyped or cast one.
  // The check runs before any query, so a rejected role can never touch the
  // database — and cannot be used to probe whether an email is registered.
  const role: RegistrationRole = input.role ?? "customer";
  if (!REGISTRATION_ROLES.includes(role)) {
    throw new Error("Invalid registration role");
  }

  const existing = await db.query.users.findFirst({
    where: eq(users.email, input.email.toLowerCase().trim()),
  });

  if (existing) {
    throw new Error("A user with this email already exists");
  }

  const hashedPassword = await hashPassword(input.password);

  const [newUser] = await db
    .insert(users)
    .values({
      email: input.email.toLowerCase().trim(),
      passwordHash: hashedPassword,
      role,
    })
    .returning();

  if (!newUser) throw new Error("Failed to create user record");

  return {
    id: newUser.id,
    email: newUser.email,
    role: newUser.role as UserRole,
    isActive: newUser.isActive,
  };
}

export async function authenticateUser(
  email: string,
  plainPass: string,
): Promise<{ user: UserDTO; sessionToken: string }> {
  const user = await db.query.users.findFirst({
    where: eq(users.email, email.toLowerCase().trim()),
  });

  if (!user || !user.passwordHash) {
    throw new Error("Invalid email or password");
  }

  const isValid = await verifyPassword(plainPass, user.passwordHash);
  if (!isValid || !user.isActive) {
    throw new Error("Invalid email or password");
  }

  // One issuance path: the atomic, active-only insert in `createSessionToken`
  // (ISS-305), so this entry point cannot diverge from the others.
  const token = await createSessionToken(user.id);

  return {
    user: {
      id: user.id,
      email: user.email,
      role: user.role as UserRole,
      isActive: user.isActive,
    },
    sessionToken: token,
  };
}

export const SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;

/**
 * Thrown when a session is requested for an account that is not active
 * (ISS-305). Callers map it to the same generic result as bad credentials; the
 * class exists so the reason is explicit in code and tests without leaking it
 * to a client.
 */
export class InactiveAccountError extends Error {
  constructor() {
    super("Inactive account cannot receive a session");
    this.name = "InactiveAccountError";
  }
}

/**
 * Issues a signed session token (ISS-212).
 *
 * The row keeps storing the bare 32-byte random `sid`; the browser receives
 * `v1.<sid>.<hmac>`. Verification happens before the lookup, so the MAC is the
 * only thing that has to be right for a token to be considered at all, and a
 * `BETTER_AUTH_SECRET` rotation invalidates every issued token at once.
 *
 * The database write is a single `INSERT … SELECT` gated on
 * `users.is_active = true` (ISS-305). A deactivation committed before issuance
 * therefore cannot be overtaken by a concurrent login, and an inactive account
 * never gets a row at all. No transaction and no second read are needed.
 */
export async function createSessionToken(
  userId: string,
  database: typeof db = db,
): Promise<string> {
  const sid = randomBytes(32).toString("hex");
  const token = signSessionToken(sid);

  // Drizzle requires the selected fields to match the target table's columns in
  // order, so the explicit defaults are supplied here rather than omitted.
  // Timestamps use the database clock; binding a JS `Date` through a bare `sql`
  // fragment bypasses the column's driver mapping.
  const inserted = await database
    .insert(sessions)
    .select(
      database
        .select({
          id: sql<string>`${randomUUID()}`.as("id"),
          userId: users.id,
          token: sql<string>`${sid}`.as("token"),
          expiresAt: sql<Date>`now() + ${SESSION_TTL_MS} * interval '1 millisecond'`.as(
            "expires_at",
          ),
          createdAt: sql<Date>`now()`.as("created_at"),
        })
        .from(users)
        .where(and(eq(users.id, userId), eq(users.isActive, true))),
    )
    .returning({ id: sessions.id });

  if (inserted.length === 0) {
    throw new InactiveAccountError();
  }
  return token;
}

/**
 * Maps a presented token to the stored `sid`, or null when it cannot be
 * trusted. Signed tokens must verify; legacy bare-hex tokens are accepted only
 * while `SESSION_TOKEN_LEGACY_ACCEPT` is not `"false"`.
 */
export function sessionLookupKey(token: string): string | null {
  const verification = verifySessionToken(token);
  return verification.ok ? verification.sid : null;
}

export async function validateSessionToken(token: string): Promise<UserDTO | null> {
  const sid = sessionLookupKey(token);
  if (!sid) {
    await recordSessionRejection("revoked_or_rotated");
    return null;
  }

  const session = await db.query.sessions.findFirst({
    where: eq(sessions.token, sid),
    with: { user: true },
  });

  if (!session || !session.user || !session.user.isActive) {
    await recordSessionRejection("unknown");
    return null;
  }
  if (session.expiresAt < new Date()) {
    await db.delete(sessions).where(eq(sessions.token, sid));
    await recordSessionRejection("unknown");
    return null;
  }

  return {
    id: session.user.id,
    email: session.user.email,
    role: session.user.role as UserRole,
    isActive: session.user.isActive,
  };
}

export async function invalidateSession(token: string): Promise<void> {
  const sid = sessionLookupKey(token);
  // An unverifiable token names no row we issued, so there is nothing to delete.
  if (!sid) return;
  await db.delete(sessions).where(eq(sessions.token, sid));
}

type IdentityTransaction = Parameters<Parameters<typeof db.transaction>[0]>[0];

/**
 * Revoke every session for this account except the one making the request
 * (ISS-314), inside the caller's transaction so a credential write and its
 * session cleanup commit together. A failed cleanup cannot leave a changed
 * password with live sessions, and a retry sees the committed state.
 */
export async function revokeOtherSessionsInTransaction(
  tx: IdentityTransaction,
  userId: string,
  currentToken: string | null,
): Promise<number> {
  const keep = currentToken ? sessionLookupKey(currentToken) : null;
  const deleted = await tx
    .delete(sessions)
    .where(
      keep
        ? and(eq(sessions.userId, userId), ne(sessions.token, keep))
        : eq(sessions.userId, userId),
    )
    .returning({ id: sessions.id });
  return deleted.length;
}

/** Password write and other-session revocation in one transaction. */
export async function changePasswordAndRevokeOtherSessions(input: {
  userId: string;
  passwordHash: string;
  currentToken: string | null;
  now?: Date;
}): Promise<void> {
  await db.transaction(async (tx) => {
    await tx
      .update(users)
      .set({ passwordHash: input.passwordHash, updatedAt: input.now ?? new Date() })
      .where(eq(users.id, input.userId));
    await revokeOtherSessionsInTransaction(tx, input.userId, input.currentToken);
  });
}

export const identityService = {
  register: registerUser,
  authenticate: authenticateUser,
  validateSession: validateSessionToken,
  invalidateSession,
};
