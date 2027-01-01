import { generatePath } from "react-router";
import { ROUTES } from "@/config/routes";
import type { ModuleKey } from "@/features/modules";

/** Modules whose real pages are built. The others open the shared "being built" page. */
const BUILT_MODULE_PAGES: Partial<Record<ModuleKey, string>> = {
  registration: ROUTES.patients,
  emergency: ROUTES.emergency,
  opd: ROUTES.opd,
  laboratory: ROUTES.laboratory,
  billing: ROUTES.billing,
};

/** The page of a module on the facility side, e.g. "/patients" or "/modules/pharmacy". */
export function getModulePageUrl(key: ModuleKey): string {
  return (
    BUILT_MODULE_PAGES[key] ??
    generatePath(ROUTES.facilityModule, { moduleKey: key })
  );
}
