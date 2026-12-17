import { useState } from "react";
import { Select } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { getErrorMessage } from "@/lib/errors";
import { formatDateIn } from "@/lib/format";
import { plansApi } from "../../api/plansApi";
import {
  addDays,
  getRenewalStart,
  TRIAL_EXTENSION_DAYS,
} from "../../planRules";
import type { SubscribedFacility } from "../../types";
import { DialogFrame } from "./DialogFrame";

interface ExtendTrialDialogProps {
  facility: SubscribedFacility;
  onClose: () => void;
  onDone: (message: string) => void;
}

/** Gives a facility more days to try MediFlow. */
export function ExtendTrialDialog({
  facility,
  onClose,
  onDone,
}: ExtendTrialDialogProps) {
  const { t, language } = useTranslation();
  const [days, setDays] = useState(TRIAL_EXTENSION_DAYS[1]);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  // Counted from the current end date, or from today if the trial has ended.
  const newEnd = formatDateIn(
    addDays(getRenewalStart(facility.subscription), days).toISOString(),
    language,
  );

  async function save() {
    setIsSaving(true);
    setError("");
    try {
      await plansApi.extendTrial(facility.id, days);
      onDone(t("sub.extend.done", { name: facility.name, date: newEnd }));
    } catch (saveError) {
      setError(getErrorMessage(saveError));
      setIsSaving(false);
    }
  }

  return (
    <DialogFrame
      title={t("sub.extend.title", { name: facility.name })}
      confirmLabel={t("sub.extendTrial")}
      isSaving={isSaving}
      error={error}
      onConfirm={save}
      onClose={onClose}
    >
      <Select
        id="extend-days"
        label={t("sub.extend.add")}
        value={String(days)}
        onChange={(event) => setDays(Number(event.target.value))}
        options={TRIAL_EXTENSION_DAYS.map((count) => ({
          value: String(count),
          label: t("plan.days", { count }),
        }))}
      />
      <p className="mt-4 text-sm text-fg-muted">
        {t("sub.extend.newEnd", { date: newEnd })}
      </p>
    </DialogFrame>
  );
}
