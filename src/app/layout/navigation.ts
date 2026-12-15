import { Building2, LayoutDashboard } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { ROUTES } from "@/config/routes";
import type { UserRole } from "@/features/auth";

/*
  The sidebar menu, in one place.
  To add a module: add an item to a group (or a new group) and list the roles
  that may see it. Leave `roles` out to show the item to everyone.
*/

export interface NavItem {
  label: string;
  to: string;
  icon: LucideIcon;
  roles?: UserRole[];
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

const NAV_GROUPS: NavGroup[] = [
  {
    label: "General",
    items: [
      { label: "Dashboard", to: ROUTES.dashboard, icon: LayoutDashboard },
    ],
  },
  {
    label: "Platform",
    items: [
      {
        label: "Facilities",
        to: ROUTES.facilities,
        icon: Building2,
        roles: ["super_admin"],
      },
    ],
  },
];

/** The menu a user should see: only items for their role, and no empty groups. */
export function getNavigationForRole(role: UserRole): NavGroup[] {
  return NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter(
      (item) => !item.roles || item.roles.includes(role),
    ),
  })).filter((group) => group.items.length > 0);
}
