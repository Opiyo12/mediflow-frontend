import { Select, TextArea, TextField } from "@/components/ui";
import type { Patient } from "@/features/facility/patients";
import { useTranslation } from "@/i18n";
import { useLabText } from "../hooks/useLabText";
import { checkResults, rangeText, RESULT_TEXT_MAX_LENGTH } from "../labRules";
import type { LabIssue } from "../labRules";
import type { LabParameter, LabTest, ResultInput } from "../types";
import { ResultFlagBadge } from "./LabBadges";

/**
 * One field per value of the test (BR-LAB-06). Next to each number the flag
 * it will get (H, L, critical HH / LL) shows as it is typed, from the same
 * rules the server uses. The server still works the flags out itself.
 */
export function ResultFields({
  test,
  patient,
  values,
  issues,
  onChange,
}: {
  test: LabTest;
  patient: Patient;
  values: ResultInput;
  /** Shown after a first try to save. */
  issues: LabIssue[];
  onChange: (values: ResultInput) => void;
}) {
  const { t } = useTranslation();
  const { parameterName, choiceText } = useLabText();

  function set(code: string, value: string) {
    onChange({ ...values, [code]: value });
  }

  function errorOf(code: string) {
    const issue = issues.find((item) => item.field === code);
    return issue ? t(issue.message, issue.values) : undefined;
  }

  /** The flag of this one value, or nothing while it isn't valid yet. */
  function flagOf(parameter: LabParameter) {
    const { results } = checkResults(
      { ...test, parameters: [parameter] },
      values,
      patient,
    );
    return results[0];
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {test.parameters.map((parameter) => {
        const id = `result-${parameter.code}`;
        const label = parameterName(parameter.code);
        const value = values[parameter.code] ?? "";
        const preview = value.trim() === "" ? undefined : flagOf(parameter);
        const range = rangeText(parameter, patient);

        if (parameter.kind === "text") {
          return (
            <TextArea
              key={parameter.code}
              id={id}
              label={label}
              hint={t("lab.result.optional")}
              className="sm:col-span-2"
              rows={2}
              maxLength={RESULT_TEXT_MAX_LENGTH}
              value={value}
              error={errorOf(parameter.code)}
              onChange={(event) => set(parameter.code, event.target.value)}
            />
          );
        }

        return (
          <div key={parameter.code} className="flex items-start gap-2">
            {parameter.kind === "numeric" ? (
              <TextField
                id={id}
                label={label}
                className="flex-1"
                isRequired
                inputMode="decimal"
                autoComplete="off"
                hint={
                  range
                    ? t("lab.result.normalRange", {
                        range,
                        unit: parameter.unit,
                      })
                    : t("lab.result.unitOnly", { unit: parameter.unit })
                }
                endAdornment={
                  <span className="text-xs text-fg-muted">
                    {parameter.unit}
                  </span>
                }
                value={value}
                error={errorOf(parameter.code)}
                onChange={(event) => set(parameter.code, event.target.value)}
              />
            ) : (
              <Select
                id={id}
                label={label}
                className="flex-1"
                isRequired
                placeholder={t("lab.result.choose")}
                options={parameter.choices.map((choice) => ({
                  value: choice,
                  label: choiceText(choice),
                }))}
                value={value}
                error={errorOf(parameter.code)}
                onChange={(event) => set(parameter.code, event.target.value)}
              />
            )}
            <div className="mt-8 w-9 shrink-0" aria-live="polite">
              {preview && <ResultFlagBadge flag={preview.flag} />}
            </div>
          </div>
        );
      })}
    </div>
  );
}
