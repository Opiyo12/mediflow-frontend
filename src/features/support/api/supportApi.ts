import { USE_MOCK_API } from "@/config/env";
import { apiRequest } from "@/lib/apiClient";
import type {
  NewTicketMessage,
  NewTicketValues,
  SupportAgent,
  SupportTicket,
  TicketChanges,
  TicketSummary,
} from "../types";
import { supportMock } from "./supportMock";

/*
  Server calls for support tickets.
  Uses the fake data (supportMock.ts) or the real backend,
  depending on VITE_USE_MOCK_API in the .env files.
*/

/** Every ticket, without its messages. */
async function listTickets(): Promise<TicketSummary[]> {
  if (USE_MOCK_API) {
    return supportMock.listTickets();
  }
  return apiRequest<TicketSummary[]>("/support/tickets");
}

/** One ticket with its whole conversation. */
async function getTicket(ticketId: string): Promise<SupportTicket> {
  if (USE_MOCK_API) {
    return supportMock.getTicket(ticketId);
  }
  return apiRequest<SupportTicket>(`/support/tickets/${ticketId}`);
}

/** The MediFlow team members who can be given tickets. */
async function listAgents(): Promise<SupportAgent[]> {
  if (USE_MOCK_API) {
    return supportMock.listAgents();
  }
  return apiRequest<SupportAgent[]>("/support/agents");
}

/** Logs a ticket for a facility (e.g. after a phone call). */
async function createTicket(values: NewTicketValues): Promise<SupportTicket> {
  if (USE_MOCK_API) {
    return supportMock.createTicket(values);
  }
  return apiRequest<SupportTicket>("/support/tickets", {
    method: "POST",
    body: values,
  });
}

/** Adds a reply to the facility, or an internal note. */
async function addMessage(
  ticketId: string,
  values: NewTicketMessage,
): Promise<SupportTicket> {
  if (USE_MOCK_API) {
    return supportMock.addMessage(ticketId, values);
  }
  return apiRequest<SupportTicket>(`/support/tickets/${ticketId}/messages`, {
    method: "POST",
    body: values,
  });
}

/** Changes the status, priority or assignee. */
async function updateTicket(
  ticketId: string,
  changes: TicketChanges,
): Promise<SupportTicket> {
  if (USE_MOCK_API) {
    return supportMock.updateTicket(ticketId, changes);
  }
  return apiRequest<SupportTicket>(`/support/tickets/${ticketId}`, {
    method: "PATCH",
    body: changes,
  });
}

export const supportApi = {
  listTickets,
  getTicket,
  listAgents,
  createTicket,
  addMessage,
  updateTicket,
};
