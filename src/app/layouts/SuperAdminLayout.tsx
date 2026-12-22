import {
  Building2,
  ChartColumn,
  CreditCard,
  LayoutDashboard,
  LayoutGrid,
  LifeBuoy,
  ScrollText,
  ShieldCheck,
  Users,
} from "lucide-react";
import { ROUTES } from "@/config/routes";
import { useTranslation } from "@/i18n";
import { SidebarLayout } from "./sidebar-layout/SidebarLayout";
import type { NavGroup } from "./sidebar-layout/navigation";

/*
  The super admin's side of MediFlow: managing the whole platform.
  To add a platform page, add it to this menu and to the super admin routes in router.tsx.
  Labels are translation keys: add new ones to src/i18n/translations/en/common.ts and fr/common.ts.
*/
const SUPER_ADMIN_MENU: NavGroup[] = [
  {
    label: "nav.overview",
    items: [
      {
        label: "nav.dashboard",
        to: ROUTES.platformDashboard,
        icon: LayoutDashboard,
        end: true,
      },
    ],
  },
  {
    label: "nav.platformManagement",
    items: [
      {
        label: "nav.medicalFacilities",
        icon: Building2,
        children: [
          { label: "nav.allFacilities", to: ROUTES.facilities },
          { label: "nav.registerFacility", to: ROUTES.newFacility },
        ],
      },
      { label: "nav.globalUsers", to: ROUTES.globalUsers, icon: Users },
      {
        label: "nav.moduleManagement",
        to: ROUTES.moduleManagement,
        icon: LayoutGrid,
      },
      {
        label: "nav.rolesPermissions",
        to: ROUTES.rolesPermissions,
        icon: ShieldCheck,
      },
    ],
  },
  {
    label: "nav.platformOperations",
    items: [
      {
        label: "nav.subscriptions",
        to: ROUTES.subscriptions,
        icon: CreditCard,
      },
      { label: "nav.reports", to: ROUTES.reports, icon: ChartColumn },
      { label: "nav.auditLogs", to: ROUTES.auditLogs, icon: ScrollText },
      { label: "nav.support", to: ROUTES.support, icon: LifeBuoy },
    ],
  },
];

export function SuperAdminLayout() {
  const { t } = useTranslation();

  return (
    <SidebarLayout
      navGroups={SUPER_ADMIN_MENU}
      subtitle={t("shell.platformAdministration")}
    />
  );
}
