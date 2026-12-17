import { Avatar, Card, DetailList } from "@/components/ui";
import { BillingStatusBadge, PlanBadge } from "@/features/plans";
import { useTranslation } from "@/i18n";
import { formatDate, pluralize } from "@/lib/format";
import { FACILITY_TYPE_LABELS } from "../../constants";
import type { Facility } from "../../types";
import { formatFullAddress } from "../../utils/formatAddress";

/** Registration information plus a short summary of the facility. */
export function OverviewTab({ facility }: { facility: Facility }) {
  const { t } = useTranslation();

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card title="Registration information" className="lg:col-span-2">
        <DetailList
          items={[
            { label: "Name", value: facility.name },
            { label: "Registration no.", value: facility.registrationNumber },
            { label: "Type", value: FACILITY_TYPE_LABELS[facility.type] },
            { label: "Registered on", value: formatDate(facility.createdAt) },
            { label: "Phone", value: facility.phone },
            { label: "Email", value: facility.email },
            { label: "Address", value: formatFullAddress(facility.address) },
          ]}
        />
      </Card>

      <Card title="At a glance">
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <Avatar name={facility.adminName} />
            <div className="min-w-0">
              <p className="text-sm font-medium text-fg">
                {facility.adminName}
              </p>
              <p className="truncate text-xs text-fg-muted">
                Facility administrator
              </p>
            </div>
          </div>

          <dl className="space-y-3 border-t border-line pt-4 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-fg-muted">Plan</dt>
              <dd className="flex items-center gap-2">
                <PlanBadge plan={facility.subscription.plan} />
                <BillingStatusBadge subscription={facility.subscription} />
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-fg-muted">Deployment</dt>
              <dd className="text-fg">
                {t(`deployment.${facility.subscription.deployment}`)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-fg-muted">Staff</dt>
              <dd className="text-fg">
                {pluralize(facility.staffCount, "account")}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-fg-muted">Modules</dt>
              <dd className="text-fg">
                {pluralize(facility.modules.length, "module")} enabled
              </dd>
            </div>
          </dl>
        </div>
      </Card>
    </div>
  );
}
