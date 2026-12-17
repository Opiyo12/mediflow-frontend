/*
  The public "front door" of the audit log: one record of every important
  change on the platform, and who made it.
  Used by the super admin (Audit Logs page, a facility's Activity tab) and,
  later, by facility admins (their own facility's history).
*/
export { auditApi } from "./api/auditApi";
export { AuditCategoryBadge } from "./components/AuditCategoryBadge";
export {
  AUDIT_CATEGORIES,
  AUDIT_CATEGORY_ICONS,
  AUDIT_SEVERITY_DOTS,
  AUDIT_SEVERITY_TONES,
} from "./display";
export type { AuditCategory, AuditEvent, AuditSeverity } from "./types";
