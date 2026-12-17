import { useState } from "react";
import { Search, SearchX } from "lucide-react";
import {
  Button,
  Card,
  Checkbox,
  EmptyState,
  FilterTabs,
  Select,
  TextField,
} from "@/components/ui";
import { AUDIT_CATEGORIES } from "@/features/audit";
import type { AuditEvent } from "@/features/audit";
import { useTranslation } from "@/i18n";
import { getFilterOptions, matchesAuditFilters } from "../utils/auditFilters";
import type { AuditFilters, AuditPeriod } from "../utils/auditFilters";
import { AuditTable } from "./AuditTable";

/** How many rows to show at first, and how many more "Show more" adds. */
const PAGE_SIZE = 25;

interface AuditLogListProps {
  events: AuditEvent[];
  filters: AuditFilters;
  onFiltersChange: (filters: AuditFilters) => void;
  existingFacilityIds: Set<string>;
}

/** The filters above the log, the log itself and "Show more" below it. */
export function AuditLogList({
  events,
  filters,
  onFiltersChange,
  existingFacilityIds,
}: AuditLogListProps) {
  const { t } = useTranslation();
  const [shownCount, setShownCount] = useState(PAGE_SIZE);

  const options = getFilterOptions(events);
  const visible = events.filter((event) => matchesAuditFilters(event, filters));
  const shown = visible.slice(0, shownCount);

  /** Change one filter and go back to the first page of results. */
  function update(changes: Partial<AuditFilters>) {
    setShownCount(PAGE_SIZE);
    onFiltersChange({ ...filters, ...changes });
  }

  /** How many events a category tab would show (with the other filters kept). */
  function count(category: AuditFilters["category"]) {
    return events.filter((event) =>
      matchesAuditFilters(event, { ...filters, category }),
    ).length;
  }

  const periods: AuditPeriod[] = ["all", "day", "week", "month"];

  return (
    <Card padded={false}>
      <div className="space-y-4 border-b border-line p-4">
        <FilterTabs
          label={t("audit.filterLabel")}
          value={filters.category}
          onChange={(category) => update({ category })}
          tabs={[
            { value: "all", label: t("audit.filter.all"), count: count("all") },
            ...AUDIT_CATEGORIES.map((category) => ({
              value: category,
              label: t(`auditCategory.${category}`),
              count: count(category),
            })),
          ]}
        />

        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Select
            id="audit-facility"
            label={t("audit.facility")}
            hideLabel
            value={filters.facility}
            onChange={(event) => update({ facility: event.target.value })}
            options={[
              { value: "", label: t("audit.allFacilities") },
              { value: "platform", label: t("audit.platformOnly") },
              ...options.facilities,
            ]}
          />
          <Select
            id="audit-person"
            label={t("audit.person")}
            hideLabel
            value={filters.actor}
            onChange={(event) => update({ actor: event.target.value })}
            options={[
              { value: "", label: t("audit.everyone") },
              ...options.people,
            ]}
          />
          <Select
            id="audit-period"
            label={t("audit.period")}
            hideLabel
            value={filters.period}
            onChange={(event) =>
              update({ period: event.target.value as AuditPeriod })
            }
            options={periods.map((period) => ({
              value: period,
              label: t(`audit.period.${period}`),
            }))}
          />
          <TextField
            id="audit-search"
            label={t("audit.search")}
            hideLabel
            type="search"
            placeholder={t("audit.search")}
            icon={Search}
            value={filters.search}
            onChange={(event) => update({ search: event.target.value })}
          />
        </div>

        <Checkbox
          id="audit-important"
          label={t("audit.importantOnly")}
          checked={filters.importantOnly}
          onChange={(event) => update({ importantOnly: event.target.checked })}
        />
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title={t("audit.empty.title")}
          description={t("audit.empty.description")}
        />
      ) : (
        <AuditTable events={shown} existingFacilityIds={existingFacilityIds} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-5 py-3">
        <p className="text-xs text-fg-subtle">
          {t("audit.showing", { shown: shown.length, total: visible.length })}
          {" · "}
          {t("audit.readOnly")}
        </p>
        {shown.length < visible.length && (
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setShownCount(shownCount + PAGE_SIZE)}
          >
            {t("audit.showMore")}
          </Button>
        )}
      </div>
    </Card>
  );
}
