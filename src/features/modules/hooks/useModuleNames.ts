import { useTranslation } from "@/i18n";
import type { ModuleCategory, ModuleInfo, ModuleKey } from "../types";

/**
 * Module names in the chosen language.
 *   const { moduleName } = useModuleNames();
 *   moduleName("pharmacy")  ->  "Pharmacy" / "Pharmacie"
 */
export function useModuleNames() {
  const { t, plural } = useTranslation();

  function moduleName(key: ModuleKey): string {
    return t(`module.${key}.name`);
  }

  /** ["ipd", "pharmacy"] -> "Inpatient (IPD), Pharmacy" */
  function moduleNames(keys: ModuleKey[]): string {
    return keys.map(moduleName).join(", ");
  }

  function moduleDescription(key: ModuleKey): string {
    return t(`module.${key}.description`);
  }

  function categoryName(category: ModuleCategory): string {
    return t(`moduleCategory.${category}`);
  }

  /** "Discharge needs it" / "Discharge, ICU need it", or undefined for an empty list. */
  function neededByText(neededBy: ModuleInfo[]): string | undefined {
    if (neededBy.length === 0) return undefined;
    return t(`moduleCard.neededBy.${plural(neededBy.length)}`, {
      names: moduleNames(neededBy.map((module) => module.key)),
    });
  }

  return {
    moduleName,
    moduleNames,
    moduleDescription,
    categoryName,
    neededByText,
  };
}
