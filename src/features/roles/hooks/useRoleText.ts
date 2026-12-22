import { useModuleNames } from "@/features/modules";
import type { ModuleCategory } from "@/features/modules";
import { useTranslation } from "@/i18n";
import { isApproveModule } from "../permissions";
import type { PermissionArea, Role } from "../types";

/** The built-in roles, whose names and descriptions are translated. */
const BUILT_IN_ROLE_IDS = [
  "facility_admin",
  "receptionist",
  "nurse",
  "doctor",
  "lab_technician",
  "pharmacist",
  "cashier",
] as const;
type BuiltInRoleId = (typeof BUILT_IN_ROLE_IDS)[number];

function isBuiltInId(id: string): id is BuiltInRoleId {
  return (BUILT_IN_ROLE_IDS as readonly string[]).includes(id);
}

/**
 * Role and permission names in the chosen language.
 * Built-in roles (Doctor, Nurse, ...) are translated; a custom role keeps
 * the name and description the super admin typed.
 */
export function useRoleText() {
  const { t } = useTranslation();
  const { moduleName, categoryName } = useModuleNames();

  function roleName(role: Pick<Role, "id" | "name" | "isBuiltIn">): string {
    return role.isBuiltIn && isBuiltInId(role.id)
      ? t(`role.${role.id}`)
      : role.name;
  }

  function roleDescription(
    role: Pick<Role, "id" | "description" | "isBuiltIn">,
  ): string {
    return role.isBuiltIn && isBuiltInId(role.id)
      ? t(`roleDescription.${role.id}`)
      : role.description;
  }

  /** A row of the permission table: a module's name, or "Staff accounts" / "Facility settings". */
  function areaName(area: PermissionArea): string {
    if (area === "staff" || area === "settings") {
      return t(`permissionArea.${area}`);
    }
    return moduleName(area);
  }

  function groupName(group: ModuleCategory | "administration"): string {
    return group === "administration"
      ? t("permissionGroup.administration")
      : categoryName(group);
  }

  /** What "Approve" means in an area, e.g. "verify and release results", or undefined. */
  function approveMeaning(area: PermissionArea): string | undefined {
    return isApproveModule(area) ? t(`approveMeans.${area}`) : undefined;
  }

  return { roleName, roleDescription, areaName, groupName, approveMeaning };
}
