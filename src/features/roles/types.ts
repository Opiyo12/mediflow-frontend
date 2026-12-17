import type { ModuleKey } from "@/features/modules";

/** The things a role can be allowed to do in an area. */
export type PermissionAction =
  "view" | "create" | "edit" | "delete" | "approve";

/**
 * What a permission is about: one module (e.g. "billing"),
 * or a part of running the facility ("staff", "settings").
 */
export type PermissionArea = ModuleKey | "staff" | "settings";

/** One permission, written as "area.action", e.g. "billing.approve". */
export type Permission = `${PermissionArea}.${PermissionAction}`;

/** A role template: what people with this role can do in every facility. */
export interface Role {
  /** Built-in roles use the role's key, e.g. "doctor". Custom roles get an id like "role-1a2b3c4d". */
  id: string;
  name: string;
  description: string;
  /** Built-in roles come with MediFlow: they can be edited, but not renamed or deleted. */
  isBuiltIn: boolean;
  /** true = can do everything (Facility Admin). Its permissions can't be changed. */
  hasFullAccess: boolean;
  permissions: Permission[];
  /** How many active staff have this role, across all facilities. */
  staffCount: number;
  updatedAt: string;
}

/** What the super admin fills in to create a role. */
export interface NewRoleValues {
  name: string;
  description: string;
  /** Start with the permissions of this role. Empty = start with no permissions. */
  copyFromRoleId: string;
}

/** What can be changed on an existing role. */
export interface RoleChanges {
  name: string;
  description: string;
  permissions: Permission[];
}
