import { isPooledDatabaseUrl } from "../../src/infrastructure/db/urls";

/** Resolve a direct database URL; refuse a pooled-only fallback before locking. */
export function directDatabaseUrl(env: Record<string, string | undefined> = process.env): string {
  const direct =
    env.DATABASE_URL_UNPOOLED || env.DIRECT_DATABASE_URL || env.POSTGRES_URL_NON_POOLING;
  const fallback = env.DATABASE_URL;
  const url = direct || fallback;
  if (!url) {
    throw new Error(
      "A direct database URL is required (DATABASE_URL_UNPOOLED, DIRECT_DATABASE_URL, or POSTGRES_URL_NON_POOLING)",
    );
  }
  if (!direct && isPooledDatabaseUrl(fallback!)) {
    throw new Error(
      "DATABASE_URL is pooled; set DATABASE_URL_UNPOOLED, DIRECT_DATABASE_URL, or POSTGRES_URL_NON_POOLING",
    );
  }
  return url;
}
