# ADR-008: Cart and Guest Checkout

- **Status:** Accepted
- **Context:** Support seamless shopping for anonymous visitors and authenticated customers.
- **Decision:** Anonymous visitors receive an encrypted session cart cookie. On login, guest items automatically merge with user's DB cart.
- **Consequences:** High conversion for guest users while maintaining state persistence upon account creation. The localized shell and cart mutations project a safe server snapshot with a monotonic per-cart revision; the browser serializes writes, ignores stale same-cart replies, and uses cross-tab signals only to request a cookie-scoped refresh. Client storage and broadcast messages never become a source of cart prices, quantities, or session identity. Checkout stays blocked until the displayed snapshot is synchronized and the active-currency shipping policy is available.
