import type { ModuleKey } from "./types";

/*
  The modules whose screens are built. Facility staff only see these in their
  menu and on their dashboard; the others stay in the catalogue as "Planned"
  (the super admin can already switch them on for a facility, ready for later).
  Add a module here once its pages are in the app (and its link in
  facility/module-pages/utils/moduleLinks.ts).
*/
export const BUILT_MODULES: ModuleKey[] = [
  "registration",
  "emergency",
  "opd",
  "laboratory",
  "billing",
];

export function isModuleBuilt(key: ModuleKey): boolean {
  return BUILT_MODULES.includes(key);
}
