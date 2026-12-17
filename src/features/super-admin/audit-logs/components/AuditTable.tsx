import { Link } from "react-router";
import { AUDIT_SEVERITY_DOTS, AuditCategoryBadge } from "@/features/audit";
import type { AuditEvent } from "@/features/audit";
import { getFacilityUrl } from "@/features/super-admin/facilities";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";
import { formatDateTimeIn, formatTimeAgo } from "@/lib/format";

interface AuditTableProps {
  events: AuditEvent[];
  /** Facilities that still exist (a deleted facility's name isn't a link). */
  existingFacilityIds: Set<string>;
}

/** The audit events as a table, newest first. */
export function AuditTable({ events, existingFacilityIds }: AuditTableProps) {
  const { t, language } = useTranslation();
  const columns = [
    t("audit.col.when"),
    t("audit.col.event"),
    t("audit.col.category"),
    t("audit.col.facility"),
    t("audit.col.by"),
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
          {events.map((event) => (
            <tr
              key={event.id}
              className="align-top transition hover:bg-muted/50"
            >
              <td className="px-5 py-3.5 whitespace-nowrap">
                <p className="text-fg">
                  {formatDateTimeIn(event.createdAt, language)}
                </p>
                <p className="text-xs text-fg-subtle">
                  {formatTimeAgo(event.createdAt, language)}
                </p>
              </td>

              <td className="min-w-72 px-5 py-3.5">
                <p className="flex items-start gap-2 text-fg">
                  <span
                    className={cn(
                      "mt-1.5 size-2 shrink-0 rounded-full",
                      AUDIT_SEVERITY_DOTS[event.severity],
                    )}
                    title={t(`auditSeverity.${event.severity}`)}
                    aria-hidden="true"
                  />
                  <span>
                    {event.message}
                    {event.severity !== "info" && (
                      <span className="sr-only">
                        {" "}
                        ({t(`auditSeverity.${event.severity}`)})
                      </span>
                    )}
                  </span>
                </p>
                <p className="mt-0.5 pl-4 font-mono text-xs text-fg-subtle">
                  {event.action}
                </p>
              </td>

              <td className="px-5 py-3.5">
                <AuditCategoryBadge category={event.category} />
              </td>

              <td className="min-w-48 px-5 py-3.5">
                {event.facilityId === null ? (
                  <span className="text-fg-subtle">{t("audit.platform")}</span>
                ) : existingFacilityIds.has(event.facilityId) ? (
                  <Link
                    to={getFacilityUrl(event.facilityId, "activity")}
                    className="text-fg hover:text-primary"
                  >
                    {event.facilityName}
                  </Link>
                ) : (
                  <span className="text-fg-muted">{event.facilityName}</span>
                )}
              </td>

              <td className="min-w-52 px-5 py-3.5">
                <p className="text-fg">{event.actorName}</p>
                <p className="text-xs text-fg-muted">{event.actorEmail}</p>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
