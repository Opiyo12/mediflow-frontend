import { useEffect, useState } from "react";
import { FlaskConical, Plus } from "lucide-react";
import { Alert, Button, Card, LoadingState } from "@/components/ui";
import type { Patient } from "@/features/facility/patients";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { getErrorMessage, isConflictError } from "@/lib/errors";
import { formatDateTimeIn } from "@/lib/format";
import { laboratoryApi } from "../api/laboratoryApi";
import { useLabText } from "../hooks/useLabText";
import { isPending } from "../labRules";
import type { LabOrderSummary } from "../types";
import { PaymentHoldChip } from "@/features/facility/billing/components/ChargeStatusBadge";
import { CancelOrderDialog } from "./CancelOrderDialog";
import { LabStatusBadge, PriorityBadge } from "./LabBadges";
import { OrderTestsDialog } from "./OrderTestsDialog";
import { ResultTable } from "./ResultTable";

/**
 * The laboratory part of a consultation: order tests, follow them, and read
 * the released results (BR-LAB-09). Results not yet verified are never shown
 * here. Tells the page how many results are still to come (BR-LAB-13).
 */
export function VisitLabOrders({
  visitId,
  patient,
  canOrder,
  canAct = canOrder,
  onPendingChange,
}: {
  visitId: string;
  patient: Patient;
  /** May order new tests (an open visit, a clinician). */
  canOrder: boolean;
  /** May cancel tests and mark results as seen; also after the visit is closed. */
  canAct?: boolean;
  onPendingChange?: (count: number) => void;
}) {
  const { t, language } = useTranslation();
  const { testName } = useLabText();
  const {
    data: orders,
    error,
    reload,
  } = useApiData(() => laboratoryApi.listVisitOrders(visitId), [visitId]);
  const [isOrdering, setIsOrdering] = useState(false);
  const [toCancel, setToCancel] = useState<LabOrderSummary | null>(null);
  const [actionError, setActionError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  const pending = (orders ?? []).filter(isPending);
  const pendingCount = pending.length;
  useEffect(() => {
    if (orders) onPendingChange?.(pendingCount);
  }, [orders, pendingCount, onPendingChange]);

  async function run(action: () => Promise<unknown>) {
    if (isBusy) return;
    setIsBusy(true);
    setActionError("");
    try {
      await action();
      reload();
    } catch (failure) {
      setActionError(
        isConflictError(failure)
          ? t("lab.error.changedMeanwhile")
          : getErrorMessage(failure),
      );
      reload();
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <Card
      title={t("lab.visit.title")}
      description={t("lab.visit.description")}
      actions={
        canOrder && (
          <Button
            size="sm"
            variant="secondary"
            onClick={() => setIsOrdering(true)}
          >
            <Plus className="size-4" aria-hidden="true" />
            {t("lab.order.button")}
          </Button>
        )
      }
    >
      {error && <Alert variant="error">{error}</Alert>}
      {!orders && !error && <LoadingState label={t("lab.loading")} />}
      {orders && orders.length === 0 && (
        <p className="flex items-center gap-2 text-sm text-fg-muted">
          <FlaskConical className="size-4" aria-hidden="true" />
          {t("lab.visit.none")}
        </p>
      )}
      {actionError && (
        <div className="mb-3">
          <Alert variant="error">{actionError}</Alert>
        </div>
      )}
      {orders && orders.length > 0 && (
        <ul className="divide-y divide-line">
          {orders.map((order) => (
            <li
              key={order.id}
              className="space-y-2 py-3"
              data-order={order.testCode}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium text-fg">
                  {testName(order.testCode)}
                </span>
                <PriorityBadge priority={order.priority} />
                <LabStatusBadge order={order} />
                {order.isPaymentHeld && <PaymentHoldChip />}
                <span className="text-xs text-fg-muted">
                  {formatDateTimeIn(order.orderedAt, language)} ·{" "}
                  {order.orderedBy}
                </span>
                <span className="ml-auto flex gap-2">
                  {canAct &&
                    (order.status === "ordered" ||
                      order.status === "collected") && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setActionError("");
                          setToCancel(order);
                        }}
                        disabled={isBusy}
                      >
                        {t("lab.cancel.button")}
                      </Button>
                    )}
                  {canAct &&
                    order.status === "released" &&
                    !order.acknowledgedAt && (
                      <Button
                        size="sm"
                        onClick={() =>
                          run(() =>
                            laboratoryApi.acknowledgeResults(
                              order.id,
                              order.updatedAt,
                            ),
                          )
                        }
                        disabled={isBusy}
                      >
                        {t("lab.acknowledge")}
                      </Button>
                    )}
                </span>
              </div>
              {order.status === "released" && (
                <>
                  {order.corrections.length > 0 && (
                    <Alert variant="warning">
                      {t("lab.correctedNotice", {
                        reason: order.corrections.at(-1)!.reason,
                      })}
                    </Alert>
                  )}
                  <ResultTable
                    testCode={order.testCode}
                    results={order.results}
                  />
                  <p className="text-xs text-fg-muted">
                    {t("lab.verifiedBy", {
                      name: order.verifiedBy,
                      time: formatDateTimeIn(order.verifiedAt!, language),
                    })}
                    {order.acknowledgedAt &&
                      ` · ${t("lab.seenBy", { name: order.acknowledgedBy })}`}
                  </p>
                </>
              )}
              {order.status === "cancelled" && (
                <p className="text-xs text-fg-muted">
                  {t("lab.cancelledBecause", { reason: order.cancelReason })}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}

      <OrderTestsDialog
        isOpen={isOrdering}
        visitId={visitId}
        patient={patient}
        pendingCodes={pending.map((order) => order.testCode)}
        onClose={() => setIsOrdering(false)}
        onOrdered={() => {
          setIsOrdering(false);
          reload();
        }}
      />
      <CancelOrderDialog
        order={toCancel}
        onClose={() => setToCancel(null)}
        onCancelled={() => {
          setToCancel(null);
          reload();
        }}
      />
    </Card>
  );
}
