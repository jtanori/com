-- migration-phase: expand
-- ISS-314: bind a pending enrollment to the factor state it was started from.
-- Nullable additive column; a stale pending key cannot supersede a factor that
-- changed underneath it (for example during a code-only rollback).
ALTER TABLE "users" ADD COLUMN "mfa_pending_base_secret" varchar(255);