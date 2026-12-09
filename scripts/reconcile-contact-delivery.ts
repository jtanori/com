/** Staff-only operational reconciliation. See OPERATIONS.md before use. */
import { eq } from "drizzle-orm";
import { db } from "../src/infrastructure/db/client";
import { users } from "../src/infrastructure/db/schema";
import { can } from "../src/modules/auth/permissions";
import { reconcileContactDelivery } from "../src/modules/contact/service";

function arg(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index < 0 ? undefined : process.argv[index + 1];
}
async function main() {
  throw new Error("Reconciliation is not yet validated; do not use this work-in-progress command.");
  /*
  const id = arg("--id");
  const actorId = arg("--actor-id");
  const notification = arg("--notification");
  const acknowledgment = arg("--acknowledgment");
  if (
    !id ||
    !actorId ||
    !notification ||
    !acknowledgment ||
    !process.argv.includes("--confirm-provider-checked") ||
    !process.argv.includes("--confirm-workers-stopped")
  ) {
    throw new Error(
      "Specify --id, --actor-id, --notification, --acknowledgment, --confirm-provider-checked and --confirm-workers-stopped; see OPERATIONS.md",
    );
  }
  if (
    !["delivered", "not_delivered", "unchanged"].includes(notification) ||
    !["sent", "failed", "disabled", "unchanged"].includes(acknowledgment)
  )
    throw new Error("Invalid reconciliation outcome");
  const [actor] = await db
    .select({ id: users.id, role: users.role, isActive: users.isActive })
    .from(users)
    .where(eq(users.id, actorId))
    .limit(1);
  if (!actor || !actor.isActive || !can(actor.role, "contact:manage"))
    throw new Error("Active staff actor required");
  await reconcileContactDelivery({
    id,
    actorUserId: actor.id,
    attemptId: arg("--attempt-id") ?? null,
    notification: notification as "delivered" | "not_delivered" | "unchanged",
    acknowledgment: acknowledgment as "sent" | "failed" | "disabled" | "unchanged",
  });
  console.log("Delivery state reconciled and audited.");
  */
}
main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Reconciliation failed");
    process.exit(1);
  });
