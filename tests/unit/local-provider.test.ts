import { describe, expect, it } from "vitest";
import {
  isLocalProviderUrl,
  LOCAL_PROVIDER_HOSTS,
  normalizeProviderHost,
  resolveProviderCredentialState,
} from "../../src/modules/ai-deliverables/local-endpoint";

/**
 * ISS-229 — the single local-provider decision.
 *
 * These tests are a truth table on purpose. The defect being closed was two
 * checks that each looked reasonable and disagreed: a regex over the raw URL
 * (which failed *open* — `localhost.evil.example.com` counted as local) and a
 * parsed-hostname comparison (which failed *closed* — `[::1]` never matched).
 * Asserting hosts one by one makes any future widening of the allowlist a
 * visible, reviewed change instead of a side effect.
 */

describe("normalizeProviderHost", () => {
  it("strips IPv6 brackets, one trailing dot, and case", () => {
    expect(normalizeProviderHost("[::1]")).toBe("::1");
    expect(normalizeProviderHost("LOCALHOST.")).toBe("localhost");
    expect(normalizeProviderHost("  Host.Docker.Internal  ")).toBe("host.docker.internal");
  });

  it("is idempotent", () => {
    for (const host of ["[::1]", "localhost.", "host.docker.internal"]) {
      const once = normalizeProviderHost(host);
      expect(normalizeProviderHost(once)).toBe(once);
    }
  });

  it("does not strip brackets or dots from the middle of a host", () => {
    expect(normalizeProviderHost("a[b].c")).toBe("a[b].c");
    expect(normalizeProviderHost("local.host")).toBe("local.host");
  });
});

describe("isLocalProviderUrl — local hosts", () => {
  it.each([
    ["http://localhost:11434/v1", "plain localhost with a port"],
    ["http://localhost", "localhost without a port"],
    ["http://LOCALHOST:11434/v1", "uppercase host"],
    ["HTTP://localhost:11434/v1", "uppercase scheme"],
    ["http://localhost.:11434/v1", "trailing dot"],
    ["  http://localhost:11434/v1  ", "surrounding whitespace"],
    ["http://user:pass@localhost:11434/v1", "credentials in userinfo"],
    ["http://127.0.0.1:11434/v1", "IPv4 loopback"],
    ["http://127.0.0.1.:11434/v1", "IPv4 loopback with a trailing dot"],
    ["http://[::1]:11434/v1", "bracketed IPv6 loopback — the old adapter bug"],
    ["http://[0:0:0:0:0:0:0:1]:11434/v1", "expanded IPv6 loopback"],
    ["https://localhost/v1", "https is callable too"],
    ["http://host.docker.internal:11434/v1", "Docker Desktop host — the old policy bug"],
    ["http://HOST.docker.internal:11434/v1", "Docker host, mixed case"],
  ])("treats %s as local (%s)", (url) => {
    expect(isLocalProviderUrl(url)).toBe(true);
  });
});

describe("isLocalProviderUrl — remote, including the old false positives", () => {
  it.each([
    ["https://api.openai.com/v1", "the default base URL"],
    ["http://notlocalhost.example.com/v1", "localhost as a suffix"],
    [
      "https://localhost.evil.example.com/v1",
      "localhost as a prefix — the regex enabled the module here",
    ],
    [
      "http://localhost@evil.example.com/v1",
      "localhost in userinfo — the regex enabled the module here",
    ],
    ["https://api.example.com/localhost/v1", "localhost in the path"],
    ["http://evil.example.com/?next=http://localhost:11434", "localhost in the query"],
    ["http://127.0.0.2:11434/v1", "loopback but outside the allowlist"],
    ["http://0.0.0.0:11434/v1", "bind address, not a client target"],
    ["http://[::]:11434/v1", "unspecified address"],
    ["http://[::ffff:127.0.0.1]/v1", "IPv4-mapped loopback — fails closed, deliberately"],
    [
      "http://gateway.docker.internal:11434/v1",
      "same class as host.docker.internal, not allowlisted",
    ],
    ["http://host.containers.internal:11434/v1", "Podman equivalent, not allowlisted"],
    ["http://10.0.0.5:8000/v1", "private network, still remote"],
    ["ftp://localhost/v1", "not a scheme fetch can call"],
    ["file:///v1", "no host at all"],
    ["", "empty"],
    ["   ", "whitespace only"],
    ["localhost:11434/v1", "no scheme — unparseable"],
    ["not a url at all", "garbage"],
  ])("treats %s as remote (%s)", (url) => {
    expect(isLocalProviderUrl(url)).toBe(false);
  });
});

describe("isLocalProviderUrl — canonicalisation surprises", () => {
  /**
   * WHATWG `URL` rewrites these to 127.0.0.1 before we ever see them. That is the
   * *right* answer (they are the same interface) and it is why the helper must
   * parse rather than regex-match: the old policy called them remote while the old
   * adapter called them local.
   */
  it.each([
    ["http://2130706433:11434/v1", "decimal IPv4"],
    ["http://0x7f000001/v1", "hexadecimal IPv4"],
    ["http://0x7f.1/v1", "mixed radix IPv4"],
    ["http://127.1/v1", "short IPv4"],
  ])("treats %s as loopback once URL canonicalises it (%s)", (url) => {
    expect(isLocalProviderUrl(url)).toBe(true);
  });
});

describe("LOCAL_PROVIDER_HOSTS", () => {
  it("is the documented list and nothing more", () => {
    expect([...LOCAL_PROVIDER_HOSTS]).toEqual([
      "localhost",
      "127.0.0.1",
      "::1",
      "host.docker.internal",
    ]);
  });

  it("contains no bracket or case variants, so a widening is a visible diff", () => {
    for (const host of LOCAL_PROVIDER_HOSTS) {
      expect(host).toBe(host.toLowerCase());
      expect(host.startsWith("[")).toBe(false);
      expect(host.endsWith(".")).toBe(false);
    }
  });
});

describe("resolveProviderCredentialState", () => {
  const local = "http://host.docker.internal:11434/v1";
  const remote = "https://api.openai.com/v1";

  it("allows every local host without a key, and requires none", () => {
    for (const url of [
      "http://localhost:11434/v1",
      "http://127.0.0.1:11434/v1",
      "http://host.docker.internal:11434/v1",
      "http://[::1]:11434/v1",
    ]) {
      expect(resolveProviderCredentialState({ baseUrl: url, apiKey: null })).toEqual({
        isLocal: true,
        requiresApiKey: false,
        isConfigured: true,
      });
    }
  });

  it("refuses a remote provider without a key", () => {
    expect(resolveProviderCredentialState({ baseUrl: remote, apiKey: null })).toEqual({
      isLocal: false,
      requiresApiKey: true,
      isConfigured: false,
    });
  });

  it("configures a remote provider with a key", () => {
    expect(resolveProviderCredentialState({ baseUrl: remote, apiKey: "sk-test" })).toEqual({
      isLocal: false,
      requiresApiKey: true,
      isConfigured: true,
    });
  });

  it("treats a blank or whitespace key as absent", () => {
    for (const apiKey of ["", "   ", "\t\n"]) {
      expect(resolveProviderCredentialState({ baseUrl: remote, apiKey }).isConfigured).toBe(false);
      expect(resolveProviderCredentialState({ baseUrl: local, apiKey }).isConfigured).toBe(true);
    }
    expect(
      resolveProviderCredentialState({ baseUrl: remote, apiKey: undefined }).isConfigured,
    ).toBe(false);
  });

  it("never reports requiresApiKey and isConfigured in conflict without a key", () => {
    for (const url of [local, remote, "", "https://localhost.evil.example.com/v1"]) {
      const state = resolveProviderCredentialState({ baseUrl: url, apiKey: null });
      expect(state.requiresApiKey).toBe(!state.isLocal);
      expect(state.isConfigured).toBe(state.isLocal);
    }
  });

  /**
   * CodeRabbit #239: `authScheme: "none"` suppresses the Authorization header, so a key
   * that is configured but never sent is not a credential. Before this, policy and
   * readiness said "configured" while every request went out unauthenticated and came
   * back as template output.
   */
  describe("an auth scheme that sends no key", () => {
    it("refuses a remote provider whose key would never be transmitted", () => {
      const state = resolveProviderCredentialState({
        baseUrl: "https://api.openai.com/v1",
        apiKey: "sk-configured-but-unused",
        authSchemeSuppressed: true,
      });
      expect(state.requiresApiKey).toBe(true);
      expect(state.isConfigured).toBe(false);
    });

    it("still accepts a local provider with no credential", () => {
      const state = resolveProviderCredentialState({
        baseUrl: "http://localhost:11434/v1",
        apiKey: null,
        authSchemeSuppressed: true,
      });
      expect(state.isConfigured).toBe(true);
    });

    it("refuses a local provider that names a credential it will not send", () => {
      // A naming-it-but-not-sending-it key is a configuration mistake, not a mode.
      const state = resolveProviderCredentialState({
        baseUrl: "http://localhost:11434/v1",
        apiKey: "proxy-key",
        authSchemeSuppressed: true,
      });
      expect(state.isConfigured).toBe(false);
    });

    it("is unchanged for bearer and api-key schemes", () => {
      for (const suppressed of [false, undefined]) {
        const state = resolveProviderCredentialState({
          baseUrl: "https://api.openai.com/v1",
          apiKey: "sk-1",
          authSchemeSuppressed: suppressed,
        });
        expect(state.isConfigured).toBe(true);
      }
    });
  });
});
