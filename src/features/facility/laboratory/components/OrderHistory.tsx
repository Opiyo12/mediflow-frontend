import { Card } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { formatDateTimeIn } from "@/lib/format";
import type { LabOrder } from "../types";
import { ResultTable } from "./ResultTable";

/**
 * What happened to the order, oldest first: rejected specimens (BR-LAB-05),
 * the critical-result call (BR-LAB-08), corrections with the values they
 * replaced (BR-LAB-10) and a cancellation (BR-LAB-11). Nothing is hidden.
 */
export function OrderHistory({ order }: { order: LabOrder }) {
  const { t, language } = useTranslation();
  const when = (iso: string) => formatDateTimeIn(iso, language);
  const call = order.criticalCall;
  const isEmpty =
    order.rejections.length === 0 &&
    order.corrections.length === 0 &&
    !call &&
    !order.cancelledAt;
  if (isEmpty) return null;

  return (
    <Card title={t("lab.history.title")}>
      <ol className="space-y-4 text-sm" data-history>
        {order.rejections.map((rejection) => (
          <li key={rejection.accessionNumber} data-rejection>
            <p className="font-medium text-fg">
              {t("lab.history.rejected", {
                accession: rejection.accessionNumber,
                reason: t(`lab.rejection.${rejection.reason}`),
              })}
            </p>
            <p className="text-fg-muted">
              {when(rejection.rejectedAt)} · {rejection.rejectedBy}
              {rejection.note && ` · ${rejection.note}`}
            </p>
          </li>
        ))}
        {call && (
          <li data-call>
            <p className="font-medium text-danger">
              {t("lab.history.called", {
                name: call.notifiedName,
                method:
                  call.method === "phone"
                    ? t("lab.call.phone")
                    : t("lab.call.inPerson"),
              })}
            </p>
            <p className="text-fg-muted">
              {when(call.notifiedAt)} · {t("lab.history.readBack")} ·{" "}
              {call.recordedBy}
            </p>
          </li>
        )}
        {order.corrections.map((correction) => (
          <li
            key={correction.correctedAt}
            className="space-y-2"
            data-correction
          >
            <p className="font-medium text-fg">
              {t("lab.history.corrected", { reason: correction.reason })}
            </p>
            <p className="text-fg-muted">
              {when(correction.correctedAt)} · {correction.correctedBy}
            </p>
            <div className="rounded-lg bg-muted/60 p-3">
              <p className="mb-1 text-xs font-medium text-fg-muted">
                {t("lab.history.previous")}
              </p>
              <ResultTable
                testCode={order.testCode}
                results={correction.previousResults}
              />
            </div>
          </li>
        ))}
        {order.cancelledAt && (
          <li data-cancelled>
            <p className="font-medium text-fg">
              {t("lab.cancelledBecause", { reason: order.cancelReason })}
            </p>
            <p className="text-fg-muted">
              {when(order.cancelledAt)} · {order.cancelledBy}
            </p>
          </li>
        )}
      </ol>
    </Card>
  );
}
