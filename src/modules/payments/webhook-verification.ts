/**
 * Webhook verification-secret policy (FE-SETTLE AC-01).
 *
 * One source of truth for three consumers that must never disagree:
 *
 * 1. The inbound adapters (`stripe.ts`, `conekta.ts`) resolve the secret at
 *    call time and **fail closed** in deployed environments when the material is
 *    missing, blank, or development-only.
 * 2. The release preflight (`scripts/check-env-contract.ts`) blocks a release
 *    whose promoted values carry the same development-only material. The
 *    preflight is a release gate, **not** the runtime control: it cannot see a
 *    value changed after release, so the adapters enforce the same policy on
 *    every inbound request regardless of the preflight.
 * 3. Env promotion (`scripts/deploy/push-env.ts`) refuses to push the same
 *    development-only values.
 *
 * Development-only secrets exist so local fixtures, CI hermetic tests and the
 * documented fallback in a fresh clone can verify signed events without real
 * credentials. They are public constants — anyone can compute a valid signature
 * with them — so a deployed environment that verifies against one accepts
 * forged events. Missing/blank material is equally unsafe because the legacy
 * behaviour substituted a development default, which is exactly the forgery
 * path this policy closes.
 *
 * Conekta legacy precedence (ISS-122) is preserved: the documented
 * `CONEKTA_WEBHOOK_SECRET` wins when set, `CONEKTA_SECRET_KEY` remains an
 * accepted legacy fallback for existing deployments, and the development
 * default applies only outside deployed environments when neither is set. Safe
 * migration: provision `CONEKTA_WEBHOOK_SECRET` first (it takes precedence at
 * runtime and in the release checks), confirm webhooks still verify, then
 * retire the legacy `CONEKTA_SECRET_KEY` value that doubles as a webhook
 * secret.
 *
 * Explicit fixtures: callers may pass the verification secret directly (the
 * isolated signed-event tests do). An explicit value wins over environment
 * resolution everywhere except when it is itself development-only material in
 * a deployed environment, which is still refused.
 */

export type PaymentProviderName = "stripe" | "conekta";

/** Development/CI-only Stripe webhook secrets. Public by design; never deployable. */
export const STRIPE_WEBHOOK_DEV_SECRETS: ReadonlySet<string> = new Set([
  "whsec_default_dev_secret",
  "whsec_test_ci_secret",
  "whsec_test",
  "test",
]);

/** Development/CI-only Conekta webhook secrets. Public by design; never deployable. */
export const CONEKTA_WEBHOOK_DEV_SECRETS: ReadonlySet<string> = new Set([
  "key_default_dev_secret",
  "whsec_conekta_ci_secret",
  "test",
]);

/** The development fallback used when no secret is configured outside deployed environments. */
export const WEBHOOK_DEV_DEFAULT_SECRETS: Readonly<Record<PaymentProviderName, string>> = {
  stripe: "whsec_default_dev_secret",
  conekta: "key_default_dev_secret",
};

export function webhookDevSecrets(provider: PaymentProviderName): ReadonlySet<string> {
  return provider === "stripe" ? STRIPE_WEBHOOK_DEV_SECRETS : CONEKTA_WEBHOOK_DEV_SECRETS;
}

export function isDevelopmentOnlyWebhookSecret(
  provider: PaymentProviderName,
  secret: string,
): boolean {
  return webhookDevSecrets(provider).has(secret.trim());
}

/** Environment slice the policy reads. Injected so tests and the release checks share one pure rule. */
export interface WebhookVerificationEnv {
  NODE_ENV?: string | undefined;
  STRIPE_WEBHOOK_SECRET?: string | undefined;
  CONEKTA_WEBHOOK_SECRET?: string | undefined;
  /** Legacy Conekta fallback (ISS-122); still honoured when the documented name is absent. */
  CONEKTA_SECRET_KEY?: string | undefined;
}

export type WebhookSecretResolution =
  | {
      status: "resolved";
      secret: string;
      source: "explicit" | "environment" | "development-default";
    }
  | {
      status: "refused";
      /** `missing`: nothing usable is configured. `development-only`: only public dev material. */
      reason: "missing" | "development-only";
    };

function isDeployedEnvironment(env: WebhookVerificationEnv): boolean {
  return env.NODE_ENV === "production";
}

function resolveFromEnvironment(
  provider: PaymentProviderName,
  env: WebhookVerificationEnv,
): string | null {
  const candidates =
    provider === "stripe"
      ? [env.STRIPE_WEBHOOK_SECRET]
      : [env.CONEKTA_WEBHOOK_SECRET, env.CONEKTA_SECRET_KEY];
  for (const candidate of candidates) {
    const trimmed = typeof candidate === "string" ? candidate.trim() : "";
    if (trimmed) return trimmed;
  }
  return null;
}

/**
 * Resolve the webhook verification secret for one provider.
 *
 * - An explicit, non-blank `explicitSecret` wins over environment resolution.
 * - Outside deployed environments a missing/blank resolution falls back to the
 *   development default so a fresh clone and isolated fixtures keep working;
 *   development-only material is usable (CI signs fixtures with it).
 * - In deployed environments (`NODE_ENV=production`) missing, blank, or
 *   development-only material is **refused**: verification fails closed
 *   instead of silently accepting the public development secret. This applies
 *   whether or not the provider is otherwise enabled — an unconfigured
 *   provider's inbound route must not become a forgery path.
 */
export function resolveWebhookVerificationSecret(
  provider: PaymentProviderName,
  env: WebhookVerificationEnv,
  explicitSecret?: string | null,
): WebhookSecretResolution {
  const deployed = isDeployedEnvironment(env);

  const explicit = typeof explicitSecret === "string" ? explicitSecret.trim() : "";
  if (explicit) {
    if (deployed && isDevelopmentOnlyWebhookSecret(provider, explicit)) {
      return { status: "refused", reason: "development-only" };
    }
    return { status: "resolved", secret: explicit, source: "explicit" };
  }

  const fromEnv = resolveFromEnvironment(provider, env);
  if (fromEnv) {
    if (deployed && isDevelopmentOnlyWebhookSecret(provider, fromEnv)) {
      return { status: "refused", reason: "development-only" };
    }
    return { status: "resolved", secret: fromEnv, source: "environment" };
  }

  if (deployed) {
    return { status: "refused", reason: "missing" };
  }
  return {
    status: "resolved",
    secret: WEBHOOK_DEV_DEFAULT_SECRETS[provider],
    source: "development-default",
  };
}
