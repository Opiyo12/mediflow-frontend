import type { Facility, FacilityStatus } from "../types";

export type StatusFilter = "all" | FacilityStatus;

/** Keeps the facilities that match the search text and the chosen status. */
export function filterFacilities(
  facilities: Facility[],
  searchText: string,
  status: StatusFilter,
): Facility[] {
  const search = searchText.trim().toLowerCase();

  return facilities.filter((facility) => {
    const matchesStatus = status === "all" || facility.status === status;
    const matchesSearch =
      search === "" ||
      facility.name.toLowerCase().includes(search) ||
      facility.location.toLowerCase().includes(search) ||
      facility.adminName.toLowerCase().includes(search);

    return matchesStatus && matchesSearch;
  });
}
