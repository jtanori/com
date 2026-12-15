import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { eq, inArray } from "drizzle-orm";
import { storefront } from "@/i18n/paths";
import { db } from "@/infrastructure/db/client";
import { sessions, users } from "@/infrastructure/db/schema";
import { hashPassword, verifyPassword } from "@/modules/identity/password";
import { createSessionToken, sessionLookupKey } from "@/modules/identity/service";
import { generateTOTPCode, secretHex } from "@/modules/identity/totp";

/**
 * ISS-314 / FE-MFA: enrollment is two-step, sensitive changes require fresh
 * proof, and the active factor secret never reaches the account render.
 *
 * The request context (`getCurrentUser` / the presented token) is the only
 * surface doubled, matching the other route-action suites; sessions, scrypt,
 * TOTP, the actions and PostgreSQL are real. `redirect()` is the framework's
 * own, so the asserted target is the one production emits.
 */
const actor = vi.hoisted(
  () => ({ current: null as null | { id: string; email: string; role: string }, token: "" }),
);

vi.mock("@/modules/auth/service", async () => {
  const { sessionLookupKey } = await import("@/modules/identity/service");
  return {
    getCurrentUser: async () => actor.current,
    getCurrentSessionToken: async () => actor.token,
    getCurrentSessionLookupKey: async () =>
      actor.token ? sessionLookupKey(actor.token) : null,
  };
});
vi.mock("next-intl/server", () => ({
  getTranslations: async () => (key: string) => key,
}));
vi.mock("next/cache", async () => (await import("../helpers/settings-cache-mock")).nextCacheMock);
// The account page's sign-out control imports `actions/auth`, which reads
// `next/headers` at module load. Under `isolate: false` that would cache the
// real module before auth-mfa's cookie mock can apply, so double the action.
vi.mock("@/app/actions/auth", () => ({ logoutAction: vi.fn() }));

import AccountPage from "@/app/[locale]/account/page";
import {
  beginMfaSetupAction,
  cancelMfaSetupAction,
  changeCustomerPasswordAction,
  confirmMfaSetupAction,
  disableMfaAction,
} from "@/app/actions/portal";

const prefix = `acct-mfa-${Date.now()}`;
// Composed at run time: a literal credential-shaped string trips the secret scanner.
const accountSecret = `${prefix}-credential`;
const replacementSecret = `${prefix}-replacement`;
let seq = 0;
const createdUserIds: string[] = [];

async function newAccount() {
  seq += 1;
  const [user] = await db
    .insert(users)
    .values({
      email: `${prefix}-${seq}@example.com`,
      passwordHash: await hashPassword(accountSecret),
      role: "customer",
    })
    .returning();
  createdUserIds.push(user!.id);
  actor.current = { id: user!.id, email: user!.email, role: "customer" };
  actor.token = await createSessionToken(user!.id);
  return { id: user!.id, token: actor.token };
}

async function row(userId: string) {
  const [user] = await db
    .select({
      passwordHash: users.passwordHash,
      mfaEnabled: users.mfaEnabled,
      mfaSecret: users.mfaSecret,
      mfaPendingSecret: users.mfaPendingSecret,
      mfaPendingExpiresAt: users.mfaPendingExpiresAt,
    })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return user!;
}

function form(values: Record<string, string>) {
  const data = new FormData();
  for (const [key, value] of Object.entries(values)) data.set(key, value);
  return data;
}

function securityForm(values: Record<string, string>) {
  return form({ locale: "en", ...values });
}

/** Awaits an action and returns the framework redirect target. */
async function captureRedirect(promise: Promise<unknown>): Promise<string> {
  try {
    await promise;
  } catch (error) {
    const digest = (error as { digest?: unknown }).digest;
    if (typeof digest === "string" && digest.startsWith("NEXT_REDIRECT")) {
      return decodeURIComponent(digest.split(";")[2] ?? "");
    }
    throw error;
  }
  throw new Error("expected the action to redirect, but it resolved normally");
}

beforeEach(() => {
  actor.current = null;
  actor.token = "";
});

afterAll(async () => {
  if (createdUserIds.length > 0) {
    await db.delete(users).where(inArray(users.id, createdUserIds));
  }
});

describe("ISS-314 account MFA and re-authentication", () => {
  it("keeps login and security redirects on the storefront for an invalid form locale", async () => {
    const prefix = storefront.localePrefix === "never" ? "" : `/${storefront.defaultLocale}`;
    const invalid = { locale: "not/a/locale" };
    for (const action of [
      changeCustomerPasswordAction,
      beginMfaSetupAction,
      confirmMfaSetupAction,
      cancelMfaSetupAction,
      disableMfaAction,
    ]) {
      expect(await captureRedirect(action(form(invalid)))).toBe(`${prefix}/login`);
    }

    await newAccount();
    expect(await captureRedirect(changeCustomerPasswordAction(form(invalid)))).toBe(
      `${prefix}/account?tab=security&securityError=password`,
    );
  });

  it("never renders the active factor secret", async () => {
    const { id } = await newAccount();
    const sentinel = "ESTABLISHED-FACTOR-SENTINEL-4f1d";
    await db
      .update(users)
      .set({ mfaEnabled: true, mfaSecret: sentinel })
      .where(eq(users.id, id));

    const html = renderToStaticMarkup(
      (await AccountPage({
        params: Promise.resolve({ locale: "en" }),
        searchParams: Promise.resolve({ tab: "security" }),
      })) as never,
    );

    expect(html).toContain('data-testid="account-security"');
    expect(html).not.toContain(sentinel);
    expect(html).toContain("mfaTitle");
  });

  it("requires the current password before changing it", async () => {
    const { id } = await newAccount();
    const before = (await row(id)).passwordHash;

    expect(
      await captureRedirect(
        changeCustomerPasswordAction(
          securityForm({
            currentPassword: "wrong-password",
            newPassword: replacementSecret,
          }),
        ),
      ),
    ).toContain("securityError=reauth");

    expect((await row(id)).passwordHash).toBe(before);
  });

  it("changes the password with proof and signs out other sessions", async () => {
    const { id, token } = await newAccount();
    const secondToken = await createSessionToken(id);
    expect(secondToken).not.toBe(token);

    expect(
      await captureRedirect(
        changeCustomerPasswordAction(
          securityForm({
            currentPassword: accountSecret,
            newPassword: replacementSecret,
          }),
        ),
      ),
    ).toContain("securityNotice=password");

    expect(await verifyPassword(replacementSecret, (await row(id)).passwordHash!)).toBe(true);

    const remaining = await db
      .select({ token: sessions.token })
      .from(sessions)
      .where(eq(sessions.userId, id));
    expect(remaining.map((entry) => entry.token)).toEqual([sessionLookupKey(token)]);
  });

  it("enrolls in two steps and does not enable on the first step", async () => {
    const { id } = await newAccount();

    expect(
      await captureRedirect(
        beginMfaSetupAction(securityForm({ currentPassword: "wrong-password" })),
      ),
    ).toContain("securityError=reauth");
    expect((await row(id)).mfaPendingSecret).toBeNull();

    expect(
      await captureRedirect(beginMfaSetupAction(securityForm({ currentPassword: accountSecret }))),
    ).toContain("mfaSetup=1");

    const pending = await row(id);
    expect(pending.mfaEnabled).toBe(false);
    expect(pending.mfaPendingSecret).toMatch(/^base32:/u);
    expect(pending.mfaPendingExpiresAt).toBeInstanceOf(Date);

    // The initiating session must be able to read the setup material: the page
    // projection has to include the session binding it filters on.
    const setupHtml = renderToStaticMarkup(
      (await AccountPage({
        params: Promise.resolve({ locale: "en" }),
        searchParams: Promise.resolve({ tab: "security" }),
      })) as never,
    );
    expect(setupHtml).toContain("account-mfa-setup");
    expect(setupHtml).toContain(pending.mfaPendingSecret!.replace(/^base32:/u, ""));

    expect(
      await captureRedirect(confirmMfaSetupAction(form({ locale: "en", totpCode: "000000" }))),
    ).toContain("securityError=code");
    expect((await row(id)).mfaEnabled).toBe(false);

    expect(
      await captureRedirect(
        confirmMfaSetupAction(
          form({ locale: "en", totpCode: generateTOTPCode(pending.mfaPendingSecret!) }),
        ),
      ),
    ).toContain("securityNotice=mfa_enabled");

    const enabled = await row(id);
    expect(enabled.mfaEnabled).toBe(true);
    // Stored as hex so the previous release's login verifier can read it after
    // a rollback; the bytes are the same key the authenticator enrolled.
    expect(enabled.mfaSecret).toBe(secretHex(pending.mfaPendingSecret!));
    expect(enabled.mfaSecret).toMatch(/^[0-9a-f]+$/u);
    expect(enabled.mfaPendingSecret).toBeNull();

    // Replaying the confirmation cannot re-enable or rotate anything.
    expect(
      await captureRedirect(
        confirmMfaSetupAction(
          form({ locale: "en", totpCode: generateTOTPCode(pending.mfaPendingSecret!) }),
        ),
      ),
    ).toContain("securityError=expired");
    expect((await row(id)).mfaSecret).toBe(secretHex(pending.mfaPendingSecret!));
  });

  it("binds a pending setup to the session that proved the password", async () => {
    const { id, token } = await newAccount();
    expect(
      await captureRedirect(beginMfaSetupAction(securityForm({ currentPassword: accountSecret }))),
    ).toContain("mfaSetup=1");

    const pending = await row(id);
    const bareSecret = pending.mfaPendingSecret!.replace(/^base32:/u, "");

    // Another valid session for the same account cannot see or complete it.
    actor.token = await createSessionToken(id);
    const html = renderToStaticMarkup(
      (await AccountPage({
        params: Promise.resolve({ locale: "en" }),
        searchParams: Promise.resolve({ tab: "security" }),
      })) as never,
    );
    expect(html).not.toContain(bareSecret);
    expect(html).not.toContain("account-mfa-setup");

    expect(
      await captureRedirect(
        confirmMfaSetupAction(
          form({ locale: "en", totpCode: generateTOTPCode(pending.mfaPendingSecret!) }),
        ),
      ),
    ).toContain("securityError=session");
    expect((await row(id)).mfaEnabled).toBe(false);

    // The session that supplied the password can still complete it.
    actor.token = token;
    expect(
      await captureRedirect(
        confirmMfaSetupAction(
          form({ locale: "en", totpCode: generateTOTPCode(pending.mfaPendingSecret!) }),
        ),
      ),
    ).toContain("securityNotice=mfa_enabled");
  });

  it("requires password and factor to disable, and clears both", async () => {
    const { id } = await newAccount();
    const secret = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    await db.update(users).set({ mfaEnabled: true, mfaSecret: secret }).where(eq(users.id, id));

    expect(
      await captureRedirect(
        disableMfaAction(securityForm({ currentPassword: accountSecret, totpCode: "000000" })),
      ),
    ).toContain("securityError=reauth");
    expect((await row(id)).mfaEnabled).toBe(true);

    expect(
      await captureRedirect(
        disableMfaAction(
          securityForm({ currentPassword: accountSecret, totpCode: generateTOTPCode(secret) }),
        ),
      ),
    ).toContain("securityNotice=mfa_disabled");

    const disabled = await row(id);
    expect(disabled.mfaEnabled).toBe(false);
    expect(disabled.mfaSecret).toBeNull();
  });

  it("replaces an active factor only after proving the old one", async () => {
    const { id } = await newAccount();
    const secret = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    await db.update(users).set({ mfaEnabled: true, mfaSecret: secret }).where(eq(users.id, id));

    expect(
      await captureRedirect(
        beginMfaSetupAction(securityForm({ currentPassword: accountSecret, totpCode: "000000" })),
      ),
    ).toContain("securityError=reauth");
    expect((await row(id)).mfaPendingSecret).toBeNull();

    expect(
      await captureRedirect(
        beginMfaSetupAction(
          securityForm({ currentPassword: accountSecret, totpCode: generateTOTPCode(secret) }),
        ),
      ),
    ).toContain("mfaSetup=1");

    const pending = await row(id);
    expect(pending.mfaEnabled).toBe(true);
    expect(pending.mfaSecret).toBe(secret);
    expect(pending.mfaPendingSecret).toMatch(/^base32:/u);

    expect(
      await captureRedirect(
        confirmMfaSetupAction(
          form({ locale: "en", totpCode: generateTOTPCode(pending.mfaPendingSecret!) }),
        ),
      ),
    ).toContain("securityNotice=mfa_enabled");
    expect((await row(id)).mfaSecret).toBe(secretHex(pending.mfaPendingSecret!));
  });

  it("cancels only the enrollment the form was rendered for", async () => {
    const { id } = await newAccount();
    expect(
      await captureRedirect(beginMfaSetupAction(securityForm({ currentPassword: accountSecret }))),
    ).toContain("mfaSetup=1");
    const pending = await row(id);
    const submitted = pending.mfaPendingSecret!.replace(/^base32:/u, "");

    // A stale or forged enrollment value cannot clear the current one.
    expect(
      await captureRedirect(
        cancelMfaSetupAction(form({ locale: "en", pendingSecret: "NOT-THE-CURRENT-SETUP" })),
      ),
    ).toContain("securityError=expired");
    expect((await row(id)).mfaPendingSecret).toBe(pending.mfaPendingSecret);

    expect(
      await captureRedirect(cancelMfaSetupAction(form({ locale: "en", pendingSecret: submitted }))),
    ).toContain("securityNotice=mfa_cancelled");

    const cancelled = await row(id);
    expect(cancelled.mfaPendingSecret).toBeNull();
    expect(cancelled.mfaEnabled).toBe(false);
  });

  it("invalidates a pending setup when the factor changes or the account is deactivated", async () => {
    const { id } = await newAccount();
    expect(
      await captureRedirect(beginMfaSetupAction(securityForm({ currentPassword: accountSecret }))),
    ).toContain("mfaSetup=1");
    const pending = await row(id);

    // A rollback to the previous release can change the factor without knowing
    // the pending columns; the stale pending key must not supersede it.
    const newerFactor = "a".repeat(64);
    await db
      .update(users)
      .set({ mfaEnabled: true, mfaSecret: newerFactor })
      .where(eq(users.id, id));

    expect(
      await captureRedirect(
        confirmMfaSetupAction(
          form({ locale: "en", totpCode: generateTOTPCode(pending.mfaPendingSecret!) }),
        ),
      ),
    ).toContain("securityError=expired");
    const unchanged = await row(id);
    expect(unchanged.mfaSecret).toBe(newerFactor);
    expect(unchanged.mfaEnabled).toBe(true);

    // A setup that raced account deactivation also cannot be confirmed.
    const second = await newAccount();
    expect(
      await captureRedirect(beginMfaSetupAction(securityForm({ currentPassword: accountSecret }))),
    ).toContain("mfaSetup=1");
    const secondPending = await row(second.id);
    await db.update(users).set({ isActive: false }).where(eq(users.id, second.id));
    expect(
      await captureRedirect(
        confirmMfaSetupAction(
          form({ locale: "en", totpCode: generateTOTPCode(secondPending.mfaPendingSecret!) }),
        ),
      ),
    ).toContain("securityError=expired");
    expect((await row(second.id)).mfaEnabled).toBe(false);
  });
});
