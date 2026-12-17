import { getCurrentUser, recordEvent } from "@/mocks/auditLog";
import {
  createId,
  fakeNetworkDelay,
  readMockDb,
  writeMockDb,
} from "@/mocks/mockDb";
import type { MockDatabase } from "@/mocks/mockDb";
// Imported from the file directly (not "@/features/auth") to avoid an import loop.
import { loadSession } from "@/features/auth/utils/sessionStorage";
import { formatTicketNumber, needsReply } from "../ticketRules";
import type {
  NewTicketMessage,
  NewTicketValues,
  SupportAgent,
  SupportTicket,
  TicketChanges,
  TicketStatus,
  TicketSummary,
} from "../types";

/*
  FAKE version of the support API, used while VITE_USE_MOCK_API=true.
  Same function names and return types as the real API in supportApi.ts.
*/

/* ---------------- Helpers ---------------- */

const STATUS_NAMES: Record<TicketStatus, string> = {
  open: "Open",
  in_progress: "In progress",
  waiting: "Waiting for facility",
  resolved: "Resolved",
};

function findTicket(database: MockDatabase, ticketId: string): SupportTicket {
  const ticket = database.tickets.find((item) => item.id === ticketId);
  if (!ticket) {
    throw new Error("This ticket could not be found.");
  }
  return ticket;
}

function toSummary(ticket: SupportTicket): TicketSummary {
  const { messages, ...rest } = ticket;
  return {
    ...rest,
    messageCount: messages.length,
    needsReply: needsReply(ticket),
  };
}

/** The signed-in MediFlow team member. */
function getAgent(): SupportAgent & { email: string } {
  const user = loadSession()?.user;
  if (!user) {
    throw new Error("Please sign in again.");
  }
  return { id: user.id, fullName: user.fullName, email: user.email };
}

/** Writes a support change to the audit log. */
function addSupportEvent(
  database: MockDatabase,
  ticket: SupportTicket,
  action: string,
  message: string,
) {
  recordEvent(database, {
    category: "support",
    action: `support.${action}`,
    message: `Ticket ${formatTicketNumber(ticket.number)} ${message}`,
    facilityId: ticket.facilityId,
  });
}

/* ---------------- API functions ---------------- */

async function listTickets(): Promise<TicketSummary[]> {
  await fakeNetworkDelay();
  return readMockDb().tickets.map(toSummary);
}

async function getTicket(ticketId: string): Promise<SupportTicket> {
  await fakeNetworkDelay();
  return findTicket(readMockDb(), ticketId);
}

/** The MediFlow team: everyone who can be given a ticket. */
async function listAgents(): Promise<SupportAgent[]> {
  await fakeNetworkDelay(300);
  return readMockDb()
    .accounts.filter((account) => account.isSuperAdmin && !account.isLocked)
    .map((account) => ({ id: account.id, fullName: account.fullName }));
}

/**
 * Logs a ticket for a facility that phoned or emailed.
 * The facility's administrator is the requester; the ticket is given to whoever logs it.
 */
async function createTicket(values: NewTicketValues): Promise<SupportTicket> {
  await fakeNetworkDelay();
  const subject = values.subject.trim();
  const description = values.description.trim();
  if (!subject || !description) {
    throw new Error("Enter a subject and a description.");
  }

  const database = readMockDb();
  const facility = database.facilities.find(
    (item) => item.id === values.facilityId,
  );
  if (!facility) {
    throw new Error("Choose the facility the ticket is for.");
  }
  const adminMembership = database.memberships.find(
    (item) =>
      item.facilityId === facility.id &&
      item.role === "facility_admin" &&
      item.status === "active",
  );
  const admin = database.accounts.find(
    (item) => item.id === adminMembership?.accountId,
  );
  const agent = getAgent();
  const now = new Date().toISOString();

  const ticket: SupportTicket = {
    id: createId("tkt"),
    number: Math.max(1000, ...database.tickets.map((item) => item.number)) + 1,
    subject,
    category: values.category,
    priority: values.priority,
    status: "in_progress",
    facilityId: facility.id,
    facilityName: facility.name,
    requesterName: admin?.fullName ?? facility.name,
    requesterEmail: admin?.email ?? facility.email,
    assigneeId: agent.id,
    assigneeName: agent.fullName,
    createdAt: now,
    updatedAt: now,
    messages: [
      {
        id: createId("msg"),
        authorName: agent.fullName,
        authorEmail: agent.email,
        fromMediflow: true,
        isInternal: false,
        body: description,
        createdAt: now,
      },
    ],
  };
  database.tickets.push(ticket);
  addSupportEvent(database, ticket, "create", `created: ${subject}`);
  writeMockDb(database);
  return ticket;
}

/**
 * Adds a reply or an internal note.
 * A reply to the facility means we now wait for them ("Waiting for facility").
 * An internal note on a new ticket means someone is working on it ("In progress").
 */
async function addMessage(
  ticketId: string,
  values: NewTicketMessage,
): Promise<SupportTicket> {
  await fakeNetworkDelay();
  const body = values.body.trim();
  if (!body) {
    throw new Error("Write a message first.");
  }

  const database = readMockDb();
  const ticket = findTicket(database, ticketId);
  if (ticket.status === "resolved") {
    throw new Error("Reopen the ticket before replying.");
  }
  const author = getCurrentUser();
  const now = new Date().toISOString();

  ticket.messages.push({
    id: createId("msg"),
    authorName: author.name,
    authorEmail: author.email,
    fromMediflow: true,
    isInternal: values.isInternal,
    body,
    createdAt: now,
  });
  if (!values.isInternal) {
    ticket.status = "waiting";
  } else if (ticket.status === "open") {
    ticket.status = "in_progress";
  }
  ticket.updatedAt = now;

  writeMockDb(database);
  return ticket;
}

/** Changes a ticket's status, priority or assignee (each change is logged). */
async function updateTicket(
  ticketId: string,
  changes: TicketChanges,
): Promise<SupportTicket> {
  await fakeNetworkDelay(400);
  const database = readMockDb();
  const ticket = findTicket(database, ticketId);

  if (changes.status && changes.status !== ticket.status) {
    addSupportEvent(
      database,
      ticket,
      "status",
      `status: ${STATUS_NAMES[ticket.status]} → ${STATUS_NAMES[changes.status]}`,
    );
    ticket.status = changes.status;
  }
  if (changes.priority && changes.priority !== ticket.priority) {
    addSupportEvent(
      database,
      ticket,
      "priority",
      `priority: ${ticket.priority} → ${changes.priority}`,
    );
    ticket.priority = changes.priority;
  }
  if (
    changes.assigneeId !== undefined &&
    changes.assigneeId !== (ticket.assigneeId ?? "")
  ) {
    const agent = database.accounts.find(
      (account) => account.id === changes.assigneeId && account.isSuperAdmin,
    );
    if (changes.assigneeId !== "" && !agent) {
      throw new Error("This person can't be given tickets.");
    }
    ticket.assigneeId = agent?.id ?? null;
    ticket.assigneeName = agent?.fullName ?? null;
    addSupportEvent(
      database,
      ticket,
      "assign",
      agent ? `assigned to ${agent.fullName}` : "unassigned",
    );
  }
  ticket.updatedAt = new Date().toISOString();

  writeMockDb(database);
  return ticket;
}

export const supportMock = {
  listTickets,
  getTicket,
  listAgents,
  createTicket,
  addMessage,
  updateTicket,
};
