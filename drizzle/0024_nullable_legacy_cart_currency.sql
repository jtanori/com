-- migration-phase: expand
ALTER TABLE "carts" ALTER COLUMN "currency" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "carts" ALTER COLUMN "currency" DROP NOT NULL;