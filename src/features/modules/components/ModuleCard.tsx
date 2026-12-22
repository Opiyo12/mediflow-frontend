import type { ReactNode } from "react";
import { Link2 } from "lucide-react";
import { Switch } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";
import { useModuleNames } from "../hooks/useModuleNames";
import type { ModuleInfo } from "../types";
import { ModuleBadges } from "./ModuleBadges";

interface ModuleCardProps {
  module: ModuleInfo;
  isOn: boolean;
  /** Called when the switch is flipped. Leave out for a read-only card. */
  onToggle?: (isOn: boolean) => void;
  /** true = the switch can't be used right now (e.g. while saving, or an archived facility). */
  disabled?: boolean;
  /** Small text at the bottom, e.g. "Used by 3 facilities". */
  footer?: ReactNode;
  /** Why the switch can't be switched off, e.g. "Discharge needs it". Locks the switch. */
  lockedReason?: string;
}

/**
 * One module as a card: icon, name, badges, description and an on/off switch.
 * Core modules are always on, so their switch is locked.
 */
export function ModuleCard({
  module,
  isOn,
  onToggle,
  disabled = false,
  footer,
  lockedReason,
}: ModuleCardProps) {
  const { t } = useTranslation();
  const { moduleName, moduleNames, moduleDescription } = useModuleNames();
  const Icon = module.icon;
  const isLocked = module.isCore || Boolean(lockedReason);
  const lockMessage = module.isCore ? t("moduleCard.coreLocked") : lockedReason;
  const needs = module.requires ?? [];

  return (
    <article
      className={cn(
        "flex flex-col rounded-xl border bg-surface p-5 transition-colors duration-200",
        isOn ? "border-primary/40 shadow-sm" : "border-line",
      )}
    >
      <div className="flex items-start gap-4">
        <span
          className={cn(
            "flex size-11 shrink-0 items-center justify-center rounded-xl ring-1 transition-colors duration-200",
            isOn
              ? "bg-primary-soft text-primary ring-primary/20"
              : "bg-muted text-fg-subtle ring-line",
          )}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>

        <div className="min-w-0 flex-1">
          <h3
            className={cn(
              "text-base font-semibold",
              isOn ? "text-fg" : "text-fg-muted",
            )}
          >
            {moduleName(module.key)}
          </h3>
          <div className="mt-1.5">
            <ModuleBadges module={module} />
          </div>
          <p className="mt-2 text-sm text-fg-muted">
            {moduleDescription(module.key)}
          </p>
          {needs.length > 0 && (
            <p className="mt-2 flex items-center gap-1.5 text-xs text-fg-subtle">
              <Link2 className="size-3.5 shrink-0" aria-hidden="true" />
              {t("moduleCard.needs", { names: moduleNames(needs) })}
            </p>
          )}
        </div>

        {onToggle ? (
          <span title={isLocked ? lockMessage : undefined}>
            <Switch
              checked={isOn}
              onChange={onToggle}
              label={moduleName(module.key)}
              disabled={disabled || isLocked}
            />
          </span>
        ) : (
          // Read-only: just say whether it's on.
          <span
            className={cn(
              "text-xs font-medium",
              isOn ? "text-primary" : "text-fg-subtle",
            )}
          >
            {isOn ? t("moduleCard.on") : t("moduleCard.off")}
          </span>
        )}
      </div>

      {footer && (
        <div className="mt-4 border-t border-line pt-3 text-xs text-fg-muted">
          {footer}
        </div>
      )}
    </article>
  );
}
