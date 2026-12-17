import { Link } from "react-router";
import { Card, Select } from "@/components/ui";
import { TICKET_PRIORITIES, TICKET_STATUSES } from "@/features/support";
import type {
  SupportAgent,
  SupportTicket,
  TicketChanges,
  TicketPriority,
  TicketStatus,
} from "@/features/support";
import { getFacilityUrl } from "@/features/super-admin/facilities";
import { useTranslation } from "@/i18n";
import { formatDateTimeIn } from "@/lib/format";

interface TicketSidebarProps {
  ticket: SupportTicket;
  agents: SupportAgent[];
  isSaving: boolean;
  onChange: (changes: TicketChanges) => void;
}

/** The right-hand column: status, priority, assignee and the ticket's facts. */
export function TicketSidebar({
  ticket,
  agents,
  isSaving,
  onChange,
}: TicketSidebarProps) {
  const { t, language } = useTranslation();

  const facts = [
    {
      label: t("ticket.facility"),
      value: (
        <Link
          to={getFacilityUrl(ticket.facilityId)}
          className="font-medium text-primary hover:underline"
        >
          {ticket.facilityName}
        </Link>
      ),
    },
    {
      label: t("ticket.requester"),
      value: (
        <>
          {ticket.requesterName}
          <span className="block text-xs text-fg-muted">
            {ticket.requesterEmail}
          </span>
        </>
      ),
    },
    {
      label: t("ticket.category"),
      value: t(`ticketCategory.${ticket.category}`),
    },
    {
      label: t("ticket.created"),
      value: formatDateTimeIn(ticket.createdAt, language),
    },
    {
      label: t("ticket.updated"),
      value: formatDateTimeIn(ticket.updatedAt, language),
    },
  ];

  return (
    <Card title={t("ticket.details")}>
      <div className="space-y-4">
        <Select
          id="ticket-status"
          label={t("ticket.status")}
          value={ticket.status}
          disabled={isSaving}
          onChange={(event) =>
            onChange({ status: event.target.value as TicketStatus })
          }
          options={TICKET_STATUSES.map((status) => ({
            value: status,
            label: t(`ticketStatus.${status}`),
          }))}
        />
        <Select
          id="ticket-priority-select"
          label={t("ticket.priority")}
          value={ticket.priority}
          disabled={isSaving}
          onChange={(event) =>
            onChange({ priority: event.target.value as TicketPriority })
          }
          options={TICKET_PRIORITIES.map((priority) => ({
            value: priority,
            label: t(`ticketPriority.${priority}`),
          }))}
        />
        <Select
          id="ticket-assignee"
          label={t("ticket.assignee")}
          value={ticket.assigneeId ?? ""}
          disabled={isSaving}
          onChange={(event) => onChange({ assigneeId: event.target.value })}
          options={[
            { value: "", label: t("support.unassigned") },
            ...agents.map((agent) => ({
              value: agent.id,
              label: agent.fullName,
            })),
          ]}
        />
      </div>

      <dl className="mt-6 space-y-4 border-t border-line pt-5">
        {facts.map((fact) => (
          <div key={fact.label}>
            <dt className="text-xs font-medium tracking-wide text-fg-muted uppercase">
              {fact.label}
            </dt>
            <dd className="mt-1 text-sm text-fg">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
