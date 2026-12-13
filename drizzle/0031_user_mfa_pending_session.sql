-- migration-phase: expand
-- ISS-314: bind a pending enrollment to the session that supplied the password
-- proof. Nullable additive column; existing rows have no pending enrollment.
ALTER TABLE "users" ADD COLUMN "mfa_pending_session" varchar(255);