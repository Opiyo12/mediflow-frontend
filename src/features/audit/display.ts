import {
  Blocks,
  Building2,
  Contact,
  CreditCard,
  FlaskConical,
  LifeBuoy,
  ReceiptText,
  ShieldAlert,
  ShieldCheck,
  Siren,
  UserRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { BadgeTone } from "@/components/ui";
import type { AuditCategory, AuditSeverity } from "./types";

/*
  How audit events look on screen. Their names are in the translation
  files: "auditCategory.facility", "auditSeverity.warning", ...
*/

/** The categories, in display order. */
export const AUDIT_CATEGORIES: AuditCategory[] = [
  "facility",
  "subscription",
  "user",
  "role",
  "module",
  "security",
  "support",
  "patient",
  "visit",
  "laboratory",
];

export const AUDIT_CATEGORY_ICONS: Record<AuditCategory, LucideIcon> = {
  facility: Building2,
  subscription: CreditCard,
  user: UserRound,
  role: ShieldCheck,
  module: Blocks,
  security: ShieldAlert,
  support: LifeBuoy,
  patient: Contact,
  visit: Siren,
  laboratory: FlaskConical,
  billing: ReceiptText,
};

export const AUDIT_SEVERITY_TONES: Record<AuditSeverity, BadgeTone> = {
  info: "neutral",
  warning: "warning",
  critical: "danger",
};

/** The colour of the small dot in front of an event. */
export const AUDIT_SEVERITY_DOTS: Record<AuditSeverity, string> = {
  info: "bg-fg-subtle",
  warning: "bg-warning",
  critical: "bg-danger",
};
