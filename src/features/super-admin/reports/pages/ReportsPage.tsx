import { useState } from "react";
import { Download } from "lucide-react";
import {
  Alert,
  Button,
  LoadingState,
  PageHeader,
  Select,
} from "@/components/ui";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { downloadCsv } from "@/lib/csv";
import { formatDateTimeIn } from "@/lib/format";
import { reportsApi } from "../api/reportsApi";
import { FacilityJourneyCard } from "../components/FacilityJourneyCard";
import { MonthlyCharts } from "../components/MonthlyCharts";
import { ReportStats } from "../components/ReportStats";
import { UsageCharts } from "../components/UsageCharts";

/** How many months the charts can show. */
const RANGES = [6, 12];

/**
 * Super admin: Analytics & Reports.
 * The whole platform at a glance, read from top to bottom:
 *   1. headline numbers
 *   2. the facility journey (registered -> activated -> paying -> active)
 *   3. month by month: growth and money received
 *   4. which modules are used, and what happened lately
 */
export function ReportsPage() {
  const { t, language } = useTranslation();
  const {
    data: report,
    isLoading,
    error,
  } = useApiData(reportsApi.getPlatformReport);
  const [monthCount, setMonthCount] = useState(6);

  if (isLoading && !report) {
    return <LoadingState label={t("reports.loading")} />;
  }
  if (error || !report) {
    return <Alert variant="error">{error}</Alert>;
  }

  const months = report.months.slice(-monthCount);

  function exportCsv() {
    downloadCsv(
      "mediflow-report.csv",
      [
        "Month",
        "New facilities",
        "Facilities so far",
        "Revenue (USD)",
        "New tickets",
      ],
      months.map((item) => [
        item.month,
        item.newFacilities,
        item.totalFacilities,
        item.revenue,
        item.newTickets,
      ]),
    );
  }

  return (
    <>
      <title>{`${t("reports.title")} | MediFlow`}</title>
      <PageHeader
        title={t("reports.title")}
        description={t("reports.description", {
          time: formatDateTimeIn(report.generatedAt, language),
        })}
        actions={
          <>
            <Select
              id="report-range"
              label={t("reports.range")}
              hideLabel
              value={String(monthCount)}
              onChange={(event) => setMonthCount(Number(event.target.value))}
              options={RANGES.map((count) => ({
                value: String(count),
                label: t("reports.lastMonths", { count }),
              }))}
              className="w-44"
            />
            <Button variant="secondary" onClick={exportCsv}>
              <Download className="size-4" aria-hidden="true" />
              {t("reports.export")}
            </Button>
          </>
        }
      />

      <div className="space-y-6">
        <ReportStats report={report} />
        <FacilityJourneyCard report={report} />
        <MonthlyCharts months={months} />
        <UsageCharts report={report} />
      </div>
    </>
  );
}
