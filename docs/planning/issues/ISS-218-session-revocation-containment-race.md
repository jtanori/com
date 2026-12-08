# ISS-218 — AUTH-SESSION-REVOCATION-RACE: Contain already-authorized session revocation actions

> Planning draft for [#145](https://github.com/jtanori/com/issues/145). The GitHub issue remains the
> system of record (ADR-037); this file records the implementation plan and decision points.

- **Epic:** EPC-03 (Identity, Authorization & Security); follow-up to ISS-213 / #125.
- **Source:** #145, PR #140 CodeRabbit review.
- **Dependency:** PR #140 / `main@6c67d45`; ISS-212 signed sessions and ISS-213 revocation/audit
  controls are already landed.
- **Disposable DB:** `tests/helpers/disposable-database.ts` already creates a test-owned local
  database and runs real migrations.

## Problem

`revokeSessions` checks the caller's captured role **before** its delete transaction:

```ts
assertCan(actor, "users:manage");
return database.transaction(async (tx) => {
  // target exists?
  const deleted = await tx.delete(sessions)...;
  await tx.insert(adminAuditLog)...;
  return deleted.length;
});
```

`src/app/actions/portal.ts` resolves the actor and checks `users:manage` before calling it. Nothing
re-reads the presented session, the current database role, or `isActive` inside a coordinated critical
section. A request admitted before containment can therefore execute a global or per-user delete
afterward, including sessions established during recovery. The global revocation can also delete
sessions created during recovery if it was already in flight.

This is not an anonymous authorization bypass: the request was already authorized. It is a
linearization/containment gap. It is also distinct from the documented login-issuance race (a sign-in
already in progress may create a session after global revocation). Do not claim either race is fixed
by fixing the other.

## Current code map

| Path | Relevant behavior |
|---|---|
| `src/app/actions/portal.ts` | `getCurrentUser()` + `assertCan(..., "users:manage")` outside the transaction; calls `revokeSessions(actor, target?)` |
| `src/modules/auth/session-security.ts` | `revokeSessions` re-checks the captured role only; transaction deletes sessions and inserts the audit row |
| `src/modules/auth/service.ts` | `getCurrentUser` verifies the cookie through `inspectSessionToken`; returns the DB role at admission |
| `src/modules/identity/service.ts` | `sessionLookupKey` and signed-token helpers; `sessions.expiresAt` |
| `src/modules/authorization/owner-governance.ts` | `changeUserRole` locks `owner_governance`, checks the last owner, updates role, audits |
| `src/infrastructure/db/schema.ts` | `sessions` and `users` have no containment/epoch column |
| `tests/integration/session-revocation.test.ts` | Happy-path revocation, audit rollback, rejection signals; no deterministic containment race |
| `tests/integration/admin-actions.test.ts` | Server-action authorization; current-role race not covered |

## Scope

- Define and document an explicit ordering/linearization guarantee for containment versus in-flight
  revocation actions.
- Design and implement transaction-level coordination plus authoritative revalidation of the presented
  session and current DB role for both global and per-user revocation.
- Include the relevant containment operations: session revocation, expiry, deactivation, role change.
  Define the signing-key-rotation limit explicitly.
- Preserve `users:manage`, transactional deletion/audit, exact counts, owner governance, and
  fail-closed behavior.
- Add deterministic real-PostgreSQL concurrency tests for both race orderings and both scopes.
- Update identity/security/operator documentation with the guarantee and remaining limits.

## Out of scope

- Secret-setting UI or broad auth redesign.
- The separate in-flight login-issuance race (unless a documented decision expands scope).
- A schema migration: use existing tables and a transaction-scoped advisory lock; if an epoch is later
  required, use the existing `app_settings` row and justify it.
- Changing the owner last-owner policy or adding a user-deactivation UI.
- Redesigning the revocation admin surface.

## Proposed guarantee

**Recommended:** “A revocation action is linearized at the auth-containment lock. Inside that lock it
re-verifies the presented session and re-reads the actor's current role and active state. If a
participating containment operation commits first, the stale action fails closed and deletes nothing
and writes no success audit row. If the action commits first, its deletion and audit are the
linearization point; later containment applies normally.”

This makes the two orderings deterministic:

- **Containment first:** stale action waits, then revalidation fails; recovery sessions survive.
- **Action first:** action deletes/counts/audits and commits; containment then proceeds; no deadlock.

## Design options

### 1. Single transaction-scoped advisory lock + in-tx revalidation (recommended)

- Add a fixed `AUTH_CONTAINMENT_LOCK_KEY` and acquire `pg_advisory_xact_lock(key)` at the start of
  every participating transaction. The lock releases on commit/rollback.
- Participants:
  - `revokeSessions` (global and per-user);
  - `changeUserRole` (role change/demotion);
  - user deactivation when such a path exists;
  - session expiry is enforced by the in-tx `expiresAt > now()` recheck (no separate lock);
  - signing-key rotation is **not** DB-coordinated across processes; see limits.
- Inside `revokeSessions` after the lock:
  1. Verify the presented token's MAC with `sessionLookupKey` / `verifySessionToken`.
  2. Re-read `sessions JOIN users` for the presented token with `expiresAt > now()` and
     `users.isActive = true`; lock the actor's user row (`FOR UPDATE`).
  3. Require the current DB role to satisfy `users:manage`.
  4. Validate the target (per-user) and then delete + insert the audit row in the same transaction.
- The server actions pass the presented cookie token into `revokeSessions`; the captured `actor.role`
  is a fast-fail hint, never the authoritative check.
- Set a bounded `lock_timeout` (for example 5s) and fail closed on timeout; do not silently proceed.
- Lock order: any operation that takes both locks takes `owner_governance` first, then
  `auth_containment`. Revocation takes only the auth lock. Do not introduce the reverse order. This
  preserves the existing owner-governance lock and avoids a role-change/revocation cycle.
- A single global lock also avoids cross-revocation deadlocks (A revokes B while B revokes A) and
  concurrent self/global revocation. Accept the low admin-mutation throughput cost; document it.
- No schema migration is required.

### 2. Row-level locking instead of a global lock

Lock the actor and target user rows in sorted UUID order and revalidate. This allows more concurrency
but needs careful cross-revocation ordering and interacts with `changeUserRole`; more deadlock surface.
Use only if the global lock proves too coarse in practice.

### 3. Persistent containment epoch

Store a version in `app_settings`; containment increments it, revocation captures it at admission and
rechecks inside the transaction. This also covers containment that does not change the actor's session
state (for example, a future cross-process key rotation performed through a DB action). It adds a row
update and a capture/compare protocol. It is the fallback if the lock + revalidation cannot cover a
required containment path.

**Recommendation:** option 1, with option 3 documented as the extension point for key rotation if the
owner requires it.

## Containment operation matrix

| Operation | Participates? | How the stale action is fenced |
|---|---|---|
| Global session revocation | Yes | Actor's own session is gone; in-tx session lookup fails |
| Per-user revocation of the actor | Yes | Actor's session is gone |
| Role change/demotion of the actor | Yes | In-tx current role no longer satisfies `users:manage` |
| Deactivation of the actor | Yes (when the path exists) | In-tx `users.isActive` check fails |
| Session expiry | Yes (check) | In-tx `expiresAt > now()` check fails |
| Signing-key rotation | Explicit limit | In-process re-verification fails; an already-admitted request in an old process that still holds the old key is **not** fenced by the DB lock. Rotate through a DB epoch if this must participate. |
| Login/session issuance | No — separate race | A sign-in in progress may create a session after global revocation; document, do not conflate |
| User logout | No | Self-revocation of the presented session is not a containment action for other actions |

## Acceptance criteria mapping

- **AC-01:** deterministic global-revocation test: authorize, pause after admission, complete
  containment first, resume; the action rejects, recovery sessions survive, no success audit row.
- **AC-02:** per-user equivalent; tests current-role denial after demotion/deactivation and valid
  callers.
- **AC-03:** action-wins test: exact deleted count and one audit row; audit-insert failure rolls back
  deletion; concurrent operations do not deadlock or bypass authorization.
- **AC-04:** precise guarantee, limits, and issuance-race distinction in identity/security docs and
  operator guidance; no raw credentials in logs/audit rows.
- **AC-05:** unauthenticated/unauthorized callers still cannot revoke; existing session/owner
  governance behavior remains intact.

## Test plan

Use `tests/helpers/disposable-database.ts`; never the shared/development database.

### Deterministic race harness

Add a minimal test-only pause hook (or equivalent barrier) around the revocation transaction:

- `afterAdmission` — after the action's outer `getCurrentUser`/`assertCan`, before the containment
  lock. The test starts the action, pauses it, runs the real containment function on another
  connection, then resumes the action.
- `beforeCommit` — after deletion/audit, before commit. The test starts the action, pauses it, starts
  containment (which blocks on the lock), resumes the action, and asserts the action-wins ordering.

The hook is optional and no-op in production; do not add a client-controlled parameter.

### Cases

1. **Global containment first:** actor is demoted/deactivated or global revocation commits; stale
   global action rejects; no sessions deleted by the stale action; no success audit row.
2. **Global action first:** global revocation commits with exact count/one audit; containment waits,
   then applies; no deadlock.
3. **Per-user containment first:** target or actor session revoked/demoted; stale per-user action
   rejects; no deletion/audit.
4. **Per-user action first:** exact count/one audit; then containment.
5. **Current-role denial:** demote/deactivate the actor after admission; action rejects.
6. **Expired session:** expire the actor's session after admission; action rejects.
7. **Rotated signing key:** change the process key after admission; re-verification rejects; document
   the cross-process limit.
8. **Audit failure:** audit insert fails; deletion rolls back; no session loss.
9. **Deadlock/concurrency:** simultaneous self/global revocations and cross-user revocations complete
   or fail closed within a timeout; no silent bypass.
10. **Unauthorized callers:** collaborator/anonymous still rejected before any deletion; no audit.
11. **Owner governance:** role changes still enforce last-owner rules; lock ordering does not deadlock
    with revocation.
12. **No credential leakage:** audit rows/logs contain no token, cookie, MAC, or password.

## Verification

```bash
npm run typecheck
npm run lint
npm run test:unit
npx vitest run tests/integration/session-revocation.test.ts tests/integration/admin-actions.test.ts
# plus the new deterministic containment-race test file
```

Then run the relevant standard CI/verification gates per `docs/agent-workflow/VERIFICATION-STANDARD.md`
and record any missing browser/service coverage. Use real PostgreSQL via the disposable database
helper.

## Documentation

- `docs/domains/identity-auth.md`: guarantee, lock order, participating operations, limits,
  issuance-race distinction, operator guidance.
- `docs/security/SECURITY.md`: threat/containment wording; no overclaim.
- `README.md` and `docs/operations/OPERATIONS.md`: operator response steps and rotation caveat.
- ADR-030 Doc-Touch Matrix for auth/identity and security.
- GitHub #145: evidence table, race-test output, lock/ordering rationale, limits, CI link. Do not
  close until the chosen guarantee and tests are verified.

## Risks and open decisions

- **Lock granularity:** one global auth lock serializes all admin revocations/role changes. Confirm
  that is acceptable versus sorted row locks.
- **Role-change action:** should `changeUserRole` also receive the presented token and revalidate the
  actor inside the lock? Recommended yes for consistency; it changes a function signature.
- **Owner sessions:** current `users:manage` allows revoking an owner's sessions. Preserve or require
  `owners:manage`? Do not change behavior without an explicit policy decision.
- **Signing-key rotation:** confirm it is an explicit non-participant (documented limit) or add a
  DB-backed epoch.
- **Lock timeout:** choose a bounded value and failure behavior.
- **Deactivation:** no user-deactivation action exists today; confirm whether one is in scope.

## Completion checklist

- [ ] Guarantee and participating operations recorded and approved.
- [ ] Lock + in-tx session/role/active/expiry revalidation implemented for global and per-user actions.
- [ ] Action-wins and containment-wins tests pass deterministically on real PostgreSQL.
- [ ] Audit rollback, deadlock, expiry, rotation, and unauthorized-caller tests pass.
- [ ] Owner governance and `users:manage` behavior preserved.
- [ ] Docs/operator guidance updated with explicit limits.
- [ ] Standard CI green; no tests, types, or gates weakened.
