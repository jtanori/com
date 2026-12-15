# Domain: Booking & Session Engine

Sources: `modules/booking/{slots,service,state-machine,jobs,email,jitsi}.ts`, `app/actions/booking.ts`,
`app/api/jobs/process/route.ts`, table definitions in `src/infrastructure/db/schema.ts`.

## Tables

- `collaborator_profiles`, `collaborator_availability(day_of_week, start_minutes, end_minutes, is_active)`,
  `availability_exceptions(starts_at, ends_at, type, reason)`
- `booking_configs(variant_id unique, duration_minutes, buffer_minutes, assignee_mode, collaborator_id,
max_advance_days, min_lead_hours, reschedule_cutoff_hours)`
- `bookings(booking_number unique, cart_item_id nullable unique, order_id, order_item_id, variant_id, user_id, customer_email/name,
collaborator_id, scheduled_start_at, scheduled_end_at, duration_minutes, status, meeting_provider,
meeting_room_name, meeting_url, voice_only_url, notes, reminder_24h_sent_at, reminder_1h_sent_at)`

## Slot generation (`slots.ts`)

Weekly recurrence per collaborator (`dayOfWeek`, `startMinutes`, `endMinutes`), subtracts
`availability_exceptions` windows, skips collisions with existing bookings (`scheduledStartAt/EndAt`),
and honours duration/buffer.

The service loads only **active** weekly rules for the eligible collaborator IDs, as SQL predicates
(`collaborator_availability.is_active = true` plus `inArray` on the target ids); exceptions are scoped
to the same id set and the requested range. An empty target set short-circuits before the evaluator,
so an inactive-only schedule contributes no slots and cannot create a hold (ISS-301).

## Reservation and lifecycle

- `0021_booking_valid_time_range.sql` is a **contract migration**: it requires a positive scheduled window and prevents half-open time-range overlaps for `pending` / `confirmed` bookings assigned to the same collaborator. Adjacent sessions are allowed; completed/cancelled sessions do not occupy the exclusion range. Its deployment is gated from automatic expand releases because legacy builds do not translate the new database refusal to the booking-conflict response. Deploy compatible application code first, then apply 0021 in the approved maintenance window; do not roll back to a build that cannot translate the named constraint violation.
- Availability generation is bounded by the exact requested UTC window, including the requested UTC date when revalidating a slot around midnight. Reservation rejects a duration that differs from the variant's configured duration before loading availability, resolves explicit collaborator IDs to their canonical database value, and revalidates explicit and automatic assignments alike.
- `reserveSlotForCheckout` inserts a `pending` booking holding the slot; a sweep cancels `pending` rows older
  than 15 minutes (`processExpiredPendingBookings`, called from `/api/jobs/process`). The sweep selects
  a bounded batch of pending rows with no order or a `cancelled` order, takes the cart → booking lock
  order, and rechecks status, order link and age inside the transaction. A confirmation that lands
  between selection and write therefore survives; a hold linked to a `pending_payment` order is not
  released (ISS-301). The sweep updates only `status` and `updatedAt`: a sweep-cancelled hold may
  have null `cancelledBy` / `cancelReason`, so consumers must not use those columns to identify it
  (refund cancellations set `cancelledBy: "system"` and `cancelReason: "payment_refunded"`).
- A verified full refund of a `pending_payment` order cancels its pending linked holds in the same
  payment transaction (`releasePendingBookingHoldsForOrder`, `cancelledBy: "system"`,
  `cancelReason: "payment_refunded"`), so the slot is freed immediately. The expiry sweep selects
  pending holds past the hold TTL that have no order or a `cancelled` order; it does **not** select
  holds on `refunded` orders, so waiting for the sweep would never release them. Confirmed or
  completed bookings are never touched by that refund path (#293).
- **Rollback gate (refund-aware readers):** a build that predates #293's `planCheckoutReplay`
  classifies a `refunded` order as settled and would return `already_settled` for its checkout
  replay. Once this release has written `refunded` for a `pending_payment` order, the pre-#293
  build is **not an eligible rollback target**; roll forward or keep the refund-aware reader
  deployed. This gate does not make rollback safe before the first refund is written: a pre-#293
  webhook acknowledges a refund event but leaves its order, stock reservation and booking hold
  pending, and restoring the new build repairs that state only if the refund event is redelivered.
  Keeping the refund-aware webhook active during rollback (or pausing and later replaying refund
  events) is therefore required; restoring the new build alone is not a repair path.
- Slot lookup requires an active variant. Before inserting a `pending` hold,
  `reserveSlotForCheckout` locks the currency profile, then the variant `FOR SHARE`,
  and checks activity, denomination and slot availability again. If retirement wins,
  reject the request; a previously displayed slot is not authorization. A provisional
  appointment is **not** a stock reservation or a guarantee of a successful add.
- The PDP picker passes `bookingNumber` to `addToCartAction`. `cartService` verifies the
  authenticated owner, matching variant and unlinked pending hold within 15 minutes. Each
  booking gets a distinct quantity-one line. Deleting the line clears `cart_item_id`, not the
  booking. The [cart transaction](catalog-inventory.md#cart-writes-before-reservation)
  locks the hold before the variant so retirement between reserve and attach cannot
  strand a verified hold merely by failing the variant lookup first.
- Only a tagged failure inside that transaction **after** ownership and hold validation
  starts compensation. The service re-locks the exact ID and number in a separate
  transaction. It cancels only an unexpired, pending match for the same customer and
  variant with no cart line, order or order item (`cart_add_failed`). Both transports
  report `booking_cart_add_failed`; only `holdReleased: true` confirms release.
  A racing link, expiry or recovery error cannot be treated as a successful release.
  For a lost reply, including uncertain COMMIT, re-read the cart and check the exact
  booking. Never compensate a possible success or automatically book again.
- If another web cart write starts while the picker awaits a reservation, the
  confirmed `bookingNumber` waits for that write to finish. Attempt **attachment**
  once, not reservation again. The wait does not extend the hold or waive validation.
- For a new order, `orderService.checkout` locks the cart before the booking and rechecks
  ownership, age, state and line linkage. A hold on another order is ineligible unless that
  order was cancelled. The order and order-item links commit with the new order.
- [Deferred checkout cleanup](payments.md#consuming-a-checkout-snapshot-290)
  matches the original cart and line UUID, not the variant. A purchased hold
  loses only its cart link (`ON DELETE SET NULL`). A later hold keeps its own
  quantity-one line, customer and pending state, even on repeated cleanup.
  Do not cancel it or attach it to the earlier order.
- A session or browser return is not confirmation. On payment settlement,
  `confirmPendingBookingsForOrder` confirms linked pending bookings and saves meeting links
  in the settlement transaction. Confirmation notices are best-effort after commit.
- `processExpiredPendingBookings` cancels pending holds older than 15 minutes only when
  unlinked from an order or linked to a cancelled one. It selects a bounded batch, takes the
  cart → booking lock order, and rechecks status, order link and age inside the transaction, so a
  confirmation that lands between selection and write survives and a hold linked to a
  `pending_payment` order is not released (ISS-301). The [sweep](../guides/BACKGROUND-JOBS.md)
  removes any linked line in the same transaction. It does not resolve unpaid orders.
- **Rollback gate:** the pre-ISS-280 expiry worker updated by id alone and could release an aged hold
  linked to a payable order, including a hold created after any one-time drain. No fence that the
  legacy build respects exists (the per-collaborator preference is user-editable), so that build is
  **not an eligible rollback target** while booking settlement is possible. Roll forward instead. If
  an emergency rollback is unavoidable, booking maintenance must stay disabled and the release is
  recorded as booking-degraded until the order-aware worker is restored; a released hold is not
  recovered by redeploying the safe worker. See `docs/guides/BACKGROUND-JOBS.md`.
- Reminders: `processUpcomingBookingReminders` sweeps confirmed bookings entering the 24h and 1h windows,
  stamped via `reminder_24h_sent_at` / `reminder_1h_sent_at` (idempotent). Bookings created inside the 1h
  window receive only the 1h reminder.
- State machine: 24h customer-cancellation cutoff and 10-minute collaborator no-show grace
  (`state-machine.ts`, unit-tested).
- Meetings: `jitsi.ts` builds `cs-<sanitized-booking>-<8hex>` rooms, with a voice-only URL carrying
  `startWithVideoMuted=true` and `startAudioOnly=true`.
- Notifications: `booking/email.ts` formats and sends via `emailService.send` (Mailpit locally,
  Resend in production). Lifecycle dispatch (ISS-103): `confirmBookingForOrder` /
  `rescheduleBooking` / `cancelBooking` in `service.ts` send `booking_confirmed` /
  `booking_rescheduled` / `booking_cancelled` best-effort — a send failure is warn-logged and
  never fails the committed state change (same posture as the reminder job). Recipient
  resolution: booking row fields → linked order guest email → order/booking user email.
  Confirming persists the Jitsi `voiceOnlyUrl` so later notifications carry the same links.
  Reminders are still dispatched by `jobs.ts` (cron).

## Cancellation coordinate with cart and payment (#292)

`cancelBooking` is the single writer for _direct_ cancellation (customer, staff, or the
collaborator assigned to the session). It locks in the fixed order
**order → cart → booking**, matching checkout (`cart → booking`) and the payment sweep
(`order → …`), and it decides in this sequence. Two paths deliberately bypass it and have
their own guarantees: terminal payment outcomes call
`releasePendingBookingHoldsForOrder` / `cancelPendingBookingHoldsForOrder` inside the
payment transaction (order lock already held, no cart-line edit in the refund helper),
and the 15-minute expiry sweep flips `status`/`updatedAt` directly under its own lock.

1. **Ownership and terminal check.** `assertBookingOwnership` grants exactly three
   principals: the booking's owner, an `admin`/`owner`, and the collaborator the
   booking is **assigned** to. A different customer's booking number — and a staff
   member who merely holds some other role — is reported as `not_found` (no existence
   leak), because storefront actions forward whatever role the session carries.
   An already `cancelled` booking is an idempotent no-op: cancellation returns the row
   before the transition validator runs, so nothing is re-written, no cart revision is
   bumped, no cart line is touched and no second `booking_cancelled` notification is
   sent. A `completed` booking is **not** a no-op: the
   state machine refuses a customer (`cancel_status` — "can only cancel pending or
   confirmed bookings") while `admin`/`owner` may move it to `cancelled`.
2. **Payable-order guard (AC-02).** A booking linked to an order in
   `pending_payment` is refused with `409 booking_payment_pending` and an
   actionable message. The public message tells the customer to complete or
   abandon that payment; nothing is changed (hold stays `pending`, the cart line
   stays, the reservation stays). This is fail-closed: we never free a slot whose
   payment may still settle. Once the order is paid, cancelled, refunded or released,
   the guard no longer applies. The guard is a **customer** rule — `admin`/`owner` may
   cancel such a hold deliberately, and settlement then records
   `paid_without_confirmable_booking` instead of re-confirming it. A customer inside the
   24-hour cutoff is refused earlier, with `booking_conflict`. And "abandon the payment"
   is not a release guarantee: an ambiguous payment outcome keeps the hold until there is
   definitive evidence or an operator resolves it.
3. **Cart-line removal (AC-01).** An unordered hold that owns a cart line
   (`bookings.cart_item_id`) has exactly that line deleted inside the same
   transaction, which nulls the FK and bumps the cart revision. The delete is gated by
   `mayEditCart`: the booking's owner **or** an `admin`/`owner`. So an administrator
   cancelling an unordered linked hold **does** remove the customer's matching cart
   line (the booking row stays as the audit record). An assigned collaborator passes the
   ownership check but is then refused by the transition validator for a `pending` hold
   ("collaborators can only update confirmed bookings"), so the booking stays `pending`
   and the cart is not edited.
   Only one line, only when it is still the booking's own line; unrelated lines and the
   cart's currency are untouched. A cart that would become empty stays as an empty cart
   — it is not silently deleted.
4. **Audit record (AC-03).** The `bookings` row is retained with `status`,
   `cancelledBy`, `cancelReason` and timestamps; it is never deleted. That row is
   the only evidence that the session existed, so downstream readers must handle a
   cancelled row whose `cartItemId` is now null.

At settlement, `hasUnfulfilledLinkedBooking` asks whether **any** linked booking is
still `pending` (or otherwise unfulfilled) — a confirmed sibling never masks a
cancelled one, which is what makes `paid_without_confirmable_booking` fire when part of
a multi-session order could not be booked.

Audit reasons are written by the path that ends the hold, and only those paths:
`payment_not_completed` (a definitive no-payment outcome for the linked order),
`payment_refunded` (a verified full refund of a pending order, written by
`releasePendingBookingHoldsForOrder`), `cart_add_failed` (provisional hold compensated
after a cart write failed), and `customer_cancelled` /
`customer_cancelled_with_cart_line` from `cancelBooking`. The 15-minute expiry sweep
sets `status` and `updatedAt` only, so an expired hold with no prior reason keeps a
**null** `cancelReason` — do not expect `checkout_expired` there. Terminal payment
states and the sweep share the same guard: a hold linked to a `pending_payment` order is
never released.

**Late payment evidence (AC-04).** If a signed provider event proves funds were
collected _after_ the hold was released, the order keeps its `cancelled` status, the
payment row keeps its money evidence, and the conflict is recorded once as
`orders.metadata.settlementConflict = { reason: "paid_after_cancellation", … }` with an
error log. The booking is **not** re-confirmed, the slot is **not** re-reserved, and no
inventory is resurrected. A paid order whose hold can no longer be confirmed is
recorded the same way with `paid_without_confirmable_booking`. Operators reconcile it
by hand; the system never guesses.

## Per-user booking preference (ISS-216)

The existing `collaborator_profiles.is_accepting_bookings` column is the per-user
booking preference; it defaults to true and is not a global store switch.

- **Off:** the user's **My Sessions** and **My Calendar** links are hidden and
  those routes redirect to `/admin`; the collaborator dashboard hides its My
  Sessions, My Calendar, and Accepting bookings cards. The user is excluded from
  the availability query and from explicit `collaboratorId` reservations. The
  staff **Sessions** screen, the admin dashboard KPIs, and owner governance are
  unchanged for admins.
- **On:** the surfaces return. Existing bookings are preserved; cancel and
  reschedule remain available so a customer can wind down.
- **Toggle:** My Profile hosts the always-reachable checkbox (My Calendar also
  has one). A presence marker distinguishes an unchecked box (turn off) from an
  omitted control (preserve the stored value). The label/help state the
  availability effect.
- **Public booking:** `/api/v1/booking/slots` reflects the remaining available
  collaborators; it returns no slots when nobody is available. An explicit
  collaborator who is off is rejected, never silently reassigned.

## Headless API (ADR-031)

`GET /api/v1/booking/slots` is public. `POST /api/v1/booking/reserve` requires a Bearer or
cookie session. Attach the number using `POST /api/v1/cart`, then check out as the same
customer. See the [API example](../guides/HEADLESS-API.md#booking-slots--hold--checkout).
Account cancellation/reschedule routes verify booking ownership before calling the state machine.

## Scheduling requirement

No in-process scheduler. An external cron must call `POST /api/jobs/process` with
`Authorization: Bearer $CRON_SECRET`; production fails closed (503) when `CRON_SECRET` is unset.
See `docs/guides/BACKGROUND-JOBS.md`.

## Tests

`tests/unit/booking-slots.test.ts` (2), `tests/unit/booking-state-machine.test.ts` (3),
`tests/unit/jitsi.test.ts` (3), `tests/integration/booking-engine.test.ts` (1),
`tests/integration/booking-cancellation.test.ts` (7 — AC-01…AC-04 with real
PostgreSQL: single-line removal, payable-order refusal, terminal cancellation,
settlement confirmation, late success, definitive failure, ownership isolation),
`tests/integration/booking-cart-cutover.test.ts` (3 — the pre-0028 unlinked line,
the linked line, and reserve-then-add),
`tests/integration/booking-expiry.test.ts` (1), `tests/integration/booking-reminders.test.ts` (1),
`tests/integration/booking-email.test.ts` (2 — Mailpit delivery for confirm/reschedule/cancel +
recipient precedence, ISS-103).
See `tests/unit/{booking-slots,booking-state-machine,jitsi}.test.ts` and
`tests/integration/{booking-engine,booking-expiry,booking-reminders,booking-email,headless-api}.test.ts`.
The [transport tests](../../tests/integration/cart-transports.test.ts) also cover a
blocked reservation, competing attachments, expiry, failed release and lost COMMIT
acknowledgements. The settlement fixtures exercise local application behavior, not a live payment provider.

## Query windows and counts (ISS-203, ISS-302)

The collaborator service's `getCollaboratorSessions` accepts optional `status`,
`from`, `to`, `limit`, `offset`, and `includeTotal`. The window is a
**containment** filter: `from` is an inclusive lower bound on `scheduledStartAt`,
`to` an inclusive upper bound on `scheduledEndAt`. It orders `scheduledStartAt`
then ID descending and retains collaborator scope. The headless route forwards
the same parameters the admin route accepts, and `meta.count` is the filtered
total read from the same repeatable-read snapshot as the page. Pages keep the
count-free `PAGE_SIZE + 1` lookahead.

The admin sessions route instead sorts scheduledStartAt ascending for upcoming
and descending otherwise, with ID ascending as the unique tie-breaker. Admin browse routes request 26 rows (25 plus lookahead)
and apply offsets server-side, preserving filters and deterministic ID tie-breakers.
This is not a new scheduling or lifecycle rule. Weekly availability is a complete
seven-day editor, not a paginated browse list; never page away editable weekdays.

Booking actions return fixed messages for unexpected errors and typed public messages for expected failures; provider/database exception text is not returned.

### Terminal cancellation lock ordering

Checkout compensation and definitive-failure webhooks cancel pending booking
holds and detach their cart lines before releasing inventory reservations, within
the same transaction. Their relevant lock order is order → cart → booking →
stock, avoiding inversion with cart edits that lock cart before stock. A stock
release error rolls back the booking/cart changes and order cancellation too.
