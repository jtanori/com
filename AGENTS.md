# AGENTS.md

Operating rules for AI coding agents working in this repository.
The core principle of this project: **evidence over assertions**.

Follow the [four phases](docs/agent-workflow/WORKFLOW.md#1-the-sequence). Before
pushing, run `npm run review:diff` and apply the relevant [adversarial review](docs/agent-workflow/ADVERSARIAL-REVIEW.md).
When updating an existing PR, run `npm run review:pr` and follow [PR triage](docs/agent-workflow/PR-TRIAGE.md).
Neither helper replaces verification.

## Every new sandbox session

Before planning **any task** in a restricted or unfamiliar sandbox, run
`npm run sandbox:probe` once (or `bash scripts/sandbox/probe-environment.sh`
without Node). Repeat after a reset. No dependency install is needed. Use
[Sandbox Environment](docs/guides/SANDBOX-ENVIRONMENT.md) for resource limits,
binary provisioning and verified packages, and the
[service map](docs/guides/SANDBOX-TOOLCHAINS.md#service-map) for project services.

## Rust in restricted sandboxes (offline Cargo dependencies)

In Arena-style sandboxes `crates.io`, `static.crates.io`, `index.crates.io` and
`sh.rustup.rs` are TLS-blocked, while `github.com` and `registry.npmjs.org`
are reachable — so a plain online `cargo` build cannot work there. Before
declaring Rust blocked, and once per sandbox session when doing Rust work, run:

```bash
./scripts/bootstrap_rust_npm.sh        # or: npm run rust:bootstrap
```

- **Toolchain:** if `rustc`/`cargo` are missing, it installs the official Rust
  component distributions published on npm as
  `@toolchain-bin/<component>-<version>-<triple>` (each ships `install.sh`)
  into `~/.rust-<version>`, restoring executable bits on nested `rust-lld` /
  `wasm-ld`. The version comes from `rust-toolchain.toml` when present, else
  the latest published `@toolchain-bin/rustc-*`; override with `RUST_VERSION`.
  A shell script cannot modify your `PATH` — the script prints the
  `export PATH=…` line to use, and re-running it in a fresh shell is
  idempotent. `rustup` is tried only as a fallback where it is reachable.
- **Vendored dependencies:** if `origin/sandbox-vendor` exists, the script
  fetches that orphan branch, verifies `vendor.tar.gz` against
  `sha256sum.txt` (mismatch = loud failure, nothing extracted), extracts it
  to `~/.cargo-vendor-<first 12 of the Cargo.lock sha256>`, and writes a
  managed source-replacement block to `${CARGO_HOME:-~/.cargo}/config.toml`.
  The repo worktree is never dirtied (no local `.cargo/config.toml`, no
  `vendor/`). Flags: `--no-vendor`, `--vendor-only`, `--toolchain`; env:
  `VENDOR_REMOTE`, `VENDOR_BRANCH`, `VENDOR_DIR`, `INSTALL_WASM_STD=1`.
- **Once `origin/sandbox-vendor` is provisioned, always pass `--offline`:**
  `cargo check --workspace --offline`, `cargo clippy --workspace --offline`,
  `cargo test --workspace --offline`.

Non-fatal by design (exit 0 with a notice, not a blocker for non-Rust work):
no `Cargo.lock`/Rust workspace at the repo root yet — this repo currently has
none, so the toolchain download and the vendor branch are skipped until the
first lockfile exists — or `origin/sandbox-vendor` not provisioned yet.

**Caveat:** the vendor archive is pinned to `Cargo.lock`. Adding or upgrading
a `crates.io` dependency cannot be fetched inside the sandbox; refresh the
archive outside it — `.github/workflows/sandbox-vendor.yml` does this
automatically on `Cargo.lock`/`Cargo.toml` pushes to the default branch (or
via manual dispatch), or run `scripts/update_sandbox_vendor.sh` on a host/CI
machine (`npm run rust:vendor:update`). Full protocol, audit evidence and
troubleshooting: [SANDBOX-ENVIRONMENT — Rust and offline Cargo
dependencies](docs/guides/SANDBOX-ENVIRONMENT.md#rust-and-offline-cargo-dependencies).

## Issue-start service and tooling check

Before planning or starting any issue that needs a running app, browser, database,
email, storage, jobs, or another integration, read
[`docs/guides/SANDBOX-TOOLCHAINS.md`](docs/guides/SANDBOX-TOOLCHAINS.md)
for the service map, setup, health checks, and evidence limits. Record required
services, ports, startup method, and verification in the issue or handoff. Run
`npm run doctor` when establishing the baseline; it diagnoses the normal local
Docker stack, not the sandbox substitutes.

**Missing binaries:** Before declaring a blocker, check the catalog above.
Prefer bundled npm binaries or PyPI wheels in temporary directories.
Smoke-test the required behavior and record new verified recipes in the catalog.

**When blocked by missing services (any time):** if Docker, Postgres, a browser,
Mailpit, MinIO, or another required service is missing, consult the
[SANDBOX-TOOLCHAINS service map](docs/guides/SANDBOX-TOOLCHAINS.md#service-map)
and the matching fallback recipe before declaring `Blocked`. In resource-capable
environments install/set up the needed toolchain; use stubs only as the guide
allows and record their limits.

**Prefer the existing local/Docker or real provider test environment.** Use the
sandbox binary/stub recipes only when those methods are unavailable. A stub is
not evidence of Mailpit SMTP, MinIO, or provider behavior; do not weaken tests or
claim parity. Never overwrite `.env.local` or initialize, migrate, seed, or reset
an unverified database. See the guide's safety and cleanup notes first.

## Read before modifying anything

1. `README.md` - what this project is, CLI commands, and repository structure
2. `src/infrastructure/db/schema.ts` - **canonical database schema source of truth (ADR-029)**; inspect exact table and column names before writing queries, seeds, or migrations
3. `docs/product/PRODUCT-CONTRACT.md` - scope, invariants, exclusions
4. `docs/architecture/ARCHITECTURE.md` and `docs/architecture/DOMAIN-MAP.md`
5. `docs/adr/README.md` - accepted decisions that bind you
6. `docs/guides/DESIGN-SYSTEM-CONTRIBUTING.md` (start here for any UI change), `docs/specs/DESIGN-SYSTEM_SPEC.md`, `docs/specs/COMPONENT-CATALOG.md` (search it before creating a component), `docs/specs/THEMING_SPEC.md` (§1.1 is the shipped, not contracted, status), `docs/specs/PAGES_SPEC.md`, and `docs/guides/INTEGRATION_GUIDE.md` - when touching UI, themes, slots, screens, tokens, or components. Prompts that encode these rules: `docs/prompts/` (theme extraction/import, screens step 1/2, component build, audit).
7. `docs/agent-workflow/WORKFLOW.md` - the full operating procedure
8. The domain spec in `docs/domains/` for every domain you touch

Documentation can lag the code. Inspect the actual implementation, dependencies, and environment on disk before changing anything.

## Operating procedure (summary; full version in `WORKFLOW.md`)

`Understand -> Inspect -> Plan -> Baseline -> Implement -> Verify -> Review -> Report.`

- **Establish a baseline before starting.** For docs/comments only use the targeted baseline in §7 rule 4 instead. Otherwise: Run `./scripts/setup.sh`, `npm run verify`, `npm run doctor`; record existing failures so they cannot be confused with (or hidden by) your changes. Baseline lives in `docs/planning/BASELINE.md`.
- **Create or update the issue before substantial implementation.** Follow `docs/agent-workflow/ISSUE-STANDARD.md`.
  File it with the matching template under `.github/ISSUE_TEMPLATE/` (`feature`, `bug`, `epic`, or
  `plan` for an analysis you want broken into issues). The issue body **is** the record — a file
  under `docs/planning/issues/` is optional scratch, not a second copy to keep in sync
  (ADR-037).
- **Batch locally; push once per reviewed batch (WORKFLOW §7 rule 6).** Rebase onto current `main` (or the declared base) before editing. Finish the change, tests, docs, and self-review as one review-clean batch. For docs/comments, verify every behavioral claim against the code path (defaults, precedence, fallbacks, auth paths, failure modes; blank/invalid/overridden/unauthenticated cases). During iteration run the cheapest sufficient gate (canonical table: `docs/agent-workflow/WORKFLOW.md` §7 rule 4). In resource-capable environments, install missing deps/tools and run required gates; reserve hosted-CI fallback for local/resource-depleted environments and state it explicitly. Do not push or force-push after each small fix. After pushing, check CI/review status once at the end.
- **Never mark an issue Done without evidence.** See `docs/agent-workflow/VERIFICATION-STANDARD.md` and `docs/agent-workflow/EVIDENCE-STANDARD.md`.

## Non-negotiable rules

### Never:

- Claim verification without captured, reproducible evidence.
- Replace a real integration with a mock to make a test pass.
- Bypass authentication, authorization, or input validation.
- Expose financial/revenue figures (`totalInCents`, `subtotalInCents`, store revenue) to the `collaborator` role — collaborators must strictly receive operational-only data scoped to their assigned orders and bookings.
- Assume database column names without checking `src/infrastructure/db/schema.ts` (e.g., inventory lives in `inventory_levels`, variant names in `product_variants.name`, recurring availability in `collaborator_availability.dayOfWeek/startMinutes/endMinutes`).
- Weaken tests, types, or lint to obtain a passing build.
- Silently ignore or hide failures.
- Overwrite local environment configuration (`.env.local`).
- Perform destructive database operations without an explicit development-environment guard and confirmation.
- Introduce a dependency or architectural change without an ADR.
- Redefine an acceptance criterion after implementation - propose the change and its reason transparently instead.
- Present unverified work as complete.

### Always:

- Before pushing run the [capped self-review](docs/agent-workflow/SELF-REVIEW.md) (at most three reviewer invocations). Every claimed gate needs captured command output or a CI run link. Mark unrun gates unverified; name the guide consulted and why its fallback did not apply. Fix blockers or keep the PR draft/`Blocked`.
- Search `docs/specs/COMPONENT-CATALOG.md` before creating any UI; reuse or extend an existing component and never add a second component for the same role (design-system spec §4.10).
- Update `src/components/ui/manifest.ts` and regenerate `docs/specs/COMPONENT-CATALOG.md` in the same PR that adds/changes/deprecates a component.
- Run `npm run audit:design-system -- --error` for design-system changes; do not add to the count-bounded allowlist without a dated reason.
- Report status as one of: `Verified` / `Implemented (unverified)` / `Failed` / `Blocked` - explicitly and separately.
- Keep documentation, tests, and implementation synchronized.
- Docs/comments-only batches run the relevant checks in `WORKFLOW.md` §7 rule 4 and name the service gates skipped because no runtime behavior changed. For other batches run `npm run verify` (or `bash scripts/verify.sh`) once per review-clean batch before reporting completion (not after every small edit). In resource-capable environments (cloud/agent runners, CI, devcontainers), run it locally; do not skip because dependencies/tools are not preinstalled—install or set them up (see `docs/guides/SANDBOX-TOOLCHAINS.md`). In a local/resource-depleted environment (limited CPU/RAM/disk/time, or missing Docker/browser/services that cannot be provided after using the documented fallback), run the cheapest sufficient gates, record the exact constraint, and rely on hosted CI for the same full gate suite—state that explicitly with the run link/evidence. During iteration use the cheapest sufficient gate (canonical: `docs/agent-workflow/WORKFLOW.md` §7 rule 4); never weaken or skip a gate. See `docs/agent-workflow/VERIFICATION-STANDARD.md` §4.
- Update the ADR-030 Doc-Touch Matrix files for every subsystem touched.
- When multiple agents run concurrently, use isolated `git worktree` directories per `docs/agent-workflow/WORKFLOW.md` section 6; serialize `bash scripts/verify.sh` because Docker ports and Playwright's server are shared.

## Documentation synchronization (ADR-030)

Documentation is part of the Definition of Done. Update the mandatory files for every subsystem you touch
**in the same commit**; a code-only change is incomplete.

| Subsystem touched                                                                                              | Mandatory documentation                                                                                                                                                                                                                           |
| -------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Agent workflow                                                                                                 | `docs/agent-workflow/SELF-REVIEW.md`, `docs/agent-workflow/WORKFLOW.md`, `docs/agent-workflow/VERIFICATION-STANDARD.md`, `AGENTS.md` links                                                                                                        |
| Database / migrations (`schema.ts`, `drizzle/*`)                                                               | `README.md`, `docs/architecture/DOMAIN-MAP.md`, schema comments                                                                                                                                                                                   |
| Auth / RBAC (`modules/auth`, `modules/identity`)                                                               | `docs/domains/identity-auth.md`, `docs/security/SECURITY.md`, `README.md`                                                                                                                                                                         |
| Booking / collaborators (`modules/booking`, `modules/collaborators`)                                           | `docs/domains/booking.md`, `docs/domains/collaborators.md`, `docs/specs/PAGES_SPEC.md`                                                                                                                                                            |
| Theming / slots / screens / design system (`themes`, `components`, `app`, `tailwind.config.ts`, `globals.css`) | `docs/specs/DESIGN-SYSTEM_SPEC.md`, `docs/specs/COMPONENT-CATALOG.md`, `docs/specs/THEMING_SPEC.md`, `docs/specs/PAGES_SPEC.md`, `docs/planning/DESIGN-SYSTEM-AUDIT.md`, `docs/guides/DESIGN-SYSTEM-CONTRIBUTING.md`, the six `docs/prompts/*.md` |
| Payments / checkout (`modules/payments`, `actions/commerce.ts`)                                                | `docs/domains/payments.md`, `docs/architecture/INTEGRATIONS.md`                                                                                                                                                                                   |
| LLM / AI deliverables (`modules/ai-deliverables`)                                                              | `docs/guides/LLM-PROVIDERS.md`, `.env.example`, `docs/domains/ai-deliverables.md`                                                                                                                                                                 |
| Jobs / queue / cron (`modules/jobs`, `app/api/jobs`)                                                           | `docs/guides/BACKGROUND-JOBS.md`, `docs/architecture/ARCHITECTURE.md`                                                                                                                                                                             |
| Env / config (`config/`, `.env.*`)                                                                             | `.env.example`, `README.md`, `scripts/doctor.sh`                                                                                                                                                                                                  |

## Tooling: RTK output filtering

RTK (`rtk`) filters command output to save tokens. It must never become a way to hide a failure or a detail this project requires as evidence.

- Use `rtk` by default where output shape does not matter: `rtk grep/rg`, `rtk lint`, `rtk tsc`, `rtk test/vitest/npm`, `rtk git diff/show/log`, `rtk ls/tree`, `rtk deps`.
- When full output is strictly needed - anything cited as evidence, a recorded baseline, `npm run verify`, an exact failure list, or output you will reason through line by line - run it as `rtk proxy <cmd>`, which is unfiltered and still tracked.
- Never use `rtk read` on source files being read, edited, or reviewed; use the file read tools so a filtered view is never mistaken for the whole file.
- Never run `rtk trust` on project-local TOML filters without reviewing them.
- If filtered output may have elided something material, re-run via `rtk proxy` before making any claim.
