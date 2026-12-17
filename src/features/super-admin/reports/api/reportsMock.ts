import type { AuditCategory } from "@/features/audit/types";
import type { ModuleKey } from "@/features/modules/types";
import type { PlanKey } from "@/features/plans/types";
import { fakeNetworkDelay, readMockDb } from "@/mocks/mockDb";
import type { FacilityStatus } from "@/features/super-admin/facilities/types";
import type { MonthFigures, PlatformReport } from "../types";

/*
  FAKE version of the reports API, used while VITE_USE_MOCK_API=true.
  A real server would work these numbers out with database queries;
  here we count them from the mock database.
*/

const MONTHS_IN_REPORT = 12;
const DAY = 24 * 60 * 60 * 1000;

/** "2026-12-17T09:00:00Z" -> "2026-12" */
function toMonth(iso: string): string {
  return iso.slice(0, 7);
}

/** The last `count` months as "YYYY-MM", oldest first, ending with this month. */
function lastMonths(count: number, today = new Date()): string[] {
  const months: string[] = [];
  for (let back = count - 1; back >= 0; back--) {
    const date = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - back, 1),
    );
    months.push(date.toISOString().slice(0, 7));
  }
  return months;
}

/** Counts how often each value appears: ["a","b","a"] -> { a: 2, b: 1 } */
function countBy<T extends string>(values: T[]): Map<T, number> {
  const counts = new Map<T, number>();
  for (const value of values) {
    counts.set(value, (counts.get(value) ?? 0) + 1);
  }
  return counts;
}

async function getPlatformReport(): Promise<PlatformReport> {
  await fakeNetworkDelay();
  const database = readMockDb();
  const { facilities, payments, tickets, auditLog, plans } = database;
  const now = new Date();

  const notArchived = facilities.filter((item) => item.status !== "closed");
  const isPaidPlan = (plan: PlanKey) => plan !== "trial";

  // ----- Headline numbers -----
  const openFacilityIds = new Set(notArchived.map((item) => item.id));
  const staffAccounts = new Set(
    database.memberships
      .filter(
        (item) =>
          item.status === "active" && openFacilityIds.has(item.facilityId),
      )
      .map((item) => item.accountId),
  );
  const payingAndActive = facilities.filter(
    (item) => item.status === "active" && isPaidPlan(item.subscription.plan),
  );
  const monthlyRevenue = payingAndActive.reduce(
    (total, item) =>
      total +
      (plans.find((plan) => plan.key === item.subscription.plan)
        ?.monthlyPrice ?? 0),
    0,
  );

  // ----- Month by month -----
  const months = lastMonths(MONTHS_IN_REPORT, now);
  const monthFigures: MonthFigures[] = months.map((month) => ({
    month,
    newFacilities: facilities.filter(
      (item) => toMonth(item.createdAt) === month,
    ).length,
    totalFacilities: facilities.filter(
      (item) => toMonth(item.createdAt) <= month,
    ).length,
    revenue: payments
      .filter((item) => toMonth(item.recordedAt) === month)
      .reduce((total, item) => total + item.amount, 0),
    newTickets: tickets.filter((item) => toMonth(item.createdAt) === month)
      .length,
  }));

  // ----- Facility journey -----
  const activated = facilities.filter((item) => item.status !== "pending");
  const paying = activated.filter((item) => isPaidPlan(item.subscription.plan));

  // ----- Breakdowns -----
  const byStatus = countBy<FacilityStatus>(
    facilities.map((item) => item.status),
  );
  const byPlan = countBy<PlanKey>(
    notArchived.map((item) => item.subscription.plan),
  );
  const moduleCounts = countBy<ModuleKey>(
    notArchived.flatMap((item) => item.modules),
  );
  const recentEvents = auditLog.filter(
    (event) => now.getTime() - new Date(event.createdAt).getTime() <= 30 * DAY,
  );
  const categoryCounts = countBy<AuditCategory>(
    recentEvents.map((event) => event.category),
  );

  return {
    generatedAt: now.toISOString(),
    totals: {
      activeFacilities: byStatus.get("active") ?? 0,
      staffAccounts: staffAccounts.size,
      monthlyRevenue,
      yearRevenue: monthFigures.reduce(
        (total, item) => total + item.revenue,
        0,
      ),
      openTickets: tickets.filter((item) => item.status !== "resolved").length,
    },
    journey: {
      registered: facilities.length,
      activated: activated.length,
      paying: paying.length,
      payingAndActive: payingAndActive.length,
    },
    facilitiesByStatus: {
      pending: byStatus.get("pending") ?? 0,
      active: byStatus.get("active") ?? 0,
      suspended: byStatus.get("suspended") ?? 0,
      closed: byStatus.get("closed") ?? 0,
    },
    facilitiesByPlan: {
      trial: byPlan.get("trial") ?? 0,
      basic: byPlan.get("basic") ?? 0,
      premium: byPlan.get("premium") ?? 0,
    },
    months: monthFigures,
    moduleUsage: [...moduleCounts]
      .map(([module, count]) => ({ module, facilities: count }))
      .sort((a, b) => b.facilities - a.facilities),
    activity: [...categoryCounts]
      .map(([category, count]) => ({ category, events: count }))
      .sort((a, b) => b.events - a.events),
  };
}

export const reportsMock = { getPlatformReport };
