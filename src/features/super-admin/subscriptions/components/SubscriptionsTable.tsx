import { Link } from "react-router";
import {
  BillingDetail,
  BillingStatusBadge,
  DEPLOYMENT_ICONS,
  isOverStaffLimit,
  PlanBadge,
  SubscriptionActions,
  usePlanPrice,
} from "@/features/plans";
import type { Plan, PlanKey, SubscriptionAction } from "@/features/plans";
import {
  FacilityStatusBadge,
  getFacilityUrl,
} from "@/features/super-admin/facilities";
import type { Facility } from "@/features/super-admin/facilities";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";

interface SubscriptionsTableProps {
  facilities: Facility[];
  getPlan: (key: PlanKey) => Plan | undefined;
  onAction: (action: SubscriptionAction, facility: Facility) => void;
}

/** One row per facility: its plan, billing, staff, hosting and actions. */
export function SubscriptionsTable({
  facilities,
  getPlan,
  onAction,
}: SubscriptionsTableProps) {
  const { t } = useTranslation();
  const getPrice = usePlanPrice();
  const columns = [
    t("subs.col.facility"),
    t("subs.col.plan"),
    t("subs.col.billing"),
    t("subs.col.staff"),
    t("subs.col.hosting"),
    t("subs.col.actions"),
  ];

  return (
    <div className="relative overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="bg-muted/60 text-xs font-medium tracking-wide text-fg-muted uppercase">
          <tr>
            {columns.map((column) => (
              <th
                key={column}
                scope="col"
                className="px-5 py-3 whitespace-nowrap"
              >
                {column}
              </th>
            ))}
          </tr>
        </thead>

        <tbody className="divide-y divide-line">
          {facilities.map((facility) => {
            const { subscription } = facility;
            const plan = getPlan(subscription.plan);
            const DeploymentIcon = DEPLOYMENT_ICONS[subscription.deployment];
            const isOverLimit =
              plan !== undefined && isOverStaffLimit(facility.staffCount, plan);

            return (
              <tr key={facility.id} className="transition hover:bg-muted/50">
                <td className="min-w-56 px-5 py-4">
                  <Link
                    to={getFacilityUrl(facility.id, "subscription")}
                    className="font-medium text-fg hover:text-primary"
                  >
                    {facility.name}
                  </Link>
                  <div className="mt-1">
                    <FacilityStatusBadge status={facility.status} />
                  </div>
                </td>

                <td className="px-5 py-4 whitespace-nowrap">
                  <PlanBadge plan={subscription.plan} />
                  {plan && (
                    <p className="mt-1 text-xs text-fg-muted">
                      {getPrice(plan)}
                    </p>
                  )}
                </td>

                <td className="px-5 py-4 whitespace-nowrap">
                  <BillingStatusBadge subscription={subscription} />
                  <p className="mt-1">
                    <BillingDetail subscription={subscription} />
                  </p>
                </td>

                <td
                  className={cn(
                    "px-5 py-4 whitespace-nowrap tabular-nums",
                    isOverLimit ? "font-medium text-danger" : "text-fg-muted",
                  )}
                >
                  {!plan || plan.staffLimit === null
                    ? t("subs.staffNoLimit", { count: facility.staffCount })
                    : t("subs.staffOf", {
                        count: facility.staffCount,
                        limit: plan.staffLimit,
                      })}
                </td>

                <td className="px-5 py-4 whitespace-nowrap text-fg-muted">
                  <span className="inline-flex items-center gap-1.5">
                    <DeploymentIcon className="size-4" aria-hidden="true" />
                    {t(`deployment.${subscription.deployment}`)}
                  </span>
                </td>

                <td className="min-w-76 px-5 py-4">
                  <SubscriptionActions
                    size="sm"
                    subscription={subscription}
                    onAction={(action) => onAction(action, facility)}
                  />
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
