import { notFound, redirect } from "next/navigation";
import { localePath } from "@/i18n/paths";
import { can, isStaff, type Capability } from "./permissions";
import { getCurrentUser, type CurrentUser } from "./service";

/**
 * Page-level portal guard (ISS-315 / FE-PORTAL).
 *
 * The admin layout is a UI convenience: a Server Component page can be rendered
 * without its layout (direct invocation, prefetching, a future route move). Each
 * personal portal page therefore resolves the live session and its own
 * capability before it reads orders, sessions or profiles. In particular the
 * collaborator profile bootstrap writes rows, so it must never run on a denied
 * request.
 *
 * A missing/inactive session redirects to login, matching the layout. An
 * authenticated actor that lacks the capability gets `notFound()`: the page does
 * not exist for that role, and a denied render reveals nothing.
 */
export async function requirePortalUser(locale: string): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) {
    redirect(localePath(locale, "/login"));
  }
  // An authenticated actor without portal access is denied, not sent back to a
  // login form that would accept the same account again.
  if (!can(user.role, "portal:access")) {
    notFound();
  }
  return user;
}

export async function requirePortalPage(
  locale: string,
  capability: Capability,
): Promise<CurrentUser> {
  const user = await requirePortalUser(locale);
  if (!can(user.role, capability)) {
    notFound();
  }
  return user;
}

/**
 * `/admin` has two dashboards. Staff need `orders:view_all`; every other portal
 * role must hold `orders:view_assigned` (only collaborators do). Keeping this
 * as an allow-list prevents a future portal role from falling into a
 * "not a collaborator, therefore staff" branch.
 */
export async function requireDashboardPage(locale: string): Promise<CurrentUser> {
  const user = await requirePortalUser(locale);
  const staffDashboard = isStaff(user.role) && can(user.role, "orders:view_all");
  const collaboratorDashboard = can(user.role, "orders:view_assigned");
  if (!staffDashboard && !collaboratorDashboard) {
    notFound();
  }
  return user;
}
