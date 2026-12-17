import { Link } from "react-router";
import {
  FacilityStatusBadge,
  getFacilityUrl,
} from "@/features/super-admin/facilities";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";
import { formatDateIn } from "@/lib/format";
import type { Workplace } from "../types";

/** The facilities a person works at (or used to), with their role at each. */
export function WorkplacesTable({ workplaces }: { workplaces: Workplace[] }) {
  const { t, language } = useTranslation();
  const columns = [
    t("user.col.facility"),
    t("user.col.role"),
    t("user.col.facilityStatus"),
    t("user.col.since"),
  ];

  return (
    <div className="relative overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-muted/60 text-xs font-medium tracking-wide text-fg-muted uppercase">
          <tr>
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className="px-5 py-3 whitespace-nowrap"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {workplaces.map((workplace) => {
            const isFormer = workplace.status === "inactive";
            return (
              <tr
                key={workplace.membershipId}
                className={cn(isFormer && "text-fg-muted")}
              >
                <td className="min-w-56 px-5 py-4">
                  <Link
                    to={getFacilityUrl(workplace.facilityId)}
                    className={cn(
                      "font-medium hover:text-primary",
                      isFormer ? "text-fg-muted" : "text-fg",
                    )}
                  >
                    {workplace.facilityName}
                  </Link>
                  {isFormer && (
                    <p className="text-xs text-fg-subtle">
                      {t("user.formerStaff")}
                    </p>
                  )}
                </td>
                <td className="px-5 py-4 whitespace-nowrap">
                  {t(`role.${workplace.role}`)}
                </td>
                <td className="px-5 py-4">
                  <FacilityStatusBadge status={workplace.facilityStatus} />
                </td>
                <td className="px-5 py-4 whitespace-nowrap text-fg-muted">
                  {formatDateIn(workplace.since, language)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
