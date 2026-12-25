import { generatePath, Navigate, useParams } from "react-router";
import { Construction, ShieldX } from "lucide-react";
import { ButtonLink, Card, EmptyState, PageHeader } from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { useWorkspace } from "@/features/facility/workspace";
import { MODULE_CATALOG, useModuleNames } from "@/features/modules";
import { useTranslation } from "@/i18n";
import { getModulePageUrl } from "../utils/moduleLinks";

/**
 * The page of one module, e.g. /modules/pharmacy.
 * Each module gets its own pages as it is built; until then this page
 * says what it will do. It also refuses modules the person can't open.
 */
export function FacilityModulePage() {
  const { moduleKey } = useParams();
  const { t } = useTranslation();
  const { moduleName, moduleDescription } = useModuleNames();
  const { hasModule, can } = useWorkspace();

  const module = MODULE_CATALOG.find((item) => item.key === moduleKey);
  const backButton = (
    <ButtonLink to={ROUTES.facilityDashboard} variant="secondary">
      {t("workspace.backToDashboard")}
    </ButtonLink>
  );

  // Unknown module, not switched on here, or not allowed for this role.
  if (!module || !hasModule(module.key) || !can(`${module.key}.view`)) {
    return (
      <Card>
        <EmptyState
          icon={ShieldX}
          title={t("workspace.noAccessTitle")}
          description={t("workspace.moduleUnavailable")}
          action={backButton}
        />
      </Card>
    );
  }

  // A module whose own pages are built opens them (an old link or bookmark).
  const builtPage = getModulePageUrl(module.key);
  if (
    builtPage !== generatePath(ROUTES.facilityModule, { moduleKey: module.key })
  ) {
    return <Navigate to={builtPage} replace />;
  }

  const Icon = module.icon;
  return (
    <>
      <title>{`${moduleName(module.key)} | MediFlow`}</title>
      <PageHeader
        title={
          <span className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
              <Icon className="size-5" aria-hidden="true" />
            </span>
            {moduleName(module.key)}
          </span>
        }
        description={moduleDescription(module.key)}
      />
      <Card>
        <EmptyState
          icon={Construction}
          title={t("workspace.moduleBuildingTitle")}
          description={t("workspace.moduleBuildingDescription")}
          action={backButton}
        />
      </Card>
    </>
  );
}
