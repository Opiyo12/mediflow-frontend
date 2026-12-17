import { useState } from "react";
import { useSearchParams } from "react-router";
import { Search } from "lucide-react";
import {
  Button,
  EmptyState,
  FilterTabs,
  Select,
  TextField,
} from "@/components/ui";
import { PLAN_KEYS } from "@/features/plans";
import { useTranslation } from "@/i18n";
import { FACILITY_TYPE_OPTIONS } from "../constants";
import type { Facility, FacilityType, PlanKey } from "../types";
import { countByStatus, filterFacilities } from "../utils/filterFacilities";
import type { StatusFilter } from "../utils/filterFacilities";
import { FacilitiesTable } from "./FacilitiesTable";

const STATUS_FILTERS: StatusFilter[] = [
  "all",
  "pending",
  "active",
  "suspended",
  "closed",
];

/** The facilities table with search, status tabs and dropdown filters above it. */
export function FacilityList({ facilities }: { facilities: Facility[] }) {
  const { t } = useTranslation();
  const planOptions = PLAN_KEYS.map((key) => ({
    value: key,
    label: t(`plan.${key}.name`),
  }));

  // The status lives in the URL (?status=pending), so dashboard cards can link to it.
  const [searchParams, setSearchParams] = useSearchParams();
  const statusParam = searchParams.get("status") as StatusFilter | null;
  const status =
    statusParam && STATUS_FILTERS.includes(statusParam) ? statusParam : "all";

  const [search, setSearch] = useState("");
  const [type, setType] = useState<FacilityType | "">("");
  const [plan, setPlan] = useState<PlanKey | "">("");

  const visibleFacilities = filterFacilities(facilities, {
    search,
    status,
    type,
    plan,
  });
  const counts = countByStatus(facilities);
  const hasFilters =
    search !== "" || type !== "" || plan !== "" || status !== "all";

  function changeStatus(newStatus: StatusFilter) {
    setSearchParams(newStatus === "all" ? {} : { status: newStatus });
  }

  function clearFilters() {
    setSearch("");
    setType("");
    setPlan("");
    changeStatus("all");
  }

  return (
    <>
      <div className="space-y-4 border-b border-line p-4">
        <FilterTabs
          label="Filter by status"
          value={status}
          onChange={changeStatus}
          tabs={[
            { value: "all", label: "All", count: facilities.length },
            { value: "pending", label: "Pending", count: counts.pending },
            { value: "active", label: "Active", count: counts.active },
            { value: "suspended", label: "Suspended", count: counts.suspended },
            { value: "closed", label: "Archived", count: counts.closed },
          ]}
        />

        <div className="flex flex-wrap gap-3">
          <TextField
            id="facility-search"
            label="Search facilities"
            hideLabel
            type="search"
            placeholder="Search name, reg. number, location or admin"
            icon={Search}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full sm:flex-1"
          />
          <Select
            id="facility-type-filter"
            label="Facility type"
            hideLabel
            options={[
              { value: "", label: "All types" },
              ...FACILITY_TYPE_OPTIONS,
            ]}
            value={type}
            onChange={(event) =>
              setType(event.target.value as FacilityType | "")
            }
            className="w-full sm:w-44"
          />
          <Select
            id="facility-plan-filter"
            label="Plan"
            hideLabel
            options={[{ value: "", label: "All plans" }, ...planOptions]}
            value={plan}
            onChange={(event) => setPlan(event.target.value as PlanKey | "")}
            className="w-full sm:w-40"
          />
        </div>
      </div>

      {visibleFacilities.length > 0 ? (
        <FacilitiesTable facilities={visibleFacilities} />
      ) : (
        <EmptyState
          icon={Search}
          title="No matching facilities"
          description="Try a different search, or change the filters."
          action={
            hasFilters && (
              <Button variant="secondary" onClick={clearFilters}>
                Clear filters
              </Button>
            )
          }
        />
      )}
    </>
  );
}
