# ADR-008: Cart and Guest Checkout
- **Status:** Accepted
- **Context:** Support seamless shopping for anonymous visitors and authenticated customers.
- **Decision:** Anonymous visitors receive an encrypted session cart cookie. On login, guest items automatically merge with user's DB cart.
- **Consequences:** High conversion for guest users while maintaining state persistence upon account creation.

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
