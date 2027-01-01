/** What part of MediFlow an audit event is about. */
export type AuditCategory =
  | "facility"
  | "subscription"
  | "user"
  | "role"
  | "module"
  | "security"
  | "support"
  | "patient"
  | "visit"
  | "laboratory"
  | "billing";

/**
 * How important an event is:
 *   info     -> a normal change
 *   warning  -> something to notice (a suspension, a failed sign-in, a password reset)
 *   critical -> something that can't be undone (a deletion)
 */
export type AuditSeverity = "info" | "warning" | "critical";

/**
 * One line in the audit log: who did what, when, and where.
 * Entries are only ever added, never changed or deleted.
 */
export interface AuditEvent {
  id: string;
  /** A fixed code for the kind of event, e.g. "facility.suspend". */
  action: string;
  category: AuditCategory;
  severity: AuditSeverity;
  /** What happened, in plain words. Stored as written at the time (English). */
  message: string;
  /** Who did it. "System" for automatic changes. */
  actorName: string;
  actorEmail: string;
  /** The facility it is about. `null` for platform-wide events. */
  facilityId: string | null;
  /** Kept with the event, so it stays readable after a facility is deleted. */
  facilityName: string | null;
  createdAt: string;
}
