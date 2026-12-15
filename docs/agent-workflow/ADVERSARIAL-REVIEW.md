# Phase 3: Adversarial review checklist

Use the [self-review tiers and cap](SELF-REVIEW.md). Author inspection applies to
both tiers; an author reread is not an independent review.

Before opening a PR or pushing an update, switch from author to reviewer. Run
`git diff --stat`, `git diff --cached --stat`, `git status --short` and
`npm run review:diff`. Inspect the actual patches and new files, not just stats.
For committed changes also run `git diff <base>...HEAD` and
`npm run review:diff -- <base>` with the declared base ref or SHA. The latter
compares the index to the merge base (default without a ref: HEAD). The scanner
also checks unstaged additions against the index and non-ignored untracked files.
Inspect the committed diff separately if pending edits reverse a committed change.

Answer applicable questions with evidence or findings. For light changes group
unaffected areas under one reasoned N/A rather than answering each separately.
Try to disprove each acceptance criterion with a negative or concurrent case.
Fix defects and repeat affected checks before the applicable [completion checks](VERIFICATION-STANDARD.md).
In non-test source the scanner blocks added `console.log` and `debugger` and
warns on `console.warn`, `console.error` and direct client environment access.
Keep necessary sanitized diagnostics; warnings never permit sensitive output.
The scanner also blocks Playwright sleeps in E2E code. It can match
comments and miss aliases, multiline calls or transitive imports. It is not proof
of safety. Inspect every hit. For a proven false positive (e.g. a quoted example),
record the file, line and explanation instead of changing correct code to satisfy
an expression. Do not waive real defects or verification gates. Never paste secrets
into review notes.

## A. Scope & Hygiene (General)

- [ ] Does `git diff` contain _only_ files required by the issue? (No drive-by refactors).
- [ ] Are there any `console.log`, `TODO`, or commented-out code blocks left behind?
- [ ] Did the agent accidentally modify `package-lock.json` or `schema.ts` when it shouldn't have?

## B. Next.js & React Boundaries (App Router)

- [ ] **Secret Leakage:** Are any `process.env.SECRET_KEY` or database URLs imported into a Client Component (a file with `"use client"` or imported by one)?
- [ ] **Server/Client Serialization:** If a Server Component passes props to a Client Component, is the data strictly serializable (no Dates, Map/Set, or functions)?
- [ ] **Data Fetching:** Is the agent fetching data in a Server Component when possible, rather than creating unnecessary client-side `useEffect` waterfalls?

Use plain DTOs as a conservative review target, not a claim that React Flight
cannot serialize Date, Map, Set or Server Function references.

## C. Auth, Authorization & DTOs (Custom Sessions)

- [ ] **Independent Auth Checks:** Does every newly added Server Action and Route Handler call `requireApiUser()` or check `can(...)` independently? (Do not rely on the page layout to protect a mutation).
- [ ] **Collaborator Financial Restrictions:** If a collaborator accesses an order, is the SQL query _scoped_ to omit `totalInCents` / `subtotalInCents`? Or is it omitted from the DTO/JSON response? (Hiding it in the UI is a critical failure).

For protected operations verify both identity and permission, including assignment
scope in the query and financial redaction across all response paths. For public,
job and webhook endpoints document the intended access policy and applicable
validation instead of blindly adding a user session requirement.

## D. Payments (Stripe / Conekta / Webhooks)

- [ ] **Raw Body Webhooks:** If touching webhook route handlers, is the raw request body (`req.text()`) used for signature verification before parsing the JSON?
- [ ] **Idempotency:** Is the `processed-event ledger` checked to prevent double-charging or double-fulfilling orders on duplicate webhook deliveries?
- [ ] **State Transition Safety:** Are order state transitions atomic (e.g., using a DB transaction) so that an order cannot be marked "Paid" while the inventory deduction fails?

Check outbound idempotency keys separately from inbound deduplication. Exercise
concurrent retries, stale events, mismatched amounts/currencies and partial failures.

## E. Database (Drizzle / Neon)

- [ ] **Schema Authority:** Does the code align perfectly with `src/infrastructure/db/schema.ts`? (No guessing column names).
- [ ] **Migration Safety:** If a migration was generated, does it drop tables/columns? If so, does it use an expand-and-contract pattern to avoid breaking the previous deployment?
- [ ] **Pooled vs. Direct Connections:** Are runtime queries using the pooled connection, and migrations/admin tasks using the direct connection (`DIRECT_DATABASE_URL`)?

Check `src/infrastructure/db/urls.ts`: `DATABASE_URL_UNPOOLED` takes precedence
over `DIRECT_DATABASE_URL` for migrations. Inspect existing-row and rollback behavior.

## F. Testing & Evidence

- [ ] **No Silent Mocks:** Did the agent mock `fetch` to bypass testing the actual Stripe webhook signature logic, or did they use signed payload fixtures?
- [ ] **Playwright Stability:** If E2E tests were added/updated, do they use semantic selectors (`getByRole`, `getByTestId`) instead of fragile CSS selectors? Are there hardcoded `waitForTimeout()` sleeps that should be replaced with deterministic assertions?

Separate outbound HTTP unit doubles from signed handler and real database evidence.
Record retries, skips, setup failures and provider behavior not exercised. Continue
with [PR triage](PR-TRIAGE.md) only after reviewing the whole batch.
