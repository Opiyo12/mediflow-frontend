import { USE_MOCK_API } from "@/config/env";
import { apiRequest } from "@/lib/apiClient";
import type { NewRoleValues, Role, RoleChanges } from "../types";
import { rolesMock } from "./rolesMock";

/*
  Server calls for roles and their permissions.
  Uses the fake data (rolesMock.ts) or the real backend,
  depending on VITE_USE_MOCK_API in the .env files.
*/

/** Every role, with its permissions and how many staff have it. */
async function listRoles(): Promise<Role[]> {
  if (USE_MOCK_API) {
    return rolesMock.listRoles();
  }
  return apiRequest<Role[]>("/roles");
}

/** Creates a custom role, optionally copying another role's permissions. */
async function createRole(values: NewRoleValues): Promise<Role> {
  if (USE_MOCK_API) {
    return rolesMock.createRole(values);
  }
  return apiRequest<Role>("/roles", { method: "POST", body: values });
}

/** Saves a role's permissions (and, for custom roles, its name and description). */
async function updateRole(roleId: string, changes: RoleChanges): Promise<Role> {
  if (USE_MOCK_API) {
    return rolesMock.updateRole(roleId, changes);
  }
  return apiRequest<Role>(`/roles/${roleId}`, {
    method: "PATCH",
    body: changes,
  });
}

/** Deletes a custom role that no staff have. */
async function deleteRole(roleId: string): Promise<void> {
  if (USE_MOCK_API) {
    return rolesMock.deleteRole(roleId);
  }
  return apiRequest<void>(`/roles/${roleId}`, { method: "DELETE" });
}

export const rolesApi = { listRoles, createRole, updateRole, deleteRole };
