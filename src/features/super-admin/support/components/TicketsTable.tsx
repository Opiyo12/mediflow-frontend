import { Link } from "react-router";
import { MessageCircleWarning } from "lucide-react";
import {
  formatTicketNumber,
  TicketPriorityBadge,
  TicketStatusBadge,
} from "@/features/support";
import type { TicketSummary } from "@/features/support";
import { useTranslation } from "@/i18n";
import { formatTimeAgo } from "@/lib/format";
import { getTicketUrl } from "../utils/ticketLinks";

/** The tickets as a table. Clicking a subject opens the ticket. */
export function TicketsTable({ tickets }: { tickets: TicketSummary[] }) {
  const { t, language } = useTranslation();
  const columns = [
    t("support.col.ticket"),
    t("support.col.facility"),
    t("support.col.priority"),
    t("support.col.status"),
    t("support.col.assignee"),
    t("support.col.updated"),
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
          {tickets.map((ticket) => (
            <tr key={ticket.id} className="transition hover:bg-muted/50">
              <td className="min-w-72 px-5 py-3.5">
                <Link
                  to={getTicketUrl(ticket.id)}
                  className="font-medium text-fg hover:text-primary"
                >
                  {ticket.subject}
                </Link>
                <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-xs text-fg-muted">
                  <span className="font-mono">
                    {formatTicketNumber(ticket.number)}
                  </span>
                  <span>{t(`ticketCategory.${ticket.category}`)}</span>
                  {ticket.needsReply && (
                    <span className="inline-flex items-center gap-1 font-medium text-warning">
                      <MessageCircleWarning
                        className="size-3.5"
                        aria-hidden="true"
                      />
                      {t("support.needsReply")}
                    </span>
                  )}
                </p>
              </td>
              <td className="min-w-48 px-5 py-3.5">
                <p className="text-fg">{ticket.facilityName}</p>
                <p className="text-xs text-fg-muted">{ticket.requesterName}</p>
              </td>
              <td className="px-5 py-3.5">
                <TicketPriorityBadge priority={ticket.priority} />
              </td>
              <td className="px-5 py-3.5 whitespace-nowrap">
                <TicketStatusBadge status={ticket.status} />
              </td>
              <td className="px-5 py-3.5 whitespace-nowrap">
                {ticket.assigneeName ?? (
                  <span className="text-fg-subtle">
                    {t("support.unassigned")}
                  </span>
                )}
              </td>
              <td className="px-5 py-3.5 whitespace-nowrap text-fg-muted">
                {formatTimeAgo(ticket.updatedAt, language)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
