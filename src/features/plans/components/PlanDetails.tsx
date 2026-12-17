import { Check } from "lucide-react";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";
import type { Plan } from "../types";

/** What the plan includes, as a list of ticks: staff, modules, support. */
export function PlanFeatures({
  plan,
  size = "sm",
}: {
  plan: Plan;
  /** "xs" for small cards, "sm" for normal ones. */
  size?: "xs" | "sm";
}) {
  const { t } = useTranslation();

  const features = [
    plan.key === "trial" &&
      t("plan.feature.trialDays", { count: plan.trialDays }),
    plan.includesAllModules
      ? t("plan.feature.allModules")
      : t("plan.feature.someModules", { count: plan.modules.length }),
    plan.staffLimit === null
      ? t("plan.feature.unlimitedStaff")
      : t("plan.feature.staff", { count: plan.staffLimit }),
    t(`plan.support.${plan.support}`),
  ].filter(Boolean);

  return (
    <ul className={cn("space-y-1.5", size === "xs" ? "text-xs" : "text-sm")}>
      {features.map((feature) => (
        <li
          key={String(feature)}
          className="flex items-center gap-2 text-fg-muted"
        >
          <Check
            className="size-3.5 shrink-0 text-success"
            aria-hidden="true"
          />
          {feature}
        </li>
      ))}
    </ul>
  );
}
