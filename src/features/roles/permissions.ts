import { Settings, UserCog } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { groupByCategory, MODULE_CATALOG } from "@/features/modules";
import type { ModuleCategory, ModuleKey } from "@/features/modules";
import type {
  Permission,
  PermissionAction,
  PermissionArea,
  Role,
} from "./types";

/*
  The permission catalog: every area a role can get access to,
  and which actions make sense in each area.
  Areas = every module + two "running the facility" areas (staff, settings).
  The names are translated: t(`permissionAction.${action}`), and for areas
  see useRoleText().areaName().
*/

/** The columns of the permission table, in order. */
export const PERMISSION_ACTIONS: PermissionAction[] = [
  "view",
  "create",
  "edit",
  "delete",
  "approve",
];

/** One row of the permission table. */
export interface PermissionAreaInfo {
  key: PermissionArea;
  icon: LucideIcon;
  /** The actions that make sense here, e.g. reports can only be viewed. */
  actions: PermissionAction[];
}

const EVERYDAY_ACTIONS: PermissionAction[] = [
  "view",
  "create",
  "edit",
  "delete",
];

/**
 * Modules where some work must be approved. What approving means in each
 * is shown as "Approve: <text>", from t(`approveMeans.${key}`).
 */
export const APPROVE_MODULES = [
  "registration",
  "opd",
  "discharge",
  "laboratory",
  "radiology",
  "blood_bank",
  "pharmacy",
  "billing",
  "insurance",
  "inventory",
  "hr",
] as const satisfies readonly ModuleKey[];

export type ApproveModuleKey = (typeof APPROVE_MODULES)[number];

/** true for the areas where "Approve" exists, e.g. "laboratory". */
export function isApproveModule(
  area: PermissionArea,
): area is ApproveModuleKey {
  return (APPROVE_MODULES as readonly string[]).includes(area);
}

/** Modules that don't use the everyday actions. */
const SPECIAL_ACTIONS: Partial<Record<ModuleKey, PermissionAction[]>> = {
  dashboards: ["view"],
  integrations: ["view", "edit"],
};

function actionsForModule(key: ModuleKey): PermissionAction[] {
  const special = SPECIAL_ACTIONS[key];
  if (special) return special;
  return isApproveModule(key)
    ? [...EVERYDAY_ACTIONS, "approve"]
    : EVERYDAY_ACTIONS;
}

/**
 * The rows of the permission table, in groups: the module categories + Administration.
 * Group names: t(`moduleCategory.${key}`), or t("permissionGroup.administration").
 */
export const PERMISSION_GROUPS: {
  key: ModuleCategory | "administration";
  areas: PermissionAreaInfo[];
}[] = [
  ...groupByCategory(MODULE_CATALOG).map((group) => ({
    key: group.category,
    areas: group.modules.map((module) => ({
      key: module.key,
      icon: module.icon,
      actions: actionsForModule(module.key),
    })),
  })),
  {
    key: "administration",
    areas: [
      {
        key: "staff",
        icon: UserCog,
        actions: EVERYDAY_ACTIONS,
      },
      {
        key: "settings",
        icon: Settings,
        actions: ["view", "edit"],
      },
    ],
  },
];

/** Every permission that exists, e.g. "billing.view", "billing.create", ... */
export const ALL_PERMISSIONS: Permission[] = PERMISSION_GROUPS.flatMap(
  (group) =>
    group.areas.flatMap((area) =>
      area.actions.map((action): Permission => `${area.key}.${action}`),
    ),
);

/** Can someone with this role do this? */
export function hasPermission(role: Role, permission: Permission): boolean {
  return role.hasFullAccess || role.permissions.includes(permission);
}

/** How many permissions the role has (Facility Admin has all of them). */
export function countPermissions(role: Role): number {
  return role.hasFullAccess ? ALL_PERMISSIONS.length : role.permissions.length;
}

/**
 * Ticks or unticks one box, following two simple rules:
 *   - Create, Edit, Delete or Approve also need View (you can't edit what you can't see).
 *   - Removing View removes everything in that area.
 */
export function togglePermission(
  permissions: Permission[],
  area: PermissionArea,
  action: PermissionAction,
  isAllowed: boolean,
): Permission[] {
  const permission: Permission = `${area}.${action}`;
  const view: Permission = `${area}.view`;

  if (isAllowed) {
    const added: Permission[] =
      action === "view" ? [permission] : [permission, view];
    return [...new Set([...permissions, ...added])];
  }
  if (action === "view") {
    return permissions.filter((item) => !item.startsWith(`${area}.`));
  }
  return permissions.filter((item) => item !== permission);
}
