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
release that exact unlinked hold, not the specialist's other appointments. Do not
expose shopper cart receipts in the collaborator portal.

## Tests

`tests/unit/permissions.test.ts` (3), `tests/integration/collaborators.test.ts` (2).

## Admin query windows (ISS-203)

Assigned-order, assigned-booking and availability-exception list services accept an
optional window, defaulting to limit 2,147,483,647 and offset 0 for existing callers.
Admin browse routes request 26 rows for 25 visible rows plus lookahead. Orders sort
by createdAt then ID descending; bookings by scheduledStartAt then ID descending;
exceptions by startsAt then ID descending. Assignment predicates remain in SQL
before limit/offset, and collaborator results retain operational-only money opacity.
Weekly availability remains a complete seven-day editor, not a paginated list.

Booking assignment and activation can be refused when the active-session exclusion would be violated. The staff Sessions forms report this conflict inline and leave the stored assignment/status unchanged; unrelated persistence failures remain generic and do not expose database details.

Expected collaborator order denials use typed public error contracts, without exposing database exception details.
