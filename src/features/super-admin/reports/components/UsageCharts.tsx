import { Link } from "react-router";
import { BarList } from "@/components/charts";
import { Card, getButtonClasses } from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { AUDIT_CATEGORY_ICONS } from "@/features/audit";
import { getModule, useModuleNames } from "@/features/modules";
import { useTranslation } from "@/i18n";
import type { PlatformReport } from "../types";

/** How many modules the usage list shows. */
const TOP_MODULES = 10;

/** Which modules facilities use, and what happened on the platform lately. */
export function UsageCharts({ report }: { report: PlatformReport }) {
  const { t } = useTranslation();
  const { moduleName } = useModuleNames();
  const facilityCount =
    report.journey.registered - report.facilitiesByStatus.closed;

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-2">
      <Card
        title={t("reports.modules.title")}
        description={t("reports.modules.description")}
      >
        <BarList
          label={t("reports.modules.title")}
          max={facilityCount}
          formatValue={(value) =>
            t("reports.modules.value", { count: value, total: facilityCount })
          }
          items={report.moduleUsage.slice(0, TOP_MODULES).map((item) => {
            const module = getModule(item.module);
            return {
              key: item.module,
              label: moduleName(item.module),
              icon: module.icon,
              value: item.facilities,
            };
          })}
        />
      </Card>

      <Card
        title={t("reports.activity.title")}
        description={t("reports.activity.description")}
        actions={
          <Link
            to={ROUTES.auditLogs}
            className={getButtonClasses("secondary", false, "sm")}
          >
            {t("reports.activity.open")}
          </Link>
        }
      >
        {report.activity.length === 0 ? (
          <p className="text-sm text-fg-muted">{t("reports.activity.none")}</p>
        ) : (
          <BarList
            label={t("reports.activity.title")}
            items={report.activity.map((item) => ({
              key: item.category,
              label: t(`auditCategory.${item.category}`),
              icon: AUDIT_CATEGORY_ICONS[item.category],
              value: item.events,
            }))}
          />
        )}
      </Card>
    </div>
  );
}
