-- migration-phase: expand
ALTER TABLE "contact_messages" ADD COLUMN "notification_attempt_id" uuid;--> statement-breakpoint
ALTER TABLE "contact_messages" ADD COLUMN "notification_attempt_started_at" timestamp with time zone;
