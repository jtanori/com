# #291 — booking cart-link cutover (BOOK-CUTOVER)

Date: 2026-12-15. Branch: `arena/9039f3f2-com`.
Tested revision: working-tree changes on `b383f9b4ebfb4767b5958f7dbe94e7ce5b377221`.
Node 22.22.3, npm 10.9.8. No commit/push and no real provider charge was made.

**Implementation: Implemented. AC-01, AC-03, AC-04 regression evidence: Verified (local, real PostgreSQL).**
**AC-02 (upgrade notes): Implemented as documentation; no backfill exists by design.**

## Migration identity correction

Issue #291 refers to `0026_booking_cart_item_link`. The journal entry that adds
`bookings.cart_item_id` is **`0028_booking_cart_item_link`**; `0026` is
`0026_nullable_legacy_cart_currency` from the store-currency rollout. Every new reference
uses `0028` (`docs/guides/DATABASE-MIGRATIONS.md`, `docs/guides/HEADLESS-API.md`,
`docs/domains/booking.md`, ADR-047, and the test file's header comment).

## Scope and change

| File                                 | Change                                                                                                                                                                          |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/modules/api/agent-spec.ts`      | Reserve-then-add is now an explicit contract: the `bookingNumber` is required, the failure codes and their single recovery are tabulated, and the pre-`0028` line is described. |
| `docs/guides/HEADLESS-API.md`        | The same contract with the `curl` for the cart add, the code table and the cutover pointer.                                                                                     |
| `docs/guides/DATABASE-MIGRATIONS.md` | New "Booking cart-link cutover (0028)" section: expand-only, no backfill, why links cannot be inferred, release order, rollback.                                                |
| `docs/domains/booking.md`            | Cancellation/cutover rules and the new test files.                                                                                                                              |

No production code path needed changing for the cutover: checkout already refused an
unlinked booking line, and the hold compensation already released a provisional hold. The
gap was that neither behaviour nor the `0028` number was stated anywhere a headless client
or an operator could find it.

## AC evidence

`tests/integration/booking-cart-cutover.test.ts` — 3 tests, real PostgreSQL:

| AC     | Test                                                                                 | Result |
| ------ | ------------------------------------------------------------------------------------ | ------ |
| 01, 04 | rejects a pre-0028 cart line with no booking link and creates nothing                | pass   |
| 01     | accepts a correctly linked post-migration booking line                               | pass   |
| 03     | refuses to add a booking variant to the cart without an owner-matched booking number | pass   |

The first test asserts, after the refusal: the `orders` count is unchanged, the customer has
no `payments` row, the inventory snapshot is byte-identical (`{available, reserved}`), the
legacy line is still in the cart and still unlinked, and **no** booking was invented from the
`variantId`. It then performs the documented recovery (remove the line) and asserts the cart
is empty.

`tests/integration/headless-api.test.ts` — new case
"documents the headless reserve-then-add contract codes (#291)", over the real route
handlers with a Bearer token and `X-Cart-Id`:

| Step                                            | Expected                                                                           | Observed |
| ----------------------------------------------- | ---------------------------------------------------------------------------------- | -------- |
| add a booking variant with no `bookingNumber`   | `409 booking_conflict`                                                             | pass     |
| add with an unknown `bookingNumber`             | `404 not_found`                                                                    | pass     |
| reserve → add with the returned `bookingNumber` | `200`, line carries `bookingNumber`                                                | pass     |
| add the same `bookingNumber` again              | `409` (`booking_conflict` or `booking_cart_add_failed`) and still exactly one line | pass     |

Commands:

- `npx vitest run tests/integration/booking-cart-cutover.test.ts` → **3 passed (3)**, exit 0.
- `npx vitest run tests/integration/headless-api.test.ts` → **14 passed (14)**, exit 0.
- `npx vitest run tests/unit` (agent-spec and OpenAPI contract included) → **172 files /
  2,115 tests** passed.

## Upgrade notes (AC-02)

1. Apply `0028` before deploying the build that enforces the link. It is additive; the
   previous release keeps working against the new schema.
2. In-flight carts that hold a booking line from the older flow fail checkout once with
   `409 booking_conflict` and change nothing. That is the safe outcome — do **not** patch
   rows, and never infer a link from `variantId`, timestamps or quantities (several holds
   for one variant can coexist).
3. The recovery is customer-side and immediate: remove the line, reserve a new slot, check
   out again.
4. On rollback, the additive column/constraint is ignored by the older build; do not drop it
   while any link is in use.

## CI regression found and fixed (#353)

The first CI run on this PR failed this file's sibling case: the new reserve-then-add
check picked the **first** available slot, which the journey test above it had already
held for the fixture collaborator. The extra hold then made the later reassignment of that
session back to its owner fail with `409 booking_conflict`, and the state-machine case
behind it cascaded to `403`. The test now reserves a different slot and releases it at the
end; `headless-api.test.ts` is 14/14 and the full integration suite is green apart from
the documented storage/stub failures.

## Known limits

- The cutover tests use the services and route handlers, not a live deployment of two
  release versions, so "previous release keeps working" is an argument from the additive
  migration, not an executed two-version test.
- The compensation path (`booking_cart_add_failed` + released hold) is asserted through its
  observable outcome (409 plus unchanged hold/line state); an injected commit-time failure
  is not simulated.
