import { Archive, Ban, CircleCheck, Clock } from "lucide-react";
import { StatCard } from "@/components/ui";
import { pluralize } from "@/lib/format";
import type { Facility } from "../types";
import { getFacilitiesUrl } from "../utils/facilityLinks";
import { countByStatus } from "../utils/filterFacilities";

/** One card per status. Clicking a card opens the list filtered by that status. */
export function FacilityStats({ facilities }: { facilities: Facility[] }) {
  const counts = countByStatus(facilities);
  const staffInActive = facilities
    .filter((facility) => facility.status === "active")
    .reduce((total, facility) => total + facility.staffCount, 0);

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Active"
        value={counts.active}
        icon={CircleCheck}
        tone="success"
        hint={`${pluralize(staffInActive, "staff account")} in use`}
        to={getFacilitiesUrl("active")}
      />
      <StatCard
        label="Pending activation"
        value={counts.pending}
        icon={Clock}
        tone={counts.pending > 0 ? "warning" : "neutral"}
        hint="Waiting for you to activate"
        to={getFacilitiesUrl("pending")}
      />
      <StatCard
        label="Suspended"
        value={counts.suspended}
        icon={Ban}
        tone={counts.suspended > 0 ? "danger" : "neutral"}
        hint="Sign-in is blocked"
        to={getFacilitiesUrl("suspended")}
      />
      <StatCard
        label="Archived"
        value={counts.closed}
        icon={Archive}
        tone="neutral"
        hint="Closed, can be restored"
        to={getFacilitiesUrl("closed")}
      />
    </div>
  );
}
