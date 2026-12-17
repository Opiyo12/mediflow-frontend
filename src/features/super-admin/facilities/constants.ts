import { Archive, Ban, CirclePlay, RotateCcw } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { BadgeTone } from "@/components/ui";
import type { FacilityAction, FacilityStatus, FacilityType } from "./types";

/* ---------------- Facility types ---------------- */

export const FACILITY_TYPE_LABELS: Record<FacilityType, string> = {
  hospital: "Hospital",
  medical_center: "Medical centre",
  clinic: "Clinic",
  pharmacy: "Pharmacy",
  laboratory: "Laboratory",
};

/** The facility types as dropdown options. */
export const FACILITY_TYPE_OPTIONS = Object.entries(FACILITY_TYPE_LABELS).map(
  ([value, label]) => ({ value, label }),
);

/* ---------------- Statuses ---------------- */

interface StatusDisplay {
  label: string;
  tone: BadgeTone;
  /** Message shown at the top of the details page (none for active facilities). */
  banner?: { variant: "warning" | "error" | "info"; message: string };
}

export const FACILITY_STATUS_DISPLAY: Record<FacilityStatus, StatusDisplay> = {
  pending: {
    label: "Pending activation",
    tone: "warning",
    banner: {
      variant: "warning",
      message:
        "This facility is waiting for activation. Its staff can't sign in yet.",
    },
  },
  active: { label: "Active", tone: "success" },
  suspended: {
    label: "Suspended",
    tone: "danger",
    banner: {
      variant: "error",
      message:
        "This facility is suspended. Its staff can't sign in until it is reinstated.",
    },
  },
  closed: {
    label: "Archived",
    tone: "neutral",
    banner: {
      variant: "info",
      message:
        "This facility is closed and archived. You can restore it, or delete it permanently.",
    },
  },
};

/* ---------------- Status actions ---------------- */

interface FacilityActionInfo {
  label: string;
  icon: LucideIcon;
  /** "primary" actions are shown as a button, "danger" ones in the Manage menu. */
  tone: "primary" | "danger";
  /** The status the facility gets after this action. */
  nextStatus: FacilityStatus;
  confirmTitle: string;
  confirmLabel: string;
  /** The text in the "Are you sure?" dialog. */
  describe: (facilityName: string) => string;
}

export const FACILITY_ACTIONS: Record<FacilityAction, FacilityActionInfo> = {
  activate: {
    label: "Activate facility",
    icon: CirclePlay,
    tone: "primary",
    nextStatus: "active",
    confirmTitle: "Activate this facility?",
    confirmLabel: "Activate",
    describe: (name) =>
      `${name} goes live. Its administrator can sign in and start adding staff.`,
  },
  suspend: {
    label: "Suspend facility",
    icon: Ban,
    tone: "danger",
    nextStatus: "suspended",
    confirmTitle: "Suspend this facility?",
    confirmLabel: "Suspend",
    describe: (name) =>
      `Staff of ${name} will be signed out and can't sign in until you reinstate it. No data is lost.`,
  },
  reinstate: {
    label: "Reinstate facility",
    icon: RotateCcw,
    tone: "primary",
    nextStatus: "active",
    confirmTitle: "Reinstate this facility?",
    confirmLabel: "Reinstate",
    describe: (name) => `Staff of ${name} will be able to sign in again.`,
  },
  close: {
    label: "Close and archive",
    icon: Archive,
    tone: "danger",
    nextStatus: "closed",
    confirmTitle: "Close and archive this facility?",
    confirmLabel: "Close and archive",
    describe: (name) =>
      `${name} will be closed and moved to the archive. Its staff can't sign in. You can restore it later.`,
  },
  restore: {
    label: "Restore facility",
    icon: RotateCcw,
    tone: "primary",
    nextStatus: "active",
    confirmTitle: "Restore this facility?",
    confirmLabel: "Restore",
    describe: (name) =>
      `${name} comes back from the archive as an active facility.`,
  },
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

export const DEPARTMENTS = [
  "Outpatient (OPD)",
  "Emergency",
  "Inpatient wards",
  "Maternity",
  "Paediatrics",
  "Surgery",
  "Laboratory",
  "Pharmacy",
  "Radiology",
  "Dental",
  "Eye clinic",
  "Billing & accounts",
];
