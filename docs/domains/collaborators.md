# Domain: Collaborators & RBAC Isolation

Sources: `modules/collaborators/service.ts`, `modules/auth/permissions.ts`,
`app/actions/portal.ts`, `app/[locale]/admin/**`.

## Roles and capabilities

`modules/auth/permissions.ts` defines four roles:

- `customer`: no portal capabilities.
- `collaborator`: portal access, assigned orders, own schedule and session conduct.
- `admin`: staff operations including assignment, catalog, inventory, users, jobs and settings.
- `owner`: admin capabilities plus `legal:manage` and `owners:manage`. The currency page
  and profile write require `legal:manage`; `settings:manage` alone is insufficient.

Server actions call `assertCan(actor, capability)`; admin routes are additionally guarded by the admin layout.

## Revenue opacity (non-negotiable)

Collaborator queries return **operational fields only** and are scoped to assigned orders/bookings.
No `subtotalInCents`, `totalInCents`, tax, or store revenue. This is documented in
`collaborators/service.ts` and enforced by `tests/integration/collaborators.test.ts`.

## Headless API (ADR-031)

`/api/v1/admin/*` enforces the same capability matrix server-side
(`requireApiUser()` + `requireCapability()`). Collaborator order list/detail responses are built
from `getAssignedOrdersForCollaborator()` and contain no monetary keys (recursively asserted by
`tests/integration/headless-api.test.ts`). Product, inventory, and session-reassignment endpoints
require admin-only capabilities and return `403` for collaborators. In particular,
assignment does not grant `catalog:manage` to detach an image, `jobs:manage` to
retry cleanup, or `settings:manage` to refresh runtime configuration.

## Profile and availability

`collaborator_profiles(display_name, bio, timezone, is_accepting_bookings)`;
weekly windows in `collaborator_availability`; exceptions in `availability_exceptions`.
Automatic and explicit slot assignment require an active user accepting bookings.
An available specialist does not make a retired variant bookable. The
[provisional hold](booking.md#reservation-and-lifecycle) blocks overlapping sessions
but does not establish payment or grant access to order totals. A cart rollback can
release that exact unlinked hold, not the specialist's other appointments.
[Consuming a purchased cart line](payments.md#consuming-a-checkout-snapshot-290)
does not cancel the appointment or assign a later hold to that order. Do not
expose shopper cart receipts in the collaborator portal.

`ensureCollaboratorProfile()` is a write path: it inserts the profile and seeds
five Mon–Fri availability windows when none exist. Portal pages call it only
after `requirePortalPage()` has checked `bookings:manage_own_schedule`, so a
denied request creates no rows (ISS-315).

## Tests

`tests/unit/permissions.test.ts` (3), `tests/integration/collaborators.test.ts` (2).

## Query windows and counts (ISS-203, ISS-302)

Assigned-order and assigned-booking lists are scoped, filtered, searched, and paged in
SQL. The collaborator id, optional status, optional search, `limit`, and `offset` are all
query predicates; neither list loads the full set into memory.

- Orders search `order_number` and the shipping recipient name. The name match is an
  `EXISTS` against `order_addresses`, so an order with several address rows appears
  once. `%` and `_` in a search term are literal.
- Sessions accept the same `status`, `from`, and `to` window as the admin list: `from`
  compares `scheduledStartAt`, `to` compares `scheduledEndAt`.
- `meta.count` is the total number of rows matching the filters on both the admin and
  collaborator branches, not the page length. Pages that only need "is there another
  page?" keep their `PAGE_SIZE + 1` lookahead and do not run a count.
- Orders sort by `createdAt` then `id` descending, backed by
  `idx_orders_assigned_created_id`; bookings sort by `scheduledStartAt` then `id`.
- Weekly availability remains a complete seven-day editor, not a paginated list.

Booking assignment and activation can be refused when the active-session exclusion would be violated. The staff Sessions forms report this conflict inline and leave the stored assignment/status unchanged; unrelated persistence failures remain generic and do not expose database details.

Expected collaborator order denials use typed public error contracts, without exposing database exception details.
