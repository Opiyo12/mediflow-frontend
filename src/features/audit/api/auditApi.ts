import { USE_MOCK_API } from "@/config/env";
import { apiRequest } from "@/lib/apiClient";
import type { AuditEvent } from "../types";
import { auditMock } from "./auditMock";

/*
  Server calls for the audit log.
  Uses the fake data (auditMock.ts) or the real backend,
  depending on VITE_USE_MOCK_API in the .env files.
*/

/**
 * Every audit event, newest first.
 * (A real server would return them page by page, filtered on the server.)
 */
async function listEvents(): Promise<AuditEvent[]> {
  if (USE_MOCK_API) {
    return auditMock.listEvents();
  }
  return apiRequest<AuditEvent[]>("/audit-events");
}

export const auditApi = { listEvents };
