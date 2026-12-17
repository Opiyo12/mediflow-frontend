import { Badge } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { TICKET_PRIORITY_TONES, TICKET_STATUS_TONES } from "../ticketRules";
import type { TicketPriority, TicketStatus } from "../types";

/** e.g. "Waiting for facility" */
export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  const { t } = useTranslation();
  return (
    <Badge tone={TICKET_STATUS_TONES[status]}>
      {t(`ticketStatus.${status}`)}
    </Badge>
  );
}

/** e.g. "Urgent" */
export function TicketPriorityBadge({
  priority,
}: {
  priority: TicketPriority;
}) {
  const { t } = useTranslation();
  return (
    <Badge tone={TICKET_PRIORITY_TONES[priority]}>
      {t(`ticketPriority.${priority}`)}
    </Badge>
  );
}
