import { LayoutDashboard, Settings, UsersRound } from "lucide-react";
import { ROUTES } from "@/config/routes";
import { getModulePageUrl } from "@/features/facility/module-pages";
import {
  isModuleBuilt,
  MODULE_CATALOG,
  MODULE_CATEGORIES,
} from "@/features/modules";
import type { ModuleKey } from "@/features/modules";
import type { Permission } from "@/features/roles";
import type { NavGroup } from "./sidebar-layout/navigation";

/*
  The facility menu is built for each person:
    - a module shows when the facility has it AND the person's role may view it
      (permission "<module>.view") AND its screens are built (no "being built"
      pages in the menu), grouped like in Module Management;
    - "Staff" and "Settings" show for roles with "staff.view" / "settings.view"
      (the Facility Admin).
  So a cashier sees Billing, a lab technician sees Laboratory, and so on.
*/
export function buildFacilityMenu(
  modules: ModuleKey[],
  can: (permission: Permission) => boolean,
): NavGroup[] {
  const menu: NavGroup[] = [
    {
      label: "nav.overview",
      items: [
        {
          label: "nav.dashboard",
          to: ROUTES.facilityDashboard,
          icon: LayoutDashboard,
          end: true,
        },
      ],
    },
  ];

  for (const category of MODULE_CATEGORIES) {
    const items = MODULE_CATALOG.filter(
      (module) =>
        module.category === category &&
        modules.includes(module.key) &&
        isModuleBuilt(module.key) &&
        can(`${module.key}.view`),
    ).map((module) => ({
      label: `module.${module.key}.name` as const,
      icon: module.icon,
      to: getModulePageUrl(module.key),
    }));

    if (items.length > 0) {
      menu.push({ label: `moduleCategory.${category}`, items });
    }
  }

  const administration: NavGroup["items"] = [];
  if (can("staff.view")) {
    administration.push({
      label: "nav.staff",
      icon: UsersRound,
      to: ROUTES.facilityStaff,
    });
  }
  if (can("settings.view")) {
    administration.push({
      label: "nav.settings",
      icon: Settings,
      to: ROUTES.facilitySettings,
    });
  }
  if (administration.length > 0) {
    menu.push({ label: "nav.administration", items: administration });
  }

  return menu;
}
