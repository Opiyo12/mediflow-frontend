import type { Facility, FacilityStatus, FacilityType, PlanKey } from "../types";
import { formatLocation } from "./formatAddress";

export type StatusFilter = "all" | FacilityStatus;

export interface FacilityFilters {
  search: string;
  status: StatusFilter;
  /** "" = any type */
  type: FacilityType | "";
  /** "" = any plan */
  plan: PlanKey | "";
}

/** Keeps the facilities that match every filter. */
export function filterFacilities(
  facilities: Facility[],
  filters: FacilityFilters,
): Facility[] {
  const search = filters.search.trim().toLowerCase();

  return facilities.filter((facility) => {
    const searchableText = [
      facility.name,
      facility.registrationNumber,
      formatLocation(facility.address),
      facility.adminName,
    ]
      .join(" ")
      .toLowerCase();

    const matchesSearch = search === "" || searchableText.includes(search);
    const matchesStatus =
      filters.status === "all" || facility.status === filters.status;
    const matchesType = filters.type === "" || facility.type === filters.type;
    const matchesPlan =
      filters.plan === "" || facility.subscription.plan === filters.plan;

    return matchesSearch && matchesStatus && matchesType && matchesPlan;
  });
}

/** How many facilities have each status, e.g. { active: 2, pending: 1, ... }. */
export function countByStatus(
  facilities: Facility[],
): Record<FacilityStatus, number> {
  const counts = { pending: 0, active: 0, suspended: 0, closed: 0 };
  for (const facility of facilities) {
    counts[facility.status] += 1;
  }
  return counts;
}
