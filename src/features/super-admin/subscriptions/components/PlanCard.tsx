import { Pencil } from "lucide-react";
import { Button } from "@/components/ui";
import { useModuleNames } from "@/features/modules";
import { PlanBadge, PlanFeatures, usePlanPrice } from "@/features/plans";
import type { Plan } from "@/features/plans";
import { useTranslation } from "@/i18n";
import { formatTimeAgo } from "@/lib/format";

interface PlanCardProps {
  plan: Plan;
  /** How many facilities (not archived) are on this plan. */
  facilityCount: number;
  onEdit: () => void;
}

/** One plan in the Plans tab: price, what it includes and an "Edit plan" button. */
export function PlanCard({ plan, facilityCount, onEdit }: PlanCardProps) {
  const { t, language } = useTranslation();
  const { moduleName } = useModuleNames();
  const getPrice = usePlanPrice();

  return (
    <article className="flex flex-col rounded-xl border border-line bg-surface p-6 shadow-sm">
      <div className="flex items-center justify-between gap-3">
        <PlanBadge plan={plan.key} />
        <span className="text-xs text-fg-subtle">
          {t("plans.updated", {
            when: formatTimeAgo(plan.updatedAt, language),
          })}
        </span>
      </div>

      <p className="mt-4 text-2xl font-semibold text-fg">{getPrice(plan)}</p>
      <p className="mt-1 text-sm text-fg-muted">
        {t(`plan.${plan.key}.description`)}
      </p>

      <div className="mt-5">
        <PlanFeatures plan={plan} />
      </div>

      {/* The optional modules of a plan that doesn't include everything */}
      {!plan.includesAllModules && (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {plan.modules.map((key) => (
            <li
              key={key}
              className="rounded-md bg-muted px-2 py-0.5 text-xs text-fg-muted"
            >
              {moduleName(key)}
            </li>
          ))}
        </ul>
      )}

      {/* Pushes the footer to the bottom, so all cards line up */}
      <div className="min-h-6 flex-1" />

      <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
        <span className="text-sm text-fg-muted">
          {t("plans.facilities", { count: facilityCount })}
        </span>
        <Button variant="secondary" size="sm" onClick={onEdit}>
          <Pencil className="size-3.5" aria-hidden="true" />
          {t("plans.edit")}
        </Button>
      </div>
    </article>
  );
}
