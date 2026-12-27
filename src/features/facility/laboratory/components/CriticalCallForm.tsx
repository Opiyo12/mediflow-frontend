import { Siren } from "lucide-react";
import { Checkbox, RadioButtons, TextField } from "@/components/ui";
import { useTranslation } from "@/i18n";
import type { LabIssue } from "../labRules";
import type { CriticalCallInput } from "../types";
import { toLocalInputValue } from "../utils/labForms";

/**
 * BR-LAB-08: a critical value is phoned (or told in person) to the clinician
 * before it is released. Who was told, how, when, and that they read the
 * value back, as ISO 15189 and patient-safety practice require.
 */
export function CriticalCallForm({
  value,
  issues,
  onChange,
}: {
  value: CriticalCallInput;
  issues: LabIssue[];
  onChange: (value: CriticalCallInput) => void;
}) {
  const { t } = useTranslation();
  const errorOf = (field: string) => {
    const issue = issues.find((item) => item.field === field);
    return issue ? t(issue.message, issue.values) : undefined;
  };

  return (
    <fieldset
      className="space-y-4 rounded-lg border border-danger/30 bg-danger-soft/40 p-4"
      data-critical-call
    >
      <legend className="flex items-center gap-2 px-1 text-sm font-semibold text-danger">
        <Siren className="size-4" aria-hidden="true" />
        {t("lab.call.title")}
      </legend>
      <p className="text-sm text-fg-muted">{t("lab.call.hint")}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          id="call-name"
          label={t("lab.call.notifiedName")}
          hint={t("lab.call.notifiedNameHint")}
          isRequired
          value={value.notifiedName}
          error={errorOf("notifiedName")}
          onChange={(event) =>
            onChange({ ...value, notifiedName: event.target.value })
          }
          autoComplete="off"
        />
        <TextField
          id="call-time"
          type="datetime-local"
          label={t("lab.call.notifiedAt")}
          isRequired
          value={value.notifiedAt}
          max={toLocalInputValue()}
          error={errorOf("notifiedAt")}
          onChange={(event) =>
            onChange({ ...value, notifiedAt: event.target.value })
          }
        />
      </div>
      <RadioButtons
        id="call-method"
        label={t("lab.call.method")}
        value={value.method}
        error={errorOf("method")}
        options={[
          { value: "phone", label: t("lab.call.phone") },
          { value: "in_person", label: t("lab.call.inPerson") },
        ]}
        onChange={(method) => onChange({ ...value, method })}
      />
      <div>
        <Checkbox
          id="call-read-back"
          label={t("lab.call.readBack")}
          checked={value.isReadBack}
          onChange={(event) =>
            onChange({ ...value, isReadBack: event.target.checked })
          }
        />
        {errorOf("isReadBack") && (
          <p className="mt-1 text-sm text-danger">{errorOf("isReadBack")}</p>
        )}
      </div>
    </fieldset>
  );
}
