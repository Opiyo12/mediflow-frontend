import { USE_MOCK_API } from "@/config/env";
import { apiRequest } from "@/lib/apiClient";
import type { ModuleKey, PlatformModule } from "../types";
import { modulesMock } from "./modulesMock";

/*
  Server calls for the platform's modules.
  Uses the fake data (modulesMock.ts) or the real backend,
  depending on VITE_USE_MOCK_API in the .env files.
*/

/** Every module, with whether it is on for the platform and how many facilities use it. */
async function listPlatformModules(): Promise<PlatformModule[]> {
  if (USE_MOCK_API) {
    return modulesMock.listPlatformModules();
  }
  return apiRequest<PlatformModule[]>("/modules");
}

/** Switches a module on or off for the whole platform (super admin only). */
async function setModuleEnabled(
  key: ModuleKey,
  isEnabled: boolean,
): Promise<PlatformModule> {
  if (USE_MOCK_API) {
    return modulesMock.setModuleEnabled(key, isEnabled);
  }
  return apiRequest<PlatformModule>(`/modules/${key}`, {
    method: "PATCH",
    body: { isEnabled },
  });
}

export const modulesApi = {
  listPlatformModules,
  setModuleEnabled,
};
