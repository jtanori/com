import { describe, it, expect } from "vitest";
import {
  can,
  assertCan,
  isStaff,
  isOwnerRole,
  isUserRole,
  USER_ROLES,
  type Capability,
} from "@/modules/auth/permissions";

const ALL_CAPABILITIES: Capability[] = [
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
  "legal:manage",
  "owners:manage",
];

describe("RBAC Capability Matrix (Customer, Collaborator, Admin)", () => {
  it("restricts customers from portal and backoffice capabilities", () => {
    expect(can("customer", "portal:access")).toBe(false);
    expect(can("customer", "orders:view_assigned")).toBe(false);
    expect(can("customer", "users:manage")).toBe(false);
    expect(() => assertCan({ role: "customer" }, "portal:access")).toThrow(/Forbidden/);
  });

  it("grants collaborators operational capabilities while blocking admin-only capabilities", () => {
    expect(can("collaborator", "portal:access")).toBe(true);
    expect(can("collaborator", "orders:view_assigned")).toBe(true);
    expect(can("collaborator", "orders:update_assigned")).toBe(true);
    expect(can("collaborator", "bookings:manage_own_schedule")).toBe(true);
    expect(can("collaborator", "bookings:conduct_session")).toBe(true);

    // Collaborators must NOT have store-wide admin capabilities
    expect(can("collaborator", "orders:view_all")).toBe(false);
    expect(can("collaborator", "orders:assign")).toBe(false);
    expect(can("collaborator", "users:manage")).toBe(false);
    expect(can("collaborator", "catalog:manage")).toBe(false);
    expect(can("collaborator", "jobs:manage")).toBe(false);
  });

  it("grants admins all store capabilities", () => {
    expect(can("admin", "portal:access")).toBe(true);
    expect(can("admin", "orders:view_all")).toBe(true);
    expect(can("admin", "orders:assign")).toBe(true);
    expect(can("admin", "users:manage")).toBe(true);
    expect(can("admin", "catalog:manage")).toBe(true);
    expect(can("admin", "jobs:manage")).toBe(true);
  });
});

// ---------------------------------------------------------------------------
// ISS-124 OWN-AC-01: owner role + capability matrix
// ---------------------------------------------------------------------------

describe("Owner Role Capability Matrix (ISS-124)", () => {
  it("grants owner every capability, including the two owner-only ones", () => {
    for (const capability of ALL_CAPABILITIES) {
      expect(can("owner", capability), `owner missing ${capability}`).toBe(true);
    }
    expect(can("owner", "legal:manage")).toBe(true);
    expect(can("owner", "owners:manage")).toBe(true);
  });

  it("makes owner a strict superset of admin", () => {
    for (const capability of ALL_CAPABILITIES) {
      if (can("admin", capability)) {
        expect(can("owner", capability), `owner missing admin capability ${capability}`).toBe(true);
      }
    }
  });

  it("never grants the owner capabilities to admin, collaborator, or customer", () => {
    for (const role of ["admin", "collaborator", "customer"]) {
      expect(can(role, "legal:manage"), `${role} must not have legal:manage`).toBe(false);
      expect(can(role, "owners:manage"), `${role} must not have owners:manage`).toBe(false);
    }
  });

  it("keeps collaborator revenue opacity: orders:view_all is staff-only", () => {
    expect(can("collaborator", "orders:view_all")).toBe(false);
    expect(can("admin", "orders:view_all")).toBe(true);
    expect(can("owner", "orders:view_all")).toBe(true);
  });

  it("grants nothing to unknown, null, or undefined roles", () => {
    expect(can("superuser", "portal:access")).toBe(false);
    expect(can("", "portal:access")).toBe(false);
    expect(can(null, "portal:access")).toBe(false);
    expect(can(undefined, "portal:access")).toBe(false);
    expect(() => assertCan({ role: "superuser" }, "portal:access")).toThrow(/Forbidden/);
  });

  it("isStaff is exactly admin | owner", () => {
    expect(isStaff("admin")).toBe(true);
    expect(isStaff("owner")).toBe(true);
    expect(isStaff("collaborator")).toBe(false);
    expect(isStaff("customer")).toBe(false);
    expect(isStaff("system")).toBe(false);
    expect(isStaff(null)).toBe(false);
    expect(isStaff(undefined)).toBe(false);
  });

  it("isOwnerRole identifies the owner role only", () => {
    expect(isOwnerRole("owner")).toBe(true);
    expect(isOwnerRole("admin")).toBe(false);
    expect(isOwnerRole(null)).toBe(false);
  });

  it("isUserRole accepts exactly the four allowed roles (mirrors the DB check constraint)", () => {
    for (const role of USER_ROLES) {
      expect(isUserRole(role)).toBe(true);
    }
    expect(USER_ROLES).toEqual(["customer", "collaborator", "admin", "owner"]);
    expect(isUserRole("superuser")).toBe(false);
    expect(isUserRole("")).toBe(false);
    expect(isUserRole(null)).toBe(false);
    expect(isUserRole(42)).toBe(false);
    expect(isUserRole({ toString: () => "owner" })).toBe(false);
  });
});
