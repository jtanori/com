-- migration-phase: expand
-- Collaborator portal browse order (ISS-302). Additive index only; no data
-- rewrite and no application-visible schema change.
CREATE INDEX "idx_orders_assigned_created_id" ON "orders" USING btree ("assigned_to_user_id","created_at","id");
