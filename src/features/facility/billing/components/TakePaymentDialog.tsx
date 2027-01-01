import { useState } from "react";
import {
  Alert,
  Button,
  Checkbox,
  Modal,
  RadioButtons,
  TextField,
} from "@/components/ui";
import { useTranslation } from "@/i18n";
import { getErrorMessage, isConflictError } from "@/lib/errors";
import { billingApi } from "../api/billingApi";
import { checkPayment, PAYMENT_METHODS } from "../billingRules";
import type { BillingIssue } from "../billingRules";
import { useBillingText } from "../hooks/useBillingText";
import type { Payment, PaymentMethod, VisitBill } from "../types";
import { readAmount } from "../utils/money";

/**
 * BR-BIL-04: the cashier takes payment for whole unpaid charges of one visit.
 * Cash shows the change; mobile money and card need the transaction code.
 */
export function TakePaymentDialog({
  bill,
  isOpen,
  onClose,
  onPaid,
}: {
  bill: VisitBill;
  isOpen: boolean;
  onClose: () => void;
  onPaid: (payment: Payment) => void;
}) {
  const { t } = useTranslation();
  const { itemName, money } = useBillingText();
  const unpaid = bill.charges.filter(
    (charge) => charge.status === "unpaid" && charge.payer === "self",
  );
  const [chosen, setChosen] = useState<string[]>(() =>
    unpaid.map((charge) => charge.id),
  );
  const [method, setMethod] = useState<PaymentMethod>("cash");
  const [tendered, setTendered] = useState("");
  const [reference, setReference] = useState("");
  const [issues, setIssues] = useState<BillingIssue[]>([]);
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const total = unpaid
    .filter((charge) => chosen.includes(charge.id))
    .reduce((sum, charge) => sum + charge.amount, 0);
  const tenderedAmount = readAmount(tendered);
  const change =
    method === "cash" && tenderedAmount >= total ? tenderedAmount - total : 0;
  const errorOf = (field: string) => {
    const issue = issues.find((item) => item.field === field);
    return issue ? t(issue.message, issue.values) : undefined;
  };

  function toggle(id: string, isOn: boolean) {
    setChosen((current) =>
      isOn ? [...current, id] : current.filter((item) => item !== id),
    );
  }

  async function pay() {
    if (isSaving) return;
    const input = {
      chargeIds: chosen,
      method,
      reference,
      tendered: method === "cash" ? tenderedAmount : 0,
    };
    const found = checkPayment(
      {
        ...input,
        tendered: Number.isNaN(tenderedAmount) ? -1 : input.tendered,
      },
      total,
    );
    setIssues(found);
    if (found.length > 0) return;
    setIsSaving(true);
    setError("");
    try {
      const payment = await billingApi.takePayment(bill.visitId, input);
      onPaid(payment);
    } catch (failure) {
      setError(
        isConflictError(failure)
          ? t("billing.error.changedMeanwhile")
          : getErrorMessage(failure),
      );
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <Modal isOpen={isOpen} title={t("billing.pay.title")} onClose={onClose}>
      <form
        className="space-y-4 pt-2"
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void pay();
        }}
      >
        {error && <Alert variant="error">{error}</Alert>}
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-fg">
            {t("billing.pay.charges")}
          </legend>
          {unpaid.map((charge) => (
            <div
              key={charge.id}
              className="flex items-center justify-between gap-3"
            >
              <Checkbox
                id={`pay-${charge.id}`}
                label={itemName(charge.itemCode)}
                checked={chosen.includes(charge.id)}
                onChange={(event) => toggle(charge.id, event.target.checked)}
              />
              <span className="text-sm text-fg tabular-nums">
                {money(charge.amount)}
              </span>
            </div>
          ))}
          {errorOf("charges") && (
            <p className="text-sm text-danger">{errorOf("charges")}</p>
          )}
        </fieldset>
        <p
          className="flex justify-between border-t border-line pt-3 text-base font-semibold text-fg"
          data-pay-total
        >
          <span>{t("billing.pay.total")}</span>
          <span className="tabular-nums">{money(total)}</span>
        </p>
        <RadioButtons
          id="pay-method"
          label={t("billing.pay.method")}
          value={method}
          options={PAYMENT_METHODS.map((value) => ({
            value,
            label: t(`billing.method.${value}`),
          }))}
          onChange={(value) => {
            setMethod(value);
            setIssues([]);
          }}
        />
        {method === "cash" ? (
          <TextField
            id="pay-tendered"
            label={t("billing.pay.tendered")}
            inputMode="numeric"
            autoComplete="off"
            isRequired
            value={tendered}
            error={errorOf("tendered")}
            hint={
              change > 0
                ? t("billing.pay.change", { amount: money(change) })
                : undefined
            }
            onChange={(event) => {
              setTendered(event.target.value);
              // The old message goes once the cashier types again.
              setIssues((current) =>
                current.filter((issue) => issue.field !== "tendered"),
              );
            }}
          />
        ) : (
          <TextField
            id="pay-reference"
            label={
              method === "mobile_money"
                ? t("billing.pay.mobileReference")
                : t("billing.pay.cardReference")
            }
            autoComplete="off"
            isRequired
            value={reference}
            error={errorOf("reference")}
            onChange={(event) => {
              setReference(event.target.value);
              setIssues((current) =>
                current.filter((issue) => issue.field !== "reference"),
              );
            }}
          />
        )}
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" isLoading={isSaving}>
            {t("billing.pay.submit", { amount: money(total) })}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
