# ADR-008: Cart and Guest Checkout

- **Status:** Accepted
- **Context:** Support seamless shopping for anonymous visitors and authenticated customers.
- **Decision:** Anonymous visitors receive an encrypted session cart cookie. On login, guest items automatically merge with user's DB cart.
- **Consequences:** High conversion for guest users while maintaining state persistence upon account creation. The localized shell and cart mutations project a safe server snapshot with a monotonic per-cart revision; the browser serializes writes, ignores stale same-cart replies, and uses cross-tab signals only to request a cookie-scoped refresh. Client storage and broadcast messages never become a source of cart prices, quantities, or session identity. Checkout stays blocked until the displayed snapshot is synchronized and the active-currency shipping policy is available.

## Implementation gap — #275 / #276

The decision above is not evidence of a login merge. The current web cart
uses an opaque guest session identifier in an HTTP-only cookie, not an
encrypted cart payload. The cart page and web actions continue to use that
cookie when signed in. `mergeGuestCart` exists but has no login caller in
`src/`. The API instead resolves an authenticated user's cart first and
honors a supplied `X-Cart-Id` for anonymous carts only, before falling back
to a guest cookie. See the [request resolver](../../src/app/api/v1/_lib/cart.ts).
Do not send a private guest session identifier in a browser cart snapshot or
change these ownership boundaries as a side effect of drawer reconciliation.

## Session receipts and concurrent writes (#285)

The web client establishes the cookie **before** the first add. It uses Web Locks
where available to serialize cookie installation between new tabs. Opening a
basket or checking a stale line does not initialize one. Guest lookup requires
`user_id IS NULL`. Keep the cookie opaque, including case. Only the guest **cart
UUID** returned by v1 can be used as `X-Cart-Id`; treat it as a private capability.
Authenticated API requests ignore guest selectors. The v1 GET bootstrap and
legacy DELETE behavior are separate from these web reads (#304).

The [shared projection](../../src/modules/cart/snapshot.ts) exposes saved line IDs,
resolved option references and prices, not the guest cookie or internal booking
ID. Only v1 adds cart and user IDs. Load the current receipt again after a write,
including a refused write or missing reply: that operation's snapshot may already
be stale. Tabs exchange invalidations, not lines. Do not repopulate a session
from browser storage or infer removal from a confirmation URL.

For creation and merge see [cart locking](../domains/catalog-inventory.md#cart-writes-before-reservation).
This coordinates participating writers; it is not a uniqueness migration for
historical duplicates or an exactly-once guarantee for repeated POSTs.

## Checkout replay (#289)

The order key describes a basket, not a buyer. Before returning an existing
order or resuming a provider session, [match the buyer](../domains/identity-auth.md#checkout-replay-289).
A change of account or transition between guest and account checkout does
not transfer an order or confer a signed confirmation proof.

A quantity change creates a different attempt key even when it overlaps the
first order. The per-order dispatch lease cannot prevent a second reservation
on that new key. For web and v1 checkout, claim the existing line UUIDs in
the order transaction (`cart_items.checkout_order_id`, expand 0034). Check
those order IDs under the cart lock, not a search over order history. Editing
quantity preserves the claim. A cancelled order releases its claim logically;
a new attempt may replace it. Refuse to merge a claimed guest source into
another cart. This adds one write per checkout batch, not a lock across HTTP.
See [mixed-version limits](../guides/DATABASE-MIGRATIONS.md#checkout-line-claims-0034).

After session persistence or settled recovery the server [consumes purchased units](../domains/payments.md#consuming-a-checkout-snapshot-290)
by original line UUID. A positive remainder gets a fresh UUID even for identical
options. On a confirmation or revisit, read the basket again. Never interpret
`placed=1` as permission to clear it or a stale UUID as a replacement line.