# Phase 3: capped self-review

Use this procedure at [workflow step 8](WORKFLOW.md#1-the-sequence), once per
review-clean batch, not per edit. It implements [#236](https://github.com/jtanori/com/issues/236)
and its [resolved decisions](../planning/issues/GH-236-capped-self-review.md#13-resolved-decisions-2026-12-11).
The [stack checklist](ADVERSARIAL-REVIEW.md) supplies the technical questions;
this page covers process and evidence. No hook or new tooling is required.

## Choose by behavior, not path

- **Full:** Apply SR-1–7 to executable or stored-data changes, especially auth,
  payments, migrations, config, jobs, storage and dependencies. Large, mixed or
  uncertain batches are full. Independent human or bot PR review is required
  before merge; a green test run is not a review.
- **Light:** Docs/comments, generated-only refreshes without behavior changes,
  and tests alone use SR-1–3, SR-5 and SR-7. SR-4 is optional; SR-6 still caps
  any passes. For source comments and mechanical renames, first demonstrate no
  behavior change with typecheck, lint and affected tests. Escalate if unsure.
  Review tier never waives a [verification gate](VERIFICATION-STANDARD.md).

## Rules

1. **SR-1 — Whole-file read.** Read every edited file end-to-end after its last
   edit. Read large files in ordered chunks. Within a cycle reuse already-read
   sections only after verifying they are unchanged; disclose any unread scope.
   For generated, binary and lockfiles inspect the generator or provenance
   and resulting diff instead. Mark exceptions in the packet; regenerate, never
   hand-edit generated artifacts.
2. **SR-2 — Intent.** Restate each acceptance criterion by ID and map it to
   `file:line` and evidence. Flag missing coverage and changes serving no criterion.
3. **SR-3 — Leftovers.** Run `npm run review:diff` and manually inspect added
   lines including staged, committed and new files for console output, `debugger`,
   TODO, FIXME, XXX, commented-out code and stray whitespace. Triage each hit;
   explain intentional test/script diagnostics or generated exclusions.
4. **SR-4 — Adversarial pass.** Give a fresh reviewer the packet and prompt below,
   not the author's rationale. Read-only is an instruction, not a sandbox guarantee.
   The author applies fixes. Record the reviewer, scope and findings.
5. **SR-5 — Evidence reconciliation.** Match every gate claim to a command and
   captured redacted output or CI run link, naming Docker, sandbox or CI. Mark
   unrun gates `unverified`: name the guide consulted and why the fallback did
   not apply. Distinguish failures, timeouts and skips. Refresh the record after
   final checks using the [evidence standard](EVIDENCE-STANDARD.md).
6. **SR-6 — Stop after at most three pre-push reviewer invocations.** The initial
   pass plus triage counts as one cycle; rereading a fix does not, a new invocation
   does. Stop early when clean. At the cap, stop requesting passes, triage remaining
   findings and open the PR with the disposition below. This does not limit fixes
   or tests or reset the separate [post-push batching rule](WORKFLOW.md#7-batching-and-pre-push-review).
7. **SR-7 — Scope.** Remove your unrelated reformatting, refactors and dependency
   edits. Preserve others' work. Track separate cleanup separately.

## Disposition and fallback

Seek a fresh session or second agent, then a human, then an author reread after
a break. If unavailable before push, record `fresh-context pass: not run` and
the substitute. Human PR review suffices for light work. For full work obtain
independent PR review before merge even when the author reread the patch.
Link the human or bot review submission or documented assessment covering
the relevant revision. A summary, stale approval or green check alone is not
enough. Follow branch protection; pending review need not block opening a PR.
Reviewer availability affects the review record, not the status of test gates.

Fix blockers or keep the PR draft/`Blocked`; never defer them to merge. Fix
majors unless an owner explicitly accepts deferral with a linked follow-up issue.
List eligible deferrals including minors/nits under **Known issues / unverified →
Deferred findings**, separate from **Gates not run**. Write `None.` independently
when empty. Use [PR triage](PR-TRIAGE.md) for subsequent feedback.

## Review packet

Reference accessible immutable artifacts instead of copying them. No separate
packet file is required. Provide issue/title and AC map, base and head SHAs, `git diff --stat`, complete
patch including pending edits, changed paths and exceptions, tier and rationale,
reviewer or substitution, sanitized gate evidence and gaps, baseline failures,
non-goals, AGENTS.md, workflow §7, verification/evidence standards and relevant
domain specs. Exclude chat history and the author's verdict.

## Reviewer prompt

```text
Assume subtle bugs, incorrect assumptions, security issues, races, missing edge
cases and inaccurate claims. Find them. Do not defend or compliment the change.
Use the packet, diff and affected files read-only. Do not edit files or repeat
secrets or personal data. Check the acceptance criteria and gate evidence.

Light: docs/behavior drift; scope discipline; evidence and status claims.
Full: correctness; edge cases (blank/invalid/empty/overridden/unauthenticated);
authorization and data exposure; concurrency and transactions; error handling
and failure modes; migrations and rollback; docs/behavior drift; generated files;
unrelated scope. Apply the relevant ADVERSARIAL-REVIEW.md questions.

Start with “Checked, no findings: <areas>.” For each finding give severity
(blocker/major/minor/nit), file:line, what is wrong, concrete input -> wrong
outcome and smallest fix. Do not imply coverage by silence.
End with “Could not verify: ...”.
```
