import { useState } from "react";
import { useSearchParams } from "react-router";
import { Download } from "lucide-react";
import { Alert, Button, LoadingState, PageHeader } from "@/components/ui";
import { auditApi } from "@/features/audit";
import { facilitiesApi } from "@/features/super-admin/facilities";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { downloadCsv } from "@/lib/csv";
import { AuditLogList } from "../components/AuditLogList";
import { AuditStats } from "../components/AuditStats";
import {
  EMPTY_AUDIT_FILTERS,
  getAuditTotals,
  matchesAuditFilters,
  toCsvRows,
} from "../utils/auditFilters";
import type { AuditFilters } from "../utils/auditFilters";

/**
 * Super admin: Audit Logs.
 * A read-only record of everything important that happened on the platform:
 * who did it, when, and to which facility. Other pages can open it already
 * filtered on one facility with ?facility=<id>.
 */
export function AuditLogsPage() {
  const { t } = useTranslation();
  const { data: events, isLoading, error } = useApiData(auditApi.listEvents);
  const { data: facilities } = useApiData(facilitiesApi.listFacilities);

  const [searchParams] = useSearchParams();
  const [filters, setFilters] = useState<AuditFilters>({
    ...EMPTY_AUDIT_FILTERS,
    facility: searchParams.get("facility") ?? "",
  });

  if (isLoading && !events) {
    return <LoadingState label={t("audit.loading")} />;
  }
  if (error || !events) {
    return <Alert variant="error">{error}</Alert>;
  }

  const existingFacilityIds = new Set(
    (facilities ?? []).map((facility) => facility.id),
  );

  // The export contains exactly what the filters show.
  const filtered = events.filter((event) =>
    matchesAuditFilters(event, filters),
  );

  function exportCsv() {
    const { header, rows } = toCsvRows(filtered);
    downloadCsv("audit-log.csv", header, rows);
  }

  return (
    <>
      <title>{`${t("audit.title")} | MediFlow`}</title>
      <PageHeader
        title={t("audit.title")}
        description={t("audit.description")}
        actions={
          <Button variant="secondary" onClick={exportCsv}>
            <Download className="size-4" aria-hidden="true" />
            {t("audit.export")}
          </Button>
        }
      />

      <div className="space-y-6">
        <AuditStats totals={getAuditTotals(events)} />
        <AuditLogList
          events={events}
          filters={filters}
          onFiltersChange={setFilters}
          existingFacilityIds={existingFacilityIds}
        />
      </div>
    </>
  );
}
