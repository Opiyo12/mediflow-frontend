import { Inbox, MessageCircleWarning, Siren, UserRoundX } from "lucide-react";
import { StatCard } from "@/components/ui";
import { useTranslation } from "@/i18n";
import type { getTicketTotals } from "../utils/ticketList";

interface SupportStatsProps {
  totals: ReturnType<typeof getTicketTotals>;
}

/** The four headline numbers at the top of Support & Issues. */
export function SupportStats({ totals }: SupportStatsProps) {
  const { t } = useTranslation();

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label={t("support.stats.open")}
        value={totals.open}
        hint={t("support.stats.openHint")}
        icon={Inbox}
      />
      <StatCard
        label={t("support.stats.needsReply")}
        value={totals.needsReply}
        hint={t("support.stats.needsReplyHint")}
        icon={MessageCircleWarning}
        tone="warning"
      />
      <StatCard
        label={t("support.stats.urgent")}
        value={totals.urgent}
        hint={t("support.stats.urgentHint")}
        icon={Siren}
        tone="danger"
      />
      <StatCard
        label={t("support.stats.unassigned")}
        value={totals.unassigned}
        hint={t("support.stats.unassignedHint")}
        icon={UserRoundX}
        tone="neutral"
      />
    </div>
  );
}
