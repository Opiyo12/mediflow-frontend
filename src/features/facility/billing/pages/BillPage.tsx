import { useState } from "react";
import { useParams } from "react-router";
import { Banknote, Printer, ReceiptText, TriangleAlert } from "lucide-react";
import {
  Alert,
  Button,
  Card,
  LoadingState,
  Modal,
  PageHeader,
  StatCard,
} from "@/components/ui";
import { ROUTES } from "@/config/routes";
import { PatientBanner } from "@/features/facility/patients";
import { useWorkspace } from "@/features/facility/workspace";
import { useApiData } from "@/hooks/useApiData";
import { useTranslation } from "@/i18n";
import { formatDateTimeIn } from "@/lib/format";
import { billingApi } from "../api/billingApi";
import { ChargeActionDialog } from "../components/ChargeActions";
import type { ChargeAction } from "../components/ChargeActions";
import { ChargeStatusBadge } from "../components/ChargeStatusBadge";
import { Receipt } from "../components/Receipt";
import { TakePaymentDialog } from "../components/TakePaymentDialog";
import { useBillingText } from "../hooks/useBillingText";
import type { Charge, Payment } from "../types";

/**
 * One visit's bill: every charge, who pays it and where it stands, with the
 * payments and refunds. The cashier takes payment here; a supervisor waives
 * charges and approves refunds (BR-BIL-04..07).
 */
export function BillPage() {
  const { visitId = "" } = useParams();
  const { t, language } = useTranslation();
  const { can, workspace } = useWorkspace();
  const { itemName, money } = useBillingText();
  const {
    data: bill,
    error,
    reload,
  } = useApiData(() => billingApi.getBill(visitId), [visitId]);
  const [isPaying, setIsPaying] = useState(false);
  const [receipt, setReceipt] = useState<Payment | null>(null);
  const [notice, setNotice] = useState("");
  const [action, setAction] = useState<{
    charge: Charge;
    kind: ChargeAction;
  } | null>(null);
  const backLink = { to: ROUTES.billing, label: t("billing.title") };

  if (error) {
    return (
      <>
        <PageHeader title={t("billing.bill.title")} backLink={backLink} />
        <Alert variant="error">{error}</Alert>
      </>
    );
  }
  if (!bill) return <LoadingState label={t("billing.loading")} />;

  const canTake = can("billing.create");
  const canApprove = can("billing.approve");
  const rule = workspace.facility.billing.paymentRule;

  return (
    <>
      <title>{`${bill.visitNumber} | MediFlow`}</title>
      <PageHeader
        title={t("billing.bill.title")}
        description={t("billing.bill.description", {
          visitNumber: bill.visitNumber,
        })}
        backLink={backLink}
        actions={
          canTake &&
          bill.totals.due > 0 && (
            <Button onClick={() => setIsPaying(true)}>
              <Banknote className="size-4" aria-hidden="true" />
              {t("billing.pay.button", { amount: money(bill.totals.due) })}
            </Button>
          )
        }
      />

      <div className="space-y-6">
        <PatientBanner patient={bill.patient} />
        {notice && <Alert variant="success">{notice}</Alert>}
        {bill.isBillingDeferred && (
          <Alert variant="info">{t("billing.bill.deferred")}</Alert>
        )}
        {!bill.isBillingDeferred &&
          rule === "before_service" &&
          bill.totals.due > 0 && (
            <Alert variant="warning">{t("billing.bill.heldUntilPaid")}</Alert>
          )}

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard
            label={t("billing.totals.charged")}
            value={money(bill.totals.charged)}
            icon={ReceiptText}
            tone="neutral"
          />
          <StatCard
            label={t("billing.totals.paid")}
            value={money(bill.totals.paid)}
            icon={Banknote}
            tone="success"
          />
          <StatCard
            label={t("billing.totals.onAccount")}
            value={money(bill.totals.onAccount)}
            icon={ReceiptText}
            tone="primary"
          />
          <StatCard
            label={t("billing.totals.due")}
            value={money(bill.totals.due)}
            icon={TriangleAlert}
            tone={bill.totals.due > 0 ? "warning" : "neutral"}
          />
        </div>

        <Card title={t("billing.bill.charges")} padded={false}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-fg-muted">
                  <th className="px-5 py-2 font-medium">
                    {t("billing.bill.item")}
                  </th>
                  <th className="px-3 py-2 font-medium">
                    {t("billing.bill.payer")}
                  </th>
                  <th className="px-3 py-2 font-medium">
                    {t("billing.bill.status")}
                  </th>
                  <th className="px-3 py-2 text-right font-medium">
                    {t("billing.bill.amount")}
                  </th>
                  <th className="px-5 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {bill.charges.map((charge) => (
                  <tr key={charge.id} data-charge={charge.itemCode}>
                    <td className="px-5 py-2.5">
                      <p className="font-medium text-fg">
                        {itemName(charge.itemCode)}
                      </p>
                      <p className="text-xs text-fg-muted">
                        {formatDateTimeIn(charge.createdAt, language)}
                        {charge.reason && ` · ${charge.reason}`}
                      </p>
                      {charge.isPriceMissing && (
                        <p className="text-xs font-medium text-warning">
                          {t("billing.bill.priceMissing")}
                        </p>
                      )}
                    </td>
                    <td className="px-3 py-2.5 text-fg-muted">
                      {charge.payer === "account"
                        ? charge.accountName
                        : t("billing.payer.self")}
                    </td>
                    <td className="px-3 py-2.5">
                      <ChargeStatusBadge charge={charge} />
                    </td>
                    <td className="px-3 py-2.5 text-right font-medium text-fg tabular-nums">
                      {money(charge.amount)}
                    </td>
                    <td className="px-5 py-2.5 text-right whitespace-nowrap">
                      {canApprove && charge.status === "unpaid" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => setAction({ charge, kind: "waive" })}
                        >
                          {t("billing.action.waive.button")}
                        </Button>
                      )}
                      {canApprove &&
                        charge.status === "refund_due" &&
                        !charge.refundApprovedBy && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() =>
                              setAction({ charge, kind: "approveRefund" })
                            }
                          >
                            {t("billing.action.approveRefund.button")}
                          </Button>
                        )}
                      {canTake &&
                        charge.status === "refund_due" &&
                        charge.refundApprovedBy && (
                          <Button
                            size="sm"
                            onClick={() =>
                              setAction({ charge, kind: "payRefund" })
                            }
                          >
                            {t("billing.action.payRefund.button")}
                          </Button>
                        )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>

        {bill.payments.length > 0 && (
          <Card title={t("billing.bill.payments")} padded={false}>
            <ul className="divide-y divide-line">
              {bill.payments.map((payment) => (
                <li
                  key={payment.id}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-sm"
                >
                  <span className="font-mono font-medium text-fg">
                    {payment.receiptNumber}
                  </span>
                  <span className="text-fg-muted">
                    {t(`billing.method.${payment.method}`)}
                    {payment.reference && ` · ${payment.reference}`} ·{" "}
                    {payment.receivedBy} ·{" "}
                    {formatDateTimeIn(payment.receivedAt, language)}
                  </span>
                  <span className="ml-auto font-medium text-fg tabular-nums">
                    {money(payment.amount)}
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setReceipt(payment)}
                  >
                    <Printer className="size-4" aria-hidden="true" />
                    {t("billing.receipt.view")}
                  </Button>
                </li>
              ))}
            </ul>
          </Card>
        )}

        {bill.refunds.length > 0 && (
          <Card title={t("billing.bill.refunds")} padded={false}>
            <ul className="divide-y divide-line">
              {bill.refunds.map((refund) => (
                <li
                  key={refund.id}
                  className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 text-sm"
                  data-refund={refund.refundNumber}
                >
                  <span className="font-mono font-medium text-fg">
                    {refund.refundNumber}
                  </span>
                  <span className="text-fg-muted">
                    {t("billing.bill.refundBy", {
                      approver: refund.approvedBy,
                      cashier: refund.paidOutBy,
                    })}{" "}
                    · {formatDateTimeIn(refund.paidOutAt, language)}
                  </span>
                  <span className="ml-auto font-medium text-danger tabular-nums">
                    −{money(refund.amount)}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        )}
      </div>

      {isPaying && (
        <TakePaymentDialog
          bill={bill}
          isOpen
          onClose={() => setIsPaying(false)}
          onPaid={(payment) => {
            setIsPaying(false);
            setReceipt(payment);
            setNotice(
              t("billing.notice.paid", { receipt: payment.receiptNumber }),
            );
            reload();
          }}
        />
      )}
      <Modal
        isOpen={receipt !== null}
        title={t("billing.receipt.title")}
        onClose={() => setReceipt(null)}
      >
        {receipt && (
          <div className="space-y-4 pt-2">
            <Receipt payment={receipt} bill={bill} />
            <div className="flex justify-center">
              <Button variant="secondary" onClick={() => window.print()}>
                <Printer className="size-4" aria-hidden="true" />
                {t("billing.receipt.print")}
              </Button>
            </div>
          </div>
        )}
      </Modal>
      <ChargeActionDialog
        charge={action?.charge ?? null}
        action={action?.kind ?? null}
        onClose={() => setAction(null)}
        onDone={() => {
          setNotice(t(`billing.action.${action!.kind}.done`));
          setAction(null);
          reload();
        }}
      />
    </>
  );
}
