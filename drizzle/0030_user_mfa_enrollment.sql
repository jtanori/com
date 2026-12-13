-- migration-phase: expand
-- ISS-314: two-step MFA enrollment. Nullable additive columns only; existing
-- rows keep the current factor and no application-visible constraint changes.
ALTER TABLE "users" ADD COLUMN "mfa_pending_secret" varchar(255);--> statement-breakpoint
ALTER TABLE "users" ADD COLUMN "mfa_pending_expires_at" timestamp with time zone;