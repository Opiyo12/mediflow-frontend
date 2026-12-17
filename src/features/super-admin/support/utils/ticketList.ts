import { formatTicketNumber } from "@/features/support";
import type { TicketPriority, TicketSummary } from "@/features/support";

/*
  The rules of the ticket list that aren't UI: the tabs, the filters
  and the headline numbers.
*/

/** The tabs above the list. */
export type TicketFilter =
  "active" | "mine" | "needsReply" | "resolved" | "all";

export interface TicketFilters {
  tab: TicketFilter;
  /** "" = every priority. */
  priority: TicketPriority | "";
  search: string;
}

/** Does the ticket belong in the chosen tab? `myId` is the signed-in super admin. */
function isInTab(ticket: TicketSummary, tab: TicketFilter, myId: string) {
  const isActive = ticket.status !== "resolved";
  switch (tab) {
    case "active":
      return isActive;
    case "mine":
      return isActive && ticket.assigneeId === myId;
    case "needsReply":
      return ticket.needsReply;
    case "resolved":
      return !isActive;
    case "all":
      return true;
  }
}

/** Does the ticket match the tab, the priority and the search? */
export function matchesTicketFilters(
  ticket: TicketSummary,
  filters: TicketFilters,
  myId: string,
): boolean {
  const search = filters.search.trim().toLowerCase();
  const text =
    `${formatTicketNumber(ticket.number)} ${ticket.subject} ${ticket.facilityName} ${ticket.requesterName}`.toLowerCase();

  return (
    isInTab(ticket, filters.tab, myId) &&
    (filters.priority === "" || ticket.priority === filters.priority) &&
    text.includes(search)
  );
}

/** The four headline numbers at the top of the page. */
export function getTicketTotals(tickets: TicketSummary[]) {
  const active = tickets.filter((ticket) => ticket.status !== "resolved");
  return {
    open: active.length,
    needsReply: active.filter((ticket) => ticket.needsReply).length,
    urgent: active.filter((ticket) => ticket.priority === "urgent").length,
    unassigned: active.filter((ticket) => ticket.assigneeId === null).length,
  };
}
