import { fakeNetworkDelay, readMockDb } from "@/mocks/mockDb";
import type { AuditEvent } from "../types";

/*
  FAKE version of the audit API, used while VITE_USE_MOCK_API=true.
  Same function names and return types as the real API in auditApi.ts.
  Events are added by the other mock APIs, through recordEvent() in "@/mocks/auditLog".
*/

/** Every event, newest first. */
async function listEvents(): Promise<AuditEvent[]> {
  await fakeNetworkDelay();
  return [...readMockDb().auditLog].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}

export const auditMock = { listEvents };
