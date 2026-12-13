-- migration-phase: expand
CREATE TABLE "store_currency_settings" (
	"id" integer PRIMARY KEY DEFAULT 1 NOT NULL,
	"currency" varchar(3),
	"currency_locked_at" timestamp with time zone,
	"shipping_policies" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"revision" integer DEFAULT 1 NOT NULL,
	"updated_by" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "store_currency_settings_singleton" CHECK ("store_currency_settings"."id" = 1),
	CONSTRAINT "store_currency_settings_currency_check" CHECK ("store_currency_settings"."currency" is null or "store_currency_settings"."currency" in ('USD', 'MXN')),
	CONSTRAINT "store_currency_settings_locked_currency_check" CHECK ("store_currency_settings"."currency_locked_at" is null or "store_currency_settings"."currency" is not null),
	CONSTRAINT "store_currency_settings_revision_positive" CHECK ("store_currency_settings"."revision" > 0),
	CONSTRAINT "store_currency_settings_shipping_object" CHECK (jsonb_typeof("store_currency_settings"."shipping_policies") = 'object')
);
--> statement-breakpoint
ALTER TABLE "store_currency_settings" ADD CONSTRAINT "store_currency_settings_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
-- A genuinely empty install receives the approved new-store MXN default. Any
-- database with identity, catalog/cart/order/payment history, stored settings,
-- legal settings, or an audit trail remains unconfigured until an owner
-- explicitly reconciles it. No legacy currency is inferred from column defaults,
-- product prices, locale, or address.
INSERT INTO "store_currency_settings" (
  "id", "currency", "currency_locked_at", "shipping_policies", "revision", "updated_at"
)
SELECT
  1,
  CASE
    WHEN NOT EXISTS (SELECT 1 FROM "users")
      AND NOT EXISTS (SELECT 1 FROM "categories")
      AND NOT EXISTS (SELECT 1 FROM "products")
      AND NOT EXISTS (SELECT 1 FROM "product_variants")
      AND NOT EXISTS (SELECT 1 FROM "carts")
      AND NOT EXISTS (SELECT 1 FROM "orders")
      AND NOT EXISTS (SELECT 1 FROM "payments")
      -- Migration 0006 creates this pristine lock row on every new install.
      -- Treat only that untouched bootstrap value as metadata, not application
      -- state. Any additional setting or edited governance value is evidence
      -- that an owner must reconcile the legacy database explicitly.
      AND NOT EXISTS (
        SELECT 1 FROM "app_settings"
        WHERE "key" <> 'owner_governance'
          OR "value" <> '{}'::jsonb
      )
      AND NOT EXISTS (SELECT 1 FROM "legal_settings")
      AND NOT EXISTS (SELECT 1 FROM "admin_audit_log")
    THEN 'MXN'
    ELSE NULL
  END,
  NULL,
  '{"USD":{"freeThresholdInCents":10000,"standardInCents":500}}'::jsonb,
  1,
  now();