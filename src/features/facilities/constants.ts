import type { BadgeTone } from "@/components/ui";
import type { FacilityStatus, FacilityType } from "./types";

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

/** How each status looks: its label and badge colour. */
export const FACILITY_STATUS_DISPLAY: Record<
  FacilityStatus,
  { label: string; tone: BadgeTone }
> = {
  active: { label: "Active", tone: "success" },
  suspended: { label: "Suspended", tone: "danger" },
};
