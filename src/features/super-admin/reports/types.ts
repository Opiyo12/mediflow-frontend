import type { AuditCategory } from "@/features/audit";
import type { ModuleKey } from "@/features/modules";
import type { PlanKey } from "@/features/plans";
import type { FacilityStatus } from "@/features/super-admin/facilities";

/** The figures of one calendar month. */
export interface MonthFigures {
  /** "2026-12" */
  month: string;
  /** Facilities registered that month. */
  newFacilities: number;
  /** Facilities registered up to the end of that month (archived ones included). */
  totalFacilities: number;
  /** Payments received that month, in PLATFORM_CURRENCY. */
  revenue: number;
  /** Support tickets opened that month. */
  newTickets: number;
}

/**
 * The road every facility travels. Each step is part of the step before it,
 * so the numbers can only go down from left to right.
 */
export interface FacilityJourney {
  /** Every facility ever registered. */
  registered: number;
  /** ...that were activated at least once (not pending any more). */
  activated: number;
  /** ...that moved to a paid plan (Basic or Premium). */
  paying: number;
  /** ...that are on a paid plan AND active today. */
  payingAndActive: number;
}

/** The whole platform in numbers. The server works it out; the page only shows it. */
export interface PlatformReport {
  generatedAt: string;
  totals: {
    activeFacilities: number;
    /** People who work at a facility that isn't archived. */
    staffAccounts: number;
    /** What active facilities on paid plans pay each month. */
    monthlyRevenue: number;
    /** Payments received in the last 12 months. */
    yearRevenue: number;
    openTickets: number;
  };
  journey: FacilityJourney;
  facilitiesByStatus: Record<FacilityStatus, number>;
  /** Facilities that aren't archived, per plan. */
  facilitiesByPlan: Record<PlanKey, number>;
  /** The last 12 months, oldest first. */
  months: MonthFigures[];
  /** How many facilities (not archived) use each module, most used first. */
  moduleUsage: { module: ModuleKey; facilities: number }[];
  /** Audit events of the last 30 days, per category, most first. */
  activity: { category: AuditCategory; events: number }[];
}
