import { useState } from "react";
import {
  Alert,
  Button,
  Modal,
  RadioButtons,
  TextArea,
  TextField,
} from "@/components/ui";
import { useTranslation } from "@/i18n";
import { getErrorMessage, isConflictError } from "@/lib/errors";
import { billingApi } from "../api/billingApi";
import {
  checkReason,
  PAYMENT_METHODS,
  REFERENCE_PATTERN,
} from "../billingRules";
import { useBillingText } from "../hooks/useBillingText";
import type { Charge, PaymentMethod } from "../types";

export type ChargeAction = "waive" | "approveRefund" | "payRefund";

/**
 * The supervisor's and cashier's actions on one charge:
 *   waive          BR-BIL-06 (billing.approve, reason)
 *   approveRefund  BR-BIL-07 step 1 (billing.approve, reason)
 *   payRefund      BR-BIL-07 step 2 (cashier, open shift, how it is paid back)
 */
export function ChargeActionDialog({
  charge,
  action,
  onClose,
  onDone,
}: {
  charge: Charge | null;
  action: ChargeAction | null;
  onClose: () => void;
  onDone: () => void;
}) {
  const { t } = useTranslation();
  const { itemName, money } = useBillingText();
  const [reason, setReason] = useState("");
  const [method, setMethod] = useState<PaymentMethod>("cash");
  const [reference, setReference] = useState("");
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);
  const isOpen = charge !== null && action !== null;

  function close() {
    setReason("");
    setReference("");
    setMethod("cash");
    setError("");
    onClose();
  }

  async function confirm() {
    if (!charge || !action || isBusy) return;
    if (action !== "payRefund") {
      const issue = checkReason(reason);
      if (issue) {
        setError(t(issue.message, issue.values));
        return;
      }
    } else if (method !== "cash" && !REFERENCE_PATTERN.test(reference.trim())) {
      setError(t("billing.rule.reference"));
      return;
    }
    setIsBusy(true);
    setError("");
    try {
      if (action === "waive") {
        await billingApi.waiveCharge(charge.id, reason, charge.updatedAt);
      } else if (action === "approveRefund") {
        await billingApi.approveRefund(charge.id, reason, charge.updatedAt);
      } else {
        await billingApi.payRefund(
          charge.id,
          method,
          reference,
          charge.updatedAt,
        );
      }
      setReason("");
      setReference("");
      onDone();
    } catch (failure) {
      setError(
        isConflictError(failure)
          ? t("billing.error.changedMeanwhile")
          : getErrorMessage(failure),
      );
    } finally {
      setIsBusy(false);
    }
  }

  const title = action ? t(`billing.action.${action}.title`) : "";
  return (
    <Modal isOpen={isOpen} title={title} onClose={close}>
      {charge && action && (
        <form
          className="space-y-4 pt-2"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            void confirm();
          }}
        >
          <p className="text-sm text-fg-muted">
            {t(`billing.action.${action}.message`, {
              item: itemName(charge.itemCode),
              amount: money(charge.amount),
              visitNumber: charge.visitNumber,
            })}
          </p>
          {error && <Alert variant="error">{error}</Alert>}
          {action === "payRefund" ? (
            <>
              <RadioButtons
                id="refund-method"
                label={t("billing.pay.method")}
                value={method}
                options={PAYMENT_METHODS.map((value) => ({
                  value,
                  label: t(`billing.method.${value}`),
                }))}
                onChange={setMethod}
              />
              {method !== "cash" && (
                <TextField
                  id="refund-reference"
                  label={t("billing.action.payRefund.reference")}
                  isRequired
                  autoComplete="off"
                  value={reference}
                  onChange={(event) => setReference(event.target.value)}
                />
              )}
            </>
          ) : (
            <TextArea
              id="charge-reason"
              label={t("billing.action.reason")}
              hint={t("billing.action.reasonHint")}
              isRequired
              rows={2}
              maxLength={300}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
            />
          )}
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={close}>
              {t("common.cancel")}
            </Button>
            <Button
              type="submit"
              variant={action === "waive" ? "danger" : "primary"}
              isLoading={isBusy}
            >
              {t(`billing.action.${action}.button`)}
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
