import type { ReactNode } from "react";
import { LogOut } from "lucide-react";
import { Alert, Button, LoadingState } from "@/components/ui";
import { useAuth } from "@/features/auth";
import type { ModuleKey } from "@/features/modules";
import type { Permission } from "@/features/roles";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { workspaceApi } from "../api/workspaceApi";
import { WorkspaceContext } from "../WorkspaceContext";

/**
 * Loads the signed-in person's workspace and shares it with every facility page.
 * Until it has loaded, a spinner is shown instead of the pages.
 */
export function WorkspaceProvider({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const { t } = useTranslation();
  const {
    data: workspace,
    error,
    reload,
  } = useApiData(workspaceApi.getWorkspace, [user?.id]);

  if (error) {
    return (
      <div className="mx-auto max-w-md space-y-4 p-6 pt-24">
        <Alert variant="error">{error}</Alert>
        <Button variant="secondary" onClick={logout}>
          <LogOut className="size-4" aria-hidden="true" />
          {t("account.signOut")}
        </Button>
      </div>
    );
  }

  if (!workspace) {
    return (
      <div className="pt-24">
        <LoadingState label={t("workspace.loading")} />
      </div>
    );
  }

  const can = (permission: Permission) =>
    workspace.role.hasFullAccess ||
    workspace.role.permissions.includes(permission);
  const hasModule = (key: ModuleKey) => workspace.modules.includes(key);

  return (
    <WorkspaceContext value={{ workspace, can, hasModule, reload }}>
      {children}
    </WorkspaceContext>
  );
}
