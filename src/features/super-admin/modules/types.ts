import type { ModuleInfo } from "@/features/modules";

/** One module on the Module Management page: its description + its live settings. */
export interface ModuleRow {
  info: ModuleInfo;
  isOn: boolean;
  /** How many facilities (not archived) have it switched on. */
  facilityCount: number;
}
