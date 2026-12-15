import { useState } from "react";
import { Search } from "lucide-react";
import { EmptyState, FilterTabs, TextField } from "@/components/ui";
import type { Facility } from "../types";
import { filterFacilities } from "../utils/filterFacilities";
import type { StatusFilter } from "../utils/filterFacilities";
import { FacilitiesTable } from "./FacilitiesTable";

/** The facilities table with a search box and status tabs above it. */
export function FacilityList({ facilities }: { facilities: Facility[] }) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");

  const visibleFacilities = filterFacilities(facilities, search, statusFilter);

  function countWithStatus(status: StatusFilter) {
    return filterFacilities(facilities, "", status).length;
  }

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4">
        <TextField
          id="facility-search"
          label="Search facilities"
          hideLabel
          type="search"
          placeholder="Search by name, location or admin"
          icon={Search}
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          className="w-full sm:w-80"
        />
        <FilterTabs
          label="Filter by status"
          value={statusFilter}
          onChange={setStatusFilter}
          tabs={[
            { value: "all", label: "All", count: countWithStatus("all") },
            {
              value: "active",
              label: "Active",
              count: countWithStatus("active"),
            },
            {
              value: "suspended",
              label: "Suspended",
              count: countWithStatus("suspended"),
            },
          ]}
        />
      </div>

      {visibleFacilities.length > 0 ? (
        <FacilitiesTable facilities={visibleFacilities} />
      ) : (
        <EmptyState
          icon={Search}
          title="No matching facilities"
          description="Try a different search, or choose another status."
        />
      )}
    </>
  );
}
