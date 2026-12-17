import { useApiData } from "@/hooks/useApiData";
import { modulesApi } from "../api/modulesApi";
import { MODULE_CATALOG } from "../catalog";

/**
 * The modules a facility may use: the ones switched on for the whole platform.
 * Used by every screen where a facility's modules are chosen.
 */
export function useAvailableModules() {
  const { data, isLoading, error } = useApiData(modulesApi.listPlatformModules);

  const enabledKeys = (data ?? [])
    .filter((module) => module.isEnabled)
    .map((module) => module.key);

  return {
    modules: MODULE_CATALOG.filter((module) =>
      enabledKeys.includes(module.key),
    ),
    isLoading: isLoading && !data,
    error,
  };
}
