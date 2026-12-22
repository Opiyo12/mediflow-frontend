import { modulesEn } from "@/i18n/translations/en/modules";
import type { ModuleKey } from "./types";

/*
  English module names, for texts the SERVER writes (e.g. audit log entries),
  which are stored in English. Screens use t(`module.${key}.name`) instead.
*/

/** "pharmacy" -> "Pharmacy" */
export function getEnglishModuleName(key: ModuleKey): string {
  return modulesEn[`module.${key}.name`];
}

/** ["ipd", "pharmacy"] -> "Inpatient (IPD), Pharmacy" */
export function getEnglishModuleNames(keys: ModuleKey[]): string {
  return keys.map(getEnglishModuleName).join(", ");
}
