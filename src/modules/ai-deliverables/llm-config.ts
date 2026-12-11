import { isLocalProviderUrl, resolveProviderCredentialState } from "./local-endpoint";

export type LlmResponseFormat = "auto" | "json_schema" | "json_object" | "none";
export type LlmAuthScheme = "bearer" | "api-key" | "none";

export interface LlmConfig {
  provider: string;
  baseUrl: string;
  apiKey: string | null;
  model: string;
  timeoutMs: number;
  temperature: number;
  responseFormat: LlmResponseFormat;
  authScheme: LlmAuthScheme;
  requiresApiKey: boolean;
  isConfigured: boolean;
}

type EnvMap = Record<string, string | undefined>;

export interface EnvValueSource {
  /** The configured value, or `null` when every alias is blank. */
  value: string | null;
  /** The variable that supplied it - not simply the first name in the list. */
  key: string | null;
}

/**
 * The first non-blank variable among `keys`, together with its name.
 *
 * Callers need the name, not just the value: a release check must say "LLM_API_KEY is
 * unset" only when the legacy `OPENAI_API_KEY` alias is unset too. Reporting the first
 * name in the list made the audit refuse a configuration the resolver accepts.
 */
export function envValueSource(env: EnvMap, keys: string[]): EnvValueSource {
  for (const key of keys) {
    const value = env[key];
    if (typeof value === "string" && value.trim().length > 0) return { value: value.trim(), key };
  }
  return { value: null, key: null };
}

function firstNonEmpty(env: EnvMap, keys: string[]): string | null {
  return envValueSource(env, keys).value;
}

function normalizeBaseUrl(value: string): string {
  return value.replace(/\/+$/, "");
}

/** Aliases whose name identifies the provider, in the order they are tried. */
const HINTED_PROVIDERS = ["OPENAI_BASE_URL", "OPENROUTER_BASE_URL", "GROQ_BASE_URL"] as const;

/**
 * Provider label for a base URL.
 *
 * `labelHint` names the variable the URL came from (`OPENAI_BASE_URL` says "openai").
 * A hint can only ever *broaden* the result: a local endpoint is always reported as
 * local. Before ISS-229 an `OPENAI_BASE_URL` pointing at Ollama was labelled "openai",
 * which is a credential-free local provider misreported as a paid remote one.
 */
function inferProvider(baseUrl: string, labelHint: string | null = null): string {
  const normalized = baseUrl.toLowerCase();
  if (normalized.includes("opencode.ai")) return "opencode";
  if (normalized.includes("openrouter.ai")) return "openrouter";
  if (normalized.includes("api.groq.com")) return "groq";
  if (normalized.includes("api.together.xyz")) return "together";
  if (normalized.includes("api.mistral.ai")) return "mistral";
  if (normalized.includes("api.openai.com")) return "openai";
  // Locality outranks the hint: `OPENAI_BASE_URL=http://localhost:11434/v1` is Ollama,
  // and reporting "openai" would describe a keyless local server as a paid remote one.
  if (isLocalProviderUrl(baseUrl)) return "ollama";
  if (labelHint && (HINTED_PROVIDERS as readonly string[]).includes(labelHint)) {
    return labelHint.replace("_BASE_URL", "").toLowerCase();
  }
  return "custom";
}

function parsePositiveInt(value: string | null, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : fallback;
}

function parseTemperature(value: string | null, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number.parseFloat(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(2, Math.max(0, parsed));
}

function parseResponseFormat(value: string | null): LlmResponseFormat {
  return value === "json_schema" || value === "json_object" || value === "none" || value === "auto"
    ? value
    : "auto";
}

function parseAuthScheme(value: string | null): LlmAuthScheme {
  return value === "bearer" || value === "api-key" || value === "none" ? value : "bearer";
}

export function getLlmConfig(env: EnvMap = process.env): LlmConfig {
  // The URL aliases are read as a pair so the provider *label* can follow the alias
  // that supplied the URL (see `inferProvider`), but the credential aliases stay
  // independent: `LLM_API_KEY` and the documented legacy `OPENAI_API_KEY` are accepted
  // whatever alias named the endpoint. Restricting the key by URL provenance broke the
  // supported mixed arrangement `OPENAI_BASE_URL=https://api.openai.com/v1` +
  // `LLM_API_KEY` - the admin-resolved config then reported "configured" while the
  // adapter, built from the same function, refused the call.
  const baseUrlSource = envValueSource(env, ["LLM_BASE_URL", "OPENAI_BASE_URL"]);
  const baseUrl = normalizeBaseUrl(baseUrlSource.value || "https://api.openai.com/v1");
  const apiKey = firstNonEmpty(env, ["LLM_API_KEY", "OPENAI_API_KEY"]);
  const model = firstNonEmpty(env, ["LLM_MODEL", "OPENAI_MODEL"]) || "gpt-4o-mini";
  const explicitProvider = firstNonEmpty(env, ["LLM_PROVIDER"]);
  const provider = explicitProvider
    ? explicitProvider.toLowerCase()
    : inferProvider(baseUrl, baseUrlSource.key);
  const authScheme = parseAuthScheme(firstNonEmpty(env, ["LLM_AUTH_SCHEME"]));

  // ISS-229: one credential decision for every caller — this module, the module
  // policy, the adapter constructor and the readiness probe.
  //
  // `authScheme: "none"` suppresses the header, so the *configuration* must agree: with
  // an auth scheme that never sends the key, a remote provider is not usable however
  // non-blank `apiKey` is. Reporting it configured let policy and readiness say "ok"
  // while every request went out unauthenticated and came back as template output.
  // A keyless local provider with `none` stays configured (many local servers need no
  // credential at all); naming the key as a proxy credential is not the same as sending
  // it, so `none` there is refused rather than assumed harmless.
  // Alternate authentication: an operator who sets `none` and supplies a credential
  // through LLM_EXTRA_HEADERS_JSON gets a valid Authorization header from the adapter,
  // so the deployment does authenticate - it just does not use the built-in scheme.
  // Treating that as "no credential" would break a working configuration. The value must
  // be non-blank: an empty `Authorization` authenticates nothing.
  const alternateAuthConfigured = authScheme === "none" && hasAuthorizationExtraHeader(env);

  const credential = resolveProviderCredentialState({
    baseUrl,
    apiKey,
    authSchemeSuppressed: authScheme === "none" && !alternateAuthConfigured,
    alternateAuthentication: alternateAuthConfigured,
  });

  return {
    provider,
    baseUrl,
    apiKey,
    model,
    timeoutMs: parsePositiveInt(firstNonEmpty(env, ["LLM_TIMEOUT_MS"]), 30000),
    temperature: parseTemperature(firstNonEmpty(env, ["LLM_TEMPERATURE"]), 0.3),
    responseFormat: parseResponseFormat(firstNonEmpty(env, ["LLM_RESPONSE_FORMAT"])),
    authScheme,
    requiresApiKey: credential.requiresApiKey,
    isConfigured: credential.isConfigured,
  };
}

export function getLlmChatCompletionsUrl(config: LlmConfig): string {
  return config.baseUrl + "/chat/completions";
}

export function getLlmModelsUrl(config: LlmConfig): string {
  return config.baseUrl + "/models";
}

/**
 * True when `LLM_EXTRA_HEADERS_JSON` carries a non-blank `Authorization` header.
 *
 * Deliberately tolerant: `getLlmConfig` is a pure resolver called by the module policy,
 * the adapter constructor, `/api/ready` and the release audit, and a malformed value must
 * not make any of them throw. The adapter still throws on malformed JSON inside
 * `callProvider`, which is where the deterministic fallback catches it.
 */
export function hasAuthorizationExtraHeader(env: EnvMap): boolean {
  const raw = firstNonEmpty(env, ["LLM_EXTRA_HEADERS_JSON"]);
  if (!raw) return false;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return false;
    return Object.entries(parsed as Record<string, unknown>).some(
      ([name, value]) =>
        name.toLowerCase() === "authorization" && typeof value === "string" && value.trim() !== "",
    );
  } catch {
    return false;
  }
}

function parseExtraHeaders(env: EnvMap): Record<string, string> {
  const raw = firstNonEmpty(env, ["LLM_EXTRA_HEADERS_JSON"]);
  if (!raw) return {};

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error("LLM_EXTRA_HEADERS_JSON must be valid JSON");
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    throw new Error("LLM_EXTRA_HEADERS_JSON must be a JSON object");
  }

  const headers: Record<string, string> = {};
  for (const [key, value] of Object.entries(parsed)) {
    if (typeof value === "string" && key.trim().length > 0) headers[key] = value;
  }
  return headers;
}

export function buildLlmHeaders(
  config: LlmConfig,
  env: EnvMap = process.env,
): Record<string, string> {
  const headers: Record<string, string> = { "Content-Type": "application/json" };

  if (config.apiKey && config.authScheme === "bearer")
    headers.Authorization = "Bearer " + config.apiKey;
  if (config.apiKey && config.authScheme === "api-key") headers["api-key"] = config.apiKey;

  if (config.provider === "openrouter") {
    const referer = firstNonEmpty(env, ["LLM_HTTP_REFERER", "APP_URL"]);
    const title = firstNonEmpty(env, ["LLM_APP_NAME"]);
    if (referer) headers["HTTP-Referer"] = referer;
    if (title) headers["X-Title"] = title;
  }

  return { ...headers, ...parseExtraHeaders(env) };
}

export function describeLlmConfigForDiagnostics(config: LlmConfig): {
  provider: string;
  model: string;
  baseUrl: string;
  status: "configured" | "not_configured";
} {
  return {
    provider: config.provider,
    model: config.model,
    baseUrl: config.baseUrl,
    status: config.isConfigured ? "configured" : "not_configured",
  };
}
