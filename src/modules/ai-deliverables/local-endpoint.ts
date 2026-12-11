/**
 * ISS-229: the single definition of "a local LLM provider".
 *
 * Before this module the answer existed three times and disagreed with itself:
 *
 *  - `modules/settings/policy.ts` tested the raw base URL with
 *    `/localhost|127\.0\.0\.1|::1/`, so it accepted `https://localhost.evil.example.com`
 *    and `http://localhost@evil.example.com`, and rejected `host.docker.internal`;
 *  - `modules/ai-deliverables/llm-config.ts` parsed the URL but compared
 *    `url.hostname` against a literal list, so `[::1]` never matched (the parsed
 *    hostname keeps its brackets) while `host.docker.internal` did;
 *  - `adapters/openai.ts` recomputed `isConfigured` from the *pre-override* base
 *    URL, so an override could produce a keyless call at a remote provider.
 *
 * The regex failed open and the parse failed closed, which is the dangerous
 * direction: the policy enabled the module without a credential, and the adapter
 * then called a public host with no `Authorization` header.
 *
 * There is now one answer, and it is derived only from the parsed hostname. A
 * provider *label* (`LLM_PROVIDER=ollama`) never grants a keyless call: only the
 * host does, because the label is free text an operator can mistype onto a remote
 * URL.
 *
 * Deliberately pure — no `server-only`, no `process.env`. Callers pass values in,
 * so the truth table below is unit-testable without infrastructure, and the
 * release audit (`scripts/check-env-contract.ts`) can import it outside Next.
 */

/**
 * Hosts allowed to run without a credential. Exact matches after normalisation,
 * never substrings: `localhost.evil.example.com` and `notlocalhost.example.com`
 * are remote. See `docs/guides/LLM-PROVIDERS.md` for the wording operators see.
 *
 * Deliberately NOT on the list, with reasons:
 *  - `127.0.0.0/8` (e.g. `127.0.0.2`): loopback, but widening this allowlist is a
 *    behaviour change of its own and buys nothing for a `fix`;
 *  - `0.0.0.0`: a bind address, not a client target;
 *  - `gateway.docker.internal`, `host.containers.internal`: same class as
 *    `host.docker.internal`, not requested by the issue; each needs an argument;
 *  - IPv4-mapped IPv6 (`[::ffff:127.0.0.1]`, which `URL` renders `[::ffff:7f00:1]`):
 *    genuinely loopback, but accepting it needs a decoder nobody needs yet, and
 *    failing closed here only means "set a key on a loopback endpoint".
 */
export const LOCAL_PROVIDER_HOSTS = [
  "localhost",
  "127.0.0.1",
  "::1",
  "host.docker.internal",
] as const;

/** The scheme must be one `fetch` can actually call. */
const CALLABLE_PROTOCOLS = new Set(["http:", "https:"]);

/**
 * Reduce a `URL.hostname` to something comparable: lower-cased, brackets removed
 * (`[::1]` → `::1`), and one trailing dot removed (`localhost.` → `localhost`).
 * Idempotent, so callers may normalise twice without changing the answer.
 */
export function normalizeProviderHost(hostname: string): string {
  return hostname.trim().toLowerCase().replace(/^\[/, "").replace(/\]$/, "").replace(/\.$/, "");
}

/**
 * True only when `baseUrl` parses, uses http/https, and its **hostname** — not its
 * path, userinfo or a superstring — is one of `LOCAL_PROVIDER_HOSTS`.
 *
 * Never throws: an unparseable value is treated as remote, so the caller requires
 * a key. That is the safe direction; the previous regex failed the other way.
 */
export function isLocalProviderUrl(baseUrl: string): boolean {
  let url: URL;
  try {
    url = new URL(baseUrl.trim());
  } catch {
    return false;
  }

  if (!CALLABLE_PROTOCOLS.has(url.protocol)) return false;
  if (!url.hostname) return false;

  const host = normalizeProviderHost(url.hostname);
  return (LOCAL_PROVIDER_HOSTS as readonly string[]).includes(host);
}

export interface ProviderCredentialState {
  /** Parsed hostname is a local provider; no credential is needed. */
  isLocal: boolean;
  /** Inverse of `isLocal`; what the adapter's "not configured" message keys off. */
  requiresApiKey: boolean;
  /** The one answer to "may this provider run?". */
  isConfigured: boolean;
}

/**
 * The credential decision, in one place.
 *
 * `isConfigured` is `hasKey || isLocal`, and `requiresApiKey` is its inverse
 * condition — the two can never disagree, which is the whole defect class ISS-229
 * closed. A blank or whitespace-only key counts as absent, matching
 * `firstNonEmpty` in `llm-config.ts`.
 */
export function resolveProviderCredentialState(input: {
  baseUrl: string;
  apiKey: string | null | undefined;
  /**
   * True when the resolved auth scheme never sends the key (`LLM_AUTH_SCHEME=none`).
   *
   * A key that is configured but will not be sent is not a credential: the request goes
   * out unauthenticated, so a remote provider is not usable however non-blank the value
   * is. Omitting this made policy and readiness report "configured" for a deployment in
   * which every call was unauthenticated and came back as template output.
   */
  authSchemeSuppressed?: boolean;
  /**
   * True when a non-blank `Authorization` header arrives from `LLM_EXTRA_HEADERS_JSON`.
   *
   * Alternate authentication is a credential in its own right: it authenticates the
   * request whether or not `LLM_API_KEY` is set, so a remote provider using it is
   * configured even with no API key.
   */
  alternateAuthentication?: boolean;
}): ProviderCredentialState {
  const isLocal = isLocalProviderUrl(input.baseUrl);
  const hasKey = typeof input.apiKey === "string" && input.apiKey.trim().length > 0;
  const apiKeySent = hasKey && !input.authSchemeSuppressed;
  const alternate = input.alternateAuthentication === true;
  return {
    isLocal,
    requiresApiKey: !isLocal,
    // Remote: usable when a credential is actually transmitted - the built-in scheme's
    // key, or an alternate Authorization header that authenticates independently of it.
    // Local: needs no credential, and `none` is a legitimate choice there - but naming a
    // key the scheme will never send is a configuration mistake, not a mode.
    isConfigured: isLocal ? !(hasKey && input.authSchemeSuppressed) : apiKeySent || alternate,
  };
}
