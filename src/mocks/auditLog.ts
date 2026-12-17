// Imported from the files directly (not the features' index files) to avoid import loops.
import type { AuditCategory, AuditSeverity } from "@/features/audit/types";
import { loadSession } from "@/features/auth/utils/sessionStorage";
import { createId } from "./mockDb";
import type { MockDatabase } from "./mockDb";

/** What a mock API tells recordEvent() about a change. */
interface NewAuditEvent {
  /** A fixed code for the kind of event, e.g. "facility.suspend". */
  action: string;
  category: AuditCategory;
  message: string;
  severity?: AuditSeverity;
  /** The facility it is about, if any. */
  facilityId?: string | null;
  /** Who did it. Leave out to use the signed-in person. */
  actor?: { name: string; email: string };
}

/**
 * Adds an entry to the audit log. Mock only: a real server does this itself.
 * Call it BEFORE writeMockDb(), so it is saved with the change.
 */
export function recordEvent(database: MockDatabase, event: NewAuditEvent) {
  const facility = event.facilityId
    ? database.facilities.find((item) => item.id === event.facilityId)
    : undefined;
  const actor = event.actor ?? getCurrentUser();

  database.auditLog.push({
    id: createId("evt"),
    action: event.action,
    category: event.category,
    severity: event.severity ?? "info",
    message: event.message,
    actorName: actor.name,
    actorEmail: actor.email,
    facilityId: event.facilityId ?? null,
    facilityName: facility?.name ?? null,
    createdAt: new Date().toISOString(),
  });
}

/** The person signed in, or "System" when nobody is. */
export function getCurrentUser(): { name: string; email: string } {
  const user = loadSession()?.user;
  return user
    ? { name: user.fullName, email: user.email }
    : { name: "System", email: "" };
}

/** The name of the person signed in, e.g. "Alex Morgan". */
export function getCurrentUserName(): string {
  return getCurrentUser().name;
}
