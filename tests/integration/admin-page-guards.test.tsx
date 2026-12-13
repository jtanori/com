import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { eq, inArray } from "drizzle-orm";
import { db } from "@/infrastructure/db/client";
import {
  users,
  collaboratorProfiles,
  collaboratorAvailability,
  availabilityExceptions,
} from "@/infrastructure/db/schema";

/**
 * ISS-315 / FE-PORTAL: a personal portal page must authorize before it starts
 * protected work. The layout is a convenience; this suite calls each page
 * directly (no layout) and asserts that a denied actor triggers no profile or
 * availability write and no assigned-order/session read.
 *
 * Only the request-context adapters are doubled. Page guards, services and the
 * database run for real, so a missing guard fails here rather than in a mock.
 */
const actor = vi.hoisted(
  () => ({ current: null as null | { id: string; email: string; role: string } }),
);

vi.mock("@/modules/auth/service", () => ({ getCurrentUser: async () => actor.current }));
vi.mock("next-intl/server", () => ({
  getTranslations: async () => (key: string) => key,
}));
vi.mock("next/navigation", () => ({
  // Carry the framework digest: this suite shares a worker with the action
  // suites (`isolate: false`), and a plain Error would hide the real redirect
  // target from the action suites' `captureRedirect` helpers.
  redirect: (url: string) => {
    throw Object.assign(new Error(`NEXT_REDIRECT:${url}`), {
      digest: `NEXT_REDIRECT;replace;${url};307;`,
    });
  },
  notFound: () => {
    throw new Error("NOT_FOUND");
  },
}));
vi.mock("@/app/[locale]/admin/_list-boundary", () => ({
  withListBoundary: (page: unknown) => page,
}));
vi.mock("@/app/actions/portal", () => ({
  updateOrderStatusAction: vi.fn(),
  saveCollaboratorProfileAction: vi.fn(),
  saveCollaboratorAvailabilityAction: vi.fn(),
  addAvailabilityExceptionAction: vi.fn(),
  deleteAvailabilityExceptionAction: vi.fn(),
  updateCollaboratorBookingSessionStatusAction: vi.fn(),
}));
vi.mock("@/app/actions/commerce", () => ({ adjustInventoryAction: vi.fn() }));

import Dashboard from "@/app/[locale]/admin/page";
import MyProfile from "@/app/[locale]/admin/my-profile/page";
import MyOrders from "@/app/[locale]/admin/my-orders/page";
import MyCalendar from "@/app/[locale]/admin/my-calendar/page";
import MySessions from "@/app/[locale]/admin/my-sessions/page";
import { collaboratorService } from "@/modules/collaborators/service";

const prefix = `fe-portal-${Date.now()}`;
const params = Promise.resolve({ locale: "en" });
const userIds: string[] = [];
let customerId: string;
let collaboratorId: string;
let adminId: string;
let ownerId: string;
let bookingsOffId: string;

type Page = (props: {
  params: Promise<{ locale: string }>;
  searchParams?: Promise<Record<string, string>>;
}) => Promise<unknown>;

const pages: Array<[string, Page]> = [
  ["dashboard", Dashboard as unknown as Page],
  ["my-profile", MyProfile as unknown as Page],
  ["my-orders", MyOrders as unknown as Page],
  ["my-calendar", MyCalendar as unknown as Page],
  ["my-sessions", MySessions as unknown as Page],
];

function props(searchParams: Record<string, string> = {}) {
  return { params, searchParams: Promise.resolve(searchParams) };
}

async function rowCounts(userId: string) {
  const profiles = await db
    .select({ id: collaboratorProfiles.userId })
    .from(collaboratorProfiles)
    .where(eq(collaboratorProfiles.userId, userId));
  const windows = await db
    .select({ id: collaboratorAvailability.id })
    .from(collaboratorAvailability)
    .where(eq(collaboratorAvailability.collaboratorId, userId));
  return { profiles: profiles.length, windows: windows.length };
}

beforeAll(async () => {
  const rows = await db
    .insert(users)
    .values([
      { email: `${prefix}-customer@example.com`, passwordHash: "h", role: "customer" },
      { email: `${prefix}-collaborator@example.com`, passwordHash: "h", role: "collaborator" },
      { email: `${prefix}-bookings-off@example.com`, passwordHash: "h", role: "collaborator" },
      { email: `${prefix}-admin@example.com`, passwordHash: "h", role: "admin" },
      { email: `${prefix}-owner@example.com`, passwordHash: "h", role: "owner" },
    ])
    .returning();
  customerId = rows[0]!.id;
  collaboratorId = rows[1]!.id;
  bookingsOffId = rows[2]!.id;
  adminId = rows[3]!.id;
  ownerId = rows[4]!.id;
  userIds.push(...rows.map((row) => row.id));

  await db.insert(collaboratorProfiles).values({
    userId: bookingsOffId,
    displayName: "Bookings off",
    timezone: "America/New_York",
    isAcceptingBookings: false,
  });
});

beforeEach(() => {
  vi.clearAllMocks();
  actor.current = { id: customerId, email: `${prefix}-customer@example.com`, role: "customer" };
});

afterAll(async () => {
  if (userIds.length === 0) return;
  await db
    .delete(availabilityExceptions)
    .where(inArray(availabilityExceptions.collaboratorId, userIds));
  await db
    .delete(collaboratorAvailability)
    .where(inArray(collaboratorAvailability.collaboratorId, userIds));
  await db.delete(collaboratorProfiles).where(inArray(collaboratorProfiles.userId, userIds));
  await db.delete(users).where(inArray(users.id, userIds));
});

describe("ISS-315 page guards run before protected work", () => {
  it("redirects every personal page to login without a live session", async () => {
    actor.current = null;
    for (const [name, page] of pages) {
      await expect(page(props()), `${name} must redirect`).rejects.toThrow(
        "REDIRECT:/en/login",
      );
    }
    expect(await rowCounts(customerId)).toEqual({ profiles: 0, windows: 0 });
  });

  it("denies a customer on all five pages without reading or writing portal data", async () => {
    const ensure = vi.spyOn(collaboratorService, "ensureCollaboratorProfile");
    const assigned = vi.spyOn(collaboratorService, "getAssignedOrdersForCollaborator");
    const sessions = vi.spyOn(collaboratorService, "getCollaboratorSessions");
    const weekly = vi.spyOn(collaboratorService, "getWeeklyAvailability");

    for (const [name, page] of pages) {
      await expect(page(props()), `${name} must deny a customer`).rejects.toThrow("NOT_FOUND");
    }

    expect(ensure).not.toHaveBeenCalled();
    expect(assigned).not.toHaveBeenCalled();
    expect(sessions).not.toHaveBeenCalled();
    expect(weekly).not.toHaveBeenCalled();
    expect(await rowCounts(customerId)).toEqual({ profiles: 0, windows: 0 });
  });

  it("allows a collaborator and creates the profile only after authorization", async () => {
    actor.current = {
      id: collaboratorId,
      email: `${prefix}-collaborator@example.com`,
      role: "collaborator",
    };

    for (const [name, page] of pages) {
      const element = await page(props());
      expect(element, `${name} must render for a collaborator`).toBeTruthy();
    }

    const counts = await rowCounts(collaboratorId);
    expect(counts.profiles).toBe(1);
    expect(counts.windows).toBe(5);
  });

  it("renders the collaborator dashboard without staff figures", async () => {
    actor.current = {
      id: collaboratorId,
      email: `${prefix}-collaborator@example.com`,
      role: "collaborator",
    };
    const html = renderToStaticMarkup((await MyOrders(props())) as never);
    expect(html).toContain('data-testid="collaborator-orders"');
    expect(html).not.toContain("totalInCents");
  });

  it("keeps the booking-disabled redirect for authorized collaborators", async () => {
    actor.current = {
      id: bookingsOffId,
      email: `${prefix}-bookings-off@example.com`,
      role: "collaborator",
    };
    await expect(MyCalendar(props())).rejects.toThrow("REDIRECT:/en/admin");
    await expect(MySessions(props())).rejects.toThrow("REDIRECT:/en/admin");
    // The dashboard stays reachable; only the booking views redirect.
    await expect(Dashboard(props())).resolves.toBeTruthy();
  });

  it("allows staff dashboards and personal views through their capabilities", async () => {
    for (const [id, role] of [
      [adminId, "admin"],
      [ownerId, "owner"],
    ] as const) {
      actor.current = { id, email: `${prefix}-${role}@example.com`, role };
      await expect(Dashboard(props())).resolves.toBeTruthy();
      await expect(MyOrders(props())).resolves.toBeTruthy();
      await expect(MySessions(props())).resolves.toBeTruthy();
    }
  });
});
