import { CircleAlert, FlaskConical, HandCoins, Wallet } from "lucide-react";
import { StatCard } from "@/components/ui";
import { formatPrice } from "@/features/plans";
import { useTranslation } from "@/i18n";

interface SubscriptionStatsProps {
  totals: {
    monthlyRevenue: number;
    payingCount: number;
    trialCount: number;
    trialsEndingSoon: number;
    overdueCount: number;
  };
}

/** The four headline numbers at the top of Subscriptions & Plans. */
export function SubscriptionStats({ totals }: SubscriptionStatsProps) {
  const { t, language } = useTranslation();

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label={t("subs.stats.revenue")}
        value={formatPrice(totals.monthlyRevenue, language)}
        hint={t("subs.stats.revenueHint")}
        icon={HandCoins}
        tone="success"
      />
      <StatCard
        label={t("subs.stats.paying")}
        value={totals.payingCount}
        hint={t("subs.stats.payingHint")}
        icon={Wallet}
      />
      <StatCard
        label={t("subs.stats.trials")}
        value={totals.trialCount}
        hint={t("subs.stats.trialsHint", { count: totals.trialsEndingSoon })}
        icon={FlaskConical}
        tone="neutral"
      />
      <StatCard
        label={t("subs.stats.overdue")}
        value={totals.overdueCount}
        hint={t("subs.stats.overdueHint")}
        icon={CircleAlert}
        tone="danger"
      />
    </div>
  );
}
