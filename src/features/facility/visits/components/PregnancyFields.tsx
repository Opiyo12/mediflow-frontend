import { RadioButtons, TextField } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { PREGNANCY_STATUSES } from "../pregnancyRules";
import type { PregnancyStatus } from "../types";

/**
 * The pregnancy question (BR-PRG-02): four answers, and the weeks when
 * "Pregnant". Used at triage and in the consultation.
 */
export function PregnancyFields({
  id,
  status,
  weeks,
  onChange,
  hint,
  error,
  isRequired = false,
}: {
  id: string;
  status: PregnancyStatus | "";
  weeks: string;
  onChange: (patch: { status?: PregnancyStatus; weeks?: string }) => void;
  hint?: string;
  error?: string;
  isRequired?: boolean;
}) {
  const { t } = useTranslation();
  return (
    // Focused when the rules find a problem here.
    <div id={id} tabIndex={-1} className="space-y-3 outline-none">
      <RadioButtons
        id={`${id}-status`}
        label={t("pregnancy.title")}
        hint={hint}
        error={error}
        isRequired={isRequired}
        options={PREGNANCY_STATUSES.map((value) => ({
          value,
          label: t(`pregnancy.status.${value}`),
        }))}
        value={status}
        onChange={(value) => onChange({ status: value })}
      />
      {status === "pregnant" && (
        <div className="max-w-48">
          <TextField
            id={`${id}-weeks`}
            label={t("pregnancy.weeks")}
            hint={t("pregnancy.weeksHint")}
            type="text"
            inputMode="numeric"
            value={weeks}
            onChange={(event) => onChange({ weeks: event.target.value })}
            autoComplete="off"
          />
        </div>
      )}
    </div>
  );
}
