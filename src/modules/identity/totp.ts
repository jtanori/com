import { createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * The stored form of a newly enrolled factor. Authenticator apps need RFC 4648
 * base32, while older rows (and `generateTwoFactorSecret`) hold hex. The prefix
 * makes the encoding explicit, so a base32 value can never be mistaken for hex.
 */
export const BASE32_SECRET_PREFIX = "base32:";

const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

/** Legacy hex secret (kept for existing rows and the login regression tests). */
export function generateTwoFactorSecret(): string {
  return randomBytes(20).toString("hex");
}

/** A base32 secret without the storage prefix, ready for an otpauth URI. */
export function generateBase32Secret(bytes = 20): string {
  let bits = 0;
  let value = 0;
  let output = "";
  for (const byte of randomBytes(bytes)) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  return output;
}

function decodeBase32(input: string): Buffer | null {
  const compact = input
    .replace(/=+$/u, "")
    .replace(/[\s-]+/gu, "")
    .toUpperCase();
  if (!compact || !/^[A-Z2-7]+$/u.test(compact)) return null;
  let bits = 0;
  let value = 0;
  const bytes: number[] = [];
  for (const character of compact) {
    const index = BASE32_ALPHABET.indexOf(character);
    if (index < 0) return null;
    value = (value << 5) | index;
    bits += 5;
    if (bits >= 8) {
      bytes.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(bytes);
}

/**
 * Decode a stored secret.
 *
 * `base32:` is unambiguous. A bare even-length hex string keeps legacy rows
 * working; everything else is treated as bare base32 (manual entry). A bare
 * base32 secret made only of A–F is the one ambiguous case, and enrollment
 * always writes the prefix, so it cannot occur for new rows.
 */
export function secretKeyBytes(secret: string): Buffer | null {
  const value = secret.trim();
  if (!value) return null;
  if (value.toLowerCase().startsWith(BASE32_SECRET_PREFIX)) {
    return decodeBase32(value.slice(BASE32_SECRET_PREFIX.length));
  }
  if (/^[0-9a-f]+$/iu.test(value) && value.length % 2 === 0) {
    return Buffer.from(value, "hex");
  }
  return decodeBase32(value);
}

/** The stored value for a new factor: prefixed base32. */
export function storedBase32Secret(secret: string): string {
  return `${BASE32_SECRET_PREFIX}${secret}`;
}

/**
 * The decoded key as hex, which is the format the previous release's login
 * verifier reads. Confirmation stores this so a code-only rollback can still
 * verify factors enrolled by this release.
 */
export function secretHex(secret: string): string {
  return secretKeyBytes(secret)?.toString("hex") ?? "";
}

/** The bare secret an authenticator app expects (strips the storage prefix). */
export function displaySecret(secret: string): string {
  return secret.toLowerCase().startsWith(BASE32_SECRET_PREFIX)
    ? secret.slice(BASE32_SECRET_PREFIX.length)
    : secret;
}

/** Standard otpauth URI; the secret is the only enrollment material. */
export function buildOtpAuthUri(input: {
  issuer: string;
  account: string;
  secret: string;
}): string {
  const label = `${input.issuer}:${input.account}`;
  const params = new URLSearchParams({
    secret: displaySecret(input.secret),
    issuer: input.issuer,
    algorithm: "SHA1",
    digits: "6",
    period: "30",
  });
  return `otpauth://totp/${encodeURIComponent(label)}?${params.toString()}`;
}

function codeForCounter(secret: string, counter: number): string {
  const buffer = Buffer.alloc(8);
  buffer.writeBigInt64BE(BigInt(counter));

  // An unreadable secret yields a code that can never verify; callers do not
  // need a separate error path for a value the database should not contain.
  const key = secretKeyBytes(secret) ?? Buffer.alloc(0);
  const hmac = createHmac("sha1", key);
  hmac.update(buffer);
  const digest = hmac.digest();

  const offset = digest[digest.length - 1]! & 0xf;
  const code =
    ((digest[offset]! & 0x7f) << 24) |
    ((digest[offset + 1]! & 0xff) << 16) |
    ((digest[offset + 2]! & 0xff) << 8) |
    (digest[offset + 3]! & 0xff);

  return (code % 1000000).toString().padStart(6, "0");
}

function currentCounter(timeStepSeconds = 30): number {
  return Math.floor(Date.now() / 1000 / timeStepSeconds);
}

export function generateTOTPCode(secret: string, timeStepSeconds = 30): string {
  return codeForCounter(secret, currentCounter(timeStepSeconds));
}

/** Generates the code for a neighbouring time step (used for drift tests and tooling). */
export function generateTOTPCodeAtStep(
  secret: string,
  offsetSteps: number,
  timeStepSeconds = 30,
): string {
  return codeForCounter(secret, currentCounter(timeStepSeconds) + offsetSteps);
}

function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

/**
 * RFC 6238 verification with one-step clock-drift tolerance in both directions.
 */
export function verifyTOTPCode(secret: string, token: string, windowSteps = 1): boolean {
  if (!secret || !/^\d{6}$/u.test(token)) return false;
  if (secretKeyBytes(secret) === null) return false;

  const counter = currentCounter();
  let valid = false;
  for (let offset = -windowSteps; offset <= windowSteps; offset += 1) {
    if (safeEqual(codeForCounter(secret, counter + offset), token)) valid = true;
  }
  return valid;
}
