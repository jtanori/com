-- migration-phase: expand
-- Existing rows and N-1 writers have no claim. Never infer one from a SKU.
ALTER TABLE "cart_items" ADD COLUMN "checkout_order_id" uuid;--> statement-breakpoint
ALTER TABLE "cart_items" ADD CONSTRAINT "cart_items_checkout_order_id_orders_id_fk" FOREIGN KEY ("checkout_order_id") REFERENCES "public"."orders"("id") ON DELETE set null ON UPDATE no action;
