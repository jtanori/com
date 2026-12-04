/**
 * Seed policy guard (ISS-124 §F / OWN-AC-12).
 *
 * Development seeders create demo users. Production must never create users
 * through a seeder: the owner is created by the one-time in-app claim
 * (`/{locale}/owner-setup` with `OWNER_SETUP_TOKEN`) or by
 * `scripts/promote-owner.ts`, and every other account comes from registration
 * or admin flows. Both seeders call `assertDevelopmentSeedAllowed()` first so
 * a misconfigured production job fails loudly instead of planting credentials.
 */
/** Structural env subset so tests can pass partial env objects. */
export type SeedPolicyEnv = { NODE_ENV?: string; VERCEL?: string };

export function isProductionRuntime(env: SeedPolicyEnv = process.env): boolean {
  return env.NODE_ENV === "production" || env.VERCEL === "1";
}

export function assertDevelopmentSeedAllowed(env: SeedPolicyEnv = process.env): void {
  if (isProductionRuntime(env)) {
    throw new Error(
      "Refusing to run a development seeder in production. Bootstrap the owner via " +
        "/{locale}/owner-setup (OWNER_SETUP_TOKEN) or scripts/promote-owner.ts; " +
        "production seeders must not create users."
    );
  }
}