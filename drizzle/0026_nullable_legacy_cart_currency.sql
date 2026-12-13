-- migration-phase: expand
-- Old application instances still insert carts without a currency while this
-- expand is applied. Keep their historical USD default until a later contract
-- release after currency-aware writers are live; new code writes NULL
-- explicitly for empty carts and the validated profile currency for priced carts.
ALTER TABLE "carts" ALTER COLUMN "currency" DROP NOT NULL;
