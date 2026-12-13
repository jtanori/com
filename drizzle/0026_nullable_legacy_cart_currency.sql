-- migration-phase: expand
-- Old application instances still insert carts without a currency while this
-- expand is applied. Keep their historical USD default and permit NULL for
-- legacy rows. Current writers persist the configured profile currency on
-- empty and populated carts; an unconfigured empty cart keeps the USD value only
-- as an N-1 compatibility label, never as current application currency truth.
ALTER TABLE "carts" ALTER COLUMN "currency" DROP NOT NULL;
