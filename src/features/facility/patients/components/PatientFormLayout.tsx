import type { FormEvent, ReactNode } from "react";
import { CircleAlert, CircleCheck, Circle } from "lucide-react";
import { Avatar, Button } from "@/components/ui";
import { useTranslation } from "@/i18n";
import { cn } from "@/lib/cn";
import { usePatientText } from "../hooks/usePatientText";
import { checkDateOfBirth } from "../registrationRules";
import {
  getSectionElementId,
  getSectionState,
  PATIENT_FORM_SECTIONS,
  toPatientInput,
} from "../utils/patientForm";
import type {
  PatientFormErrors,
  PatientFormValues,
} from "../utils/patientForm";
import { getFormalName } from "../utils/patientName";
import { PatientFormFields } from "./PatientFormFields";

interface PatientFormLayoutProps {
  values: PatientFormValues;
  errors: PatientFormErrors;
  onChange: (changes: Partial<PatientFormValues>) => void;
  onSubmit: (event: FormEvent) => void;
  onCancel: () => void;
  submitLabel: string;
  isSaving: boolean;
  /** The patient number, when editing. A new patient gets one on saving. */
  mrn?: string;
  /** Shown above the form, e.g. a "nothing found" note or a save error. */
  notice?: ReactNode;
}

/**
 * The patient form as hospital systems lay it out:
 *   - numbered sections on the left;
 *   - on wide screens, a side panel that shows the patient as typed so far
 *     and how far each section is (click one to jump to it);
 *   - Cancel / Save fixed at the bottom of the screen, always in reach.
 */
export function PatientFormLayout({
  values,
  errors,
  onChange,
  onSubmit,
  onCancel,
  submitLabel,
  isSaving,
  mrn,
  notice,
}: PatientFormLayoutProps) {
  return (
    <form onSubmit={onSubmit} noValidate>
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div className="space-y-6">
          {notice}
          <PatientFormFields
            values={values}
            errors={errors}
            onChange={onChange}
          />
        </div>

        <aside className="sticky top-6 hidden space-y-4 lg:block">
          <PatientPreview values={values} mrn={mrn} />
          <SectionProgress values={values} errors={errors} />
        </aside>
      </div>

      <FormActionBar
        onCancel={onCancel}
        submitLabel={submitLabel}
        isSaving={isSaving}
      />
    </form>
  );
}

/** The patient as typed so far, like the banner their file will show. */
function PatientPreview({
  values,
  mrn,
}: {
  values: PatientFormValues;
  mrn?: string;
}) {
  const { t } = useTranslation();
  const { ageFor } = usePatientText();
  const name = getFormalName(values);

  // The age only shows once the date of birth or the age is valid.
  const { dateOfBirth } = toPatientInput(values);
  const hasBirth =
    values.birthMode === "date"
      ? values.dateOfBirth !== ""
      : values.ageYears !== "" || values.ageMonths !== "";
  const showAge = hasBirth && !checkDateOfBirth(dateOfBirth);
  const details = [
    values.sex && t(`patients.sex.${values.sex}`),
    showAge &&
      `${values.birthMode === "age" ? "≈ " : ""}${ageFor(dateOfBirth)}`,
  ].filter(Boolean);

  return (
    <div className="rounded-xl border border-line bg-surface p-4 shadow-sm">
      <p className="text-xs font-medium tracking-wide text-fg-subtle uppercase">
        {mrn ? t("patients.preview.editTitle") : t("patients.preview.title")}
      </p>
      <div className="mt-3 flex items-center gap-3">
        <Avatar name={name || "?"} />
        <div className="min-w-0">
          <p
            className={cn(
              "truncate text-sm font-semibold",
              name ? "text-fg" : "text-fg-subtle",
            )}
          >
            {name || t("patients.preview.noName")}
          </p>
          <p className="text-xs text-fg-muted">
            {details.length > 0 ? details.join(" · ") : "—"}
          </p>
        </div>
      </div>
      <dl className="mt-4 space-y-2 border-t border-line pt-3 text-xs">
        <div className="flex justify-between gap-3">
          <dt className="text-fg-muted">{t("patients.field.mrn")}</dt>
          <dd
            className={cn(
              "text-right",
              mrn ? "font-mono text-fg" : "text-fg-subtle italic",
            )}
          >
            {mrn ?? t("patients.preview.numberOnSave")}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-fg-muted">{t("patients.col.payer")}</dt>
          <dd className="text-right text-fg">
            {values.payerCategory === "cash" || !values.payerName
              ? t(`patients.payer.${values.payerCategory}`)
              : values.payerName}
          </dd>
        </div>
        <div className="flex justify-between gap-3">
          <dt className="text-fg-muted">{t("patients.field.allergies")}</dt>
          <dd
            className={cn(
              "truncate text-right font-medium",
              values.allergyStatus === "known" && "text-danger",
              values.allergyStatus === "unknown" && "text-warning",
              values.allergyStatus === "none" && "text-fg",
            )}
          >
            {values.allergyStatus === "known" && values.allergies.trim()
              ? values.allergies
              : t(`patients.allergyStatus.${values.allergyStatus}`)}
          </dd>
        </div>
      </dl>
    </div>
  );
}

const STATE_ICONS = {
  done: CircleCheck,
  error: CircleAlert,
  empty: Circle,
};

/** The list of sections with a tick, a red mark, or an empty circle. */
function SectionProgress({
  values,
  errors,
}: {
  values: PatientFormValues;
  errors: PatientFormErrors;
}) {
  const { t } = useTranslation();

  function jumpTo(key: string) {
    const section = document.getElementById(key);
    section?.scrollIntoView({ behavior: "smooth", block: "start" });
    section?.querySelector<HTMLElement>("input, select, textarea")?.focus({
      preventScroll: true,
    });
  }

  return (
    <nav
      aria-label={t("patients.preview.sections")}
      className="rounded-xl border border-line bg-surface p-2 shadow-sm"
    >
      <ol>
        {PATIENT_FORM_SECTIONS.map((section, index) => {
          const state = getSectionState(section, values, errors);
          const Icon = STATE_ICONS[state];
          return (
            <li key={section.key}>
              <button
                type="button"
                onClick={() => jumpTo(getSectionElementId(section.key))}
                className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm transition hover:bg-muted"
              >
                <Icon
                  className={cn(
                    "size-4 shrink-0",
                    state === "done" && "text-success",
                    state === "error" && "text-danger",
                    state === "empty" && "text-fg-subtle",
                  )}
                  aria-hidden="true"
                />
                <span className="flex-1 text-fg">
                  <span className="text-fg-subtle tabular-nums">
                    {index + 1}.
                  </span>{" "}
                  {t(`patients.section.${section.key}`)}
                  {section.isRequired && (
                    <span className="ml-0.5 text-danger" aria-hidden="true">
                      *
                    </span>
                  )}
                </span>
                <span className="sr-only">
                  {t(`patients.preview.state.${state}`)}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Cancel and Save, stuck to the bottom of the screen while scrolling. */
function FormActionBar({
  onCancel,
  submitLabel,
  isSaving,
}: {
  onCancel: () => void;
  submitLabel: string;
  isSaving: boolean;
}) {
  const { t } = useTranslation();

  return (
    <div className="sticky bottom-0 z-10 -mx-4 mt-6 border-t border-line bg-surface/90 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-fg-muted">
          <span className="text-danger" aria-hidden="true">
            *
          </span>{" "}
          {t("patients.requiredNote")}
        </p>
        <div className="flex gap-3">
          <Button type="button" variant="ghost" onClick={onCancel}>
            {t("common.cancel")}
          </Button>
          <Button type="submit" isLoading={isSaving}>
            {submitLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
