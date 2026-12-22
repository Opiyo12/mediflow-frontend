import { Archive, Ban, CircleCheck, Clock } from "lucide-react";
import { StatCard } from "@/components/ui";
import { useTranslation } from "@/i18n";
import type { Facility } from "../types";
import { getFacilitiesUrl } from "../utils/facilityLinks";
import { countByStatus } from "../utils/filterFacilities";

/** One card per status. Clicking a card opens the list filtered by that status. */
export function FacilityStats({ facilities }: { facilities: Facility[] }) {
  const { t, plural } = useTranslation();
  const counts = countByStatus(facilities);
  const staffInActive = facilities
    .filter((facility) => facility.status === "active")
    .reduce((total, facility) => total + facility.staffCount, 0);

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label={t("facilityStatus.active")}
        value={counts.active}
        icon={CircleCheck}
        tone="success"
        hint={t(`facilities.stats.staffInUse.${plural(staffInActive)}`, {
          count: staffInActive,
        })}
        to={getFacilitiesUrl("active")}
      />
      <StatCard
        label={t("facilityStatus.pending")}
        value={counts.pending}
        icon={Clock}
        tone={counts.pending > 0 ? "warning" : "neutral"}
        hint={t("facilities.stats.pendingHint")}
        to={getFacilitiesUrl("pending")}
      />
      <StatCard
        label={t("facilityStatus.suspended")}
        value={counts.suspended}
        icon={Ban}
        tone={counts.suspended > 0 ? "danger" : "neutral"}
        hint={t("facilities.stats.suspendedHint")}
        to={getFacilitiesUrl("suspended")}
      />
      <StatCard
        label={t("facilityStatus.closed")}
        value={counts.closed}
        icon={Archive}
        tone="neutral"
        hint={t("facilities.stats.archivedHint")}
        to={getFacilitiesUrl("closed")}
      />
    </div>
  );
}
