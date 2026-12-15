# #292 — booking cancellation coordinated with cart and payment (BOOK-CANCEL)

Date: 2026-12-15. Branch: `arena/9039f3f2-com`.
Tested revision: working-tree changes on `b383f9b4ebfb4767b5958f7dbe94e7ce5b377221`.
Node 22.22.3, npm 10.9.8. No commit/push and no real provider charge was made.

**Implementation: Implemented. AC-01…AC-05 regression evidence: Verified (local, real PostgreSQL).**
**Full-suite verification: 682/701 integration tests pass; the 19 failures are the S3/storage suites documented in `reports/gh-296/VERIFICATION.md` — unrelated paths, reproduced identically on two consecutive runs.**

## Scope and change

| File                                                                                                                        | Change                                                                                                                                                                                              |
| --------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `src/modules/booking/service.ts`                                                                                            | `cancelBooking` rewritten: ownership, idempotent terminal state, payable-order guard, single-line removal, audit retention. New `cancelPendingBookingHoldsForOrder`, `hasUnfulfilledLinkedBooking`. |
| `src/modules/orders/service.ts`                                                                                             | `cancelPendingOrderAndReleaseStock` cancels linked pending holds inside the order-release transaction.                                                                                              |
| `src/modules/payments/service.ts`                                                                                           | Settlement guards: `paid_without_confirmable_booking`, `paid_after_cancellation`; no resurrection, no double release.                                                                               |
| `src/infrastructure/errors/domain-error.ts`                                                                                 | New `booking_payment_pending` (409) contract with an actionable public message.                                                                                                                     |
| `src/modules/api/error-codes.ts`, `messages/{en,es-MX}.json`, `src/modules/api/agent-spec.ts`, `src/modules/api/openapi.ts` | The new code is registered with its status, both locale messages, the agent contract table and the OpenAPI description.                                                                             |

Lock order is `order → cart → booking` for every order-driven path, so cancellation
cannot deadlock against checkout (`cart → booking`) or the recovery sweep.

## AC evidence

`tests/integration/booking-cancellation.test.ts` — 9 tests, real PostgreSQL, real
`cartService`/`orderService`/`bookingService`/`paymentService`; the only synthetic part is a
signed Stripe webhook body generated with `StripeAdapter.generateSignatureHeader`.

| AC  | Test                                                                                    | Result |
| --- | --------------------------------------------------------------------------------------- | ------ |
| 01  | removes only the matching cart line of an unordered hold and keeps its audit record     | pass   |
| 02  | refuses to cancel a hold attached to an order that is still awaiting payment            | pass   |
| 02  | allows cancellation once the linked order is no longer payable                          | pass   |
| 03  | confirms the linked hold on settlement and never leaves a paid order unbooked           | pass   |
| 03  | releases the hold on a definitive provider failure without waiting for the expiry sweep | pass   |
| 04  | flags a late success after a definitive release instead of resurrecting the hold        | pass   |
| 05  | keeps another customer's booking hidden and unchanged                                   | pass   |

Assertions worth calling out:

- AC-01 asserts the surviving cart contents **exactly** (`[otherItemId]`), that the cart
  revision increased, that the cart currency is untouched, and that the booking row still
  exists with `cartItemId === null`. A repeated cancellation then leaves the revision
  unchanged (idempotency).
- AC-02 asserts the full no-change set: booking still `pending` and still linked to the
  order, the cart line still present, the order still `pending_payment`, and stock still
  reserved at 1.
- AC-03 asserts the hold is `cancelled` / `cancelledBy: "system"` /
  `cancelReason: "payment_not_completed"`, that the cart line is gone, and that a following
  expiry sweep is a no-op.
- AC-04 asserts the order keeps `cancelled`, `orders.metadata.settlementConflict.reason ===
"paid_after_cancellation"`, the payment row keeps `succeeded` (money evidence), the hold
  stays `cancelled`, and neither reserved nor available stock moved after the webhook.

Commands:

- `npx vitest run tests/integration/booking-cancellation.test.ts` → **9 passed (9)**, exit 0.
- Combined with #296/#291/headless: **35 passed (35) / 4 files**, exit 0.
- `npx vitest run tests/unit` → **172 files / 2,115 tests** passed (includes the error-code
  catalog contract, locale parity and the OpenAPI spec contract).

## Behaviour decisions recorded

1. **`409 booking_payment_pending`, not a generic conflict.** AC-02 asks for an actionable
   denial. The code is new and stable, is registered in `ApiErrors` (en + es-MX), in the
   agent contract and in the OpenAPI response list, and its public message tells the
   customer to complete or abandon the payment (and that an incomplete payment releases the
   session automatically). `DomainError.publicMessage` is what the account UI shows.
2. **Fail closed.** The guard runs before any write. Freeing a slot whose payment can still
   settle is worse than a support conversation, and a paid-but-unconfirmed session is an
   operator problem, not a silent cancellation.
3. **One line, and only its own.** The link is `bookings.cart_item_id`; the deletion is
   scoped to that cart and that item, so an unrelated line, a second hold, or the cart
   currency cannot be affected. A cart left empty stays an empty cart.
4. **The booking row is the audit record.** It is never deleted; `cartItemId` becomes null by
   the FK rule. Readers must tolerate a cancelled row with no cart line.
5. **Late settlement is recorded, never acted on.** Exactly one
   `settlementConflict` entry, one error log, no re-confirmation, no re-reservation, no
   resurrection of released stock.

## Second review (#353) follow-up

| Finding                                                               | Disposition                                                                                                                                                                                                                                                              |
| --------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Storefront cancellation allowed any non-customer role                 | **Fixed.** `assertBookingOwnership` now grants the owner, `admin`/`owner`, and the **assigned** collaborator only; every other role gets `not_found`, so a signed-in staff session can no longer cancel a stranger's hold. The cart line is edited under the same guard. |
| Cancelling an already-cancelled booking still ran the transition path | **Fixed.** The early return happens before `validateBookingStatusTransition`, so a repeat call writes nothing and touches no cart line.                                                                                                                                  |
| A staff-cancelled sibling was not flagged at settlement               | **Fixed.** `hasUnfulfilledLinkedBooking` is `some(status !== "confirmed" && status !== "completed")`; a confirmed sibling no longer masks a cancelled one, so `paid_without_confirmable_booking` fires.                                                                  |

### Third review (#353)

The cancellation docs were corrected to match the code: only an already-`cancelled`
booking is an idempotent no-op (`completed` is refused for customers and allowed for
`admin`/`owner`), and an administrator cancelling an unordered linked hold **does**
remove the customer's matching cart line because `mayEditCart` admits owner and
`admin`/`owner`.

The mixed-session settlement case is now covered by a two-hold regression: one hold is
cancelled (by staff, past the payable-order guard) while the order is still awaiting
payment, its sibling confirms on the signed success event, and the order records
`settlementConflict = { reason: "paid_without_confirmable_booking" }`. The webhook now
evaluates `hasUnfulfilledLinkedBooking` on **every** settlement rather than only when
nothing could be confirmed, so a confirmed sibling can no longer mask a cancelled one.

A fourth review asked for one more nuance: an **assigned collaborator** passes the
ownership check but is then refused by the transition validator for a `pending` hold
("collaborators can only update confirmed bookings"), so the booking stays `pending` and
the cart is not edited. A repeat cancellation is an idempotent no-op _including its
notification_ — `booking_cancelled` is dispatched only by the call that actually
transitions the row (the integration test spies on `sendBookingEmail`).

## Known limits

- Cancellation is exercised through the services and the shared use cases, not through the
  browser UI; the UI change is limited to rendering `publicMessage`.
- Currency is locked to USD for the fixtures; the MXN path is covered by the existing
  payments suites.
- Concurrent cancellation of the same booking from two processes is not proven by a race
  test; it relies on the order-row lock plus the state-machine allow-list (a second
  cancellation observes the terminal status and does nothing).
