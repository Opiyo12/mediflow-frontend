import { Archive, Ban, CirclePlay, RotateCcw } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { BadgeTone } from "@/components/ui";
import type {
  DepartmentKey,
  FacilityAction,
  FacilityStatus,
  FacilityType,
} from "./types";

/* ---------------- Facility types ---------------- */

/*
  Names, banners, action texts and departments are shown in the chosen
  language, so this file only keeps their keys.
  The texts are in src/i18n/translations/en/facilities.ts (and fr/).
*/

export const FACILITY_TYPES: FacilityType[] = [
  "hospital",
  "medical_center",
  "clinic",
  "pharmacy",
  "laboratory",
];

/* ---------------- Statuses ---------------- */

interface StatusDisplay {
  tone: BadgeTone;
  /** Colour of the message at the top of the details page (none for active facilities). */
  banner?: "warning" | "error" | "info";
}

export const FACILITY_STATUS_DISPLAY: Record<FacilityStatus, StatusDisplay> = {
  pending: { tone: "warning", banner: "warning" },
  active: { tone: "success" },
  suspended: { tone: "danger", banner: "error" },
  closed: { tone: "neutral", banner: "info" },
};

/* ---------------- Status actions ---------------- */

interface FacilityActionInfo {
  icon: LucideIcon;
  /** "primary" actions are shown as a button, "danger" ones in the Manage menu. */
  tone: "primary" | "danger";
  /** The status the facility gets after this action. */
  nextStatus: FacilityStatus;
}

/** The texts are under facilityAction.<action>.label / confirmTitle / confirmLabel / message. */
export const FACILITY_ACTIONS: Record<FacilityAction, FacilityActionInfo> = {
  activate: { icon: CirclePlay, tone: "primary", nextStatus: "active" },
  suspend: { icon: Ban, tone: "danger", nextStatus: "suspended" },
  reinstate: { icon: RotateCcw, tone: "primary", nextStatus: "active" },
  close: { icon: Archive, tone: "danger", nextStatus: "closed" },
  restore: { icon: RotateCcw, tone: "primary", nextStatus: "active" },
};

/** Which actions make sense for each status. */
export const ACTIONS_BY_STATUS: Record<FacilityStatus, FacilityAction[]> = {
  pending: ["activate", "close"],
  active: ["suspend", "close"],
  suspended: ["reinstate", "close"],
  closed: ["restore"],
};

/*
  Plans, prices and deployment (cloud / self-hosted) live in the shared
  plans feature: "@/features/plans".
*/

/* ---------------- Departments ---------------- */

/** Department keys. The names are under department.<key>. */
export const DEPARTMENTS: DepartmentKey[] = [
  "opd",
  "emergency",
  "inpatient",
  "maternity",
  "paediatrics",
  "surgery",
  "laboratory",
  "pharmacy",
  "radiology",
  "dental",
  "eye",
  "billing",
];
