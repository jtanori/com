# ISS-217 — Admin pagination: measure and bound deep-offset query work

> Planning draft for [#144](https://github.com/jtanori/com/issues/144). The GitHub issue remains the
> system of record (ADR-037); this file records the implementation plan and decision points.

- **Epic:** EPC-013 (Operational Maturity & Hardening); the work originates from ISS-203 / EPC-014.
- **Source:** #144, PR #141 CodeRabbit architecture review.
- **Dependency:** PR #141 (`arena/54afbce6-com`) must merge first; it introduces
  `src/app/[locale]/admin/_pagination.tsx`, which this plan extends.
- **Baseline:** `main@6c67d45`; PR #141 reviewed at `9ebce9f8`.

## Problem

PR #141 correctly replaced silent caps with paginated SQL windows, but every full browse list uses:

```ts
PAGE_SIZE = 25;
LIMIT 26 OFFSET (page - 1) * 25;
pageNumber(value); // accepts 1..1,000,000
```

At the maximum accepted page, `OFFSET` is 24,999,975. A `LIMIT` bounds the returned rows; it does
not bound the rows PostgreSQL must scan, sort, join, or discard before reaching the offset. The risk
is a verified code-level risk, not a measured production incident yet: no large-dataset
`EXPLAIN`/latency/load experiment has been run.

This issue owns the scale investigation and the policy. It is not a reason to reopen the AC-02
correctness work in PR #141.

## Current inventory

| List | Sort | Filters / joins | Relevant existing indexes |
|---|---|---|---|
| products | `createdAt DESC, id DESC` | q, type, archived; nested variants + inventory | category, slug |
| orders | `createdAt DESC, id DESC` | q, status; left join users | userId, orderNumber |
| customers | `users.createdAt DESC, id DESC` | role customer, email q | unique email |
| users | `createdAt DESC, id DESC` | — | unique email |
| inventory | `sku ASC, id ASC` | nested product/stock | variant PK, product, sku |
| jobs (recent + failed) | `createdAt DESC, id DESC` | status failed for one pager | `(queue, status)` |
| sessions/bookings | `scheduledStartAt DESC, id DESC` | when/status/collaborator/from/to | collaborator/start, status/start, user, email, order |
| newsletter | `createdAt DESC, id DESC` | — | lower(email) unique |
| deliverables (generated + failed) | `createdAt DESC, id DESC` | two independent pagers | orderId, userId |
| contact | `createdAt DESC, id DESC` | status | `(status, createdAt)`, email |
| customer history | orders/bookings/deliverables | three independent pagers | per-table child indexes |
| my-orders / my-sessions | collaborator-scoped | assignment scope | user/collaborator indexes |
| my-calendar exceptions | `startAt DESC, id DESC` | fixed weekly editor | collaborator/start |

Search is `ILIKE '%term%'`; no B-tree index serves it. The admin API endpoints
(`src/modules/api/admin-orders.ts`, `admin-products.ts`, `admin-sessions.ts`) also accept unbounded
offsets, but they are outside #144's stated UI scope; file a follow-up unless the owner expands scope.

## Scope

- Measure representative large datasets and record the query-work/latency budget.
- Choose and implement a cost-bounding strategy for every full admin browse list.
- Preserve access to all records; no silent truncation.
- Preserve deterministic order, filters, independent pagers, locale, authorization, and the
  route-owned `AdminDataTable` footer contract.
- Add indexes only with measured justification and migration review.
- Add query-plan, pagination, and browser evidence; update the docs and ADR.

## Out of scope

- Public storefront CDN/ISR/caching (ISS-162).
- Broad admin redesign or changing the IA.
- Weakening authorization or caching private results across users.
- Benchmarking production/shared data.
- Refactoring the dashboard previews, order-detail constituents, product editors, or finite
  settings lists that `ISS-203-LIST-INVENTORY.md` explicitly excludes.
- The separate sign-in issuance race and public catalog pagination.

## Measurement plan (AC-01)

### Environment

- Prefer the normal local Docker PostgreSQL 16 on **5433**; run `npm run doctor`.
- Use a dedicated database such as `commerce_pagination_bench`; never a shared/development/production
  database. If Docker is unavailable, use the documented sandbox PostgreSQL and record the version
  and hardware difference.
- Record PostgreSQL version, CPU/RAM, row counts, data distribution, and seed/query commands.

### Dataset

Seed reproducible synthetic data, approximately:

| Table | Target rows |
|---|---|
| orders | 1,000,000 |
| jobs | 1,000,000 |
| deliverables | 1,000,000 |
| bookings | 1,000,000 |
| users | 250,000 |
| products / variants / inventory | 250,000 each |
| contact_messages | 250,000 |
| newsletter_subscribers | 250,000 |

Use deterministic distributions: status mix, createdAt spread over two years, searchable tokens with
a known match rate, parent rows for every FK, and enough equal-sort-key rows to prove the `id`
tie-breaker. Run `ANALYZE` (and `VACUUM` where appropriate) after seeding. Keep large data outside
Git; commit only a compact, guarded seed/benchmark script if needed.

### Queries

For each full browse list, capture `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON)` at:

- page 1, 100, 1,000, 10,000, 40,000, and the valid extreme 1,000,000;
- no filter, status filter, search filter, collaborator scope;
- independent pagers separately (jobs failed/recent, deliverables generated/failed, customer
  histories);
- current indexes, then candidate indexes.

Record plan nodes, Seq Scan vs Index Scan, sort method/space, rows removed by filter, shared
hit/read blocks, planning/execution time, and index size/build time.

### Proposed budget

Record the final numbers in #144; the initial proposal is:

- cursor page p95 < 100 ms at 1M rows on the benchmark host;
- no Seq Scan or full Sort on the base browse table for an indexed unfiltered page;
- bounded shared buffers proportional to the page, not the offset;
- search p95 < 300 ms with the chosen index;
- no query growth proportional to `page * PAGE_SIZE`.

The owner may adjust the budget; it must be agreed before implementation and recorded with hardware
assumptions.

## Policy decision (AC-02)

### Recommended: keyset/cursor pagination for all full browse lists

- Keep `PAGE_SIZE = 25` and fetch 26 for lookahead.
- Cursor is an opaque, validated `(sortKey, id, filterKey)` token; the query uses a row-value
  comparison with the same filters, not `OFFSET`.
- `after` fetches the next page; `before` fetches the previous page by reversing the order and
  reversing the returned rows.
- Keep a user-facing page ordinal for display only; never use it as an SQL offset.
- Independent pagers keep independent cursor parameters (`page`/`failedPage` →
  `after`/`failedAfter`/`before`/`failedBefore`, etc.).
- Changing a filter resets cursors.
- Beyond-last returns the existing empty state plus a previous link.
- Old `?page=N` links without a cursor either start at page 1 with a clear notice or use a small,
  hard-capped compatibility offset. They must not fall back to an unbounded offset.
- Keep authorization and query ownership in routes; the cursor helper is pure.

### Alternatives

1. **Bounded offset with a hard page cap** and an explicit “refine filters” restriction. Simpler, but
   changes reachability and needs owner approval.
2. **Hybrid** offset for the first N pages, cursor after. More code and two policies to test.
3. **Advisory query-work budget** (statement timeout/lock timeout). Does not by itself bound scan
   work; use only as a defensive limit.

Search needs separate treatment: if `ILIKE '%term%'` cannot meet the budget, evaluate `pg_trgm` GIN
indexes. A Postgres extension is an architectural dependency; add an ADR and migration review before
adopting it. If it is rejected, restrict search semantics or accept a measured, explicit limit.

## Implementation plan (AC-02/03/04)

1. Add a cursor/pagination helper beside `_pagination.tsx`:
   - encode/decode/validate cursor;
   - sort-direction helpers;
   - filter-key comparison so a cursor cannot cross filter sets;
   - link builder preserving filters, locale, and independent pagers;
   - remove the 1,000,000 page ceiling from the query path.
2. Migrate in batches, proving one high-volume list first:
   - **A:** orders, products, customers, users.
   - **B:** jobs, deliverables, sessions, contact, newsletter, inventory.
   - **C:** customer histories, my-orders, my-sessions, calendar exceptions.
3. Preserve the existing unique `id` tie-breaker and deterministic order; test equal sort keys and
   concurrent inserts.
4. Preserve filters, reset behavior, locale, empty/error/loading states, and the route-owned
   `AdminDataTable` footer contract.
5. Keep authorization, collaborator scoping, and revenue-field filtering in routes/services; never
   move them into the pagination helper.

## Index plan

Add indexes only after the measurements justify them. Candidate set:

- `orders (createdAt, id)`, `(status, createdAt, id)`
- `products (createdAt, id)`, `(productType, isArchived, createdAt, id)`
- `users (role, createdAt, id)`
- `jobs (createdAt, id)`, `(status, createdAt, id)`
- `deliverables (createdAt, id)`
- `bookings (scheduledStartAt, id)`, plus `id` in the existing status/collaborator composites
- `contactMessages (status, createdAt, id)`
- `newsletterSubscribers (createdAt, id)`
- `productVariants (sku, id)` for inventory
- trigram GIN indexes only if search measurements require them

For each index, record the plan improvement, index size, build time, and write cost. Add via Drizzle
schema plus generated migration, with `README.md`, `DOMAIN-MAP.md`, and schema comments per ADR-030.
Document lock/concurrent-index strategy for large tables.

## Test and evidence plan (AC-05)

- **Unit:** cursor codec, invalid/tampered/filter-mismatched cursors, page ordinal, filter reset,
  independent pagers, SQL shape contains no offset, deterministic tie-breaker, beyond-last.
- **Integration (real PostgreSQL):** seed a moderate dataset (e.g. 50k–100k rows) and assert
  disjoint/complete pages, equal sort keys, deep cursor, filters, collaborator scope, money opacity,
  and concurrent-insert behavior. Add plan-shape assertions (no Seq Scan/Sort on the indexed base
  table) rather than flaky timing assertions; keep the full benchmark as recorded evidence.
- **E2E:** next/previous, deep navigation, filter reset, beyond-last recovery, independent pagers,
  locale, and existing error/loading contracts.
- **Standard gates:** typecheck, lint, unit, integration, build, Playwright, `catalog:check`.
- **Evidence:** before/after plans and timings, seed/query commands, row counts, PG version/hardware,
  decision memo, test output, CI links.

## Documentation

- `docs/specs/ADMIN_SPEC.md`: pagination policy, page size, cursor semantics, filter reset,
  independent pagers, explicit exceptions.
- `docs/planning/ISS-203-LIST-INVENTORY.md`: update each list with the selected strategy.
- `docs/architecture/DOMAIN-MAP.md` and `src/infrastructure/db/schema.ts`: index rationale.
- New ADR (next free number) for cursor pagination and query-work bounds; include the trigram/index
  policy if adopted.
- `docs/planning/ISSUES.md`: this plan is tracked as `ISS-217` / #144.
- GitHub #144: measurement table, decision, before/after plans, CI links. Do not close until CI is
  green and evidence is attached.

## Risks and open decisions

- **UX:** cursor pagination changes deep-link/page-number behavior; confirm the page-ordinal approach
  and old-link policy.
- **Index cost:** composite indexes add write amplification and migration time; only add with
  measured benefit.
- **Search:** `ILIKE` may require `pg_trgm`; confirm whether an extension is acceptable.
- **Concurrency:** keyset is stable under inserts, but equal sort keys and filter changes need tests.
- **Scope:** confirm whether admin API offset endpoints are a follow-up or included.
- **Budget/dataset:** confirm ~1M rows/table and the 100 ms/300 ms target.

## Completion checklist

- [ ] Baseline offset measurements captured on a disposable database.
- [ ] Policy decision recorded in #144 with evidence.
- [ ] Cursor policy implemented for every full browse list without silent truncation.
- [ ] Indexes added only with measured justification and migration review.
- [ ] Unit, integration, query-plan, and browser evidence attached.
- [ ] Auth, collaborator scope, and revenue opacity preserved.
- [ ] Docs/ADR updated; standard CI green; no tests or gates weakened.
