import { getFormalName } from "@/features/facility/patients";
import { useWorkspace } from "@/features/facility/workspace";
import { useTranslation } from "@/i18n";
import { formatDateTimeIn } from "@/lib/format";
import { useBillingText } from "../hooks/useBillingText";
import type { Charge, Payment, VisitBill } from "../types";

/**
 * A payment receipt, the width of a till roll (80 mm) when printed
 * ("print-area print-receipt"). Every receipt has its own number (BR-BIL-04).
 */
export function Receipt({
  payment,
  bill,
}: {
  payment: Payment;
  bill: Pick<VisitBill, "patient" | "charges">;
}) {
  const { t, language } = useTranslation();
  const { workspace } = useWorkspace();
  const { itemName, money } = useBillingText();
  const lines = payment.chargeIds
    .map((id) => bill.charges.find((charge) => charge.id === id))
    .filter((charge): charge is Charge => charge !== undefined);
  const facility = workspace.facility;

  return (
    <div className="print-area print-receipt mx-auto w-full max-w-[320px]">
      <div
        className="space-y-3 rounded-md bg-white p-4 font-mono text-xs text-slate-900 ring-1 ring-slate-300"
        data-receipt={payment.receiptNumber}
      >
        <div className="text-center">
          <p className="text-sm font-bold">{facility.name}</p>
          <p>{facility.phone}</p>
          <p className="mt-2 font-bold tracking-wide uppercase">
            {t("billing.receipt.title")}
          </p>
          <p className="text-sm font-bold">{payment.receiptNumber}</p>
          <p>{formatDateTimeIn(payment.receivedAt, language)}</p>
        </div>
        <div className="border-t border-dashed border-slate-400 pt-2">
          <p>{getFormalName(bill.patient)}</p>
          <p>
            {bill.patient.mrn} · {payment.visitNumber}
          </p>
        </div>
        <table className="w-full border-t border-dashed border-slate-400">
          <tbody>
            {lines.map((charge) => (
              <tr key={charge.id}>
                <td className="py-0.5 pr-2">{itemName(charge.itemCode)}</td>
                <td className="py-0.5 text-right whitespace-nowrap">
                  {money(charge.amount)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="space-y-0.5 border-t border-dashed border-slate-400 pt-2">
          <p className="flex justify-between text-sm font-bold">
            <span>{t("billing.receipt.total")}</span>
            <span>{money(payment.amount)}</span>
          </p>
          <p className="flex justify-between">
            <span>{t(`billing.method.${payment.method}`)}</span>
            <span>{payment.reference || money(payment.tendered)}</span>
          </p>
          {payment.method === "cash" && payment.tendered > payment.amount && (
            <p className="flex justify-between">
              <span>{t("billing.receipt.change")}</span>
              <span>{money(payment.tendered - payment.amount)}</span>
            </p>
          )}
        </div>
        <p className="border-t border-dashed border-slate-400 pt-2 text-center">
          {t("billing.receipt.servedBy", { name: payment.receivedBy })}
        </p>
      </div>
    </div>
  );
}
