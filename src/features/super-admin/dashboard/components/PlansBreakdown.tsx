import { Card } from "@/components/ui";
import { PLAN_KEYS } from "@/features/plans";
import type { PlanKey } from "@/features/plans";
import type { Facility } from "@/features/super-admin/facilities";
import { useTranslation } from "@/i18n";

const BAR_COLORS: Record<PlanKey, string> = {
  trial: "bg-info",
  basic: "bg-primary",
  premium: "bg-accent",
};

/** How many facilities (not archived) are on each plan, as simple bars. */
export function PlansBreakdown({ facilities }: { facilities: Facility[] }) {
  const { t } = useTranslation();
  const inUse = facilities.filter((facility) => facility.status !== "closed");

  return (
    <Card
      title={t("dashboard.plans.title")}
      description={t("dashboard.plans.description")}
    >
      <ul className="space-y-4">
        {PLAN_KEYS.map((plan) => {
          const count = inUse.filter(
            (facility) => facility.subscription.plan === plan,
          ).length;
          const percent = inUse.length > 0 ? (count / inUse.length) * 100 : 0;

          return (
            <li key={plan}>
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="font-medium text-fg">
                  {t(`plan.${plan}.name`)}
                </span>
                <span className="text-fg-muted tabular-nums">{count}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className={`h-full rounded-full ${BAR_COLORS[plan]} transition-all duration-700`}
                  style={{ width: `${percent}%` }}
                />
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}
