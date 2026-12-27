import { useState } from "react";
import { ConfirmDialog, TextField } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { getErrorMessage, isConflictError } from "@/lib/errors";
import { laboratoryApi } from "../api/laboratoryApi";
import { useLabText } from "../hooks/useLabText";
import { CANCEL_REASON_MIN_LENGTH } from "../labRules";
import type { LabOrder } from "../types";

/** BR-LAB-11: cancelling a test before results are entered, with a reason. */
export function CancelOrderDialog({
  order,
  onClose,
  onCancelled,
}: {
  /** The order to cancel; null = closed. */
  order: LabOrder | null;
  onClose: () => void;
  onCancelled: () => void;
}) {
  const { t } = useTranslation();
  const { testName } = useLabText();
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [isBusy, setIsBusy] = useState(false);

  function close() {
    setReason("");
    setError("");
    onClose();
  }

  async function cancel() {
    if (!order || isBusy) return;
    if (reason.trim().length < CANCEL_REASON_MIN_LENGTH) {
      setError(t("lab.rule.reason", { min: CANCEL_REASON_MIN_LENGTH }));
      return;
    }
    setIsBusy(true);
    setError("");
    try {
      await laboratoryApi.cancelOrder(order.id, reason, order.updatedAt);
      setReason("");
      onCancelled();
    } catch (failure) {
      setError(
        isConflictError(failure)
          ? t("lab.error.changedMeanwhile")
          : getErrorMessage(failure),
      );
    } finally {
      setIsBusy(false);
    }
  }

  return (
    <ConfirmDialog
      isOpen={order !== null}
      title={t("lab.cancel.title")}
      message={
        order && (
          <div className="space-y-3">
            <p>{t("lab.cancel.message", { test: testName(order.testCode) })}</p>
            <TextField
              id="cancel-reason"
              label={t("lab.cancel.reason")}
              isRequired
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              autoComplete="off"
            />
          </div>
        )
      }
      confirmLabel={t("lab.cancel.button")}
      tone="danger"
      isLoading={isBusy}
      error={error}
      onConfirm={cancel}
      onClose={close}
    />
  );
}
