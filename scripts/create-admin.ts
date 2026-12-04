import { db } from "../src/infrastructure/db/client";
import { users } from "../src/infrastructure/db/schema";
import { hashPassword } from "../src/modules/identity/password";
import { collaboratorService } from "../src/modules/collaborators/service";
import { eq } from "drizzle-orm";

/**
 * ISS-124: this script may NOT create or promote the owner role — owner is
 * assigned exclusively through owner governance (the /{locale}/owner-setup
 * claim flow or the audited scripts/promote-owner.ts CLI), so every owner
 * change carries the governance guards and an audit row.
 */
const CREATE_ADMIN_ROLES = ["admin", "collaborator", "customer"] as const;
type CreateAdminRole = (typeof CREATE_ADMIN_ROLES)[number];

async function main() {
  const email = process.argv[2];
  const password = process.argv[3] || "AdminPassword123!";
  const rawRole = process.argv[4] || "admin";

  if (!email) {
    console.error("Usage: npm run admin:create -- <email> [password] [admin|collaborator|customer]");
    process.exit(1);
  }

  if (!CREATE_ADMIN_ROLES.includes(rawRole as CreateAdminRole)) {
    console.error(
      `Invalid role '${rawRole}'. Allowed: ${CREATE_ADMIN_ROLES.join(", ")}. ` +
        "The owner role is assigned only through owner governance — use " +
        "scripts/promote-owner.ts <email> --confirm or the /{locale}/owner-setup claim flow."
    );
    process.exit(1);
  }
  const role = rawRole as CreateAdminRole;

  const [existing] = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const passwordHash = await hashPassword(password);

  if (existing) {
    await db
      .update(users)
      .set({ role, passwordHash, updatedAt: new Date() })
      .where(eq(users.id, existing.id));
    await collaboratorService.ensureCollaboratorProfile(existing.id);
    console.log(`✓ Updated existing user ${email} to role '${role}'`);
  } else {
    const [created] = await db
      .insert(users)
      .values({ email, passwordHash, role })
      .returning();
    await collaboratorService.ensureCollaboratorProfile(created!.id);
    console.log(`✓ Created new user ${email} with role '${role}'`);
  }

  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
