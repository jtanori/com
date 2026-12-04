export type UserRole = "customer" | "collaborator" | "admin" | "owner";

export type Capability =
  | "portal:access"
  | "orders:view_assigned"
  | "orders:update_assigned"
  | "orders:view_all"
  | "orders:assign"
  | "bookings:manage_own_schedule"
  | "bookings:conduct_session"
  | "bookings:manage_all"
  | "catalog:manage"
  | "inventory:manage"
  | "users:manage"
  | "jobs:manage"
  | "legal:manage"
  | "owners:manage";

/** Every role value the `users.role` column accepts (ISS-124, mirrored by a DB check constraint). */
export const USER_ROLES: readonly UserRole[] = ["customer", "collaborator", "admin", "owner"];

const CUSTOMER_CAPABILITIES: ReadonlySet<Capability> = new Set<Capability>([]);

const COLLABORATOR_CAPABILITIES: ReadonlySet<Capability> = new Set<Capability>([
  "portal:access",
  "orders:view_assigned",
  "orders:update_assigned",
  "bookings:manage_own_schedule",
  "bookings:conduct_session",
]);

const ADMIN_CAPABILITIES: ReadonlySet<Capability> = new Set<Capability>([
  "portal:access",
  "orders:view_assigned",
  "orders:update_assigned",
  "orders:view_all",
  "orders:assign",
  "bookings:manage_own_schedule",
  "bookings:conduct_session",
  "bookings:manage_all",
  "catalog:manage",
  "inventory:manage",
  "users:manage",
  "jobs:manage",
]);

/**
 * Owner = every admin capability plus the two owner-only capabilities
 * (ISS-124 §A). `legal:manage` and `owners:manage` are never granted to any
 * other role; an admin cannot obtain them by any action path.
 */
const OWNER_CAPABILITIES: ReadonlySet<Capability> = new Set<Capability>([
  ...ADMIN_CAPABILITIES,
  "legal:manage",
  "owners:manage",
]);

const ROLE_CAPABILITIES: Record<UserRole, ReadonlySet<Capability>> = {
  customer: CUSTOMER_CAPABILITIES,
  collaborator: COLLABORATOR_CAPABILITIES,
  admin: ADMIN_CAPABILITIES,
  owner: OWNER_CAPABILITIES,
};

const STAFF_ROLES: ReadonlySet<string> = new Set<string>(["admin", "owner"]);

export function isUserRole(value: unknown): value is UserRole {
  return typeof value === "string" && (USER_ROLES as readonly string[]).includes(value);
}

/**
 * "Administrative staff" = admin or owner (ISS-124 §A.4). Use this — or a
 * capability check — wherever code previously hard-coded `role === "admin"`
 * with the intent "store administrator". Financial visibility stays keyed to
 * `orders:view_all` (admin + owner), never to `isStaff`, so collaborator
 * revenue opacity is preserved by construction.
 */
export function isStaff(role: string | null | undefined): boolean {
  if (!role) return false;
  return STAFF_ROLES.has(role);
}

export function isOwnerRole(role: string | null | undefined): boolean {
  return role === "owner";
}

export function can(role: string | null | undefined, capability: Capability): boolean {
  if (!role) return false;
  if (!isUserRole(role)) return false;
  const set = ROLE_CAPABILITIES[role];
  return set.has(capability);
}

export function assertCan(
  user: { id?: string; role: string } | null | undefined,
  capability: Capability
): void {
  if (!user || !can(user.role, capability)) {
    throw new Error(`Forbidden: missing capability '${capability}'`);
  }
}