// Run with --conditions=react-server: the legal go-live writer takes the
// server-only store currency lock. Never load it into the Playwright runner.
import assert from "node:assert/strict";
import { db, sql } from "@/infrastructure/db/client";
import { runtimeDatabaseUrl } from "@/infrastructure/db/urls";
import { legalDocuments, users } from "@/infrastructure/db/schema";
import {
  publishLegalDocument,
  saveLegalDraft,
  saveLegalIdentity,
  saveLegalJurisdiction,
} from "@/modules/compliance/editor";
import { legalContentFixture, legalIdentityFixture } from "./legal-fixtures";

async function seed() {
  const url = new URL(runtimeDatabaseUrl());
  assert.notEqual(process.env.NODE_ENV, "production");
  assert.ok(["localhost", "127.0.0.1", "[::1]"].includes(url.hostname));
  assert.match(url.pathname, /^\/iss126_test_[a-f0-9]{32}$/);
  const [user] = await db
    .insert(users)
    .values({ email: "owner@merchant.test", role: "owner" })
    .returning();
  const owner = { id: user!.id, email: user!.email, role: "owner" as const };
  const settings = await saveLegalIdentity(
    owner,
    { expectedRevision: 1, identity: legalIdentityFixture },
    db,
  );
  for (const document of await db.select().from(legalDocuments)) {
    const draft = await saveLegalDraft(
      owner,
      {
        documentId: document.id,
        expectedVersion: document.version,
        content: legalContentFixture(
          `Fixture ${document.locale}: ${document.documentKey} & details`,
        ),
      },
      db,
    );
    await publishLegalDocument(
      owner,
      { documentId: document.id, expectedVersion: draft.version, reviewed: true },
      db,
    );
  }
  await saveLegalJurisdiction(
    owner,
    {
      expectedRevision: settings.revision,
      complianceMode: "live",
      jurisdictionPacks: [],
    },
    db,
  );
}

void seed()
  .finally(() => sql.end({ timeout: 2 }))
  .catch(() => {
    // Never depend on the caller's --unhandled-rejections mode, or print a
    // database error containing fixture credentials or document contents.
    console.error("Reviewed storefront fixture could not be published");
    process.exitCode = 1;
  });
