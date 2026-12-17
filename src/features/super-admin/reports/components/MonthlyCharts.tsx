import { ColumnChart } from "@/components/charts";
import { Card } from "@/components/ui";
import { formatPrice } from "@/features/plans";
import { useTranslation } from "@/i18n";
import { formatMonthIn } from "@/lib/format";
import type { MonthFigures } from "../types";

/** Month by month: new facilities, and money received. */
export function MonthlyCharts({ months }: { months: MonthFigures[] }) {
  const { t, language } = useTranslation();

  /** The parts every month column shares: its key and names. */
  const monthNames = (month: string) => ({
    key: month,
    label: formatMonthIn(month, language).split(" ")[0],
    fullLabel: formatMonthIn(month, language, true),
  });

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 xl:grid-cols-2">
      <Card
        title={t("reports.growth.title")}
        description={t("reports.growth.description")}
      >
        <ColumnChart
          label={t("reports.growth.title")}
          valueLabel={t("reports.growth.value")}
          items={months.map((item) => ({
            ...monthNames(item.month),
            value: item.newFacilities,
            detail: t("reports.growth.detail", { count: item.totalFacilities }),
          }))}
        />
      </Card>

      <Card
        title={t("reports.revenue.title")}
        description={t("reports.revenue.description")}
      >
        <ColumnChart
          label={t("reports.revenue.title")}
          valueLabel={t("reports.revenue.value")}
          formatValue={(value) => formatPrice(value, language)}
          items={months.map((item) => ({
            ...monthNames(item.month),
            value: item.revenue,
          }))}
        />
      </Card>
    </div>
  );
}
