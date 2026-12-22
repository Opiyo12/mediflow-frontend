import { Link } from "react-router";
import { ChevronRight } from "lucide-react";
import { PlanBadge } from "@/features/plans";
import { useTranslation } from "@/i18n";
import type { Facility } from "../types";
import { getFacilityUrl } from "../utils/facilityLinks";
import { formatLocation } from "../utils/formatAddress";
import { FacilityStatusBadge } from "./FacilityStatusBadge";

const COLUMNS = [
  "facility",
  "location",
  "administrator",
  "plan",
  "status",
] as const;

/** A table of facilities. Each row opens the facility's details page. */
export function FacilitiesTable({ facilities }: { facilities: Facility[] }) {
  const { t } = useTranslation();

  return (
    <div className="relative overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-muted/60 text-xs font-medium tracking-wide text-fg-muted uppercase">
          <tr>
            {COLUMNS.map((column) => (
              <th
                key={column}
                scope="col"
                className="px-5 py-3 whitespace-nowrap"
              >
                {t(`facilities.col.${column}`)}
              </th>
            ))}
            <th scope="col">
              <span className="sr-only">{t("common.open", { name: "" })}</span>
            </th>
          </tr>
        </thead>

        <tbody className="divide-y divide-line">
          {facilities.map((facility) => (
            <tr
              key={facility.id}
              className="group transition hover:bg-muted/50"
            >
              <td className="min-w-60 px-5 py-4">
                <Link
                  to={getFacilityUrl(facility.id)}
                  className="font-medium text-fg hover:text-primary"
                >
                  {facility.name}
                </Link>
                <p className="text-xs text-fg-muted">
                  {facility.registrationNumber}
                </p>
              </td>
              <td className="px-5 py-4 whitespace-nowrap text-fg-muted">
                {formatLocation(facility.address)}
              </td>
              <td className="px-5 py-4">
                <p className="text-fg">{facility.adminName}</p>
                <p className="text-xs text-fg-muted">{facility.adminEmail}</p>
              </td>
              <td className="px-5 py-4">
                <PlanBadge plan={facility.subscription.plan} />
              </td>
              <td className="px-5 py-4">
                <FacilityStatusBadge status={facility.status} />
              </td>
              <td className="pr-4">
                <Link
                  to={getFacilityUrl(facility.id)}
                  aria-label={t("common.open", { name: facility.name })}
                  className="flex size-8 items-center justify-center rounded-lg text-fg-subtle transition group-hover:translate-x-0.5 group-hover:text-primary"
                >
                  <ChevronRight className="size-4" aria-hidden="true" />
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
