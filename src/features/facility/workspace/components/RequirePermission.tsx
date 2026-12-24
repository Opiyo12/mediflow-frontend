import type { ReactNode } from "react";
import { ShieldX } from "lucide-react";
import { ButtonLink, Card, EmptyState } from "@/components/ui";
import { ROUTES } from "@/config/routes";
import type { ModuleKey } from "@/features/modules";
import type { Permission } from "@/features/roles";
import { useTranslation } from "@/i18n";
import { useWorkspace } from "../hooks/useWorkspace";

/**
 * Shows the page only if the person's role has the permission (and, when
 * `module` is given, the module is switched on for the facility).
 * Otherwise a friendly "no access" note. The server checks again on every request.
 *
 *   <RequirePermission permission="staff.view"><StaffPage /></RequirePermission>
 */
export function RequirePermission({
  permission,
  module,
  children,
}: {
  permission: Permission;
  module?: ModuleKey;
  children: ReactNode;
}) {
  const { can, hasModule } = useWorkspace();
  const { t } = useTranslation();

  if (can(permission) && (!module || hasModule(module))) {
    return children;
  }
  return (
    <Card>
      <EmptyState
        icon={ShieldX}
        title={t("workspace.noAccessTitle")}
        description={t("workspace.noAccessDescription")}
        action={
          <ButtonLink to={ROUTES.facilityDashboard} variant="secondary">
            {t("workspace.backToDashboard")}
          </ButtonLink>
        }
      />
    </Card>
  );
}
