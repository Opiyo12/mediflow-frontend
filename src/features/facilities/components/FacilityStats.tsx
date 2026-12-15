import { Ban, Building2, CircleCheck, Users } from "lucide-react";
import { StatCard } from "@/components/ui";
import type { Facility } from "../types";

/** Headline numbers about all facilities. */
export function FacilityStats({ facilities }: { facilities: Facility[] }) {
  const activeCount = facilities.filter((f) => f.status === "active").length;
  const suspendedCount = facilities.length - activeCount;
  const staffCount = facilities.reduce((total, f) => total + f.staffCount, 0);

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Total facilities"
        value={facilities.length}
        icon={Building2}
      />
      <StatCard
        label="Active"
        value={activeCount}
        icon={CircleCheck}
        tone="success"
        hint="Staff can sign in"
      />
      <StatCard
        label="Suspended"
        value={suspendedCount}
        icon={Ban}
        tone={suspendedCount > 0 ? "danger" : "primary"}
        hint="Sign-in is blocked"
      />
      <StatCard
        label="Staff accounts"
        value={staffCount}
        icon={Users}
        hint="Across all facilities"
      />
    </div>
  );
}
