import { USE_MOCK_API } from "@/config/env";
import type { AuditEvent } from "@/features/audit";
import { apiRequest } from "@/lib/apiClient";
import type {
  ConfigurationValues,
  Facility,
  FacilityAction,
  FacilityMember,
  RegistrationForm,
  RegistrationResult,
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

/**
 * Registers a facility with its administrator, configuration and plan.
 * `activate: false` saves it as "pending", to be activated later.
 */
async function registerFacility(
  form: RegistrationForm,
  activate: boolean,
): Promise<RegistrationResult> {
  if (USE_MOCK_API) {
    return facilitiesMock.registerFacility(form, activate);
  }
  return apiRequest<RegistrationResult>("/facilities", {
    method: "POST",
    body: { ...form, activate },
  });
}

/** Activate, suspend, reinstate, close or restore a facility. */
async function changeFacilityStatus(
  facilityId: string,
  action: FacilityAction,
): Promise<Facility> {
  if (USE_MOCK_API) {
    return facilitiesMock.changeFacilityStatus(facilityId, action);
  }
  return apiRequest<Facility>(`/facilities/${facilityId}/status`, {
    method: "PATCH",
    body: { action },
  });
}

async function updateFacilityConfiguration(
  facilityId: string,
  values: ConfigurationValues,
): Promise<Facility> {
  if (USE_MOCK_API) {
    return facilitiesMock.updateFacilityConfiguration(facilityId, values);
  }
  return apiRequest<Facility>(`/facilities/${facilityId}/configuration`, {
    method: "PUT",
    body: values,
  });
}

/** Permanently deletes a closed facility. */
async function deleteFacility(facilityId: string): Promise<void> {
  if (USE_MOCK_API) {
    return facilitiesMock.deleteFacility(facilityId);
  }
  return apiRequest<void>(`/facilities/${facilityId}`, { method: "DELETE" });
}

async function getFacilityMembers(
  facilityId: string,
): Promise<FacilityMember[]> {
  if (USE_MOCK_API) {
    return facilitiesMock.getFacilityMembers(facilityId);
  }
  return apiRequest<FacilityMember[]>(`/facilities/${facilityId}/members`);
}

async function getFacilityActivity(facilityId: string): Promise<AuditEvent[]> {
  if (USE_MOCK_API) {
    return facilitiesMock.getFacilityActivity(facilityId);
  }
  return apiRequest<AuditEvent[]>(`/facilities/${facilityId}/activity`);
}

export const facilitiesApi = {
  listFacilities,
  getFacility,
  registerFacility,
  changeFacilityStatus,
  updateFacilityConfiguration,
  deleteFacility,
  getFacilityMembers,
  getFacilityActivity,
};
