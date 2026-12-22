/*
  The public "front door" of roles and permissions:
  what each role (doctor, cashier, ...) is allowed to do.
  Used by the super admin (Roles & Permissions page) and, later,
  by the facility side (to show only what a person may use).
*/
export { rolesApi } from "./api/rolesApi";
export { useRoleText } from "./hooks/useRoleText";
export {
  ALL_PERMISSIONS,
  countPermissions,
  hasPermission,
  PERMISSION_ACTIONS,
  PERMISSION_GROUPS,
  togglePermission,
} from "./permissions";
export type { PermissionAreaInfo } from "./permissions";
export type {
  NewRoleValues,
  Permission,
  PermissionAction,
  PermissionArea,
  Role,
  RoleChanges,
} from "./types";
