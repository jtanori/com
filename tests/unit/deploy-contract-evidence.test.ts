import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  ContractEvidenceError,
  mergeContractEvidence,
  reconcileContractEvidenceFiles,
} from "../../scripts/deploy/contract-evidence";
import type { ReleaseState } from "../../scripts/deploy/state";

const state = (patch: Partial<ReleaseState> = {}): ReleaseState => ({
  tag: "v1.2.3",
  sha: "abc123",
  startedAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
  ...patch,
});

describe("Unit: rollback contract evidence (ISS-274)", () => {
  it("upgrades a deferred release state from matching applying/applied evidence", () => {
    const applying = mergeContractEvidence(
      state({ contractMigrationStatus: "deferred" }),
      state({ contractMigrationStatus: "applying" }),
    );
    expect(applying.contractMigrationStatus).toBe("applying");

    const applied = mergeContractEvidence(applying, state({ contractMigrationStatus: "applied" }));
    expect(applied.contractMigrationStatus).toBe("applied");
  });

  it("never downgrades a more advanced release state", () => {
    const merged = mergeContractEvidence(
      state({ contractMigrationStatus: "applied" }),
      state({ contractMigrationStatus: "deferred" }),
    );
    expect(merged.contractMigrationStatus).toBe("applied");
  });

  it("accepts a matching deferred artifact as proof the contract never started", () => {
    const merged = mergeContractEvidence(
      state({ contractMigrationStatus: "deferred" }),
      state({ contractMigrationStatus: "deferred" }),
    );
    expect(merged.contractMigrationStatus).toBe("deferred");
  });

  it("rejects mismatched tag, SHA, and unknown status", () => {
    expect(() =>
      mergeContractEvidence(state(), state({ tag: "v9.9.9", contractMigrationStatus: "applied" })),
    ).toThrow(ContractEvidenceError);
    expect(() =>
      mergeContractEvidence(state(), state({ sha: "other", contractMigrationStatus: "applied" })),
    ).toThrow(ContractEvidenceError);
    expect(() =>
      mergeContractEvidence(state(), state({ contractMigrationStatus: "unknown" as never })),
    ).toThrow(/unknown status/);
    expect(() =>
      mergeContractEvidence(state(), state({ contractMigrationStatus: "applying" })),
    ).not.toThrow();
  });

  it("treats a pre-begin artifact with no status as deferred, and a later artifact upgrades it", () => {
    const preBegin = mergeContractEvidence(
      state({ contractMigrationStatus: "deferred" }),
      state({ migrationPlan: { contract: ["0021_booking_valid_time_range"] } }),
    );
    expect(preBegin.contractMigrationStatus).toBe("deferred");

    const applied = mergeContractEvidence(preBegin, state({ contractMigrationStatus: "applied" }));
    expect(applied.contractMigrationStatus).toBe("applied");
  });

  it("writes the merged state atomically through the file reconciler", () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), "contract-evidence-"));
    const releasePath = path.join(dir, "release.json");
    const contractPath = path.join(dir, "contract.json");
    fs.writeFileSync(releasePath, JSON.stringify(state({ contractMigrationStatus: "deferred" })));
    fs.writeFileSync(contractPath, JSON.stringify(state({ contractMigrationStatus: "applied" })));

    const merged = reconcileContractEvidenceFiles(releasePath, contractPath);
    expect(merged.contractMigrationStatus).toBe("applied");
    expect(
      (JSON.parse(fs.readFileSync(releasePath, "utf8")) as ReleaseState).contractMigrationStatus,
    ).toBe("applied");
    fs.rmSync(dir, { recursive: true, force: true });
  });

  it("wires the rollback workflow to download and reconcile trusted contract evidence", () => {
    const workflow = fs.readFileSync(".github/workflows/rollback.yml", "utf8");
    expect(workflow).toContain('ARTIFACT_NAME="contract-evidence-${RELEASE_TAG}"');
    expect(workflow).toContain("scripts/deploy/contract-evidence.ts");
    expect(workflow).toContain("Contract evidence for ${RELEASE_TAG} has expired");
    expect(workflow).toContain(".github/workflows/contract-migration.yml");
    expect(workflow).toContain(".github/workflows/release.yml");
  });
});
