import { describe, it, expect } from "vitest";
import {
  BASE32_SECRET_PREFIX,
  buildOtpAuthUri,
  displaySecret,
  generateBase32Secret,
  generateTOTPCode,
  generateTOTPCodeAtStep,
  generateTwoFactorSecret,
  secretKeyBytes,
  storedBase32Secret,
  verifyTOTPCode,
} from "@/modules/identity/totp";

describe("Unit: TOTP MFA utilities", () => {
  it("generates a secret and verifies its current code", () => {
    const secret = generateTwoFactorSecret();
    const code = generateTOTPCode(secret);
    expect(code).toMatch(/^\d{6}$/);
    expect(verifyTOTPCode(secret, code)).toBe(true);
  });

  it("tolerates one time-step of clock drift in both directions", () => {
    const secret = generateTwoFactorSecret();
    expect(verifyTOTPCode(secret, generateTOTPCodeAtStep(secret, -1))).toBe(true);
    expect(verifyTOTPCode(secret, generateTOTPCodeAtStep(secret, 0))).toBe(true);
    expect(verifyTOTPCode(secret, generateTOTPCodeAtStep(secret, 1))).toBe(true);
  });

  it("rejects codes two or more steps away", () => {
    const secret = generateTwoFactorSecret();
    expect(verifyTOTPCode(secret, generateTOTPCodeAtStep(secret, -2))).toBe(false);
    expect(verifyTOTPCode(secret, generateTOTPCodeAtStep(secret, 2))).toBe(false);
  });

  it("rejects codes from another secret and malformed input", () => {
    const secret = generateTwoFactorSecret();
    expect(verifyTOTPCode(secret, generateTOTPCode(generateTwoFactorSecret()))).toBe(false);
    expect(verifyTOTPCode(secret, "12345")).toBe(false);
    expect(verifyTOTPCode(secret, "abcdef")).toBe(false);
  });

  it("enrolls an authenticator-compatible base32 secret", () => {
    const bare = generateBase32Secret();
    expect(bare).toMatch(/^[A-Z2-7]{32}$/u);
    const stored = storedBase32Secret(bare);
    expect(stored.startsWith(BASE32_SECRET_PREFIX)).toBe(true);
    expect(verifyTOTPCode(stored, generateTOTPCode(stored))).toBe(true);
    expect(displaySecret(stored)).toBe(bare);
    // The same key encoded as hex must verify the same code. Generate once so a
    // 30-second boundary between calls cannot produce two different counters.
    const bytes = secretKeyBytes(stored);
    expect(bytes).not.toBeNull();
    const hex = bytes!.toString("hex");
    const code = generateTOTPCode(stored);
    expect(verifyTOTPCode(hex, code)).toBe(true);
  });

  it("still verifies a legacy unprefixed hex secret", () => {
    const secret = generateTwoFactorSecret();
    expect(verifyTOTPCode(secret, generateTOTPCode(secret))).toBe(true);
  });

  it("builds an otpauth URI from the bare secret", () => {
    const bare = generateBase32Secret();
    const uri = buildOtpAuthUri({
      issuer: "Commerce Starter",
      account: "buyer@example.com",
      secret: storedBase32Secret(bare),
    });
    expect(uri).toMatch(/^otpauth:\/\/totp\//u);
    expect(uri).toContain(`secret=${bare}`);
    expect(uri).toContain("issuer=Commerce+Starter");
    expect(uri).toContain("digits=6");
    expect(uri).not.toContain(BASE32_SECRET_PREFIX);
  });

  it("rejects an unreadable secret instead of verifying against an empty key", () => {
    expect(verifyTOTPCode("not a secret!", "123456")).toBe(false);
    expect(verifyTOTPCode(BASE32_SECRET_PREFIX, "123456")).toBe(false);
  });
});
