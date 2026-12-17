import type { AuditCategory, AuditEvent } from "@/features/audit";

/*
  The rules of the Audit Logs page that aren't UI:
  the filters, the headline numbers and the CSV export.
*/

export type AuditPeriod = "day" | "week" | "month" | "all";

export interface AuditFilters {
  category: "all" | AuditCategory;
  /** "" = all facilities, "platform" = only events about no facility, else a facility id. */
  facility: string;
  /** "" = everyone, else the person's email. */
  actor: string;
  period: AuditPeriod;
  /** true = hide "info" events. */
  importantOnly: boolean;
  search: string;
}

export const EMPTY_AUDIT_FILTERS: AuditFilters = {
  category: "all",
  facility: "",
  actor: "",
  period: "all",
  importantOnly: false,
  search: "",
};

const HOUR = 60 * 60 * 1000;
const PERIOD_HOURS: Record<Exclude<AuditPeriod, "all">, number> = {
  day: 24,
  week: 24 * 7,
  month: 24 * 30,
};

/** true when the event happened within the last `hours` hours. */
function isWithinHours(event: AuditEvent, hours: number, now = Date.now()) {
  return now - new Date(event.createdAt).getTime() <= hours * HOUR;
}

/** Does the event match every chosen filter? */
export function matchesAuditFilters(
  event: AuditEvent,
  filters: AuditFilters,
): boolean {
  const search = filters.search.trim().toLowerCase();
  const text =
    `${event.message} ${event.actorName} ${event.actorEmail} ${event.facilityName ?? ""} ${event.action}`.toLowerCase();

  return (
    (filters.category === "all" || event.category === filters.category) &&
    (filters.facility === "" ||
      (filters.facility === "platform"
        ? event.facilityId === null
        : event.facilityId === filters.facility)) &&
    (filters.actor === "" || event.actorEmail === filters.actor) &&
    (filters.period === "all" ||
      isWithinHours(event, PERIOD_HOURS[filters.period])) &&
    (!filters.importantOnly || event.severity !== "info") &&
    text.includes(search)
  );
}

/** The headline numbers at the top of the page. */
export function getAuditTotals(events: AuditEvent[]) {
  const lastWeek = events.filter((event) =>
    isWithinHours(event, PERIOD_HOURS.week),
  );
  return {
    lastDay: events.filter((event) => isWithinHours(event, PERIOD_HOURS.day))
      .length,
    warnings: lastWeek.filter((event) => event.severity === "warning").length,
    failedSignIns: lastWeek.filter(
      (event) => event.action === "auth.sign_in_failed",
    ).length,
    critical: events.filter(
      (event) =>
        event.severity === "critical" &&
        isWithinHours(event, PERIOD_HOURS.month),
    ).length,
  };
}

/** Every facility and every person that appears in the log, for the dropdowns. */
export function getFilterOptions(events: AuditEvent[]) {
  const facilities = new Map<string, string>();
  const people = new Map<string, string>();
  for (const event of events) {
    if (event.facilityId) {
      facilities.set(event.facilityId, event.facilityName ?? event.facilityId);
    }
    if (event.actorEmail) {
      people.set(event.actorEmail, event.actorName);
    }
  }
  const toOptions = (map: Map<string, string>) =>
    [...map]
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label));

  return { facilities: toOptions(facilities), people: toOptions(people) };
}

/** The events as CSV rows (for "Export CSV"). */
export function toCsvRows(events: AuditEvent[]) {
  return {
    header: [
      "Date (UTC)",
      "Category",
      "Severity",
      "Action",
      "Event",
      "Facility",
      "By",
      "Email",
    ],
    rows: events.map((event) => [
      event.createdAt,
      event.category,
      event.severity,
      event.action,
      event.message,
      event.facilityName ?? "Platform",
      event.actorName,
      event.actorEmail,
    ]),
  };
}
