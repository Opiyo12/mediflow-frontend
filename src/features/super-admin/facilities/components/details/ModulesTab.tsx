import { Settings2 } from "lucide-react";
import { Alert, Button, Card, LoadingState } from "@/components/ui";
import {
  groupByCategory,
  ModuleCard,
  useAvailableModules,
  useModuleNames,
} from "@/features/modules";
import type { ModuleInfo } from "@/features/modules";
import { useTranslation } from "@/i18n";
import type { Facility } from "../../types";

interface ModulesTabProps {
  facility: Facility;
  /** Opens the Configuration tab, where modules can be changed. */
  onConfigure: () => void;
}

/** The modules available on MediFlow, showing which ones this facility uses. */
export function ModulesTab({ facility, onConfigure }: ModulesTabProps) {
  const { t } = useTranslation();
  const { categoryName } = useModuleNames();
  const { modules, isLoading, error } = useAvailableModules();

  if (isLoading) return <LoadingState label={t("modules.loading")} />;
  if (error) return <Alert variant="error">{error}</Alert>;

  // Core modules are always on; the rest only if the facility chose them.
  function isOn(module: ModuleInfo) {
    return module.isCore || facility.modules.includes(module.key);
  }
  const onCount = modules.filter(isOn).length;

  return (
    <Card
      title={t("facilities.tab.modules")}
      description={t("facilities.modulesTab.count", {
        on: onCount,
        total: modules.length,
      })}
      actions={
        facility.status !== "closed" && (
          <Button variant="secondary" onClick={onConfigure}>
            <Settings2 className="size-4" aria-hidden="true" />
            {t("facilities.modulesTab.change")}
          </Button>
        )
      }
    >
      <div className="space-y-6">
        {groupByCategory(modules).map((group) => (
          <section key={group.category}>
            <h3 className="mb-2 text-xs font-semibold tracking-wider text-fg-subtle uppercase">
              {categoryName(group.category)}
            </h3>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {group.modules.map((module) => (
                <ModuleCard
                  key={module.key}
                  module={module}
                  isOn={isOn(module)}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </Card>
  );
}
