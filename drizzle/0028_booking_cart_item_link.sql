-- migration-phase: expand
-- Additive nullable association: old code can ignore it, and existing bookings remain unchanged.
ALTER TABLE "bookings" ADD COLUMN "cart_item_id" uuid;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_cart_item_id_cart_items_id_fk" FOREIGN KEY ("cart_item_id") REFERENCES "public"."cart_items"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bookings" ADD CONSTRAINT "bookings_cart_item_id_unique" UNIQUE("cart_item_id");