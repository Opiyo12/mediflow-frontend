import { Settings, UserCog } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { groupByCategory, MODULE_CATALOG } from "@/features/modules";
import type { ModuleKey } from "@/features/modules";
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
*/

export const PERMISSION_ACTIONS: { key: PermissionAction; label: string }[] = [
  { key: "view", label: "View" },
  { key: "create", label: "Create" },
  { key: "edit", label: "Edit" },
  { key: "delete", label: "Delete" },
  { key: "approve", label: "Approve" },
];

/** One row of the permission table. */
export interface PermissionAreaInfo {
  key: PermissionArea;
  label: string;
  icon: LucideIcon;
  /** The actions that make sense here, e.g. reports can only be viewed. */
  actions: PermissionAction[];
  /** What "Approve" means in this area, e.g. "verify and release results". */
  approveMeans?: string;
}

const EVERYDAY_ACTIONS: PermissionAction[] = [
  "view",
  "create",
  "edit",
  "delete",
];

/**
 * Modules where some work must be approved, and what approving means there.
 * Shown as "Approve: <text>", so the text doesn't repeat the word "approve".
 */
const APPROVE_MEANS: Partial<Record<ModuleKey, string>> = {
  discharge: "sign off a patient's discharge",
  laboratory: "verify and release results",
  radiology: "sign off imaging reports",
  blood_bank: "release blood for a patient",
  pharmacy: "stock adjustments and write-offs",
  billing: "discounts, waivers and refunds",
  insurance: "send claims to insurers",
  inventory: "purchase orders",
  hr: "leave and shift changes",
};

/** Modules that don't use the everyday actions. */
const SPECIAL_ACTIONS: Partial<Record<ModuleKey, PermissionAction[]>> = {
  dashboards: ["view"],
  integrations: ["view", "edit"],
};

function actionsForModule(key: ModuleKey): PermissionAction[] {
  const special = SPECIAL_ACTIONS[key];
  if (special) return special;
  return APPROVE_MEANS[key]
    ? [...EVERYDAY_ACTIONS, "approve"]
    : EVERYDAY_ACTIONS;
}

/** The rows of the permission table, in groups (the module categories + Administration). */
export const PERMISSION_GROUPS: {
  label: string;
  areas: PermissionAreaInfo[];
}[] = [
  ...groupByCategory(MODULE_CATALOG).map((group) => ({
    label: group.label,
    areas: group.modules.map((module) => ({
      key: module.key,
      label: module.label,
      icon: module.icon,
      actions: actionsForModule(module.key),
      approveMeans: APPROVE_MEANS[module.key],
    })),
  })),
  {
    label: "Administration",
    areas: [
      {
        key: "staff",
        label: "Staff accounts",
        icon: UserCog,
        actions: EVERYDAY_ACTIONS,
      },
      {
        key: "settings",
        label: "Facility settings",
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
