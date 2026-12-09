/** Staff-only operational reconciliation. See docs/operations/OPERATIONS.md before use. */
import { eq } from "drizzle-orm";
import { db } from "../src/infrastructure/db/client";
import { users } from "../src/infrastructure/db/schema";
import { can } from "../src/modules/auth/permissions";
import { reconcileContactDelivery } from "../src/modules/contact/service";

const NOTIFICATION_OUTCOMES = ["delivered", "not_delivered", "unchanged"] as const;
const ACKNOWLEDGMENT_OUTCOMES = ["sent", "failed", "disabled", "unchanged"] as const;

type NotificationOutcome = (typeof NOTIFICATION_OUTCOMES)[number];
type AcknowledgmentOutcome = (typeof ACKNOWLEDGMENT_OUTCOMES)[number];

function arg(name: string): string | undefined {
  const index = process.argv.indexOf(name);
  return index < 0 ? undefined : process.argv[index + 1];
}

function required(name: string): string {
  const value = arg(name)?.trim();
  if (!value) throw new Error(`${name} is required`);
  return value;
}

function outcome<T extends string>(name: string, allowed: readonly T[]): T {
  const value = required(name);
  if (!(allowed as readonly string[]).includes(value)) {
    throw new Error(`${name} must be one of: ${allowed.join(", ")}`);
  }
  return value as T;
}

async function main() {
  const id = required("--id");
  const actorId = required("--actor-id");
  const notification = outcome("--notification", NOTIFICATION_OUTCOMES);
  const acknowledgment = outcome("--acknowledgment", ACKNOWLEDGMENT_OUTCOMES);
  if (
    !process.argv.includes("--confirm-provider-checked") ||
    !process.argv.includes("--confirm-workers-stopped")
  ) {
    throw new Error(
      "Provider investigation and worker quiescence must be confirmed with --confirm-provider-checked and --confirm-workers-stopped",
    );
  }

  const [actor] = await db
    .select({ id: users.id, role: users.role, isActive: users.isActive })
    .from(users)
    .where(eq(users.id, actorId))
    .limit(1);
  if (!actor || !actor.isActive || !can(actor.role, "contact:manage")) {
    throw new Error("An active staff user with contact:manage is required");
  }

  await reconcileContactDelivery({
    id,
    actorUserId: actor.id,
    attemptId: arg("--attempt-id")?.trim() || null,
    acknowledgmentAttemptId: arg("--acknowledgment-attempt-id")?.trim() || null,
    notification: notification as NotificationOutcome,
    acknowledgment: acknowledgment as AcknowledgmentOutcome,
  });
  console.log("Contact delivery reconciled and audited.");
}

main()
  .then(() => process.exit(0))
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : "Reconciliation failed");
    process.exit(1);
  });
