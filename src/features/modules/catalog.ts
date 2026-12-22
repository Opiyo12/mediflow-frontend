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
  To add a module: add its key to ModuleKey (types.ts), an entry below,
  and its name and description to src/i18n/translations/en/modules.ts and fr/modules.ts:
    "module.<key>.name" and "module.<key>.description".
  To make a module "core" (always on everywhere): set isCore: true.
*/

/** The categories, in display order. Their names: t(`moduleCategory.${category}`). */
export const MODULE_CATEGORIES: ModuleCategory[] = [
  "patient_access",
  "clinical",
  "diagnostics",
  "finance",
  "operations",
];

/** Every module, in display order. */
export const MODULE_CATALOG: ModuleInfo[] = [
  // ---------- Patient access ----------
  {
    key: "registration",
    icon: ClipboardList,
    category: "patient_access",
    maturity: "ga",
    isCore: true,
  },
  {
    key: "appointments",
    icon: CalendarClock,
    category: "patient_access",
    maturity: "ga",
    isCore: false,
  },
  {
    key: "queue",
    icon: ListOrdered,
    category: "patient_access",
    maturity: "ga",
    isCore: false,
  },
  {
    key: "patient_engagement",
    icon: MessageSquareHeart,
    category: "patient_access",
    maturity: "beta",
    isCore: false,
  },
  {
    key: "telemedicine",
    icon: Video,
    category: "patient_access",
    maturity: "beta",
    isCore: false,
    requires: ["appointments"],
  },

  // ---------- Clinical care ----------
  {
    key: "emergency",
    icon: Siren,
    category: "clinical",
    maturity: "ga",
    isCore: false,
  },
  {
    key: "opd",
    icon: Stethoscope,
    category: "clinical",
    maturity: "ga",
    isCore: true,
  },
  {
    key: "ipd",
    icon: BedDouble,
    category: "clinical",
    maturity: "ga",
    isCore: false,
  },
  {
    key: "bed_management",
    icon: BedSingle,
    category: "clinical",
    maturity: "ga",
    isCore: false,
    requires: ["ipd"],
  },
  {
    key: "nursing",
    icon: HeartPulse,
    category: "clinical",
    maturity: "ga",
    isCore: false,
  },
  {
    key: "icu",
    icon: Activity,
    category: "clinical",
    maturity: "beta",
    isCore: false,
    requires: ["ipd"],
  },
  {
    key: "ot",
    icon: Scissors,
    category: "clinical",
    maturity: "beta",
    isCore: false,
  },
  {
    key: "maternity",
    icon: Baby,
    category: "clinical",
    maturity: "ga",
    isCore: false,
  },
  {
    key: "discharge",
    icon: DoorOpen,
    category: "clinical",
    maturity: "ga",
    isCore: false,
    requires: ["ipd"],
  },
  {
    key: "mortuary",
    icon: Flower2,
    category: "clinical",
    maturity: "beta",
    isCore: false,
  },

  // ---------- Diagnostics & pharmacy ----------
  {
    key: "laboratory",
    icon: FlaskConical,
    category: "diagnostics",
    maturity: "ga",
    isCore: false,
  },
  {
    key: "radiology",
    icon: ScanLine,
    category: "diagnostics",
    maturity: "ga",
    isCore: false,
  },
  {
    key: "blood_bank",
    icon: Droplet,
    category: "diagnostics",
    maturity: "ga",
    isCore: false,
    requires: ["laboratory"],
  },
  {
    key: "pharmacy",
    icon: Pill,
    category: "diagnostics",
    maturity: "ga",
    isCore: false,
  },

  // ---------- Billing & finance ----------
  {
    key: "billing",
    icon: Receipt,
    category: "finance",
    maturity: "ga",
    isCore: true,
  },
  {
    key: "insurance",
    icon: ShieldCheck,
    category: "finance",
    maturity: "ga",
    isCore: false,
    requires: ["billing"],
  },

  // ---------- Operations ----------
  {
    key: "inventory",
    icon: Boxes,
    category: "operations",
    maturity: "ga",
    isCore: false,
  },
  {
    key: "dietary_housekeeping",
    icon: UtensilsCrossed,
    category: "operations",
    maturity: "ga",
    isCore: false,
    requires: ["ipd"],
  },
  {
    key: "hr",
    icon: UsersRound,
    category: "operations",
    maturity: "beta",
    isCore: false,
  },
  {
    key: "dashboards",
    icon: LayoutDashboard,
    category: "operations",
    maturity: "ga",
    isCore: false,
  },
  {
    key: "integrations",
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
  return MODULE_CATEGORIES.map((category) => ({
    category,
    modules: modules.filter((module) => module.category === category),
  })).filter((group) => group.modules.length > 0);
}
