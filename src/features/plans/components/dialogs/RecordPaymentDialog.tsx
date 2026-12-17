import { useState } from "react";
import { DetailList, Select } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { formatDateIn } from "@/lib/format";
import { plansApi } from "../../api/plansApi";
import {
  addMonths,
  formatPrice,
  getRenewalStart,
  PAYMENT_MONTHS,
} from "../../planRules";
import type { Plan, SubscribedFacility } from "../../types";
import { DialogFrame } from "./DialogFrame";

interface RecordPaymentDialogProps {
  facility: SubscribedFacility;
  /** The facility's current plan (for the price). */
  plan: Plan;
  onClose: () => void;
  onDone: (message: string) => void;
}

/** Records money a facility paid, and shows the new "paid until" date. */
export function RecordPaymentDialog({
  facility,
  plan,
  onClose,
  onDone,
}: RecordPaymentDialogProps) {
  const { t, language } = useTranslation();
  const [months, setMonths] = useState(PAYMENT_MONTHS[0]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  // Counted from the current paid-until date, or from today if it has passed.
  const paidUntil = formatDateIn(
    addMonths(getRenewalStart(facility.subscription), months).toISOString(),
    language,
  );

  async function save() {
    setIsSaving(true);
    setError("");
    try {
      await plansApi.recordPayment(facility.id, months);
      onDone(t("sub.payment.done", { name: facility.name, date: paidUntil }));
    } catch (saveError) {
      setError(getErrorMessage(saveError));
      setIsSaving(false);
    }
  }

  return (
    <DialogFrame
      title={t("sub.payment.title", { name: facility.name })}
      confirmLabel={t("sub.recordPayment")}
      isSaving={isSaving}
      error={error}
      onConfirm={save}
      onClose={onClose}
    >
      <Select
        id="payment-months"
        label={t("sub.payment.months")}
        value={String(months)}
        onChange={(event) => setMonths(Number(event.target.value))}
        options={PAYMENT_MONTHS.map((count) => ({
          value: String(count),
          label:
            count === 1
              ? t("sub.payment.oneMonth")
              : t("sub.payment.manyMonths", { count }),
        }))}
      />

      <div className="mt-5 rounded-lg bg-muted/60 p-4">
        <DetailList
          items={[
            {
              label: t("sub.plan"),
              value: t(`plan.${plan.key}.name`),
            },
            {
              label: t("sub.payment.amount"),
              value: formatPrice(plan.monthlyPrice * months, language),
            },
            { label: t("sub.payment.newPaidUntil"), value: paidUntil },
          ]}
        />
      </div>

      <p className="mt-4 text-xs text-fg-muted">{t("sub.payment.note")}</p>
    </DialogFrame>
  );
}
