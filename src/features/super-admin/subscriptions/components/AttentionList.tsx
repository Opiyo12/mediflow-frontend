import { Link } from "react-router";
import { CircleCheck } from "lucide-react";
import { Card } from "@/components/ui";
import { PlanBadge, SubscriptionActions } from "@/features/plans";
import type { Plan, PlanKey, SubscriptionAction } from "@/features/plans";
import { getFacilityUrl } from "@/features/super-admin/facilities";
import type { Facility } from "@/features/super-admin/facilities";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";
import { getAttentionReasons } from "../utils/subscriptionList";

interface AttentionListProps {
  facilities: Facility[];
  getPlan: (key: PlanKey) => Plan | undefined;
  onAction: (action: SubscriptionAction, facility: Facility) => void;
}

/** Subscriptions to look at soon: trials ending, payments due, too many staff. */
export function AttentionList({
  facilities,
  getPlan,
  onAction,
}: AttentionListProps) {
  const { t, language } = useTranslation();

  const rows = facilities
    .map((facility) => ({
      facility,
      reasons: getAttentionReasons(
        facility,
        getPlan(facility.subscription.plan),
        language,
      ),
    }))
    .filter((row) => row.reasons.length > 0)
    // Most urgent first: the earliest end date.
    .sort((a, b) =>
      a.facility.subscription.endsAt.localeCompare(
        b.facility.subscription.endsAt,
      ),
    );

  return (
    <Card
      title={t("subs.attention.title")}
      description={t("subs.attention.description")}
      padded={false}
    >
      {rows.length === 0 ? (
        <p className="flex items-center gap-2 p-5 text-sm text-fg-muted">
          <CircleCheck className="size-4 text-success" aria-hidden="true" />
          {t("subs.attention.none")}
        </p>
      ) : (
        <ul className="divide-y divide-line">
          {rows.map(({ facility, reasons }) => (
            <li
              key={facility.id}
              className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"
            >
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    to={getFacilityUrl(facility.id)}
                    className="font-medium text-fg hover:text-primary"
                  >
                    {facility.name}
                  </Link>
                  <PlanBadge plan={facility.subscription.plan} />
                </div>
                <ul className="mt-1 space-y-0.5">
                  {reasons.map((reason) => (
                    <li
                      key={reason.key}
                      className={cn(
                        "flex items-center gap-2 text-sm",
                        reason.tone === "danger"
                          ? "text-danger"
                          : "text-warning",
                      )}
                    >
                      <span
                        className="size-1.5 shrink-0 rounded-full bg-current"
                        aria-hidden="true"
                      />
                      {t(reason.key, reason.values)}
                    </li>
                  ))}
                </ul>
              </div>
              <SubscriptionActions
                size="sm"
                subscription={facility.subscription}
                onAction={(action) => onAction(action, facility)}
              />
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
