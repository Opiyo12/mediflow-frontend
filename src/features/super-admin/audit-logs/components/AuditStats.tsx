import { Activity, OctagonAlert, ShieldX, TriangleAlert } from "lucide-react";
import { StatCard } from "@/components/ui";
import { useTranslation } from "@/i18n";

interface AuditStatsProps {
  totals: {
    lastDay: number;
    warnings: number;
    failedSignIns: number;
    critical: number;
  };
}

/** The four headline numbers at the top of Audit Logs. */
export function AuditStats({ totals }: AuditStatsProps) {
  const { t } = useTranslation();

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label={t("audit.stats.day")}
        value={totals.lastDay}
        hint={t("audit.stats.dayHint")}
        icon={Activity}
      />
      <StatCard
        label={t("audit.stats.warnings")}
        value={totals.warnings}
        hint={t("audit.stats.warningsHint")}
        icon={TriangleAlert}
        tone="warning"
      />
      <StatCard
        label={t("audit.stats.failedSignIns")}
        value={totals.failedSignIns}
        hint={t("audit.stats.failedSignInsHint")}
        icon={ShieldX}
        tone="neutral"
      />
      <StatCard
        label={t("audit.stats.critical")}
        value={totals.critical}
        hint={t("audit.stats.criticalHint")}
        icon={OctagonAlert}
        tone="danger"
      />
    </div>
  );
}
