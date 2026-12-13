import { afterEach, describe, expect, it, vi } from "vitest";
import {
  LOCAL_CAPTURE_SENDER,
  formatSender,
  isCaptureOnlyDomain,
  parseMailbox,
  resolveSenderIdentity,
  sanitizeDisplayName,
  sanitizeReplyTo,
  validateSender,
} from "@/modules/email/sender";

/**
 * API-MAIL / GH-311 AC-01/AC-02: the sender/transport matrix.
 *
 * The defect: an absent setting, a stored local value and a failed settings
 * read all resolved to `orders@commerce.local`, and the delivering transport
 * would send it to Resend. The matrix below is the acceptance criterion written
 * out as data — one row per case the issue names (configured, blank,
 * development-only, malformed, settings-read failure) crossed with the three
 * transports that can be selected.
 */

type Expected = { from: string } | { problem: string };

interface Row {
  name: string;
  transport: "resend" | "smtp" | "mailpit";
  value?: string | null;
  source?: "stored" | "env" | "fallback" | "explicit";
  readFailed?: boolean;
  expected: Expected;
}

const MATRIX: Row[] = [
  // --- Resend: must fail closed on anything that cannot deliver ------------
  {
    name: "resend: a configured, deliverable sender is used verbatim",
    transport: "resend",
    value: "Store <orders@store.example.com>",
    source: "stored",
    expected: { from: "Store <orders@store.example.com>" },
  },
  {
    name: "resend: a bare configured address is accepted",
    transport: "resend",
    value: "orders@store.example.com",
    source: "env",
    expected: { from: "orders@store.example.com" },
  },
  {
    name: "resend: the registry fallback (orders@commerce.local) is refused",
    transport: "resend",
    value: LOCAL_CAPTURE_SENDER,
    source: "fallback",
    expected: { problem: "local_domain" },
  },
  {
    name: "resend: a stored local value outranking a good env var is refused",
    transport: "resend",
    value: "orders@commerce.local",
    source: "stored",
    expected: { problem: "local_domain" },
  },
  {
    name: "resend: a blank value is refused",
    transport: "resend",
    value: "   ",
    source: "stored",
    expected: { problem: "missing" },
  },
  {
    name: "resend: an absent value is refused",
    transport: "resend",
    value: undefined,
    source: "fallback",
    expected: { problem: "missing" },
  },
  {
    name: "resend: a malformed value is refused",
    transport: "resend",
    value: "not-an-email",
    source: "stored",
    expected: { problem: "malformed" },
  },
  {
    name: "resend: an address with a space is refused",
    transport: "resend",
    value: "a b c",
    source: "stored",
    expected: { problem: "malformed" },
  },
  {
    name: "resend: a CRLF header injection is refused",
    transport: "resend",
    value: "x\r\nBcc: victim@evil.test",
    source: "stored",
    expected: { problem: "unsafe_characters" },
  },
  {
    name: "resend: a settings read failure is a controlled failure",
    transport: "resend",
    value: undefined,
    source: "fallback",
    readFailed: true,
    expected: { problem: "settings_unavailable" },
  },
  {
    // A read failure with a caller-supplied value is not a failure: explicit
    // wins (AC-02), and the value is still validated.
    name: "resend: a read failure does not block an explicit sender",
    transport: "resend",
    value: "Store <orders@store.example.com>",
    source: "explicit",
    readFailed: true,
    expected: { from: "Store <orders@store.example.com>" },
  },

  // --- Mailpit: capture, so the local default stays usable ---------------
  {
    name: "mailpit: a configured sender is kept",
    transport: "mailpit",
    value: "Store <orders@store.example.com>",
    source: "stored",
    expected: { from: "Store <orders@store.example.com>" },
  },
  {
    name: "mailpit: the local fallback is usable",
    transport: "mailpit",
    value: LOCAL_CAPTURE_SENDER,
    source: "fallback",
    expected: { from: LOCAL_CAPTURE_SENDER },
  },
  {
    name: "mailpit: an absent value uses the local capture sender",
    transport: "mailpit",
    value: undefined,
    source: "fallback",
    expected: { from: LOCAL_CAPTURE_SENDER },
  },
  {
    name: "mailpit: a malformed value does not block a capture send",
    transport: "mailpit",
    value: "not-an-email",
    source: "stored",
    expected: { from: LOCAL_CAPTURE_SENDER },
  },
  {
    name: "mailpit: a settings read failure does not block a capture send",
    transport: "mailpit",
    value: undefined,
    source: "fallback",
    readFailed: true,
    expected: { from: LOCAL_CAPTURE_SENDER },
  },

  // --- smtp: selected but unimplemented; the policy must still not pretend
  {
    name: "smtp: a local sender is refused like a delivering transport",
    transport: "smtp",
    value: LOCAL_CAPTURE_SENDER,
    source: "fallback",
    expected: { problem: "local_domain" },
  },
];

describe("API-MAIL: sender/transport matrix (GH-311 AC-01)", () => {
  for (const row of MATRIX) {
    it(row.name, () => {
      const result = resolveSenderIdentity({
        transport: row.transport,
        value: row.value,
        source: row.source ?? "fallback",
        readFailed: row.readFailed,
      });
      if ("from" in row.expected) {
        expect(result).toEqual({ from: row.expected.from });
      } else {
        expect(result.from).toBeUndefined();
        expect(result.problem).toBe(row.expected.problem);
        // The explanation must never contain the offending address: it reaches
        // Next's error log (GH-311 security note).
        expect(result.detail).toBeTruthy();
        expect(result.detail).not.toContain("@commerce.local");
      }
    });
  }

  it("covers every transport the ADR allows", () => {
    expect(new Set(MATRIX.map((row) => row.transport))).toEqual(
      new Set(["resend", "smtp", "mailpit"]),
    );
  });
});

describe("API-MAIL: mailbox validation (GH-311 AC-01)", () => {
  it("accepts the formatted header the admin field stores", () => {
    expect(validateSender('"Store" <inbox@shop.test>')).toMatchObject({
      ok: true,
      mailbox: { email: "inbox@shop.test", name: "Store" },
    });
    expect(validateSender("inbox@shop.test")).toMatchObject({
      ok: true,
      mailbox: { email: "inbox@shop.test" },
    });
  });

  it("rejects anything that is not one mailbox", () => {
    for (const value of ["", "  ", "not-an-email", "a b c", "two <a@b.test>, c@d.test"]) {
      expect(validateSender(value), value).toMatchObject({ ok: false });
    }
  });

  it("rejects header-breaking characters and a second address in the display name", () => {
    expect(validateSender("Store <a@b.test>\r\nBcc: evil@c.test")).toMatchObject({
      ok: false,
      problem: "unsafe_characters",
    });
    expect(validateSender("A <a@b.test> <evil@c.test>")).toMatchObject({ ok: false });
  });

  it("matches the settings schema, so a saved sender is a sendable sender", async () => {
    const { mailboxAddress } = await import("@/modules/settings/registry");
    const values = [
      "orders@commerce.local",
      "Store <orders@store.example.com>",
      "not-an-email",
      "a b c",
      "x\r\nBcc: evil@example.test",
      "A <a@b.test> <evil@c.test>",
    ];
    for (const value of values) {
      expect(mailboxAddress.safeParse(value).success, value).toBe(validateSender(value).ok);
    }
  });

  it("treats reserved and dotless domains as capture-only", () => {
    for (const email of [
      "orders@commerce.local",
      "orders@shop.test",
      "orders@host.invalid",
      "orders@localhost",
      "orders@shop",
    ]) {
      expect(isCaptureOnlyDomain(email), email).toBe(true);
    }
    // `example.com` is RFC 2606 documentation space, not a reserved TLD; the
    // rule is TLD-based so it stays predictable and does not refuse a domain a
    // provider will accept. Delivery from it is still an operator's problem.
    for (const email of ["orders@store.example.com", "a@mail.example.org", "orders@example.com"]) {
      expect(isCaptureOnlyDomain(email), email).toBe(false);
    }
  });
});

describe("API-MAIL: staff reply / Reply-To escaping (GH-311 AC-03)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("keeps one mailbox and strips CRLF", () => {
    expect(sanitizeReplyTo("store@shop.test")).toBe("store@shop.test");
    expect(sanitizeReplyTo("Visitor <visitor@buyer.test>")).toBe("visitor@buyer.test");
    expect(sanitizeReplyTo("a@b.test\r\nBcc: evil@c.test")).toBe("a@b.test");
    expect(sanitizeReplyTo("not-an-email")).toBeUndefined();
    expect(sanitizeReplyTo(undefined)).toBeUndefined();
  });

  it("parses a display name without inventing one", () => {
    expect(parseMailbox("inbox@shop.test")).toEqual({ email: "inbox@shop.test" });
    expect(parseMailbox('"Store" <inbox@shop.test>')).toEqual({
      email: "inbox@shop.test",
      name: "Store",
    });
  });
});

describe("API-MAIL: store sender display names (GH-311)", () => {
  // The regression: `"${brandConfig.name}" <addr>` with a name containing angle
  // brackets produced a two-address header, which the policy refused as
  // malformed — so renaming a fork silently stopped every contact notification.
  const BRAND_NAMES = [
    "Commerce Starter",
    "A <B> Store",
    'Quotes "R" Us',
    'Both <b> & "q"',
    "<script>alert(1)</script>",
    "  spaced   out  ",
    "",
    "   ",
  ];

  it("always produces a header the sender policy accepts", () => {
    for (const name of BRAND_NAMES) {
      const header = formatSender(name, "support@shop.com");
      expect(validateSender(header).ok, `${name} -> ${header}`).toBe(true);
      // The address is never altered by the name sanitising.
      expect(parseMailbox(header).email).toBe("support@shop.com");
    }
  });

  it("strips only the characters that would split the mailbox", () => {
    expect(formatSender("A <B> Store", "support@shop.com")).toBe("A B Store <support@shop.com>");
    expect(formatSender('Quotes "R" Us', "support@shop.com")).toBe(
      "Quotes R Us <support@shop.com>",
    );
    expect(formatSender("Commerce Starter", "support@shop.com")).toBe(
      "Commerce Starter <support@shop.com>",
    );
  });

  it("falls back to Store when nothing survives", () => {
    expect(sanitizeDisplayName("")).toBe("Store");
    expect(sanitizeDisplayName(null)).toBe("Store");
    expect(sanitizeDisplayName("<>")).toBe("Store");
    expect(formatSender("", "support@shop.com")).toBe("Store <support@shop.com>");
  });

  it("is accepted end-to-end by the Resend sender policy", () => {
    const header = formatSender("A <B> Store", "support@shop.com");
    expect(
      resolveSenderIdentity({ transport: "resend", value: header, source: "explicit" }),
    ).toEqual({ from: header });
  });
});
