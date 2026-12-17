import type { BadgeTone } from "@/components/ui";
import type {
  SupportTicket,
  TicketCategory,
  TicketPriority,
  TicketStatus,
} from "./types";

/*
  The rules of support tickets, in one place.
  Used by the screens AND by the mock API, so both always agree.
  The names are in the translation files: "ticketStatus.open", "ticketPriority.urgent", ...
*/

export const TICKET_STATUSES: TicketStatus[] = [
  "open",
  "in_progress",
  "waiting",
  "resolved",
];

/** Most urgent first. */
export const TICKET_PRIORITIES: TicketPriority[] = [
  "urgent",
  "high",
  "normal",
  "low",
];

export const TICKET_CATEGORIES: TicketCategory[] = [
  "technical",
  "billing",
  "account",
  "data",
  "feature",
];

export const TICKET_STATUS_TONES: Record<TicketStatus, BadgeTone> = {
  open: "info",
  in_progress: "accent",
  waiting: "warning",
  resolved: "success",
};

export const TICKET_PRIORITY_TONES: Record<TicketPriority, BadgeTone> = {
  urgent: "danger",
  high: "warning",
  normal: "neutral",
  low: "neutral",
};

/** "#1024" */
export function formatTicketNumber(number: number): string {
  return `#${number}`;
}

/**
 * true when the facility is waiting for us: the ticket isn't resolved,
 * and the last message the facility can see was written by the facility.
 */
export function needsReply(ticket: SupportTicket): boolean {
  const visible = ticket.messages.filter((message) => !message.isInternal);
  const last = visible.at(-1);
  return (
    ticket.status !== "resolved" && last !== undefined && !last.fromMediflow
  );
}

/** For sorting: unresolved before resolved, then the most urgent, then the oldest update first. */
export function compareTickets(
  a: Pick<SupportTicket, "status" | "priority" | "updatedAt">,
  b: Pick<SupportTicket, "status" | "priority" | "updatedAt">,
): number {
  const resolvedA = a.status === "resolved" ? 1 : 0;
  const resolvedB = b.status === "resolved" ? 1 : 0;
  if (resolvedA !== resolvedB) return resolvedA - resolvedB;
  if (resolvedA === 1) return b.updatedAt.localeCompare(a.updatedAt); // newest resolved first
  const priorityDifference =
    TICKET_PRIORITIES.indexOf(a.priority) -
    TICKET_PRIORITIES.indexOf(b.priority);
  if (priorityDifference !== 0) return priorityDifference;
  return a.updatedAt.localeCompare(b.updatedAt);
}
