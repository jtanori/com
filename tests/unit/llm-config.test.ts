import { describe, expect, it } from "vitest";
import {
  buildLlmHeaders,
  describeLlmConfigForDiagnostics,
  getLlmChatCompletionsUrl,
  getLlmConfig,
} from "../../src/modules/ai-deliverables/llm-config";

describe("generic LLM provider configuration", () => {
  it("defaults to OpenAI-compatible settings without a key", () => {
    const config = getLlmConfig({});
    expect(config.provider).toBe("openai");
    expect(config.baseUrl).toBe("https://api.openai.com/v1");
    expect(config.model).toBe("gpt-4o-mini");
    expect(config.apiKey).toBeNull();
    expect(config.isConfigured).toBe(false);
  });

  it("configures OpenCode Zen through generic variables", () => {
    const config = getLlmConfig({
      LLM_BASE_URL: "https://opencode.ai/zen/v1/",
      LLM_API_KEY: "test-opencode-key",
      LLM_MODEL: "provider-model-id",
    });
    expect(config.provider).toBe("opencode");
    expect(config.baseUrl).toBe("https://opencode.ai/zen/v1");
    expect(config.isConfigured).toBe(true);
    expect(getLlmChatCompletionsUrl(config)).toBe("https://opencode.ai/zen/v1/chat/completions");
    expect(buildLlmHeaders(config, {}).Authorization).toBe("Bearer test-opencode-key");
  });

  it("supports legacy OPENAI variables as fallback", () => {
    const config = getLlmConfig({
      OPENAI_API_KEY: "legacy-key",
      OPENAI_BASE_URL: "https://api.openai.com/v1",
      OPENAI_MODEL: "legacy-model",
    });
    expect(config.apiKey).toBe("legacy-key");
    expect(config.model).toBe("legacy-model");
    expect(config.provider).toBe("openai");
  });

  it("prefers generic LLM variables over legacy OPENAI variables", () => {
    const config = getLlmConfig({
      LLM_API_KEY: "generic-key",
      LLM_MODEL: "generic-model",
      OPENAI_API_KEY: "legacy-key",
      OPENAI_MODEL: "legacy-model",
    });
    expect(config.apiKey).toBe("generic-key");
    expect(config.model).toBe("generic-model");
  });

  it("treats local Ollama endpoints as configured without a key", () => {
    const config = getLlmConfig({
      LLM_BASE_URL: "http://localhost:11434/v1",
      LLM_MODEL: "local-model",
    });
    expect(config.provider).toBe("ollama");
    expect(config.requiresApiKey).toBe(false);
    expect(config.isConfigured).toBe(true);
    expect(buildLlmHeaders(config, {}).Authorization).toBeUndefined();
  });

  /**
   * ISS-229: every local host must agree, and the bracket form is the one the old
   * hostname comparison silently rejected — which turned an enabled module into a
   * deterministic fallback instead of a provider call.
   */
  it.each([
    "http://localhost:11434/v1",
    "http://127.0.0.1:11434/v1",
    "http://host.docker.internal:11434/v1",
    "http://[::1]:11434/v1",
  ])("runs %s without a key", (baseUrl) => {
    const config = getLlmConfig({ LLM_BASE_URL: baseUrl, LLM_MODEL: "local-model" });
    expect(config.provider).toBe("ollama");
    expect(config.requiresApiKey).toBe(false);
    expect(config.isConfigured).toBe(true);
    expect(buildLlmHeaders(config, {})).toEqual({ "Content-Type": "application/json" });
  });

  it("requires a key at a public host that merely contains 'localhost'", () => {
    // The old policy regex called these local and enabled the module with no key.
    for (const baseUrl of [
      "https://localhost.evil.example.com/v1",
      "http://localhost@evil.example.com/v1",
    ]) {
      const config = getLlmConfig({ LLM_BASE_URL: baseUrl });
      expect(config.requiresApiKey).toBe(true);
      expect(config.isConfigured).toBe(false);
      expect(config.provider).toBe("custom");
    }
  });

  it("does not let a provider label authorise a keyless remote call", () => {
    const config = getLlmConfig({
      LLM_PROVIDER: "ollama",
      LLM_BASE_URL: "https://api.openai.com/v1",
    });
    expect(config.provider).toBe("ollama");
    expect(config.requiresApiKey).toBe(true);
    expect(config.isConfigured).toBe(false);
  });

  it("keeps the OpenAI default remote, so a blank base URL needs a key", () => {
    const config = getLlmConfig({});
    expect(config.baseUrl).toBe("https://api.openai.com/v1");
    expect(config.requiresApiKey).toBe(true);
  });

  it("does not expose the API key in diagnostics", () => {
    const config = getLlmConfig({ LLM_API_KEY: "secret-value", LLM_MODEL: "safe-model" });
    const diagnostics = describeLlmConfigForDiagnostics(config);
    expect(diagnostics.status).toBe("configured");
    expect(JSON.stringify(diagnostics)).not.toContain("secret-value");
  });

  it("rejects invalid extra-header JSON", () => {
    const config = getLlmConfig({ LLM_API_KEY: "test-key" });
    expect(() => buildLlmHeaders(config, { LLM_EXTRA_HEADERS_JSON: "{invalid-json" })).toThrow(
      "LLM_EXTRA_HEADERS_JSON must be valid JSON",
    );
  });

  /**
   * CodeRabbit #239: the URL aliases and the key aliases were resolved independently,
   * so `OPENAI_BASE_URL` (typically a local Ollama endpoint) could borrow a key that
   * belonged to a different provider.
   */
  describe("base URL and key are resolved as a pair", () => {
    /**
     * CodeRabbit #239 caught this as a regression in an earlier commit of this PR: an
     * override that lent the key only to a matching alias pair made policy and
     * readiness report "configured" while the adapter - built from the same resolver -
     * refused the call. The mixed alias arrangement below is documented and must keep
     * working.
     */
    it("accepts LLM_API_KEY for a URL taken from OPENAI_BASE_URL", () => {
      const config = getLlmConfig({
        OPENAI_BASE_URL: "https://api.openai.com/v1",
        LLM_API_KEY: "llm-key",
      });
      expect(config.baseUrl).toBe("https://api.openai.com/v1");
      expect(config.apiKey).toBe("llm-key");
      expect(config.isConfigured).toBe(true);
    });

    it("accepts the matching OPENAI_API_KEY for an OPENAI_BASE_URL", () => {
      const config = getLlmConfig({
        OPENAI_BASE_URL: "https://api.openai.com/v1",
        OPENAI_API_KEY: "sk-matched",
      });
      expect(config.apiKey).toBe("sk-matched");
      expect(config.isConfigured).toBe(true);
    });

    it("keeps the neutral LLM_BASE_URL paired with the legacy key alias", () => {
      // LLM_BASE_URL is the documented neutral name; the legacy key alias is supported
      // with it, which is the arrangement the release audit and docs promise.
      const config = getLlmConfig({
        LLM_BASE_URL: "https://api.openai.com/v1",
        OPENAI_API_KEY: "sk-legacy",
      });
      expect(config.apiKey).toBe("sk-legacy");
      expect(config.isConfigured).toBe(true);
    });

    it("labels an OPENAI_BASE_URL at a local endpoint as local, not openai", () => {
      const config = getLlmConfig({ OPENAI_BASE_URL: "http://localhost:11434/v1" });
      expect(config.provider).toBe("ollama");
      expect(config.requiresApiKey).toBe(false);
      expect(config.isConfigured).toBe(true);
    });

    it("still sends a key that was supplied for a local endpoint", () => {
      // A proxy in front of a self-hosted provider may require one; the rule is about
      // refusing an unkeyed remote provider, not about stripping keys.
      const config = getLlmConfig({
        LLM_BASE_URL: "http://localhost:11434/v1",
        LLM_API_KEY: "proxy-key",
      });
      expect(config.apiKey).toBe("proxy-key");
      expect(config.isConfigured).toBe(true);
      expect(buildLlmHeaders(config, {}).Authorization).toBe("Bearer proxy-key");
    });
  });
});
