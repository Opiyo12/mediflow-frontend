import { generatePath } from "react-router";
import { ROUTES } from "@/config/routes";

/** Link to one ticket's page: "/platform/support/tkt-1". */
export function getTicketUrl(ticketId: string): string {
  return generatePath(ROUTES.supportTicket, { ticketId });
}
