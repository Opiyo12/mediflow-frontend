import { USE_MOCK_API } from "@/config/env";
import { apiRequest } from "@/lib/apiClient";
import type {
  CreatedFacility,
  Facility,
  FacilityStatus,
  NewFacilityInput,
} from "../types";
import { facilitiesMock } from "./facilitiesMock";

/*
  All server calls for facilities (super admin only).
  Each function either uses the fake data (facilitiesMock.ts) or the real backend,
  depending on VITE_USE_MOCK_API in the .env files.
*/

async function listFacilities(): Promise<Facility[]> {
  if (USE_MOCK_API) {
    return facilitiesMock.listFacilities();
  }
  return apiRequest<Facility[]>("/facilities");
}

async function getFacility(facilityId: string): Promise<Facility> {
  if (USE_MOCK_API) {
    return facilitiesMock.getFacility(facilityId);
  }
  return apiRequest<Facility>(`/facilities/${facilityId}`);
}

/** Creates the facility and its first admin account in one step. */
async function createFacility(
  input: NewFacilityInput,
): Promise<CreatedFacility> {
  if (USE_MOCK_API) {
    return facilitiesMock.createFacility(input);
  }
  return apiRequest<CreatedFacility>("/facilities", {
    method: "POST",
    body: input,
  });
}

async function updateFacilityStatus(
  facilityId: string,
  status: FacilityStatus,
): Promise<Facility> {
  if (USE_MOCK_API) {
    return facilitiesMock.updateFacilityStatus(facilityId, status);
  }
  return apiRequest<Facility>(`/facilities/${facilityId}/status`, {
    method: "PATCH",
    body: { status },
  });
}

export const facilitiesApi = {
  listFacilities,
  getFacility,
  createFacility,
  updateFacilityStatus,
};
