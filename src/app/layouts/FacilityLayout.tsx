import { useAuth } from "@/features/auth";
import { useWorkspace, WorkspaceProvider } from "@/features/facility/workspace";
import { useTranslation } from "@/i18n";
import { buildFacilityMenu } from "./facilityMenu";
import { SidebarLayout } from "./sidebar-layout/SidebarLayout";

/*
  The facility side of MediFlow: the staff of one hospital or clinic.
  WorkspaceProvider first loads the facility and the person's role,
  then the menu is built from them (see facilityMenu.ts).
  To add a facility page: add its route in router.tsx, and its menu entry in facilityMenu.ts.
*/
export function FacilityLayout() {
  return (
    <WorkspaceProvider>
      <FacilityFrame />
    </WorkspaceProvider>
  );
}

/** The sidebar and top bar, with the menu this person may use. */
function FacilityFrame() {
  const { user } = useAuth();
  const { t } = useTranslation();
  const { workspace, can } = useWorkspace();

  return (
    <SidebarLayout
      navGroups={buildFacilityMenu(workspace.modules, can)}
      subtitle={user?.facility?.name ?? t("shell.facility")}
    />
  );
}
