import type { LucideIcon } from "lucide-react";

/** Every MediFlow module. A facility only uses the modules switched on for it. */
export type ModuleKey =
  // Patient access
  | "registration"
  | "appointments"
  | "queue"
  | "patient_engagement"
  | "telemedicine"
  // Clinical care
  | "emergency"
  | "opd"
  | "ipd"
  | "bed_management"
  | "nursing"
  | "icu"
  | "ot"
  | "maternity"
  | "discharge"
  | "mortuary"
  // Diagnostics & pharmacy
  | "laboratory"
  | "radiology"
  | "blood_bank"
  | "pharmacy"
  // Billing & finance
  | "billing"
  | "insurance"
  // Operations
  | "inventory"
  | "dietary_housekeeping"
  | "hr"
  | "dashboards"
  | "integrations";

export type ModuleCategory =
  "patient_access" | "clinical" | "diagnostics" | "finance" | "operations";

/**
 * How ready a module is:
 *   ga   = "Generally available": finished and supported
 *   beta = new; facilities can try it early
 */
export type ModuleMaturity = "ga" | "beta";

/**
 * The fixed facts of a module (the same for everyone).
 * Its name and description are translated: t(`module.${key}.name`), t(`module.${key}.description`).
 */
export interface ModuleInfo {
  key: ModuleKey;
  icon: LucideIcon;
  category: ModuleCategory;
  maturity: ModuleMaturity;
  /** Core modules are always on, for the platform and for every facility. */
  isCore: boolean;
  /**
   * Other modules this one can't work without, e.g. Discharge needs Inpatient (IPD).
   * Switching this module on also switches these on.
   */
  requires?: ModuleKey[];
}

/** A module's live settings on the platform, from the server. */
export interface PlatformModule {
  key: ModuleKey;
  /** false = no facility can use it, whatever their own settings say. */
  isEnabled: boolean;
  /** How many facilities (not archived) have it switched on. */
  facilityCount: number;
}
