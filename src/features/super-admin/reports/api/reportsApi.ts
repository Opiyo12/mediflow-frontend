import { USE_MOCK_API } from "@/config/env";
import { apiRequest } from "@/lib/apiClient";
import type { PlatformReport } from "../types";
import { reportsMock } from "./reportsMock";

/*
  Server calls for Analytics & Reports.
  Uses the fake data (reportsMock.ts) or the real backend,
  depending on VITE_USE_MOCK_API in the .env files.
*/

/** The whole platform in numbers: totals, the facility journey, month by month. */
async function getPlatformReport(): Promise<PlatformReport> {
  if (USE_MOCK_API) {
    return reportsMock.getPlatformReport();
  }
  return apiRequest<PlatformReport>("/reports/platform");
}

export const reportsApi = { getPlatformReport };
