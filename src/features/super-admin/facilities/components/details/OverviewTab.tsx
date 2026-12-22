import { Avatar, Card, DetailList } from "@/components/ui";
import { BillingStatusBadge, PlanBadge } from "@/features/plans";
import { useTranslation } from "@/i18n";
import { formatDateIn } from "@/lib/format";
import type { Facility } from "../../types";
import { formatFullAddress } from "../../utils/formatAddress";

/** Registration information plus a short summary of the facility. */
export function OverviewTab({ facility }: { facility: Facility }) {
  const { t, plural, language } = useTranslation();

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card
        title={t("facilities.overview.registration")}
        className="lg:col-span-2"
      >
        <DetailList
          items={[
            { label: t("facilities.field.name"), value: facility.name },
            {
              label: t("facilities.field.registrationNo"),
              value: facility.registrationNumber,
            },
            {
              label: t("facilities.field.type"),
              value: t(`facilityType.${facility.type}`),
            },
            {
              label: t("facilities.field.registeredOn"),
              value: formatDateIn(facility.createdAt, language),
            },
            { label: t("facilities.field.phone"), value: facility.phone },
            { label: t("facilities.field.email"), value: facility.email },
            {
              label: t("facilities.field.address"),
              value: formatFullAddress(facility.address),
            },
          ]}
        />
      </Card>

      <Card title={t("facilities.overview.atAGlance")}>
        <div className="space-y-5">
          <div className="flex items-center gap-3">
            <Avatar name={facility.adminName} />
            <div className="min-w-0">
              <p className="text-sm font-medium text-fg">
                {facility.adminName}
              </p>
              <p className="truncate text-xs text-fg-muted">
                {t("facilities.overview.adminRole")}
              </p>
            </div>
          </div>

          <dl className="space-y-3 border-t border-line pt-4 text-sm">
            <div className="flex items-center justify-between">
              <dt className="text-fg-muted">{t("facilities.field.plan")}</dt>
              <dd className="flex items-center gap-2">
                <PlanBadge plan={facility.subscription.plan} />
                <BillingStatusBadge subscription={facility.subscription} />
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-fg-muted">
                {t("facilities.field.deployment")}
              </dt>
              <dd className="text-fg">
                {t(`deployment.${facility.subscription.deployment}`)}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-fg-muted">{t("facilities.field.staff")}</dt>
              <dd className="text-fg">
                {t(
                  `facilities.overview.accounts.${plural(facility.staffCount)}`,
                  {
                    count: facility.staffCount,
                  },
                )}
              </dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-fg-muted">{t("facilities.field.modules")}</dt>
              <dd className="text-fg">
                {t(
                  `facilities.overview.modulesOn.${plural(facility.modules.length)}`,
                  { count: facility.modules.length },
                )}
              </dd>
            </div>
          </dl>
        </div>
      </Card>
    </div>
  );
}
