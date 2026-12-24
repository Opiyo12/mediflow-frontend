import { USE_MOCK_API } from "@/config/env";
import type { FacilityRole } from "@/features/auth";
import { apiRequest } from "@/lib/apiClient";
import type { AddStaffResult, NewStaffValues, StaffList } from "../types";
import { staffMock } from "./staffMock";

/*
  Server calls for the facility's staff (used by the Facility Admin).
  The server knows the facility from the sign-in token, so no facility id is sent.
*/

/** Everyone who works (or worked) at the facility, and the plan's staff limit. */
async function listStaff(): Promise<StaffList> {
  if (USE_MOCK_API) return staffMock.listStaff();
  return apiRequest<StaffList>("/staff");
}

/** Adds a person. Reuses their MediFlow account if the email already has one. */
async function addStaff(values: NewStaffValues): Promise<AddStaffResult> {
  if (USE_MOCK_API) return staffMock.addStaff(values);
  return apiRequest<AddStaffResult>("/staff", {
    method: "POST",
    body: values,
  });
}

async function changeRole(
  membershipId: string,
  role: FacilityRole,
): Promise<void> {
  if (USE_MOCK_API) return staffMock.changeRole(membershipId, role);
  return apiRequest<void>(`/staff/${membershipId}/role`, {
    method: "PUT",
    body: { role },
  });
}

/** "inactive" = the person no longer works here (their account is kept). */
async function setStaffStatus(
  membershipId: string,
  status: "active" | "inactive",
): Promise<void> {
  if (USE_MOCK_API) return staffMock.setStaffStatus(membershipId, status);
  return apiRequest<void>(`/staff/${membershipId}/status`, {
    method: "PUT",
    body: { status },
  });
}

export const staffApi = {
  listStaff,
  addStaff,
  changeRole,
  setStaffStatus,
};
