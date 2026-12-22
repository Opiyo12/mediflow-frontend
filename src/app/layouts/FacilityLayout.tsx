import { LayoutDashboard } from "lucide-react";
import { ROUTES } from "@/config/routes";
import { useAuth } from "@/features/auth";
import { useTranslation } from "@/i18n";
import { SidebarLayout } from "./sidebar-layout/SidebarLayout";
import type { NavGroup } from "./sidebar-layout/navigation";

/*
  The facility side of MediFlow: the staff of one hospital or clinic.
  To add a facility module (staff, patients, pharmacy, ...), add it to this menu
  and to the facility routes in router.tsx.
  Labels are translation keys: add new ones to src/i18n/translations/en/common.ts and fr/common.ts.
*/
const FACILITY_MENU: NavGroup[] = [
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

export function FacilityLayout() {
  const { user } = useAuth();
  const { t } = useTranslation();

  return (
    <SidebarLayout
      navGroups={FACILITY_MENU}
      subtitle={user?.facility?.name ?? t("shell.facility")}
    />
  );
}
