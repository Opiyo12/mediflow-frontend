import { useState } from "react";
import { Link } from "react-router";
import { ArrowRight } from "lucide-react";
import { Alert, Card, DetailList, LoadingState } from "@/components/ui";
import { ROUTES } from "@/config/routes";
import {
  BillingDetail,
  BillingStatusBadge,
  DEPLOYMENT_ICONS,
  formatPrice,
  isOverStaffLimit,
  PlanBadge,
  PlanFeatures,
  plansApi,
  SubscriptionActions,
  SubscriptionDialog,
  usePlanPrice,
  usePlans,
} from "@/features/plans";
import type { Payment, SubscriptionAction } from "@/features/plans";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";
import { formatDateIn } from "@/lib/format";
import type { Facility } from "../../types";

interface SubscriptionTabProps {
  facility: Facility;
  /** Called after a change, to reload the facility. */
  onChanged: () => void;
}

/** The facility's plan, billing, hosting and payment history. */
export function SubscriptionTab({ facility, onChanged }: SubscriptionTabProps) {
  const { t, language } = useTranslation();
  const getPrice = usePlanPrice();
  const { plans, getPlan, isLoading, error } = usePlans();
  const [openAction, setOpenAction] = useState<SubscriptionAction | null>(null);
  const [doneMessage, setDoneMessage] = useState("");

  const { subscription } = facility;
  const plan = getPlan(subscription.plan);
  const isArchived = facility.status === "closed";
  const DeploymentIcon = DEPLOYMENT_ICONS[subscription.deployment];

  if (isLoading) {
    return <LoadingState label={t("subs.loading")} />;
  }
  if (error || !plan) {
    return <Alert variant="error">{error}</Alert>;
  }

  const staffPercent =
    plan.staffLimit === null
      ? 0
      : Math.min(100, (facility.staffCount / plan.staffLimit) * 100);
  const isOverLimit = isOverStaffLimit(facility.staffCount, plan);

  return (
    <div className="space-y-6">
      {doneMessage && <Alert variant="success">{doneMessage}</Alert>}
      {isArchived && <Alert variant="info">{t("sub.archived")}</Alert>}

      <div className="grid gap-6 lg:grid-cols-2">
        {/* The plan and what it includes */}
        <Card title={t("sub.plan")}>
          <div className="flex flex-wrap items-center gap-3">
            <PlanBadge plan={plan.key} />
            <span className="text-lg font-semibold text-fg">
              {getPrice(plan)}
            </span>
          </div>
          <p className="mt-1 text-sm text-fg-muted">
            {t(`plan.${plan.key}.description`)}
          </p>
          <div className="mt-4">
            <PlanFeatures plan={plan} />
          </div>

          {/* Staff accounts used, out of the plan's limit */}
          <div className="mt-6 border-t border-line pt-5">
            <div className="mb-1.5 flex justify-between text-sm">
              <span className="text-fg-muted">{t("sub.staffAccounts")}</span>
              <span
                className={cn(
                  "font-medium tabular-nums",
                  isOverLimit ? "text-danger" : "text-fg",
                )}
              >
                {plan.staffLimit === null
                  ? t("subs.staffNoLimit", { count: facility.staffCount })
                  : t("subs.staffOf", {
                      count: facility.staffCount,
                      limit: plan.staffLimit,
                    })}
              </span>
            </div>
            {plan.staffLimit !== null && (
              <div className="h-2 overflow-hidden rounded-full bg-muted">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-700",
                    isOverLimit ? "bg-danger" : "bg-primary",
                  )}
                  style={{ width: `${staffPercent}%` }}
                />
              </div>
            )}
          </div>

          <Link
            to={`${ROUTES.subscriptions}?tab=plans`}
            className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-hover"
          >
            {t("sub.plansLink")}
            <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </Card>

        {/* Billing: status, dates and actions */}
        <Card title={t("sub.billing")}>
          <div className="flex flex-wrap items-center gap-3">
            <BillingStatusBadge subscription={subscription} />
            <BillingDetail subscription={subscription} />
          </div>

          <div className="mt-5">
            <DetailList
              items={[
                {
                  label: t("sub.since"),
                  value: formatDateIn(subscription.startedAt, language),
                },
                {
                  label:
                    plan.key === "trial"
                      ? t("sub.trialEndsOn")
                      : t("sub.paidUntilOn"),
                  value: formatDateIn(subscription.endsAt, language),
                },
                {
                  label: t("sub.price"),
                  value: getPrice(plan),
                },
              ]}
            />
          </div>

          {!isArchived && (
            <div className="mt-6 border-t border-line pt-5">
              <SubscriptionActions
                subscription={subscription}
                onAction={(action) => {
                  setDoneMessage("");
                  setOpenAction(action);
                }}
              />
            </div>
          )}
        </Card>
      </div>

      {/* Where MediFlow runs */}
      <Card title={t("sub.hosting")}>
        <div className="flex items-start gap-3">
          <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary">
            <DeploymentIcon className="size-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-medium text-fg">
              {t(`deployment.${subscription.deployment}`)}
            </p>
            <p className="text-sm text-fg-muted">
              {t(`deployment.${subscription.deployment}.description`)}
            </p>
            {subscription.deployment === "self_hosted" && (
              <p className="mt-2 text-sm">
                <span className="text-fg-muted">{t("sub.serverUrl")}: </span>
                <code className="font-mono text-xs break-all text-fg">
                  {subscription.serverUrl}
                </code>
              </p>
            )}
          </div>
        </div>
      </Card>

      <PaymentHistory facility={facility} />

      {openAction && (
        <SubscriptionDialog
          action={openAction}
          facility={facility}
          plans={plans}
          onClose={() => setOpenAction(null)}
          onDone={(message) => {
            setOpenAction(null);
            setDoneMessage(message);
            onChanged();
          }}
        />
      )}
    </div>
  );
}

/** The payments recorded for this facility, newest first. */
function PaymentHistory({ facility }: { facility: Facility }) {
  const { t, language } = useTranslation();
  // Reloads whenever the "paid until" date changes (after a new payment).
  const { data: payments, error } = useApiData(
    () => plansApi.listPayments(facility.id),
    [facility.id, facility.subscription.endsAt],
  );

  const columns = [
    t("sub.col.date"),
    t("sub.col.period"),
    t("sub.col.amount"),
    t("sub.col.paidUntil"),
    t("sub.col.recordedBy"),
  ];

  function describePeriod(payment: Payment) {
    return payment.months === 1
      ? t("sub.payment.oneMonth")
      : t("sub.payment.manyMonths", { count: payment.months });
  }

  return (
    <Card title={t("sub.payments")} padded={false}>
      {error && (
        <div className="p-5">
          <Alert variant="error">{error}</Alert>
        </div>
      )}
      {!payments && !error && <LoadingState label={t("subs.loading")} />}
      {payments?.length === 0 && (
        <p className="p-5 text-sm text-fg-muted">{t("sub.noPayments")}</p>
      )}
      {payments && payments.length > 0 && (
        <div className="relative overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-muted/60 text-xs font-medium tracking-wide text-fg-muted uppercase">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column}
                    scope="col"
                    className="px-5 py-3 whitespace-nowrap"
                  >
                    {column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {payments.map((payment) => (
                <tr key={payment.id}>
                  <td className="px-5 py-3 whitespace-nowrap text-fg">
                    {formatDateIn(payment.recordedAt, language)}
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap text-fg-muted">
                    {describePeriod(payment)} · {t(`plan.${payment.plan}.name`)}
                  </td>
                  <td className="px-5 py-3 font-medium whitespace-nowrap text-fg tabular-nums">
                    {formatPrice(payment.amount, language)}
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap text-fg-muted">
                    {formatDateIn(payment.paidUntil, language)}
                  </td>
                  <td className="px-5 py-3 whitespace-nowrap text-fg-muted">
                    {payment.recordedBy}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
}
