import type { FacilityRole } from "@/features/auth";
import type { StaffMember } from "../types";

export type StaffStatusFilter = "active" | "inactive" | "all";

export interface StaffFilters {
  search: string;
  status: StaffStatusFilter;
  /** "" = any role */
  role: FacilityRole | "";
}

/** Keeps the staff that match every filter. */
export function filterStaff(
  members: StaffMember[],
  filters: StaffFilters,
): StaffMember[] {
  const search = filters.search.trim().toLowerCase();
  return members.filter(
    (member) =>
      (search === "" ||
        `${member.fullName} ${member.email}`.toLowerCase().includes(search)) &&
      (filters.status === "all" || member.status === filters.status) &&
      (filters.role === "" || member.role === filters.role),
  );
}
