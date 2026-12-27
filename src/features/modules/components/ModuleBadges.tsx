import { Lock } from "lucide-react";
import { Badge } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { isModuleBuilt } from "../builtModules";
import type { ModuleInfo } from "../types";

/**
 * "CORE" (always on) and "Generally available" / "Beta" labels for a module.
 * A module whose screens aren't built yet says "Planned": staff don't see it.
 */
export function ModuleBadges({ module }: { module: ModuleInfo }) {
  const { t } = useTranslation();

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {module.isCore && (
        // Dark pill with a lock: this module can't be switched off.
        <span className="inline-flex items-center gap-1 rounded-full bg-fg px-2 py-0.5 text-[0.7rem] font-semibold tracking-wide text-canvas uppercase">
          <Lock className="size-3" aria-hidden="true" />
          {t("moduleCard.core")}
        </span>
      )}
      {!isModuleBuilt(module.key) ? (
        <span title={t("moduleCard.plannedHint")}>
          <Badge tone="neutral">{t("moduleCard.planned")}</Badge>
        </span>
      ) : module.maturity === "beta" ? (
        <Badge tone="accent">{t("moduleCard.beta")}</Badge>
      ) : (
        <Badge tone="success">{t("moduleCard.ga")}</Badge>
      )}
    </div>
  );
}
