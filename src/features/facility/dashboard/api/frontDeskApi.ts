import { USE_MOCK_API } from "@/config/env";
import { apiRequest } from "@/lib/apiClient";
import { frontDeskMock } from "./frontDeskMock";

/**
 * Today's front-desk numbers for the dashboard (needs registration.view).
 * "Today" is the facility's calendar day, from midnight.
 */
export interface FrontDeskStats {
  /** Patient records of the facility, merged records not counted. */
  registeredPatients: number;
  /** Emergency quick registrations still to complete or merge (BR-EMG-11). */
  temporaryRecords: number;
  newRegistrationsToday: number;
  opdVisitsToday: number;
  emergencyVisitsToday: number;
  /** Open visits (any department) not triaged yet. */
  awaitingTriage: number;
  /** Open visits with an infection alert from the door screening (BR-INF-02). */
  infectionAlertsOpen: number;
}

async function getFrontDeskStats(): Promise<FrontDeskStats> {
  if (USE_MOCK_API) return frontDeskMock.getFrontDeskStats();
  return apiRequest<FrontDeskStats>("/dashboard/front-desk");
}

export const frontDeskApi = { getFrontDeskStats };
