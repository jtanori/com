import { isStaff, type UserRole } from "@/modules/auth/permissions";
import { UserDTO } from "@/modules/identity/service";

export class UnauthorizedError extends Error {
  constructor(message = "Authentication required") {
    super(message);
    this.name = "UnauthorizedError";
  }
}

export class ForbiddenError extends Error {
  constructor(message = "Access forbidden: insufficient permissions") {
    super(message);
    this.name = "ForbiddenError";
  }
}

/**
 * Asserts that a user is authenticated.
 */
export function assertAuthenticated(user: UserDTO | null): asserts user is UserDTO {
  if (!user) {
    throw new UnauthorizedError();
  }
}

/**
 * Asserts that an authenticated user holds the strict 'admin' role.
 *
 * NOTE (ISS-124): `owner` is a staff role that passes `assertStaff`, not this
 * guard. Keep using `assertStaff`/capability checks for "administrative
 * staff" intent; this guard exists only where the code genuinely means
 * "exactly admin".
 */
export function assertAdmin(user: UserDTO | null): asserts user is UserDTO & { role: "admin" } {
  assertAuthenticated(user);
  if (user.role !== "admin") {
    throw new ForbiddenError("Administrative role required");
  }
}

/**
 * Asserts that an authenticated user is administrative staff: `admin` or
 * `owner` (ISS-124 §A.4). This replaces hard-coded `role === "admin"` checks
 * whose intent is "store administrator".
 */
export function assertStaff(user: UserDTO | null): asserts user is UserDTO {
  assertAuthenticated(user);
  if (!isStaff(user.role)) {
    throw new ForbiddenError("Administrative staff role required");
  }
}

/**
 * Asserts that a user has one of the permitted roles.
 */
export function assertRole(user: UserDTO | null, allowedRoles: UserRole[]): asserts user is UserDTO {
  assertAuthenticated(user);
  if (!allowedRoles.includes(user.role)) {
    throw new ForbiddenError(`Permitted roles: ${allowedRoles.join(", ")}`);
  }
}