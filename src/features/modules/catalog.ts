import {
  Activity,
  BedDouble,
  BedSingle,
  Boxes,
  CalendarClock,
  Baby,
  ClipboardList,
  DoorOpen,
  Droplet,
  FlaskConical,
  Flower2,
  HeartPulse,
  LayoutDashboard,
  ListOrdered,
  MessageSquareHeart,
  Pill,
  Plug,
  Receipt,
  ScanLine,
  Scissors,
  ShieldCheck,
  Siren,
  Stethoscope,
  UsersRound,
  UtensilsCrossed,
  Video,
} from "lucide-react";
import type { ModuleCategory, ModuleInfo, ModuleKey } from "./types";

/*
  The MediFlow module catalog: one place that describes every module.
  To add a module: add its key to ModuleKey (types.ts) and an entry below.
  To make a module "core" (always on everywhere): set isCore: true.
*/

export const MODULE_CATEGORIES: Record<ModuleCategory, string> = {
  patient_access: "Patient access",
  clinical: "Clinical care",
  diagnostics: "Diagnostics & pharmacy",
  finance: "Billing & finance",
  operations: "Operations",
};

/** Every module, in display order. */
export const MODULE_CATALOG: ModuleInfo[] = [
  // ---------- Patient access ----------
  {
    key: "registration",
    label: "Patient registration",
    description: "Patient records, IDs and visit history",
    icon: ClipboardList,
    category: "patient_access",
    maturity: "ga",
    isCore: true,
  },
  {
    key: "appointments",
    label: "Appointments",
    description: "Booking, calendars and reminders",
    icon: CalendarClock,
    category: "patient_access",
    maturity: "ga",
    isCore: false,
  },
  {
    key: "queue",
    label: "Queue management",
    description: "Waiting lists and tokens for every desk",
    icon: ListOrdered,
    category: "patient_access",
    maturity: "ga",
    isCore: false,
  },
  {
    key: "patient_engagement",
    label: "Patient engagement",
    description: "SMS updates, follow-ups and feedback",
    icon: MessageSquareHeart,
    category: "patient_access",
    maturity: "beta",
    isCore: false,
  },
  {
    key: "telemedicine",
    label: "Telemedicine",
    description: "Video consultations booked like normal visits",
    icon: Video,
    category: "patient_access",
    maturity: "beta",
    isCore: false,
    requires: ["appointments"],
  },

  // ---------- Clinical care ----------
  {
    key: "emergency",
    label: "Emergency & casualty",
    description: "Triage, fast registration and resuscitation notes",
    icon: Siren,
    category: "clinical",
    maturity: "ga",
    isCore: false,
  },
  {
    key: "opd",
    label: "Outpatient (OPD)",
    description: "Consultations, diagnoses and prescriptions",
    icon: Stethoscope,
    category: "clinical",
    maturity: "ga",
    isCore: true,
  },
  {
    key: "ipd",
    label: "Inpatient (IPD)",
    description: "Admissions, ward rounds and transfers",
    icon: BedDouble,
    category: "clinical",
    maturity: "ga",
    isCore: false,
  },
  {
    key: "bed_management",
    label: "Bed management",
    description: "Live bed availability across wards",
    icon: BedSingle,
    category: "clinical",
    maturity: "ga",
    isCore: false,
    requires: ["ipd"],
  },
  {
    key: "nursing",
    label: "Nursing",
    description: "Vitals, care plans and medication rounds",
    icon: HeartPulse,
    category: "clinical",
    maturity: "ga",
    isCore: false,
  },
  {
    key: "icu",
    label: "Intensive care (ICU)",
    description: "Critical care charts and monitoring",
    icon: Activity,
    category: "clinical",
    maturity: "beta",
    isCore: false,
    requires: ["ipd"],
  },
  {
    key: "ot",
    label: "Operation theatre (OT)",
    description: "Surgery scheduling and theatre notes",
    icon: Scissors,
    category: "clinical",
    maturity: "beta",
    isCore: false,
  },
  {
    key: "maternity",
    label: "Maternity",
    description: "Antenatal visits, labour charts and newborns",
    icon: Baby,
    category: "clinical",
    maturity: "ga",
    isCore: false,
  },
  {
    key: "discharge",
    label: "Discharge",
    description: "Discharge summaries and clearance",
    icon: DoorOpen,
    category: "clinical",
    maturity: "ga",
    isCore: false,
    requires: ["ipd"],
  },
  {
    key: "mortuary",
    label: "Mortuary",
    description: "Body records, storage and release",
    icon: Flower2,
    category: "clinical",
    maturity: "beta",
    isCore: false,
  },

  // ---------- Diagnostics & pharmacy ----------
  {
    key: "laboratory",
    label: "Laboratory",
    description: "Test orders, samples and results",
    icon: FlaskConical,
    category: "diagnostics",
    maturity: "ga",
    isCore: false,
  },
  {
    key: "radiology",
    label: "Radiology",
    description: "Imaging requests and reports",
    icon: ScanLine,
    category: "diagnostics",
    maturity: "ga",
    isCore: false,
  },
  {
    key: "blood_bank",
    label: "Blood bank",
    description: "Donors, blood stock and cross-matching",
    icon: Droplet,
    category: "diagnostics",
    maturity: "ga",
    isCore: false,
    requires: ["laboratory"],
  },
  {
    key: "pharmacy",
    label: "Pharmacy",
    description: "Dispensing, stock and expiry alerts",
    icon: Pill,
    category: "diagnostics",
    maturity: "ga",
    isCore: false,
  },

  // ---------- Billing & finance ----------
  {
    key: "billing",
    label: "Billing",
    description: "Invoices, payments and receipts",
    icon: Receipt,
    category: "finance",
    maturity: "ga",
    isCore: true,
  },
  {
    key: "insurance",
    label: "Insurance",
    description: "Cover checks, claims and approvals",
    icon: ShieldCheck,
    category: "finance",
    maturity: "ga",
    isCore: false,
    requires: ["billing"],
  },

  // ---------- Operations ----------
  {
    key: "inventory",
    label: "Inventory",
    description: "Stores, supplies and purchase orders",
    icon: Boxes,
    category: "operations",
    maturity: "ga",
    isCore: false,
  },
  {
    key: "dietary_housekeeping",
    label: "Dietary & housekeeping",
    description: "Patient diet orders and ward cleaning tasks",
    icon: UtensilsCrossed,
    category: "operations",
    maturity: "ga",
    isCore: false,
    requires: ["ipd"],
  },
  {
    key: "hr",
    label: "Human resources",
    description: "Staff records, shifts and leave",
    icon: UsersRound,
    category: "operations",
    maturity: "beta",
    isCore: false,
  },
  {
    key: "dashboards",
    label: "Dashboards & reports",
    description: "Daily numbers for managers",
    icon: LayoutDashboard,
    category: "operations",
    maturity: "ga",
    isCore: false,
  },
  {
    key: "integrations",
    label: "Integrations",
    description: "Connect lab machines, SMS and accounting",
    icon: Plug,
    category: "operations",
    maturity: "beta",
    isCore: false,
  },
];

/** The keys of the core modules (always on). */
export const CORE_MODULE_KEYS: ModuleKey[] = MODULE_CATALOG.filter(
  (module) => module.isCore,
).map((module) => module.key);

/** Finds a module's description by its key. */
export function getModule(key: ModuleKey): ModuleInfo {
  const module = MODULE_CATALOG.find((item) => item.key === key);
  if (!module) {
    throw new Error(`Unknown module: ${key}`);
  }
  return module;
}

/* ---------- Modules that need other modules ---------- */

/** The modules this one needs, e.g. "discharge" → ["ipd"]. */
export function getRequiredModules(key: ModuleKey): ModuleKey[] {
  return getModule(key).requires ?? [];
}

/** Of the modules that are on, the ones that need this module. */
export function getModulesNeeding(
  key: ModuleKey,
  onKeys: ModuleKey[],
): ModuleInfo[] {
  return onKeys
    .map(getModule)
    .filter((module) => module.requires?.includes(key));
}

/**
 * The list plus every module those modules need, with no repeats.
 * (Required modules have no requirements of their own, so one pass is enough.)
 */
export function withRequiredModules(keys: ModuleKey[]): ModuleKey[] {
  const required = keys.flatMap(getRequiredModules);
  return [...new Set([...keys, ...required])];
}

/** The modules split into their categories, in catalog order. */
export function groupByCategory(modules: ModuleInfo[]) {
  return (Object.keys(MODULE_CATEGORIES) as ModuleCategory[])
    .map((category) => ({
      category,
      label: MODULE_CATEGORIES[category],
      modules: modules.filter((module) => module.category === category),
    }))
    .filter((group) => group.modules.length > 0);
}
