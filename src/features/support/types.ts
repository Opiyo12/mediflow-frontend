/**
 * Where a ticket is:
 *   open        -> new, nobody has replied yet
 *   in_progress -> the MediFlow team is working on it
 *   waiting     -> we replied and are waiting for the facility
 *   resolved    -> done (it can be reopened)
 */
export type TicketStatus = "open" | "in_progress" | "waiting" | "resolved";

export type TicketPriority = "low" | "normal" | "high" | "urgent";

export type TicketCategory =
  "technical" | "billing" | "account" | "data" | "feature";

/** One message in a ticket's conversation. */
export interface TicketMessage {
  id: string;
  authorName: string;
  authorEmail: string;
  /** true = written by the MediFlow team, false = by the facility. */
  fromMediflow: boolean;
  /** Internal notes are only seen by the MediFlow team, never by the facility. */
  isInternal: boolean;
  body: string;
  createdAt: string;
}

/** A question or problem reported by a facility. */
export interface SupportTicket {
  id: string;
  /** The number people quote on the phone, e.g. 1024 (shown as "#1024"). */
  number: number;
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  facilityId: string;
  facilityName: string;
  requesterName: string;
  requesterEmail: string;
  /** The MediFlow team member handling it. `null` = nobody yet. */
  assigneeId: string | null;
  assigneeName: string | null;
  messages: TicketMessage[];
  createdAt: string;
  updatedAt: string;
}

/** A ticket in a list: no messages, but what the list needs to know about them. */
export type TicketSummary = Omit<SupportTicket, "messages"> & {
  messageCount: number;
  /** true when the facility wrote last and the ticket isn't resolved. */
  needsReply: boolean;
};

/** The "New ticket" form (for a facility that phoned or emailed). */
export interface NewTicketValues {
  facilityId: string;
  subject: string;
  category: TicketCategory;
  priority: TicketPriority;
  description: string;
}

/** What the team can change on a ticket. */
export interface TicketChanges {
  status?: TicketStatus;
  priority?: TicketPriority;
  /** "" = unassign. */
  assigneeId?: string;
}

/** A reply, or an internal note. */
export interface NewTicketMessage {
  body: string;
  isInternal: boolean;
}

/** A MediFlow team member who can be given tickets. */
export interface SupportAgent {
  id: string;
  fullName: string;
}
