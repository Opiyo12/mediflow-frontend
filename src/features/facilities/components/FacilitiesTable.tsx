import { generatePath, Link } from "react-router";
import { ROUTES } from "@/config/routes";
import { formatDate } from "@/lib/format";
import { FACILITY_TYPE_LABELS } from "../constants";
import type { Facility } from "../types";
import { FacilityStatusBadge } from "./FacilityStatusBadge";

const COLUMNS = [
  "Facility",
  "Location",
  "Administrator",
  "Staff",
  "Status",
  "Added",
];

/** A table of facilities. The facility name links to its details page. */
export function FacilitiesTable({ facilities }: { facilities: Facility[] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs font-medium tracking-wide text-slate-500 uppercase">
          <tr>
            {COLUMNS.map((column) => (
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

        <tbody className="divide-y divide-slate-100">
          {facilities.map((facility) => (
            <tr key={facility.id} className="transition hover:bg-slate-50">
              <td className="px-5 py-4">
                <Link
                  to={generatePath(ROUTES.facilityDetails, {
                    facilityId: facility.id,
                  })}
                  className="font-medium text-slate-900 hover:text-primary hover:underline"
                >
                  {facility.name}
                </Link>
                <p className="text-xs text-slate-500">
                  {FACILITY_TYPE_LABELS[facility.type]}
                </p>
              </td>
              <td className="px-5 py-4 text-slate-600">{facility.location}</td>
              <td className="px-5 py-4">
                <p className="text-slate-900">{facility.adminName}</p>
                <p className="text-xs text-slate-500">{facility.adminEmail}</p>
              </td>
              <td className="px-5 py-4 text-slate-600 tabular-nums">
                {facility.staffCount}
              </td>
              <td className="px-5 py-4">
                <FacilityStatusBadge status={facility.status} />
              </td>
              <td className="px-5 py-4 whitespace-nowrap text-slate-600">
                {formatDate(facility.createdAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
