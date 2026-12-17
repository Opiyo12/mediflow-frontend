/*
  The public "front door" of support tickets: questions and problems
  reported by facilities, and the conversation with the MediFlow team.
  Used by the super admin (Support & Issues) and, later, by facility
  admins (to raise tickets and follow them).
*/
export { supportApi } from "./api/supportApi";
export {
  TicketPriorityBadge,
  TicketStatusBadge,
} from "./components/TicketBadges";
export {
  compareTickets,
  formatTicketNumber,
  needsReply,
  TICKET_CATEGORIES,
  TICKET_PRIORITIES,
  TICKET_STATUSES,
} from "./ticketRules";
export type {
  NewTicketMessage,
  NewTicketValues,
  SupportAgent,
  SupportTicket,
  TicketCategory,
  TicketChanges,
  TicketMessage,
  TicketPriority,
  TicketStatus,
  TicketSummary,
} from "./types";
