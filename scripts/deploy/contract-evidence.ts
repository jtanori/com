#!/usr/bin/env npx tsx
/**
 * Reconcile a release's contract-migration state with trusted contract evidence.
 *
 * The contract workflow is a separate run/artifact from the release evidence, so
 * a rollback that only reads `release-evidence-<tag>` can see the stale
 * `deferred` status written before the contract workflow started. This script
 * merges the contract artifact into the release state and fails closed on any
 * evidence that cannot be tied to the exact tag/SHA.
 */
import fs from "node:fs";
import type { ReleaseState } from "./state";

const STATUS_RANK: Record<NonNullable<ReleaseState["contractMigrationStatus"]>, number> = {
  none: 0,
  deferred: 1,
  applying: 2,
  applied: 3,
};

export class ContractEvidenceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ContractEvidenceError";
  }
}

function requireMatchingIdentity(release: ReleaseState, contract: ReleaseState): void {
  if (!contract.tag || contract.tag !== release.tag) {
    throw new ContractEvidenceError(
      `contract evidence tag ${contract.tag ?? "(missing)"} does not match ${release.tag}`,
    );
  }
  if (!contract.sha || contract.sha !== release.sha) {
    throw new ContractEvidenceError(
      `contract evidence SHA ${contract.sha ?? "(missing)"} does not match ${release.sha}`,
    );
  }
}

function contractStatus(
  contract: ReleaseState,
): NonNullable<ReleaseState["contractMigrationStatus"]> {
  const status = contract.contractMigrationStatus;
  if (!status) {
    // A contract run that failed at N-1/preflight or maintenance verification
    // uploads a pre-begin snapshot. It has no `applying` marker because the
    // migration never started, so it is equivalent to `deferred` — not corrupt
    // evidence that should disable rollback forever.
    const pending = (contract.migrationPlan as { contract?: string[] } | undefined)?.contract;
    return pending?.length ? "deferred" : "none";
  }
  if (!(status in STATUS_RANK)) {
    throw new ContractEvidenceError(`contract evidence has unknown status ${String(status)}`);
  }
  return status;
}

/** Merge one trusted contract state into the release state. Never downgrades. */
export function mergeContractEvidence(release: ReleaseState, contract: ReleaseState): ReleaseState {
  requireMatchingIdentity(release, contract);
  const evidenceStatus = contractStatus(contract);
  const releaseStatus = release.contractMigrationStatus ?? "none";
  const status =
    STATUS_RANK[evidenceStatus] > STATUS_RANK[releaseStatus] ? evidenceStatus : releaseStatus;

  return {
    ...release,
    contractMigrationStatus: status,
    applicationFirstContract:
      contract.applicationFirstContract === true || release.applicationFirstContract === true,
    updatedAt: new Date().toISOString(),
  };
}

export function reconcileContractEvidenceFiles(
  releasePath: string,
  contractPath: string,
): ReleaseState {
  if (!fs.existsSync(releasePath)) {
    throw new ContractEvidenceError(`release state not found: ${releasePath}`);
  }
  if (!fs.existsSync(contractPath)) {
    throw new ContractEvidenceError(`contract state not found: ${contractPath}`);
  }
  const release = JSON.parse(fs.readFileSync(releasePath, "utf8")) as ReleaseState;
  const contract = JSON.parse(fs.readFileSync(contractPath, "utf8")) as ReleaseState;
  const merged = mergeContractEvidence(release, contract);
  fs.writeFileSync(releasePath, `${JSON.stringify(merged, null, 2)}\n`, "utf8");
  return merged;
}

function argValue(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : undefined;
}

function main(): void {
  const releasePath =
    argValue("--release-state") ??
    (process.env.RELEASE_TAG
      ? `reports/releases/${process.env.RELEASE_TAG}/state.json`
      : undefined);
  const contractPath = argValue("--contract-state");
  if (!releasePath) throw new Error("--release-state is required");
  if (!contractPath) throw new Error("--contract-state is required");

  const merged = reconcileContractEvidenceFiles(releasePath, contractPath);
  console.log(
    `[release:rollback] contract evidence reconciled: status=${merged.contractMigrationStatus}`,
  );
}

if (import.meta.url === `file://${process.argv[1]}`) {
  try {
    main();
  } catch (error) {
    console.error(
      "[release:rollback] contract evidence rejected:",
      error instanceof Error ? error.message : error,
    );
    process.exit(1);
  }
}
