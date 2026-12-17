import { Building2, CircleDollarSign, Inbox, UsersRound } from "lucide-react";
import { StatCard } from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { formatPrice } from "@/features/plans";
import { useTranslation } from "@/i18n";
import type { PlatformReport } from "../types";

/** The four headline numbers at the top of Analytics & Reports. */
export function ReportStats({ report }: { report: PlatformReport }) {
  const { t, language } = useTranslation();
  const { totals, journey } = report;

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label={t("reports.stats.facilities")}
        value={totals.activeFacilities}
        hint={t("reports.stats.facilitiesHint", { count: journey.registered })}
        icon={Building2}
        to={ROUTES.facilities}
      />
      <StatCard
        label={t("reports.stats.staff")}
        value={totals.staffAccounts}
        hint={t("reports.stats.staffHint")}
        icon={UsersRound}
        tone="neutral"
        to={ROUTES.globalUsers}
      />
      <StatCard
        label={t("reports.stats.revenue")}
        value={formatPrice(totals.monthlyRevenue, language)}
        hint={t("reports.stats.revenueHint", {
          amount: formatPrice(totals.yearRevenue, language),
        })}
        icon={CircleDollarSign}
        tone="success"
        to={ROUTES.subscriptions}
      />
      <StatCard
        label={t("reports.stats.tickets")}
        value={totals.openTickets}
        hint={t("reports.stats.ticketsHint")}
        icon={Inbox}
        tone="warning"
        to={ROUTES.support}
      />
    </div>
  );
}
