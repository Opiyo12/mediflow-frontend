import { useState } from "react";
import { rolesApi } from "@/features/roles";
import type { NewRoleValues, Role, RoleChanges } from "@/features/roles";
import { useApiData } from "@/hooks/useApiData";

/**
 * Loads the roles, and keeps the list up to date after each change
 * (so the page doesn't need to reload everything after a save).
 */
export function useRoleList() {
  const { data, isLoading, error } = useApiData(rolesApi.listRoles);
  // The list after changes made on this page. null = nothing changed yet.
  const [changedRoles, setChangedRoles] = useState<Role[] | null>(null);
  const roles = changedRoles ?? data;

  async function createRole(values: NewRoleValues): Promise<Role> {
    const role = await rolesApi.createRole(values);
    setChangedRoles((current) => [...(current ?? data ?? []), role]);
    return role;
  }

  async function updateRole(roleId: string, changes: RoleChanges) {
    const updated = await rolesApi.updateRole(roleId, changes);
    setChangedRoles((current) =>
      (current ?? data ?? []).map((role) =>
        role.id === roleId ? updated : role,
      ),
    );
  }

  async function deleteRole(roleId: string) {
    await rolesApi.deleteRole(roleId);
    setChangedRoles((current) =>
      (current ?? data ?? []).filter((role) => role.id !== roleId),
    );
  }

  return { roles, isLoading, error, createRole, updateRole, deleteRole };
}
