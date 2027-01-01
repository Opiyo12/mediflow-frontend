import { useState } from "react";
import { Link } from "react-router";
import { CheckCircle2, ListOrdered, Tags } from "lucide-react";
import {
  Alert,
  Badge,
  ButtonLink,
  Card,
  FilterTabs,
  LoadingState,
  PageHeader,
} from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { getFormalName } from "@/features/facility/patients";
import { useWorkspace } from "@/features/facility/workspace";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { formatDateTimeIn, formatTimeAgo } from "@/lib/format";
import { billingApi } from "../api/billingApi";
import { ShiftPanel } from "../components/ShiftPanel";
import { useBillingText } from "../hooks/useBillingText";
import type { BillQueueItem } from "../types";
import { getBillUrl } from "../utils/billingLinks";

type CashierTab = "due" | "refunds" | "receipts";

/** Loads the queue, and the cashier's own shift when they take payments. */
async function loadCashier(canTake: boolean) {
  const [queue, shift] = await Promise.all([
    billingApi.getQueue(),
    canTake ? billingApi.getMyShift() : null,
  ]);
  return { queue, shift };
}

/**
 * The cashier's desk: their shift (BR-BIL-08), the patients waiting to pay
 * (oldest first), refunds to give back, and today's receipts.
 */
export function CashierPage() {
  const { t, language } = useTranslation();
  const { can } = useWorkspace();
  const { money } = useBillingText();
  const canTake = can("billing.create");
  const { data, error, reload } = useApiData(
    () => loadCashier(canTake),
    [canTake],
  );
  const [tab, setTab] = useState<CashierTab>("due");

  return (
    <>
      <title>{`${t("billing.title")} | MediFlow`}</title>
      <PageHeader
        title={t("billing.title")}
        description={t("billing.description")}
        actions={
          <div className="flex flex-wrap gap-2">
            <ButtonLink to={ROUTES.billingPrices} variant="secondary">
              <Tags className="size-4" aria-hidden="true" />
              {t("billing.prices.title")}
            </ButtonLink>
            {can("billing.approve") && (
              <ButtonLink to={ROUTES.billingShifts} variant="secondary">
                <ListOrdered className="size-4" aria-hidden="true" />
                {t("billing.shifts.title")}
              </ButtonLink>
            )}
          </div>
        }
      />

      <div className="space-y-6">
        {error && <Alert variant="error">{error}</Alert>}
        {!data && !error && <LoadingState label={t("billing.loading")} />}

        {data && (
          <>
            {canTake && <ShiftPanel shift={data.shift} onChanged={reload} />}

            <FilterTabs
              label={t("billing.queue.label")}
              value={tab}
              onChange={setTab}
              tabs={[
                {
                  value: "due",
                  label: t("billing.queue.due"),
                  count: data.queue.due.length,
                },
                {
                  value: "refunds",
                  label: t("billing.queue.refunds"),
                  count: data.queue.refunds.length,
                },
                {
                  value: "receipts",
                  label: t("billing.queue.receipts"),
                  count: data.queue.receiptsToday.length,
                },
              ]}
            />

            <Card padded={false}>
              {tab === "receipts" ? (
                data.queue.receiptsToday.length === 0 ? (
                  <Empty />
                ) : (
                  <ul className="divide-y divide-line">
                    {data.queue.receiptsToday.map((payment) => (
                      <li key={payment.id}>
                        <Link
                          to={getBillUrl(payment.visitId)}
                          className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 hover:bg-muted/60"
                          data-receipt-row={payment.receiptNumber}
                        >
                          <span className="font-mono text-sm font-medium text-fg">
                            {payment.receiptNumber}
                          </span>
                          <span className="text-sm text-fg-muted">
                            {payment.visitNumber} ·{" "}
                            {t(`billing.method.${payment.method}`)} ·{" "}
                            {payment.receivedBy}
                          </span>
                          <span className="ml-auto text-sm text-fg-muted">
                            {formatDateTimeIn(payment.receivedAt, language)}
                          </span>
                          <span className="font-medium text-fg tabular-nums">
                            {money(payment.amount)}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                )
              ) : (
                <QueueList
                  items={tab === "due" ? data.queue.due : data.queue.refunds}
                  showRefund={tab === "refunds"}
                />
              )}
            </Card>
          </>
        )}
      </div>
    </>
  );
}

/** Visits waiting at the cashier, oldest first. */
function QueueList({
  items,
  showRefund,
}: {
  items: BillQueueItem[];
  showRefund: boolean;
}) {
  const { t, language } = useTranslation();
  const { money } = useBillingText();
  if (items.length === 0) return <Empty />;
  return (
    <ul className="divide-y divide-line">
      {items.map((item) => (
        <li key={item.visitId}>
          <Link
            to={getBillUrl(item.visitId)}
            className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 hover:bg-muted/60"
            data-bill-row={item.visitNumber}
          >
            <div className="min-w-0 flex-1">
              <p className="font-medium text-fg">
                {getFormalName(item.patient)}
              </p>
              <p className="text-sm text-fg-muted">
                {item.patient.mrn} · {item.visitNumber} ·{" "}
                {formatTimeAgo(item.oldestAt, language)}
              </p>
            </div>
            <Badge tone={item.visitType === "emergency" ? "danger" : "info"}>
              {item.visitType === "emergency"
                ? t("lab.request.emergency")
                : t("lab.request.outpatient")}
            </Badge>
            {!item.isVisitOpen && (
              <Badge tone="warning">{t("billing.queue.leftUnpaid")}</Badge>
            )}
            <span className="font-semibold text-fg tabular-nums">
              {money(showRefund ? item.refundDue : item.due)}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Empty() {
  const { t } = useTranslation();
  return (
    <p className="flex items-center gap-2 px-5 py-4 text-sm text-fg-muted">
      <CheckCircle2 className="size-4" aria-hidden="true" />
      {t("billing.queue.empty")}
    </p>
  );
}
