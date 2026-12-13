-- migration-phase: expand
-- Bind a checkout attempt to its provider while the order transaction holds
-- the store-currency lock. Nullable only for existing orders; no historical
-- provider or payment snapshots are rewritten.
ALTER TABLE "orders" ADD COLUMN "payment_provider" varchar(20);
--> statement-breakpoint
ALTER TABLE "orders" ADD CONSTRAINT "orders_payment_provider_check"
  CHECK ("payment_provider" IS NULL OR "payment_provider" IN ('stripe', 'conekta'));
