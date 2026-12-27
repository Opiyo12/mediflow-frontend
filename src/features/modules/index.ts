/*
  The public "front door" of the modules module:
  the catalog of MediFlow modules and which ones are switched on.
  Used by the super admin (Module Management, facility configuration)
  and, later, by the facility side (to show only the modules it has).
*/
export { modulesApi } from "./api/modulesApi";
export {
  CORE_MODULE_KEYS,
  getModule,
  getModulesNeeding,
  getRequiredModules,
  groupByCategory,
  MODULE_CATALOG,
  MODULE_CATEGORIES,
  withRequiredModules,
} from "./catalog";
export { BUILT_MODULES, isModuleBuilt } from "./builtModules";
export { ModuleBadges } from "./components/ModuleBadges";
export { ModuleCard } from "./components/ModuleCard";
export { getEnglishModuleName, getEnglishModuleNames } from "./englishNames";
export { useAvailableModules } from "./hooks/useAvailableModules";
export { useModuleNames } from "./hooks/useModuleNames";
export type {
  ModuleCategory,
  ModuleInfo,
  ModuleKey,
  PlatformModule,
} from "./types";
