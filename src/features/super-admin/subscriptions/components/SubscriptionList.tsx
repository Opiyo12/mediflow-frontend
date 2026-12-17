import { useState } from "react";
import { SearchX, Search } from "lucide-react";
import {
  Card,
  EmptyState,
  FilterTabs,
  Select,
  TextField,
} from "@/components/ui";
import { PLAN_KEYS } from "@/features/plans";
import type { Plan, PlanKey, SubscriptionAction } from "@/features/plans";
import type { Facility } from "@/features/super-admin/facilities";
import { useTranslation } from "@/i18n";
import { matchesFilters } from "../utils/subscriptionList";
import type {
  SubscriptionFilter,
  SubscriptionFilters,
} from "../utils/subscriptionList";
import { SubscriptionsTable } from "./SubscriptionsTable";

interface SubscriptionListProps {
  facilities: Facility[];
  getPlan: (key: PlanKey) => Plan | undefined;
  onAction: (action: SubscriptionAction, facility: Facility) => void;
}

/** Every facility's subscription, with tabs, a plan filter and search above it. */
export function SubscriptionList({
  facilities,
  getPlan,
  onAction,
}: SubscriptionListProps) {
  const { t } = useTranslation();
  const [filters, setFilters] = useState<SubscriptionFilters>({
    status: "all",
    plan: "",
    search: "",
  });

  const visible = facilities.filter((facility) =>
    matchesFilters(facility, filters, getPlan),
  );

  /** How many facilities each tab would show (ignoring plan and search). */
  function count(status: SubscriptionFilter) {
    return facilities.filter((facility) =>
      matchesFilters(facility, { status, plan: "", search: "" }, getPlan),
    ).length;
  }

  return (
    <Card padded={false}>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line p-4">
        <FilterTabs
          label={t("subs.filterLabel")}
          value={filters.status}
          onChange={(status) => setFilters({ ...filters, status })}
          tabs={[
            { value: "all", label: t("subs.filter.all"), count: count("all") },
            {
              value: "trial",
              label: t("subs.filter.trial"),
              count: count("trial"),
            },
            {
              value: "paid",
              label: t("subs.filter.paid"),
              count: count("paid"),
            },
            {
              value: "attention",
              label: t("subs.filter.attention"),
              count: count("attention"),
            },
          ]}
        />

        <div className="flex w-full flex-wrap gap-3 sm:w-auto">
          <Select
            id="subscription-plan"
            label={t("subs.planFilter")}
            hideLabel
            value={filters.plan}
            onChange={(event) =>
              setFilters({
                ...filters,
                plan: event.target.value as PlanKey | "",
              })
            }
            options={[
              { value: "", label: t("subs.allPlans") },
              ...PLAN_KEYS.map((key) => ({
                value: key,
                label: t(`plan.${key}.name`),
              })),
            ]}
            className="w-full sm:w-44"
          />
          <TextField
            id="subscription-search"
            label={t("subs.search")}
            hideLabel
            type="search"
            placeholder={t("subs.search")}
            icon={Search}
            value={filters.search}
            onChange={(event) =>
              setFilters({ ...filters, search: event.target.value })
            }
            className="w-full sm:w-64"
          />
        </div>
      </div>

      {visible.length === 0 ? (
        <EmptyState
          icon={SearchX}
          title={t("subs.empty.title")}
          description={t("subs.empty.description")}
        />
      ) : (
        <SubscriptionsTable
          facilities={visible}
          getPlan={getPlan}
          onAction={onAction}
        />
      )}

      <p className="border-t border-line px-5 py-3 text-xs text-fg-subtle">
        {t("subs.archivedNote")}
      </p>
    </Card>
  );
}
