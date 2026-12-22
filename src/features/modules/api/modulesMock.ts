import { recordEvent } from "@/mocks/auditLog";
import { fakeNetworkDelay, readMockDb, writeMockDb } from "@/mocks/mockDb";
import type { MockDatabase } from "@/mocks/mockDb";
import {
  getModule,
  getModulesNeeding,
  MODULE_CATALOG,
  withRequiredModules,
} from "../catalog";
import { getEnglishModuleName, getEnglishModuleNames } from "../englishNames";
import type { ModuleKey, PlatformModule } from "../types";

/*
  FAKE version of the modules API, used while VITE_USE_MOCK_API=true.
  Same function names and return types as the real API in modulesApi.ts.
*/

/** A module's live settings: is it on, and how many facilities use it. */
function toPlatformModule(
  database: MockDatabase,
  key: ModuleKey,
): PlatformModule {
  const { isCore } = getModule(key);
  // Core modules are on for every facility, whatever its own list says.
  const facilitiesUsingIt = database.facilities.filter(
    (facility) =>
      facility.status !== "closed" &&
      (isCore || facility.modules.includes(key)),
  );
  return {
    key,
    isEnabled: isCore || database.enabledModules.includes(key),
    facilityCount: facilitiesUsingIt.length,
  };
}

async function listPlatformModules(): Promise<PlatformModule[]> {
  await fakeNetworkDelay();
  const database = readMockDb();
  return MODULE_CATALOG.map((module) => toPlatformModule(database, module.key));
}

async function setModuleEnabled(
  key: ModuleKey,
  isEnabled: boolean,
): Promise<PlatformModule> {
  await fakeNetworkDelay(400);

  if (getModule(key).isCore && !isEnabled) {
    throw new Error("Core modules are always on and can't be switched off.");
  }

  const database = readMockDb();

  if (isEnabled) {
    // Switching on also switches on the modules it needs.
    database.enabledModules = withRequiredModules([
      ...database.enabledModules,
      key,
    ]);
  } else {
    const neededBy = getModulesNeeding(key, database.enabledModules);
    if (neededBy.length > 0) {
      const names = getEnglishModuleNames(neededBy.map((module) => module.key));
      throw new Error(`Switch off ${names} first: they need this module.`);
    }
    database.enabledModules = database.enabledModules.filter(
      (item) => item !== key,
    );
  }
  recordEvent(database, {
    category: "module",
    action: isEnabled ? "module.enable" : "module.disable",
    message: `${getEnglishModuleName(key)} switched ${isEnabled ? "on" : "off"} for the platform`,
    severity: isEnabled ? "info" : "warning",
  });
  writeMockDb(database);

  return toPlatformModule(database, key);
}

export const modulesMock = {
  listPlatformModules,
  setModuleEnabled,
};
